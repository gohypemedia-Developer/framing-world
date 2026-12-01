"use client"
import Link from "next/link"
import { useState } from "react"

import { youTubeId, type ProcessVideo } from "@/lib/framing-process"

function VideoPlayer({ video }: { video: ProcessVideo }) {
  const id = youTubeId(video.url)
  if (id) {
    return (
      <iframe
        key={id}
        src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?rel=0`}
        title={video.title}
        allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen"
        loading="lazy"
        className="aspect-video w-full border-0 bg-black"
      />
    )
  }
  return <video key={video.url} src={video.url} controls playsInline preload="metadata" className="aspect-video w-full bg-black" aria-label={video.title} />
}

/** The studio's process videos: one player plus a list to switch between them. */
function ProcessVideos({ videos }: { videos: ProcessVideo[] }) {
  const [active, setActive] = useState(0)
  const video = videos[Math.min(active, videos.length - 1)]
  return (
    <div className={`mt-10 grid gap-6 ${videos.length > 1 ? "lg:grid-cols-[2fr_1fr]" : ""}`}>
      <figure>
        <VideoPlayer video={video} />
        <figcaption className="mt-3">
          <span className="text-lg">{video.title}</span>
          {video.caption ? <span className="mt-1 block text-base text-white/70">{video.caption}</span> : null}
        </figcaption>
      </figure>
      {videos.length > 1 ? (
        <ol className="space-y-2" aria-label="Process videos">
          {videos.map((item, index) => (
            <li key={`${item.url}-${index}`}>
              <button
                type="button"
                aria-pressed={index === active}
                onClick={() => setActive(index)}
                className={`flex w-full items-baseline gap-3 border px-4 py-3 text-left text-base transition-colors ${index === active ? "border-white bg-white text-[#172e2b]" : "border-white/25 hover:bg-white/10"}`}
              >
                <span className="text-sm opacity-60">{String(index + 1).padStart(2, "0")}</span>
                {item.title}
              </button>
            </li>
          ))}
        </ol>
      ) : null}
    </div>
  )
}

const steps = [
  ["Consultation", "We discuss your artwork, its setting and how you want to display it."],
  ["Artwork selection", "Choose your photograph, print or original artwork and confirm its dimensions."],
  ["Glass & mount", "Compare glazing, mount tones and preservation options with the studio."],
  ["Artwork handling", "The artwork is inspected and carefully prepared for mounting."],
  ["Mounting", "The artwork is positioned with a mounting method suited to its material."],
  ["Glass cutting", "Glazing is cut to the frame dimensions and checked before assembly."],
  ["Framing", "The frame, glazing, artwork, mount, back mount and back board come together."],
  ["Finishing", "Corners, surfaces and hanging fittings receive a final inspection."],
  ["Professional packing", "Protective wrapping and edge protection prepare the piece for travel."],
  ["Final dispatch", "Your finished piece is packed and handed over for delivery."],
]
export function FramingProcess({ full = false, videos = [] }: { full?: boolean; videos?: ProcessVideo[] }) {
  const [step, setStep] = useState(0)
  return <section className="bg-[#172e2b] px-5 py-16 text-white sm:px-10 lg:py-24" aria-label="Process of framing">
    <div className="mx-auto max-w-7xl">
      <p className="text-sm uppercase tracking-widest text-white/65">Inside the studio</p>
      {full ? <h1 className="type-title mt-4">The art of framing</h1> : <h2 className="type-title mt-4">The art of framing</h2>}
      {videos.length > 0 ? <ProcessVideos videos={videos} /> : null}
      <div className="mt-10 grid gap-10 lg:grid-cols-2">
        <div className="relative flex min-h-80 items-center justify-center overflow-hidden bg-[#203e39]" aria-label="Six framing layers: frame, glazing, artwork, mount, back mount and back board">
          {["Back Board", "Back Mount", "Mount", "Artwork", "Glazing (Glass)", "Frame"].map((label, i) => <div key={label} className="absolute flex h-40 w-48 items-center justify-center border text-sm transition-transform duration-700 motion-reduce:transition-none" style={{ transform: `translate(${(i - 2.5) * (step === 6 ? 8 : 16)}px, ${(i - 2.5) * (step === 6 ? -6 : -20)}px)`, background: i === 5 ? "transparent" : i === 4 ? "rgba(220,240,240,.2)" : ["#71624c", "#d0c4aa", "#f4ecda", "#476d60"][i], borderWidth: i === 5 ? 12 : 1, borderColor: i === 5 ? "#b69562" : "rgba(255,255,255,.4)", color: i === 2 || i === 1 ? "#222" : "white" }}><span className="absolute -right-24 top-1 whitespace-nowrap text-xs text-white">{label}</span></div>)}
        </div>
        <div><div className="grid grid-cols-2 gap-2 sm:grid-cols-3">{steps.map(([title], index) => <button key={title} type="button" aria-pressed={step === index} onClick={() => setStep(index)} className={`min-h-12 border px-3 py-3 text-left text-sm transition-colors ${step === index ? "border-white bg-white text-[#172e2b]" : "border-white/25 hover:bg-white/10"}`}>{title}</button>)}</div>
          <div aria-live="polite" className="mt-8 min-h-28"><h3 className="text-2xl">{steps[step][0]}</h3><p className="mt-3 max-w-xl text-base leading-relaxed text-white/75">{steps[step][1]}</p></div>
          <button type="button" className="mt-4 border-b border-white pb-1 text-base" onClick={() => setStep((step + 1) % steps.length)}>Next step</button>
        </div>
      </div>
      {!full ? <Link href="/pages/process-of-framing" className="mt-8 inline-block border-b border-white/60 pb-1">Explore the framing process</Link> : null}
    </div>
  </section>
}
