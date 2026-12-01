import { artworkUploadRequestSchema } from "@/lib/artwork"
import { createArtworkUpload } from "@/lib/server/artwork-storage"

/*
 * Shoppers (guests included) ask for a one-off upload URL for each artwork
 * file. A small per-IP budget keeps the endpoint from being used as free
 * storage; files are only kept for orders that reference them.
 */
const WINDOW_MS = 10 * 60 * 1000
const MAX_UPLOADS_PER_WINDOW = 40
const recent = new Map<string, number[]>()

function allow(ip: string) {
  const now = Date.now()
  const hits = (recent.get(ip) ?? []).filter((time) => now - time < WINDOW_MS)
  if (hits.length >= MAX_UPLOADS_PER_WINDOW) {
    recent.set(ip, hits)
    return false
  }
  hits.push(now)
  recent.set(ip, hits)
  if (recent.size > 5000) {
    for (const [key, times] of recent) if (times.every((time) => now - time >= WINDOW_MS)) recent.delete(key)
  }
  return true
}

export async function POST(request: Request) {
  // nginx sets X-Real-IP to the connecting address; X-Forwarded-For can be spoofed.
  const ip = request.headers.get("x-real-ip") || request.headers.get("x-forwarded-for")?.split(",").pop()?.trim() || "unknown"
  if (!allow(ip)) {
    return Response.json({ error: "Too many uploads. Please wait a few minutes and try again." }, { status: 429 })
  }

  let payload: unknown
  try {
    payload = await request.json()
  } catch {
    return Response.json({ error: "Invalid request." }, { status: 400 })
  }

  const input = artworkUploadRequestSchema.safeParse(payload)
  if (!input.success) {
    return Response.json(
      { error: input.error.issues[0]?.message ?? "Choose a JPG, PNG, TIFF or PDF up to 20 MB." },
      { status: 400 },
    )
  }

  try {
    const instruction = await createArtworkUpload(input.data)
    return Response.json(instruction)
  } catch (error) {
    console.error("[uploads/artwork] could not prepare upload", error)
    return Response.json({ error: "Uploads are unavailable right now. Please try again shortly." }, { status: 503 })
  }
}
