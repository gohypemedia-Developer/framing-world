"use client"

import Link from "next/link"
import Image from "next/image"
import { useEffect, useState } from "react"
import {
  ChevronDown,
  LoaderCircle,
  Tag,
  CreditCard,
  QrCode,
  Building2,
  Truck,
  Lock,
  CheckCircle2,
} from "lucide-react"

import { cartLineArtworkSlots, cartLineNotes, cartProductId, useCart } from "@/lib/cart-context"
import { ArtworkUploads } from "@/components/product/ArtworkUploads"
import type { ArtworkSlots } from "@/lib/artwork"
import { toast } from "sonner"

import {
  placeOrderAction,
  createRazorpayOrderAction,
  confirmRazorpayOrderAction,
  validatePromoCodeAction,
  getArtworkSlotsAction,
} from "@/app/actions/checkout"
import { automaticDiscountFor } from "@/lib/checkout-rules"
import { loadRazorpayCheckoutScript } from "@/lib/razorpay-client"
import { getSessionId, track } from "@/lib/analytics-client"
import { usePageContent } from "@/lib/site-content-context"
import { validatePhoneNumber, validatePinCode } from "@/lib/validations/checkout"

export type AppliedPromo = {
  code: string
  title: string
  amount: number
  freeShipping: boolean
  discountType: string
  valueType: string
  value: number
  description: string
}

/* ─────────────────────────────────────────────
   Helpers & Options
───────────────────────────────────────────── */
function parseAmount(price: string | null | undefined): number {
  if (!price) return 0
  const raw = price.replace(/[^\d.]/g, "")
  return parseFloat(raw) || 0
}

function formatPrice(amount: number): string {
  return `₹${amount.toLocaleString("en-IN")}`
}

type ShippingOption = {
  id: string
  label: string
  description: string
  price: number
}

const SHIPPING_OPTIONS: ShippingOption[] = [
  {
    id: "standard",
    label: "Free Delivery",
    description: "Complimentary shipping for all orders",
    price: 0,
  },
]

const INDIAN_STATES = [
  "Andhra Pradesh",
  "Arunachal Pradesh",
  "Assam",
  "Bihar",
  "Chhattisgarh",
  "Delhi",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Odisha",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Tamil Nadu",
  "Telangana",
  "Tripura",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
  "Chandigarh",
  "Jammu & Kashmir",
  "Ladakh",
  "Puducherry",
]

/* ─────────────────────────────────────────────
   Floating Label Field (Framing World Monochrome Style)
───────────────────────────────────────────── */
function FloatingField({
  id,
  label,
  type = "text",
  required,
  value,
  onChange,
  className = "",
  rightBadge,
  maxLength,
  inputMode,
}: {
  id: string
  label: string
  type?: string
  required?: boolean
  value: string
  onChange: (v: string) => void
  className?: string
  rightBadge?: React.ReactNode
  maxLength?: number
  inputMode?: React.HTMLAttributes<HTMLInputElement>["inputMode"]
}) {
  return (
    <div className={`relative ${className}`}>
      <input
        id={id}
        type={type}
        required={required}
        placeholder=" "
        value={value}
        maxLength={maxLength}
        inputMode={inputMode}
        onChange={(e) => onChange(e.target.value)}
        className="peer h-[54px] w-full border border-black/25 bg-white px-3.5 pt-4 text-[14px] font-normal tracking-[0.01em] text-black placeholder-transparent outline-none transition focus:border-black"
      />
      <label
        htmlFor={id}
        className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[14px] text-black/45 transition-all peer-focus:top-3 peer-focus:text-[11px] peer-focus:uppercase peer-focus:tracking-[0.04em] peer-focus:text-black/60 peer-[:not(:placeholder-shown)]:top-3 peer-[:not(:placeholder-shown)]:text-[11px] peer-[:not(:placeholder-shown)]:uppercase peer-[:not(:placeholder-shown)]:tracking-[0.04em]"
      >
        {label}
      </label>
      {rightBadge && (
        <div className="absolute right-3.5 top-1/2 -translate-y-1/2">
          {rightBadge}
        </div>
      )}
    </div>
  )
}

function FloatingSelect({
  id,
  label,
  required,
  value,
  onChange,
  options,
  className = "",
}: {
  id: string
  label: string
  required?: boolean
  value: string
  onChange: (v: string) => void
  options: string[]
  className?: string
}) {
  return (
    <div className={`relative ${className}`}>
      <select
        id={id}
        required={required}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="peer h-[54px] w-full appearance-none border border-black/25 bg-white px-3.5 pt-4 text-[14px] font-normal tracking-[0.01em] text-black outline-none transition focus:border-black"
      >
        <option value="" disabled hidden />
        {options.map((opt) => (
          <option key={opt} value={opt}>
            {opt}
          </option>
        ))}
      </select>
      <label
        htmlFor={id}
        className={`pointer-events-none absolute left-3.5 text-[14px] text-black/45 transition-all ${
          value
            ? "top-3 text-[11px] uppercase tracking-[0.04em] text-black/60"
            : "top-1/2 -translate-y-1/2"
        }`}
      >
        {label}
      </label>
      <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 size-4 -translate-y-1/2 text-black/40" />
    </div>
  )
}

/** Numbered section heading used for each checkout step. */
function SectionHeading({ step, title, note }: { step: number; title: string; note?: string }) {
  return (
    <div className="flex items-start gap-3">
      <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full bg-black text-[12px] text-white">
        {step}
      </span>
      <div className="min-w-0">
        <h2 className="text-[17px] uppercase leading-7 tracking-[0.06em] text-black sm:text-[18px]">{title}</h2>
        {note ? <p className="mt-0.5 text-[12px] leading-relaxed text-black/50">{note}</p> : null}
      </div>
    </div>
  )
}

