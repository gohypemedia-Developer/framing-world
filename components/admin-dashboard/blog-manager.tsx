"use client"

import Image from "next/image"
import Link from "next/link"
import { useMemo, useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import {
  ExternalLink,
  FileText,
  Globe,
  LoaderCircle,
  Pencil,
  Plus,
  Search,
  Trash2,
} from "lucide-react"
import { toast } from "sonner"

import {
  deleteBlogsAction,
  toggleBlogPublishedAction,
} from "@/app/actions/blogs"
import {
  DashboardPagination,
  paginate,
} from "@/components/admin-dashboard/dashboard-pagination"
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
import type { AdminBlogListItem } from "@/lib/server/dal/blogs"

const DATE_FORMAT = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  year: "numeric",
})

function formatDate(iso: string | null) {
  if (!iso) return "—"
  const date = new Date(iso)
  return Number.isNaN(date.getTime()) ? "—" : DATE_FORMAT.format(date)
}

function StatusBadge({ isPublished }: { isPublished: boolean }) {
  return (
    <span
      className={`inline-flex rounded-full px-2 py-1 text-[11px] font-semibold ${
        isPublished
          ? "bg-emerald-100 text-emerald-900"
          : "bg-black/[0.06] text-black/60"
      }`}
    >
      {isPublished ? "Published" : "Draft"}
    </span>
  )
}

