"use client"

import { useEffect, useRef } from "react"
import Image from "next/image"
import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { ChevronRight } from "lucide-react"

gsap.registerPlugin(ScrollTrigger)

const FEATURES = [
  {
    title: "Unmatched Clarity and Colour Depth",
    description:
      "The crystal-clear acrylic we use at Framing World enhances the sharpness, brightness, and intricate details of your images. Colours pop with a depth and vibrancy that give your artwork a stunning, gallery-worthy look.",
    image: "/images/pages/diasec-mounting/what-is-diasec.jpg",
  },
  {
    title: "Long-Lasting UV Protection",
    description:
      "With Diasec Mounting at Framing World, your artwork is shielded from harmful sunlight. Our protective layers work tirelessly to prevent yellowing, fading, and discolouration, keeping your pieces looking fresh and vibrant for years to come.",
    image: "/images/pages/diasec-mounting/diasec-hero.jpg",
  },
  {
    title: "A Modern, Frameless Look",
    description:
      "Diasec offers a sleek, floating-glass effect that embodies minimalism and elegance. It's a favourite among photographers, interior designers, and art collectors who are after a contemporary vibe.",
    image: "/images/pages/diasec-mounting/diasec-hero-new.jpg",
  },
  {
    title: "Dustproof, Waterproof & Highly Durable",
    description:
      "Thanks to our sealed bonding process, your mounted artwork is resistant to dust, humidity, and scratches. This durability means your prints will remain in pristine condition, even in bustling environments.",
    image: "/images/pages/face-mounting/diasec-portrait.jpg",
  },
  {
    title: "Custom Sizes & Professional Finishing",
    description:
      "At Framing World, we believe in complete customisation. You can choose the ideal size, thickness, and backing options for your Diasec-mounted art. Each piece is meticulously finished to meet the high standards of professional galleries.",
    image: "/images/services/diasec-mounting-3x4.jpg",
  },
]

const APPLICATIONS = [
  {
    title: "Fine Art Photography",
    src: "/images/pages/face-mounting/diasec-portrait.jpg",
  },
  {
    title: "Exhibition Displays",
    src: "/images/services/diasec-mounting-3x4.jpg",
  },
  {
    title: "Corporate Office Décor",
    src: "/images/pages/diasec-mounting/use-corporate.jpg",
  },
  {
    title: "Home Interiors and Premium Wall Art",
    src: "/images/pages/diasec-mounting/use-home.jpg",
  },
  {
    title: "Portfolio Pieces for Photographers",
    src: "/images/pages/diasec-mounting/what-is-diasec.jpg",
  },
  {
    title: "Modern Architectural Spaces",
    src: "/images/pages/printing-services/goldframe-hero.avif",
  },
]

