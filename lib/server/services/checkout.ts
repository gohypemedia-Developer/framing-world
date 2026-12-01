import "server-only"

import { Prisma } from "@/generated/prisma/client"
import { automaticDiscountFor, SHIPPING_METHODS } from "@/lib/checkout-rules"
import {
  calculateFraming,
  customKindForProductId,
  describeFraming,
  framingTitle,
} from "@/lib/custom-framing"
import { markRecordingConverted } from "@/lib/server/analytics/recordings"
import { getCurrentUser } from "@/lib/server/dal/auth"
import { getFramingSettingsForCheckout } from "@/lib/server/dal/custom-framing"
import { calculateGst } from "@/lib/server/dal/taxes"
import { getPrisma } from "@/lib/server/db"
import { clearUserCart, resolveCartLines } from "@/lib/server/services/cart"
import { subscribeToNewsletter } from "@/lib/server/services/newsletter"
import type { CheckoutInput } from "@/lib/validations/checkout"

export class CheckoutError extends Error {
  constructor(message: string) {
    super(message)
    this.name = "CheckoutError"
  }
}

type CodeDiscount = {
  id: string
  code: string
  amount: number
  freeShipping: boolean
}

async function resolvePromoCode(
  tx: Prisma.TransactionClient,
  code: string | undefined,
  subtotal: number,
  quantity: number,
): Promise<CodeDiscount | null> {
  if (!code || !code.trim()) return null

  const trimmed = code.trim()
  const now = new Date()
  const discount = await tx.discount.findFirst({
    where: {
      code: { equals: trimmed, mode: "insensitive" },
      method: "CODE",
      status: "ACTIVE",
      startsAt: { lte: now },
      OR: [{ endsAt: null }, { endsAt: { gt: now } }],
    },
    select: {
      id: true,
      code: true,
      type: true,
      valueType: true,
      value: true,
      appliesTo: true,
      minimumType: true,
      minimumAmount: true,
      minimumQuantity: true,
      usageLimit: true,
      usageCount: true,
    },
  })

  if (!discount || !discount.code) return null
  if (discount.usageLimit !== null && discount.usageCount >= discount.usageLimit) return null
  if (discount.minimumType === "AMOUNT" && discount.minimumAmount && subtotal < Number(discount.minimumAmount)) {
    return null
  }
  if (discount.minimumType === "QUANTITY" && discount.minimumQuantity && quantity < discount.minimumQuantity) {
    return null
  }

  if (discount.type === "FREE_SHIPPING") {
    return { id: discount.id, code: discount.code, amount: 0, freeShipping: true }
  }

  // Product/collection-scoped and buy-x-get-y codes need line-level rules that
  // the storefront UI does not surface yet; only order-wide codes apply here.
  if (discount.type === "BUY_X_GET_Y" || discount.appliesTo !== "ALL") {
    return null
  }

  const value = discount.value ? Number(discount.value) : 0
  let amount = 0
  if (discount.valueType === "PERCENTAGE") {
    amount = Math.round((subtotal * value) / 100)
  } else if (discount.valueType === "FIXED") {
    amount = Math.min(subtotal, Math.round(value))
  }

  return { id: discount.id, code: discount.code, amount, freeShipping: false }
}

export type PromoValidationResult =
  | {
      valid: true
      id: string
      code: string
      title: string
      amount: number
      freeShipping: boolean
      discountType: string
      valueType: string
      value: number
      description: string
    }
  | {
      valid: false
      message: string
    }

