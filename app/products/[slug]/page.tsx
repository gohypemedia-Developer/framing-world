import type { Metadata } from "next"
import Image from "next/image"
import { notFound } from "next/navigation"

import { ProductGallery } from "@/components/product/ProductGallery"
import { ProductHighlightsSection } from "@/components/product/ProductHighlightsSection"
import { RecentlyViewed } from "@/components/product/RecentlyViewed"
import { ProductSummary } from "@/components/product/ProductSummary"
import { YouMayAlsoLikeSection } from "@/components/product/YouMayAlsoLikeSection"
import { getProductBySlug, listPublishedProducts } from "@/lib/store/catalog"
import { buildSeoMetadata, PRODUCT_SEO } from "@/lib/seo/excel-seo"

export const dynamic = "force-dynamic"

type PageProps = {
  params: Promise<{ slug: string }>
}

async function loadProduct({ params }: PageProps) {
  const { slug } = await params
  return getProductBySlug(slug)
}

export async function generateMetadata(props: PageProps): Promise<Metadata> {
  const { slug } = await props.params
  const product = await getProductBySlug(slug)

  if (!product) {
    return {
      title: "Product Not Found",
    }
  }

  const excelSeo = !product.isDraft ? PRODUCT_SEO[slug] : undefined
  if (excelSeo) {
    return buildSeoMetadata(`/products/${slug}`, excelSeo, {
      openGraph: product.gallery?.[0]?.src
        ? { images: [{ url: product.gallery[0].src }] }
        : undefined,
    })
  }

  return {
    title: product.seoTitle || `${product.title} | Framing World`,
    description: product.seoDescription || product.description?.slice(0, 160) || `Buy ${product.title} at Framing World`,
    // Draft previews must never be indexed.
    ...(product.isDraft ? { robots: { index: false, follow: false } } : {}),
  }
}

export default async function Page(props: PageProps) {
  const product = await loadProduct(props)

  if (!product) {
    notFound()
  }

  const publishedProducts = product.isDraft ? [] : await listPublishedProducts()
  const hoverBySlug = Object.fromEntries(
    publishedProducts
      .filter((p) => p.gallery && p.gallery.length > 1 && p.gallery[1] && p.gallery[1] !== p.gallery[0])
      .map((p) => [p.slug, p.gallery![1]]),
  )
  const liveBySlug = Object.fromEntries(
    publishedProducts.map((p) => {
      const image = p.image || p.gallery?.[0] || ""
      const altImage =
        p.gallery && p.gallery.length > 1 && p.gallery[1] && p.gallery[1] !== image ? p.gallery[1] : ""
      return [
        p.slug,
        {
          id: p.id,
          slug: p.slug,
          title: p.title,
          image,
          hoverImage: altImage,
          price: p.price && p.price !== "N/A" ? p.price : "",
          line: p.lineName || p.category?.name || "",
        },
      ]
    }),
  )

  return (
    <main className="flex-1 bg-white text-black w-full min-w-0 overflow-x-clip">
      {product.isDraft ? (
        <p className="bg-amber-100 px-4 py-2 text-center text-caption text-amber-900">
          Preview of a Draft product: only staff can see this page until it is set to Active.
        </p>
      ) : null}
      <section className="relative w-full min-w-0 overflow-x-clip px-3 pb-10 pt-3 sm:px-6 sm:pb-16 sm:pt-5 lg:px-8 lg:pt-6">
        <div className="mx-auto w-full min-w-0 max-w-[1680px]">

          <div className="grid w-full min-w-0 gap-6 sm:gap-8 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:items-start lg:gap-10 xl:gap-14">
            <ProductGallery images={product.gallery} />
            <ProductSummary product={product} />
          </div>
        </div>
      </section>
      {/* Figma order: details → You May Also Like → lifestyle image; marquee + footer come from SiteFooter. */}
      <ProductHighlightsSection intro={product.highlightsIntro} highlights={product.highlights ?? []} />
      <YouMayAlsoLikeSection excludeProductId={product.id} pickedIds={product.alsoLikeIds} />
      {product.lifestyleImage ? (
        <section data-reveal="zoom" className="relative aspect-[4/5] w-full overflow-hidden bg-[#efefef] sm:aspect-[1440/720]">
          <Image
            src={product.lifestyleImage}
            alt={`${product.title} lifestyle`}
            fill
            sizes="100vw"
            className="object-cover"
          />
        </section>
      ) : null}
      {product.isDraft ? null : (
        <RecentlyViewed
          current={{
            id: product.id,
            slug: product.slug,
            title: product.title,
            image: product.gallery[0]?.src ?? "",
            hoverImage: product.gallery[1]?.src ?? "",
            price: product.price,
            line: product.editLabel,
          }}
          hoverBySlug={hoverBySlug}
          liveBySlug={liveBySlug}
        />
      )}
    </main>
  )
}
