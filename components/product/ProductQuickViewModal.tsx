"use client"

import Image from "next/image"
import Link from "next/link"
import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp, Star, X } from "lucide-react"
import { useEffect, useRef, useState } from "react"
import type { ButtonHTMLAttributes, UIEvent } from "react"

import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog"
import { cn } from "@/lib/utils"
import { CartIcon } from "@/components/icons/CartIcon"
import type { ProductDetail, ProductCard } from "@/components/product/productData"
import { useCart } from "@/lib/cart-context"

type ProductQuickViewModalProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  product: ProductDetail
  gallery: string[]
  initialImageIndex?: number
}

function QuickViewColorSwatches({
  colors,
  selectedColor,
  onSelectColor,
}: {
  colors: ProductDetail["colors"]
  selectedColor: string
  onSelectColor: (colorName: string) => void
}) {
  return (
    <div className="flex flex-wrap items-center gap-2.5">
      {colors.map((color) => {
        const isSelected = color.name === selectedColor

        return (
          <button
            key={color.name}
            type="button"
            aria-pressed={isSelected}
            aria-label={`Select ${color.name}`}
            onClick={() => onSelectColor(color.name)}
            className={cn(
              "flex h-[40px] w-[75px] cursor-pointer items-stretch justify-stretch bg-white transition-[box-shadow] duration-200 ease-out focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-black/45",
              isSelected
                ? "border-[2px] border-black p-[4px]"
                : "border-0 p-0"
            )}
          >
            <span
              className="block h-full w-full"
              style={{ backgroundColor: color.value }}
            />
          </button>
        )
      })}
    </div>
  )
}

function QuickViewSizeButton({
  active,
  children,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  active?: boolean
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      className={cn(
        "inline-flex min-h-[34px] max-w-full cursor-pointer items-center justify-center border py-1.5 text-left text-[13px] font-normal leading-tight tracking-[0.02em] transition-[background-color,border-color,color,transform,font-weight] duration-200 ease-out focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-black/45",
        active
          ? "border-black bg-[#ededed] font-[500] text-black"
          : "border-black/10 bg-white text-black hover:border-black hover:bg-black/[0.04]",
        "min-w-0 px-3"
      )}
      {...props}
    >
      {children}
    </button>
  )
}