export async function verifyPromoCode(
  rawCode: string | undefined,
  subtotal: number,
  quantity: number,
): Promise<PromoValidationResult> {
  const code = rawCode?.trim()
  if (!code) {
    return { valid: false, message: "Please enter a promo code." }
  }

  const prisma = getPrisma()
  const discount = await prisma.discount.findFirst({
    where: {
      code: { equals: code, mode: "insensitive" },
      method: "CODE",
    },
    select: {
      id: true,
      title: true,
      code: true,
      status: true,
      type: true,
      valueType: true,
      value: true,
      appliesTo: true,
      minimumType: true,
      minimumAmount: true,
      minimumQuantity: true,
      usageLimit: true,
      usageCount: true,
      startsAt: true,
      endsAt: true,
    },
  })

  if (!discount || !discount.code) {
    return { valid: false, message: `Promo code "${code}" is not valid.` }
  }

  if (discount.status !== "ACTIVE") {
    return { valid: false, message: `Promo code "${code}" is inactive.` }
  }

  const now = new Date()
  if (discount.startsAt && discount.startsAt > now) {
    return { valid: false, message: `Promo code "${code}" is not active yet.` }
  }

  if (discount.endsAt && discount.endsAt <= now) {
    return { valid: false, message: `Promo code "${code}" has expired.` }
  }

  if (discount.usageLimit !== null && discount.usageCount >= discount.usageLimit) {
    return { valid: false, message: `Promo code "${code}" usage limit has been reached.` }
  }

  if (discount.minimumType === "AMOUNT" && discount.minimumAmount && subtotal < Number(discount.minimumAmount)) {
    return {
      valid: false,
      message: `Minimum order of ₹${Number(discount.minimumAmount).toLocaleString("en-IN")} required for this code.`,
    }
  }

  if (discount.minimumType === "QUANTITY" && discount.minimumQuantity && quantity < discount.minimumQuantity) {
    return {
      valid: false,
      message: `Minimum of ${discount.minimumQuantity} item${discount.minimumQuantity > 1 ? "s" : ""} required for this code.`,
    }
  }

  if (discount.type === "BUY_X_GET_Y") {
    return { valid: false, message: "Buy X Get Y discounts cannot be applied at checkout directly." }
  }

  if (discount.appliesTo !== "ALL") {
    return { valid: false, message: "This discount code applies only to selected items." }
  }

  if (discount.type === "FREE_SHIPPING") {
    return {
      valid: true,
      id: discount.id,
      code: discount.code,
      title: discount.title,
      amount: 0,
      freeShipping: true,
      discountType: discount.type,
      valueType: discount.valueType,
      value: 0,
      description: "Free shipping applied",
    }
  }

  const value = discount.value ? Number(discount.value) : 0
  let amount = 0
  let description = ""

  if (discount.valueType === "PERCENTAGE") {
    amount = Math.round((subtotal * value) / 100)
    description = `${value}% off applied (-₹${amount.toLocaleString("en-IN")})`
  } else if (discount.valueType === "FIXED") {
    amount = Math.min(subtotal, Math.round(value))
    description = `₹${value.toLocaleString("en-IN")} off applied (-₹${amount.toLocaleString("en-IN")})`
  }

  return {
    valid: true,
    id: discount.id,
    code: discount.code,
    title: discount.title,
    amount,
    freeShipping: false,
    discountType: discount.type,
    valueType: discount.valueType,
    value,
    description,
  }
}

/* ───────────────────────────── Line pricing ───────────────────────────── */

/** One order line with its price and tax inputs resolved from the database. */
type PricedLine = {
  variantId: string | null
  title: string
  sku: string
  quantity: number
  unitPrice: number
  /** Product-specific GST rate; null → the store default. */
  taxRate: number | null
  isTaxExempt: boolean
  hsnCode: string | null
  /** Artwork files and/or custom dimensions, stored on the order item. */
  customization: Prisma.InputJsonValue | null
}

type PricedOrder = {
  lines: PricedLine[]
  /** Units wanted per variant, for the stock check and reservation. */
  stock: Map<string, { quantity: number; available: number; label: string }>
}

/**
 * Turns submitted cart lines into priced order lines. Catalogue prices come
 * from the variant; custom mount boards and stretchers are re-priced from the
 * studio's saved rates. Client-supplied prices are never used.
 */
