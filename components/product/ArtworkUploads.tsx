"use client"

import { useEffect, useRef, useState } from "react"

import {
  ARTWORK_CONTENT_TYPES,
  MAX_ARTWORK_BYTES,
  type ArtworkAttachment,
  type ArtworkContentType,
  type ArtworkSlots,
} from "@/lib/artwork"

const TYPE_BY_EXTENSION: Record<string, ArtworkContentType> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  tif: "image/tiff",
  tiff: "image/tiff",
  pdf: "application/pdf",
}

/** Some browsers report TIFFs (and the odd JPEG) with an empty type. */
function contentTypeOf(file: File): ArtworkContentType | null {
  if ((ARTWORK_CONTENT_TYPES as string[]).includes(file.type)) return file.type as ArtworkContentType
  const extension = file.name.split(".").pop()?.toLowerCase() ?? ""
  return TYPE_BY_EXTENSION[extension] ?? null
}

async function uploadArtwork(file: File, contentType: ArtworkContentType): Promise<string> {
  const response = await fetch("/api/uploads/artwork", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ filename: file.name, contentType, size: file.size }),
  })
  const instruction = (await response.json().catch(() => ({}))) as {
    key?: string
    uploadUrl?: string
    headers?: Record<string, string>
    error?: string
  }
  if (!response.ok || !instruction.key || !instruction.uploadUrl) {
    throw new Error(instruction.error ?? "Upload failed. Please try again.")
  }
  const put = await fetch(instruction.uploadUrl, {
    method: "PUT",
    headers: instruction.headers ?? { "Content-Type": contentType },
    body: file,
  })
  if (!put.ok) {
    const body = (await put.json().catch(() => ({}))) as { error?: string }
    throw new Error(body.error ?? "Upload failed. Please try again.")
  }
  return instruction.key
}

export function ArtworkUploads({
  slots,
  value,
  onChange,
  onBusy,
}: {
  slots: Exclude<ArtworkSlots, { mode: "none" }>
  value: ArtworkAttachment[]
  onChange: (items: ArtworkAttachment[]) => void
  onBusy: (busy: boolean) => void
}) {
  const [busy, setBusy] = useState<number | null>(null)
  const [error, setError] = useState("")
  // Local thumbnails for images picked in this visit (keyed by storage key).
  const [previews, setPreviews] = useState<Record<string, string>>({})
  const previewsRef = useRef(previews)
  useEffect(() => {
    previewsRef.current = previews
  }, [previews])
  useEffect(() => () => Object.values(previewsRef.current).forEach((url) => URL.revokeObjectURL(url)), [])

  const fieldCount =
    slots.mode === "fixed" ? slots.count : Math.min(slots.max, Math.max(1, value.length + 1))

  async function upload(file: File | undefined, slot: number) {
    if (!file) return
    const contentType = contentTypeOf(file)
    if (!contentType || file.size > MAX_ARTWORK_BYTES || file.size === 0) {
      setError("Choose a JPG, PNG, TIFF or PDF up to 20 MB.")
      return
    }
    setBusy(slot)
    onBusy(true)
    setError("")
    try {
      const key = await uploadArtwork(file, contentType)
      if (contentType === "image/jpeg" || contentType === "image/png") {
        const url = URL.createObjectURL(file)
        setPreviews((current) => ({ ...current, [key]: url }))
      }
      onChange(
        [...value.filter((item) => item.slot !== slot), { slot, name: file.name, key }].sort((a, b) => a.slot - b.slot),
      )
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : "Upload failed. Please try again.")
    } finally {
      setBusy(null)
      onBusy(false)
    }
  }

  function remove(slot: number) {
    const remaining = value.filter((item) => item.slot !== slot)
    // A flexible set keeps its frames numbered 1…n with no gaps.
    onChange(slots.mode === "flexible" ? remaining.map((item, index) => ({ ...item, slot: index })) : remaining)
  }

  const label = (slot: number) =>
    slots.mode === "fixed" && slots.count === 1 ? "Your artwork" : `Frame ${slot + 1}`

  return (
    <fieldset className="space-y-4 border-y border-black/15 py-5">
      <legend className="text-lg">Use your own artwork</legend>
      <p className="text-sm text-black/65">
        {slots.mode === "fixed" && slots.count > 1
          ? `This set has ${slots.count} frames – upload one file for each. `
          : slots.mode === "flexible"
            ? "Upload one file for each frame in the set. "
            : ""}
        JPG, PNG, TIFF or PDF, up to 20 MB each. Your files are sent to our studio with your order. Skip this to receive the artwork shown.
      </p>
      {Array.from({ length: fieldCount }, (_, slot) => {
        const item = value.find((entry) => entry.slot === slot)
        const preview = item ? previews[item.key] : undefined
        return (
          <div key={slot}>
            {item ? (
              <div className="flex items-center gap-3 text-sm">
                <span className="w-16 shrink-0 text-black/65">{label(slot)}</span>
                {preview ? (
                  // eslint-disable-next-line @next/next/no-img-element -- local blob preview
                  <img src={preview} alt="" className="size-12 border border-black/10 object-cover" />
                ) : null}
                <span className="min-w-0 flex-1 truncate" title={item.name}>{item.name}</span>
                <button type="button" className="shrink-0 underline" onClick={() => remove(slot)} disabled={busy !== null}>
                  Remove
                </button>
              </div>
            ) : (
              <label className="block text-base">
                {slots.mode === "flexible" && slot > 0 ? `Add frame ${slot + 1} (optional)` : label(slot)}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/tiff,.tif,.tiff,application/pdf"
                  disabled={busy !== null}
                  className="mt-2 block w-full text-sm file:mr-3 file:border file:border-black/20 file:bg-white file:p-2"
                  onChange={(event) => {
                    void upload(event.target.files?.[0], slot)
                    event.target.value = ""
                  }}
                />
              </label>
            )}
            {busy === slot ? <p role="status" className="mt-2 text-sm">Uploading…</p> : null}
          </div>
        )
      })}
      {error ? <p role="alert" className="text-sm text-red-700">{error}</p> : null}
    </fieldset>
  )
}
