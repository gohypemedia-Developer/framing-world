import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"

import { ContentImage, RichBlocks } from "@/components/content/RichBlocks"
import { contentToBlocks, formatArticleDate, getBlogArticle, listBlogArticles, type BlogArticle } from "@/lib/framingworld-content"
import { getPublishedBlogBySlugFromDb, listPublishedBlogsFromDb, type PublicBlogPost } from "@/lib/server/dal/blogs"
import { ARTICLE_SEO, buildSeoMetadata } from "@/lib/seo/excel-seo"

function isHtmlContent(value: string) {
  return /<(?:p|h[1-6]|ul|ol|li|blockquote|strong|em|b|i|code|br|div)\b/i.test(value)
}

function sanitizeBlogHtml(html: string) {
  return html
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "")
    .replace(/\son\w+=(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "")
}

function toBlogArticle(post: PublicBlogPost): BlogArticle & { htmlContent?: string } {
  const isHtml = isHtmlContent(post.content)
  return {
    slug: post.slug,
    title: post.title,
    sourceUrl: `/blogs/news/${post.slug}`,
    publishedAt: post.publishedAt,
    dateLabel: null,
    author: post.author,
    metaTitle: post.seoTitle || post.title,
    metaDescription: post.seoDescription || post.shortDescription,
    excerpt: post.shortDescription || post.content.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().slice(0, 180),
    image: post.featuredImageUrl,
    coverInBody: false,
    blocks: isHtml ? [] : contentToBlocks(post.content),
    htmlContent: isHtml ? sanitizeBlogHtml(post.content) : undefined,
    category: post.category,
  }
}

export const dynamic = "force-dynamic"

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const dbPost = await getPublishedBlogBySlugFromDb(slug)
  const article = dbPost ? toBlogArticle(dbPost) : getBlogArticle(slug)
  if (!article) return { title: "Article Not Found | Framing World" }

  const excelSeo = ARTICLE_SEO[article.slug]
  if (excelSeo) {
    return buildSeoMetadata(`/blogs/news/${article.slug}`, excelSeo, {
      openGraph: {
        type: "article",
        title: excelSeo.title,
        description: excelSeo.description,
        publishedTime: article.publishedAt ?? undefined,
        images: article.image ? [{ url: article.image }] : undefined,
      },
    })
  }

  return {
    title: `${article.metaTitle || article.title} | Framing World`,
    description: article.metaDescription || article.excerpt,
    alternates: { canonical: `/blogs/news/${article.slug}` },
    openGraph: {
      type: "article",
      title: article.title,
      description: article.metaDescription || article.excerpt,
      publishedTime: article.publishedAt ?? undefined,
      images: article.image ? [{ url: article.image }] : undefined,
    },
  }
}

export default async function BlogArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const [dbPost, dbPosts] = await Promise.all([
    getPublishedBlogBySlugFromDb(slug),
    listPublishedBlogsFromDb(),
  ])
  const article = dbPost ? toBlogArticle(dbPost) : getBlogArticle(slug)
  if (!article) notFound()

  const dbArticles = dbPosts.map(toBlogArticle)
  const dbSlugs = new Set(dbArticles.map((a) => a.slug))
  const all = [...dbArticles, ...listBlogArticles().filter((a) => !dbSlugs.has(a.slug))]
  const position = all.findIndex((item) => item.slug === article.slug)
  // The three next-older articles (wrapping round at the end of the list).
  const more = [1, 2, 3].map((offset) => all[(position + offset) % all.length]).filter((item) => item.slug !== article.slug)

  return (
    <main className="flex-1 bg-white text-black">
      <article className="mx-auto w-full max-w-[860px] px-4 pb-16 pt-12 sm:px-6 lg:pb-24 lg:pt-16">

        <h1 className="font-heading text-[28px] leading-[1.2] text-black sm:text-[40px]">{article.title}</h1>
        <p className="mt-4 text-[13px] font-medium uppercase leading-[1.4] tracking-[0.12em] text-ink-600">
          {formatArticleDate(article)} · {article.author}{article.category ? ` · ${article.category}` : ""}
        </p>

        {article.image && !article.coverInBody ? (
          <div className="mt-8 overflow-hidden bg-brand-cream">
            <ContentImage src={article.image} alt={article.title} sizes="(max-width: 900px) 100vw, 860px" priority />
          </div>
        ) : null}

        {"htmlContent" in article && article.htmlContent ? (
          <div
            className="mt-8 space-y-4 text-[16px] leading-[1.75] text-ink-800 [&_a]:text-brand-cta [&_a]:underline [&_a]:underline-offset-4 [&_blockquote]:my-6 [&_blockquote]:border-l-2 [&_blockquote]:border-black/25 [&_blockquote]:pl-5 [&_blockquote]:italic [&_blockquote]:text-ink-700 [&_code]:rounded [&_code]:bg-black/[0.06] [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-[14px] [&_h1]:mt-8 [&_h1]:mb-3 [&_h1]:font-heading [&_h1]:text-[32px] [&_h1]:leading-[1.2] [&_h1]:text-black [&_h2]:mt-8 [&_h2]:mb-3 [&_h2]:font-heading [&_h2]:text-[26px] [&_h2]:leading-[1.25] [&_h2]:text-black [&_h3]:mt-6 [&_h3]:mb-2 [&_h3]:font-heading [&_h3]:text-[21px] [&_h3]:leading-[1.3] [&_h3]:text-black [&_ol]:my-4 [&_ol]:list-decimal [&_ol]:space-y-1.5 [&_ol]:pl-6 [&_p]:my-3 [&_s]:line-through [&_u]:underline [&_ul]:my-4 [&_ul]:list-disc [&_ul]:space-y-1.5 [&_ul]:pl-6"
            dangerouslySetInnerHTML={{ __html: article.htmlContent }}
          />
        ) : (
          <RichBlocks blocks={article.blocks} className="mt-8" imageSizes="(max-width: 900px) 100vw, 860px" />
        )}
      </article>

      {more.length > 0 ? (
        <section className="border-t border-black/15 bg-brand-cream">
          <div className="mx-auto w-full max-w-[1440px] px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
            <h2 className="type-title text-center">You may also like</h2>
            <ul className="mt-10 grid gap-8 sm:grid-cols-3">
              {more.map((item) => (
                <li key={item.slug}>
                  <Link href={`/blogs/news/${item.slug}`} className="group block">
                    <div className="hover-zoom relative aspect-[3/2] overflow-hidden bg-white">
                      {item.image ? (
                        <ContentImage
                          src={item.image}
                          alt={item.title}
                          sizes="(max-width: 640px) 100vw, 33vw"
                          className="absolute inset-0 h-full object-cover"
                        />
                      ) : null}
                    </div>
                    <p className="mt-4 text-[12px] font-medium uppercase leading-[1.4] tracking-[0.12em] text-ink-600">
                      {formatArticleDate(item)}
                    </p>
                    <h3 className="mt-2 font-heading text-[19px] leading-[1.3] text-black transition-colors group-hover:text-brand-cta">
                      {item.title}
                    </h3>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}
    </main>
  )
}
