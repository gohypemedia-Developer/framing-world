"use client"

import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { motion, useReducedMotion, useScroll, useSpring } from "motion/react"
import Image from "next/image"
import { useEffect, useRef, useState, type ReactNode } from "react"

import { cn } from "@/lib/utils"

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger)
}

const EASE_OUT_EXPO = [0.16, 1, 0.3, 1] as const

export function PrintingScrollProgress() {
  const prefersReducedMotion = useReducedMotion()
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 28,
    restDelta: 0.001,
  })

  if (prefersReducedMotion) return null

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX }}
      className="pointer-events-none fixed inset-x-0 top-0 z-40 h-[2px] origin-left bg-brand-cta/85"
    />
  )
}

export function PrintingHeroHeader({ title }: { title: string }) {
  const prefersReducedMotion = useReducedMotion()

  if (prefersReducedMotion) {
    return (
      <header className="mx-auto max-w-[860px] px-4 text-center sm:px-6 min-[1920px]:max-w-[1100px] min-[2400px]:max-w-[1280px]">
        <h1 className="type-title text-white min-[1920px]:text-[52px] min-[2400px]:text-[64px]">{title}</h1>
      </header>
    )
  }

  return (
    <header className="mx-auto max-w-[860px] px-4 text-center sm:px-6 min-[1920px]:max-w-[1100px] min-[2400px]:max-w-[1280px]">
      <div className="overflow-hidden">
        <motion.h1
          initial={{ opacity: 0, y: "100%" }}
          animate={{ opacity: 1, y: "0%" }}
          transition={{ duration: 0.85, ease: EASE_OUT_EXPO }}
          className="type-title text-white min-[1920px]:text-[52px] min-[2400px]:text-[64px]"
        >
          {title}
        </motion.h1>
      </div>
    </header>
  )
}

export type ScrubDeckItem = {
  id: string
  mediaFirst: boolean
  mediaContent: ReactNode
  textContent: ReactNode
}

/**
 * Single unified sticky viewport for split sections (matching the TMJ reference):
 * - All transitions happen in-place inside ONE pinned viewport as you scroll.
 * - As you scroll past item i, its text drifts up & fades out while a cream panel
 *   rises from the bottom over item i's image.
 * - Simultaneously, the cream curtain wipes horizontally to uncover item i+1's
 *   image from the side, and then item i+1's text fades in staggered on the cream half.
 */
