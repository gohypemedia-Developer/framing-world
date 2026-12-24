"use client"

import { ArrowUpRight } from "lucide-react"
import Image from "next/image"
import Link from "next/link"

import { useContinuousDraggableCarousel } from "./useContinuousDraggableCarousel"
import { bannerFocusProps } from "@/lib/banner-media"
import type { HomeCarouselSlide } from "@/lib/store/banners"
import { cn } from "@/lib/utils"

type CategoryTile = {
  id: string
  image: string
  alt: string
  label: string
  href: string
  desktopFocus?: string | null
  mobileFocus?: string | null
}

/** Shown until the carousel slides are set in Dashboard → Banners. */
const DEFAULT_TILES: CategoryTile[] = [
  { id: "default-wall-gallery", image: "/images/home/collection-wall-gallery.jpg", alt: "Symmetrical multi-frame wall gallery above an oak credenza", label: "Wall Gallery", href: "/collections/wall-gallery" },
  { id: "default-wooden-frames", image: "/images/home/collection-wooden-frames.jpg", alt: "Handcrafted solid walnut, oak, and teak wooden frames", label: "Imported Wooden Frames", href: "/collections/imported-wooden-frames" },
  { id: "default-fine-art-prints", image: "/images/home/collection-fine-art-prints.jpg", alt: "Archival giclee fine art prints on cotton rag paper", label: "Fine Art Prints", href: "/collections/fine-art-prints" },
  { id: "default-digital-fine-art", image: "/images/home/collection-digital-fine-art.jpg", alt: "Vibrant framed digital fine art prints on an accent wall", label: "Digital Fine Art", href: "/collections/best-selling-frames" },
  { id: "default-mouldings", image: "/images/home/collection-mouldings.jpg", alt: "Custom frame moulding corner samples on a studio display board", label: "Mouldings", href: "/collections/molding" },
]

const GENERATED_IMAGE_BY_LEGACY_PATH: Record<string, string> = {
  "/images/home/tile-frame-wall-gallery.jpg": "/images/home/collection-wall-gallery.jpg",
  "/images/home/hero-2.webp": "/images/home/collection-wooden-frames.jpg",
  "/images/home/home-consultation.jpg": "/images/home/collection-fine-art-prints.jpg",
  "/images/home/hero-3.webp": "/images/home/collection-digital-fine-art.jpg",
  "/images/home/hero-1.jpg": "/images/home/collection-mouldings.jpg",
}

function slugify(value: string) {
  return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "")
}

function toTile(slide: HomeCarouselSlide): CategoryTile {
  // The slide name (subtitle) is the label; the title is the image description.
  const label = slide.subtitle?.trim() || slide.title?.trim() || "Shop"
  const link = slide.ctaLink?.trim()
  return {
    id: slide.id,
    image: GENERATED_IMAGE_BY_LEGACY_PATH[slide.desktopImageUrl] ?? slide.desktopImageUrl,
    alt: slide.title || `${label} collection`,
    label,
    desktopFocus: slide.desktopFocus,
    mobileFocus: slide.mobileFocus,
    // A bare "/collections" link is the old seed default; prefer the collection page.
    href: link && link !== "/collections" ? link : `/collections/${slugify(label)}`,
  }
}

function TileCard({ tile, hidden }: { tile: CategoryTile; hidden: boolean }) {
  const focus = bannerFocusProps(tile.desktopFocus, tile.mobileFocus)
  return (
    <Link
      href={tile.href}
      aria-label={`Shop ${tile.label}`}
      tabIndex={hidden ? -1 : undefined}
      draggable={false}
      // About 3.5 tiles across on desktop, in a compact strip well under a screen tall.
      className="group relative block h-[min(48svh,400px)] w-[56vw] shrink-0 overflow-hidden bg-[#efefef] sm:h-[clamp(340px,60svh,560px)] sm:w-[42vw] lg:w-[28vw]"
    >
      <Image
        src={tile.image}
        alt={tile.alt}
        fill
        draggable={false}
        // Landscape photos are cropped to cover a portrait tile, so they render
        // about twice the tile's height wide; ask for that, not the tile width.
        sizes="(max-width: 639px) 100vw, 1200px"
        quality={90}
        className={cn(
          "pointer-events-none object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.04]",
          focus.className
        )}
        style={focus.style}
      />
      {/* Keeps the category label crisp on any photo. */}
      <span className="pointer-events-none absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-true-black/65 via-true-black/20 to-transparent" />
      <div className="pointer-events-none absolute inset-x-5 bottom-5 z-10 flex items-end justify-between gap-3 text-white drop-shadow-[0_1px_4px_rgba(0,0,0,0.6)] sm:inset-x-6 sm:bottom-6">
        <div className="min-w-0">
          <span className="mb-1.5 block text-[10px] font-normal uppercase tracking-[0.14em] text-white/80 sm:text-[11px]">
            Shop category
          </span>
          <span className="block font-heading text-[20px] font-normal uppercase leading-[1.2] tracking-normal lg:text-[28px]">
            <span className="underline decoration-transparent decoration-1 underline-offset-[5px] transition-[text-decoration-color] duration-200 group-hover:decoration-current">
              {tile.label}
            </span>
          </span>
        </div>
        <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-full border border-white/40 bg-black/20 backdrop-blur-[2px] transition-colors duration-300 group-hover:border-white group-hover:bg-white group-hover:text-black sm:size-9">
          <ArrowUpRight aria-hidden="true" className="size-4" />
        </span>
      </div>
    </Link>
  )
}

/** Collection tiles in a continuously scrolling, draggable strip (repeats forever). */
export function CollectionCarousel({
  slides,
  title = "Explore the Collections",
  viewAllHref = "/collections/shop",
}: {
  slides?: HomeCarouselSlide[]
  title?: string
  viewAllHref?: string
}) {
  const tiles = slides && slides.length > 0 ? slides.map(toTile) : DEFAULT_TILES
  const looping = [...tiles, ...tiles, ...tiles]

  const {
    viewportRef,
    trackRef,
    onPointerEnter,
    onPointerLeave,
    onPointerDown,
    onPointerMove,
    onPointerUp,
    onPointerCancel,
    onClickCapture,
  } = useContinuousDraggableCarousel({ slideCount: tiles.length })

  return (
    <section id="collections" className="w-full scroll-mt-[var(--main-navbar-height)] bg-white py-10 text-black md:py-16">
      <div className="mb-6 flex items-baseline justify-between px-3 sm:mb-8 sm:px-6 lg:px-8">
        <h2 data-reveal="up" className="type-title">
          {title}
        </h2>
        <Link
          href={viewAllHref}
          className="text-xs font-normal uppercase tracking-wider text-black underline-offset-4 hover:underline sm:text-sm"
        >
          View All
        </Link>
      </div>
      <div
        ref={viewportRef}
        className="continuous-carousel-viewport"
        aria-label={title}
        onPointerEnter={onPointerEnter}
        onPointerLeave={onPointerLeave}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerCancel}
        onClickCapture={onClickCapture}
      >
        {/* Clean gap separates each card so it reads as shoppable categories while keeping the continuous motion. */}
        <div ref={trackRef} className="continuous-carousel-track" style={{ gap: "12px" }}>
          {looping.map((tile, index) => (
            <div key={`${tile.id}-${index}`} aria-hidden={index >= tiles.length}>
              <TileCard tile={tile} hidden={index >= tiles.length} />
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
