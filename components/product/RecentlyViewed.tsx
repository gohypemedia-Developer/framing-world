"use client"

import Image from "next/image"
import Link from "next/link"
import { useEffect, useSyncExternalStore } from "react"

import { ScrollRow } from "@/components/ScrollRow"

type ViewedProduct = {
  id: string
  slug: string
  title: string
  image: string
  hoverImage?: string
  price: string
  line: string
}

const STORAGE_KEY = "framingworld:recently-viewed"
const MAX_STORED = 12
const SHOWN = 6

function readRaw(): string {
  try {
    return window.localStorage.getItem(STORAGE_KEY) ?? "[]"
  } catch {
    return "[]"
  }
}

function parse(raw: string): ViewedProduct[] {
  try {
    const value = JSON.parse(raw)
    return Array.isArray(value) ? value.filter((item) => item && typeof item.slug === "string") : []
  } catch {
    return []
  }
}

// Same-tab writes don't fire "storage", so notify subscribers ourselves.
const listeners = new Set<() => void>()
function subscribe(listener: () => void) {
  listeners.add(listener)
  window.addEventListener("storage", listener)
  return () => {
    listeners.delete(listener)
    window.removeEventListener("storage", listener)
  }
}

/**
 * Records the current product and shows the shopper's other recently viewed
 * products (stored only in their browser). Hidden until there's something to show.
 */
export function RecentlyViewed({
  current,
  hoverBySlug,
  liveBySlug,
}: {
  current: ViewedProduct
  hoverBySlug?: Record<string, string>
  liveBySlug?: Record<string, ViewedProduct>
}) {
  const raw = useSyncExternalStore(subscribe, readRaw, () => "[]")
  const others = parse(raw)
    .filter((item) => item.id !== current.id)
    .flatMap((item) => {
      if (!liveBySlug) return [item]
      const live = liveBySlug[item.slug]
      if (!live) return []
      return [
        {
          ...live,
          // Keep stored values only as fallback for empty strings.
          image: live.image || item.image,
          hoverImage: live.hoverImage || item.hoverImage,
          price: live.price || item.price,
          line: live.line || item.line,
        },
      ]
    })
    .slice(0, SHOWN)

  useEffect(() => {
    try {
      const existing = parse(readRaw())
        .filter((item) => item.id !== current.id)
        .flatMap((item) => {
          if (!liveBySlug) return [item]
          const live = liveBySlug[item.slug]
          return live ? [{ ...live, image: live.image || item.image, hoverImage: live.hoverImage || item.hoverImage, price: live.price || item.price, line: live.line || item.line }] : []
        })
      const next = [current, ...existing].slice(0, MAX_STORED)
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
      listeners.forEach((listener) => listener())
    } catch {
      // Storage can be blocked (private mode); the row simply doesn't show.
    }
    // Record and refresh live snapshots once per product.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current.id, current.price, current.title, current.image, current.line])

  if (others.length === 0) return null

  return (
    <section className="w-full bg-white px-3 py-10 text-black sm:px-6 lg:px-8">
      <h2 className="type-title">Recently Viewed</h2>
      <ScrollRow className="mt-5 gap-2 pb-1" label="Recently viewed">
        {others.map((item) => {
          const resolvedHoverImage =
            (item.hoverImage && item.hoverImage !== item.image ? item.hoverImage : undefined) ?? hoverBySlug?.[item.slug]
          const hasHoverImage = Boolean(resolvedHoverImage && resolvedHoverImage !== item.image)
          return (
            <Link
              key={item.id}
              href={`/products/${item.slug}`}
              className="group block w-[46vw] shrink-0 snap-start sm:w-[34vw] md:w-[26vw] lg:w-[calc((100%-5*0.5rem)/6)]"
            >
              <div data-row-media className="relative aspect-[3/4] overflow-hidden bg-white">
                {item.image ? (
                  <Image
                    src={item.image}
                    alt={item.title}
                    fill
                    sizes="(max-width: 640px) 48vw, (max-width: 1024px) 28vw, 18vw"
                    className={
                      hasHoverImage
                        ? "object-contain object-center transition-opacity duration-300 group-hover:opacity-0"
                        : "object-contain object-center transition-transform duration-500 group-hover:scale-[1.03]"
                    }
                  />
                ) : null}
                {hasHoverImage ? (
                  <Image
                    src={resolvedHoverImage!}
                    alt={`${item.title} alternate view`}
                    fill
                    sizes="(max-width: 640px) 48vw, (max-width: 1024px) 28vw, 18vw"
                    className="object-contain object-center opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                  />
                ) : null}
              </div>
              {item.line ? <p className="mt-2.5 truncate text-[12px] uppercase leading-none text-ink-400">{item.line}</p> : null}
              <p className="mt-1.5 truncate text-[13px] uppercase leading-none text-ink-800">{item.title}</p>
              <p className="mt-1.5 text-caption font-medium text-ink-900">{item.price}</p>
            </Link>
          )
        })}
      </ScrollRow>
    </section>
  )
}
