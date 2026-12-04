"use client"

import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { useEffect, useRef, type ReactNode } from "react"

import { cn } from "@/lib/utils"

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger)
}

export type GoldDeckSlide = {
  id: string
  stepNumber: string
  mediaFirst: boolean
  mediaContent: ReactNode
  textContent: ReactNode
}

/**
 * Split-screen pinned deck for /pages/premium-gold-printing matching the
 * opposite-direction vertical scroll transition:
 * - On scroll down: outgoing image exits downward while incoming image enters from top;
 *   outgoing content exits upward while incoming content enters from bottom.
 * - On scroll up: reverses smoothly via GSAP ScrollTrigger scrub.
 */
export function GoldPrintingDeck({ slides }: { slides: GoldDeckSlide[] }) {
  const containerRef = useRef<HTMLDivElement>(null)
  const leftRefs = useRef<(HTMLDivElement | null)[]>([])
  const rightRefs = useRef<(HTMLDivElement | null)[]>([])

  useEffect(() => {
    const container = containerRef.current
    if (!container || slides.length < 2) return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return

    const mm = gsap.matchMedia()
    mm.add("(min-width: 1024px)", () => {
      const tl = gsap.timeline({ paused: true })
      tl.addLabel("step-0", 0)

      for (let i = 0; i < slides.length - 1; i++) {
        const curr = slides[i]
        const next = slides[i + 1]
        const currLeft = leftRefs.current[i]
        const currRight = rightRefs.current[i]
        const nextLeft = leftRefs.current[i + 1]
        const nextRight = rightRefs.current[i + 1]
        const stepStart = i

        // Left column: if media is on left, image moves DOWN (+100); if text is on left, text moves UP (-100).
        const currLeftOutY = curr.mediaFirst ? 100 : -100
        // Right column: if media is on right, image moves DOWN (+100); if text is on right, text moves UP (-100).
        const currRightOutY = curr.mediaFirst ? -100 : 100

        // Next incoming left: if next media is on left, enters FROM TOP (-100 -> 0); if next text is on left, enters FROM BOTTOM (+100 -> 0).
        const nextLeftInY = next.mediaFirst ? -100 : 100
        // Next incoming right: if next media is on right, enters FROM TOP (-100 -> 0); if next text is on right, enters FROM BOTTOM (+100 -> 0).
        const nextRightInY = next.mediaFirst ? 100 : -100

        if (nextLeft) gsap.set(nextLeft, { yPercent: nextLeftInY })
        if (nextRight) gsap.set(nextRight, { yPercent: nextRightInY })

        if (currLeft) {
          tl.to(currLeft, { yPercent: currLeftOutY, ease: "power3.inOut", duration: 1 }, stepStart)
        }
        if (currRight) {
          tl.to(currRight, { yPercent: currRightOutY, ease: "power3.inOut", duration: 1 }, stepStart)
        }
        if (nextLeft) {
          tl.to(nextLeft, { yPercent: 0, ease: "power3.inOut", duration: 1 }, stepStart)
        }
        if (nextRight) {
          tl.to(nextRight, { yPercent: 0, ease: "power3.inOut", duration: 1 }, stepStart)
        }
        tl.addLabel(`step-${i + 1}`, stepStart + 1)
      }

      let currentStep = 0
      ScrollTrigger.create({
        trigger: container,
        start: "top 64px",
        end: "bottom bottom",
        onUpdate: (self) => {
          const targetStep =
            slides.length === 2
              ? self.direction >= 0
                ? self.progress >= 0.22
                  ? 1
                  : currentStep
                : self.progress <= 0.78
                  ? 0
                  : currentStep
              : Math.min(slides.length - 1, Math.max(0, Math.round(self.progress * (slides.length - 1))))

          if (targetStep !== currentStep) {
            currentStep = targetStep
            tl.tweenTo(`step-${targetStep}`, {
              duration: 0.85,
              ease: "power2.inOut",
              overwrite: true,
            })
          }
        },
      })
    })

    return () => mm.revert()
  }, [slides])

  if (slides.length === 0) return null

  return (
    <div
      ref={containerRef}
      style={{ ["--gold-deck-vh" as string]: `${Math.max(140, slides.length * 70)}vh` }}
      className="relative z-10 w-full border-t border-black/10 bg-brand-cream shadow-[0_-20px_50px_rgba(0,0,0,0.18)] lg:h-[var(--gold-deck-vh)]"
    >
      {/* Desktop pinned opposite-scroll viewport */}
      <div className="hidden lg:sticky lg:top-[64px] lg:grid lg:h-[calc(100vh-64px)] lg:w-full lg:grid-cols-2 lg:overflow-hidden">
        {/* Left column stack */}
        <div className="relative h-full w-full overflow-hidden border-r border-black/10">
          {slides.map((slide, idx) => (
            <div
              key={`${slide.id}-left`}
              ref={(el) => {
                leftRefs.current[idx] = el
              }}
              style={{ zIndex: 10 + idx }}
              className={cn(
                "absolute inset-0 flex h-full w-full items-center justify-center",
                slide.mediaFirst ? "bg-white p-8 xl:p-14" : "bg-brand-cream px-12 xl:px-20",
              )}
            >
              {slide.mediaFirst ? (
                slide.mediaContent
              ) : (
                <div className="w-full max-w-[520px] min-[1920px]:max-w-[680px] min-[2400px]:max-w-[820px] [&_a]:font-medium [&_a]:text-black [&_a]:underline [&_a]:underline-offset-4 hover:[&_a]:text-brand-cta [&_h2]:font-heading [&_h2]:text-[28px] [&_h2]:leading-[1.15] [&_h2]:tracking-[-0.01em] [&_h2]:text-black xl:[&_h2]:text-[34px] min-[1920px]:[&_h2]:text-[40px] min-[2400px]:[&_h2]:text-[48px] [&_li]:text-[15px] [&_li]:leading-[1.6] [&_li]:text-ink-700 min-[1920px]:[&_li]:text-[17px] min-[2400px]:[&_li]:text-[20px] [&_p]:text-[15.5px] [&_p]:leading-[1.7] [&_p]:text-ink-600 xl:[&_p]:text-[16px] min-[1920px]:[&_p]:text-[18px] min-[2400px]:[&_p]:text-[21px] min-[2400px]:[&_p]:leading-[1.75] [&_ul]:my-5 [&_ul]:space-y-2.5 [&_ul]:border-y [&_ul]:border-black/10 [&_ul]:py-4">
                  {slide.textContent}
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Right column stack */}
        <div className="relative h-full w-full overflow-hidden">
          {slides.map((slide, idx) => (
            <div
              key={`${slide.id}-right`}
              ref={(el) => {
                rightRefs.current[idx] = el
              }}
              style={{ zIndex: 10 + idx }}
              className={cn(
                "absolute inset-0 flex h-full w-full items-center justify-center",
                slide.mediaFirst ? "bg-brand-cream px-12 xl:px-20" : "bg-white p-8 xl:p-14",
              )}
            >
              {slide.mediaFirst ? (
                <div className="w-full max-w-[520px] min-[1920px]:max-w-[680px] min-[2400px]:max-w-[820px] [&_a]:font-medium [&_a]:text-black [&_a]:underline [&_a]:underline-offset-4 hover:[&_a]:text-brand-cta [&_h2]:font-heading [&_h2]:text-[28px] [&_h2]:leading-[1.15] [&_h2]:tracking-[-0.01em] [&_h2]:text-black xl:[&_h2]:text-[34px] min-[1920px]:[&_h2]:text-[40px] min-[2400px]:[&_h2]:text-[48px] [&_li]:text-[15px] [&_li]:leading-[1.6] [&_li]:text-ink-700 min-[1920px]:[&_li]:text-[17px] min-[2400px]:[&_li]:text-[20px] [&_p]:text-[15.5px] [&_p]:leading-[1.7] [&_p]:text-ink-600 xl:[&_p]:text-[16px] min-[1920px]:[&_p]:text-[18px] min-[2400px]:[&_p]:text-[21px] min-[2400px]:[&_p]:leading-[1.75] [&_ul]:my-5 [&_ul]:space-y-2.5 [&_ul]:border-y [&_ul]:border-black/10 [&_ul]:py-4">
                  {slide.textContent}
                </div>
              ) : (
                slide.mediaContent
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Mobile / tablet stacked fallback */}
      <div className="divide-y divide-black/10 lg:hidden">
        {slides.map((slide) => (
          <section key={slide.id} id={slide.id} className="grid bg-brand-cream">
            <div className="flex min-h-[260px] items-center justify-center bg-white p-6 sm:p-10">
              {slide.mediaContent}
            </div>
            <div className="px-5 py-10 sm:px-10 sm:py-12 [&_a]:font-medium [&_a]:text-black [&_a]:underline [&_a]:underline-offset-4 hover:[&_a]:text-brand-cta [&_h2]:font-heading [&_h2]:text-[24px] [&_h2]:leading-[1.15] [&_h2]:text-black [&_li]:text-[15px] [&_li]:leading-[1.6] [&_li]:text-ink-700 [&_p]:text-[15.5px] [&_p]:leading-[1.7] [&_p]:text-ink-600 [&_ul]:my-4 [&_ul]:space-y-2 [&_ul]:border-y [&_ul]:border-black/10 [&_ul]:py-3.5">
              {slide.textContent}
            </div>
          </section>
        ))}
      </div>
    </div>
  )
}
