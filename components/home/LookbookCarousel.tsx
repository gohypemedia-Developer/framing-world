"use client"

import { ChevronLeft, ChevronRight, X } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { useEffect, useState } from "react"

import { isVideoMedia } from "@/lib/banner-media"
import type { LookbookSlideContent } from "@/lib/site-content"
import { useSiteContent } from "@/lib/site-content-context"

const LOOKBOOK_COUNT = 6

function LookbookCard({
  slide,
  zoomCrop,
  onSelect,
}: {
  slide: LookbookSlideContent
  zoomCrop?: boolean
  onSelect: () => void
}) {
  const objectPosition = slide.objectPosition || "center"

  return (
    <article
      data-reveal="zoom"
      data-parallax
      onClick={onSelect}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault()
          onSelect()
        }
      }}
      aria-label={slide.alt || "Open gallery image"}
      className="relative aspect-[7/11] cursor-pointer overflow-hidden bg-[#e6e8eb]"
    >
      {isVideoMedia(slide.image) ? (
        <video
          src={slide.image}
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          aria-label={slide.alt}
          className="absolute inset-0 h-full w-full object-cover"
          style={{ objectPosition }}
        />
      ) : (
        <Image
          src={slide.image}
          alt={slide.alt}
          fill
          sizes="(max-width: 1023px) 33vw, 16vw"
          className={`object-cover ${zoomCrop ? "scale-[1.24]" : ""}`}
          style={{ objectPosition }}
        />
      )}
    </article>
  )
}

/** Figma reels strip: 6 fixed clips/images inside the page margins (no scrolling). */
export function LookbookCarousel() {
  const { lookbook } = useSiteContent()
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null)
  const rawSlides = lookbook.slides.slice(0, LOOKBOOK_COUNT)
  if (rawSlides.length === 0) return null

  const slides = rawSlides.map((slide, idx) => {
    if (idx === 5) {
      return {
        ...slide,
        image: "/images/pages/gallery/botanical-living-wall.jpg",
        alt: "Framed botanical and architectural prints in a sunlit living room",
      }
    }
    return slide
  })

  const showPrev = () => {
    if (selectedIndex === null) return
    setSelectedIndex((selectedIndex - 1 + slides.length) % slides.length)
  }

  const showNext = () => {
    if (selectedIndex === null) return
    setSelectedIndex((selectedIndex + 1) % slides.length)
  }

  useEffect(() => {
    if (selectedIndex === null) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedIndex(null)
      else if (e.key === "ArrowLeft") setSelectedIndex((prev) => (prev === null ? null : (prev - 1 + slides.length) % slides.length))
      else if (e.key === "ArrowRight") setSelectedIndex((prev) => (prev === null ? null : (prev + 1) % slides.length))
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [selectedIndex, slides.length])

  const selectedSlide = selectedIndex !== null ? slides[selectedIndex] : null

  return (
    <section className="w-full bg-white px-3 pb-10 pt-12 text-black sm:px-6 md:pb-12 md:pt-16 lg:px-8">
      <h2 className="type-title mb-6 text-black min-[1920px]:text-[44px] min-[2400px]:text-[56px]">Gallery</h2>
      <div className="dim-siblings reveal-stagger grid grid-cols-3 gap-1 sm:gap-2 lg:grid-cols-6">
        {slides.map((slide, idx) => (
          <LookbookCard key={slide.id} slide={slide} zoomCrop={idx === 4} onSelect={() => setSelectedIndex(idx)} />
        ))}
      </div>
      <div className="mt-8 flex justify-center">
        <Link
          href="/pages/gallery"
          className="btn-sweep inline-flex h-11 items-center justify-center border border-black px-7 text-[14px] font-normal uppercase md:text-button min-[2400px]:h-14 min-[2400px]:px-10 min-[2400px]:text-[17px]"
        >
          VIEW ALL
        </Link>
      </div>

      {selectedSlide ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={selectedSlide.alt || "Gallery image preview"}
          onClick={() => setSelectedIndex(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-white/95 p-4 backdrop-blur-sm sm:p-8"
        >
          <button
            type="button"
            onClick={() => setSelectedIndex(null)}
            aria-label="Close preview"
            className="absolute right-4 top-4 flex size-10 cursor-pointer items-center justify-center rounded-full border border-black/15 bg-white text-black shadow-sm transition-colors hover:bg-black hover:text-white sm:right-6 sm:top-6"
          >
            <X className="size-4" />
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              showPrev()
            }}
            aria-label="Previous image"
            className="absolute left-3 top-1/2 flex size-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-black/15 bg-white text-black shadow-sm transition-colors hover:bg-black hover:text-white sm:left-6"
          >
            <ChevronLeft className="size-5" />
          </button>

          <div
            onClick={(e) => e.stopPropagation()}
            className="relative flex flex-col items-center"
          >
            <div className="relative h-[62vh] w-[84vw] max-w-[900px] sm:h-[74vh] sm:w-[72vw]">
              {isVideoMedia(selectedSlide.image) ? (
                <video
                  src={selectedSlide.image}
                  controls
                  autoPlay
                  loop
                  playsInline
                  className="h-full w-full object-contain"
                />
              ) : (
                <img
                  src={selectedSlide.image}
                  alt={selectedSlide.alt}
                  className="h-full w-full object-contain"
                />
              )}
            </div>
            {selectedSlide.alt ? (
              <p className="mt-4 text-center text-sm text-ink-700">{selectedSlide.alt}</p>
            ) : null}
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              showNext()
            }}
            aria-label="Next image"
            className="absolute right-3 top-1/2 flex size-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-black/15 bg-white text-black shadow-sm transition-colors hover:bg-black hover:text-white sm:right-6"
          >
            <ChevronRight className="size-5" />
          </button>
        </div>
      ) : null}
    </section>
  )
}
