import "server-only"

import { createHmac, randomUUID, timingSafeEqual } from "node:crypto"
import { mkdir, readFile, writeFile } from "node:fs/promises"
import { tmpdir } from "node:os"
import { dirname, resolve, sep } from "node:path"

import { GetObjectCommand, PutObjectCommand } from "@aws-sdk/client-s3"
import { getSignedUrl } from "@aws-sdk/s3-request-presigner"

import { ARTWORK_EXTENSIONS, type ArtworkContentType } from "@/lib/artwork"
import { getR2Env } from "@/lib/server/env"
import { getR2Client } from "@/lib/server/r2"

/*
 * Customer artwork is private: it is never served from /public or the public
 * R2 domain. Shoppers upload straight to R2 with a presigned PUT (or to this
 * server when R2 isn't configured), and only staff can read it back through
 * /api/artwork/<key>.
 */

const UPLOAD_TTL_SECONDS = 10 * 60

function r2Env() {
  try {
    return getR2Env()
  } catch {
    return null
  }
}

const localRoots = () => [resolve(process.cwd(), "storage"), resolve(tmpdir(), "framingworld-storage")]

function localPath(root: string, key: string) {
  const path = resolve(root, key)
  if (!path.startsWith(`${root}${sep}`)) throw new Error("Invalid artwork key")
  return path
}

function signingSecret() {
  const secret = process.env.BETTER_AUTH_SECRET
  if (!secret || secret.length < 32) throw new Error("BETTER_AUTH_SECRET is required for local artwork uploads")
  return secret
}

function sign(payload: string) {
  return createHmac("sha256", signingSecret()).update(`artwork-upload:${payload}`).digest("hex")
}

export type ArtworkUploadInstruction = {
  key: string
  uploadUrl: string
  headers: Record<string, string>
}

export async function createArtworkUpload(input: { contentType: ArtworkContentType; size: number }): Promise<ArtworkUploadInstruction> {
  const key = `artwork/${new Date().getUTCFullYear()}/${randomUUID()}.${ARTWORK_EXTENSIONS[input.contentType]}`
  const env = r2Env()

  if (env) {
    try {
      const uploadUrl = await getSignedUrl(
        getR2Client(),
        new PutObjectCommand({
          Bucket: env.R2_BUCKET_NAME,
          Key: key,
          ContentType: input.contentType,
          ContentLength: input.size,
        }),
        { expiresIn: UPLOAD_TTL_SECONDS },
      )
      return { key, uploadUrl, headers: { "Content-Type": input.contentType } }
    } catch (error) {
      console.error("[artwork] R2 presign failed, falling back to local storage", error)
    }
  }

  const expires = Math.floor(Date.now() / 1000) + UPLOAD_TTL_SECONDS
  const params = new URLSearchParams({
    key,
    type: input.contentType,
    size: String(input.size),
    expires: String(expires),
  })
  params.set("sig", sign(params.toString()))
  return { key, uploadUrl: `/api/uploads/artwork/local?${params}`, headers: { "Content-Type": input.contentType } }
}

/** Checks a local upload URL's signature; returns the signed fields or null. */
export function verifyLocalArtworkUpload(searchParams: URLSearchParams) {
  const sig = searchParams.get("sig") ?? ""
  const unsigned = new URLSearchParams()
  for (const name of ["key", "type", "size", "expires"]) {
    const value = searchParams.get(name)
    if (value === null) return null
    unsigned.set(name, value)
  }
  const expected = Buffer.from(sign(unsigned.toString()), "hex")
  const given = Buffer.from(sig, "hex")
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) return null
  if (Number(unsigned.get("expires")) < Date.now() / 1000) return null
  return {
    key: unsigned.get("key")!,
    contentType: unsigned.get("type")! as ArtworkContentType,
    size: Number(unsigned.get("size")),
  }
}

export async function writeLocalArtwork(key: string, bytes: Uint8Array) {
  let lastError: unknown
  for (const root of localRoots()) {
    try {
      const path = localPath(root, key)
      await mkdir(dirname(path), { recursive: true })
      // "wx": a signed URL can only ever create its file, never overwrite one.
      await writeFile(path, bytes, { flag: "wx" })
      return
    } catch (error) {
      lastError = error
      if ((error as NodeJS.ErrnoException).code === "EEXIST") throw error
    }
  }
  throw lastError
}

const CONTENT_TYPE_BY_EXTENSION: Record<string, string> = Object.fromEntries(
  Object.entries(ARTWORK_EXTENSIONS).map(([type, extension]) => [extension, type]),
)

export type ArtworkDownload =
  | { kind: "redirect"; url: string }
  | { kind: "file"; bytes: Buffer; contentType: string }
  | null

export async function getArtworkDownload(key: string, filename?: string): Promise<ArtworkDownload> {
  const env = r2Env()
  if (env) {
    try {
      const url = await getSignedUrl(
        getR2Client(),
        new GetObjectCommand({
          Bucket: env.R2_BUCKET_NAME,
          Key: key,
          ResponseContentDisposition: filename ? `inline; filename="${filename.replace(/["\\\r\n]/g, "_")}"` : undefined,
        }),
        { expiresIn: 5 * 60 },
      )
      // Files uploaded while R2 was down live locally; prefer those if present.
      const local = await readLocal(key)
      return local ?? { kind: "redirect", url }
    } catch (error) {
      console.error("[artwork] R2 download presign failed", error)
    }
  }
  return readLocal(key)
}

async function readLocal(key: string): Promise<ArtworkDownload> {
  for (const root of localRoots()) {
    try {
      const bytes = await readFile(localPath(root, key))
      const extension = key.split(".").pop() ?? ""
      return { kind: "file", bytes, contentType: CONTENT_TYPE_BY_EXTENSION[extension] ?? "application/octet-stream" }
    } catch {
      // try the next root
    }
  }
  return null
}
