import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { notFound, redirect } from "next/navigation"

import { MessageCircle } from "lucide-react"

import { GoldPrintingDeck, type GoldDeckSlide } from "@/components/content/GoldPrintingDeck"
import { PrintingGuideSection } from "@/components/content/PrintingGuideSection"
import {
  PrintingHeroHeader,
  PrintingMarqueeStrip,
  PrintingScrollProgress,
  PrintingScrubDeck,
  PrintingTextReveal,
  type MarqueeCardItem,
  type ScrubDeckItem,
} from "@/components/content/PrintingServicesView"
import { ContentImage, InlineText, RichBlocks } from "@/components/content/RichBlocks"
import { DiasecMountingView } from "@/components/content/DiasecMountingView"
import { GalleryShowcase } from "@/components/content/GalleryShowcase"
import { faqGroups, getInfoPage, type ContentBlock, type InfoPage } from "@/lib/framingworld-content"
import { cn } from "@/lib/utils"
import { StudioServices } from "@/components/home/StudioServices"
import { STUDIO_SERVICES } from "@/lib/services"

export const dynamic = "force-dynamic"

/** Shopify-era URLs that now live elsewhere in this site. */
const MOVED: Record<string, string> = {
  "face-mounting": "/pages/diasec-mounting",
  "gold-printing": "/pages/premium-gold-printing",
  contact: "/contact",
  "privacy-policy": "/privacy",
  // The standalone process page was removed; the process lives on the home page.
  "process-of-framing": "/#framing-process",
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const page = getInfoPage(slug)
  if (!page) return { title: "Page Not Found | Framing World" }

  return {
    title: `${page.metaTitle || page.title} | Framing World`,
    description: page.metaDescription || undefined,
    alternates: { canonical: `/pages/${page.slug}` },
    openGraph: page.image ? { images: [{ url: page.image }] } : undefined,
  }
}

type MediaBlock = Extract<ContentBlock, { type: "image" | "video" }>
type TextBlock = Exclude<ContentBlock, MediaBlock>

const isMedia = (block: ContentBlock): block is MediaBlock => block.type === "image" || block.type === "video"

function splitSection(blocks: ContentBlock[]) {
  const media = blocks.filter(isMedia)
  const text = blocks.filter((block): block is TextBlock => !isMedia(block))
  return { media, text }
}

/**
 * Turns the imported Shopify sections into display rows:
 * - a section holding only a heading is joined to the text after it,
 * - text followed by a photo-only section sits beside (up to two of) those photos,
 * - leftover photos form a gallery.
 * The hero photo isn't repeated in the body.
 */
type Row =
  | { kind: "split"; id: string; text: TextBlock[]; media: MediaBlock[] }
  | { kind: "text"; id: string; text: TextBlock[] }
  | { kind: "gallery"; id: string; media: MediaBlock[] }

function buildRows(page: InfoPage, heroImage: string | null): Row[] {
  const sections = page.sections
    .map((section) => ({
      id: section.id,
      text: section.blocks.filter((block): block is TextBlock => !isMedia(block)),
      media: section.blocks.filter(isMedia).filter((block) => block.src !== heroImage),
    }))
    .filter((section) => section.text.length > 0 || section.media.length > 0)

  const rows: Row[] = []
  let carriedHeadings: TextBlock[] = []
  for (let i = 0; i < sections.length; i++) {
    const section = sections[i]
    const onlyHeadings = section.media.length === 0 && section.text.every((block) => block.type === "heading")
    if (onlyHeadings && i < sections.length - 1) {
      carriedHeadings = [...carriedHeadings, ...section.text]
      continue
    }
    const text = [...carriedHeadings, ...section.text]
    carriedHeadings = []

    if (text.length === 0) {
      rows.push({ kind: "gallery", id: section.id, media: section.media })
      continue
    }
    if (section.media.length > 0) {
      rows.push({ kind: "split", id: section.id, text, media: section.media.slice(0, 2) })
      if (section.media.length > 2) rows.push({ kind: "gallery", id: `${section.id}-more`, media: section.media.slice(2) })
      continue
    }
    // Text on its own: borrow the photos of a photo-only section that follows.
    const next = sections[i + 1]
    if (next && next.text.length === 0 && next.media.length > 0) {
      rows.push({ kind: "split", id: section.id, text, media: next.media.slice(0, 2) })
      if (next.media.length > 2) rows.push({ kind: "gallery", id: next.id, media: next.media.slice(2) })
      i++
      continue
    }
    rows.push({ kind: "text", id: section.id, text })
  }
  return rows
}

/** Full photo, never cropped. */
function Media({ block, priority = false, sizes }: { block: MediaBlock; priority?: boolean; sizes: string }) {
  if (block.type === "video") {
    return <video src={block.src} autoPlay muted loop playsInline preload="metadata" className="w-full bg-black" />
  }
  return (
    <div data-reveal="zoom" className="hover-zoom overflow-hidden bg-brand-cream">
      <ContentImage src={block.src} alt={block.alt} sizes={sizes} priority={priority} />
    </div>
  )
}

/** Banner photo overrides, where the imported page photo isn't the best fit. */
const HERO_IMAGES: Record<string, string> = {
  mountcuttingservice: "/images/pages/mountcuttingservice/b.webp",
  "premium-gold-printing": "/images/pages/printing-services/goldframe-hero.avif",
  "diasec-mounting": "/images/pages/diasec-mounting/diasec-hero-v2.jpg",
  gallery: "/images/pages/gallery/hero.jpg",
}

