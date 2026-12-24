import Image from "next/image"
import Link from "next/link"
import { ArrowRight } from "lucide-react"

export function BuildYourFrameSection() {
  return (
    <section
      aria-labelledby="build-your-frame-heading"
      className="bg-white px-3 py-10 text-black sm:px-6 md:py-16 lg:px-8"
    >
      <div className="grid overflow-hidden bg-[#f4f2ed] md:grid-cols-2">
        <div className="relative aspect-[4/3] md:aspect-auto md:min-h-[420px]">
          <Image
            src="/images/pages/mountcuttingservice/custom-mount-board-rail.jpg"
            alt="Layered mount boards and wooden frame corners for custom framing"
            fill
            sizes="(max-width: 767px) 100vw, 50vw"
            className="object-cover"
          />
        </div>
        <div className="flex flex-col items-start justify-center px-6 py-10 sm:p-10 lg:p-16">
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-brand-cta">
            Made to Measure
          </p>
          <h2 id="build-your-frame-heading" className="type-title mt-4">
            Make Your Own Custom Frame
          </h2>
          <p className="mt-5 max-w-md text-base leading-relaxed text-black/65">
            Make your own custom frame. Upload your photo, explore frame finishes
            and adjust your mount to find the perfect fit for your artwork.
          </p>
          <Link
            href="/products/custom-mount-board"
            className="btn-sweep mt-8 inline-flex min-h-12 items-center justify-center gap-4 border border-black px-6 py-3 text-xs font-medium uppercase tracking-[0.12em] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-black"
          >
            Build Your Frame
            <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        </div>
      </div>
    </section>
  )
}