async function priceOrderLines(tx: Prisma.TransactionClient, items: CheckoutInput["items"]): Promise<PricedOrder> {
  const customItems = items.filter((item) => customKindForProductId(item.productId) !== null)
  const catalogueItems = items.filter((item) => customKindForProductId(item.productId) === null)
  const lines: PricedLine[] = []

  if (customItems.length > 0) {
    const settings = await getFramingSettingsForCheckout()
    for (const item of customItems) {
      const kind = customKindForProductId(item.productId)!
      if (!item.custom || item.custom.kind !== kind) {
        throw new CheckoutError(`Please re-enter the size for your ${framingTitle(kind).toLowerCase()}.`)
      }
      const result = calculateFraming(item.custom, settings)
      if (result.oversized) {
        throw new CheckoutError(
          `Your ${framingTitle(kind).toLowerCase()} is larger than we make online (${result.maxLong} × ${result.maxShort} in). Please contact us for a quote.`,
        )
      }
      if (result.price === null) {
        throw new CheckoutError(`${framingTitle(kind)} pricing has changed. Please request a quote for this size.`)
      }
      const summary = describeFraming(item.custom, result)
      lines.push({
        variantId: null,
        title: `${framingTitle(kind)} · ${summary}`.slice(0, 500),
        sku: kind === "mount" ? "CUSTOM-MOUNT-BOARD" : "CUSTOM-STRETCHER",
        quantity: item.quantity,
        unitPrice: result.price,
        taxRate: null,
        isTaxExempt: false,
        hsnCode: null,
        customization: {
          type: "custom-framing",
          input: item.custom,
          summary,
          outsideWidth: result.outsideWidth,
          outsideHeight: result.outsideHeight,
          area: Number(result.area.toFixed(3)),
          runningFeet: Number(result.runningFeet.toFixed(3)),
          verticalSupports: result.vertical,
          horizontalSupports: result.horizontal,
          rate: result.rate,
        },
      })
    }
  }

  const resolved = await resolveCartLines(tx, catalogueItems)
  for (const line of resolved) {
    if (!line.product || !line.variant) {
      throw new CheckoutError(line.reason ?? "An item in your bag is no longer available.")
    }
    if (line.product.status !== "ACTIVE") {
      throw new CheckoutError(`${line.product.title} is no longer available.`)
    }
  }

  // Lines without artwork merge per SKU; lines with the shopper's own files
  // stay separate so every file stays with the frame it belongs to.
  const plain = new Map<string, PricedLine>()
  const stock: PricedOrder["stock"] = new Map()
  for (const line of resolved) {
    const variant = line.variant!
    const product = line.product!
    const quantity = line.input.quantity
    const label = `${product.title}${line.input.size ? ` (size ${line.input.size})` : ""}`
    const wanted = stock.get(variant.id)
    stock.set(variant.id, {
      quantity: (wanted?.quantity ?? 0) + quantity,
      available: variant.inventoryQuantity,
      label,
    })

    const artwork = line.input.artwork ?? []
    const base: PricedLine = {
      variantId: variant.id,
      title: variant.title === "Default" ? product.title : `${product.title} · ${variant.title}`,
      sku: variant.sku,
      quantity,
      unitPrice: Number(variant.price),
      taxRate: product.taxRate !== null && product.taxRate !== undefined ? Number(product.taxRate) : null,
      isTaxExempt: product.isTaxExempt,
      hsnCode: product.hsnCode,
      customization: null,
    }

    if (artwork.length > 0) {
      lines.push({
        ...base,
        customization: {
          type: "artwork",
          artwork: [...artwork].sort((a, b) => a.slot - b.slot).map(({ slot, name, key }) => ({ slot, name, key })),
        },
      })
      continue
    }
    const existing = plain.get(variant.id)
    if (existing) existing.quantity += quantity
    else plain.set(variant.id, base)
  }
  lines.push(...plain.values())

  for (const { quantity, available, label } of stock.values()) {
    if (available < quantity) {
      throw new CheckoutError(available > 0 ? `Only ${available} left of ${label}.` : `${label} just sold out.`)
    }
  }

  return { lines, stock }
}

type OrderTotals = {
  subtotal: number
  discount: number
  automatic: number
  shipping: number
  total: number
  tax: number
  cgst: number
  sgst: number
  igst: number
  promo: CodeDiscount | null
  shippingLabel: string
  originState: string
  priceInclusive: boolean
  items: Array<{
    variantId: string | null
    title: string
    sku: string
    quantity: number
    unitPrice: Prisma.Decimal
    total: Prisma.Decimal
    taxRate: Prisma.Decimal
    tax: Prisma.Decimal
    hsnCode: string
    customization: Prisma.InputJsonValue | typeof Prisma.DbNull
  }>
}

