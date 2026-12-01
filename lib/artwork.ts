import { z } from "zod"

/* ───────────────────────────── Files ───────────────────────────── */

export const ARTWORK_EXTENSIONS = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/tiff": "tif",
  "application/pdf": "pdf",
} as const
export type ArtworkContentType = keyof typeof ARTWORK_EXTENSIONS
export const ARTWORK_CONTENT_TYPES = Object.keys(ARTWORK_EXTENSIONS) as ArtworkContentType[]
export const MAX_ARTWORK_BYTES = 20 * 1024 * 1024
/** Most frames in one set that can carry their own artwork. */
export const MAX_ARTWORK_SLOTS = 20

export const artworkKeySchema = z
  .string()
  .regex(/^artwork\/\d{4}\/[0-9a-f-]{36}\.(?:jpg|png|tif|pdf)$/, "Invalid artwork file reference")

export const artworkUploadRequestSchema = z.object({
  filename: z.string().trim().min(1).max(255),
  contentType: z.enum(ARTWORK_CONTENT_TYPES as [ArtworkContentType, ...ArtworkContentType[]], {
    error: "Choose a JPG, PNG, TIFF or PDF file.",
  }),
  size: z.number().int().positive().max(MAX_ARTWORK_BYTES, "Files must be 20 MB or smaller."),
})

/** What the cart and the order keep for each uploaded file. */
export const artworkAttachmentSchema = z.object({
  slot: z.number().int().min(0).max(MAX_ARTWORK_SLOTS - 1),
  name: z.string().trim().min(1).max(255),
  key: artworkKeySchema,
})
export type ArtworkAttachment = z.infer<typeof artworkAttachmentSchema>

export const artworkListSchema = z
  .array(artworkAttachmentSchema)
  .max(MAX_ARTWORK_SLOTS)
  .refine((items) => new Set(items.map((item) => item.slot)).size === items.length, "One file per frame.")

/** Staff-only link that streams (or redirects to) a customer's artwork file. */
export function artworkAdminUrl(key: string) {
  return `/api/artwork/${key}`
}

/* ───────────────────────────── Frames per product ───────────────────────────── */

export type ArtworkSlots =
  /** No customer artwork on this product. */
  | { mode: "none" }
  /** Exactly `count` frames, one upload each. */
  | { mode: "fixed"; count: number }
  /** A set whose size the catalogue doesn't state: the customer adds one file per frame. */
  | { mode: "flexible"; max: number }

const WORD_COUNTS: Record<string, number> = {
  two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, twelve: 12,
  pair: 2, duo: 2, double: 2, diptych: 2, trio: 3, trilogy: 3, triptych: 3, triple: 3, quad: 4, quartet: 4,
}

function clampCount(value: number) {
  return Math.min(MAX_ARTWORK_SLOTS, Math.max(1, Math.round(value)))
}

/** Reads a frame count out of free text ("four-piece", "Set of 3", "Heritage Wheels Duo"). */
export function frameCountFromText(text: string): number | null {
  const lower = text.toLowerCase()
  const setOf = lower.match(/\bset of (\d{1,2})\b/)
  if (setOf) return clampCount(Number(setOf[1]))
  const numeric = lower.match(/\b(\d{1,2})[ -]?(?:piece|pc|pcs|frames?|panels?|photos?|prints?)\b/)
  if (numeric) return clampCount(Number(numeric[1]))
  const spelled = lower.match(
    /\b(two|three|four|five|six|seven|eight|nine|ten|twelve)[ -]?(?:piece|frames?|panels?|photos?|prints?|elegantly framed)\b/,
  )
  if (spelled) return WORD_COUNTS[spelled[1]]
  const named = lower.match(/\b(pair|duo|diptych|trio|trilogy|triptych|quad|quartet)\b/)
  if (named) return WORD_COUNTS[named[1]]
  return null
}

/**
 * How many artwork uploads a product takes. Precedence: the count staff set on
 * the product, then a "Set of N" option the shopper picked, then the title /
 * description / slug. Wall galleries whose size can't be read let the shopper
 * add one file per frame instead of guessing.
 */
export function artworkSlots(
  product: { slug?: string; title?: string; description?: string; editLabel?: string; artworkCount?: number | null },
  selectedOptions: Record<string, string> = {},
): ArtworkSlots {
  if (/mould|mold|stretcher|mount-board/i.test(`${product.slug ?? ""} ${product.title ?? ""}`)) return { mode: "none" }
  if (typeof product.artworkCount === "number") {
    return product.artworkCount > 0 ? { mode: "fixed", count: clampCount(product.artworkCount) } : { mode: "none" }
  }
  for (const value of Object.values(selectedOptions)) {
    const match = value.match(/\bset of (\d{1,2})\b/i)
    if (match) return { mode: "fixed", count: clampCount(Number(match[1])) }
  }
  const fromText =
    frameCountFromText(product.title ?? "") ??
    frameCountFromText(product.description ?? "") ??
    frameCountFromText((product.slug ?? "").replace(/-/g, " "))
  if (fromText) return { mode: "fixed", count: fromText }
  if (/wall.?gallery/i.test(product.editLabel ?? "")) return { mode: "flexible", max: 12 }
  return { mode: "fixed", count: 1 }
}
