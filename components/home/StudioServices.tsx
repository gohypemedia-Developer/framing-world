import Image from "next/image"
import Link from "next/link"
import { ArrowUpRight } from "lucide-react"

import { STUDIO_SERVICES, type StudioService } from "@/lib/services"
import { cn } from "@/lib/utils"

/**
 * Image cards for the studio's services. The home page shows the featured
 * ones with a link to /services; the /services page shows them all.
 * Styled to match the home page product grid: edge-to-edge gutters, tight
 * gaps, uppercase captions and the same reveal / hover-zoom motion.
 */
export function StudioServices({
  services = STUDIO_SERVICES.filter((service) => service.featured),
  full = false,
  variant = "default",
}: {
  services?: StudioService[]
  full?: boolean
  variant?: "default" | "editorial"
}) {
  const HeadingTag = full ? "h1" : "h2"
  const isEditorial = variant === "editorial"

  return (
    <section
      className="relative z-10 w-full bg-white px-3 py-10 text-black sm:px-6 md:py-16 lg:px-8 min-[2400px]:px-16 min-[2400px]:py-24"
      aria-labelledby="studio-services-heading"
    >
      <div
        data-reveal={isEditorial ? undefined : "up"}
        className="flex flex-wrap items-end justify-between gap-4"
      >
        <div>
          {!isEditorial ? (
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#7d7d7d] md:text-[12px]">
              Made for your artwork
            </p>
          ) : null}
          <HeadingTag
            id="studio-services-heading"
            className={cn("type-title text-black min-[2400px]:text-[44px]", !isEditorial && "mt-2")}
          >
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

      <ul
        className={cn(
          "reveal-stagger mt-6 grid grid-cols-2 sm:mt-8",
          isEditorial
            ? "gap-x-1 gap-y-6 sm:gap-x-1.5 sm:gap-y-8 lg:grid-cols-4"
            : "gap-x-2 gap-y-8 sm:gap-x-4 sm:gap-y-10 lg:grid-cols-3",
        )}
      >
        {services.map((service, index) => (
          <li key={service.href} data-reveal="up">
            <Link href={service.href} className="group block bg-white pb-2 sm:pb-2.5">
              <div
                className={cn(
                  "relative w-full overflow-hidden",
                  isEditorial
                    ? "aspect-[3/4] bg-[#f8f8f6]"
                    : "aspect-[4/3] bg-[#f7f7f7]",
                )}
              >
                <Image
                  src={service.image}
                  alt={service.title}
                  fill
                  quality={95}
                  sizes={
                    isEditorial
                      ? "(max-width: 640px) 50vw, (max-width: 1024px) 50vw, 25vw"
                      : "(max-width: 1024px) 50vw, 33vw"
                  }
                  className={cn(
                    "object-center transition-transform duration-700 motion-reduce:transition-none",
                    isEditorial
                      ? "object-cover md:group-hover:scale-[1.03]"
                      : "object-contain group-hover:scale-[1.02]",
                  )}
                  priority={full && index < 3}
                />
              </div>

              {isEditorial ? (
                <div className="mt-2.5 flex flex-col gap-1.5 md:mt-3">
                  <div className="flex items-center justify-between gap-1.5 md:gap-2">
                    <h3 className="truncate py-px text-[12px] font-normal uppercase leading-none tracking-normal text-black group-hover:underline md:text-[14px] min-[2400px]:text-[18px]">
                      {service.title}
                    </h3>
                    <ArrowUpRight
                      className="size-[15px] shrink-0 text-black transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 md:size-[17px] min-[2400px]:size-5"
                      strokeWidth={1.6}
                    />
                  </div>
                  <p className="truncate text-[11px] font-normal uppercase leading-none tracking-normal text-[#7d7d7d] md:text-[13px] min-[2400px]:text-[15px]">
                    FRAMING WORLD
                  </p>
                  <p className="line-clamp-2 text-[12px] font-normal leading-snug text-black/80 md:text-[13px] min-[2400px]:text-[16px]">
                    {service.text}
                  </p>
                </div>
              ) : (
                <div className="mt-3 flex flex-col gap-1.5 pr-2 md:mt-4 md:gap-2">
                  <h3 className="text-[12px] uppercase leading-tight tracking-normal text-black group-hover:underline md:text-[15px]">
                    {service.title}
                  </h3>
                  <p className="line-clamp-2 text-[12px] leading-snug text-[#7d7d7d] md:text-[14px] md:leading-relaxed">
                    {service.text}
                  </p>
                </div>
              )}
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
