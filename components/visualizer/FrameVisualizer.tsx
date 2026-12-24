"use client"

import { useEffect, useRef } from "react"
import "./frame-visualizer.css"
import { VISUALIZER_MARKUP } from "./visualizer-markup"
import { initFrameVisualizer } from "./visualizer-engine"

export function FrameVisualizer() {
  const rootRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const root = rootRef.current
    if (!root) return
    const cleanup = initFrameVisualizer(root)
    return () => {
      cleanup()
    }
  }, [])

  return (
    <div
      ref={rootRef}
      data-lenis-prevent
      className="fw-viz"
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: VISUALIZER_MARKUP }}
    />
  )
}
