"use client"

import Link from "next/link"
import { useState } from "react"

import { useCart } from "@/lib/cart-context"
import {
  calculateFraming,
  CUSTOM_PRODUCT_IDS,
  describeFraming,
  framingTitle,
  MOUNT_QUALITIES,
  MOUNT_THICKNESSES,
  type FramingInput,
  type FramingKind,
  type FramingResult,
  type FramingSettings,
} from "@/lib/custom-framing"

export const CUSTOM_FRAMING_IMAGES: Record<FramingKind, string> = {
  mount: "/images/pages/mountcuttingservice/a_1.webp",
  stretcher: "/images/catalog/wooden-stretcher/01.jpg",
}

const field = "mt-2 w-full border border-black/25 bg-white p-3 text-base"
const formatInches = (value: number) => Number(value.toFixed(2)).toString()

/** Scale drawing of the finished piece; stretchers show their support bars. */
function Preview({ kind, input, result }: { kind: FramingKind; input: FramingInput; result: FramingResult | null }) {
  const width = result?.outsideWidth ?? (input.width || 1)
  const height = result?.outsideHeight ?? (input.height || 1)
  const box = 220
  const scale = box / Math.max(width, height)
  const w = Math.max(24, width * scale)
  const h = Math.max(24, height * scale)

  if (kind === "mount") {
    const borderX = result ? (input.border / width) * 100 : 0
    const borderY = result ? (input.border / height) * 100 : 0
    return (
      <div className="relative border border-black/15 bg-[#f5f0e5] shadow-sm" style={{ width: w, height: h }} aria-hidden="true">
        <div
          className="absolute flex items-center justify-center bg-[#d8d2c4] text-center text-xs text-black/60"
          style={{ left: `${borderX}%`, right: `${borderX}%`, top: `${borderY}%`, bottom: `${borderY}%` }}
        >
          {formatInches(input.width)} × {formatInches(input.height)} in
        </div>
      </div>
    )
  }

  const rail = 10
  const vertical = result?.vertical ?? 0
  const horizontal = result?.horizontal ?? 0
  return (
    <div className="relative bg-[#fbf8f1]" style={{ width: w, height: h, boxShadow: `inset 0 0 0 ${rail}px #c9a877` }} aria-hidden="true">
      {Array.from({ length: vertical }, (_, i) => (
        <span key={`v${i}`} className="absolute bg-[#b8925a]" style={{ left: `calc(${((i + 1) / (vertical + 1)) * 100}% - 4px)`, top: rail, bottom: rail, width: 8 }} />
      ))}
      {Array.from({ length: horizontal }, (_, i) => (
        <span key={`h${i}`} className="absolute bg-[#b8925a]" style={{ top: `calc(${((i + 1) / (horizontal + 1)) * 100}% - 4px)`, left: rail, right: rail, height: 8 }} />
      ))}
    </div>
  )
}

