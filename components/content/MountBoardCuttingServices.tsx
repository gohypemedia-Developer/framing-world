import Image from "next/image"
import Link from "next/link"

import { MachineSpecAccordion, type AccordionSpecItem } from "@/components/content/MachineSpecAccordion"
import { cn } from "@/lib/utils"

const DISPLAY_PHONE = "+91 98180 40566"
const TEL_HREF = "tel:+919818040566"
const WA_HREF = `https://wa.me/919818040566?text=${encodeURIComponent(
  "Hello Framing World, I'd like to enquire about custom mount board cutting services.",
)}`

type KeyMetric = {
  label: string
  value: string
}

type MachineProfile = {
  id: string
  series: string
  name: string
  summary: string
  image: string
  imageAlt: string
  imageWidth: number
  imageHeight: number
  keyMetrics: KeyMetric[]
  highlights: string[]
  specs: AccordionSpecItem[]
  capabilities: string[]
  officialUrl: string
}

const MACHINES: MachineProfile[] = [
  {
    id: "valiani-nexus-edge-plus",
    series: "Nexus Edge Plus · 120 / 150",
    name: "Valiani Nexus Edge Plus",
    summary:
      "High-speed matboard cutter for bevel cuts, pen drawing, and 90° edge trimming in a single pass.",
    image: "/images/machines/valiani-nexus-edge-plus.webp",
    imageAlt: "Valiani Nexus Edge Plus computerized matboard cutting machine",
    imageWidth: 790,
    imageHeight: 484,
    keyMetrics: [
      { label: "Cutting Area", value: "Up to 1525 × 1016 mm" },
      { label: "Max Speed", value: "1083 mm / sec" },
      { label: "Cutting Capacity", value: "5 mm (6.6 mm trim)" },
      { label: "Tool System", value: "3-in-1 Simultaneous" },
    ],
    highlights: [
      "Cut, draw, and trim without manual tool changes",
      "Button Clamp system cuts cleanly to the board edge",
      "Optional vacuum table for multi-layer work",
    ],
    specs: [
      {
        label: "Cutting Area",
        value: '1220 × 812 mm (48" × 32") [120 / 120 V] · 1525 × 1016 mm (60" × 40") [150 / 150 V]',
      },
      { label: "Max Speed", value: '1083 mm (42.5") / sec' },
      { label: "Cutting Capacity", value: "5 mm · 6.6 mm with 90° Trimming Tool" },
      {
        label: "Tools Available",
        value: "40°, 45°, 90°, Embossing, Creasing Tool, Pen Drawing Tool & 90° Trimming Tool",
      },
      { label: "Power", value: "Single-Phase 230V 50Hz | 208/230V 60Hz" },
    ],
    capabilities: [
      "Matboard up to 5 mm",
      "Conservation Matboards",
      "Multiple Matboards",
      "V-Grooves",
      "Letters & Decorations",
      "Foam & Corrugated Board",
      "Shadow Box Spacers",
    ],
    officialUrl: "https://valiani.com/machinery/nexus/",
  },
  {
    id: "valiani-maximus-160v",
    series: "Maximus Vacuum · 160 V",
    name: "Valiani Maximus 160V",
    summary:
      "Large-format vacuum table cutter for conservation work and rigid boards up to 20 mm thick.",
    image: "/images/machines/valiani-maximus-160v.webp",
    imageAlt: "Valiani Maximus 160V computerized matboard cutting machine with vacuum table",
    imageWidth: 980,
    imageHeight: 482,
    keyMetrics: [
      { label: "Cutting Area", value: "1620 × 1210 mm" },
      { label: "Max Speed", value: "667 mm / sec" },
      { label: "Cutting Capacity", value: "Up to 20 mm" },
      { label: "Hold System", value: "Vacuum Table" },
    ],
    highlights: [
      "Dual quick-change heads for bevel and straight cuts",
      "Integrated vacuum table stabilizes oversized sheets",
      "Oscillating blade head for thick rigid materials",
    ],
    specs: [
      { label: "Cutting Area", value: '1620 × 1210 mm (63.7" × 47.6")' },
      { label: "Max Speed", value: '667 mm (26.26") / sec' },
      {
        label: "Cutting Capacity",
        value: '0.1 – 5 mm (3/16") tangential · 0.1 – 20 mm (3/4") oscillating cutting tool',
      },
      {
        label: "Tools Available",
        value: "90°, 45°, 40°, Embossing, Creasing, Drawing & Oscillating Blade Tool",
      },
      { label: "Power", value: "Single-Phase 200/208/230V 50/60 Hz (8A / 14A)" },
    ],
    capabilities: [
      "Large-Format Matboards",
      "Museum Matboards (1.2 – 4 mm)",
      "Thick Boards up to 20 mm",
      "Conservation & Archival Boxes",
      "Corrugated Cardboard & Greyboard",
      "Laminil, Vinyl & PVC",
      "Honeycomb Polycarbonate",
    ],
    officialUrl: "https://valiani.com/machinery/maximus",
  },
]

