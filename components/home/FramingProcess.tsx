"use client"
import { useState } from "react"

import { FRAMING_STEPS, youTubeId, type ProcessVideo } from "@/lib/framing-process"

/**
 * Plays a process video. Direct .mp4/.webm files play muted on a loop like a
 * moving photo (with controls to unmute); YouTube links use the privacy embed.
 */
function VideoPlayer({ video }: { video: ProcessVideo }) {
  const id = youTubeId(video.url)
  if (id) {
    return (
      <iframe
        key={id}
        src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?rel=0&modestbranding=1`}
        title={video.title}
        allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen"
        loading="lazy"
        className="absolute inset-0 size-full border-0 bg-black"
      />
    )
  }
  return (
    <video
      key={video.url}
      src={video.url}
      autoPlay
      muted
      loop
      controls
      playsInline
      preload="metadata"
      className="absolute inset-0 size-full bg-black object-cover"
      aria-label={video.title}
    />
  )
}

/* ───────── Layer diagram (shown when a step has no video) ───────── */

/** Front to back, as they sit in a finished frame. */
const LAYERS = [
  { name: "Frame", detail: "Wooden or synthetic moulding", color: "#b69562", outline: true },
  { name: "Glazing (glass)", detail: "Normal, anti-reflective or acrylic", color: "rgba(220,240,240,.35)" },
  { name: "Mount", detail: "Bevel-cut window board", color: "#f4ecda" },
  { name: "Artwork", detail: "Your print, photo or original", color: "#476d60" },
  { name: "Back mount", detail: "Acid-free support board", color: "#d0c4aa" },
  { name: "Back board", detail: "Rigid backing with hanging fittings", color: "#71624c" },
] as const

/** Which layers each step works on (by layer name). */
const STEP_LAYERS: Record<string, string[]> = {
  "Artwork selection": ["Artwork"],
  "Glass & mount": ["Glazing (glass)", "Mount"],
  "Artwork handling": ["Artwork"],
  Mounting: ["Mount", "Back mount"],
  "Glass cutting": ["Glazing (glass)"],
  Framing: LAYERS.map((layer) => layer.name),
  Finishing: ["Frame", "Back board"],
}

function LayerDiagram({ stepTitle }: { stepTitle: string }) {
  const active = STEP_LAYERS[stepTitle] ?? []
  const assembled = stepTitle === "Framing"
  return (
    <div className="grid size-full grid-cols-[1fr_auto] items-center gap-4 p-6 sm:gap-8 sm:p-10">
      {/* Exploded stack: back board at the back, frame at the front */}
      <div className="relative mx-auto aspect-square w-full max-w-60" aria-hidden="true">
        {[...LAYERS].reverse().map((layer, i) => {
          const offset = (i - 2.5) * (assembled ? 4 : 14)
          const highlighted = active.length === 0 || active.includes(layer.name)
          return (
            <div
              key={layer.name}
              className="absolute inset-[18%] transition-[transform,opacity] duration-700 motion-reduce:transition-none"
              style={{
                transform: `translate(${offset}px, ${-offset}px)`,
                background: "outline" in layer ? "transparent" : layer.color,
                border: "outline" in layer ? `10px solid ${layer.color}` : "1px solid rgba(255,255,255,.35)",
                opacity: highlighted ? 1 : 0.25,
              }}
            />
          )
        })}
      </div>

      {/* Legend: colour, name and what each layer is */}
      <ul className="space-y-2.5 text-[12px] sm:text-[13px]">
        {LAYERS.map((layer) => {
          const highlighted = active.length === 0 || active.includes(layer.name)
          return (
            <li key={layer.name} className={`flex items-start gap-2.5 transition-opacity ${highlighted ? "opacity-100" : "opacity-40"}`}>
              <span
                className="mt-0.5 size-3.5 shrink-0"
                style={
                  "outline" in layer
                    ? { border: `3px solid ${layer.color}` }
                    : { background: layer.color, border: "1px solid rgba(255,255,255,.35)" }
                }
              />
              <span>
                <span className="block text-white">{layer.name}</span>
                <span className="hidden text-[11px] text-white/55 sm:block">{layer.detail}</span>
              </span>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

/** A list to switch between the studio's general videos (process page only). */
function VideoList({ videos, active, onPick }: { videos: ProcessVideo[]; active: number; onPick: (index: number) => void }) {
  return (
    <ol className="mt-4 flex flex-wrap gap-2" aria-label="Studio videos">
      {videos.map((item, index) => (
        <li key={`${item.url}-${index}`}>
          <button
            type="button"
            aria-pressed={index === active}
            onClick={() => onPick(index)}
            className={`border px-3 py-1.5 text-[13px] transition-colors ${index === active ? "border-white bg-white text-[#172e2b]" : "border-white/25 hover:bg-white/10"}`}
          >
            {item.title}
          </button>
        </li>
      ))}
    </ol>
  )
}

export function FramingProcess({ full = false, videos = [] }: { full?: boolean; videos?: ProcessVideo[] }) {
  const [step, setStep] = useState(0)
  const [generalIndex, setGeneralIndex] = useState(0)
  const [stepTitle, stepText] = FRAMING_STEPS[step]

  // The selected step's own video, else a general studio video, else the diagram.
  const general = videos.filter((video) => !video.step)
  const stepVideo = videos.find((video) => video.step === stepTitle)
  const video = stepVideo ?? general[Math.min(generalIndex, general.length - 1)]

  return (
    <section id="framing-process" className="scroll-mt-[var(--main-navbar-height)] bg-[#172e2b] px-5 py-16 text-white sm:px-10 lg:py-24" aria-label="Process of framing">
      <div className="mx-auto max-w-7xl">
        <p className="text-sm uppercase tracking-widest text-white/65">Inside the studio</p>
        {full ? <h1 className="type-title mt-4">The art of framing</h1> : <h2 className="type-title mt-4">The art of framing</h2>}

        <div className="mt-10 grid gap-10 lg:grid-cols-2">
          <div>
            <figure>
              <div className="relative aspect-video overflow-hidden bg-[#203e39]">
                {video ? <VideoPlayer video={video} /> : <LayerDiagram stepTitle={stepTitle} />}
              </div>
              {video ? (
                <figcaption className="mt-3 text-[14px]">
                  {video.title}
                  {video.caption ? <span className="mt-0.5 block text-[13px] text-white/65">{video.caption}</span> : null}
                </figcaption>
              ) : null}
            </figure>
            {full && !stepVideo && general.length > 1 ? (
              <VideoList videos={general} active={generalIndex} onPick={setGeneralIndex} />
            ) : null}
          </div>

          <div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {FRAMING_STEPS.map(([title], index) => (
                <button
                  key={title}
                  type="button"
                  aria-pressed={step === index}
                  onClick={() => setStep(index)}
                  className={`flex min-h-12 items-baseline gap-2 border px-3 py-3 text-left text-sm transition-colors ${step === index ? "border-white bg-white text-[#172e2b]" : "border-white/25 hover:bg-white/10"}`}
                >
                  <span className="text-[11px] opacity-55">{String(index + 1).padStart(2, "0")}</span>
                  {title}
                </button>
              ))}
            </div>
            <div aria-live="polite" className="mt-8 min-h-28">
              <h3 className="text-2xl">{stepTitle}</h3>
              <p className="mt-3 max-w-xl text-base leading-relaxed text-white/75">{stepText}</p>
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-6">
              <button type="button" className="border-b border-white pb-1 text-base" onClick={() => setStep((step + 1) % FRAMING_STEPS.length)}>
                Next step
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
