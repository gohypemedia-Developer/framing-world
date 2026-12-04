
import { LookbookCarousel } from "@/components/home/LookbookCarousel"
import { ProductGallery } from "@/components/product/ProductGallery"
import { ProductSummary } from "@/components/product/ProductSummary"
import { YouMayAlsoLikeSection } from "@/components/product/YouMayAlsoLikeSection"
import type { ProductDetail } from "@/components/product/productData"

export function ProductPage({
  product,
}: {
  product: ProductDetail
}) {
  return (
    <main className="flex-1 bg-white text-black">
      <section className="relative w-full overflow-x-clip px-4 pb-16 pt-5 sm:px-6 lg:px-8 lg:pt-6">
        <div className="w-full">

          <div className="mt-5 grid gap-8 xl:grid-cols-[minmax(0,1fr)_573px] xl:items-start xl:gap-12">
            <ProductGallery images={product.gallery} />
            <ProductSummary product={product} />
          </div>
        </div>
      </section>
      <YouMayAlsoLikeSection />
      <LookbookCarousel />
    </main>
  )
}
