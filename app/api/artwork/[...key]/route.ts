import { artworkKeySchema } from "@/lib/artwork"
import { hasPermission } from "@/lib/permissions"
import { getArtworkDownload } from "@/lib/server/artwork-storage"
import { getCurrentUser } from "@/lib/server/dal/auth"

/** Staff-only access to the artwork customers attached to their orders. */
export async function GET(request: Request, { params }: { params: Promise<{ key: string[] }> }) {
  const user = await getCurrentUser()
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 })
  if ((user.role !== "ADMIN" && user.role !== "SUB_ADMIN") || !hasPermission(user, "orders.view")) {
    return Response.json({ error: "Forbidden" }, { status: 403 })
  }

  const { key: segments } = await params
  const key = artworkKeySchema.safeParse(segments.join("/"))
  if (!key.success) return Response.json({ error: "Not found" }, { status: 404 })

  const filename = new URL(request.url).searchParams.get("name") ?? undefined
  const download = await getArtworkDownload(key.data, filename)
  if (!download) return Response.json({ error: "Not found" }, { status: 404 })
  if (download.kind === "redirect") return Response.redirect(download.url, 302)

  return new Response(new Uint8Array(download.bytes), {
    headers: {
      "Content-Type": download.contentType,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
      "Content-Disposition": `inline; filename="${(filename ?? key.data.split("/").pop()!).replace(/["\\\r\n]/g, "_")}"`,
    },
  })
}
