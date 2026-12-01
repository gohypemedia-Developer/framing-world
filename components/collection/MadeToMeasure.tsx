import Image from "next/image"
import Link from "next/link"

const ITEMS = [
  {
    title: "Custom Mount Board",
    text: "Pick the board, thickness and border. Cut to your artwork's size.",
    href: "/products/custom-mount-board",
    image: "/images/pages/mountcuttingservice/a_1.webp",
  },
  {
    title: "Custom Stretcher",
    text: "Canvas stretchers built to your size, with support bars for larger pieces.",
    href: "/products/custom-stretcher",
    image: "/images/catalog/wooden-stretcher/01.jpg",
  },
]

/** Shop entry point for the made-to-measure calculators. */
export function MadeToMeasure() {
  return (
    <section aria-labelledby="made-to-measure-heading" className="px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <h2 id="made-to-measure-heading" className="font-heading text-[20px] font-normal uppercase leading-none text-black sm:text-[24px]">
          Made to measure
        </h2>
        <p className="text-[14px] text-black/60">Enter your size, see the price, add to cart.</p>
      </div>
      <ul className="mt-6 grid gap-4 sm:grid-cols-2">
        {ITEMS.map((item) => (
          <li key={item.href}>
            <Link href={item.href} className="group grid grid-cols-[112px_1fr] items-center gap-4 border border-black/10 bg-[#f4f2ed] p-3 transition-colors hover:border-black/40 sm:grid-cols-[160px_1fr] sm:gap-6">
              <div className="relative aspect-square overflow-hidden bg-white">
                <Image src={item.image} alt="" fill sizes="160px" className="object-cover" />
              </div>
              <div className="min-w-0 pr-2">
                <h3 className="text-[16px] uppercase tracking-[0.02em] text-black group-hover:underline sm:text-[18px]">{item.title}</h3>
                <p className="mt-2 text-[14px] leading-[1.45] text-black/65">{item.text}</p>
                <span className="mt-3 inline-block border-b border-black pb-0.5 text-[13px] uppercase tracking-[0.04em]">Calculate price</span>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
