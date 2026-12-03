import Image from "next/image"
import Link from "next/link"

import { STUDIO_SERVICES, type StudioService } from "@/lib/services"

/**
 * Image cards for the studio's services. The home page shows the featured
 * ones with a link to /services; the /services page shows them all.
 * Styled to match the home page product grid: edge-to-edge gutters, tight
 * gaps, uppercase captions and the same reveal / hover-zoom motion.
 */
export function StudioServices({
  services = STUDIO_SERVICES.filter((service) => service.featured),
  full = false,
}: {
  services?: StudioService[]
  full?: boolean
}) {
  const HeadingTag = full ? "h1" : "h2"

  return (
    <section
      className="w-full bg-white px-3 py-10 text-black sm:px-6 md:py-16 lg:px-8"
      aria-labelledby="studio-services-heading"
    >
      <div data-reveal="up" className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.2em] text-[#7d7d7d] md:text-[12px]">
            Made for your artwork
          </p>
          <HeadingTag id="studio-services-heading" className="type-title mt-2">
            {full ? "Our Services" : "Studio Services"}
          </HeadingTag>
          {full ? (
            <p className="mt-3 max-w-xl text-[14px] leading-relaxed text-[#7d7d7d] md:text-[15px]">
              Printing, mounting and made-to-measure framing, all handled in our Delhi studio.
            </p>
          ) : null}
        </div>
        {!full ? (
          <Link
            href="/services"
            className="hidden border-b border-black pb-1 text-[13px] uppercase transition-opacity hover:opacity-60 md:inline-block"
          >
            View all services
          </Link>
        ) : null}
      </div>

      <ul className="reveal-stagger mt-6 grid grid-cols-2 gap-x-2 gap-y-8 sm:mt-8 sm:gap-x-4 sm:gap-y-10 lg:grid-cols-3">
        {services.map((service, index) => (
          <li key={service.href} data-reveal="up">
            <Link href={service.href} className="group block">
              <div className="relative aspect-[4/3] overflow-hidden bg-[#f7f7f7]">
                {/* object-contain so the whole photo is always visible, never cropped */}
                <Image
                  src={service.image}
                  alt={service.title}
                  fill
                  sizes="(max-width: 1024px) 50vw, 33vw"
                  className="object-contain object-center transition-transform duration-700 group-hover:scale-[1.02] motion-reduce:transition-none"
                  priority={full && index < 3}
                />
              </div>

              <div className="mt-3 flex flex-col gap-1.5 pr-2 md:mt-4 md:gap-2">
                <h3 className="text-[12px] uppercase leading-tight tracking-normal text-black group-hover:underline md:text-[15px]">
                  {service.title}
                </h3>
                <p className="line-clamp-2 text-[12px] leading-snug text-[#7d7d7d] md:text-[14px] md:leading-relaxed">
                  {service.text}
                </p>
              </div>
            </Link>
          </li>
        ))}
      </ul>

      {!full ? (
        <div className="mt-10 flex justify-center">
          <Link
            href="/services"
            className="btn-sweep inline-flex h-11 items-center justify-center border border-black px-7 text-[14px] font-normal uppercase md:text-button"
          >
            View All Services
          </Link>
        </div>
      ) : null}
    </section>
  )
}