const CUTTING_STYLES = [
  {
    title: "45° & 40° Bevel Cutting",
    caption: "Angled window edges exposing a clean inner core.",
    image: "/images/mount-styles/bevel-cut.webp",
    alt: "Close-up of a 45-degree bevel-cut deep navy mount board edge",
    span: "lg:col-span-4",
  },
  {
    title: "90° Straight Cutting",
    caption: "Clean vertical edges for trims and modern mounts.",
    image: "/images/pages/mountcuttingservice/d_1.webp",
    alt: "Close-up of a sharp 90-degree straight-cut white mount board corner",
    span: "lg:col-span-4",
  },
  {
    title: "Circle & Oval Cutting",
    caption: "Smooth rounded openings for classic and portrait work.",
    image: "/images/mount-styles/circle-oval-cut.webp",
    alt: "Circular and oval beveled window openings cut in a cream mount board",
    span: "lg:col-span-4",
  },
  {
    title: "Arch Cutting",
    caption: "Rounded-arch windows tailored to your artwork.",
    image: "/images/mount-styles/arch-cut.webp",
    alt: "Off-white mount board with a rounded arch beveled window",
    span: "lg:col-span-3",
  },
  {
    title: "Double & Layered Mounts",
    caption: "Two or more boards with a fine accent inner border.",
    image: "/images/mount-styles/double-mount.webp",
    alt: "Double-layered ivory and navy mount board with crisp beveled edges",
    span: "lg:col-span-3",
  },
  {
    title: "Collage Mounts",
    caption: "Multiple openings aligned cleanly in one board.",
    image: "/images/mount-styles/collage-mount.webp",
    alt: "Cream collage mount board with four symmetrical rectangular openings",
    span: "lg:col-span-3",
  },
  {
    title: "V-Groove Cutting",
    caption: "Fine recessed lines framing the central opening.",
    image: "/images/mount-styles/v-groove-cut.webp",
    alt: "Close-up of a recessed V-groove line around a beveled mount opening",
    span: "lg:col-span-3",
  },
]

const BOARD_TYPES = [
  {
    name: "Acid Free Mount Board",
    thicknesses: ["1.4 mm · 4-ply", "2 mm · 6-ply"],
    benefit: "Everyday acid-free framing across 13 studio colours.",
    image: "/images/mount-styles/board-acid-free.webp",
    alt: "Fanned stack of acid-free mount boards in 13 colours",
    swatches: [
      { name: "Off White", hex: "#ece7da" },
      { name: "Cream", hex: "#efe2c6" },
      { name: "Custard", hex: "#ead48f" },
      { name: "White", hex: "#f8f7f2" },
      { name: "Beige", hex: "#d8c6a6" },
      { name: "Mustard", hex: "#c79a33" },
      { name: "Yellow", hex: "#e6c234" },
      { name: "Red", hex: "#b0272b" },
      { name: "Maroon", hex: "#6a1f27" },
      { name: "Green", hex: "#2f5a3a" },
      { name: "Light Blue", hex: "#a7c2da" },
      { name: "Navy Blue", hex: "#1f2b4a" },
      { name: "Black", hex: "#1c1c1c" },
    ],
    colorSummary: "13 colours",
  },
  {
    name: "Standard Museum Board",
    thicknesses: ["3 mm · 8-ply"],
    benefit: "Museum-grade 8-ply depth for archival framing.",
    image: "/images/pages/mountcuttingservice/mount-cutting-portrait.jpg",
    alt: "Layered off-white 8-ply museum mount boards on oak wood",
    swatches: [
      { name: "White", hex: "#faf9f5" },
      { name: "Off White", hex: "#eeeadf" },
    ],
    colorSummary: "2 colours",
  },
  {
    name: "Rising Optimum Museum Board",
    thicknesses: ["1.4 mm · 4-ply", "3 mm · 8-ply"],
    benefit: "Top-tier cotton board, bright white solid core throughout.",
    image: "/images/mount-styles/board-rising-optimum.webp",
    alt: "Stacked bright museum-white cotton mount boards with beveled edges",
    swatches: [{ name: "Bright White", hex: "#fbfaf7" }],
    colorSummary: "Bright white",
  },
]