/** Bag › Details › Payment progress shown above the form. */
function CheckoutSteps({ step, onDetails }: { step: "details" | "payment"; onDetails: () => void }) {
  const itemClass = "uppercase tracking-[0.08em]"
  return (
    <ol className="flex flex-wrap items-center gap-2 text-[11px] text-black/40 sm:text-[12px]">
      <li className={itemClass}>Bag</li>
      <li aria-hidden="true">/</li>
      <li className={itemClass}>
        {step === "payment" ? (
          <button type="button" onClick={onDetails} className="uppercase tracking-[0.08em] text-black/60 underline-offset-4 hover:text-black hover:underline">
            Details
          </button>
        ) : (
          <span className="text-black" aria-current="step">Details</span>
        )}
      </li>
      <li aria-hidden="true">/</li>
      <li className={`${itemClass} ${step === "payment" ? "text-black" : ""}`} aria-current={step === "payment" ? "step" : undefined}>
        Payment
      </li>
    </ol>
  )
}

type PaymentChoice = "online" | "cod"

function PaymentSection({
  method,
  setMethod,
  onlinePaymentEnabled,
  isFreeOrder = false,
  step,
}: {
  step: number
  method: PaymentChoice
  setMethod: (v: PaymentChoice) => void
  onlinePaymentEnabled: boolean
  isFreeOrder?: boolean
}) {
  const page = usePageContent("checkoutPage")

  return (
    <div className="space-y-5">
      <SectionHeading step={step} title={page.text("payment", "heading")} note="All transactions are secure and encrypted." />

      {isFreeOrder ? (
        <div className="border border-black/25 bg-black/[0.02] p-4">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="size-5 text-black" />
            <div>
              <span className="text-[13px] font-normal uppercase tracking-[0.04em] text-black">
                100% Free Order
              </span>
              <p className="text-[11px] text-black/60">
                Your applied coupon covers the full order balance. No payment gateway required.
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div role="radiogroup" aria-label="Payment method" className="divide-y divide-black/15 border border-black/25 bg-white">
          {onlinePaymentEnabled ? (
            <label className={`flex cursor-pointer items-center justify-between gap-4 p-4 ${method === "online" ? "bg-black/[0.03]" : ""}`}>
              <span className="flex items-center gap-3.5">
                <input
                  type="radio"
                  name="payment-method"
                  checked={method === "online"}
                  onChange={() => setMethod("online")}
                  className="size-4 accent-black"
                />
                <span>
                  <span className="block text-[13px] font-normal uppercase tracking-[0.04em] text-black">
                    Pay online
                  </span>
                  <span className="block text-[11px] text-black/50">
                    UPI (Google Pay, PhonePe, Paytm), Cards, Net Banking &amp; Wallets via Razorpay
                  </span>
                </span>
              </span>
              <span className="flex items-center gap-2">
                <QrCode className="size-4 text-black/60" />
                <CreditCard className="size-4 text-black/60" />
                <Building2 className="size-4 text-black/60" />
              </span>
            </label>
          ) : null}
          <label className={`flex cursor-pointer items-center justify-between gap-4 p-4 ${method === "cod" ? "bg-black/[0.03]" : ""}`}>
            <span className="flex items-center gap-3.5">
              <input
                type="radio"
                name="payment-method"
                checked={method === "cod"}
                onChange={() => setMethod("cod")}
                className="size-4 accent-black"
              />
              <span>
                <span className="block text-[13px] font-normal uppercase tracking-[0.04em] text-black">
                  Cash on Delivery
                </span>
                <span className="block text-[11px] text-black/50">
                  Pay in cash or UPI when your order arrives. We will call to confirm before dispatch.
                </span>
              </span>
            </span>
            <Truck className="size-4 text-black/60" />
          </label>
        </div>
      )}

      {/* Security Badge */}
      <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.06em] text-black/55">
        <Lock className="size-3.5" />
        <span>Encrypted &amp; Secure Checkout</span>
      </div>
    </div>
  )
}

/* ─────────────────────────────────────────────
   Right Column: Sticky Framing World Order Summary
───────────────────────────────────────────── */
type CheckoutRightSummaryProps = {
  subtotal: number
  shippingCost: number
  automaticDiscount: number
  promoDiscount: number
  appliedPromo: AppliedPromo | null
  onApplyPromo: (code: string) => Promise<boolean>
  onRemovePromo: () => void
  isApplyingPromo: boolean
}

