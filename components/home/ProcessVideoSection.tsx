"use client"
import type { SyntheticEvent } from "react"

/** Full-width studio video of the framing process, played muted on a loop at 2x. */
export function ProcessVideoSection() {
  // Browsers reset the rate whenever the source loads, so apply it on load and play.
  const applyRate = (event: SyntheticEvent<HTMLVideoElement>) => {
    event.currentTarget.playbackRate = 2
  }

  return (
    <section className="w-full bg-black" aria-label="How a frame comes together">
      <video
        src="/videos/framing-process.mp4"
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        onLoadedMetadata={applyRate}
        onPlay={applyRate}
        className="block aspect-video w-full object-cover"
        aria-label="How a frame comes together"
      />
    </section>
  )
}
