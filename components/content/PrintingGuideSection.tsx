"use client"

import { ChevronDown, ChevronUp } from "lucide-react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import Image from "next/image"
import { useRef, useState } from "react"

import { InlineText } from "@/components/content/RichBlocks"
import type { ContentBlock } from "@/lib/framingworld-content"
import { cn } from "@/lib/utils"

const EASE_OUT_EXPO = [0.16, 1, 0.3, 1] as const

type SectionGroup = {
  heading: string
  blocks: ContentBlock[]
}

type FaqItem = {
  question: string
  answer: string
}

function parseGuideBlocks(blocks: ContentBlock[]) {
  // Lead intro: first heading + its intro paragraphs before the first h2.
  const firstH2Index = blocks.findIndex((b) => b.type === "heading" && b.level === 2)
  const leadBlocks = firstH2Index > 0 ? blocks.slice(0, firstH2Index) : blocks.slice(0, 3)
  const rest = firstH2Index > 0 ? blocks.slice(firstH2Index) : blocks.slice(3)

  // Split out the trailing "FAQs About Online Photo Printing Services" group if present.
  const faqMarkerIndex = rest.findIndex(
    (b) => b.type === "paragraph" && /^faqs about/i.test(b.text.trim()),
  )
  const editorialBlocks = faqMarkerIndex >= 0 ? rest.slice(0, faqMarkerIndex) : rest
  const faqBlocks = faqMarkerIndex >= 0 ? rest.slice(faqMarkerIndex) : []

  const groups: SectionGroup[] = []
  for (const block of editorialBlocks) {
    if (block.type === "heading" && block.level === 2) {
      groups.push({ heading: block.text, blocks: [] })
    } else if (groups.length > 0) {
      groups[groups.length - 1].blocks.push(block)
    }
  }

  const faqHeading =
    faqBlocks[0]?.type === "paragraph" ? faqBlocks[0].text : "FAQs About Online Photo Printing Services"
  const faqs: FaqItem[] = []
  for (let i = 1; i < faqBlocks.length; i++) {
    const curr = faqBlocks[i]
    const next = faqBlocks[i + 1]
    if (curr?.type === "heading" && next?.type === "paragraph") {
      faqs.push({ question: curr.text, answer: next.text })
      i++
    }
  }

  return { leadBlocks, groups, faqHeading, faqs }
}

function renderBlockList(blocks: ContentBlock[], keyPrefix: string) {
  return (
    <div className="space-y-4 text-[15px] leading-[1.75] text-ink-700 sm:text-[16px]">
      {blocks.map((block, idx) => {
        if (block.type === "heading") {
          return (
            <h4
              key={`${keyPrefix}-h-${idx}`}
              className="pt-2 font-heading text-[18px] uppercase leading-[1.3] text-black sm:text-[20px]"
            >
              {block.text}
            </h4>
          )
        }
        if (block.type === "paragraph") {
          return (
            <p key={`${keyPrefix}-p-${idx}`}>
              <InlineText text={block.text} />
            </p>
          )
        }
        if (block.type === "list") {
          return (
            <ul key={`${keyPrefix}-l-${idx}`} className="space-y-2.5 pt-1">
              {block.items.map((item, itemIdx) => (
                <li key={itemIdx} className="flex items-start gap-3">
                  <span
                    aria-hidden="true"
                    className="mt-[9px] h-1.5 w-1.5 shrink-0 rounded-full bg-brand-cta"
                  />
                  <span>
                    <InlineText text={item} />
                  </span>
                </li>
              ))}
            </ul>
          )
        }
        return null
      })}
    </div>
  )
}

