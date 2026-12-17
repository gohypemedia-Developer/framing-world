"use client"

import Image from "next/image"
import Link from "next/link"
import { useEffect, useRef, useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import {
  ArrowLeft,
  Bold,
  Code,
  ExternalLink,
  Heading2,
  Heading3,
  ImagePlus,
  Italic,
  List,
  ListOrdered,
  LoaderCircle,
  Quote,
  Save,
  Trash2,
  UploadCloud,
} from "lucide-react"
import { toast } from "sonner"

import {
  createBlogAction,
  deleteBlogsAction,
  updateBlogAction,
} from "@/app/actions/blogs"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import type { AdminBlogEditor } from "@/lib/server/dal/blogs"

function slugify(value: string) {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 180)
}

type UploadInstruction = {
  objectKey?: string
  uploadUrl?: string
  publicUrl?: string
  error?: string
}

async function uploadBlogImage(file: File) {
  const presignRes = await fetch("/api/uploads/presign", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      filename: file.name,
      contentType: file.type,
      size: file.size,
      scope: "blog",
    }),
  })
  const presign = (await presignRes.json().catch(() => ({}))) as UploadInstruction
  if (!presignRes.ok || !presign.objectKey || !presign.uploadUrl || !presign.publicUrl) {
    throw new Error(presign.error || "The upload service is unavailable.")
  }

  const uploadRes = await fetch(presign.uploadUrl, {
    method: "PUT",
    headers: { "Content-Type": file.type },
    body: file,
  })
  if (!uploadRes.ok) {
    throw new Error("The featured image could not be uploaded.")
  }

  return { objectKey: presign.objectKey, url: presign.publicUrl }
}

const inputClass =
  "w-full rounded-lg border border-black/15 bg-white px-3 py-2 text-sm text-black outline-none transition focus:border-black focus:ring-2 focus:ring-black/10"

function stripHtmlTags(html: string) {
  return html
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim()
}

function escapeHtml(text: string) {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
}

