import type { Metadata } from "next"
import Link from "next/link"
import { notFound, redirect } from "next/navigation"

import Image from "next/image"
import { MessageCircle } from "lucide-react"

import { ContentImage, InlineText, RichBlocks } from "@/components/content/RichBlocks"
import { faqGroups, getInfoPage, type ContentBlock, type InfoPage } from "@/lib/framingworld-content"
import { cn } from "@/lib/utils"
import { StudioServices } from "@/components/home/StudioServices"
import { STUDIO_SERVICES } from "@/lib/services"

export const dynamic = "force-dynamic"

/** Shopify-era URLs that now live elsewhere in this site. */
const MOVED: Record<string, string> = {
  "face-mounting": "/pages/diasec-mounting",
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

export default async function InfoPageRoute({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  if (MOVED[slug]) redirect(MOVED[slug])

  const page = getInfoPage(slug)
  if (!page) notFound()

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

  return (
    <main className="flex-1 bg-white text-black">
      {/* Hero: full-width split banner – text on a solid panel, photo beside it */}
      {heroImage ? (
        <header className="grid w-full bg-[#172e2b] text-white lg:min-h-[78svh] lg:grid-cols-2">
          <div className="relative order-1 aspect-[16/10] overflow-hidden lg:order-2 lg:aspect-auto">
            <Image src={heroImage} alt={page.title} fill priority sizes="(max-width: 1024px) 100vw, 50vw" className="hero-settle object-cover" />
          </div>
          <div className="hero-rise order-2 flex flex-col justify-center px-3 py-12 sm:px-6 sm:py-16 lg:order-1 lg:px-8 lg:py-20 xl:pl-16 xl:pr-20">
            <nav aria-label="Breadcrumb" className="text-[12px] uppercase tracking-[0.14em] text-white/60">
              <Link href="/" className="hover:text-white">Home</Link>
              <span className="mx-2" aria-hidden="true">/</span>
              {isService ? (
                <>
                  <Link href="/services" className="hover:text-white">Services</Link>
                  <span className="mx-2" aria-hidden="true">/</span>
                </>
              ) : null}
              <span className="text-white">{page.navLabel || page.title}</span>
            </nav>
            <div className="mt-5">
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

      <Sections page={page} heroImage={heroImage} />

      {/* More services: the home page's studio service cards, minus this page */}
      <StudioServices
        services={STUDIO_SERVICES.filter((service) => service.featured && !service.href.startsWith(`/pages/${page.slug}`))}
      />

      {/* Closing call to action */}
      <section className="bg-[#172e2b] text-white">
        <div className="flex w-full flex-col items-start justify-between gap-6 px-3 py-14 sm:px-6 lg:flex-row lg:items-center lg:px-8 lg:py-20">
          <div data-reveal="up">
            <h2 className="font-heading text-[24px] leading-tight sm:text-[30px]">
              {isService ? "Ready to start your project?" : "Visit our Delhi studio"}
            </h2>
            <p className="mt-2 max-w-xl text-[15px] text-white/70">
              Send us your artwork details for a quote, or message the studio on WhatsApp – we usually reply the same day.
            </p>
          </div>
          <CtaButtons title={page.title} dark />
        </div>
      </section>
    </main>
  )
}