function TypesCardsGroup({ group }: { group: SectionGroup }) {
  const cards: { title: string; body: string }[] = []
  for (let i = 0; i < group.blocks.length; i++) {
    const curr = group.blocks[i]
    const next = group.blocks[i + 1]
    if (curr?.type === "heading" && next?.type === "paragraph") {
      cards.push({ title: curr.text.replace(/^\d+\.\s*/, ""), body: next.text })
      i++
    }
  }

  return (
    <div className="w-full border-t border-black/10 bg-white px-5 py-10 sm:px-10 sm:py-12 lg:px-20 lg:py-16 min-[2400px]:px-28 min-[2400px]:py-20">
      <div className="mx-auto w-full max-w-[1360px] min-[1920px]:max-w-[1680px] min-[2400px]:max-w-[1960px]">
        <h3 className="font-heading text-[20px] uppercase leading-[1.2] text-black sm:text-[26px] lg:text-[28px] min-[2400px]:text-[36px]">
          {group.heading}
        </h3>
        <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 min-[2400px]:mt-10 min-[2400px]:gap-6">
          {cards.map((card, idx) => (
            <div
              key={card.title}
              className="flex flex-col justify-between border border-black/10 bg-brand-cream/65 p-6 transition-colors hover:border-black/25 hover:bg-brand-cream min-[2400px]:p-8"
            >
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-brand-cta min-[2400px]:text-[13px]">
                  {String(idx + 1).padStart(2, "0")}
                </span>
                <h4 className="mt-2 font-heading text-[18px] uppercase leading-[1.25] text-black min-[2400px]:text-[22px]">
                  {card.title}
                </h4>
                <p className="mt-3 text-[14px] leading-[1.7] text-ink-700 sm:text-[15px] min-[2400px]:text-[18px]">
                  <InlineText text={card.body} />
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function StepsGroup({ group }: { group: SectionGroup }) {
  const intro = group.blocks.find((b) => b.type === "paragraph")
  const stepBlocks = group.blocks.filter(
    (b): b is Extract<ContentBlock, { type: "paragraph" }> =>
      b.type === "paragraph" && /^(\*\*)?\d+\./.test(b.text.trim()),
  )
  const noteBlock = group.blocks.find(
    (b): b is Extract<ContentBlock, { type: "paragraph" }> =>
      b.type === "paragraph" && /hack:/i.test(b.text),
  )

  return (
    <div className="w-full border-t border-black/10 bg-brand-cream/45 px-5 py-10 sm:px-10 sm:py-12 lg:px-20 lg:py-16 min-[2400px]:px-28 min-[2400px]:py-20">
      <div className="mx-auto w-full max-w-[1360px] min-[1920px]:max-w-[1680px] min-[2400px]:max-w-[1960px]">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <h3 className="font-heading text-[20px] uppercase leading-[1.2] text-black sm:text-[26px] lg:text-[28px] min-[2400px]:text-[36px]">
            {group.heading}
          </h3>
          {intro && intro.type === "paragraph" ? (
            <p className="text-[14px] text-ink-600 sm:text-[15px] min-[2400px]:text-[18px]">
              <InlineText text={intro.text} />
            </p>
          ) : null}
        </div>

        <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4 min-[2400px]:mt-10 min-[2400px]:gap-6">
          {stepBlocks.map((step, idx) => (
            <div key={idx} className="border border-black/10 bg-white p-5 min-[2400px]:p-7">
              <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-brand-cta min-[2400px]:text-[13px]">
                Step {String(idx + 1).padStart(2, "0")}
              </span>
              <p className="mt-2.5 text-[14px] leading-[1.65] text-ink-700 sm:text-[15px] min-[2400px]:text-[18px]">
                <InlineText text={step.text.replace(/^(\*\*)?\d+\.\s*/, "")} />
              </p>
            </div>
          ))}
        </div>

        {noteBlock ? (
          <div className="mt-5 border-l-2 border-brand-cta bg-white px-5 py-4 text-[14px] leading-[1.65] text-ink-800 sm:text-[15px] min-[2400px]:px-7 min-[2400px]:py-5 min-[2400px]:text-[18px]">
            <InlineText text={noteBlock.text} />
          </div>
        ) : null}
      </div>
    </div>
  )
}

export function PrintingGuideSection({
  id,
  blocks,
}: {
  id: string
  blocks: ContentBlock[]
}) {
  const [expanded, setExpanded] = useState(false)
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({})
  const [activeFaq, setActiveFaq] = useState<string | null>(null)
  const containerRef = useRef<HTMLElement>(null)
  const prefersReducedMotion = useReducedMotion()

  const toggleGroup = (heading: string) => {
    setOpenGroups((prev) => ({ ...prev, [heading]: !prev[heading] }))
  }

  const { leadBlocks, groups, faqHeading, faqs } = parseGuideBlocks(blocks)
  const leadHeading = leadBlocks.find((b) => b.type === "heading")
  const leadParagraphs = leadBlocks.filter(
    (b): b is Extract<ContentBlock, { type: "paragraph" }> => b.type === "paragraph",
  )
  // Keep collapsed subcontent concise (first sentence only), and show full lead paragraphs when expanded.
  const firstParagraphText = leadParagraphs[0]?.text ?? ""
  const shortPreviewText = firstParagraphText.split(/(?<=\.)\s+/)[0] ?? ""

  const handleToggle = () => {
    if (expanded && containerRef.current) {
      containerRef.current.scrollIntoView({ behavior: "smooth", block: "start" })
    }
    setExpanded((prev) => !prev)
  }

  return (
    <section
      ref={containerRef}
      id={id}
      className="relative z-30 border-t border-black/10 bg-white [&_a]:text-black [&_a]:decoration-black/30 [&_a:hover]:decoration-black"
    >
      {/* Full-bleed end-to-end image banner with crisp readable text overlay */}
      <div className="relative flex min-h-[300px] w-full items-center justify-center overflow-hidden bg-[#101822] px-5 py-12 text-white sm:min-h-[360px] sm:px-10 sm:py-14 lg:min-h-[420px] lg:py-20 min-[1920px]:min-h-[480px] min-[2400px]:min-h-[560px] min-[2400px]:py-28">
        <Image
          src="/images/pages/printing-services/mounting.jpg"
          alt="Framing World printing and mounting studio"
          fill
          quality={90}
          sizes="100vw"
          className="object-cover object-center"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#0e1620]/80 via-[#0e1620]/60 to-[#0e1620]/50"
        />

        <div className="relative z-10 mx-auto max-w-[760px] text-center min-[1920px]:max-w-[960px] min-[2400px]:max-w-[1140px]">
          {leadHeading && leadHeading.type === "heading" ? (
            <h2 className="font-heading text-[22px] uppercase leading-[1.2] text-white sm:text-[32px] lg:text-[36px] min-[1920px]:text-[42px] min-[2400px]:text-[48px]">
              {leadHeading.text}
            </h2>
          ) : null}
          {shortPreviewText ? (
            <p className="mx-auto mt-4 max-w-[580px] text-[14px] leading-[1.65] text-white/85 sm:text-[15px] min-[1920px]:max-w-[700px] min-[1920px]:text-[17px] min-[2400px]:max-w-[820px] min-[2400px]:text-[20px] [&_a]:text-white [&_a]:decoration-white/50 [&_a:hover]:decoration-white [&_strong]:text-white">
              <InlineText text={shortPreviewText} />
            </p>
          ) : null}

          <div className="mt-7 flex justify-center min-[2400px]:mt-10">
            <button
              type="button"
              onClick={handleToggle}
              aria-expanded={expanded}
              className={cn(
                "group relative inline-flex cursor-pointer items-center gap-2.5 overflow-hidden px-6 py-3 text-[11px] font-medium uppercase tracking-[0.2em] transition-colors duration-300 sm:px-8 sm:py-3.5 sm:text-[12px] min-[1920px]:px-10 min-[1920px]:py-4 min-[2400px]:px-12 min-[2400px]:py-5 min-[2400px]:text-[15px]",
                expanded
                  ? "border border-white/40 bg-white/10 text-white backdrop-blur-sm hover:border-brand-cta"
                  : "bg-brand-sand text-[#101822] hover:text-white",
              )}
            >
              <span
                aria-hidden="true"
                className="absolute inset-0 -translate-x-full bg-brand-cta transition-transform duration-300 ease-out group-hover:translate-x-0"
              />
              <span className="relative z-10">{expanded ? "Show Less" : "Read More"}</span>
              {expanded ? (
                <ChevronUp className="relative z-10 size-4 stroke-[1.8]" />
              ) : (
                <ChevronDown className="relative z-10 size-4 stroke-[1.8]" />
              )}
            </button>
          </div>
        </div>
      </div>

      <div className="w-full">
        {/* Expanded premium editorial text UI (full-bleed end-to-end) */}
        <AnimatePresence initial={false}>
          {expanded ? (
            <motion.div
              key="printing-guide-expanded"
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
              transition={{ duration: 0.55, ease: EASE_OUT_EXPO }}
              className="w-full overflow-hidden"
            >
              <div className="w-full">
                {leadParagraphs.length > 0 ? (
                  <div className="w-full border-t border-black/10 bg-white px-5 py-10 text-[15px] leading-[1.75] text-ink-700 sm:px-10 sm:text-[16px] lg:px-20 min-[2400px]:px-28 min-[2400px]:py-14 min-[2400px]:text-[20px]">
                    <div className="mx-auto max-w-[1360px] space-y-4 min-[1920px]:max-w-[1680px] min-[2400px]:max-w-[1960px]">
                      {leadParagraphs.map((p, idx) => (
                        <p key={idx}>
                          <InlineText text={p.text} />
                        </p>
                      ))}
                    </div>
                  </div>
                ) : null}
                {groups.map((group, groupIdx) => {
                  if (/^types of/i.test(group.heading)) {
                    return <TypesCardsGroup key={group.heading} group={group} />
                  }
                  if (/^how to print/i.test(group.heading)) {
                    return <StepsGroup key={group.heading} group={group} />
                  }

                  const isGroupOpen = Boolean(openGroups[group.heading])
                  return (
                    <div
                      key={group.heading}
                      className={cn(
                        "w-full border-t border-black/10 px-5 sm:px-10 lg:px-20 min-[2400px]:px-28",
                        groupIdx % 2 === 0 ? "bg-brand-cream/40" : "bg-white",
                      )}
                    >
                      <div className="mx-auto w-full max-w-[1360px] min-[1920px]:max-w-[1680px] min-[2400px]:max-w-[1960px]">
                        <button
                          type="button"
                          onClick={() => toggleGroup(group.heading)}
                          aria-expanded={isGroupOpen}
                          className="flex w-full cursor-pointer items-center justify-between gap-6 py-6 text-left transition-opacity hover:opacity-75 sm:py-7 lg:py-8 min-[2400px]:py-10"
                        >
                          <h3 className="font-heading text-[18px] uppercase leading-[1.25] text-black sm:text-[22px] lg:text-[24px] min-[2400px]:text-[32px]">
                            {group.heading}
                          </h3>
                          <ChevronDown
                            aria-hidden="true"
                            className={cn(
                              "size-5 shrink-0 text-black/70 stroke-[1.75] transition-transform duration-300 min-[2400px]:size-6",
                              isGroupOpen && "rotate-180",
                            )}
                          />
                        </button>

                        <AnimatePresence initial={false}>
                          {isGroupOpen ? (
                            <motion.div
                              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: "auto" }}
                              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
                              transition={{ duration: 0.35, ease: EASE_OUT_EXPO }}
                              className="overflow-hidden"
                            >
                              <div className="pb-8 pt-1 lg:pb-10 min-[2400px]:pb-12 [&_p]:min-[2400px]:text-[20px] [&_li]:min-[2400px]:text-[20px]">
                                {renderBlockList(group.blocks, group.heading)}
                              </div>
                            </motion.div>
                          ) : null}
                        </AnimatePresence>
                      </div>
                    </div>
                  )
                })}

                {faqs.length > 0 ? (
                  <div className="w-full border-t border-black/10 bg-brand-cream/35 px-5 py-12 sm:px-10 sm:py-14 lg:px-20 lg:py-20 min-[2400px]:px-28 min-[2400px]:py-24">
                    <div className="mx-auto w-full max-w-[960px] min-[1920px]:max-w-[1160px] min-[2400px]:max-w-[1360px]">
                      <h3 className="text-center font-heading text-[24px] leading-[1.2] text-black sm:text-[32px] lg:text-[34px] min-[2400px]:text-[44px]">
                        {faqHeading}
                      </h3>
                      <div className="mt-8 space-y-3 min-[2400px]:mt-10 min-[2400px]:space-y-4">
                        {faqs.map((item) => {
                          const isOpen = activeFaq === item.question
                          return (
                            <div
                              key={item.question}
                              onMouseEnter={() => setActiveFaq(item.question)}
                              onMouseLeave={() => setActiveFaq(null)}
                              onClick={() => setActiveFaq(isOpen ? null : item.question)}
                              className={cn(
                                "cursor-pointer border bg-white px-5 py-4 transition-all duration-300 sm:px-6 sm:py-5 min-[2400px]:px-8 min-[2400px]:py-6",
                                isOpen
                                  ? "border-black/30 shadow-[0_10px_30px_-20px_rgba(32,59,89,0.28)]"
                                  : "border-black/12 hover:border-black/30",
                              )}
                            >
                              <div className="flex items-center gap-4 text-[15px] font-medium leading-[1.45] text-black sm:text-[16px] min-[2400px]:text-[20px]">
                                <span
                                  aria-hidden="true"
                                  className={cn(
                                    "inline-block shrink-0 text-[20px] font-light leading-none text-brand-cta transition-transform duration-300 min-[2400px]:text-[24px]",
                                    isOpen && "rotate-45",
                                  )}
                                >
                                  +
                                </span>
                                <span>{item.question}</span>
                              </div>
                              <AnimatePresence initial={false}>
                                {isOpen ? (
                                  <motion.div
                                    initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: "auto" }}
                                    exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
                                    transition={{ duration: 0.28, ease: EASE_OUT_EXPO }}
                                    className="overflow-hidden"
                                  >
                                    <p className="pl-8 pt-3 text-[14px] leading-[1.7] text-ink-700 sm:text-[15px] min-[2400px]:text-[18px]">
                                      <InlineText text={item.answer} />
                                    </p>
                                  </motion.div>
                                ) : null}
                              </AnimatePresence>
                            </div>
                          )
                        })}
                      </div>
                    </div>
                  </div>
                ) : null}

                <div className="flex justify-center border-t border-black/10 bg-white py-10">
                  <button
                    type="button"
                    onClick={handleToggle}
                    className="inline-flex cursor-pointer items-center gap-2 border border-black/20 bg-white px-8 py-3 text-[12px] font-medium uppercase tracking-[0.2em] text-black transition-colors hover:border-black"
                  >
                    <span>Show Less</span>
                    <ChevronUp className="size-4 stroke-[1.8]" />
                  </button>
                </div>
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>
    </section>
  )
}
