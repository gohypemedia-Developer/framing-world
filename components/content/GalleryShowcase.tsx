"use client"

import { useEffect, useState } from "react"
import Image from "next/image"
import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react"

import { cn } from "@/lib/utils"

type GalleryCategory = "ALL" | "Custom Frames" | "Art & Printing" | "Mounting & Matting" | "Gallery Wall"

interface GalleryItem {
  id: string
  title: string
  category: Exclude<GalleryCategory, "ALL">
  src: string
  alt: string
}

const CATEGORIES: GalleryCategory[] = [
  "ALL",
  "Custom Frames",
  "Art & Printing",
  "Mounting & Matting",
  "Gallery Wall",
]

const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: "curated-gallery-wall",
    title: "Curated Multi-Frame Wall",
    category: "Gallery Wall",
    src: "/images/pages/gallery/hero.jpg",
    alt: "Curated gallery wall with custom wooden frames in warm sunlight",
  },
  {
    id: "diasec-acrylic-mount",
    title: "Diasec Acrylic Mounting",
    category: "Mounting & Matting",
    src: "/images/pages/diasec-mounting/diasec-hero-v2.jpg",
    alt: "Diasec face-mounted fine art piece",
  },
  {
    id: "archival-fine-art",
    title: "Archival Fine Art Print",
    category: "Art & Printing",
    src: "/images/pages/archivalprinting/14.jpg",
    alt: "Archival pigment print on museum paper",
  },
  {
    id: "museum-etching-frame",
    title: "Museum Etching Edition",
    category: "Art & Printing",
    src: "/images/pages/archivalprinting/museum_etchinbg4.jpg",
    alt: "Museum etching fine art print",
  },
  {
    id: "precision-mount-cutting",
    title: "Precision Mount Cutting",
    category: "Mounting & Matting",
    src: "/images/pages/mountcuttingservice/b.webp",
    alt: "Precision archival mount cutting service",
  },
  {
    id: "bespoke-matboard-finish",
    title: "Archival Matboard Finish",
    category: "Mounting & Matting",
    src: "/images/pages/mountcuttingservice/a_1.webp",
    alt: "Custom bevelled matboard framing detail",
  },
  {
    id: "studio-custom-framing",
    title: "Bespoke Studio Framing",
    category: "Custom Frames",
    src: "/images/pages/about-us/a1_1.webp",
    alt: "Handcrafted custom picture frames in studio",
  },
  {
    id: "floral-gallery-wall",
    title: "Floral Multi-Frame Wall",
    category: "Gallery Wall",
    src: "/images/pages/gallery/floral-gallery-wall.webp",
    alt: "Five black-framed floral art prints arranged on a neutral wall",
  },
  {
    id: "botanical-living-wall",
    title: "Botanical & Architectural Trio",
    category: "Gallery Wall",
    src: "/images/pages/gallery/botanical-living-wall.jpg",
    alt: "Framed botanical and architectural prints in a sunlit living room",
  },
  {
    id: "giclee-fine-art-print",
    title: "Giclée Fine Art Printing",
    category: "Art & Printing",
    src: "/images/pages/printing-services/fine-art-printing.jpg",
    alt: "Fine art giclee printing and framing studio",
  },
  {
    id: "atelier-frame-craft",
    title: "Atelier Frame Craft",
    category: "Custom Frames",
    src: "/images/pages/about-us/a2_1.webp",
    alt: "Custom frame craftsmanship at Framing World",
  },
  {
    id: "best-selling-frames",
    title: "Signature Frame Collection",
    category: "Custom Frames",
    src: "/images/home/tile-best-selling-frames.jpg",
    alt: "Best-selling custom photo frames from Framing World",
  },
  {
    id: "frame-wall-gallery",
    title: "Custom Wall Gallery",
    category: "Gallery Wall",
    src: "/images/home/tile-frame-wall-gallery.jpg",
    alt: "Curated custom frame wall gallery arrangement",
  },
  {
    id: "home-framing-consultation",
    title: "Interior Framing Styling",
    category: "Gallery Wall",
    src: "/images/home/home-consultation.jpg",
    alt: "Home framing consultation and wall styling",
  },
  {
    id: "workshop-frame-finishing",
    title: "Workshop Frame Finishing",
    category: "Custom Frames",
    src: "/images/home/about-1.jpg",
    alt: "Artisan frame finishing in the Framing World workshop",
  },
  {
    id: "wooden-frame-profile",
    title: "Classic Wooden Frame",
    category: "Custom Frames",
    src: "/images/pages/gallery/b_1.jpg",
    alt: "Wooden photo frame made by Framing World",
  },
  {
    id: "gallery-photo-01",
    title: "Custom Framed Artwork",
    category: "Custom Frames",
    src: "/images/pages/gallery/photos/626052803_18039628247722544_4455212193018518286_n.jpg",
    alt: "Custom framed artwork from Framing World studio",
  },
  {
    id: "gallery-photo-02",
    title: "Bespoke Frame Display",
    category: "Custom Frames",
    src: "/images/pages/gallery/photos/626106959_18039628184722544_2529380886863261838_n.jpg",
    alt: "Bespoke frame display by Framing World",
  },
  {
    id: "gallery-photo-03",
    title: "Gallery Wall Framing",
    category: "Gallery Wall",
    src: "/images/pages/gallery/photos/626147724_18039628334722544_3210178838837168611_n.jpg",
    alt: "Gallery wall framing by Framing World",
  },
  {
    id: "gallery-photo-04",
    title: "Fine Art Presentation",
    category: "Art & Printing",
    src: "/images/pages/gallery/photos/627198728_18039628304722544_3919694395779202422_n.jpg",
    alt: "Fine art presentation by Framing World",
  },
  {
    id: "gallery-photo-05",
    title: "Studio Frame Craft",
    category: "Custom Frames",
    src: "/images/pages/gallery/photos/627229792_18039628286722544_4389393837601286003_n.jpg",
    alt: "Studio frame craft by Framing World",
  },
  {
    id: "gallery-photo-06",
    title: "Archival Framed Piece",
    category: "Art & Printing",
    src: "/images/pages/gallery/photos/627478282_18039628205722544_7327016994787885791_n.jpg",
    alt: "Archival framed piece by Framing World",
  },
  {
    id: "gallery-photo-07",
    title: "Interior Wall Frame",
    category: "Gallery Wall",
    src: "/images/pages/gallery/photos/627530745_18039628229722544_4715790532692642630_n.jpg",
    alt: "Interior wall frame by Framing World",
  },
  {
    id: "gallery-photo-08",
    title: "Precision Mounted Art",
    category: "Mounting & Matting",
    src: "/images/pages/gallery/photos/627706062_18039628277722544_8980828523582995116_n.jpg",
    alt: "Precision mounted art by Framing World",
  },
  {
    id: "gallery-photo-09",
    title: "Handcrafted Moulding",
    category: "Custom Frames",
    src: "/images/pages/gallery/photos/627750527_18039628238722544_6296817818057725277_n.jpg",
    alt: "Handcrafted moulding by Framing World",
  },
  {
    id: "gallery-photo-10",
    title: "Curated Frame Set",
    category: "Gallery Wall",
    src: "/images/pages/gallery/photos/627759946_18039628325722544_2755993475568938445_n.jpg",
    alt: "Curated frame set by Framing World",
  },
  {
    id: "gallery-photo-11",
    title: "Modern Frame Finish",
    category: "Custom Frames",
    src: "/images/pages/gallery/photos/628016308_18039628301722544_8325199607289491186_n.jpg",
    alt: "Modern frame finish by Framing World",
  },
  {
    id: "gallery-photo-12",
    title: "Exhibition Framing",
    category: "Art & Printing",
    src: "/images/pages/gallery/photos/628238456_18039628313722544_3972191572718099241_n.jpg",
    alt: "Exhibition framing by Framing World",
  },
  {
    id: "gallery-photo-13",
    title: "Gallery Mount & Frame",
    category: "Mounting & Matting",
    src: "/images/pages/gallery/photos/629134126_18039628193722544_5017566735039848147_n.jpg",
    alt: "Gallery mount and frame by Framing World",
  },
  {
    id: "gallery-photo-14",
    title: "Bespoke Wall Arrangement",
    category: "Gallery Wall",
    src: "/images/pages/gallery/photos/629839028_18039628343722544_3451323210400311497_n.jpg",
    alt: "Bespoke wall arrangement by Framing World",
  },
  {
    id: "gallery-photo-15",
    title: "Signature Frame Design",
    category: "Custom Frames",
    src: "/images/pages/gallery/photos/630033427_18039628220722544_1049567607694642975_n.jpg",
    alt: "Signature frame design by Framing World",
  },
  {
    id: "gallery-photo-16",
    title: "Studio Collection Piece",
    category: "Art & Printing",
    src: "/images/pages/gallery/photos/630182343_18039628256722544_6741364244302288834_n.jpg",
    alt: "Studio collection piece by Framing World",
  },
]