export function MountBoardCuttingServices() {
  return (
    <div className="overflow-x-clip bg-white text-black">
      {/* Full-Bleed Hero */}
      <section className="relative flex min-h-[460px] w-full items-center overflow-hidden bg-[#1f1712] text-white sm:min-h-[540px] lg:min-h-[620px] xl:min-h-[calc(100svh-var(--header-stack-height))] xl:max-h-[760px]">
        <Image
          src="/images/mount-styles/hero-mount-banner.webp"
          alt="Layered beveled archival mount boards with brushed brass, oak, and black frame corners"
          fill
          priority
          sizes="100vw"
          className="hero-settle object-cover object-[78%_center] lg:object-right"
        />

        {/* Subtle left-side scrim keeps text crisp without dimming the product on the right */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-true-black/80 via-true-black/45 to-true-black/10 lg:from-true-black/65 lg:via-true-black/25 lg:to-transparent"
        />

        <div
          data-no-text-reveal
          className="relative z-10 mx-auto w-full max-w-[1440px] px-4 py-16 sm:px-6 md:py-20 lg:px-10"
        >
          <div className="hero-rise max-w-[520px]">
            <h1 className="font-heading text-[36px] font-normal leading-[1.12] tracking-[-0.01em] text-white drop-shadow-[0_2px_12px_rgba(0,0,0,0.35)] sm:text-[48px] lg:text-[60px]">
              Mount Board Cutting Services
            </h1>
            <p className="mt-5 max-w-[430px] text-[15px] leading-[1.7] text-white/85 sm:text-[17px]">
              Custom archival mount boards cut to your exact dimensions in our New Delhi studio.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <a
                href={WA_HREF}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 items-center justify-center border border-brand-cta bg-brand-cta px-7 text-[12px] font-medium uppercase tracking-[0.14em] text-white transition-colors duration-300 hover:border-white hover:bg-white hover:text-black motion-reduce:transition-none"
              >
                Enquire on WhatsApp
              </a>
              <Link
                href="/pages/mountcuttingservice"
                className="inline-flex h-11 items-center justify-center border border-white/65 bg-true-black/20 px-7 text-[12px] font-medium uppercase tracking-[0.14em] text-white backdrop-blur-[2px] transition-colors duration-300 hover:border-white hover:bg-white hover:text-black motion-reduce:transition-none"
              >
                Size Calculator
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Cutting Machines (Alternating Layout) */}
      <section
        aria-label="Our Valiani mount cutting machinery"
        className="w-full py-16 md:py-24"
      >
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
          <div data-no-text-reveal className="mb-10 md:mb-14">
            <h2 className="font-heading text-[28px] font-normal leading-[1.2] text-black sm:text-[34px] lg:text-[40px]">
              Our Cutting Machines
            </h2>
          </div>

          <div className="space-y-16 md:space-y-24">
            {MACHINES.map((machine, idx) => {
              const reversed = idx % 2 === 1
              return (
                <article
                  key={machine.id}
                  data-reveal="up"
                  className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-14"
                >
                  {/* Machine Image */}
                  <div className={cn("group lg:col-span-7", reversed && "lg:order-2")}>
                    <div
                      data-reveal="zoom"
                      className="relative flex aspect-[16/10] w-full items-center justify-center overflow-hidden border border-brand-sand/80 bg-brand-cream p-6 transition-shadow duration-500 group-hover:shadow-[0_24px_48px_-30px_rgba(32,59,89,0.22)] sm:p-10 motion-reduce:transition-none"
                    >
                      <Image
                        src={machine.image}
                        alt={machine.imageAlt}
                        width={machine.imageWidth}
                        height={machine.imageHeight}
                        sizes="(max-width: 1023px) 100vw, 56vw"
                        loading={idx === 0 ? "eager" : "lazy"}
                        className="max-h-full w-auto max-w-full object-contain transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                      />
                    </div>
                  </div>

                  {/* Machine Details */}
                  <div className={cn("lg:col-span-5", reversed && "lg:order-1")}>
                    <p className="text-[12px] tracking-[0.06em] text-ink-600">{machine.series}</p>
                    <h3 className="font-heading mt-2 text-[28px] font-normal leading-[1.18] text-black sm:text-[34px]">
                      {machine.name}
                    </h3>
                    <p className="mt-3 text-[15px] leading-[1.65] text-ink-700">
                      {machine.summary}
                    </p>

                    {/* Clean Editorial Spec Ledger */}
                    <dl className="mt-7 grid grid-cols-2 gap-x-6 gap-y-5 border-t border-brand-sand pt-6">
                      {machine.keyMetrics.map((metric) => (
                        <div key={metric.label}>
                          <dt className="text-[11px] font-medium uppercase tracking-[0.12em] text-ink-600">
                            {metric.label}
                          </dt>
                          <dd className="mt-1 text-[15px] font-medium leading-snug text-black">
                            {metric.value}
                          </dd>
                        </div>
                      ))}
                    </dl>

                    {/* Key Capabilities */}
                    <ul className="mt-6 space-y-2 border-t border-brand-sand/70 pt-5 text-[14px] leading-[1.55] text-ink-700">
                      {machine.highlights.map((item) => (
                        <li key={item} className="flex items-start gap-2.5">
                          <span className="mt-0.5 text-ink-400" aria-hidden="true">
                            –
                          </span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>

                    {/* Expandable Full Specs */}
                    <MachineSpecAccordion
                      specs={machine.specs}
                      capabilities={machine.capabilities}
                      officialUrl={machine.officialUrl}
                      machineName={machine.name}
                    />
                  </div>
                </article>
              )
            })}
          </div>

          {/* Studio Capability Summary */}
          <div
            data-reveal="up"
            className="mt-16 grid grid-cols-2 gap-x-6 gap-y-6 border-y border-brand-sand py-8 sm:grid-cols-4 md:mt-24"
          >
            <div>
              <p className="font-heading text-[24px] font-normal text-black sm:text-[28px]">
                1620 × 1210 mm
              </p>
              <p className="mt-1 text-[12px] text-ink-600">Maximum cut size</p>
            </div>
            <div>
              <p className="font-heading text-[24px] font-normal text-black sm:text-[28px]">
                40° · 45° · 90°
              </p>
              <p className="mt-1 text-[12px] text-ink-600">Bevel and straight cuts</p>
            </div>
            <div>
              <p className="font-heading text-[24px] font-normal text-black sm:text-[28px]">
                Up to 20 mm
              </p>
              <p className="mt-1 text-[12px] text-ink-600">Maximum board depth</p>
            </div>
            <div>
              <p className="font-heading text-[24px] font-normal text-black sm:text-[28px]">
                SVG · PLT · DXF
              </p>
              <p className="mt-1 text-[12px] text-ink-600">Custom outline files</p>
            </div>
          </div>
        </div>
      </section>

      {/* Mount Cutting Styles */}
      <section
        aria-label="Mount board cutting styles"
        className="w-full bg-brand-cream py-16 md:py-24"
      >
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
          <div data-no-text-reveal className="mb-8 md:mb-10">
            <h2 className="font-heading text-[28px] font-normal leading-[1.2] text-black sm:text-[34px] lg:text-[40px]">
              Mount Cutting Styles
            </h2>
          </div>

          <div className="reveal-stagger grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-12">
            {CUTTING_STYLES.map((style) => (
              <figure
                key={style.title}
                data-reveal="up"
                className={cn(
                  "group flex flex-col overflow-hidden border border-brand-sand bg-white transition-[transform,box-shadow] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1 hover:shadow-[0_18px_40px_-24px_rgba(32,59,89,0.22)] motion-reduce:transition-none motion-reduce:hover:translate-y-0",
                  style.span,
                )}
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#f2f1eb]">
                  <Image
                    src={style.image}
                    alt={style.alt}
                    fill
                    loading="lazy"
                    sizes={
                      style.span === "lg:col-span-4"
                        ? "(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 33vw"
                        : "(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 25vw"
                    }
                    className="object-cover object-center transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.06] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                  />
                </div>
                <figcaption className="flex flex-1 flex-col p-5">
                  <h3 className="font-heading text-[19px] font-normal leading-snug text-black sm:text-[21px]">
                    {style.title}
                  </h3>
                  <p className="mt-1.5 text-[13px] leading-[1.55] text-ink-600 sm:text-[14px]">
                    {style.caption}
                  </p>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* Board Types */}
      <section aria-label="Mount board types" className="w-full py-16 md:py-24">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
          <div data-no-text-reveal className="mb-8 md:mb-10">
            <h2 className="font-heading text-[28px] font-normal leading-[1.2] text-black sm:text-[34px] lg:text-[40px]">
              Board Types
            </h2>
          </div>

          <div className="reveal-stagger grid grid-cols-1 gap-8 md:grid-cols-3">
            {BOARD_TYPES.map((board) => (
              <article
                key={board.name}
                data-reveal="up"
                className="group flex flex-col overflow-hidden border border-brand-sand bg-white transition-[transform,box-shadow] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1 hover:shadow-[0_18px_40px_-24px_rgba(32,59,89,0.22)] motion-reduce:transition-none motion-reduce:hover:translate-y-0"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-brand-cream">
                  <Image
                    src={board.image}
                    alt={board.alt}
                    fill
                    loading="lazy"
                    sizes="(max-width: 767px) 100vw, 33vw"
                    className="object-cover object-center transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.05] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                  />
                </div>

                <div className="flex flex-1 flex-col p-6">
                  <h3 className="font-heading text-[22px] font-normal leading-tight text-black sm:text-[24px]">
                    {board.name}
                  </h3>
                  <p className="mt-2.5 text-[14px] leading-[1.6] text-ink-600">{board.benefit}</p>

                  <div className="mb-6 mt-5 flex flex-wrap gap-2">
                    {board.thicknesses.map((t) => (
                      <span
                        key={t}
                        className="border border-brand-sand bg-brand-cream px-2.5 py-1 text-[12px] font-medium text-black"
                      >
                        {t}
                      </span>
                    ))}
                  </div>

                  <div className="mt-auto border-t border-brand-sand/80 pt-4">
                    <div className="flex items-center justify-between gap-2">
                      <div
                        className="flex flex-wrap items-center gap-1.5"
                        aria-label={`${board.name} colours`}
                      >
                        {board.swatches.map((swatch) => (
                          <span
                            key={swatch.name}
                            title={swatch.name}
                            className="size-4 rounded-full border border-black/15"
                            style={{ backgroundColor: swatch.hex }}
                          />
                        ))}
                      </div>
                      <span className="shrink-0 text-[12px] text-ink-600">
                        {board.colorSummary}
                      </span>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Closing Enquiry CTA */}
      <section aria-label="Enquire about mount board cutting" className="w-full bg-black text-white">
        <div
          data-no-text-reveal
          data-reveal="up"
          className="mx-auto flex max-w-[1440px] flex-col items-center px-4 py-16 text-center sm:px-6 md:py-24 lg:px-10"
        >
          <h2 className="font-heading text-[30px] font-normal leading-[1.18] text-white sm:text-[40px] lg:text-[46px]">
            Precision Mount Board Cutting
          </h2>
          <p className="mt-4 max-w-[520px] text-[15px] leading-[1.7] text-white/75 sm:text-[16px]">
            Get custom mount boards cut to your exact requirements with professional precision.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
            <a
              href={WA_HREF}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-12 items-center justify-center border border-brand-cta bg-brand-cta px-8 text-[12px] font-medium uppercase tracking-[0.14em] text-white transition-colors duration-300 hover:border-white hover:bg-white hover:text-black motion-reduce:transition-none"
            >
              Enquire on WhatsApp
            </a>
            <a
              href={TEL_HREF}
              className="inline-flex h-12 items-center justify-center border border-white/40 bg-transparent px-8 text-[12px] font-medium uppercase tracking-[0.14em] text-white transition-colors duration-300 hover:border-white hover:bg-white hover:text-black motion-reduce:transition-none"
            >
              Call Our Team
            </a>
          </div>

          <p className="mt-6 text-[13px] text-white/60">
            {DISPLAY_PHONE} ·{" "}
            <Link
              href="/pages/mountcuttingservice"
              className="link-swap text-white/85 hover:text-white"
              data-underlined
            >
              Mount size calculator
            </Link>
          </p>
        </div>
      </section>
    </div>
  )
}
