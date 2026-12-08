"use client"

import Image from "next/image"
import Link from "next/link"

import { isVideoMedia } from "@/lib/banner-media"
import type { LookbookSlideContent } from "@/lib/site-content"
import { useSiteContent } from "@/lib/site-content-context"

const LOOKBOOK_COUNT = 6

function LookbookCard({ slide, zoomCrop }: { slide: LookbookSlideContent; zoomCrop?: boolean }) {
  const objectPosition = slide.objectPosition || "center"

  return (
    <article data-reveal="zoom" data-parallax className="relative aspect-[7/11] overflow-hidden bg-[#e6e8eb]">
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

  return (
    <section className="w-full bg-white px-3 pb-10 pt-12 text-black sm:px-6 md:pb-12 md:pt-16 lg:px-8">
      <h2 className="type-title mb-6 text-black min-[1920px]:text-[44px] min-[2400px]:text-[56px]">Gallery</h2>
      <div className="dim-siblings reveal-stagger grid grid-cols-3 gap-1 sm:gap-2 lg:grid-cols-6">
        {slides.map((slide, idx) => (
          <LookbookCard key={slide.id} slide={slide} zoomCrop={idx === 4} />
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
    </section>
  )
}