/** Pages whose hero plays a looping video in place of the photo (the photo becomes its poster). */
const HERO_VIDEOS: Record<string, string> = {
  "about-us": "/videos/about-hero.mp4",
}

const WHATSAPP_URL = "https://wa.me/919810828566"

function CtaButtons({ title, dark = false }: { title: string; dark?: boolean }) {
  return (
    <div className="flex flex-wrap gap-3">
      <Link
        href={`/quote?details=${encodeURIComponent(title)}`}
        className={cn(
          "inline-flex h-12 items-center justify-center border px-7 text-[13px] uppercase tracking-[0.08em] transition-colors",
          dark
            ? "border-white bg-white text-black hover:border-brand-cta hover:bg-brand-cta hover:text-white"
            : "border-black bg-black text-white hover:border-brand-cta hover:bg-brand-cta",
        )}
      >
        Get a quote
      </Link>
      <a
        href={WHATSAPP_URL}
        target="_blank"
        rel="noopener noreferrer"
        className={cn(
          "inline-flex h-12 items-center justify-center gap-2 border px-7 text-[13px] uppercase tracking-[0.08em] transition-colors",
          dark ? "border-white/60 text-white hover:bg-white hover:text-black" : "border-black text-black hover:bg-black hover:text-white",
        )}
      >
        <MessageCircle className="size-4" strokeWidth={1.6} aria-hidden="true" />
        WhatsApp us
      </a>
    </div>
  )
}

function Faqs() {
  return (
    <div className="mx-auto mt-12 w-full max-w-[860px] space-y-14">
      {faqGroups.map((group) => (
        <section key={group.title}>
          <h2 className="font-heading text-[22px] uppercase leading-[1.2] text-black sm:text-[28px]">{group.title}</h2>
          {group.intro ? <p className="mt-2 text-[15px] leading-[1.6] text-ink-600">{group.intro}</p> : null}
          <div className="mt-6 border-t border-black/15">
            {group.items.map((item) => (
              <details key={item.question} className="group border-b border-black/15">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-[16px] font-medium leading-[1.4] text-black [&::-webkit-details-marker]:hidden">
                  <span>{item.question}</span>
                  <span aria-hidden="true" className="text-[22px] font-light leading-none text-brand-cta transition-transform group-open:rotate-45">
                    +
                  </span>
                </summary>
                <div className="pb-6 pr-8 text-[15px] leading-[1.7] text-ink-700">
                  <InlineText text={item.answer} />
                </div>
              </details>
            ))}
          </div>
        </section>
      ))}

      <div className="bg-brand-cream px-6 py-10 text-center">
        <h2 className="font-heading text-[22px] uppercase leading-[1.2] text-black sm:text-[26px]">Didn&apos;t find your answer?</h2>
        <p className="mt-2 text-[15px] text-ink-600">Don&apos;t hesitate to contact us.</p>
        <Link
          href="/contact"
          className="mt-6 inline-flex h-11 items-center justify-center bg-brand-cta px-8 text-[13px] font-medium uppercase tracking-[0.2em] text-white transition-colors hover:bg-brand-terracotta"
        >
          Contact us
        </Link>
      </div>
    </div>
  )
}

function Sections({ page, heroImage }: { page: InfoPage; heroImage: string | null }) {
  const rows = buildRows(page, heroImage)
  let splitCount = 0

  return (
    <div className="w-full space-y-16 px-3 py-14 sm:px-6 lg:space-y-28 lg:px-8 lg:py-24">
      {rows.map((row) => {
        if (row.kind === "gallery") {
          return (
            <section key={row.id} id={row.id} className="scroll-mt-32">
              <h2 data-reveal="up" className="type-title">From the studio</h2>
              <div
                className={cn(
                  "reveal-stagger mt-6 grid items-start gap-1 sm:mt-8",
                  row.media.length === 1 ? "" : row.media.length === 2 || row.media.length === 4 ? "sm:grid-cols-2" : "sm:grid-cols-2 lg:grid-cols-3",
                )}
              >
                {row.media.map((block) => (
                  <Media key={block.src} block={block} sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw" />
                ))}
              </div>
            </section>
          )
        }

        if (row.kind === "text") {
          return (
            <section key={row.id} id={row.id} data-reveal="up" className="scroll-mt-32 mx-auto w-full max-w-[860px]">
              <RichBlocks blocks={row.text} checklist />
            </section>
          )
        }

        // Text beside photos, alternating sides down the page.
        const mediaFirst = splitCount++ % 2 === 1
        return (
          <section key={row.id} id={row.id} className="scroll-mt-32 grid items-center gap-10 lg:grid-cols-2 lg:gap-20">
            <div data-reveal="up" className={cn("lg:px-6 xl:px-12", mediaFirst ? "lg:order-2" : "")}>
              <RichBlocks blocks={row.text} checklist />
            </div>
            <div className={cn("reveal-stagger grid items-start gap-1", row.media.length > 1 ? "grid-cols-2" : "")}>
              {row.media.map((block, index) => (
                <div key={block.src} data-reveal="up" className={row.media.length > 1 && index === 1 ? "mt-12 sm:mt-24" : ""}>
                  <Media block={block} sizes="(max-width: 1024px) 50vw, 25vw" />
                </div>
              ))}
            </div>
          </section>
        )
      })}
    </div>
  )
}

const PRODUCT_CUTOUT_IMAGES = new Set([
  "/images/pages/printing-services/flatbed.jpg",
  "/images/pages/printing-services/precision.jpg",
  "/images/pages/printing-services/epson.jpg",
  "/images/pages/printing-services/canvas.jpg",
])

