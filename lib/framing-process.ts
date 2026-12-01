import { z } from "zod"

/**
 * Videos for the "Process of Framing" page and the home page section. Stored
 * in site_content under FRAMING_PROCESS_KEY and edited in Dashboard →
 * Products → Custom framing. Until the studio adds videos, the animated step
 * guide is shown on its own.
 */
export const FRAMING_PROCESS_KEY = "framing-process"

const videoUrl = z
  .string()
  .trim()
  .max(500)
  .refine(
    (value) => value.startsWith("/") || /^https:\/\//.test(value),
    "Use an https:// link or a path on this site.",
  )

export const processVideoSchema = z.object({
  title: z.string().trim().min(1, "Give the video a title.").max(120),
  url: videoUrl,
  caption: z.string().trim().max(300).default(""),
})
export type ProcessVideo = z.infer<typeof processVideoSchema>

export const framingProcessSchema = z.object({
  videos: z.array(processVideoSchema).max(12).default([]),
})
export type FramingProcessContent = z.infer<typeof framingProcessSchema>

export const DEFAULT_FRAMING_PROCESS: FramingProcessContent = { videos: [] }

export function parseFramingProcess(value: unknown): FramingProcessContent {
  const result = framingProcessSchema.safeParse(value)
  return result.success ? result.data : DEFAULT_FRAMING_PROCESS
}

/** YouTube watch/share/shorts/embed links → the video id; anything else → null. */
export function youTubeId(url: string): string | null {
  try {
    const parsed = new URL(url)
    const host = parsed.hostname.replace(/^www\.|^m\./, "")
    if (host === "youtu.be") return parsed.pathname.slice(1).split("/")[0] || null
    if (host !== "youtube.com" && host !== "youtube-nocookie.com") return null
    if (parsed.pathname === "/watch") return parsed.searchParams.get("v")
    const match = parsed.pathname.match(/^\/(?:embed|shorts|live)\/([\w-]{6,})/)
    return match?.[1] ?? null
  } catch {
    return null
  }
}
