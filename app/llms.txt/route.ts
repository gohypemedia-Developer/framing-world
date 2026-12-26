import { listBlogArticles } from "@/lib/framingworld-content"
import { listSeoEntries, type SeoBlogEntry } from "@/lib/server/dal/seo"
import { listPublishedCollectionsWithImages } from "@/lib/store/catalog"
import { getSiteUrl } from "@/lib/store/site"

export const dynamic = "force-dynamic"

/**
 * /llms.txt: a plain-text guide to the site for AI answer engines
 * (https://llmstxt.org). Collections and published blogs come from the
 * database, so new ones appear here automatically.
 */
export async function GET() {
  const site = getSiteUrl()

  let collections: Array<{ slug: string; title: string }>
  let dbBlogs: SeoBlogEntry[] = []
  try {
    const seo = await listSeoEntries()
    collections = seo.collections
    dbBlogs = seo.blogs
  } catch {
    collections = await listPublishedCollectionsWithImages()
  }

  const staticGuides = listBlogArticles()
  const dbSlugs = new Set(dbBlogs.map((b) => b.slug))
  const guides = [
    ...dbBlogs.map((b) => ({ slug: b.slug, title: b.title })),
    ...staticGuides
      .filter((a) => !dbSlugs.has(a.slug))
      .map((a) => ({ slug: a.slug, title: a.title })),
  ].slice(0, 8)

  const link = (path: string, label: string, note?: string) =>
    `- [${label}](${site}${path})${note ? `: ${note}` : ""}`

  const body = [
    "# Framing World",
    "",
    "> Framing World is a custom framing and fine art printing studio in New Delhi, India. It sells custom photo frames, imported wooden frames, wall gallery sets, fine art prints, UV prints and frame mouldings online, and offers archival printing, Diasec and face mounting, gold leaf, mount cutting and canvas stretching from its Delhi studio.",
    "",
    "- Business name: Framing World",
    "- Address: D-96, Okhla Industrial Area Phase 1, New Delhi 110020, India",
    "- Phone: +91 9818040566",
    "- WhatsApp: +91 9818040566",
    "- Email: framingworld@gmail.com",
    "- Hours: Monday to Saturday, 10am to 7pm",
    "- Founder: Mr. Kuldeep Sharma",
    "",
    "## Shop",
    "",
    link("/collections/shop", "All products", "Every frame, print and moulding, with made to measure sizing"),
    ...collections
      .filter((collection) => collection.slug !== "shop")
      .map((collection) => link(`/collections/${collection.slug}`, collection.title)),
    "",
    "## Services",
    "",
    link("/services", "All services", "Overview of framing and printing services in Delhi"),
    link("/pages/printing-services", "Printing services", "Photo and art printing"),
    link("/pages/archivalprinting", "Archival printing", "Museum grade archival and giclee printing"),
    link("/pages/diasec-mounting", "Diasec and face mounting", "Acrylic face mounting for photographs and art"),
    link("/pages/premium-gold-printing", "Premium gold leaf", "Gold leaf finishing"),
    link("/pages/mountcuttingservice", "Mount cutting", "Custom mount board cutting"),
    link("/products/custom-mount-board", "Custom mount board", "Order a mount board to size"),
    link("/products/custom-stretcher", "Custom stretcher", "Order a canvas stretcher to size"),
    link("/products/canvas-printing", "Canvas printing", "Canvas prints in custom sizes"),
    link("/quote", "Request a quote", "Bulk and custom orders"),
    "",
    "## Help",
    "",
    link("/pages/about-us", "About us", "Company background"),
    link("/contact", "Contact", "Address, phone, WhatsApp and email"),
    link("/pages/faqs", "FAQs", "Common questions on orders and framing"),
    link("/size-guide", "Size guide", "How to choose frame and print sizes"),
    link("/papers", "Printing papers", "Paper options for prints"),
    link("/returns-policy", "Returns policy", "Returns and exchanges"),
    link("/pages/gallery", "Gallery", "Photos of completed work"),
    "",
    "## Guides",
    "",
    link("/blogs/news", "Blog", "Articles on framing, printing and wall decor"),
    ...guides.map((article) => link(`/blogs/news/${article.slug}`, article.title)),
    "",
    "## Optional",
    "",
    link("/privacy", "Privacy policy"),
    link("/terms", "Terms and conditions"),
    "",
    "## Full URL list",
    "",
    link("/sitemap.xml", "XML sitemap"),
    "",
  ].join("\n")

  return new Response(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=3600",
    },
  })
}