export function ProductQuickViewModal({
  open,
  onOpenChange,
  product,
  gallery,
  initialImageIndex = 0,
}: ProductQuickViewModalProps) {
  const [activeImageIndex] = useState(() =>
    Math.min(initialImageIndex, Math.max(gallery.length - 1, 0))
  )
  const [activeSlide, setActiveSlide] = useState(0)
  const [atGalleryEnd, setAtGalleryEnd] = useState(false)
  const [selectedColor, setSelectedColor] = useState(product.colorName)
  const [selectedSize, setSelectedSize] = useState(product.sizes[0] ?? "")
  const galleryRef = useRef<HTMLDivElement>(null)
  const { addToCart, setIsCartOpen } = useCart()

  const handleAddToCart = () => {
    const sizeToAdd = selectedSize || product.sizes[0] || ""
    const productCard: ProductCard = {
      id: product.id || product.slug,
      title: product.title || "Framing World product",
      slug: product.slug,
      image: galleryImages[0] || product.gallery[0]?.src || "/images/home/tile-best-selling-frames.jpg",
      alt: product.title,
      sizes: product.sizes,
      swatches: product.colors.map((c) => c.value),
      gallery: galleryImages,
      price: product.price && product.price !== "N/A" ? product.price : "₹0",
      priceBySize: product.priceBySize,
    }
    addToCart(productCard, sizeToAdd)
    onOpenChange(false)
    setIsCartOpen(true)
  }

  useEffect(() => {
    if (!open) {
      return
    }

    const { body, documentElement } = document
    const previousBodyOverflow = body.style.overflow
    const previousHtmlOverflow = documentElement.style.overflow
    const previousBodyOverscrollBehavior = body.style.overscrollBehavior
    const previousHtmlOverscrollBehavior = documentElement.style.overscrollBehavior

    body.style.overflow = "hidden"
    documentElement.style.overflow = "hidden"
    body.style.overscrollBehavior = "none"
    documentElement.style.overscrollBehavior = "none"

    return () => {
      body.style.overflow = previousBodyOverflow
      documentElement.style.overflow = previousHtmlOverflow
      body.style.overscrollBehavior = previousBodyOverscrollBehavior
      documentElement.style.overscrollBehavior = previousHtmlOverscrollBehavior
    }
  }, [open])

  const galleryImages =
    gallery.length > 0 ? gallery : product.gallery.map((image) => image.src)

  const activeImage =
    galleryImages[activeImageIndex] ?? galleryImages[0] ?? product.gallery[0]?.src

  const scrollableGallery = [
    activeImage,
    ...galleryImages.filter((_, index) => index !== activeImageIndex),
  ].filter((image): image is string => Boolean(image))

  const handleGalleryScroll = (e: UIEvent<HTMLDivElement>) => {
    const target = e.currentTarget
    // Vertical scroll on desktop
    if (target.scrollHeight > target.clientHeight + 4) {
      setAtGalleryEnd(target.scrollTop + target.clientHeight >= target.scrollHeight - 24)
    }
    // Horizontal swipe on mobile
    if (target.scrollWidth > target.clientWidth + 4 && target.clientWidth > 0) {
      const newIndex = Math.round(target.scrollLeft / target.clientWidth)
      if (newIndex !== activeSlide && newIndex >= 0 && newIndex < scrollableGallery.length) {
        setActiveSlide(newIndex)
      }
    }
  }

  const scrollMobileTo = (index: number) => {
    const container = galleryRef.current
    if (!container || scrollableGallery.length === 0) return
    const wrapped = (index + scrollableGallery.length) % scrollableGallery.length
    setActiveSlide(wrapped)
    container.scrollTo({ left: wrapped * container.clientWidth, behavior: "smooth" })
  }

  const scrollDesktopGallery = () => {
    const container = galleryRef.current
    if (!container) return
    if (atGalleryEnd) {
      container.scrollTo({ top: 0, behavior: "smooth" })
      return
    }
    const step = container.clientHeight
    container.scrollTo({ top: Math.round((container.scrollTop + step) / step) * step, behavior: "smooth" })
  }

  const productHref = product.slug ? `/products/${product.slug}` : "/products"
  const displayPrice =
    (selectedSize && product.priceBySize?.[selectedSize]) || product.price
  const hasRealColors =
    product.colors.length > 0 &&
    (product.colors.length > 1 ||
      (selectedColor !== "Default" && selectedColor !== "Selected"))

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        overlayClassName="bg-black/80 backdrop-blur-[1px]"
        onClick={(event) => event.stopPropagation()}
        onPointerDown={(event) => event.stopPropagation()}
        className="!w-[94vw] sm:!w-[90vw] lg:!w-[920px] !max-w-none max-h-[92dvh] lg:h-[461px] overflow-hidden rounded-none border border-black/15 bg-white p-0 text-black shadow-2xl ring-0"
      >
        <DialogTitle className="sr-only">{product.title} quick view</DialogTitle>
        <DialogDescription className="sr-only">
          Quick view dialog for {product.title}
        </DialogDescription>

        <DialogClose asChild>
          <button
            type="button"
            aria-label="Close quick view"
            className="absolute right-3 top-3 z-50 inline-flex size-8 cursor-pointer items-center justify-center border border-black/10 bg-white/90 text-black shadow-sm backdrop-blur-sm transition-colors hover:bg-white"
          >
            <X className="size-4 stroke-2" />
          </button>
        </DialogClose>

        <div className="flex h-full max-h-[92dvh] flex-col overflow-y-auto lg:grid lg:h-[461px] lg:grid-cols-[360px_minmax(0,1fr)] lg:gap-8 lg:overflow-hidden">
          {/* Gallery: Horizontal swipe on mobile, vertical stack on desktop */}
          <div className="relative w-full shrink-0 bg-[#111] lg:h-full lg:overflow-hidden">
            <div
              ref={galleryRef}
              aria-label={`${product.title} image gallery`}
              onScroll={handleGalleryScroll}
              className="quick-view-gallery flex flex-row overflow-x-auto snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:h-full lg:flex-col lg:gap-0 lg:overflow-x-hidden lg:overflow-y-auto lg:snap-y lg:snap-mandatory"
              tabIndex={0}
            >
              {scrollableGallery.map((image, index) => (
                <figure
                  key={`${image}-${index}`}
                  className="relative aspect-[3/4] max-h-[380px] w-full shrink-0 snap-center overflow-hidden bg-[#111] sm:max-h-[440px] lg:h-full lg:max-h-none lg:aspect-auto lg:snap-start"
                >
                  <Image
                    src={image}
                    alt={`${product.title} view ${index + 1}`}
                    fill
                    priority={index === 0}
                    sizes="(max-width: 1024px) 94vw, 360px"
                    className="object-cover object-center"
                  />
                </figure>
              ))}
            </div>

            {/* Mobile horizontal swipe arrows & pagination dots */}
            {scrollableGallery.length > 1 && (
              <>
                <button
                  type="button"
                  aria-label="Previous image"
                  onClick={() => scrollMobileTo(activeSlide - 1)}
                  className="absolute left-2.5 top-1/2 z-10 inline-flex size-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-black/10 bg-white/85 text-black shadow-sm backdrop-blur-sm transition-colors hover:bg-white lg:hidden"
                >
                  <ChevronLeft className="size-4" />
                </button>
                <button
                  type="button"
                  aria-label="Next image"
                  onClick={() => scrollMobileTo(activeSlide + 1)}
                  className="absolute right-2.5 top-1/2 z-10 inline-flex size-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-black/10 bg-white/85 text-black shadow-sm backdrop-blur-sm transition-colors hover:bg-white lg:hidden"
                >
                  <ChevronRight className="size-4" />
                </button>

                <div className="pointer-events-none absolute bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-black/45 px-2.5 py-1 backdrop-blur-sm lg:hidden">
                  {scrollableGallery.map((_, idx) => (
                    <span
                      key={idx}
                      className={`h-1.5 rounded-full transition-all duration-200 ${
                        idx === activeSlide ? "w-4 bg-white" : "w-1.5 bg-white/50"
                      }`}
                    />
                  ))}
                </div>

                {/* Desktop scroll indicator arrow (bottom-left) */}
                <button
                  type="button"
                  aria-label={atGalleryEnd ? "Scroll gallery to top" : "Scroll to see more images"}
                  onClick={scrollDesktopGallery}
                  className="absolute bottom-3.5 left-3.5 z-10 hidden size-9 cursor-pointer items-center justify-center rounded-full border border-white/60 bg-white/90 text-black shadow-md backdrop-blur-sm transition-all duration-200 hover:bg-white lg:inline-flex"
                >
                  {atGalleryEnd ? (
                    <ChevronUp className="size-4" />
                  ) : (
                    <ChevronDown className="size-4 animate-bounce" />
                  )}
                </button>
              </>
            )}
          </div>

          {/* Details Column */}
          <div className="quick-view-details flex flex-1 flex-col justify-center px-4 py-5 sm:p-6 lg:h-full lg:overflow-y-auto lg:py-7 lg:pl-0 lg:pr-8">
            <div className="w-full">
              <p className="w-fit text-[12px] font-normal uppercase leading-[1.4] tracking-[0.04em] text-black/55 sm:text-[13px]">
                {product.editLabel}
              </p>
              <h2 className="mt-1 pr-8 font-heading text-[22px] font-normal uppercase leading-[1.15] tracking-[0.01em] sm:text-[26px]">
                {product.title}
              </h2>

              <div className="mt-4 flex flex-wrap items-end justify-between gap-3 sm:mt-5">
                <div className="flex items-end gap-3">
                  {product.originalPrice ? (
                    <span className="text-[15px] font-normal leading-[20px] text-black/45 line-through sm:text-[17px]">
                      {product.originalPrice}
                    </span>
                  ) : null}
                  <span className="font-sans text-[15px] font-[500] leading-[20px] tracking-normal sm:text-[17px]">
                    {displayPrice}
                  </span>
                </div>

                {product.sold && product.rating ? (
                  <div className="flex items-end gap-2 text-black">
                    <span className="text-[13px] font-normal uppercase leading-[20px] text-black/45 sm:text-[17px]">
                      {product.sold}
                    </span>
                    <span className="text-[13px] font-normal leading-[20px] text-black/25 sm:text-[17px]">•</span>
                    <span className="inline-flex items-end gap-1 text-[13px] font-[500] leading-[20px] text-black sm:text-[17px]">
                      <Star className="size-4 fill-[#f2a33c] text-[#f2a33c] sm:size-5" />
                      {product.rating}
                    </span>
                  </div>
                ) : null}
              </div>

              {hasRealColors ? (
                <section className="mt-5 space-y-2.5 sm:mt-6 sm:space-y-3">
                  <p className="text-[12px] font-normal uppercase leading-[1.4] tracking-[0.04em] text-black/55 sm:text-[13px]">
                    Colour:{" "}
                    <span className="font-[500] text-black">{selectedColor}</span>
                  </p>

                  <QuickViewColorSwatches
                    colors={product.colors}
                    selectedColor={selectedColor}
                    onSelectColor={setSelectedColor}
                  />
                </section>
              ) : null}

              {product.sizes.length > 0 ? (
                <section className="mt-5 space-y-2.5 sm:mt-6 sm:space-y-3">
                  <p className="text-[12px] font-normal uppercase leading-[1.4] tracking-[0.04em] text-black/55 sm:text-[13px]">
                    Option{" "}
                    <span className="font-[500] text-black">{selectedSize}</span>
                  </p>

                  <div className="flex flex-wrap gap-2">
                    {product.sizes.map((size) => (
                      <QuickViewSizeButton
                        key={size}
                        active={selectedSize === size}
                        onClick={() => setSelectedSize(size)}
                      >
                        {size}
                      </QuickViewSizeButton>
                    ))}
                  </div>
                </section>
              ) : null}

              <button
                type="button"
                onClick={handleAddToCart}
                className="mt-6 flex h-11 w-full cursor-pointer items-center justify-center gap-2 bg-black text-[13px] font-normal uppercase leading-none tracking-[0.06em] text-white transition-opacity hover:opacity-90 sm:mt-7 sm:h-12 sm:text-[14px]"
              >
                <CartIcon className="size-4" />
                Add To Cart
              </button>

              <div className="mt-3 pb-2 text-center sm:mt-4 sm:pb-0">
                <Link
                  href={productHref}
                  onClick={() => onOpenChange(false)}
                  className="group inline-flex flex-col items-center pb-0.5 text-[12px] font-normal uppercase leading-[1.4] tracking-[0.04em] text-black/60 transition-colors duration-200 hover:text-black focus-visible:text-black sm:text-[13px]"
                >
                  <span>View Full Details</span>
                  <span
                    aria-hidden="true"
                    className="mt-[2px] h-px w-full origin-left scale-x-0 bg-black transition-transform duration-200 group-hover:scale-x-100 group-focus-visible:scale-x-100"
                  />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