export function BlogManager({
  initialBlogs,
}: {
  initialBlogs: AdminBlogListItem[]
}) {
  const router = useRouter()
  const [query, setQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState<"all" | "published" | "draft">("all")
  const [categoryFilter, setCategoryFilter] = useState<string>("all")
  const [page, setPage] = useState(1)
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [blogsToDelete, setBlogsToDelete] = useState<string[] | null>(null)
  const [togglingId, setTogglingId] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  const categories = useMemo(() => {
    const set = new Set<string>()
    initialBlogs.forEach((b) => {
      if (b.category.trim()) set.add(b.category.trim())
    })
    return [...set].sort((a, b) => a.localeCompare(b))
  }, [initialBlogs])

  const normalizedQuery = query.trim().toLowerCase()
  const visibleBlogs = useMemo(
    () =>
      initialBlogs.filter((blog) => {
        if (statusFilter === "published" && !blog.isPublished) return false
        if (statusFilter === "draft" && blog.isPublished) return false
        if (categoryFilter !== "all" && blog.category.trim() !== categoryFilter) return false
        if (!normalizedQuery) return true
        return [blog.title, blog.slug, blog.shortDescription, blog.category, blog.author]
          .filter(Boolean)
          .some((val) => val.toLowerCase().includes(normalizedQuery))
      }),
    [initialBlogs, statusFilter, categoryFilter, normalizedQuery],
  )

  const paginated = paginate(visibleBlogs, page, 20)
  const visibleIdSet = new Set(visibleBlogs.map((b) => b.id))
  const selectedVisibleCount = selectedIds.filter((id) => visibleIdSet.has(id)).length
  const allVisibleSelected =
    visibleBlogs.length > 0 && selectedVisibleCount === visibleBlogs.length

  const toggleSelect = (id: string) => {
    setSelectedIds((cur) =>
      cur.includes(id) ? cur.filter((item) => item !== id) : [...cur, id],
    )
  }

  const toggleAllVisible = () => {
    setSelectedIds((cur) => {
      const next = new Set(cur)
      if (allVisibleSelected) {
        visibleBlogs.forEach((b) => next.delete(b.id))
      } else {
        visibleBlogs.forEach((b) => next.add(b.id))
      }
      return [...next]
    })
  }

  const handleTogglePublished = (blog: AdminBlogListItem) => {
    const nextState = !blog.isPublished
    setTogglingId(blog.id)
    startTransition(async () => {
      const result = await toggleBlogPublishedAction(blog.id, nextState)
      setTogglingId(null)
      if (!result.success) {
        toast.error(result.message)
        return
      }
      toast.success(nextState ? "Blog published." : "Blog moved to draft.")
      router.refresh()
    })
  }

  const confirmDelete = () => {
    if (!blogsToDelete?.length) return
    const ids = blogsToDelete
    setBlogsToDelete(null)
    startTransition(async () => {
      const result = await deleteBlogsAction(ids)
      if (!result.success) {
        toast.error(result.message)
        return
      }
      setSelectedIds((cur) => cur.filter((id) => !ids.includes(id)))
      toast.success(
        result.count === 1 ? "Blog post deleted." : `${result.count} blog posts deleted.`,
      )
      router.refresh()
    })
  }

  return (
    <main className="min-h-full flex-1 bg-[#f5f5f5] p-4 text-black sm:p-5">
      <div className="w-full">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="flex items-center gap-2 text-lg font-semibold">
              <FileText className="size-4" /> Blogs
            </h1>
            <p className="mt-1 text-xs text-black/55">
              Create, edit, publish and manage articles shown on Framing World.
            </p>
          </div>
          <Link
            href="/dashboard/blogs/new"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-black px-3 text-xs font-medium text-white transition hover:bg-black/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-2"
          >
            <Plus className="size-3.5" /> Add blog
          </Link>
        </div>

        <section className="mt-4 overflow-hidden rounded-xl border border-black/10 bg-white shadow-sm">
          <div className="flex flex-wrap items-center gap-3 border-b border-black/10 px-4 py-3">
            <label className="flex h-9 min-w-52 flex-1 items-center gap-2 rounded-lg border border-black/15 bg-white px-3 text-sm text-black/50 transition focus-within:border-black focus-within:ring-2 focus-within:ring-black/10">
              <Search className="size-4 shrink-0" />
              <input
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value)
                  setPage(1)
                }}
                aria-label="Search blogs"
                placeholder="Search by title, slug, category, author..."
                className="w-full bg-transparent text-xs text-black outline-none placeholder:text-black/45"
              />
            </label>

            <select
              aria-label="Filter by status"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value as "all" | "published" | "draft")
                setPage(1)
              }}
              className="h-9 rounded-lg border border-black/15 bg-white px-3 text-xs text-black outline-none transition focus:border-black"
            >
              <option value="all">All statuses</option>
              <option value="published">Published</option>
              <option value="draft">Draft</option>
            </select>

            <select
              aria-label="Filter by category"
              value={categoryFilter}
              onChange={(e) => {
                setCategoryFilter(e.target.value)
                setPage(1)
              }}
              className="h-9 rounded-lg border border-black/15 bg-white px-3 text-xs text-black outline-none transition focus:border-black"
            >
              <option value="all">All categories</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>

            {selectedIds.length ? (
              <button
                type="button"
                disabled={isPending}
                onClick={() => setBlogsToDelete(selectedIds)}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-red-200 px-3 text-xs font-semibold text-red-700 transition hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Trash2 className="size-3.5" /> Delete {selectedIds.length}
              </button>
            ) : null}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[880px] border-collapse text-left text-xs">
              <thead className="bg-black/[0.025] text-black/65">
                <tr>
                  <th className="w-12 border-b border-black/10 px-3 py-2.5 font-medium">
                    <input
                      type="checkbox"
                      checked={allVisibleSelected}
                      onChange={toggleAllVisible}
                      aria-label="Select all visible blogs"
                      className="size-4 rounded accent-black"
                    />
                  </th>
                  <th className="border-b border-black/10 px-3 py-2.5 font-medium">Blog Post</th>
                  <th className="w-36 border-b border-black/10 px-3 py-2.5 font-medium">Category</th>
                  <th className="w-36 border-b border-black/10 px-3 py-2.5 font-medium">Author</th>
                  <th className="w-28 border-b border-black/10 px-3 py-2.5 font-medium">Status</th>
                  <th className="w-28 border-b border-black/10 px-3 py-2.5 font-medium">Updated</th>
                  <th className="w-40 border-b border-black/10 px-3 py-2.5 text-right font-medium">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {paginated.pageItems.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-12 text-center text-xs text-black/55">
                      {initialBlogs.length === 0
                        ? "No blog posts yet. Click \"Add blog\" to create your first article."
                        : "No blog posts match your search or filters."}
                    </td>
                  </tr>
                ) : (
                  paginated.pageItems.map((blog) => (
                    <tr key={blog.id} className="border-b border-black/5 transition hover:bg-black/[0.02]">
                      <td className="px-3 py-3 align-middle">
                        <input
                          type="checkbox"
                          checked={selectedIds.includes(blog.id)}
                          onChange={() => toggleSelect(blog.id)}
                          aria-label={`Select ${blog.title}`}
                          className="size-4 rounded accent-black"
                        />
                      </td>
                      <td className="px-3 py-3 align-middle">
                        <div className="flex items-center gap-3">
                          <div className="relative size-11 shrink-0 overflow-hidden rounded-md border border-black/10 bg-[#f7f7f7]">
                            {blog.featuredImageUrl ? (
                              <Image
                                src={blog.featuredImageUrl}
                                alt={blog.title}
                                fill
                                sizes="44px"
                                className="object-cover"
                              />
                            ) : (
                              <div className="grid size-full place-items-center text-black/30">
                                <FileText className="size-4" />
                              </div>
                            )}
                          </div>
                          <div className="min-w-0">
                            <Link
                              href={`/dashboard/blogs/${blog.id}`}
                              className="block truncate font-medium text-black hover:underline"
                            >
                              {blog.title}
                            </Link>
                            <p className="mt-0.5 truncate text-[11px] text-black/50">
                              /blogs/news/{blog.slug}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-3 align-middle text-black/75">
                        {blog.category || "—"}
                      </td>
                      <td className="px-3 py-3 align-middle text-black/75">
                        {blog.author || "Framing World"}
                      </td>
                      <td className="px-3 py-3 align-middle">
                        <StatusBadge isPublished={blog.isPublished} />
                      </td>
                      <td className="px-3 py-3 align-middle text-black/60 tabular-nums">
                        {formatDate(blog.updatedAt)}
                      </td>
                      <td className="px-3 py-3 align-middle">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            disabled={isPending && togglingId === blog.id}
                            onClick={() => handleTogglePublished(blog)}
                            title={blog.isPublished ? "Unpublish" : "Publish"}
                            className="inline-flex h-7 items-center gap-1 rounded-md border border-black/15 px-2 text-[11px] font-medium text-black/80 transition hover:bg-black/5 disabled:opacity-50"
                          >
                            {isPending && togglingId === blog.id ? (
                              <LoaderCircle className="size-3 animate-spin" />
                            ) : (
                              <Globe className="size-3" />
                            )}
                            {blog.isPublished ? "Unpublish" : "Publish"}
                          </button>

                          {blog.isPublished ? (
                            <Link
                              href={`/blogs/news/${blog.slug}`}
                              target="_blank"
                              aria-label={`View ${blog.title} on site`}
                              title="View on site"
                              className="grid size-7 place-items-center rounded-md border border-black/15 text-black/70 transition hover:bg-black/5 hover:text-black"
                            >
                              <ExternalLink className="size-3.5" />
                            </Link>
                          ) : null}

                          <Link
                            href={`/dashboard/blogs/${blog.id}`}
                            aria-label={`Edit ${blog.title}`}
                            title="Edit"
                            className="grid size-7 place-items-center rounded-md border border-black/15 text-black/70 transition hover:bg-black/5 hover:text-black"
                          >
                            <Pencil className="size-3.5" />
                          </Link>

                          <button
                            type="button"
                            disabled={isPending}
                            onClick={() => setBlogsToDelete([blog.id])}
                            aria-label={`Delete ${blog.title}`}
                            title="Delete"
                            className="grid size-7 place-items-center rounded-md border border-red-200 text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                          >
                            <Trash2 className="size-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <DashboardPagination
            page={paginated.currentPage}
            totalItems={visibleBlogs.length}
            pageSize={20}
            onPageChange={setPage}
          />
        </section>
      </div>

      <AlertDialog
        open={Boolean(blogsToDelete?.length)}
        onOpenChange={(open) => {
          if (!open) setBlogsToDelete(null)
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {blogsToDelete?.length === 1
                ? "Delete blog post?"
                : `Delete ${blogsToDelete?.length ?? 0} blog posts?`}
            </AlertDialogTitle>
            <AlertDialogDescription>
              This permanently removes the selected blog post(s) from the database and the public
              website.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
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
