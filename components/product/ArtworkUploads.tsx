"use client"

import { useEffect, useRef, useState } from "react"
import { Check, LoaderCircle, Plus, Upload, X } from "lucide-react"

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
  legend = "Use your own artwork",
  compact = false,
}: {
  legend?: React.ReactNode
  /** Inside a bordered card (checkout): no rules above/below and no repeated help text. */
  compact?: boolean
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

  const accept = "image/jpeg,image/png,image/tiff,.tif,.tiff,application/pdf"

  // Checkout: one small square tile per frame, in a single row.
  if (compact) {
    const uploaded = value.length
    return (
      <fieldset className="space-y-3">
        <legend className="mb-1 w-full min-w-0">{legend}</legend>
        <p className="text-[12px] text-black/50">
          {slots.mode === "fixed" && slots.count > 1 ? `${uploaded} of ${slots.count} frames added · ` : ""}
          JPG, PNG, TIFF or PDF, max 20 MB
        </p>
        <ul className="grid grid-cols-4 gap-2 sm:grid-cols-5 sm:gap-3">
          {Array.from({ length: fieldCount }, (_, slot) => {
            const item = value.find((entry) => entry.slot === slot)
            const preview = item ? previews[item.key] : undefined
            return (
              <li key={slot} className="min-w-0">
                {item ? (
                  <div className="relative aspect-square overflow-hidden border border-black/15 bg-brand-cream">
                    {preview ? (
                      // eslint-disable-next-line @next/next/no-img-element -- local blob preview
                      <img src={preview} alt={item.name} className="size-full object-cover" />
                    ) : (
                      <span className="flex size-full flex-col items-center justify-center gap-1 p-1.5 text-center">
                        <Check className="size-4 text-black" aria-hidden="true" />
                        <span className="w-full truncate text-[10px] text-black/60" title={item.name}>{item.name}</span>
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => remove(slot)}
                      disabled={busy !== null}
                      aria-label={`Remove ${label(slot)} file ${item.name}`}
                      className="absolute right-1 top-1 flex size-5 items-center justify-center rounded-full bg-black/75 text-white hover:bg-black"
                    >
                      <X className="size-3" aria-hidden="true" />
                    </button>
                  </div>
                ) : (
                  <label
                    className={`flex aspect-square cursor-pointer flex-col items-center justify-center gap-1 border border-dashed border-black/25 bg-white text-black/55 transition-colors hover:border-black hover:text-black focus-within:border-black focus-within:text-black ${busy !== null ? "pointer-events-none opacity-60" : ""}`}
                  >
                    {busy === slot ? (
                      <LoaderCircle className="size-4 animate-spin" aria-label="Uploading" />
                    ) : (
                      <Plus className="size-4" strokeWidth={1.6} aria-hidden="true" />
                    )}
                    <span className="sr-only">Upload </span>
                    <span className="text-[11px]">{slots.mode === "fixed" && slots.count === 1 ? "Add" : `Frame ${slot + 1}`}</span>
                    <input
                      type="file"
                      accept={accept}
                      disabled={busy !== null}
                      className="sr-only"
                      onChange={(event) => {
                        void upload(event.target.files?.[0], slot)
                        event.target.value = ""
                      }}
                    />
                  </label>
                )}
                <p className="mt-1 text-center text-[10px] text-black/45">{item ? label(slot) : " "}</p>
              </li>
            )
          })}
        </ul>
        {error ? <p role="alert" className="text-[12px] text-red-700">{error}</p> : null}
      </fieldset>
    )
  }

  return (
    <fieldset className="space-y-4 border-y border-black/15 py-5">
      <legend className="text-lg">{legend}</legend>
      <p className="text-sm text-black/65">
        {slots.mode === "fixed" && slots.count > 1
          ? `This set has ${slots.count} frames – upload one file for each. `
          : slots.mode === "flexible"
            ? "Upload one file for each frame in the set. "
            : ""}
        JPG, PNG, TIFF or PDF, up to 20 MB each. Your files are sent to our studio with your order. You can also add them at checkout.
      </p>
      {Array.from({ length: fieldCount }, (_, slot) => {
        const item = value.find((entry) => entry.slot === slot)
        const preview = item ? previews[item.key] : undefined
        return (
          <div key={slot}>
            {item ? (
              <div className="flex items-center gap-3 border border-black/15 bg-white px-3 py-2.5 text-sm">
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
              <label
                className={`flex cursor-pointer items-center gap-3 border border-dashed border-black/25 bg-white px-3 py-3 text-sm transition-colors hover:border-black focus-within:border-black focus-within:ring-1 focus-within:ring-black ${busy !== null ? "pointer-events-none opacity-60" : ""}`}
              >
                <span className="flex size-8 shrink-0 items-center justify-center bg-brand-cream text-black/70">
                  <Upload className="size-4" strokeWidth={1.6} aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-black">
                    {slots.mode === "flexible" && slot > 0 ? `Add frame ${slot + 1} (optional)` : label(slot)}
                  </span>
                  <span className="block text-[12px] text-black/50">Click to choose a file</span>
                </span>
                <span className="shrink-0 border border-black px-3 py-1.5 text-[11px] uppercase tracking-[0.06em]">
                  Browse
                </span>
                <input
                  type="file"
                  accept={accept}
                  disabled={busy !== null}
                  className="sr-only"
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