async function computeOrderTotals(
  tx: Prisma.TransactionClient,
  input: CheckoutInput,
  lines: PricedLine[],
): Promise<OrderTotals> {
  const taxSetting = await tx.taxSetting.findFirst()
  const originState = taxSetting?.originState ?? "Delhi"
  const defaultRate = taxSetting?.defaultGstRate ? Number(taxSetting.defaultGstRate) : 12
  const defaultHsn = taxSetting?.defaultHsn ?? "6203"
  const priceInclusive = taxSetting?.priceInclusive ?? true

  const subtotal = lines.reduce((sum, line) => sum + line.unitPrice * line.quantity, 0)
  const totalQuantity = lines.reduce((sum, line) => sum + line.quantity, 0)

  const promo = await resolvePromoCode(tx, input.promoCode, subtotal, totalQuantity)
  const automatic = promo ? 0 : automaticDiscountFor(subtotal)
  const discount = promo ? promo.amount : automatic

  const shippingRule = SHIPPING_METHODS[input.shippingMethod]
  const shipping = promo?.freeShipping ? 0 : shippingRule.price
  const total = Math.max(0, subtotal - discount + shipping)

  // Spread the discount across lines so GST is computed on what was paid.
  const factor = subtotal > 0 ? (subtotal - discount) / subtotal : 1
  let tax = 0
  let cgst = 0
  let sgst = 0
  let igst = 0

  const items = lines.map((line) => {
    const lineTotal = line.unitPrice * line.quantity
    const taxable = Number((lineTotal * factor).toFixed(2))
    const rate = line.isTaxExempt ? 0 : (line.taxRate ?? defaultRate)
    const gst = calculateGst(taxable, rate, priceInclusive, originState, input.state)
    tax += gst.totalGst
    cgst += gst.cgst
    sgst += gst.sgst
    igst += gst.igst
    return {
      variantId: line.variantId,
      title: line.title,
      sku: line.sku,
      quantity: line.quantity,
      unitPrice: new Prisma.Decimal(line.unitPrice),
      total: new Prisma.Decimal(lineTotal),
      taxRate: new Prisma.Decimal(rate),
      tax: new Prisma.Decimal(gst.totalGst),
      hsnCode: line.hsnCode || defaultHsn,
      customization: line.customization ?? Prisma.DbNull,
    }
  })

  return {
    subtotal,
    discount,
    automatic,
    shipping,
    total,
    tax,
    cgst,
    sgst,
    igst,
    promo,
    shippingLabel: shippingRule.label,
    originState,
    priceInclusive,
    items,
  }
}

/* ───────────────────────────── Orders ───────────────────────────── */

export type PlacedOrder = {
  id: string
  number: number
  userId: string | null
  email: string
  total: number
}

export type PlaceOrderOptions = {
  status?: "PENDING" | "CONFIRMED"
  paymentMethod?: string
  paymentDetails?: {
    razorpayOrderId?: string
    razorpayPaymentId?: string
    razorpaySignature?: string
    paidAt?: string
  }
}

/**
 * Turns a storefront checkout submission into a real order. Prices, tax,
 * discounts and stock are all resolved from the database inside one
 * transaction; the client-supplied totals are ignored.
 */