export function DiasecMountingView() {
  const rootRef = useRef<HTMLDivElement>(null)
  const cardsRowRef = useRef<HTMLDivElement>(null)
  const gicleeCardsRowRef = useRef<HTMLDivElement>(null)

  const scrollCardsNext = () => {
    if (!cardsRowRef.current) return
    cardsRowRef.current.scrollBy({ left: 380, behavior: "smooth" })
  }

  const scrollGicleeCardsNext = () => {
    if (!gicleeCardsRowRef.current) return
    gicleeCardsRowRef.current.scrollBy({ left: 380, behavior: "smooth" })
  }

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Text fade-up animations
      gsap.utils.toArray<HTMLElement>("[data-diasec-fade]").forEach((el) => {
        gsap.from(el, {
          y: 28,
          opacity: 0,
          duration: 0.85,
          ease: "power3.out",
          scrollTrigger: {
            trigger: el,
            start: "top 86%",
            once: true,
          },
        })
      })

      // Image clip-path reveal
      gsap.utils.toArray<HTMLElement>("[data-diasec-clip]").forEach((el) => {
        gsap.fromTo(
          el,
          { clipPath: "inset(12% 0% 12% 0%)", opacity: 0.4 },
          {
            clipPath: "inset(0% 0% 0% 0%)",
            opacity: 1,
            duration: 1.1,
            ease: "power3.out",
            scrollTrigger: {
              trigger: el,
              start: "top 85%",
              once: true,
            },
          },
        )
      })

      // Subtle parallax on split image
      gsap.utils.toArray<HTMLElement>("[data-diasec-parallax]").forEach((el) => {
        gsap.fromTo(
          el,
          { yPercent: -4 },
          {
            yPercent: 4,
            ease: "none",
            scrollTrigger: {
              trigger: el,
              start: "top bottom",
              end: "bottom top",
              scrub: true,
            },
          },
        )
      })

      // Staggered feature cards (keep visible by default so they never get stuck hidden)
      gsap.from("[data-diasec-card]", {
        y: 16,
        duration: 0.6,
        stagger: 0.08,
        ease: "power2.out",
        scrollTrigger: {
          trigger: "[data-diasec-cards-grid]",
          start: "top 90%",
          once: true,
        },
      })
    }, rootRef)

    return () => ctx.revert()
  }, [])

  return (
    <div ref={rootRef} className="relative z-10 bg-[#faf8f5] text-[#22201e]">
      {/* SECTION 1: WHAT IS DIASEC MOUNTING? */}
      <section className="w-full">
        <div className="grid items-stretch lg:min-h-[100svh] lg:grid-cols-12">
          <div data-diasec-fade className="flex flex-col justify-center px-4 py-16 sm:px-8 sm:py-20 lg:col-span-6 lg:px-12 lg:py-28 xl:pl-20">
            <h2 className="font-heading text-[30px] leading-[1.15] tracking-tight text-[#1c1a18] sm:text-[38px] lg:text-[44px]">
              What Is Diasec Mounting?
            </h2>
            <p className="mt-6 text-[15px] leading-[1.8] text-[#4a4640] sm:text-[16px]">
              Diasec Mounting is a top-tier face-mounting process in which a photographic print is directly bonded to
              clear acrylic using a specialised silicone gel. This innovative method not only boosts colour vibrancy
              and contrast but also shields your artwork from UV damage, moisture, and physical wear and tear. Unlike
              traditional framing, Diasec provides a clean, contemporary aesthetic that perfectly complements modern
              interiors, galleries, offices, and personal art collections.
            </p>

            <div className="mt-8 grid grid-cols-3 gap-4 border-t border-[#e5dfd5] pt-6">
              <div>
                <p className="font-heading text-[15px] text-[#1c1a18] sm:text-[17px]">Optical Clarity</p>
                <p className="mt-1 text-[12px] text-[#756e65]">Crystal-clear acrylic</p>
              </div>
              <div>
                <p className="font-heading text-[15px] text-[#1c1a18] sm:text-[17px]">Silicone Bonding</p>
                <p className="mt-1 text-[12px] text-[#756e65]">Direct archival seal</p>
              </div>
              <div>
                <p className="font-heading text-[15px] text-[#1c1a18] sm:text-[17px]">Frameless Finish</p>
                <p className="mt-1 text-[12px] text-[#756e65]">Floating gallery look</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div
              data-diasec-clip
              className="relative aspect-[4/3] w-full overflow-hidden bg-[#ece7df] lg:aspect-auto lg:h-full lg:min-h-[580px]"
            >
              <Image
                src="/images/pages/diasec-mounting/what-is-diasec.jpg"
                alt="Diasec acrylic face-mounted fine art photograph with polished edges"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: WHY CHOOSE DIASEC MOUNTING AT FRAMING WORLD? */}
      <section className="border-t border-[#e7e1d8] bg-white py-16 sm:py-20 lg:py-28">
        <div className="w-full px-4 sm:px-8 lg:px-12">
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <div data-diasec-fade className="max-w-[740px]">
              <h2 className="font-heading text-[28px] leading-[1.18] text-[#1c1a18] sm:text-[36px] lg:text-[42px]">
                Why Choose Diasec Mounting at Framing World?
              </h2>
            </div>

            <button
              type="button"
              onClick={scrollCardsNext}
              aria-label="Slide next feature card"
              className="inline-flex size-11 shrink-0 items-center justify-center rounded-full border border-[#dcd4c8] bg-[#faf8f5] text-[#1c1a18] transition-colors duration-200 hover:border-[#8c6d46] hover:bg-[#8c6d46] hover:text-white"
            >
              <ChevronRight className="size-5" strokeWidth={1.6} />
            </button>
          </div>

          <div
            ref={cardsRowRef}
            data-diasec-cards-grid
            className="mt-10 flex gap-6 overflow-x-auto pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {FEATURES.map((feature) => (
              <article
                key={feature.title}
                data-diasec-card
                className="group relative flex w-[300px] shrink-0 flex-col justify-between overflow-hidden rounded-2xl border border-[#e7e1d8] bg-[#faf8f5] p-7 transition-all duration-300 hover:border-[#8c6d46]/60 hover:shadow-md sm:w-[340px] sm:p-8 lg:w-[calc((100%-4.5rem)/4)]"
              >
                <Image
                  src={feature.image}
                  alt={feature.title}
                  fill
                  sizes="(max-width: 1024px) 340px, 25vw"
                  className="object-cover opacity-[0.14] transition-opacity duration-300 group-hover:opacity-[0.22]"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#faf8f5]/85 via-[#faf8f5]/80 to-[#faf8f5]/90"
                />
                <div className="relative z-10">
                  <h3 className="font-heading text-[20px] leading-snug text-[#1c1a18]">
                    {feature.title}
                  </h3>
                  <p className="mt-3 text-[14.5px] leading-[1.75] text-[#4a4640]">
                    {feature.description}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 3: WHERE CAN YOU USE DIASEC MOUNTING? */}
      <section className="overflow-hidden border-t border-[#e7e1d8] bg-[#faf8f5] py-16 sm:py-20 lg:py-28">
        <div className="w-full px-4 sm:px-8 lg:px-12">
          <div data-diasec-fade className="max-w-[740px]">
            <h2 className="font-heading text-[28px] leading-[1.18] text-[#1c1a18] sm:text-[36px] lg:text-[42px]">
              Where Can You Use Diasec Mounting?
            </h2>
          </div>
        </div>

        <div className="group/marquee mt-10 w-full overflow-hidden">
          <div
            className="flex w-max gap-4 hover:[animation-duration:90s]"
            style={{
              animation: "diasec-marquee 38s linear infinite",
            }}
          >
            {[...APPLICATIONS, ...APPLICATIONS].map((item, idx) => (
              <div
                key={`${item.title}-${idx}`}
                className="group relative h-[360px] w-[280px] shrink-0 overflow-hidden bg-[#e8e2d9] sm:h-[420px] sm:w-[340px] lg:h-[460px] lg:w-[380px]"
              >
                <Image
                  src={item.src}
                  alt={item.title}
                  fill
                  sizes="(max-width: 640px) 280px, (max-width: 1024px) 340px, 380px"
                  className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                />
                <div className="absolute inset-x-0 bottom-0 translate-y-2 p-5 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100 sm:p-6">
                  <h3 className="font-heading text-[18px] leading-snug text-white drop-shadow-[0_1px_6px_rgba(0,0,0,0.5)] sm:text-[20px]">
                    {item.title}
                  </h3>
                </div>
              </div>
            ))}
          </div>
        </div>

        <style jsx>{`
          @keyframes diasec-marquee {
            0% {
              transform: translateX(0);
            }
            100% {
              transform: translateX(-50%);
            }
          }
        `}</style>
      </section>

      {/* SECTION 4: WHAT IS GICLEE PRINTING? */}
      <section className="w-full border-t border-[#e7e1d8] bg-white">
        <div className="grid items-stretch lg:min-h-[100svh] lg:grid-cols-12">
          <div className="lg:order-1 lg:col-span-6">
            <div
              data-diasec-clip
              className="relative aspect-[4/3] w-full overflow-hidden bg-[#ece7df] lg:aspect-auto lg:h-full lg:min-h-[580px]"
            >
              <Image
                src="/images/pages/diasec-mounting/what-is-giclee.jpg"
                alt="High-resolution Giclee fine-art inkjet printing in progress"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
          </div>

          <div
            data-diasec-fade
            className="flex flex-col justify-center px-4 py-16 sm:px-8 sm:py-20 lg:order-2 lg:col-span-6 lg:px-12 lg:py-28 xl:pr-20"
          >
            <h2 className="font-heading text-[30px] leading-[1.15] tracking-tight text-[#1c1a18] sm:text-[38px] lg:text-[44px]">
              What Is Giclee Printing?
            </h2>
            <p className="mt-6 text-[15px] leading-[1.8] text-[#4a4640] sm:text-[16px]">
              Giclee (pronounced &ldquo;zee-clay&rdquo;) is a fine-art digital printing technique that uses
              high-resolution inkjet technology to produce detailed prints. Unlike standard printing methods, Giclee uses
              pigment-based inks, professional-grade art papers, and wide-gamut printers that can produce rich colours
              and smooth tonal transitions. The result is a print that closely resembles the original artwork.
            </p>

            <div className="mt-8 grid grid-cols-3 gap-4 border-t border-[#e5dfd5] pt-6">
              <div>
                <p className="font-heading text-[15px] text-[#1c1a18] sm:text-[17px]">Pigment-Based Inks</p>
                <p className="mt-1 text-[12px] text-[#756e65]">Archival colour depth</p>
              </div>
              <div>
                <p className="font-heading text-[15px] text-[#1c1a18] sm:text-[17px]">Archival Art Papers</p>
                <p className="mt-1 text-[12px] text-[#756e65]">Museum-grade media</p>
              </div>
              <div>
                <p className="font-heading text-[15px] text-[#1c1a18] sm:text-[17px]">Wide-Gamut Precision</p>
                <p className="mt-1 text-[12px] text-[#756e65]">Smooth tonal detail</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 5: WHY CHOOSE GICLEE PRINTING AT FRAMING WORLD? */}
      <section className="border-t border-[#e7e1d8] bg-white py-16 sm:py-20 lg:py-28">
        <div className="w-full px-4 sm:px-8 lg:px-12">
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <div data-diasec-fade className="max-w-[740px]">
              <h2 className="font-heading text-[28px] leading-[1.18] text-[#1c1a18] sm:text-[36px] lg:text-[42px]">
                Why Choose Giclee Printing at Framing World?
              </h2>
            </div>

            <button
              type="button"
              onClick={scrollGicleeCardsNext}
              aria-label="Slide next Giclee feature card"
              className="inline-flex size-11 shrink-0 items-center justify-center rounded-full border border-[#dcd4c8] bg-[#faf8f5] text-[#1c1a18] transition-colors duration-200 hover:border-[#8c6d46] hover:bg-[#8c6d46] hover:text-white"
            >
              <ChevronRight className="size-5" strokeWidth={1.6} />
            </button>
          </div>

          <div
            ref={gicleeCardsRowRef}
            className="mt-10 flex gap-6 overflow-x-auto pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {[
              {
                title: "Exceptional Colour Accuracy & Detail",
                description:
                  "Thanks to their wide-format printers and rich, archival inks, Framing World guarantees that every hue and tone is reproduced accurately. Whether you're showcasing a delicate watercolour or a striking digital photo, the details are sharp, vibrant, and true-to-life.",
                image: "/images/pages/diasec-mounting/what-is-giclee.jpg",
              },
              {
                title: "Long-Lasting Archival Quality",
                description:
                  "The Giclee prints from Framing World are crafted on acid-free paper using museum-quality materials. These prints resist fading, ageing, and discolouration, making them ideal for long-term display in galleries, homes, or exhibitions.",
                image: "/images/pages/diasec-mounting/what-is-diasec.jpg",
              },
              {
                title: "A Variety of Premium Papers & Media",
                description:
                  "Framing World provides a selection of textured papers, matte finishes, canvas options, and speciality media. Each choice enhances the overall look and feel of your artwork, allowing you to select the perfect style for your print.",
                image: "/images/pages/diasec-mounting/diasec-hero.jpg",
              },
              {
                title: "Custom Finishing & Sizes",
                description:
                  "Whether you need border options, edge-to-edge printing, or specific dimensions, Giclee Printing at Framing World offers you complete flexibility. Every print undergoes rigorous quality checks to ensure a flawless finish.",
                image: "/images/pages/face-mounting/diasec-portrait.jpg",
              },
              {
                title: "Perfect for Artists, Photographers & Collectors",
                description:
                  "From portfolio prints to limited-edition art reproductions, Giclee printing is a favourite among creative professionals. Framing World makes sure that each print preserves the artistic integrity of the original.",
                image: "/images/services/diasec-mounting-3x4.jpg",
              },
            ].map((feature) => (
              <article
                key={feature.title}
                className="group relative flex w-[300px] shrink-0 flex-col justify-between overflow-hidden rounded-2xl border border-[#e7e1d8] bg-[#faf8f5] p-7 transition-all duration-300 hover:border-[#8c6d46]/60 hover:shadow-md sm:w-[340px] sm:p-8 lg:w-[calc((100%-4.5rem)/4)]"
              >
                <Image
                  src={feature.image}
                  alt={feature.title}
                  fill
                  sizes="(max-width: 1024px) 340px, 25vw"
                  className="object-cover opacity-[0.14] transition-opacity duration-300 group-hover:opacity-[0.22]"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#faf8f5]/85 via-[#faf8f5]/80 to-[#faf8f5]/90"
                />
                <div className="relative z-10">
                  <h3 className="font-heading text-[20px] leading-snug text-[#1c1a18]">
                    {feature.title}
                  </h3>
                  <p className="mt-3 text-[14.5px] leading-[1.75] text-[#4a4640]">
                    {feature.description}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 6: WHERE CAN GICLEE PRINTS BE USED? */}
      <section className="overflow-hidden border-t border-[#e7e1d8] bg-[#faf8f5] py-16 sm:py-20 lg:py-28">
        <div className="w-full px-4 sm:px-8 lg:px-12">
          <div data-diasec-fade className="max-w-[740px]">
            <h2 className="font-heading text-[28px] leading-[1.18] text-[#1c1a18] sm:text-[36px] lg:text-[42px]">
              Where Can Giclee Prints Be Used?
            </h2>
          </div>
        </div>

        <div className="group/marquee mt-10 w-full overflow-hidden">
          <div
            className="flex w-max gap-4 hover:[animation-duration:90s]"
            style={{
              animation: "diasec-marquee 38s linear infinite",
            }}
          >
            {[
              {
                title: "Gallery and exhibition displays",
                src: "/images/pages/diasec-mounting/giclee-use-1.avif",
              },
              {
                title: "Home décor and interior styling",
                src: "/images/pages/printing-services/gold-printing-hero.jpg",
              },
              {
                title: "Artist print collections and limited editions",
                src: "/images/pages/printing-services/gold-printing-slide-02.jpg",
              },
              {
                title: "Professional photography portfolios",
                src: "/images/pages/diasec-mounting/giclee-use-portfolios.jpg",
              },
              {
                title: "Corporate art installations",
                src: "/images/pages/diasec-mounting/giclee-use-corporate.jpg",
              },
            ]
              .concat([
                {
                  title: "Gallery and exhibition displays",
                  src: "/images/pages/diasec-mounting/giclee-use-1.avif",
                },
                {
                  title: "Home décor and interior styling",
                  src: "/images/pages/printing-services/gold-printing-hero.jpg",
                },
                {
                  title: "Artist print collections and limited editions",
                  src: "/images/pages/printing-services/gold-printing-slide-02.jpg",
                },
                {
                  title: "Professional photography portfolios",
                  src: "/images/pages/diasec-mounting/giclee-use-portfolios.jpg",
                },
                {
                  title: "Corporate art installations",
                  src: "/images/pages/diasec-mounting/giclee-use-corporate.jpg",
                },
              ])
              .map((item, idx) => (
                <div
                  key={`${item.title}-${idx}`}
                  className="group relative h-[360px] w-[280px] shrink-0 overflow-hidden bg-[#e8e2d9] sm:h-[420px] sm:w-[340px] lg:h-[460px] lg:w-[380px]"
                >
                  <Image
                    src={item.src}
                    alt={item.title}
                    fill
                    sizes="(max-width: 640px) 280px, (max-width: 1024px) 340px, 380px"
                    className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                  />
                  <div className="absolute inset-x-0 bottom-0 translate-y-2 p-5 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100 sm:p-6">
                    <h3 className="font-heading text-[18px] leading-snug text-white drop-shadow-[0_1px_6px_rgba(0,0,0,0.5)] sm:text-[20px]">
                      {item.title}
                    </h3>
                  </div>
                </div>
              ))}
          </div>
        </div>
      </section>
    </div>
  )
}