const MARQUEE_PRINTING_SECTIONS = new Set([
  "image_content_WBJpzF", // Fine Art Inkjet Printing
  "image_content_Jd969F", // Canvas Printing at Framing World
  "image_content_LK96g6", // Professional Color Correction at Framing World
  "image_content_ULPtdy", // Image Restoration at Framing World
  "image_content_XqbXTn", // Professional Print Mounting at Framing World
])

function PrintingSections({ page }: { page: InfoPage }) {
  let mediaRows = 0
  const marqueeCards: MarqueeCardItem[] = []
  let marqueeInserted = false

  // Extract the 5 highlight sections into a single 4-up infinite marquee strip,
  // placed right before Premium Gold Printing.
  for (const section of page.sections) {
    if (!MARQUEE_PRINTING_SECTIONS.has(section.id)) continue
    const { media, text } = splitSection(section.blocks)
    const heading = text.find((b) => b.type === "heading")
    const paragraph = text.find((b) => b.type === "paragraph")
    const img = media.find((b) => b.type === "image")
    if (heading && heading.type === "heading" && img && img.type === "image") {
      marqueeCards.push({
        id: section.id,
        title: heading.text,
        description: paragraph && paragraph.type === "paragraph" ? paragraph.text.replace(/\*\*/g, "") : undefined,
        imageSrc: img.src,
        imageAlt: img.alt,
      })
    }
  }

  const sections = page.sections.filter((section) => !MARQUEE_PRINTING_SECTIONS.has(section.id))

  // Group consecutive split (media + text) sections into unified PrintingScrubDeck
  // runs so transitions happen inside a single pinned viewport without jumping pages.
  type Group =
    | { kind: "deck"; key: string; items: ScrubDeckItem[] }
    | { kind: "marquee"; key: string; items: MarqueeCardItem[] }
    | { kind: "other"; key: string; section: InfoPage["sections"][number]; index: number }

  const groups: Group[] = []
  for (let i = 0; i < sections.length; i++) {
    const section = sections[i]
    if (!marqueeInserted && section.id === "premium-gold-printing" && marqueeCards.length > 0) {
      groups.push({ kind: "marquee", key: "printing-marquee", items: marqueeCards })
      marqueeInserted = true
    }
    const { media, text } = splitSection(section.blocks)
    if (media.length > 0 && text.length > 0) {
      const rowIndex = mediaRows++
      const mediaFirst = rowIndex % 2 === 0
      const item: ScrubDeckItem = {
        id: section.id,
        mediaFirst,
        mediaContent: (
          <div className={cn("flex h-full w-full items-center justify-center", media.length > 1 && "grid grid-cols-2")}>
            {media.map((block) => {
              const isCutout = block.type === "image" && PRODUCT_CUTOUT_IMAGES.has(block.src)
              if (block.type === "video") {
                return (
                  <video
                    key={block.src}
                    src={block.src}
                    autoPlay
                    muted
                    loop
                    playsInline
                    preload="metadata"
                    className="h-full w-full bg-black object-cover"
                  />
                )
              }
              return (
                <div
                  key={block.src}
                  className={cn(
                    "flex h-full w-full items-center justify-center",
                    isCutout ? "bg-white p-6 sm:p-10 lg:p-14" : "bg-brand-cream",
                  )}
                >
                  <ContentImage
                    src={block.src}
                    alt={block.alt}
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    priority={i <= 1}
                    className={isCutout ? "max-h-[72vh] w-full object-contain" : "h-full w-full object-cover"}
                  />
                </div>
              )
            })}
          </div>
        ),
        textContent: <RichBlocks blocks={text} uppercaseHeadings />,
      }
      const prev = groups[groups.length - 1]
      if (prev && prev.kind === "deck") {
        prev.items.push(item)
      } else {
        groups.push({ kind: "deck", key: `deck-${section.id}`, items: [item] })
      }
    } else {
      if (!marqueeInserted && marqueeCards.length > 0) {
        groups.push({ kind: "marquee", key: "printing-marquee", items: marqueeCards })
        marqueeInserted = true
      }
      groups.push({ kind: "other", key: section.id, section, index: i })
    }
  }

  if (!marqueeInserted && marqueeCards.length > 0) {
    groups.push({ kind: "marquee", key: "printing-marquee", items: marqueeCards })
  }

  return (
    <div className="w-full">
      {groups.map((group) => {
        if (group.kind === "deck") {
          return null
        }
        if (group.kind === "marquee") {
          return null
        }

        const { section, index } = group
        const { media, text } = splitSection(section.blocks)

        if (text.length === 0) {
          return (
            <section key={section.id} id={section.id} className="bg-white px-4 py-12 sm:px-8 lg:px-12 lg:py-16">
              <div className={cn("grid gap-4 sm:gap-5", media.length > 1 ? "sm:grid-cols-2" : "", media.length > 2 ? "lg:grid-cols-3" : "")}>
                {media.map((block) => (
                  <div key={block.src} className="overflow-hidden bg-brand-cream">
                    {block.type === "video" ? (
                      <video
                        src={block.src}
                        autoPlay
                        muted
                        loop
                        playsInline
                        preload="metadata"
                        className="h-full w-full bg-black object-cover"
                      />
                    ) : (
                      <ContentImage
                        src={block.src}
                        alt={block.alt}
                        sizes="(max-width: 1024px) 100vw, 50vw"
                        priority={index === 0}
                        className="h-full w-full object-cover"
                      />
                    )}
                  </div>
                ))}
              </div>
            </section>
          )
        }

        const isLeadIntro = index === 0
        const isHighlightBand = !isLeadIntro && text.length <= 6

        if (isLeadIntro) {
          return (
            <section key={section.id} id={section.id} className="mx-auto w-full max-w-[860px] px-4 pb-12 pt-2 text-center sm:px-6 lg:pb-16">
              <PrintingTextReveal>
                <RichBlocks blocks={text} uppercaseHeadings />
              </PrintingTextReveal>
            </section>
          )
        }

        if (isHighlightBand) {
          const firstHeadingIdx = text.findIndex((b) => b.type === "heading")
          const leadBlocks = firstHeadingIdx >= 0 ? text.slice(0, firstHeadingIdx + 2) : text.slice(0, 1)
          const restBlocks = firstHeadingIdx >= 0 ? text.slice(firstHeadingIdx + 2) : text.slice(1)

          return (
            <section
              key={section.id}
              id={section.id}
              className="relative z-30 flex items-center bg-brand-cream px-5 py-12 sm:px-10 lg:px-20 lg:py-24 min-[2400px]:px-28 min-[2400px]:py-32"
            >
              <div className="mx-auto grid w-full max-w-[1440px] gap-8 lg:grid-cols-12 lg:gap-14 min-[1920px]:max-w-[1760px] min-[2400px]:max-w-[2080px]">
                <PrintingTextReveal className="lg:col-span-5 [&_h2]:min-[2400px]:text-[38px] [&_h3]:min-[2400px]:text-[32px] [&_p]:min-[1920px]:text-[18px] [&_p]:min-[2400px]:text-[21px]">
                  <RichBlocks blocks={leadBlocks} uppercaseHeadings />
                </PrintingTextReveal>
                {restBlocks.length > 0 ? (
                  <PrintingTextReveal
                    delay={0.12}
                    className="border-t border-black/10 pt-6 lg:col-span-7 lg:border-l lg:border-t-0 lg:pl-14 lg:pt-0 [&_li]:min-[2400px]:text-[20px] [&_p]:min-[1920px]:text-[18px] [&_p]:min-[2400px]:text-[20px]"
                  >
                    <RichBlocks blocks={restBlocks} uppercaseHeadings />
                  </PrintingTextReveal>
                ) : null}
              </div>
            </section>
          )
        }

        return <PrintingGuideSection key={section.id} id={section.id} blocks={text} />
      })}
    </div>
  )
}

