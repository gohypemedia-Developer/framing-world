import { artworkKeySchema } from "@/lib/artwork"
import { verifyLocalArtworkUpload, writeLocalArtwork } from "@/lib/server/artwork-storage"

/** Receives an artwork file when R2 isn't configured. The URL is signed by /api/uploads/artwork. */
export async function PUT(request: Request) {
  const signed = verifyLocalArtworkUpload(new URL(request.url).searchParams)
  if (!signed || !artworkKeySchema.safeParse(signed.key).success) {
    return Response.json({ error: "This upload link has expired. Please choose the file again." }, { status: 403 })
  }

  const contentType = request.headers.get("content-type")?.split(";", 1)[0]
  if (contentType !== signed.contentType) {
    return Response.json({ error: "File type does not match." }, { status: 400 })
  }

  const bytes = new Uint8Array(await request.arrayBuffer())
  if (bytes.byteLength === 0 || bytes.byteLength !== signed.size) {
    return Response.json({ error: "File size does not match." }, { status: 400 })
  }

  try {
    await writeLocalArtwork(signed.key, bytes)
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "EEXIST") {
      return Response.json({ error: "This upload link was already used." }, { status: 409 })
    }
    console.error("[uploads/artwork/local] write failed", error)
    return Response.json({ error: "Upload failed. Please try again." }, { status: 500 })
  }

  return Response.json({ success: true })
}