function escapeAttr(text: string) {
  return escapeHtml(text).replace(/"/g, "&quot;")
}

const URL_REGEX = /((?:https?:\/\/|www\.)[^\s<>"'`]+)/gi

function linkifyTextToHtml(text: string): string {
  let result = ""
  let lastIndex = 0
  for (const match of text.matchAll(URL_REGEX)) {
    const idx = match.index ?? 0
    if (idx > lastIndex) {
      result += escapeHtml(text.slice(lastIndex, idx))
    }
    let rawUrl = match[0]
    let trailing = ""
    while (/[.,;:!?)]$/.test(rawUrl)) {
      if (rawUrl.endsWith(")") && (rawUrl.match(/\(/g)?.length ?? 0) >= (rawUrl.match(/\)/g)?.length ?? 0)) {
        break
      }
      trailing = rawUrl.slice(-1) + trailing
      rawUrl = rawUrl.slice(0, -1)
    }
    const href = rawUrl.startsWith("www.") ? `https://${rawUrl}` : rawUrl
    result += `<a href="${escapeAttr(href)}" target="_blank" rel="noopener noreferrer">${escapeHtml(rawUrl)}</a>${escapeHtml(trailing)}`
    lastIndex = idx + match[0].length
  }
  if (lastIndex < text.length) {
    result += escapeHtml(text.slice(lastIndex))
  }
  return result
}

function isSafeHref(raw: string): string | null {
  const trimmed = raw.trim()
  if (!trimmed) return null
  if (trimmed.startsWith("/") || trimmed.startsWith("#")) return trimmed
  try {
    const parsed = new URL(trimmed)
    if (["http:", "https:", "mailto:", "tel:"].includes(parsed.protocol)) {
      return parsed.href
    }
  } catch {
    return null
  }
  return null
}

const DROP_TAGS = new Set([
  "script",
  "style",
  "noscript",
  "iframe",
  "object",
  "embed",
  "svg",
  "canvas",
  "form",
  "input",
  "button",
  "select",
  "textarea",
  "meta",
  "link",
  "head",
  "title",
])

const ALLOWED_TAGS = new Set([
  "p",
  "h1",
  "h2",
  "h3",
  "strong",
  "b",
  "em",
  "i",
  "u",
  "s",
  "a",
  "ul",
  "ol",
  "li",
  "blockquote",
  "br",
  "code",
])

const BLOCK_TAGS = new Set(["p", "h1", "h2", "h3", "ul", "ol", "li", "blockquote", "div", "section", "article"])

function sanitizeNode(node: Node, insideLinkOrCode = false): string {
  if (node.nodeType === Node.TEXT_NODE) {
    const text = node.textContent ?? ""
    if (!text) return ""
    return insideLinkOrCode ? escapeHtml(text) : linkifyTextToHtml(text)
  }

  if (node.nodeType !== Node.ELEMENT_NODE) {
    return ""
  }

  const el = node as HTMLElement
  let tag = el.tagName.toLowerCase()

  if (DROP_TAGS.has(tag)) return ""

  if (tag === "strike" || tag === "del") tag = "s"
  if (tag === "h4" || tag === "h5" || tag === "h6") tag = "h3"

  const nextInside = insideLinkOrCode || tag === "a" || tag === "code"
  const childrenHtml = Array.from(el.childNodes)
    .map((child) => sanitizeNode(child, nextInside))
    .join("")

  if (tag === "br") return "<br>"

  if (tag === "a") {
    const safeHref = isSafeHref(el.getAttribute("href") ?? "")
    if (!safeHref) return childrenHtml
    const isExternal = safeHref.startsWith("http://") || safeHref.startsWith("https://")
    const attrs = isExternal
      ? `href="${escapeAttr(safeHref)}" target="_blank" rel="noopener noreferrer"`
      : `href="${escapeAttr(safeHref)}"`
    return `<a ${attrs}>${childrenHtml}</a>`
  }

  if (ALLOWED_TAGS.has(tag)) {
    if (!childrenHtml && tag !== "p") return ""
    if (tag === "p" && !stripHtmlTags(childrenHtml) && !childrenHtml.includes("<br>")) {
      return ""
    }
    return `<${tag}>${childrenHtml}</${tag}>`
  }

  if (tag === "div" || tag === "section" || tag === "article") {
    const hasBlockChild = Array.from(el.children).some((c) =>
      BLOCK_TAGS.has(c.tagName.toLowerCase()),
    )
    if (hasBlockChild) return childrenHtml
    if (!stripHtmlTags(childrenHtml) && !childrenHtml.includes("<br>")) return ""
    return `<p>${childrenHtml}</p>`
  }

  // Inline wrapper (e.g., <span>): preserve basic inline styles from external sites.
  const style = (el.getAttribute("style") ?? "").toLowerCase()
  let wrapped = childrenHtml
  if (!wrapped) return ""
  if (/font-weight\s*:\s*(bold|[6-9]\d\d)/.test(style)) {
    wrapped = `<strong>${wrapped}</strong>`
  }
  if (/font-style\s*:\s*italic/.test(style)) {
    wrapped = `<em>${wrapped}</em>`
  }
  if (/text-decoration[^;]*underline/.test(style)) {
    wrapped = `<u>${wrapped}</u>`
  }
  if (/text-decoration[^;]*line-through/.test(style)) {
    wrapped = `<s>${wrapped}</s>`
  }
  return wrapped
}

function sanitizeAndNormalizeHtml(rawHtml: string): string {
  if (!rawHtml.trim() || typeof DOMParser === "undefined") return rawHtml
  const doc = new DOMParser().parseFromString(rawHtml, "text/html")
  return Array.from(doc.body.childNodes)
    .map((node) => sanitizeNode(node, false))
    .join("")
    .trim()
}

function plainTextToHtml(text: string): string {
  const normalized = text.replace(/\r\n/g, "\n").trim()
  if (!normalized) return ""
  return normalized
    .split(/\n{2,}/)
    .map((para) => {
      const lines = para.split("\n").map((line) => linkifyTextToHtml(line))
      return `<p>${lines.join("<br>")}</p>`
    })
    .join("")
}

function toInitialEditorHtml(raw: string) {
  const trimmed = raw.trim()
  if (!trimmed) return ""
  if (/<(?:p|h[1-6]|ul|ol|li|blockquote|strong|em|b|i|code|br|div)\b/i.test(trimmed)) {
    return trimmed
  }
  return trimmed
    .split(/\n{2,}/)
    .map((chunk) => {
      const line = chunk.trim()
      if (line.startsWith("### ")) return `<h3>${escapeHtml(line.slice(4))}</h3>`
      if (line.startsWith("## ")) return `<h2>${escapeHtml(line.slice(3))}</h2>`
      if (line.startsWith("# ")) return `<h2>${escapeHtml(line.slice(2))}</h2>`
      if (line.startsWith("> ")) return `<blockquote>${escapeHtml(line.slice(2))}</blockquote>`
      return `<p>${escapeHtml(line).replace(/\n/g, "<br>")}</p>`
    })
    .join("")
}

type FormatKey = "h2" | "h3" | "bold" | "italic" | "quote" | "code" | "ul" | "ol"

export function BlogEditor({ blog }: { blog?: AdminBlogEditor }) {
  const router = useRouter()
  const isEditing = Boolean(blog)

  const [title, setTitle] = useState(blog?.title ?? "")
  const [slug, setSlug] = useState(blog?.slug ?? "")
  const [slugEdited, setSlugEdited] = useState(Boolean(blog?.slug))
  const [shortDescription, setShortDescription] = useState(blog?.shortDescription ?? "")
  const [content, setContent] = useState(blog?.content ?? "")
  const [featuredImage, setFeaturedImage] = useState(blog?.featuredImage ?? "")
  const [featuredPreview, setFeaturedPreview] = useState(blog?.featuredImageUrl ?? "")
  const [category, setCategory] = useState(blog?.category ?? "")
  const [author, setAuthor] = useState(blog?.author ?? "Framing World")
  const [seoTitle, setSeoTitle] = useState(blog?.seoTitle ?? "")
  const [seoDescription, setSeoDescription] = useState(blog?.seoDescription ?? "")
  const [isPublished, setIsPublished] = useState(blog?.isPublished ?? false)

  const [fieldErrors, setFieldErrors] = useState<Record<string, string[] | undefined>>({})
  const [isUploading, setIsUploading] = useState(false)
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)
  const [isSaving, startTransition] = useTransition()
  const editorRef = useRef<HTMLDivElement>(null)
  const [activeFormats, setActiveFormats] = useState<Record<FormatKey, boolean>>({
    h2: false,
    h3: false,
    bold: false,
    italic: false,
    quote: false,
    code: false,
    ul: false,
    ol: false,
  })

  const plainText = stripHtmlTags(content)
  const wordCount = plainText ? plainText.split(/\s+/).length : 0

  useEffect(() => {
    const el = editorRef.current
    if (!el) return
    const initialHtml = toInitialEditorHtml(blog?.content ?? "")
    if (el.innerHTML !== initialHtml) {
      el.innerHTML = initialHtml
    }
    // Initialize editable DOM once on mount / blog change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [blog?.id])

  const refreshActiveFormats = () => {
    const el = editorRef.current
    const sel = window.getSelection()
    if (!el || !sel || sel.rangeCount === 0 || !el.contains(sel.anchorNode)) {
      return
    }

    let node: Node | null = sel.anchorNode
    let inH2 = false
    let inH3 = false
    let inQuote = false
    let inCode = false
    while (node && node !== el) {
      if (node instanceof HTMLElement) {
        const tag = node.tagName.toLowerCase()
        if (tag === "h2") inH2 = true
        if (tag === "h3") inH3 = true
        if (tag === "blockquote") inQuote = true
        if (tag === "code") inCode = true
      }
      node = node.parentNode
    }

    setActiveFormats({
      h2: inH2,
      h3: inH3,
      bold: document.queryCommandState("bold"),
      italic: document.queryCommandState("italic"),
      quote: inQuote,
      code: inCode,
      ul: document.queryCommandState("insertUnorderedList"),
      ol: document.queryCommandState("insertOrderedList"),
    })
  }

  useEffect(() => {
    const onSelectionChange = () => refreshActiveFormats()
    document.addEventListener("selectionchange", onSelectionChange)
    return () => document.removeEventListener("selectionchange", onSelectionChange)
  }, [])

  const syncContent = () => {
    const el = editorRef.current
    if (!el) return
    const html = el.innerHTML
    setContent(stripHtmlTags(html) ? html : "")
  }

  const handlePaste = (event: React.ClipboardEvent<HTMLDivElement>) => {
    event.preventDefault()
    const html = event.clipboardData.getData("text/html")
    const plain = event.clipboardData.getData("text/plain")

    const cleanHtml = html.trim()
      ? sanitizeAndNormalizeHtml(html)
      : plainTextToHtml(plain)

    if (!cleanHtml) return

    const el = editorRef.current
    if (!el) return
    el.focus()

    const inserted = document.execCommand("insertHTML", false, cleanHtml)
    if (!inserted) {
      const sel = window.getSelection()
      if (sel && sel.rangeCount > 0) {
        const range = sel.getRangeAt(0)
        range.deleteContents()
        const fragment = range.createContextualFragment(cleanHtml)
        range.insertNode(fragment)
        range.collapse(false)
      }
    }

    syncContent()
    refreshActiveFormats()
  }

  const applyFormat = (type: FormatKey) => {
    const el = editorRef.current
    if (!el) return
    el.focus()

    const toggleBlock = (tag: "h2" | "h3" | "blockquote", active: boolean) => {
      document.execCommand("formatBlock", false, active ? "<p>" : `<${tag}>`)
    }

    switch (type) {
      case "h2":
        toggleBlock("h2", activeFormats.h2)
        break
      case "h3":
        toggleBlock("h3", activeFormats.h3)
        break
      case "bold":
        document.execCommand("bold")
        break
      case "italic":
        document.execCommand("italic")
        break
      case "quote":
        toggleBlock("blockquote", activeFormats.quote)
        break
      case "code": {
        const sel = window.getSelection()
        if (sel && sel.rangeCount > 0) {
          const range = sel.getRangeAt(0)
          const selectedText = range.toString() || "code"
          const codeEl = document.createElement("code")
          codeEl.textContent = selectedText
          range.deleteContents()
          range.insertNode(codeEl)
          range.setStartAfter(codeEl)
          range.collapse(true)
          sel.removeAllRanges()
          sel.addRange(range)
        }
        break
      }
      case "ul":
        document.execCommand("insertUnorderedList")
        break
      case "ol":
        document.execCommand("insertOrderedList")
        break
    }

    syncContent()
    refreshActiveFormats()
  }

  const handleTitleChange = (value: string) => {
    setTitle(value)
    if (!slugEdited) {
      setSlug(slugify(value))
    }
  }

  const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ""
    if (!file) return

    setIsUploading(true)
    try {
      const uploaded = await uploadBlogImage(file)
      setFeaturedImage(uploaded.objectKey)
      setFeaturedPreview(uploaded.url)
      toast.success("Featured image uploaded.")
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Image upload failed.")
    } finally {
      setIsUploading(false)
    }
  }

  const handleSubmit = (publishOverride?: boolean) => {
    const nextPublished = publishOverride ?? isPublished
    setFieldErrors({})

    const payload = {
      title,
      slug,
      shortDescription,
      content,
      featuredImage: featuredImage.trim() || null,
      category,
      author,
      seoTitle,
      seoDescription,
      isPublished: nextPublished,
    }

    startTransition(async () => {
      const result = isEditing && blog
        ? await updateBlogAction(blog.id, payload)
        : await createBlogAction(payload)

      if (result.status === "error") {
        setFieldErrors(result.fields ?? {})
        toast.error(result.message)
        return
      }

      setIsPublished(nextPublished)
      toast.success(isEditing ? "Blog post updated." : "Blog post created.")
      if (!isEditing) {
        router.push(`/dashboard/blogs/${result.blogId}`)
      } else {
        router.refresh()
      }
    })
  }

  const handleDelete = () => {
    if (!blog) return
    setShowDeleteDialog(false)
    startTransition(async () => {
      const result = await deleteBlogsAction([blog.id])
      if (!result.success) {
        toast.error(result.message)
        return
      }
      toast.success("Blog post deleted.")
      router.push("/dashboard/blogs")
      router.refresh()
    })
  }

  return (
    <main className="min-h-full flex-1 bg-[#f5f5f5] p-4 text-black sm:p-5">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link
              href="/dashboard/blogs"
              className="grid size-9 place-items-center rounded-lg border border-black/15 bg-white text-black transition hover:bg-black/5"
              aria-label="Back to blogs"
            >
              <ArrowLeft className="size-4" />
            </Link>
            <div>
              <h1 className="text-lg font-semibold">
                {isEditing ? "Edit blog post" : "Create blog post"}
              </h1>
              <p className="text-xs text-black/55">
                {isEditing ? `/blogs/news/${slug || blog?.slug}` : "Add a new article for Framing World."}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {isEditing && isPublished ? (
              <Link
                href={`/blogs/news/${slug || blog?.slug}`}
                target="_blank"
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-black/15 bg-white px-3 text-xs font-medium text-black transition hover:bg-black/5"
              >
                <ExternalLink className="size-3.5" /> View live
              </Link>
            ) : null}

            {isEditing ? (
              <button
                type="button"
                disabled={isSaving}
                onClick={() => setShowDeleteDialog(true)}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-red-200 bg-white px-3 text-xs font-semibold text-red-700 transition hover:bg-red-50 disabled:opacity-50"
              >
                <Trash2 className="size-3.5" /> Delete
              </button>
            ) : null}

            <button
              type="button"
              disabled={isSaving || isUploading}
              onClick={() => handleSubmit()}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-black px-4 text-xs font-medium text-white transition hover:bg-black/85 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isSaving ? (
                <LoaderCircle className="size-3.5 animate-spin" />
              ) : (
                <Save className="size-3.5" />
              )}
              {isSaving ? "Saving..." : isEditing ? "Save changes" : "Save blog"}
            </button>
          </div>
        </div>

        <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(280px,1fr)]">
          {/* Main content column */}
          <div className="space-y-4">
            <section className="space-y-4 rounded-xl border border-black/10 bg-white p-4 shadow-sm sm:p-5">
              <div>
                <label htmlFor="blog-title" className="block text-xs font-medium text-black/80">
                  Title <span className="text-red-600">*</span>
                </label>
                <input
                  id="blog-title"
                  value={title}
                  onChange={(e) => handleTitleChange(e.target.value)}
                  placeholder="e.g. How to Choose the Right Frame for Fine Art"
                  className={`${inputClass} mt-1.5`}
                />
                {fieldErrors.title?.[0] ? (
                  <p className="mt-1 text-xs text-red-600">{fieldErrors.title[0]}</p>
                ) : null}
              </div>

              <div>
                <label htmlFor="blog-slug" className="block text-xs font-medium text-black/80">
                  Slug
                </label>
                <div className="mt-1.5 flex items-center overflow-hidden rounded-lg border border-black/15 bg-white focus-within:border-black focus-within:ring-2 focus-within:ring-black/10">
                  <span className="border-r border-black/10 bg-black/[0.03] px-3 py-2 text-xs text-black/55">
                    /blogs/news/
                  </span>
                  <input
                    id="blog-slug"
                    value={slug}
                    onChange={(e) => {
                      setSlugEdited(true)
                      setSlug(e.target.value)
                    }}
                    placeholder="how-to-choose-the-right-frame"
                    className="w-full bg-transparent px-3 py-2 text-sm text-black outline-none"
                  />
                </div>
                {fieldErrors.slug?.[0] ? (
                  <p className="mt-1 text-xs text-red-600">{fieldErrors.slug[0]}</p>
                ) : null}
              </div>

              <div>
                <label
                  htmlFor="blog-short-description"
                  className="block text-xs font-medium text-black/80"
                >
                  Short Description
                </label>
                <textarea
                  id="blog-short-description"
                  rows={3}
                  value={shortDescription}
                  onChange={(e) => setShortDescription(e.target.value)}
                  placeholder="A concise summary shown on the blog listing page..."
                  className={`${inputClass} mt-1.5 resize-y`}
                />
                {fieldErrors.shortDescription?.[0] ? (
                  <p className="mt-1 text-xs text-red-600">{fieldErrors.shortDescription[0]}</p>
                ) : null}
              </div>

              <div>
                <div className="flex items-center justify-between gap-2">
                  <label htmlFor="blog-content" className="block text-xs font-semibold text-black/85">
                    Full Content <span className="text-red-600">*</span>
                  </label>
                  <span className="text-xs text-black/55 tabular-nums">
                    {wordCount} {wordCount === 1 ? "word" : "words"}
                  </span>
                </div>

                <div
                  role="toolbar"
                  aria-label="Text formatting toolbar"
                  className="mt-2 flex flex-wrap items-center gap-1 rounded-xl border border-black/15 bg-white px-2.5 py-1.5"
                >
                  {[
                    { id: "h2" as const, label: "Heading 2", icon: <Heading2 className="size-4" /> },
                    { id: "h3" as const, label: "Heading 3", icon: <Heading3 className="size-4" /> },
                    { id: "bold" as const, label: "Bold", icon: <Bold className="size-4" /> },
                    { id: "italic" as const, label: "Italic", icon: <Italic className="size-4" /> },
                    { id: "quote" as const, label: "Quote", icon: <Quote className="size-4" /> },
                    { id: "code" as const, label: "Code", icon: <Code className="size-4" /> },
                    { id: "ul" as const, label: "Bullet list", icon: <List className="size-4" /> },
                    { id: "ol" as const, label: "Numbered list", icon: <ListOrdered className="size-4" /> },
                  ].map((btn) => {
                    const isActive = activeFormats[btn.id]
                    return (
                      <button
                        key={btn.id}
                        type="button"
                        title={btn.label}
                        aria-label={btn.label}
                        aria-pressed={isActive}
                        onMouseDown={(e) => {
                          e.preventDefault()
                          applyFormat(btn.id)
                        }}
                        className={`grid size-8 place-items-center rounded-lg transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black/20 ${
                          isActive
                            ? "bg-black text-white"
                            : "text-black/75 hover:bg-black/[0.06] hover:text-black"
                        }`}
                      >
                        {btn.icon}
                      </button>
                    )
                  })}
                </div>

                <div className="relative mt-2.5">
                  {!plainText ? (
                    <span className="pointer-events-none absolute left-4 top-3 select-none text-sm text-black/40">
                      Write or paste article content here...
                    </span>
                  ) : null}
                  <div
                    ref={editorRef}
                    id="blog-content"
                    contentEditable
                    suppressContentEditableWarning
                    role="textbox"
                    aria-multiline="true"
                    aria-label="Full Content"
                    onInput={syncContent}
                    onPaste={handlePaste}
                    onKeyUp={refreshActiveFormats}
                    onMouseUp={refreshActiveFormats}
                    className="min-h-[280px] w-full resize-y overflow-auto rounded-xl border border-black/15 bg-white px-4 py-3 text-sm leading-relaxed text-black outline-none transition focus:border-black focus:ring-2 focus:ring-black/10 [&_a]:text-blue-700 [&_a]:underline [&_blockquote]:my-3 [&_blockquote]:border-l-2 [&_blockquote]:border-black/30 [&_blockquote]:pl-4 [&_blockquote]:italic [&_blockquote]:text-black/75 [&_code]:rounded [&_code]:bg-black/[0.06] [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-[13px] [&_h1]:mt-4 [&_h1]:mb-2 [&_h1]:font-heading [&_h1]:text-3xl [&_h1]:font-bold [&_h2]:mt-4 [&_h2]:mb-2 [&_h2]:font-heading [&_h2]:text-2xl [&_h2]:font-semibold [&_h3]:mt-3 [&_h3]:mb-1.5 [&_h3]:font-heading [&_h3]:text-xl [&_h3]:font-semibold [&_ol]:my-2 [&_ol]:list-decimal [&_ol]:pl-6 [&_p]:my-1.5 [&_s]:line-through [&_u]:underline [&_ul]:my-2 [&_ul]:list-disc [&_ul]:pl-6"
                  />
                </div>
                {fieldErrors.content?.[0] ? (
                  <p className="mt-1 text-xs text-red-600">{fieldErrors.content[0]}</p>
                ) : null}
              </div>
            </section>

            {/* SEO Card */}
            <section className="space-y-4 rounded-xl border border-black/10 bg-white p-4 shadow-sm sm:p-5">
              <div>
                <h2 className="text-sm font-semibold text-black">SEO Metadata</h2>
                <p className="mt-0.5 text-xs text-black/55">
                  Search engine title and description for this article.
                </p>
              </div>

              <div>
                <label htmlFor="blog-seo-title" className="block text-xs font-medium text-black/80">
                  SEO Title
                </label>
                <input
                  id="blog-seo-title"
                  value={seoTitle}
                  onChange={(e) => setSeoTitle(e.target.value)}
                  placeholder={title || "Defaults to blog title"}
                  className={`${inputClass} mt-1.5`}
                />
              </div>

              <div>
                <label
                  htmlFor="blog-seo-description"
                  className="block text-xs font-medium text-black/80"
                >
                  SEO Description
                </label>
                <textarea
                  id="blog-seo-description"
                  rows={3}
                  value={seoDescription}
                  onChange={(e) => setSeoDescription(e.target.value)}
                  placeholder={shortDescription || "Defaults to short description"}
                  className={`${inputClass} mt-1.5 resize-y`}
                />
              </div>
            </section>
          </div>

          {/* Sidebar settings column */}
          <div className="space-y-4">
            <section className="space-y-4 rounded-xl border border-black/10 bg-white p-4 shadow-sm sm:p-5">
              <h2 className="text-sm font-semibold text-black">Publishing & Details</h2>

              <div>
                <label htmlFor="blog-status" className="block text-xs font-medium text-black/80">
                  Status
                </label>
                <select
                  id="blog-status"
                  value={isPublished ? "published" : "draft"}
                  onChange={(e) => setIsPublished(e.target.value === "published")}
                  className={`${inputClass} mt-1.5`}
                >
                  <option value="draft">Draft (hidden from public site)</option>
                  <option value="published">Published (live on /blogs/news)</option>
                </select>
              </div>

              <div>
                <label htmlFor="blog-category" className="block text-xs font-medium text-black/80">
                  Category
                </label>
                <input
                  id="blog-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  placeholder="e.g. Custom Framing, Interior Design"
                  className={`${inputClass} mt-1.5`}
                />
              </div>

              <div>
                <label htmlFor="blog-author" className="block text-xs font-medium text-black/80">
                  Author
                </label>
                <input
                  id="blog-author"
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                  placeholder="Framing World"
                  className={`${inputClass} mt-1.5`}
                />
              </div>
            </section>

            <section className="space-y-3 rounded-xl border border-black/10 bg-white p-4 shadow-sm sm:p-5">
              <h2 className="text-sm font-semibold text-black">Featured Image</h2>

              <div className="relative aspect-[3/2] w-full overflow-hidden rounded-lg border border-dashed border-black/20 bg-[#f8f8f8]">
                {featuredPreview ? (
                  <Image
                    src={featuredPreview}
                    alt={title || "Featured image preview"}
                    fill
                    sizes="360px"
                    className="object-cover"
                  />
                ) : (
                  <div className="flex size-full flex-col items-center justify-center gap-1.5 text-black/45">
                    <ImagePlus className="size-6" />
                    <span className="text-xs">No featured image</span>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <label className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-black/15 bg-white px-3 text-xs font-medium text-black transition hover:bg-black/5">
                  {isUploading ? (
                    <LoaderCircle className="size-3.5 animate-spin" />
                  ) : (
                    <UploadCloud className="size-3.5" />
                  )}
                  {isUploading ? "Uploading..." : featuredPreview ? "Replace image" : "Upload image"}
                  <input
                    type="file"
                    accept="image/avif,image/jpeg,image/png,image/webp"
                    disabled={isUploading}
                    onChange={handleImageUpload}
                    className="sr-only"
                  />
                </label>

                {featuredPreview ? (
                  <button
                    type="button"
                    onClick={() => {
                      setFeaturedImage("")
                      setFeaturedPreview("")
                    }}
                    className="inline-flex h-9 items-center gap-1 rounded-lg border border-red-200 px-3 text-xs font-medium text-red-700 transition hover:bg-red-50"
                  >
                    Remove
                  </button>
                ) : null}
              </div>

              <div>
                <label
                  htmlFor="blog-featured-url"
                  className="block text-[11px] font-medium text-black/60"
                >
                  Or paste image path / URL
                </label>
                <input
                  id="blog-featured-url"
                  value={featuredImage}
                  onChange={(e) => {
                    const val = e.target.value
                    setFeaturedImage(val)
                    setFeaturedPreview(
                      val.startsWith("http") || val.startsWith("/") ? val : "",
                    )
                  }}
                  placeholder="/images/blog/..."
                  className={`${inputClass} mt-1 text-xs`}
                />
              </div>
            </section>
          </div>
        </div>
      </div>

      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this blog post?</AlertDialogTitle>
            <AlertDialogDescription>
              This permanently removes &ldquo;{title || "this post"}&rdquo; from the database and
              public website.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-red-600 text-white hover:bg-red-700"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </main>
  )
}