export async function placeStorefrontOrder(
  input: CheckoutInput,
  options?: PlaceOrderOptions,
): Promise<PlacedOrder> {
  const user = await getCurrentUser()
  const prisma = getPrisma()

  const placed = await prisma.$transaction(async (tx) => {
    const { lines, stock } = await priceOrderLines(tx, input.items)
    const totals = await computeOrderTotals(tx, input, lines)
    const { promo } = totals

    const customerName = `${input.firstName} ${input.lastName}`.trim()
    const shippingAddress = {
      name: customerName,
      address1: input.address1,
      address2: input.address2 || undefined,
      city: input.city,
      state: input.state,
      postalCode: input.postalCode,
      country: input.country,
      phone: input.phone,
    }

    const customerUser =
      user ??
      (await tx.user.findFirst({
        where: { email: { equals: input.email.trim(), mode: "insensitive" } },
        select: { id: true },
      }))

    const order = await tx.order.create({
      data: {
        userId: customerUser?.id ?? null,
        email: input.email,
        phone: input.phone,
        status: options?.status ?? "PENDING",
        source: "STOREFRONT",
        currency: "INR",
        subtotal: new Prisma.Decimal(totals.subtotal),
        discount: new Prisma.Decimal(totals.discount),
        shipping: new Prisma.Decimal(totals.shipping),
        tax: new Prisma.Decimal(totals.tax.toFixed(2)),
        cgst: new Prisma.Decimal(totals.cgst.toFixed(2)),
        sgst: new Prisma.Decimal(totals.sgst.toFixed(2)),
        igst: new Prisma.Decimal(totals.igst.toFixed(2)),
        total: new Prisma.Decimal(totals.total),
        taxDetails: {
          originState: totals.originState,
          destinationState: input.state,
          priceInclusive: totals.priceInclusive,
          automaticDiscount: totals.automatic,
          codeDiscount: promo?.amount ?? 0,
          payment: options?.paymentDetails ?? null,
        },
        shippingAddress,
        paymentMethod: options?.paymentMethod ?? input.paymentMethod,
        shippingMethod: totals.shippingLabel,
        discountCode: promo?.code ?? null,
        customerNote: input.giftMessage || null,
        analyticsSessionId: input.analyticsSessionId ?? null,
        items: { create: totals.items },
      },
      select: { id: true, number: true, userId: true, email: true, total: true },
    })

    // Reserve stock now; fulfilment skips the decrement for STOREFRONT orders.
    for (const [variantId, { quantity, label }] of stock) {
      const updated = await tx.productVariant.updateMany({
        where: { id: variantId, inventoryQuantity: { gte: quantity } },
        data: { inventoryQuantity: { decrement: quantity } },
      })
      if (updated.count !== 1) {
        throw new CheckoutError(`${label} just sold out. Please update your bag.`)
      }
    }

    if (promo) {
      await tx.discount.update({
        where: { id: promo.id },
        data: { usageCount: { increment: 1 } },
      })
    }

    if (user) {
      await clearUserCart(tx, user.id)
      await tx.user.update({
        where: { id: user.id },
        data: {
          ...(user.phone ? {} : { phone: input.phone }),
          ...(input.newsletter ? { emailMarketingSubscribed: true } : {}),
        },
      })
    }

    return order
  })

  if (input.newsletter) {
    try {
      await subscribeToNewsletter(input.email, { source: "CHECKOUT", issueCode: false })
    } catch (error) {
      // Never fail a placed order over the mailing list.
      console.error("[checkout] newsletter opt-in failed", error)
    }
  }

  if (input.analyticsSessionId) {
    await markRecordingConverted(input.analyticsSessionId, placed.id)
    try {
      await prisma.analyticsSession.update({
        where: { id: input.analyticsSessionId },
        data: {
          converted: true,
          orderId: placed.id,
          userId: placed.userId ?? undefined,
          lastSeenAt: new Date(),
          events: {
            create: {
              type: "PURCHASE",
              path: "/checkout",
              name: placed.id,
              payload: { orderNumber: placed.number, total: Number(placed.total) },
            },
          },
        },
      })
    } catch {
      // The session may not exist if tracking was blocked; the order still stands.
    }
  }

  return {
    id: placed.id,
    number: placed.number,
    userId: placed.userId,
    email: placed.email,
    total: Number(placed.total),
  }
}

export type CheckoutSummary = {
  subtotal: number
  discount: number
  shipping: number
  tax: number
  total: number
}

/**
 * Validates inventory, prices, promos, shipping and GST without placing an order.
 * Used to verify amounts before initiating payment via Razorpay.
 */
export async function calculateCheckoutSummary(
  input: CheckoutInput,
): Promise<CheckoutSummary> {
  const prisma = getPrisma()

  return prisma.$transaction(async (tx) => {
    const { lines } = await priceOrderLines(tx, input.items)
    const totals = await computeOrderTotals(tx, input, lines)
    return {
      subtotal: totals.subtotal,
      discount: totals.discount,
      shipping: totals.shipping,
      tax: Number(totals.tax.toFixed(2)),
      total: totals.total,
    }
  })
}
