import "server-only"

import { createHash } from "node:crypto"
import { existsSync, readFileSync, statSync } from "node:fs"
import path from "node:path"

import type { ProductCard } from "@/components/home/TrendingSection"
import { SHARED_CARD_IMAGE_PATHS } from "@/lib/server/shared-card-image-paths"

const PUBLIC_DIR = path.join(process.cwd(), "public")

function fileHashIfLocal(url: string): string | null {
  if (!url.startsWith("/images/")) return null
  const filePath = path.join(PUBLIC_DIR, url.replace(/^\/+/, ""))
  if (!existsSync(filePath)) return null
  try {
    const stat = statSync(filePath)
    if (!stat.isFile()) return null
    const hash = createHash("sha256").update(readFileSync(filePath)).digest("hex")
    return `${stat.size}:${hash}`
  } catch {
    return null
  }
}

/**
 * Removes generic/shared graphics (e.g. identical material or frame-guide slides
 * uploaded across multiple products) from homepage card galleries while keeping
 * every product's own unique sub-images intact.
 */
export function filterSharedCardImages<T extends ProductCard>(cards: T[]): T[] {
  const productsBySignature = new Map<string, Set<string>>()
  const signatureByUrl = new Map<string, string>()

  for (const card of cards) {
    const urls = card.gallery.length > 0 ? card.gallery : [card.image]
    for (const url of urls) {
      if (!url) continue
      let sig = signatureByUrl.get(url)
      if (sig === undefined) {
        sig = fileHashIfLocal(url) ?? ""
        signatureByUrl.set(url, sig)
      }
      if (!sig) continue
      let set = productsBySignature.get(sig)
      if (!set) {
        set = new Set()
        productsBySignature.set(sig, set)
      }
      set.add(card.id)
    }
  }

  return cards.map((card) => {
    const sourceGallery = card.gallery.length > 0 ? card.gallery : [card.image]
    const seen = new Set<string>()
    const filtered = sourceGallery.filter((url) => {
      if (!url) return false
      if (SHARED_CARD_IMAGE_PATHS.has(url)) return false
      const sig = signatureByUrl.get(url)
      const dedupeKey = sig || url
      if (seen.has(dedupeKey)) return false
      seen.add(dedupeKey)
      if (sig && (productsBySignature.get(sig)?.size ?? 0) >= 2) {
        return false
      }
      return true
    })

    const nextGallery = filtered.length > 0 ? filtered : sourceGallery.slice(0, 1)
    return {
      ...card,
      image: nextGallery[0] ?? card.image,
      gallery: nextGallery,
    }
  })
}
