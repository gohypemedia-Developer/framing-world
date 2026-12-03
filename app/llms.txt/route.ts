import { listBlogArticles } from "@/lib/framingworld-content"
import { listSeoEntries } from "@/lib/server/dal/seo"
import { listPublishedCollectionsWithImages } from "@/lib/store/catalog"
import { getSiteUrl } from "@/lib/store/site"

export const dynamic = "force-dynamic"

/**
 * /llms.txt: a plain-text guide to the site for AI answer engines
 * (https://llmstxt.org). Collections come from the database, so new ones
 * appear here automatically.
 */
export async function GET() {
  const site = getSiteUrl()

  let collections: Array<{ slug: string; title: string }>
  try {
    collections = (await listSeoEntries()).collections
  } catch {
    collections = await listPublishedCollectionsWithImages()
  }

  const guides = listBlogArticles().slice(0, 8)
  const link = (path: string, label: string, note?: string) =>
    `- [${label}](${site}${path})${note ? `: ${note}` : ""}`

  const body = [
    "# Framing World",
    "",
    "> Framing World is a custom framing and printing studio in New Delhi, India, founded in 2005 by Kuldeep Sharma. It offers custom photo and art framing, archival and fine art printing, Diasec and face mounting, mount cutting, frame mouldings and ready to hang wall art, with online ordering and delivery across India.",
    "",
    "Contact: D-96, Okhla Industrial Area Phase 1, New Delhi 110020, India. Phone +91 9818040566. WhatsApp +91 9810828566. Email framingworld@gmail.com. Open Monday to Saturday, 10am to 7pm.",
    "",
    "## Services",
    "",
    link("/services", "All services"),
    link("/pages/printing-services", "Printing services", "photo and fine art printing"),
    link("/pages/archivalprinting", "Archival printing", "museum grade archival prints"),
    link("/pages/diasec-mounting", "Diasec and face mounting", "acrylic face mounted prints"),
    link("/pages/mountcuttingservice", "Mount cutting", "custom mountboard cutting for artwork"),
    link("/products/custom-mount-board", "Custom mount board", "made-to-measure mount boards, priced online"),
    link("/products/custom-stretcher", "Custom canvas stretcher", "stretchers built to size"),
    link("/papers", "Printing papers", "archival and non-archival paper finishes"),
    link("/quote", "Request a quote", "custom framing, mouldings and trade enquiries"),
    link("/pages/gallery", "Gallery", "examples of framing work"),
    "",
    "## Shop",
    "",
    link("/collections/shop", "All products"),
    ...collections
      .filter((collection) => collection.slug !== "shop")
      .map((collection) => link(`/collections/${collection.slug}`, collection.title)),
    "",
    "## Help",
    "",
    link("/pages/about-us", "About Framing World"),
    link("/pages/faqs", "FAQs", "ordering, shipping, returns and photo uploads"),
    link("/returns-policy", "Shipping and returns"),
    link("/size-guide", "Size guide"),
    link("/contact", "Contact"),
    "",
    "## Guides",
    "",
    link("/blogs/news", "Blog", "framing, printing and wall decor guides"),
    ...guides.map((article) => link(`/blogs/news/${article.slug}`, article.title)),
    "",
    "## Optional",
    "",
    link("/privacy", "Privacy policy"),
    link("/terms", "Terms and conditions"),
    "",
  ].join("\n")

  return new Response(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=3600",
    },
  })
}