export default async function InfoPageRoute({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  if (MOVED[slug]) redirect(MOVED[slug])

  const page = getInfoPage(slug)
  if (!page) notFound()

  const isPrintingServices = page.slug === "printing-services"

  if (isPrintingServices) {
    const leadSection = page.sections[0]
    const leadText = leadSection ? splitSection(leadSection.blocks).text : []
    const restPage: InfoPage =
      leadSection && splitSection(leadSection.blocks).media.length === 0
        ? { ...page, sections: page.sections.slice(1) }
        : page

    return (
      <main data-no-text-reveal className="flex-1 bg-white text-black">
        <PrintingScrollProgress />
        <div className="w-full">
          <section
            id={leadSection?.id}
            className="relative z-10 -mt-[52px] flex min-h-[100svh] w-full flex-col items-center justify-center overflow-hidden bg-[#101822] px-4 py-12 text-white sm:px-6 lg:-mt-[72px] lg:min-h-[100vh]"
          >
            <Image
              src="/images/pages/printing-services/hero-printing-v3.png"
              alt="Framing World fine art and archival printing services in Delhi"
              fill
              priority
              quality={90}
              sizes="100vw"
              className="object-cover object-center"
            />
            <div className="relative z-10 flex w-full flex-col items-center drop-shadow-[0_2px_10px_rgba(0,0,0,0.7)]">
              <PrintingHeroHeader title={page.title} />
              {leadText.length > 0 ? (
                <div className="mx-auto mt-8 w-full max-w-[780px] text-center min-[1920px]:max-w-[980px] min-[2400px]:max-w-[1160px] [&_h2]:text-white [&_h2]:min-[2400px]:text-[36px] [&_h3]:text-white [&_h3]:min-[2400px]:text-[30px] [&_p]:text-white/90 [&_p]:min-[1920px]:text-[18px] [&_p]:min-[2400px]:text-[21px] [&_p]:min-[2400px]:leading-[1.75] [&_strong]:text-white">
                  <RichBlocks blocks={leadText} uppercaseHeadings />
                </div>
              ) : null}
            </div>
          </section>

          <section className="relative z-20 flex min-h-[85vh] items-center bg-white px-4 py-14 text-black sm:px-8 sm:py-16 lg:min-h-screen lg:px-12 lg:py-24 min-[1920px]:px-16 min-[2400px]:px-24 min-[2400px]:py-32">
            <div className="mx-auto w-full max-w-[1060px] space-y-10 sm:space-y-12 min-[1920px]:max-w-[1360px] min-[2400px]:max-w-[1760px] min-[2400px]:space-y-16">
              <div className="space-y-4 min-[2400px]:space-y-6">
                <h2 className="font-heading text-[24px] leading-[1.25] text-ink-900 sm:text-[30px] min-[1920px]:text-[36px] min-[2400px]:text-[48px]">
                  High Quality Printing Services in Delhi
                </h2>
                <p className="text-[15px] leading-[1.75] text-ink-600 sm:text-[16px] min-[1920px]:text-[19px] min-[2400px]:text-[24px] min-[2400px]:leading-[1.8]">
                  Framing World is a go-to destination for unbeatable and high-quality printing services in Delhi. We offer distinguished experience with a variety of printing services that range from – Flatbed UV Printing Services, Canvas and Photo Printing in Delhi, Fine Art Printing Services, and Archival Photo Printing Services. We are well-known for delivering perfection with every order. Get ready for a marvellous experience with our quality work in every print! With the best expertise and creativity, we are top framing specialists in Delhi.
                </p>
              </div>

              <div className="space-y-4 min-[2400px]:space-y-6">
                <h2 className="font-heading text-[24px] leading-[1.25] text-ink-900 sm:text-[30px] min-[1920px]:text-[36px] min-[2400px]:text-[48px]">
                  Flatbed UV Printing Service in Delhi
                </h2>
                <p className="text-[15px] leading-[1.75] text-ink-600 sm:text-[16px] min-[1920px]:text-[19px] min-[2400px]:text-[24px] min-[2400px]:leading-[1.8]">
                  Framing World is the place where art and creativity come alive. We enliven your creative thoughts with our Flatbed UV printer. It is perfect for producing bright, high-quality prints on both hard and malleable surfaces. With a maximum size of 40x60 inches, this printer excels in printing directly on hard surfaces such as acrylic, tiles, glass, wood, and more. No matter, if you are creating fine art prints, customized home decor, or viable signage. With UV printing service in Delhi, we ensure sharp details, lively colors, and long-lasting results. Moreover, we offer printing on various papers, from standard to archival grade, making this an ideal solution for diverse creative and professional needs.
                </p>
                <p className="text-[15px] leading-[1.75] text-ink-600 sm:text-[16px] min-[1920px]:text-[18px] min-[2400px]:text-[20px]">
                  Pair large text with an image to give focus to your chosen product, collection, or blog post. Add details on availability, style, or even provide a review.
                </p>
              </div>
            </div>
          </section>

          <section className="relative z-10 w-full bg-white px-4 sm:px-8 lg:px-14">
            <div className="relative h-[75vh] w-full overflow-hidden sm:h-[85vh] lg:h-screen">
              <Image
                src="/images/pages/printing-services/flatbed-uv-showcase.jpg"
                alt="Flatbed UV Printing Service in Delhi"
                fill
                quality={95}
                sizes="100vw"
                className="object-cover object-center"
              />
            </div>
          </section>

          <section className="relative z-30 flex min-h-[85vh] items-center bg-white px-4 py-14 text-black sm:px-8 sm:py-16 lg:min-h-screen lg:px-12 lg:py-24 min-[1920px]:px-16 min-[2400px]:px-24 min-[2400px]:py-32">
            <div className="mx-auto w-full max-w-[1060px] space-y-10 sm:space-y-12 min-[1920px]:max-w-[1360px] min-[2400px]:max-w-[1760px] min-[2400px]:space-y-16">
              <div className="space-y-4 min-[2400px]:space-y-6">
                <h2 className="font-heading text-[24px] leading-[1.25] text-ink-900 sm:text-[30px] min-[1920px]:text-[36px] min-[2400px]:text-[48px]">
                  Epson Printing for Fine Art and Photography
                </h2>
                <p className="text-[15px] leading-[1.75] text-ink-600 sm:text-[16px] min-[1920px]:text-[19px] min-[2400px]:text-[24px] min-[2400px]:leading-[1.8]">
                  With our Epson printer, we take photographs and fine art printing service to the next level. It can print up to 64 inches wide and no-limit height. It uses high-definition technology, and delivers unparalleled detail and vibrant colors, making it perfect for fine art reproductions, photograph printing, and banners. We provide a range of paper types, from standard to archival-grade options, ensuring that your projects are according to your exact needs. Our Epson printing services are designed for those who demand nothing but the best in high-quality photo printing service in Delhi.
                </p>
              </div>

              <div className="space-y-4 min-[2400px]:space-y-6">
                <h2 className="font-heading text-[24px] leading-[1.25] text-ink-900 sm:text-[30px] min-[1920px]:text-[36px] min-[2400px]:text-[48px]">
                  Precision Color Management for Superior Prints
                </h2>
                <p className="text-[15px] leading-[1.75] text-ink-600 sm:text-[16px] min-[1920px]:text-[19px] min-[2400px]:text-[24px] min-[2400px]:leading-[1.8]">
                  The main objective is to deliver accurate colors by using advanced monitors. Moreover, they are carefully adjusted to reflect true and vibrant tones. This ensures that the colors you see on-screen are the same as what you get in print, maintaining the ethicality of your work. Our cutting-edge technology, combined with our expertise, guarantees exceptional results for every print. Whether it&apos;s fine art printing service, archival photo printing service, or professional photograph printing, trust Framing World to deliver perfection every time. Our photo printing services are trusted nationwide.
                </p>
              </div>
            </div>
          </section>

          <div className="relative z-40 bg-white">
            <section className="relative z-10 border-t border-black/10 bg-white text-black">
              <div className="flex w-full flex-col items-start justify-between gap-6 px-4 py-14 sm:px-6 lg:flex-row lg:items-center lg:px-8 lg:py-20 min-[1920px]:px-14 min-[2400px]:px-20 min-[2400px]:py-28">
                <div className="max-w-[540px] min-[2400px]:max-w-[780px]">
                  <h2 className="type-section text-ink-900 min-[2400px]:text-[42px]">Ready to start your project?</h2>
                  <p className="mt-3 text-[15px] leading-[1.7] text-ink-600 min-[2400px]:text-[22px]">
                    Send us your artwork details for a quote, or message the studio on WhatsApp – we usually reply the same day.
                  </p>
                </div>
                <CtaButtons title={page.title} />
              </div>
            </section>
          </div>
        </div>
      </main>
    )
  }

  if (page.slug === "faqs") {
    return (
      <main className="flex-1 bg-white text-black">
        <div className="mx-auto w-full max-w-[1440px] px-4 pb-20 pt-12 sm:px-6 lg:px-8 lg:pb-28 lg:pt-16">
          <header className="mx-auto max-w-[860px] text-center">
            <p className="text-[12px] font-medium uppercase leading-[1.4] tracking-[0.2em] text-brand-cta">Framing World</p>
            <h1 className="type-title mt-4">{page.title}</h1>
            <p className="mt-4 text-[15px] leading-[1.6] text-ink-600 sm:text-[16px]">
              Find answers to common questions about framing and enhance your knowledge.
            </p>
          </header>
          <Faqs />
        </div>
      </main>
    )
  }

  const isService = !["about-us", "gallery"].includes(page.slug)
  const heroImage = HERO_IMAGES[page.slug] ?? page.image
  const heroVideo = HERO_VIDEOS[page.slug]
  const isWhiteCta =
    page.slug === "premium-gold-printing" ||
    page.slug === "mountcuttingservice" ||
    page.slug === "about-us" ||
    page.slug === "diasec-mounting" ||
    page.slug === "gallery"

  if (page.slug === "mountcuttingservice") {
    return (
      <main className="flex-1 bg-white text-black">
        <header className="relative -mt-[52px] flex min-h-[100svh] w-full items-center justify-center overflow-hidden bg-black text-center lg:-mt-[72px] lg:min-h-[100vh]">
          <Image
            src="/images/pages/mountcuttingservice/hero-mount-cutting-v2.jpg"
            alt={page.title}
            fill
            priority
            quality={95}
            sizes="100vw"
            className="object-cover object-center"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-black/35"
          />
          <div className="relative z-10 w-full px-4 py-20 sm:px-8 sm:py-24 lg:px-12 min-[1920px]:px-16 min-[2400px]:px-24">
            <div className="mx-auto max-w-[92vw] space-y-3 sm:max-w-[680px] sm:space-y-4 lg:max-w-[780px] min-[1920px]:max-w-[960px] min-[2400px]:max-w-[1180px] min-[2400px]:space-y-6">
              <h1 className="type-title text-[28px] text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.65)] sm:text-[38px] lg:text-[48px] min-[1920px]:text-[56px] min-[2400px]:text-[68px]">
                {page.title}
              </h1>
              {page.metaDescription ? (
                <p className="mx-auto max-w-[640px] text-[14px] leading-[1.65] text-white/95 drop-shadow-[0_2px_8px_rgba(0,0,0,0.65)] sm:text-[16px] sm:leading-[1.7] lg:text-[18px] min-[1920px]:max-w-[780px] min-[1920px]:text-[20px] min-[2400px]:max-w-[940px] min-[2400px]:text-[24px]">
                  {page.metaDescription}
                </p>
              ) : null}
            </div>
          </div>
        </header>

        <section className="relative z-20 bg-white px-4 py-14 text-black sm:px-8 sm:py-16 lg:px-12 lg:py-20 min-[1920px]:px-16 min-[2400px]:px-24 min-[2400px]:py-28">
          <div className="mx-auto w-full max-w-[1060px] space-y-6 min-[1920px]:max-w-[1360px] min-[2400px]:max-w-[1760px] min-[2400px]:space-y-8">
            <h2 className="font-heading text-[24px] leading-[1.25] text-ink-900 sm:text-[30px] min-[1920px]:text-[36px] min-[2400px]:text-[48px]">
              Precision Mount Cutting Service – Best Framing in Delhi
            </h2>
            <p className="text-[15px] leading-[1.75] text-ink-600 sm:text-[16px] min-[1920px]:text-[19px] min-[2400px]:text-[24px] min-[2400px]:leading-[1.8]">
              At Framing World, we specialize in custom mount cutting to enhance the look and protection of your artwork. Whether you need a mount for photo framing, painting framing, or custom framing in Delhi, we provide high-precision cutting with a variety of mount options, including:
            </p>
            <ul className="list-disc space-y-2.5 pl-5 text-[15px] leading-[1.7] text-ink-600 marker:text-brand-cta sm:text-[16px] min-[1920px]:text-[19px] min-[2400px]:space-y-3.5 min-[2400px]:text-[24px]">
              <li>Chinese Mount – Traditional and decorative</li>
              <li>Acid-Free Mount – Prevents yellowing and deterioration</li>
              <li>Conservation Mount – Long-term preservation for valuable artwork</li>
              <li>Museum Mount – Archival-grade for museum-quality framing</li>
            </ul>
            <p className="text-[15px] leading-[1.75] text-ink-600 sm:text-[16px] min-[1920px]:text-[18px] min-[2400px]:text-[20px]">
              Every mount board is cut on our computerized Valiani mat cutter for crisp 45° bevel edges, clean corners, and exact window alignments—ensuring your artwork sits securely without touching the glass.
            </p>
          </div>
        </section>

        <section className="sticky top-0 z-10 w-full bg-white px-4 sm:px-8 lg:px-14">
          <div className="relative h-[75vh] w-full overflow-hidden sm:h-[85vh] lg:h-screen">
            <Image
              src="/images/pages/mountcuttingservice/custom-mount-shapes.jpg"
              alt="Precision Mount Cutting Service – Best Framing in Delhi"
              fill
              quality={95}
              sizes="100vw"
              className="object-cover object-center"
            />
          </div>
        </section>

        <section className="relative z-30 bg-white px-4 py-14 text-black sm:px-8 sm:py-16 lg:px-12 lg:py-20 min-[1920px]:px-16 min-[2400px]:px-24 min-[2400px]:py-28">
          <div className="mx-auto w-full max-w-[1060px] space-y-6 min-[1920px]:max-w-[1360px] min-[2400px]:max-w-[1760px] min-[2400px]:space-y-8">
            <h2 className="font-heading text-[24px] leading-[1.25] text-ink-900 sm:text-[30px] min-[1920px]:text-[36px] min-[2400px]:text-[48px]">
              Custom Mount Cutting in Any Shape
            </h2>
            <p className="text-[15px] leading-[1.75] text-ink-600 sm:text-[16px] min-[1920px]:text-[19px] min-[2400px]:text-[24px] min-[2400px]:leading-[1.8]">
              We can cut mounts in any shape, including round, square, rectangular, oval, and round-edged designs, ensuring a perfect fit for your artwork. Our advanced cutting technology allows us to work with mounts up to 40&quot; x 60&quot; in size.
            </p>
            <p className="text-[15px] leading-[1.75] text-ink-600 sm:text-[16px] min-[1920px]:text-[19px] min-[2400px]:text-[24px] min-[2400px]:leading-[1.8]">
              We also create multi-window collage mounts, double-layer accent mats, and custom exhibition layouts for galleries, photographers, and interior designers with fast turnaround.
            </p>
            <p className="text-[15px] leading-[1.75] text-ink-600 sm:text-[16px] min-[1920px]:text-[19px] min-[2400px]:text-[24px] min-[2400px]:leading-[1.8]">
              At Framing World, you have the flexibility to buy high-quality mounts from us or bring your own, and we’ll cut it for you at very affordable prices.
            </p>
            <p className="text-[15px] leading-[1.75] text-ink-600 sm:text-[16px] min-[1920px]:text-[19px] min-[2400px]:text-[24px] min-[2400px]:leading-[1.8]">
              Looking for the best framing company in Delhi? Visit Framing World today for expert custom framing and mount cutting services!
            </p>
          </div>
        </section>

        <StudioServices
          services={STUDIO_SERVICES.filter(
            (service) => service.featured && !service.href.startsWith(`/pages/${page.slug}`),
          ).slice(0, 4)}
          variant="editorial"
        />

        <section className="relative z-10 border-t border-black/10 bg-white text-black">
          <div className="flex w-full flex-col items-start justify-between gap-6 px-3 py-14 sm:px-6 lg:flex-row lg:items-center lg:px-8 lg:py-20">
            <div data-reveal="up">
              <h2 className="font-heading text-[24px] leading-tight sm:text-[30px]">
                Ready to start your project?
              </h2>
              <p className="mt-2 max-w-xl text-[15px] text-ink-600">
                Send us your artwork details for a quote, or message the studio on WhatsApp – we usually reply the same day.
              </p>
            </div>
            <CtaButtons title={page.title} dark={false} />
          </div>
        </section>
      </main>
    )
  }

  return (
    <main className="flex-1 bg-white text-black">
      {/* Hero: video hero, full-bleed clear banner for premium-gold-printing, or split banner */}
      {heroVideo ? (
        /* Full-bleed video hero with the title over it */
        <header className="relative -mt-[52px] flex min-h-[100svh] w-full items-end overflow-hidden bg-black text-white lg:-mt-[72px]">
          <video
            src={heroVideo}
            poster={heroImage ?? undefined}
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            aria-hidden="true"
            className="absolute inset-0 size-full object-cover"
          />
          <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/45 to-transparent" aria-hidden="true" />
          <div className="hero-rise relative w-full px-3 pb-12 pt-32 [text-shadow:0_1px_12px_rgba(0,0,0,0.45)] sm:px-6 sm:pb-16 lg:px-8 lg:pb-20 xl:px-16">
            <h1 className="type-title text-white">{page.title}</h1>
            {page.metaDescription ? (
              <p className="mt-4 max-w-[640px] text-[15px] leading-[1.7] text-white/85 sm:text-[17px]">{page.metaDescription}</p>
            ) : null}
          </div>
        </header>
      ) : page.slug === "premium-gold-printing" || page.slug === "diasec-mounting" || page.slug === "gallery" ? (
        <header
          className={cn(
            "-mt-[52px] flex min-h-[100svh] w-full items-center justify-center overflow-hidden bg-[#181512] text-white lg:-mt-[72px]",
            page.slug === "gallery" ? "relative" : "sticky top-0 z-0",
          )}
        >
          <Image
            src={heroImage!}
            alt={page.title}
            fill
            priority
            quality={95}
            sizes="100vw"
            className={cn(
              "hero-settle object-cover object-center",
              page.slug === "premium-gold-printing" && "sepia-[0.14] brightness-[0.95] contrast-[1.03]",
              page.slug === "gallery" && "brightness-[0.82]",
            )}
          />
          <div
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute inset-0",
              page.slug === "gallery" ? "bg-[#181512]/50" : "bg-[#181512]/40",
            )}
          />
          <div className="hero-rise relative z-10 mx-auto flex w-full max-w-[720px] flex-col items-center justify-center px-4 py-14 text-center sm:px-8 sm:py-16 lg:py-20 min-[1920px]:max-w-[920px] min-[2400px]:max-w-[1120px]">
            <h1 className="type-title text-white drop-shadow-[0_2px_12px_rgba(0,0,0,0.55)] min-[1920px]:text-[56px] min-[2400px]:text-[68px]">{page.title}</h1>
            {page.metaDescription ? (
              <p className="mt-4 max-w-[600px] text-[15px] leading-[1.7] text-white/95 drop-shadow-[0_1px_8px_rgba(0,0,0,0.55)] sm:text-[17px] min-[1920px]:max-w-[760px] min-[1920px]:text-[20px] min-[2400px]:max-w-[900px] min-[2400px]:text-[24px]">
                {page.metaDescription}
              </p>
            ) : null}
          </div>
        </header>
      ) : heroImage ? (
        <header className="grid w-full bg-[#203b59] text-white lg:min-h-[78svh] lg:grid-cols-2">
          <div className="relative order-1 aspect-[16/10] overflow-hidden lg:order-2 lg:aspect-auto">
            <Image src={heroImage} alt={page.title} fill priority sizes="(max-width: 1024px) 100vw, 50vw" className="hero-settle object-cover" />
          </div>
          <div className="hero-rise order-2 flex flex-col justify-center px-3 py-12 sm:px-6 sm:py-16 lg:order-1 lg:px-8 lg:py-20 xl:pl-16 xl:pr-20">
            <div>
              <h1 className="type-title text-white">{page.title}</h1>
              {page.metaDescription ? (
                <p className="mt-4 max-w-[560px] text-[15px] leading-[1.7] text-white/80 sm:text-[17px]">{page.metaDescription}</p>
              ) : null}
            </div>
            {isService ? (
              <div className="mt-8">
                <CtaButtons title={page.title} dark />
              </div>
            ) : null}
          </div>
        </header>
      ) : (
        <header className="bg-brand-cream px-3 py-16 text-center sm:px-6 lg:px-8 lg:py-24">
          <div className="hero-rise mx-auto max-w-[760px]">
            <p className="text-[12px] uppercase tracking-[0.2em] text-brand-cta">Framing World</p>
            <h1 className="type-title mt-4">{page.title}</h1>
            {page.metaDescription ? (
              <p className="mx-auto mt-5 max-w-[600px] text-[15px] leading-[1.7] text-ink-600 sm:text-[16px]">{page.metaDescription}</p>
            ) : null}
          </div>
        </header>
      )}

      {page.slug === "premium-gold-printing" ? (
        <GoldPrintingDeck
          slides={page.sections.map((section, idx): GoldDeckSlide => {
            const { media, text } = splitSection(section.blocks)
            const img = media.find((b) => b.type === "image")
            const slideSrc =
              idx === 0
                ? "/images/pages/printing-services/gold-printing-slide-01.jpg"
                : idx === 1
                  ? "/images/pages/printing-services/gold-printing-slide-02.jpg"
                  : img?.type === "image"
                    ? img.src
                    : "/images/pages/printing-services/gold-printing-slide-01.jpg"
            return {
              id: section.id,
              stepNumber: String(idx + 1).padStart(2, "0"),
              mediaFirst: idx % 2 === 0,
              mediaContent: (
                <div className="relative h-[320px] w-full overflow-hidden sm:h-[420px] lg:h-[70vh]">
                  <Image
                    src={slideSrc}
                    alt={img?.type === "image" ? img.alt : page.title}
                    fill
                    quality={90}
                    sizes="(max-width: 1024px) 100vw, 45vw"
                    className="object-cover object-center"
                  />
                </div>
              ),
              textContent: <RichBlocks blocks={text} uppercaseHeadings />,
            }
          })}
        />
      ) : page.slug === "diasec-mounting" ? (
        <DiasecMountingView />
      ) : page.slug === "gallery" ? (
        <GalleryShowcase />
      ) : (
        <Sections page={page} heroImage={heroImage} />
      )}

      {/* More services: the home page's studio service cards, minus this page */}
      <div className={page.slug === "diasec-mounting" ? "relative z-10 bg-white" : undefined}>
        <StudioServices
          services={STUDIO_SERVICES.filter(
            (service) => service.featured && !service.href.startsWith(`/pages/${page.slug}`),
          ).slice(
            0,
            page.slug === "premium-gold-printing" || page.slug === "about-us" || page.slug === "diasec-mounting" || page.slug === "gallery"
              ? 4
              : undefined,
          )}
          variant={
            page.slug === "premium-gold-printing" || page.slug === "about-us" || page.slug === "diasec-mounting" || page.slug === "gallery"
              ? "editorial"
              : "default"
          }
        />
      </div>

      {/* Closing call to action */}
      <section
        className={cn(
          "relative z-10",
          isWhiteCta
            ? page.slug === "about-us"
              ? "border-t border-black/10 bg-white text-[#203b59]"
              : "border-t border-black/10 bg-white text-black"
            : "bg-[#203b59] text-white",
        )}
      >
        <div className="flex w-full flex-col items-start justify-between gap-6 px-3 py-14 sm:px-6 lg:flex-row lg:items-center lg:px-8 lg:py-20 min-[2400px]:px-16 min-[2400px]:py-28">
          <div data-reveal="up">
            <h2 className="font-heading text-[24px] leading-tight sm:text-[30px] min-[2400px]:text-[38px]">
              {isService ? "Ready to start your project?" : "Visit our Delhi studio"}
            </h2>
            <p
              className={cn(
                "mt-2 max-w-xl text-[15px] min-[2400px]:max-w-2xl min-[2400px]:text-[19px]",
                isWhiteCta
                  ? page.slug === "about-us"
                    ? "text-[#203b59]/80"
                    : "text-ink-600"
                  : "text-white/70",
              )}
            >
              Send us your artwork details for a quote, or message the studio on WhatsApp – we usually reply the same day.
            </p>
          </div>
          <CtaButtons title={page.title} dark={!isWhiteCta} />
        </div>
      </section>
    </main>
  )
}
