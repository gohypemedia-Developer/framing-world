import Image from "next/image"
import Link from "next/link"

import { STUDIO_SERVICES, type StudioService } from "@/lib/services"

/**
 * Image cards for the studio's services. The home page shows the featured
 * ones with a link to /services; the /services page shows them all.
 */
export function StudioServices({
  services = STUDIO_SERVICES.filter((service) => service.featured),
  full = false,
}: {
  services?: StudioService[]
  full?: boolean
}) {
  return (
    <section className="bg-white px-5 py-16 text-black sm:px-10 lg:py-24" aria-labelledby="studio-services-heading">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="text-sm uppercase tracking-widest text-brand-cta">Made for your artwork</p>
            {full ? (
              <h1 id="studio-services-heading" className="type-title mt-4">Our services</h1>
            ) : (
              <h2 id="studio-services-heading" className="type-title mt-4">Studio services</h2>
            )}
            {full ? (
              <p className="mt-5 max-w-2xl text-base leading-relaxed text-black/70">
                Printing, mounting and made-to-measure framing, all handled in our Delhi studio.
              </p>
            ) : null}
          </div>
          {!full ? (
            <Link href="/services" className="border-b border-black pb-1 text-base">
              View all services
            </Link>
          ) : null}
        </div>
        <ul className="mt-10 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((service, index) => (
            <li key={service.href}>
              <Link href={service.href} className="group block">
                <div className="relative aspect-[4/3] overflow-hidden bg-[#f4f2ed]">
                  <Image
                    src={service.image}
                    alt=""
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover transition-transform duration-700 group-hover:scale-[1.03] motion-reduce:transition-none"
                    priority={full && index < 3}
                  />
                </div>
                <h3 className="mt-5 text-xl group-hover:underline">{service.title}</h3>
                <p className="mt-2 text-base leading-relaxed text-black/65">{service.text}</p>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