export function CustomFramingCalculator({ kind, settings }: { kind: FramingKind; settings: FramingSettings }) {
  const { addToCart, setIsCartOpen } = useCart()
  const [draft, setDraft] = useState({ width: "12", height: "16", border: "2" })
  const [quality, setQuality] = useState<FramingInput["quality"]>("Standard")
  const [thickness, setThickness] = useState<FramingInput["thickness"]>("1.4")
  const [added, setAdded] = useState(false)

  const input: FramingInput = {
    kind,
    width: Number(draft.width),
    height: Number(draft.height),
    border: kind === "mount" ? Number(draft.border) : 0,
    quality,
    thickness,
  }
  const valid =
    input.width > 0 && input.height > 0 && input.width <= 1000 && input.height <= 1000 &&
    input.border >= 0 && input.border <= 24
  const result = valid ? calculateFraming(input, settings) : null
  const title = framingTitle(kind)
  const summary = result ? describeFraming(input, result) : ""
  const quoteHref = `/quote?details=${encodeURIComponent(result ? `${title}: ${summary}` : title)}`
  const limits = kind === "mount" ? settings.mount : settings.stretcher

  const update = (key: keyof typeof draft) => (event: React.ChangeEvent<HTMLInputElement>) => {
    setAdded(false)
    setDraft({ ...draft, [key]: event.target.value })
  }

  function handleAddToCart() {
    if (!result || result.price === null) return
    addToCart(
      {
        id: CUSTOM_PRODUCT_IDS[kind],
        slug: CUSTOM_PRODUCT_IDS[kind],
        title,
        image: CUSTOM_FRAMING_IMAGES[kind],
        alt: title,
        swatches: [],
        price: `₹${result.price.toLocaleString("en-IN")}`,
      },
      kind === "mount" ? `${formatInches(result.outsideWidth)} × ${formatInches(result.outsideHeight)} in` : `${formatInches(input.width)} × ${formatInches(input.height)} in`,
      { custom: input, detail: summary },
    )
    setAdded(true)
    setIsCartOpen(true)
  }

  return (
    <div className="mx-auto grid max-w-6xl gap-12 px-5 py-16 lg:grid-cols-2">
      <section>
        <p className="text-sm uppercase tracking-widest text-brand-cta">Made to your measurements</p>
        <h1 className="type-title mt-4">{title}</h1>
        <p className="mt-5 text-base leading-relaxed">
          {kind === "mount"
            ? "Choose your board and border. See the finished size and price before you order."
            : "Enter the outside size of your finished stretcher. Support bars are added automatically for larger sizes, following our studio’s build rules."}
        </p>
        <div className="mt-8 grid grid-cols-2 gap-5">
          {(["width", "height"] as const).map((key) => (
            <label key={key} className="text-base">
              {kind === "mount" ? "Artwork" : "Outside"} {key} (in)
              <input className={field} type="number" inputMode="decimal" min="0.1" max="1000" step="0.1" value={draft[key]} onChange={update(key)} />
            </label>
          ))}
          {kind === "mount" ? (
            <>
              <label>
                Board quality
                <select className={field} value={quality} onChange={(e) => { setAdded(false); setQuality(e.target.value as FramingInput["quality"]) }}>
                  {MOUNT_QUALITIES.map((value) => <option key={value}>{value}</option>)}
                </select>
              </label>
              <label>
                Thickness
                <select className={field} value={thickness} onChange={(e) => { setAdded(false); setThickness(e.target.value as FramingInput["thickness"]) }}>
                  {MOUNT_THICKNESSES.map((value) => <option key={value} value={value}>{value} mm</option>)}
                </select>
              </label>
              <label className="col-span-2">
                Border on each side (in)
                <input className={field} type="number" inputMode="decimal" min="0" max="24" step="0.25" value={draft.border} onChange={update("border")} />
              </label>
            </>
          ) : null}
        </div>
        <p className="mt-5 text-sm text-black/60">
          Largest size we make online: {formatInches(limits.maxLong)} × {formatInches(limits.maxShort)} in
          {kind === "mount" ? " (finished board, including borders)" : ""}. For anything bigger, contact our studio.
        </p>
        {kind === "stretcher" ? (
          <Link href="/products/wooden-stretcher" className="mt-6 inline-block underline">Browse standard stretchers</Link>
        ) : null}
      </section>

      <section className="bg-[#f4f2ed] p-7 sm:p-10" aria-live="polite">
        <div className="flex h-64 items-center justify-center border border-black/10 bg-white p-6">
          <Preview kind={kind} input={input} result={result} />
        </div>
        {result ? (
          <>
            <dl className="mt-8 space-y-4 text-base">
              <div className="flex justify-between gap-4"><dt>{kind === "mount" ? "Finished board size" : "Outside size"}</dt><dd>{formatInches(result.outsideWidth)} × {formatInches(result.outsideHeight)} in</dd></div>
              <div className="flex justify-between gap-4">
                <dt>{kind === "mount" ? "Board area" : "Timber length"}</dt>
                <dd>{kind === "mount" ? `${result.area.toFixed(2)} sq ft` : `${result.runningFeet.toFixed(2)} running ft`}</dd>
              </div>
              {kind === "stretcher" ? (
                <div className="flex justify-between gap-4">
                  <dt>Support bars</dt>
                  <dd className="text-right">
                    {result.vertical + result.horizontal === 0
                      ? "None needed"
                      : [result.vertical ? `${result.vertical} vertical` : "", result.horizontal ? `${result.horizontal} horizontal` : ""].filter(Boolean).join(" · ")}
                  </dd>
                </div>
              ) : null}
            </dl>

            {result.oversized ? (
              <div role="alert" className="mt-8 border border-black/20 bg-white p-5">
                <p className="text-xl">Contact us for this size</p>
                <p className="mt-2 text-base text-black/70">
                  {formatInches(result.outsideWidth)} × {formatInches(result.outsideHeight)} in is larger than we make online (up to {formatInches(result.maxLong)} × {formatInches(result.maxShort)} in). Our studio can build it as a special order.
                </p>
                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  <Link className="block bg-black px-5 py-4 text-center text-white" href={quoteHref}>Request a quote</Link>
                  <Link className="block border border-black px-5 py-4 text-center" href="/contact">Contact us</Link>
                </div>
              </div>
            ) : result.price === null ? (
              <>
                <p className="mt-8 text-2xl">Price on request</p>
                <p className="mt-3 text-base text-black/65">Our studio will confirm material availability and the final price for this size.</p>
                <Link className="mt-6 block bg-black px-5 py-4 text-center text-white" href={quoteHref}>Request a quote</Link>
              </>
            ) : (
              <>
                <p className="mt-8 text-2xl">₹{result.price.toLocaleString("en-IN")}</p>
                <p className="mt-1 text-sm text-black/60">Inclusive of taxes · made to order</p>
                <button
                  type="button"
                  onClick={handleAddToCart}
                  className="mt-6 flex h-[53px] w-full items-center justify-center bg-black px-5 text-base font-medium uppercase tracking-[0.01em] text-white transition hover:bg-black/85 active:scale-[0.99]"
                >
                  {added ? "Added – add another" : "Add to cart"}
                </button>
                <Link className="mt-3 block text-center text-sm underline" href={quoteHref}>Need help? Request a quote instead</Link>
              </>
            )}
          </>
        ) : (
          <p role="alert" className="mt-6">Enter a width and height above 0{kind === "mount" ? ", and a border between 0 and 24 inches" : ""}.</p>
        )}
      </section>
    </div>
  )
}
