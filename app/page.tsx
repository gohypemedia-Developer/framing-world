import type { Metadata } from "next"
import { unstable_cache } from "next/cache"
import { CollectionRail } from "@/components/collection/CollectionRail"

import { HeroFrameScroll } from "@/components/home/HeroFrameScroll"
import { CollectionCarousel } from "@/components/home/CollectionCarousel"
// import { EditorialSection } from "@/components/home/EditorialSection"
// import { ProductBannerSection } from "@/components/home/ProductBannerSection"
import { AboutStudioSection } from "@/components/home/AboutStudioSection"
import { LookbookCarousel } from "@/components/home/LookbookCarousel"
import { LaunchOfferBar } from "@/components/home/LaunchOfferBar"
import { FeatureBannerSection } from "@/components/home/FeatureBannerSection"
import { ProductGridSection } from "@/components/home/TrendingSection"
import { SplitBannerSection } from "@/components/home/SplitBannerSection"
import { ProcessVideoSection } from "@/components/home/ProcessVideoSection"
import { listPublishedProducts } from "@/lib/store/catalog"
import { getHomeBanners } from "@/lib/store/banners"
import { filterSharedCardImages } from "@/lib/server/filter-shared-card-images"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Buy Custom Photo Frames Online | Photo Frame Shop | Framing World",
  description:
    "Order custom photo frames online from Delhi's leading photo frame shop. Explore wall photo frames, acrylic photo prints & handmade frames. Easy online frame maker with fast delivery.",
}

const getCachedHomeData = unstable_cache(
  async () => {
    const [bestSellerProducts, newestProducts, banners] = await Promise.all([
      listPublishedProducts({ collectionId: "best-selling-frames", take: 8 }),
      listPublishedProducts({ take: 16 }),
      getHomeBanners(),
    ])
    return { bestSellerProducts, newestProducts, banners }
  },
  ["home-page-data"],
  { revalidate: 300 },
)

export default async function Home() {
  const { bestSellerProducts, newestProducts, banners } = await getCachedHomeData()

  const rawBestSellers =
    bestSellerProducts.length >= 4 ? bestSellerProducts.slice(0, 8) : newestProducts.slice(0, 8)
  const bestSellerIds = new Set(rawBestSellers.map((product) => product.id))
  const uniqueNewest = newestProducts.filter((product) => !bestSellerIds.has(product.id))
  const rawNewArrivals = (uniqueNewest.length >= 4 ? uniqueNewest : newestProducts).slice(0, 8)

  const cleanedCards = filterSharedCardImages([...rawBestSellers, ...rawNewArrivals])
  const bestSellers = cleanedCards.slice(0, rawBestSellers.length).map((product) => ({
    ...product,
    badge: product.badge || "Best Seller",
  }))
  const newArrivals = cleanedCards.slice(rawBestSellers.length).map((product) => ({
    ...product,
    badge: product.badge || "New",
  }))

  // The launch offer bar, split banners and feature banner stay hidden unless
  // switched on in the dashboard.
  return (
    <main className="flex-1 bg-black">
      <HeroFrameScroll banner={banners.hero?.[0]} />
      <CollectionRail className="bg-white" />
      <SplitBannerSection banners={banners.split} />
      <LaunchOfferBar />
      <ProductGridSection
        id="new-arrivals"
        title="New Arrivals"
        products={newArrivals}
        viewAllHref="/shop"
      />
      <FeatureBannerSection banner={banners.feature} />
      <ProcessVideoSection />
      <ProductGridSection
        id="bestsellers"
        title="Best Sellers"
        products={bestSellers}
        viewAllHref="/collections/best-selling-frames"
      />
      <CollectionCarousel slides={banners.denimCarousel} title="Explore the Collections" />
      {/* <EditorialSection banners={banners.editorial} /> */}
      <LookbookCarousel />
      {/* <ProductBannerSection banner={banners.bottom} /> */}
      <AboutStudioSection />
    </main>
  )
}