export function GalleryShowcase() {
  const [activeCategory, setActiveCategory] = useState<GalleryCategory>("ALL")
  const [selectedItem, setSelectedItem] = useState<GalleryItem | null>(null)

  const filteredItems =
    activeCategory === "ALL"
      ? GALLERY_ITEMS
      : GALLERY_ITEMS.filter((item) => item.category === activeCategory)

  const selectedIndex = selectedItem
    ? filteredItems.findIndex((item) => item.id === selectedItem.id)
    : -1

  const showPrev = () => {
    if (selectedIndex < 0) return
    const prevIndex = (selectedIndex - 1 + filteredItems.length) % filteredItems.length
    setSelectedItem(filteredItems[prevIndex])
  }

  const showNext = () => {
    if (selectedIndex < 0) return
    const nextIndex = (selectedIndex + 1) % filteredItems.length
    setSelectedItem(filteredItems[nextIndex])
  }

  useEffect(() => {
    if (!selectedItem) return
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedItem(null)
      if (e.key === "ArrowLeft") showPrev()
      if (e.key === "ArrowRight") showNext()
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  })

  return (
    <section className="relative z-10 w-full bg-white py-14 text-black sm:py-20">
      <div className="mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-8 min-[1920px]:max-w-[1760px] min-[2400px]:max-w-[2200px]">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="text-left">
            <h2 className="type-title text-black min-[1920px]:text-[44px] min-[2400px]:text-[56px]">Our Gallery</h2>
          </div>

          <nav aria-label="Gallery categories" className="flex flex-wrap items-center gap-x-3 gap-y-2 text-[13px] sm:gap-x-4 sm:text-[14px] min-[1920px]:text-[16px] min-[2400px]:text-[19px]">
            {CATEGORIES.map((category, index) => {
              const isActive = activeCategory === category
              return (
                <div key={category} className="flex items-center gap-4">
                  {index > 0 ? <span className="text-neutral-300">|</span> : null}
                  <button
                    type="button"
                    onClick={() => setActiveCategory(category)}
                    className={cn(
                      "cursor-pointer transition-colors",
                      isActive
                        ? "font-semibold text-[#c59b3b]"
                        : "text-neutral-500 hover:text-black",
                    )}
                  >
                    {category}
                  </button>
                </div>
              )
            })}
          </nav>
        </div>
      </div>

      <div className="mt-8 grid w-full grid-cols-2 gap-1 sm:mt-10 sm:gap-0 md:grid-cols-3 lg:grid-cols-4">
        {filteredItems.map((item) => (
          <div
            key={item.id}
            role="button"
            tabIndex={0}
            onClick={() => setSelectedItem(item)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault()
                setSelectedItem(item)
              }
            }}
            aria-label={`View ${item.title}`}
            className="group relative aspect-[4/3] w-full cursor-pointer overflow-hidden bg-neutral-100"
          >
            <Image
              src={item.src}
              alt={item.alt}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
              className="object-cover object-center transition-transform duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/55 p-6 text-center text-white opacity-0 transition-opacity duration-300 group-hover:opacity-100">
              <h3 className="text-[16px] font-medium tracking-wide sm:text-[17px] min-[2400px]:text-[22px]">{item.title}</h3>
              <p className="mt-1 text-[13px] text-white/90 min-[2400px]:text-[16px]">{item.category}</p>
            </div>
          </div>
        ))}
      </div>

      {selectedItem ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={selectedItem.title}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-white/95 p-4 pt-20 text-[#203b59] backdrop-blur-md sm:p-6 sm:pt-24"
          onClick={() => setSelectedItem(null)}
        >
          {/* Close button on the top-right side below the navbar */}
          <button
            type="button"
            onClick={() => setSelectedItem(null)}
            aria-label="Close lightbox"
            className="fixed right-5 top-24 z-[110] flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-black/10 bg-white text-[#203b59] shadow-md transition-colors hover:bg-neutral-100 sm:right-8 sm:top-28"
          >
            <X className="h-4 w-4" />
          </button>

          {/* Center: prev arrow, image, next arrow */}
          <div
            className="relative flex w-full max-w-[1280px] flex-1 items-center justify-center py-4"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={showPrev}
              aria-label="Previous image"
              className="absolute left-0 z-10 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-black/10 bg-white text-[#203b59] shadow-md transition-colors hover:bg-neutral-100 sm:left-4"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>

            <div className="relative h-[62vh] w-full max-w-[880px] overflow-hidden rounded-xl sm:h-[70vh] min-[2400px]:max-w-[1200px]">
              <Image
                src={selectedItem.src}
                alt={selectedItem.alt}
                fill
                sizes="(max-width: 1024px) 90vw, 880px"
                className="object-contain"
              />
            </div>

            <button
              type="button"
              onClick={showNext}
              aria-label="Next image"
              className="absolute right-0 z-10 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-black/10 bg-white text-[#203b59] shadow-md transition-colors hover:bg-neutral-100 sm:right-4"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>

          {/* Bottom caption */}
          <div
            className="w-full max-w-[760px] py-2 text-center"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-[16px] font-medium text-[#203b59] min-[2400px]:text-[22px]">{selectedItem.title}</h3>
          </div>
        </div>
      ) : null}
    </section>
  )
}