export function PrintingScrubDeck({ items }: { items: ScrubDeckItem[] }) {
  const containerRef = useRef<HTMLDivElement>(null)
  const slideRefs = useRef<(HTMLDivElement | null)[]>([])
  const curtainRefs = useRef<(HTMLDivElement | null)[]>([])
  const textRefs = useRef<(HTMLDivElement | null)[]>([])

  useEffect(() => {
    const container = containerRef.current
    if (!container || items.length === 0) return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return

    const mm = gsap.matchMedia()
    mm.add("(min-width: 1024px)", () => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: container,
          start: "top 70%",
          end: "bottom bottom",
          scrub: 0.55,
        },
      })

      // Initial entrance for slide 0: curtain wipes off image + text fades in.
      const firstCurtain = curtainRefs.current[0]
      const firstText = textRefs.current[0]
      if (firstCurtain) {
        tl.fromTo(
          firstCurtain,
          { scaleX: 1 },
          {
            scaleX: 0,
            transformOrigin: items[0].mediaFirst ? "right center" : "left center",
            ease: "none",
            duration: 0.45,
          },
          0,
        )
      }
      if (firstText) {
        const targets = firstText.querySelectorAll("h2, h3, h4, p, ul")
        tl.fromTo(
          targets.length > 0 ? targets : [firstText],
          { opacity: 0 },
          { opacity: 1, stagger: 0.04, ease: "none", duration: 0.25 },
          0.18,
        )
      }

      // Transitions from slide i -> slide i+1 inside the same pinned viewport.
      for (let i = 0; i < items.length - 1; i++) {
        const stepStart = 0.75 + i * 1.15
        const prevText = textRefs.current[i]
        const nextSlide = slideRefs.current[i + 1]
        const nextCurtain = curtainRefs.current[i + 1]
        const nextText = textRefs.current[i + 1]

        // 1. Previous section's text drifts upward and fades out.
        if (prevText) {
          tl.to(
            prevText,
            { y: -36, opacity: 0, ease: "none", duration: 0.35 },
            stepStart,
          )
        }

        // 2. Next section's cream panel rises from the bottom over the previous image.
        if (nextSlide) {
          tl.fromTo(
            nextSlide,
            { yPercent: 100 },
            { yPercent: 0, ease: "none", duration: 0.55 },
            stepStart + 0.08,
          )
        }

        // 3. Cream curtain wipes horizontally to uncover the next image from the side.
        if (nextCurtain) {
          tl.fromTo(
            nextCurtain,
            { scaleX: 1 },
            {
              scaleX: 0,
              transformOrigin: items[i + 1].mediaFirst ? "right center" : "left center",
              ease: "none",
              duration: 0.48,
            },
            stepStart + 0.32,
          )
        }

        // 4. Next section's text fades in staggered while staying stationary.
        if (nextText) {
          const targets = nextText.querySelectorAll("h2, h3, h4, p, ul")
          tl.fromTo(
            targets.length > 0 ? targets : [nextText],
            { opacity: 0 },
            { opacity: 1, stagger: 0.04, ease: "none", duration: 0.25 },
            stepStart + 0.52,
          )
        }
      }
    })

    return () => mm.revert()
  }, [items])

  if (items.length === 0) return null

  return (
    <div
      ref={containerRef}
      style={{ ["--deck-vh" as string]: `${Math.max(180, items.length * 115)}vh` }}
      className="relative z-20 w-full bg-brand-cream lg:h-[var(--deck-vh)]"
    >
      <div className="w-full lg:sticky lg:top-[64px] lg:h-[calc(100vh-64px)] lg:overflow-hidden">
        {items.map((item, idx) => (
          <div
            key={item.id}
            id={item.id}
            ref={(el) => {
              slideRefs.current[idx] = el
            }}
            style={{ zIndex: 10 + idx }}
            className={cn(
              "grid w-full items-stretch bg-brand-cream lg:absolute lg:inset-0 lg:h-full lg:grid-cols-2",
              idx > 0 && "border-t border-black/10 lg:border-t-0",
            )}
          >
            <div
              className={cn(
                "relative flex min-h-[280px] w-full items-center justify-center overflow-hidden bg-brand-cream sm:min-h-[380px] lg:h-full",
                !item.mediaFirst && "lg:order-2",
              )}
            >
              <div className="flex h-full w-full items-center justify-center">
                {item.mediaContent}
              </div>
              <div
                ref={(el) => {
                  curtainRefs.current[idx] = el
                }}
                aria-hidden="true"
                className="pointer-events-none absolute -inset-[2px] z-10 hidden bg-brand-cream will-change-transform lg:block"
              />
            </div>

            <div className="flex flex-col justify-center bg-brand-cream px-5 py-10 sm:px-10 sm:py-14 lg:px-16 xl:px-24 min-[1920px]:px-28 min-[2400px]:px-36">
              <div
                ref={(el) => {
                  textRefs.current[idx] = el
                }}
                className="max-w-[580px] min-[1920px]:max-w-[720px] min-[2400px]:max-w-[860px] [&_h2]:min-[1920px]:text-[34px] [&_h2]:min-[2400px]:text-[42px] [&_h3]:min-[1920px]:text-[28px] [&_h3]:min-[2400px]:text-[34px] [&_p]:min-[1920px]:text-[18px] [&_p]:min-[2400px]:text-[21px] [&_p]:min-[2400px]:leading-[1.75]"
              >
                {item.textContent}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export type MarqueeCardItem = {
  id: string
  title: string
  description?: string
  imageSrc: string
  imageAlt: string
}

function truncateAtWord(text: string, maxChars = 135) {
  if (text.length <= maxChars) return { preview: text, isTruncated: false }
  const sliced = text.slice(0, maxChars)
  const lastSpace = sliced.lastIndexOf(" ")
  const preview = (lastSpace > 40 ? sliced.slice(0, lastSpace) : sliced).replace(/[.,;:!?-]+$/, "")
  return { preview, isTruncated: true }
}

/**
 * Continuous 4-up horizontal marquee of the 5 printing service cards:
 * - Slides smoothly from right to left in an infinite seamless loop.
 * - Pauses when hovering over any card or when a card is expanded.
 * - Shows heading + short preview with inline "more" (no "..." dots);
 *   clicking "more" reveals the full text right on the card.
 */
export function PrintingMarqueeStrip({ items }: { items: MarqueeCardItem[] }) {
  const [expandedKey, setExpandedKey] = useState<string | null>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const tweenRef = useRef<gsap.core.Tween | null>(null)
  const isHoveredRef = useRef(false)

  useEffect(() => {
    const track = trackRef.current
    if (!track || items.length === 0) return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return

    const tween = gsap.to(track, {
      xPercent: -50,
      duration: 28,
      ease: "none",
      repeat: -1,
    })
    tweenRef.current = tween

    return () => {
      tween.kill()
      tweenRef.current = null
    }
  }, [items.length])

  useEffect(() => {
    const tween = tweenRef.current
    if (!tween) return
    const targetScale = expandedKey ? 0 : isHoveredRef.current ? 0.25 : 1
    gsap.to(tween, { timeScale: targetScale, duration: 0.45, ease: "power2.out" })
  }, [expandedKey])

  if (items.length === 0) return null
  const loopItems = [...items, ...items]

  return (
    <section
      aria-label="Printing service highlights"
      className="relative z-30 w-full overflow-hidden border-t border-black/10 bg-white"
    >
      <div
        ref={trackRef}
        onMouseEnter={() => {
          isHoveredRef.current = true
          if (tweenRef.current && !expandedKey) {
            gsap.to(tweenRef.current, { timeScale: 0.25, duration: 0.45, ease: "power2.out" })
          }
        }}
        onMouseLeave={() => {
          isHoveredRef.current = false
          if (tweenRef.current && !expandedKey) {
            gsap.to(tweenRef.current, { timeScale: 1, duration: 0.45, ease: "power2.out" })
          }
        }}
        className="flex w-max will-change-transform"
      >
        {loopItems.map((item, idx) => {
          const cardKey = `${item.id}-${idx}`
          const isExpanded = expandedKey === cardKey
          const { preview, isTruncated } = item.description
            ? truncateAtWord(item.description, 135)
            : { preview: "", isTruncated: false }

          return (
            <article
              key={cardKey}
              onMouseLeave={() => {
                if (isExpanded) setExpandedKey(null)
              }}
              className="group/card relative aspect-[4/5] w-[72vw] shrink-0 overflow-hidden bg-brand-cream sm:w-[45vw] lg:w-[25vw]"
            >
              <Image
                src={item.imageSrc}
                alt={item.imageAlt}
                fill
                quality={90}
                sizes="(max-width: 640px) 72vw, (max-width: 1024px) 45vw, 25vw"
                className="object-cover object-center transition-transform duration-700 ease-out group-hover/card:scale-[1.04]"
              />
              <div
                aria-hidden="true"
                className={cn(
                  "pointer-events-none absolute inset-0 bg-gradient-to-t from-black/92 via-black/65 to-black/20 opacity-0 transition-opacity duration-300 group-hover/card:opacity-100",
                  isExpanded && "opacity-100 from-black/95 via-black/80 to-black/35",
                )}
              />
              <div
                className={cn(
                  "pointer-events-none absolute inset-x-0 bottom-0 p-5 opacity-0 transition-all duration-300 translate-y-2 group-hover/card:pointer-events-auto group-hover/card:translate-y-0 group-hover/card:opacity-100 sm:p-6 min-[1920px]:p-8 min-[2400px]:p-10",
                  isExpanded && "pointer-events-auto translate-y-0 opacity-100",
                )}
              >
                <h3 className="font-heading text-[16px] uppercase leading-[1.25] tracking-[0.04em] text-white sm:text-[18px] min-[1920px]:text-[22px] min-[2400px]:text-[26px]">
                  {item.title}
                </h3>
                {item.description ? (
                  <p className="mt-2.5 text-[12px] leading-[1.55] text-white/90 sm:text-[13px] min-[1920px]:mt-3 min-[1920px]:text-[15px] min-[2400px]:text-[18px] min-[2400px]:leading-[1.6]">
                    {isExpanded || !isTruncated ? item.description : `${preview}..`}{" "}
                    {isTruncated ? (
                      <button
                        type="button"
                        onClick={() => setExpandedKey(isExpanded ? null : cardKey)}
                        className="inline cursor-pointer font-medium lowercase tracking-normal text-white underline underline-offset-2 transition-opacity hover:opacity-80"
                      >
                        {isExpanded ? "less" : "more"}
                      </button>
                    ) : null}
                  </p>
                ) : null}
              </div>
            </article>
          )
        })}
      </div>
    </section>
  )
}

export function PrintingTextReveal({
  children,
  delay = 0,
  className,
}: {
  children: ReactNode
  delay?: number
  className?: string
}) {
  const triggerRef = useRef<HTMLDivElement>(null)
  const innerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const triggerEl = triggerRef.current
    const innerEl = innerRef.current
    if (!triggerEl || !innerEl) return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return

    const ctx = gsap.context(() => {
      gsap.fromTo(
        innerEl,
        { opacity: 0 },
        {
          opacity: 1,
          delay,
          ease: "none",
          scrollTrigger: {
            trigger: triggerEl,
            start: "top 88%",
            end: "top 40%",
            scrub: 0.6,
          },
        },
      )
    }, triggerRef)

    return () => ctx.revert()
  }, [delay])

  return (
    <div ref={triggerRef} className={className}>
      <div ref={innerRef}>{children}</div>
    </div>
  )
}
