"use client"

import { useState, useTransition } from "react"
import { Frame, LoaderCircle, Plus, Trash2, Video } from "lucide-react"
import { toast } from "sonner"

import { saveCustomFramingAction } from "@/app/actions/custom-framing"
import {
  calculateFraming,
  MOUNT_QUALITIES,
  MOUNT_THICKNESSES,
  mountRateKey,
  type FramingSettings,
} from "@/lib/custom-framing"
import { FRAMING_STEPS, type FramingProcessContent, type ProcessVideo } from "@/lib/framing-process"

const input =
  "h-9 w-full rounded-md border border-black/15 bg-white px-2.5 text-sm outline-none transition focus:border-black focus-visible:ring-2 focus-visible:ring-black/10"
const card = "mt-4 rounded-xl border border-black/10 bg-white p-4 shadow-sm sm:p-5"
const label = "text-xs font-medium text-black/65"

/** Blank → null, otherwise a non-negative number (NaN is caught on save). */
function toNumber(value: string): number | null {
  const trimmed = value.trim()
  return trimmed === "" ? null : Number(trimmed)
}
const str = (value: number | null | undefined) => (value === null || value === undefined ? "" : String(value))

type RuleDraft = { over: string; supports: string }

export function CustomFramingSettings({
  initialSettings,
  initialProcess,
}: {
  initialSettings: FramingSettings
  initialProcess: FramingProcessContent
}) {
  const [pending, startTransition] = useTransition()
  const [mountRates, setMountRates] = useState<Record<string, string>>(() =>
    Object.fromEntries(Object.entries(initialSettings.mount.rates).map(([key, value]) => [key, str(value)])),
  )
  const [mount, setMount] = useState({
    maxLong: str(initialSettings.mount.maxLong),
    maxShort: str(initialSettings.mount.maxShort),
    minimumCharge: str(initialSettings.mount.minimumCharge),
  })
  const [stretcher, setStretcher] = useState({
    rate: str(initialSettings.stretcher.rate),
    maxLong: str(initialSettings.stretcher.maxLong),
    maxShort: str(initialSettings.stretcher.maxShort),
    railWidth: str(initialSettings.stretcher.railWidth),
    minimumCharge: str(initialSettings.stretcher.minimumCharge),
  })
  const [rules, setRules] = useState<RuleDraft[]>(() =>
    initialSettings.stretcher.supportRules.map((rule) => ({ over: str(rule.over), supports: str(rule.supports) })),
  )
  const [videos, setVideos] = useState<ProcessVideo[]>(initialProcess.videos)
  const [preview, setPreview] = useState({ width: "48", height: "36" })

  function buildSettings(): FramingSettings | string {
    const rates: Record<string, number | null> = {}
    for (const [key, value] of Object.entries(mountRates)) {
      const rate = toNumber(value)
      if (rate !== null && !(rate >= 0)) return "Mount board rates must be positive numbers."
      rates[key] = rate
    }
    const required = (value: string, name: string) => {
      const number = toNumber(value)
      return number !== null && number > 0 ? number : `${name} must be greater than 0.`
    }
    const mountLong = required(mount.maxLong, "Mount board longest side")
    const mountShort = required(mount.maxShort, "Mount board shortest side")
    const stretcherLong = required(stretcher.maxLong, "Stretcher longest side")
    const stretcherShort = required(stretcher.maxShort, "Stretcher shortest side")
    const rail = required(stretcher.railWidth, "Bar width")
    for (const value of [mountLong, mountShort, stretcherLong, stretcherShort, rail]) {
      if (typeof value === "string") return value
    }
    const stretcherRate = toNumber(stretcher.rate)
    if (stretcherRate !== null && !(stretcherRate >= 0)) return "The stretcher rate must be a positive number."
    const supportRules = []
    for (const rule of rules) {
      const over = toNumber(rule.over)
      const supports = toNumber(rule.supports)
      if (over === null || supports === null || !(over > 0) || !Number.isInteger(supports) || supports < 1) {
        return "Each support rule needs a size above 0 and a whole number of supports."
      }
      supportRules.push({ over, supports })
    }
    return {
      mount: {
        rates,
        maxLong: mountLong as number,
        maxShort: mountShort as number,
        minimumCharge: toNumber(mount.minimumCharge) ?? 0,
      },
      stretcher: {
        rate: stretcherRate,
        maxLong: stretcherLong as number,
        maxShort: stretcherShort as number,
        railWidth: rail as number,
        supportRules: supportRules.sort((a, b) => a.over - b.over),
        minimumCharge: toNumber(stretcher.minimumCharge) ?? 0,
      },
    }
  }

  const built = buildSettings()
  const previewResult = (() => {
    if (typeof built === "string") return null
    const width = Number(preview.width)
    const height = Number(preview.height)
    if (!(width > 0 && height > 0 && width <= 1000 && height <= 1000)) return null
    return calculateFraming({ kind: "stretcher", width, height, border: 0, quality: "Standard", thickness: "1.4" }, built)
  })()

  function save() {
    const settings = buildSettings()
    if (typeof settings === "string") {
      toast.error(settings)
      return
    }
    startTransition(async () => {
      const result = await saveCustomFramingAction({ settings, process: { videos } })
      if (result.success) toast.success("Custom framing settings saved.")
      else toast.error(result.message)
    })
  }

  const updateVideo = (index: number, patch: Partial<ProcessVideo>) =>
    setVideos((current) => current.map((video, i) => (i === index ? { ...video, ...patch } : video)))

  return (
    <main className="min-h-full flex-1 bg-[#f5f5f5] p-4 text-black sm:p-5">
      <div className="mx-auto w-full max-w-5xl">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="flex items-center gap-2 text-lg font-semibold"><Frame className="size-4" /> Custom framing</h1>
            <p className="mt-1 text-xs text-black/55">
              Rates, size limits and support rules for the Custom Mount Board and Custom Stretcher pages. Leave a rate blank to show “Price on request”.
            </p>
          </div>
          <button
            type="button"
            onClick={save}
            disabled={pending}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-black px-4 text-xs font-medium text-white transition hover:bg-black/85 disabled:opacity-60"
          >
            {pending ? <LoaderCircle className="size-3.5 animate-spin" /> : null} Save
          </button>
        </header>

        <section className={card} aria-labelledby="mount-heading">
          <h2 id="mount-heading" className="text-sm font-semibold">Mount board</h2>
          <p className="mt-1 text-xs text-black/55">Price = finished board area (sq ft) × rate. Finished size = artwork + border on each side.</p>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[480px] text-sm">
              <thead>
                <tr className="text-left text-xs text-black/55">
                  <th className="py-2 pr-3 font-medium">₹ per sq ft</th>
                  {MOUNT_THICKNESSES.map((thickness) => <th key={thickness} className="py-2 pr-3 font-medium">{thickness} mm</th>)}
                </tr>
              </thead>
              <tbody>
                {MOUNT_QUALITIES.map((quality) => (
                  <tr key={quality} className="border-t border-black/10">
                    <th scope="row" className="py-2 pr-3 text-left font-medium">{quality}</th>
                    {MOUNT_THICKNESSES.map((thickness) => {
                      const key = mountRateKey(quality, thickness)
                      return (
                        <td key={key} className="py-2 pr-3">
                          <input
                            className={input}
                            type="number"
                            min="0"
                            step="0.01"
                            inputMode="decimal"
                            aria-label={`${quality} ${thickness} mm rate per square foot`}
                            placeholder="On request"
                            value={mountRates[key] ?? ""}
                            onChange={(event) => setMountRates({ ...mountRates, [key]: event.target.value })}
                          />
                        </td>
                      )
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            <label className={label}>Largest board – long side (in)<input className={`${input} mt-1`} type="number" min="1" step="0.5" value={mount.maxLong} onChange={(e) => setMount({ ...mount, maxLong: e.target.value })} /></label>
            <label className={label}>Largest board – short side (in)<input className={`${input} mt-1`} type="number" min="1" step="0.5" value={mount.maxShort} onChange={(e) => setMount({ ...mount, maxShort: e.target.value })} /></label>
            <label className={label}>Minimum charge (₹)<input className={`${input} mt-1`} type="number" min="0" step="1" value={mount.minimumCharge} onChange={(e) => setMount({ ...mount, minimumCharge: e.target.value })} /></label>
          </div>
        </section>

        <section className={card} aria-labelledby="stretcher-heading">
          <h2 id="stretcher-heading" className="text-sm font-semibold">Canvas stretcher</h2>
          <p className="mt-1 text-xs text-black/55">Price = running feet of timber (outer frame + supports) × rate. Sizes over the limit ask the customer to contact the studio.</p>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            <label className={label}>₹ per running foot<input className={`${input} mt-1`} type="number" min="0" step="0.01" placeholder="On request" value={stretcher.rate} onChange={(e) => setStretcher({ ...stretcher, rate: e.target.value })} /></label>
            <label className={label}>Largest stretcher – long side (in)<input className={`${input} mt-1`} type="number" min="1" step="0.5" value={stretcher.maxLong} onChange={(e) => setStretcher({ ...stretcher, maxLong: e.target.value })} /></label>
            <label className={label}>Largest stretcher – short side (in)<input className={`${input} mt-1`} type="number" min="1" step="0.5" value={stretcher.maxShort} onChange={(e) => setStretcher({ ...stretcher, maxShort: e.target.value })} /></label>
            <label className={label}>Bar width (in)<input className={`${input} mt-1`} type="number" min="0.25" step="0.25" value={stretcher.railWidth} onChange={(e) => setStretcher({ ...stretcher, railWidth: e.target.value })} /></label>
            <label className={label}>Minimum charge (₹)<input className={`${input} mt-1`} type="number" min="0" step="1" value={stretcher.minimumCharge} onChange={(e) => setStretcher({ ...stretcher, minimumCharge: e.target.value })} /></label>
          </div>

          <h3 className="mt-6 text-xs font-semibold uppercase tracking-wide text-black/60">Support bars</h3>
          <p className="mt-1 text-xs text-black/55">
            Each side is checked on its own: when the width is over the size, vertical supports are added; when the height is over it, horizontal supports are added. The highest matching rule wins.
          </p>
          <div className="mt-3 space-y-2">
            {rules.map((rule, index) => (
              <div key={index} className="flex flex-wrap items-end gap-2">
                <label className={`${label} w-40`}>Side longer than (in)<input className={`${input} mt-1`} type="number" min="1" step="0.5" value={rule.over} onChange={(e) => setRules(rules.map((r, i) => (i === index ? { ...r, over: e.target.value } : r)))} /></label>
                <label className={`${label} w-32`}>Supports<input className={`${input} mt-1`} type="number" min="1" max="10" step="1" value={rule.supports} onChange={(e) => setRules(rules.map((r, i) => (i === index ? { ...r, supports: e.target.value } : r)))} /></label>
                <button type="button" aria-label={`Remove support rule ${index + 1}`} onClick={() => setRules(rules.filter((_, i) => i !== index))} className="inline-flex size-9 items-center justify-center rounded-md text-black/60 hover:bg-black/5"><Trash2 className="size-4" /></button>
              </div>
            ))}
            {rules.length < 10 ? (
              <button type="button" onClick={() => setRules([...rules, { over: "", supports: "1" }])} className="inline-flex h-8 items-center gap-1 rounded-md bg-black/[0.06] px-2.5 text-xs font-medium hover:bg-black/10"><Plus className="size-3.5" /> Add rule</button>
            ) : null}
          </div>

          <div className="mt-5 rounded-lg bg-black/[0.03] p-3 text-xs">
            <p className="font-medium">Try a size</p>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <input aria-label="Preview width" className={`${input} w-24`} type="number" min="1" value={preview.width} onChange={(e) => setPreview({ ...preview, width: e.target.value })} />
              <span>×</span>
              <input aria-label="Preview height" className={`${input} w-24`} type="number" min="1" value={preview.height} onChange={(e) => setPreview({ ...preview, height: e.target.value })} />
              <span>in</span>
            </div>
            <p className="mt-2 text-black/70" aria-live="polite">
              {typeof built === "string"
                ? built
                : previewResult
                  ? previewResult.oversized
                    ? `Over the ${previewResult.maxLong} × ${previewResult.maxShort} in limit – customer is asked to contact the studio.`
                    : `${previewResult.vertical} vertical · ${previewResult.horizontal} horizontal supports · ${previewResult.runningFeet.toFixed(2)} running ft · ${previewResult.price === null ? "Price on request" : `₹${previewResult.price.toLocaleString("en-IN")}`}`
                  : "Enter a width and height."}
            </p>
          </div>
        </section>

        <section className={card} aria-labelledby="videos-heading">
          <h2 id="videos-heading" className="flex items-center gap-2 text-sm font-semibold"><Video className="size-4" /> Process of framing videos</h2>
          <p className="mt-1 text-xs text-black/55">
            Shown in the "Art of framing" section on the home page. Paste a YouTube link or a direct .mp4 / .webm link. Link a video to a step to play it when that step is picked; general videos play for the other steps. With no videos, the layer diagram is shown.
          </p>
          <div className="mt-3 space-y-3">
            {videos.map((video, index) => (
              <div key={index} className="grid gap-2 rounded-lg border border-black/10 p-3 sm:grid-cols-[1fr_1.4fr_auto]">
                <label className={label}>Title<input className={`${input} mt-1`} maxLength={120} value={video.title} onChange={(e) => updateVideo(index, { title: e.target.value })} /></label>
                <label className={label}>Video link<input className={`${input} mt-1`} maxLength={500} placeholder="https://www.youtube.com/watch?v=…" value={video.url} onChange={(e) => updateVideo(index, { url: e.target.value })} /></label>
                <button type="button" aria-label={`Remove video ${index + 1}`} onClick={() => setVideos(videos.filter((_, i) => i !== index))} className="inline-flex size-9 items-center justify-center self-end rounded-md text-black/60 hover:bg-black/5"><Trash2 className="size-4" /></button>
                <label className={`${label} sm:col-span-2`}>Caption (optional)<input className={`${input} mt-1`} maxLength={300} value={video.caption} onChange={(e) => updateVideo(index, { caption: e.target.value })} /></label>
                <label className={label}>Show with step<select className={`${input} mt-1`} value={video.step ?? ""} onChange={(e) => updateVideo(index, { step: e.target.value })}><option value="">General (all steps)</option>{FRAMING_STEPS.map(([title]) => <option key={title} value={title}>{title}</option>)}</select></label>
              </div>
            ))}
            {videos.length < 12 ? (
              <button type="button" onClick={() => setVideos([...videos, { title: "", url: "", caption: "", step: "" }])} className="inline-flex h-8 items-center gap-1 rounded-md bg-black/[0.06] px-2.5 text-xs font-medium hover:bg-black/10"><Plus className="size-3.5" /> Add video</button>
            ) : null}
          </div>
        </section>
      </div>
    </main>
  )
}
