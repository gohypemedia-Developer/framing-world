import { z } from "zod"

/* ───────────────────────────── Customer input ───────────────────────────── */

export const MOUNT_QUALITIES = ["Standard", "Acid-Free", "Museum"] as const
export const MOUNT_THICKNESSES = ["0.8", "1.4", "2.2", "3.2"] as const

export const framingInputSchema = z.object({
  kind: z.enum(["mount", "stretcher"]),
  width: z.number().positive().max(1000),
  height: z.number().positive().max(1000),
  border: z.number().min(0).max(24).default(2),
  quality: z.enum(MOUNT_QUALITIES).default("Standard"),
  thickness: z.enum(MOUNT_THICKNESSES).default("1.4"),
})
export type FramingInput = z.infer<typeof framingInputSchema>
export type FramingKind = FramingInput["kind"]

/** Cart/checkout product ids for the two made-to-measure products. */
export const CUSTOM_PRODUCT_IDS = {
  mount: "custom-mount-board",
  stretcher: "custom-stretcher",
} as const satisfies Record<FramingKind, string>

export function customKindForProductId(productId: string): FramingKind | null {
  if (productId === CUSTOM_PRODUCT_IDS.mount) return "mount"
  if (productId === CUSTOM_PRODUCT_IDS.stretcher) return "stretcher"
  return null
}

export function mountRateKey(quality: FramingInput["quality"], thickness: FramingInput["thickness"]) {
  return `${quality}:${thickness}`
}

/* ───────────────────────────── Studio settings ───────────────────────────── */

const money = z.number().min(0).max(1_000_000)
const inches = z.number().positive().max(1000)

export const supportRuleSchema = z.object({
  /** A side longer than this many inches (outside) gets `supports` cross bars. */
  over: inches,
  supports: z.number().int().min(1).max(10),
})
export type SupportRule = z.infer<typeof supportRuleSchema>

export const framingSettingsSchema = z.object({
  mount: z.object({
    /** ₹ per square foot of finished board, keyed by `${quality}:${thickness}`. Null = not sold. */
    rates: z.record(z.string(), money.nullable()).default({}),
    /** Largest board the studio can cut, orientation-independent. */
    maxLong: inches,
    maxShort: inches,
    minimumCharge: money.default(0),
  }),
  stretcher: z.object({
    /** ₹ per running foot of timber (frame + supports). Null = price on request. */
    rate: money.nullable(),
    maxLong: inches,
    maxShort: inches,
    /** Width of each stretcher bar in inches; supports fit between the bars. */
    railWidth: z.number().positive().max(12),
    supportRules: z.array(supportRuleSchema).max(10).default([]),
    minimumCharge: money.default(0),
  }),
})
export type FramingSettings = z.infer<typeof framingSettingsSchema>

/**
 * Starting values until the studio saves its own in Dashboard → Products →
 * Custom framing. Rates stay empty so nothing is sold at a guessed price.
 */
export const DEFAULT_FRAMING_SETTINGS: FramingSettings = {
  mount: { rates: {}, maxLong: 60, maxShort: 40, minimumCharge: 0 },
  stretcher: {
    rate: null,
    maxLong: 96,
    maxShort: 72,
    railWidth: 1.5,
    supportRules: [
      { over: 36, supports: 1 },
      { over: 72, supports: 2 },
    ],
    minimumCharge: 0,
  },
}

/** Lenient read of stored settings; anything malformed falls back to the defaults. */
export function parseFramingSettings(value: unknown): FramingSettings {
  const result = framingSettingsSchema.safeParse(value)
  return result.success ? result.data : DEFAULT_FRAMING_SETTINGS
}

/* ───────────────────────────── Calculation ───────────────────────────── */

function supportsFor(length: number, rules: SupportRule[]) {
  return rules.reduce((count, rule) => (length > rule.over ? Math.max(count, rule.supports) : count), 0)
}

const round2 = (value: number) => Math.round(value * 100) / 100

export type FramingResult = {
  outsideWidth: number
  outsideHeight: number
  /** Square feet of board (mount) or of the finished stretcher face. */
  area: number
  /** Timber in running feet, frame plus supports (stretcher only). */
  runningFeet: number
  /** Supports running top to bottom (they split the width). */
  vertical: number
  /** Supports running side to side (they split the height). */
  horizontal: number
  oversized: boolean
  maxLong: number
  maxShort: number
  rate: number | null
  /** Final price in whole rupees, or null when it needs a quote. */
  price: number | null
}

export function calculateFraming(raw: FramingInput, settings: FramingSettings): FramingResult {
  const input = framingInputSchema.parse(raw)
  const isMount = input.kind === "mount"
  const outsideWidth = round2(input.width + (isMount ? input.border * 2 : 0))
  const outsideHeight = round2(input.height + (isMount ? input.border * 2 : 0))
  const area = (outsideWidth * outsideHeight) / 144

  const limits = isMount ? settings.mount : settings.stretcher
  const longSide = Math.max(outsideWidth, outsideHeight)
  const shortSide = Math.min(outsideWidth, outsideHeight)
  const oversized = longSide > limits.maxLong || shortSide > limits.maxShort

  let vertical = 0
  let horizontal = 0
  let runningFeet = 0
  if (!isMount) {
    const { railWidth, supportRules } = settings.stretcher
    vertical = supportsFor(outsideWidth, supportRules)
    horizontal = supportsFor(outsideHeight, supportRules)
    const verticalLength = Math.max(0, outsideHeight - 2 * railWidth)
    const horizontalLength = Math.max(0, outsideWidth - 2 * railWidth)
    runningFeet = (2 * (outsideWidth + outsideHeight) + vertical * verticalLength + horizontal * horizontalLength) / 12
  }

  const rate = isMount
    ? (settings.mount.rates[mountRateKey(input.quality, input.thickness)] ?? null)
    : settings.stretcher.rate
  const quantity = isMount ? area : runningFeet
  const price =
    rate !== null && rate > 0 && !oversized
      ? Math.max(Math.round(quantity * rate), Math.round(limits.minimumCharge))
      : null

  return {
    outsideWidth,
    outsideHeight,
    area,
    runningFeet,
    vertical,
    horizontal,
    oversized,
    maxLong: limits.maxLong,
    maxShort: limits.maxShort,
    rate,
    price,
  }
}

/** One-line description used for cart lines, orders and quote requests. */
export function describeFraming(input: FramingInput, result: FramingResult) {
  if (input.kind === "mount") {
    return `Artwork ${input.width} × ${input.height} in · ${input.border} in border · outside ${result.outsideWidth} × ${result.outsideHeight} in · ${input.quality}, ${input.thickness} mm`
  }
  const supports = result.vertical + result.horizontal === 0
    ? "no supports"
    : `${result.vertical} vertical / ${result.horizontal} horizontal supports`
  return `Outside ${result.outsideWidth} × ${result.outsideHeight} in · ${result.runningFeet.toFixed(1)} running ft · ${supports}`
}

export function framingTitle(kind: FramingKind) {
  return kind === "mount" ? "Custom Mount Board" : "Custom Stretcher"
}

export function isMoulding(product: { slug?: string; title?: string }) {
  return /mould|mold/i.test(`${product.slug ?? ""} ${product.title ?? ""}`)
}