function CheckoutRightSummary({
  subtotal,
  shippingCost,
  automaticDiscount,
  promoDiscount,
  appliedPromo,
  onApplyPromo,
  onRemovePromo,
  isApplyingPromo,
}: CheckoutRightSummaryProps) {
  const page = usePageContent("checkoutPage")
  const { cart } = useCart()
  const [bagOpen, setBagOpen] = useState(true)
  const [promoOpen, setPromoOpen] = useState(Boolean(appliedPromo))
  const [inputCode, setInputCode] = useState("")

  const totalDiscount = appliedPromo ? promoDiscount : automaticDiscount
  const total = Math.max(0, subtotal - totalDiscount + shippingCost)

  const totalItemCount = cart.reduce((s, i) => s + i.quantity, 0)

  const handleApplyClick = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!inputCode.trim() || isApplyingPromo) return
    const success = await onApplyPromo(inputCode.trim())
    if (success) {
      setInputCode("")
    }
  }

  return (
    <aside className="bg-brand-cream p-5 sm:p-7 lg:sticky lg:top-[calc(var(--main-navbar-height)+1.5rem)]">
      {/* Collapsible Shopping Bag Preview */}
      <div>
        <button
          type="button"
          onClick={() => setBagOpen((b) => !b)}
          className="flex w-full items-center justify-between text-[15px] font-normal uppercase tracking-[0.04em] text-black transition-opacity hover:opacity-75"
        >
          <span>
            Shopping Bag ({totalItemCount} {totalItemCount === 1 ? "item" : "items"})
          </span>
          <ChevronDown
            className={`size-4 text-black/60 transition-transform duration-200 ${
              bagOpen ? "rotate-180" : ""
            }`}
          />
        </button>

        {bagOpen && cart.length > 0 && (
          <div className="mt-5 space-y-5 border-t border-black/10 pt-5">
            {cart.map((item) => (
              <div
                key={`${item.id}-${item.size}`}
                className="flex items-start gap-4"
              >
                <div className="relative h-21 w-16 shrink-0">
                  <div className="relative size-full overflow-hidden bg-white">
                    <Image
                      src={item.image}
                      alt={item.alt || item.title || ""}
                      fill
                      sizes="64px"
                      className="object-cover"
                    />
                  </div>
                  <span className="absolute -right-2 -top-2 flex size-5 items-center justify-center rounded-full bg-black text-[11px] font-normal text-white">
                    {item.quantity}
                  </span>
                </div>
                <div className="min-w-0 flex-1 space-y-1">
                  <p className="line-clamp-2 text-[13px] font-normal uppercase leading-snug tracking-[0.03em] text-black">
                    {item.title}
                  </p>
                  <p className="text-[12px] leading-snug text-black/55">
                    {item.size}
                  </p>
                  {cartLineNotes(item).map((note) => (
                    <p key={note} className="text-[11px] text-black/55">{note}</p>
                  ))}
                </div>
                <p className="shrink-0 text-[13px] font-normal text-black">
                  {formatPrice(parseAmount(item.price) * item.quantity)}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Price breakdown */}
      <div className="mt-6 space-y-3 border-t border-black/10 pt-5 text-[13px] tracking-[0.02em]">
        <div className="flex items-center justify-between text-black/80">
          <span className="uppercase tracking-[0.04em]">Subtotal</span>
          <span>{formatPrice(subtotal)}</span>
        </div>

        {!appliedPromo && automaticDiscount > 0 && (
          <div className="flex items-center justify-between text-black font-normal">
            <span className="uppercase tracking-[0.04em]">Extra 10% off ₹2,999+</span>
            <span>-{formatPrice(automaticDiscount)}</span>
          </div>
        )}

        {appliedPromo && promoDiscount > 0 && (
          <div className="flex items-center justify-between text-black font-normal">
            <span className="flex items-center gap-1.5 uppercase tracking-[0.04em]">
              <Tag className="size-3" />
              Coupon ({appliedPromo.code})
            </span>
            <span className="text-black">-{formatPrice(promoDiscount)}</span>
          </div>
        )}

        {appliedPromo && appliedPromo.freeShipping && (
          <div className="flex items-center justify-between text-black font-normal">
            <span className="flex items-center gap-1.5 uppercase tracking-[0.04em]">
              <Tag className="size-3" />
              Coupon ({appliedPromo.code})
            </span>
            <span className="text-black uppercase">Free Shipping</span>
          </div>
        )}

        <div className="flex items-center justify-between text-black/80">
          <span className="uppercase tracking-[0.04em]">GST (Taxes)</span>
          <span className="text-[12px] text-black/55">
            Included ({formatPrice(Math.max(0, Math.round(((subtotal - totalDiscount) * 12) / 112)))})
          </span>
        </div>

        <div className="flex items-center justify-between text-black/80">
          <span className="uppercase tracking-[0.04em]">Shipping</span>
          <span className="font-normal text-black uppercase tracking-[0.04em]">
            {shippingCost === 0 ? "FREE" : formatPrice(shippingCost)}
          </span>
        </div>
      </div>

      {/* Promo Code Accordion */}
      {page.show("promo") ? (
        <div className="mt-5 border-t border-black/10 pt-4">
          <button
            type="button"
            onClick={() => setPromoOpen((p) => !p)}
            className="flex w-full items-center justify-between text-[13px] uppercase tracking-[0.04em] text-black/60 transition-colors hover:text-black"
          >
            <span className="flex items-center gap-2">
              <Tag className="size-3.5" />
              {page.text("promo", "label")}
            </span>
            <ChevronDown
              className={`size-4 transition-transform duration-200 ${
                promoOpen ? "rotate-180" : ""
              }`}
            />
          </button>

          {promoOpen && (
            <div className="mt-3">
              {appliedPromo ? (
                <div className="flex items-center justify-between border border-black/15 bg-white px-3.5 py-3">
                  <div className="flex items-center gap-2.5">
                    <CheckCircle2 className="size-4 text-black" />
                    <div>
                      <p className="text-[12px] font-semibold uppercase tracking-[0.04em] text-black">
                        {appliedPromo.code}
                      </p>
                      <p className="text-[11px] text-black/60">
                        {appliedPromo.description}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={onRemovePromo}
                    className="text-[11px] uppercase tracking-[0.04em] text-black/60 underline hover:text-black"
                  >
                    Remove
                  </button>
                </div>
              ) : (
                <form onSubmit={handleApplyClick} className="flex gap-2">
                  <input
                    type="text"
                    value={inputCode}
                    onChange={(e) => setInputCode(e.target.value.toUpperCase())}
                    placeholder="Enter coupon code"
                    disabled={isApplyingPromo}
                    className="h-11 min-w-0 flex-1 border border-black/20 bg-white px-3 text-[12px] uppercase tracking-[0.04em] placeholder:normal-case placeholder:text-black/35 focus:border-black focus:outline-none disabled:opacity-50"
                  />
                  <button
                    type="submit"
                    disabled={isApplyingPromo || !inputCode.trim()}
                    className="flex items-center justify-center min-w-[72px] border border-black bg-black px-4 text-[12px] uppercase tracking-[0.04em] text-white transition-opacity hover:opacity-85 disabled:opacity-50"
                  >
                    {isApplyingPromo ? (
                      <LoaderCircle className="size-3.5 animate-spin" />
                    ) : (
                      "Apply"
                    )}
                  </button>
                </form>
              )}
            </div>
          )}
        </div>
      ) : null}

      {/* Total */}
      <div className="mt-5 border-t border-black pt-4">
        <div className="flex items-baseline justify-between">
          <span className="text-[15px] font-normal uppercase tracking-[0.04em] text-black">
            Total
          </span>
          <span className="text-[24px] font-normal tracking-[0.02em] text-black">
            {formatPrice(total)}
          </span>
        </div>
        <p className="mt-1 text-right text-[11px] text-black/45">Inclusive of all taxes</p>

      </div>

      {/* Authenticity & Perks */}
      {page.show("trust") && page.lines("trust", "lines").length > 0 ? (
        <div className="mt-6 space-y-2 border-t border-black/10 pt-5 text-center text-[11px] uppercase tracking-[0.04em] text-black/55">
          {page.lines("trust", "lines").map((line, index) =>
            index === 0 ? (
              <div key={line} className="flex items-center justify-center gap-1.5 text-black/80 font-normal">
                <Lock className="size-3.5" />
                <span>{line}</span>
              </div>
            ) : (
              <p key={line}>{line}</p>
            ),
          )}
        </div>
      ) : null}
    </aside>
  )
}

/* ─────────────────────────────────────────────
   Main Checkout & Payment Page
───────────────────────────────────────────── */
export function CheckoutPage({ onlinePaymentEnabled }: { onlinePaymentEnabled: boolean }) {
  const page = usePageContent("checkoutPage")
  const { cart, isLoaded, clearCart, setLineArtwork } = useCart()
  const [uploadingArtwork, setUploadingArtwork] = useState(false)

  // Frame counts read from each product on the server (staff-set count,
  // description…), so every bag line shows one upload per frame — including
  // lines added before the count was saved with the bag.
  const slotLines = cart
    .filter((item) => !item.custom)
    .map((item) => ({ productId: cartProductId(item), size: item.size }))
  const slotLinesKey = JSON.stringify(slotLines)
  const [serverSlots, setServerSlots] = useState<{ key: string; slots: Record<string, ArtworkSlots> } | null>(null)
  useEffect(() => {
    if (!isLoaded || slotLines.length === 0) return
    let cancelled = false
    getArtworkSlotsAction(slotLines).then((slots) => {
      if (!cancelled) setServerSlots({ key: slotLinesKey, slots })
    })
    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- slotLinesKey captures slotLines
  }, [isLoaded, slotLinesKey])
  const slotsReady = slotLines.length === 0 || serverSlots !== null

  // Bag lines that can take the shopper's own artwork (one file per frame).
  const artworkLines = slotsReady
    ? cart.flatMap((item, index) => {
        const slots = serverSlots?.slots[`${cartProductId(item)}|${item.size}`] ?? cartLineArtworkSlots(item)
        return slots.mode === "none" ? [] : [{ item, index, slots }]
      })
    : []

  /** Artwork is required at checkout: every frame of a fixed set, at least one file for a flexible set. */
  const artworkNeeded = (slots: (typeof artworkLines)[number]["slots"]) => (slots.mode === "fixed" ? slots.count : 1)
  const missingArtworkLines = artworkLines.filter(
    ({ item, slots }) => (item.artwork?.length ?? 0) < artworkNeeded(slots),
  )
  // Highlight the missing uploads only after the shopper has tried to continue.
  const [artworkAttempted, setArtworkAttempted] = useState(false)

  // Form State
  const [email, setEmail] = useState("")
  const [newsletter, setNewsletter] = useState(true)
  const [firstName, setFirstName] = useState("")
  const [lastName, setLastName] = useState("")
  const [address, setAddress] = useState("")
  const [apartment, setApartment] = useState("")
  const [city, setCity] = useState("")
  const [state, setState] = useState("Delhi")
  const [pincode, setPincode] = useState("")
  const [phone, setPhone] = useState("")
  const [giftNote, setGiftNote] = useState(false)
  const [giftMessage, setGiftMessage] = useState("")
  const [shippingMethodId, setShippingMethodId] = useState("standard")

  // Step management
  const [step, setStep] = useState<"details" | "payment">("details")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [orderComplete, setOrderComplete] = useState(false)
  const [orderId, setOrderId] = useState("")
  const [paymentChoice, setPaymentChoice] = useState<PaymentChoice>(onlinePaymentEnabled ? "online" : "cod")
  const [paidMethod, setPaidMethod] = useState<"online" | "cod" | "free">("online")
  const [appliedPromo, setAppliedPromo] = useState<AppliedPromo | null>(null)
  const [isApplyingPromo, setIsApplyingPromo] = useState(false)

  useEffect(() => {
    // Once per checkout visit, after the saved bag has loaded from storage.
    if (isLoaded && cart.length > 0) {
      track("BEGIN_CHECKOUT", {
        payload: { items: cart.reduce((sum, item) => sum + item.quantity, 0) },
      })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isLoaded])

  const selectedShipping =
    SHIPPING_OPTIONS.find((o) => o.id === shippingMethodId) ?? SHIPPING_OPTIONS[0]

  const subtotal = cart.reduce(
    (sum, item) => sum + parseAmount(item.price) * item.quantity,
    0
  )
  const totalQuantity = cart.reduce((sum, item) => sum + item.quantity, 0)
  const automaticDiscount = automaticDiscountFor(subtotal)
  const promoDiscount = appliedPromo
    ? appliedPromo.valueType === "PERCENTAGE"
      ? Math.round((subtotal * appliedPromo.value) / 100)
      : Math.min(subtotal, Math.round(appliedPromo.value))
    : 0
  const totalDiscount = appliedPromo ? promoDiscount : automaticDiscount
  const shippingCost = appliedPromo?.freeShipping ? 0 : selectedShipping.price
  const finalTotal = Math.max(0, subtotal - totalDiscount + shippingCost)

  const handleApplyPromo = async (code: string): Promise<boolean> => {
    setIsApplyingPromo(true)
    try {
      const res = await validatePromoCodeAction(code, subtotal, totalQuantity)
      if (!res.success) {
        toast.error(res.message)
        setIsApplyingPromo(false)
        return false
      }
      setAppliedPromo(res)
      toast.success(`Coupon "${res.code}" applied!`)
      setIsApplyingPromo(false)
      return true
    } catch (err: any) {
      toast.error(err?.message || "Failed to apply coupon.")
      setIsApplyingPromo(false)
      return false
    }
  }

  const handleRemovePromo = () => {
    setAppliedPromo(null)
    toast.info("Coupon removed.")
  }

  const handleContinueToPayment = (e: React.FormEvent) => {
    e.preventDefault()
    if (uploadingArtwork) {
      toast.error("Please wait for your artwork to finish uploading.")
      return
    }
    if (!slotsReady) {
      toast.error("Just a moment – loading your frames.")
      return
    }
    if (missingArtworkLines.length > 0) {
      setArtworkAttempted(true)
      const { item, slots } = missingArtworkLines[0]
      const needed = artworkNeeded(slots)
      toast.error(
        needed > 1
          ? `Please upload all ${needed} artwork files for "${item.title}" to continue.`
          : `Please upload your artwork for "${item.title}" to continue.`,
      )
      document.getElementById("checkout-artwork")?.scrollIntoView({ behavior: "smooth", block: "start" })
      return
    }
    const phoneCheck = validatePhoneNumber(phone)
    if (!phoneCheck.isValid && phoneCheck.error) {
      toast.error(phoneCheck.error)
      return
    }
    const pinCheck = validatePinCode(pincode)
    if (!pinCheck.isValid && pinCheck.error) {
      toast.error(pinCheck.error)
      return
    }
    setStep("payment")
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  // Preload Razorpay Checkout script when entering payment step
  useEffect(() => {
    if (step === "payment") {
      loadRazorpayCheckoutScript().catch(() => {})
    }
  }, [step])

  const handlePlaceOrder = async () => {
    if (isSubmitting) return

    if (!slotsReady || missingArtworkLines.length > 0) {
      setArtworkAttempted(true)
      setStep("details")
      toast.error("Please upload your artwork for every frame before placing the order.")
      return
    }

    if (!email || !firstName || !address || !city || !state || !pincode || !phone) {
      toast.error("Please fill in all required shipping details.")
      setStep("details")
      return
    }

    const phoneCheck = validatePhoneNumber(phone)
    if (!phoneCheck.isValid && phoneCheck.error) {
      toast.error(phoneCheck.error)
      setStep("details")
      return
    }

    const pinCheck = validatePinCode(pincode)
    if (!pinCheck.isValid && pinCheck.error) {
      toast.error(pinCheck.error)
      setStep("details")
      return
    }

    setIsSubmitting(true)

    const basePayload = {
      email,
      firstName,
      lastName,
      phone,
      address1: address,
      address2: apartment,
      city,
      state,
      postalCode: pincode,
      country: "India",
      shippingMethod: shippingMethodId,
      paymentMethod: finalTotal === 0 ? "FREE_PROMO" : "razorpay",
      promoCode: appliedPromo?.code ? appliedPromo.code : undefined,
      giftMessage: giftNote && giftMessage ? giftMessage : undefined,
      newsletter,
      analyticsSessionId: getSessionId(),
      items: cart.map((item) => ({
        productId: cartProductId(item),
        size: item.size,
        quantity: item.quantity,
        ...(item.artwork?.length ? { artwork: item.artwork } : {}),
        ...(item.custom ? { custom: item.custom } : {}),
      })),
    }

    // Free Order via 100% discount promo coupon
    if (finalTotal === 0) {
      try {
        const orderRes = await placeOrderAction({
          ...basePayload,
          paymentMethod: "FREE_PROMO",
        })
        if (!orderRes.success) {
          setIsSubmitting(false)
          toast.error(orderRes.message)
          return
        }

        setOrderId(orderRes.reference)
        setPaidMethod("free")
        setIsSubmitting(false)
        setOrderComplete(true)
        clearCart()
        toast.success("Order confirmed successfully!")
        return
      } catch (err: any) {
        console.error("Free order confirmation failed:", err)
        setIsSubmitting(false)
        toast.error(err?.message || "Could not confirm order. Please try again.")
        return
      }
    }

    // Cash on Delivery: the order is saved as pending and confirmed by the shop.
    if (paymentChoice === "cod" || !onlinePaymentEnabled) {
      try {
        const orderRes = await placeOrderAction({ ...basePayload, paymentMethod: "cod" })
        if (!orderRes.success) {
          setIsSubmitting(false)
          toast.error(orderRes.message)
          return
        }
        setOrderId(orderRes.reference)
        setPaidMethod("cod")
        setIsSubmitting(false)
        setOrderComplete(true)
        clearCart()
        window.scrollTo({ top: 0 })
        toast.success("Order placed successfully!")
      } catch (err) {
        console.error("COD order failed:", err)
        setIsSubmitting(false)
        toast.error("We couldn’t place your order right now. Please try again.")
      }
      return
    }

    // Online Payment via Razorpay Live Gateway
    try {
      const scriptReady = await loadRazorpayCheckoutScript()
      if (!scriptReady || !window.Razorpay) {
        setIsSubmitting(false)
        toast.error("Could not load payment gateway. Please check your internet connection and try again.")
        return
      }

      const createRes = await createRazorpayOrderAction(basePayload)
      if (!createRes.success) {
        setIsSubmitting(false)
        toast.error(createRes.message)
        return
      }

      const rzp = new window.Razorpay({
        key: createRes.keyId,
        amount: createRes.amount,
        currency: createRes.currency,
        name: "Framing World",
        description: `Order Checkout (${cart.reduce((s, i) => s + i.quantity, 0)} items)`,
        image: "/brand/logo.webp",
        order_id: createRes.razorpayOrderId,
        prefill: {
          name: `${firstName} ${lastName}`.trim(),
          email: email.trim(),
          contact: phone.trim(),
        },
        notes: {
          city,
          state,
          pincode,
        },
        theme: {
          color: "#000000",
        },
        modal: {
          confirm_close: true,
          ondismiss: () => {
            setIsSubmitting(false)
            toast.info("Payment window closed. You can complete your order anytime.")
          },
        },
        handler: async (response) => {
          try {
            const confirmRes = await confirmRazorpayOrderAction({
              ...basePayload,
              paymentMethod: "razorpay",
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
            })

            if (!confirmRes.success) {
              setIsSubmitting(false)
              toast.error(confirmRes.message)
              return
            }

            setOrderId(confirmRes.reference)
            setPaidMethod("online")
            setIsSubmitting(false)
            setOrderComplete(true)
            clearCart()
            window.scrollTo({ top: 0 })
            toast.success("Payment verified! Order confirmed.")
          } catch (err) {
            console.error("Payment confirmation failed:", err)
            setIsSubmitting(false)
            toast.error(
              `Payment was received (Ref: ${response.razorpay_payment_id}), but confirmation encountered an issue. Framing World support is investigating.`
            )
          }
        },
      })

      rzp.on("payment.failed", (errorData: any) => {
        setIsSubmitting(false)
        const reason =
          errorData?.error?.description || "Payment was declined. Please try another card or UPI."
        toast.error(reason)
      })

      rzp.open()
    } catch (err) {
      console.error("Razorpay initiation error:", err)
      setIsSubmitting(false)
      toast.error("Unable to initiate payment with Razorpay. Please try again.")
    }
  }

  // Order Confirmed Screen
  if (orderComplete) {
    return (
      <main className="flex-1 bg-white text-black">
        <div className="mx-auto max-w-2xl px-4 py-16 text-center sm:px-6 sm:py-24">
          <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-black text-white">
            <CheckCircle2 className="size-10" />
          </div>
          <h1 className="type-title mt-6 text-black">
            {page.text("thankYou", "heading")}
          </h1>
          <p className="mt-2 text-[14px] uppercase tracking-[0.04em] text-black/60">
            Order Reference: <strong className="text-black">{orderId}</strong>
          </p>
          <p className="mx-auto mt-4 max-w-md text-[13px] leading-[1.5] text-black/60">
            {page.text("thankYou", "text")}{" "}
            <strong className="text-black">{email || "your email"}</strong>.
          </p>

          <div className="mt-10 border border-black/15 bg-neutral-50 p-6 text-left">
            <h3 className="text-[13px] font-normal uppercase tracking-[0.04em] text-black">
              Delivery Destination
            </h3>
            <p className="mt-2 text-[13px] text-black/80">
              {firstName} {lastName}
            </p>
            <p className="text-[12px] text-black/60">{address}</p>
            {apartment && <p className="text-[12px] text-black/60">{apartment}</p>}
            <p className="text-[12px] text-black/60">
              {city}, {state} - {pincode}
            </p>
            <p className="mt-3 text-[12px] uppercase tracking-[0.04em] text-black font-normal">
              Estimated Delivery: {selectedShipping.label} (3–5 business days)
            </p>
            <p className="mt-1 text-[12px] uppercase tracking-[0.04em] text-black/60">
              Payment: {paidMethod === "cod" ? "Cash on Delivery" : paidMethod === "free" ? "Covered by coupon" : "Paid online"}
            </p>
          </div>

          <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Link
              href="/track-order"
              className="inline-flex h-12 w-full items-center justify-center bg-black px-8 text-[14px] uppercase tracking-[0.04em] text-white transition-opacity hover:opacity-90 sm:w-auto"
            >
              Track Order
            </Link>
            <Link
              href="/collections"
              className="inline-flex h-12 w-full items-center justify-center border border-black px-8 text-[14px] uppercase tracking-[0.04em] text-black transition-colors hover:bg-black hover:text-white sm:w-auto"
            >
              Continue Shopping
            </Link>
            <Link
              href="/"
              className="inline-flex h-12 w-full items-center justify-center border border-black/20 px-8 text-[14px] uppercase tracking-[0.04em] text-black/70 transition-colors hover:border-black hover:text-black sm:w-auto"
            >
              Return to Home
            </Link>
          </div>
        </div>
      </main>
    )
  }

  if (!isLoaded) {
    return (
      <main className="flex flex-1 items-center justify-center bg-white py-24 text-black/50">
        <LoaderCircle className="size-6 animate-spin" aria-label="Loading your bag" />
      </main>
    )
  }

  if (cart.length === 0) {
    return (
      <main className="flex flex-1 flex-col items-center justify-center bg-white px-4 py-24 text-center text-black">
        <h1 className="type-title">Your bag is empty</h1>
        <Link
          href="/shop"
          className="mt-8 inline-flex h-11 items-center bg-brand-cta px-8 text-[13px] font-medium uppercase tracking-[0.2em] text-white hover:bg-brand-terracotta"
        >
          Shop now
        </Link>
      </main>
    )
  }

  return (
    <main className="flex-1 bg-white text-black">
      {/* ─── MAIN TWO-COLUMN CHECKOUT BODY ─── */}
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
        {/* Page header */}
        <header className="mb-8 border-b border-black/10 pb-6 sm:mb-10">
          <h1 className="type-title">Checkout</h1>
          <div className="mt-3">
            <CheckoutSteps step={step} onDetails={() => setStep("details")} />
          </div>
        </header>

        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_400px] lg:items-start xl:gap-16">

          {/* ─── LEFT COLUMN: Steps Form ─── */}
          <div className="space-y-10">

            {step === "details" ? (
              <form onSubmit={handleContinueToPayment} className="space-y-10">
                {/* 1. Email Address */}
                <section className="space-y-5">
                  <SectionHeading step={1} title={page.text("contact", "heading")} />
                  <FloatingField
                    id="email"
                    label="Email *"
                    type="email"
                    required
                    value={email}
                    onChange={setEmail}
                  />
                  <label className="flex cursor-pointer items-start gap-3 pt-1">
                    <input
                      type="checkbox"
                      checked={newsletter}
                      onChange={(e) => setNewsletter(e.target.checked)}
                      className="mt-0.5 size-4 accent-black"
                    />
                    <span className="text-[12px] leading-[1.5] text-black/60">
                      {page.text("contact", "newsletter")}{" "}
                      via email or other channels. See{" "}
                      <Link href="/privacy" className="underline hover:text-black">
                        Privacy Policy
                      </Link>
                      , which includes our Notice of Financial Incentive and the{" "}
                      <Link href="/terms" className="underline hover:text-black">
                        Terms and Conditions
                      </Link>
                      , for more information.
                    </span>
                  </label>
                </section>

                {/* 2. Shipping To */}
                <section className="space-y-5 border-t border-black/10 pt-10">
                  <SectionHeading
                    step={2}
                    title={page.text("shipping", "heading")}
                    note={page.text("shipping", "note") || undefined}
                  />

                  <div className="space-y-3.5">
                    <div className="grid grid-cols-2 gap-3.5">
                      <FloatingField
                        id="first-name"
                        label="First Name *"
                        required
                        value={firstName}
                        onChange={setFirstName}
                      />
                      <FloatingField
                        id="last-name"
                        label="Last Name"
                        value={lastName}
                        onChange={setLastName}
                      />
                    </div>

                    <FloatingField
                      id="address"
                      label="Address *"
                      required
                      value={address}
                      onChange={setAddress}
                    />

                    <FloatingField
                      id="apartment"
                      label="Apartment, Suite, Etc (optional)"
                      value={apartment}
                      onChange={setApartment}
                    />

                    <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
                      <FloatingField
                        id="city"
                        label="City *"
                        required
                        value={city}
                        onChange={setCity}
                      />
                      <FloatingSelect
                        id="state"
                        label="State *"
                        required
                        value={state}
                        onChange={setState}
                        options={INDIAN_STATES}
                      />
                      <FloatingField
                        id="zipcode"
                        label="PIN Code *"
                        required
                        value={pincode}
                        maxLength={6}
                        inputMode="numeric"
                        onChange={(v) => setPincode(v.replace(/\D/g, "").slice(0, 6))}
                      />
                    </div>

                    <FloatingField
                      id="phone"
                      label="Phone Number (to ensure delivery) *"
                      type="tel"
                      required
                      value={phone}
                      maxLength={10}
                      inputMode="numeric"
                      onChange={(v) => setPhone(v.replace(/\D/g, "").slice(0, 10))}
                    />

                    {/* Free Gift Note Checkbox */}
                    {page.show("gift") ? (
                    <div className="pt-2">
                      <label className="flex cursor-pointer items-center gap-3 text-[13px] uppercase tracking-[0.04em] text-black/75 transition-colors hover:text-black">
                        <input
                          type="checkbox"
                          checked={giftNote}
                          onChange={(e) => setGiftNote(e.target.checked)}
                          className="size-4 accent-black"
                        />
                        {page.text("gift", "label")}
                      </label>
                      {giftNote && (
                        <textarea
                          value={giftMessage}
                          onChange={(e) => setGiftMessage(e.target.value)}
                          maxLength={300}
                          rows={3}
                          placeholder="Enter your personal message for the recipient..."
                          className="mt-3 w-full border border-black/25 bg-white p-3 text-[13px] leading-[1.5] placeholder:text-black/35 focus:border-black focus:outline-none"
                        />
                      )}
                    </div>
                    ) : null}
                  </div>
                </section>

                {/* 3. Your artwork: upload or change files for every frame in the bag */}
                {artworkLines.length > 0 ? (
                  <section id="checkout-artwork" className="scroll-mt-[calc(var(--main-navbar-height)+1.5rem)] space-y-5 border-t border-black/10 pt-10">
                    <SectionHeading
                      step={3}
                      title="Your artwork *"
                      note="Upload a photo or artwork for every frame – we print and frame exactly what you send."
                    />
                    <div className="space-y-4">
                      {artworkLines.map(({ item, index, slots }) => {
                        const missing = artworkAttempted && (item.artwork?.length ?? 0) < artworkNeeded(slots)
                        return (
                        <div
                          key={`${cartProductId(item)}|${item.size}|${index}`}
                          className={`flex gap-4 p-4 ${missing ? "bg-red-50 ring-1 ring-red-300" : "bg-brand-cream/60"}`}
                        >
                          <div className="relative h-16 w-12 shrink-0 overflow-hidden bg-white">
                            <Image src={item.image} alt="" fill sizes="48px" className="object-cover" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <ArtworkUploads
                              compact
                              legend={
                                <span className="block">
                                  <span className="block truncate text-[13px] uppercase tracking-[0.03em] text-black">{item.title}</span>
                                  {item.size ? (
                                    <span className="block truncate text-[12px] text-black/50">{item.size}</span>
                                  ) : null}
                                </span>
                              }
                              slots={slots}
                              value={item.artwork ?? []}
                              onChange={(files) => setLineArtwork(item.id, item.size, files)}
                              onBusy={setUploadingArtwork}
                            />
                            {missing ? (
                              <p role="alert" className="mt-2 text-[12px] text-red-700">
                                {artworkNeeded(slots) > 1
                                  ? `Add a file for each of the ${artworkNeeded(slots)} frames to continue.`
                                  : "Add your artwork to continue."}
                              </p>
                            ) : null}
                          </div>
                        </div>
                        )
                      })}
                    </div>
                  </section>
                ) : null}

                {/* Continue to Payment CTA */}
                <div className="border-t border-black/10 pt-8">
                  <button
                    type="submit"
                    disabled={uploadingArtwork || !slotsReady}
                    className="flex h-13 w-full items-center justify-center bg-black text-[14px] font-normal uppercase tracking-[0.04em] text-white transition-opacity hover:opacity-90 active:scale-[0.99] disabled:opacity-50"
                  >
                    {uploadingArtwork ? "Uploading artwork…" : "Continue to Payment"}
                  </button>
                </div>
              </form>
            ) : (
              /* Step 2: Payment View */
              <div className="space-y-8">
                {/* Recap of the details step, Shopify-style */}
                <div className="divide-y divide-black/10 border border-black/15 text-[13px]">
                  {[
                    { label: "Contact", value: email },
                    {
                      label: "Ship to",
                      value: [address, apartment, `${city}, ${state} ${pincode}`].filter(Boolean).join(", "),
                    },
                    { label: "Phone", value: phone },
                  ].map((row) => (
                    <div key={row.label} className="flex items-start gap-4 px-4 py-3.5">
                      <span className="w-16 shrink-0 text-[11px] uppercase tracking-[0.06em] text-black/45 sm:w-20">
                        {row.label}
                      </span>
                      <span className="min-w-0 flex-1 wrap-break-word text-black">{row.value}</span>
                      <button
                        type="button"
                        onClick={() => setStep("details")}
                        className="shrink-0 text-[12px] text-black/60 underline underline-offset-4 hover:text-black"
                      >
                        Change
                      </button>
                    </div>
                  ))}
                </div>

                <PaymentSection
                  step={artworkLines.length > 0 ? 4 : 3}
                  method={paymentChoice}
                  setMethod={setPaymentChoice}
                  onlinePaymentEnabled={onlinePaymentEnabled}
                  isFreeOrder={finalTotal === 0}
                />

                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={handlePlaceOrder}
                  className="flex h-13 w-full items-center justify-center gap-2 bg-black text-[14px] font-normal uppercase tracking-[0.04em] text-white transition-opacity hover:opacity-90 disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <>
                      <LoaderCircle className="size-4 animate-spin" />
                      Securing Order…
                    </>
                  ) : finalTotal === 0 ? (
                    "Complete Order (Free)"
                  ) : paymentChoice === "cod" || !onlinePaymentEnabled ? (
                    `Place Order · ${formatPrice(finalTotal)}`
                  ) : (
                    `Pay ${formatPrice(finalTotal)}`
                  )}
                </button>
              </div>
            )}

            {/* Footer Trust and Legal */}
            {page.show("footerLinks") ? (
            <div className="space-y-3 border-t border-black/10 pt-8 text-[12px] uppercase tracking-[0.04em] text-black/55">
              <p>
                {page.text("footerLinks", "returns")} ·{" "}
                <Link href="/returns-policy" className="underline hover:text-black">
                  Return Policy
                </Link>
              </p>
              <p>
                Need help?{" "}
                <a href="mailto:framingworld@gmail.com" className="underline hover:text-black">
                  Email us
                </a>{" "}
                or{" "}
                <Link href="/contact" className="underline hover:text-black">
                  Contact Us
                </Link>
              </p>
              <p className="text-[11px] normal-case text-black/50">
                By submitting my information I agree to the{" "}
                <Link href="/terms" className="underline hover:text-black">
                  Terms and Conditions
                </Link>{" "}
                and{" "}
                <Link href="/privacy" className="underline hover:text-black">
                  Privacy Policy
                </Link>
                .
              </p>
            </div>
            ) : null}
          </div>

          {/* ─── RIGHT COLUMN: Order Summary ─── */}
          <CheckoutRightSummary
            subtotal={subtotal}
            shippingCost={shippingCost}
            automaticDiscount={automaticDiscount}
            promoDiscount={promoDiscount}
            appliedPromo={appliedPromo}
            onApplyPromo={handleApplyPromo}
            onRemovePromo={handleRemovePromo}
            isApplyingPromo={isApplyingPromo}
          />
        </div>
      </div>
    </main>
  )
}
