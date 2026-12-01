/**
 * Studio services, shown on /services, the home page ("featured" ones) and
 * the Services menu. Order here is display order.
 */
export type StudioService = {
  title: string
  text: string
  href: string
  image: string
  /** Shown in the home page "Studio services" section. */
  featured: boolean
}

export const STUDIO_SERVICES: StudioService[] = [
  {
    title: "Printing Services",
    text: "Flatbed UV, Epson fine art, canvas and photo printing, with colour correction and restoration.",
    href: "/pages/printing-services",
    image: "/images/pages/printing-services/flatbed.jpg",
    featured: true,
  },
  {
    title: "Premium Gold Printing",
    text: "A luminous metallic gold finish for artwork, calligraphy, certificates and keepsakes.",
    href: "/pages/printing-services#premium-gold-printing",
    image: "/images/pages/printing-services/fine-art-printing.jpg",
    featured: true,
  },
  {
    title: "Custom Mount Board",
    text: "Choose board quality, thickness and borders around your artwork, cut to size.",
    href: "/products/custom-mount-board",
    image: "/images/pages/mountcuttingservice/a_1.webp",
    featured: true,
  },
  {
    title: "Custom Stretcher",
    text: "Canvas stretchers built to your size, with support bars planned for larger pieces.",
    href: "/products/custom-stretcher",
    image: "/images/catalog/wooden-stretcher/01.jpg",
    featured: true,
  },
  {
    title: "Diasec & Face Mounting",
    text: "Acrylic face mounting for a clean, frameless, contemporary presentation.",
    href: "/pages/diasec-mounting",
    image: "/images/pages/face-mounting/face_mounting_2.png",
    featured: true,
  },
  {
    title: "Mount Cutting",
    text: "Precision single, double and multi-window mounts cut in our studio.",
    href: "/pages/mountcuttingservice",
    image: "/images/pages/mountcuttingservice/b.webp",
    featured: true,
  },
  {
    title: "Canvas Printing",
    text: "Your photographs and artwork printed on canvas and stretched, ready to hang.",
    href: "/products/canvas-printing",
    image: "/images/catalog/canvas-printing/01.jpg",
    featured: false,
  },
  {
    title: "Archival Printing",
    text: "Museum-grade papers and pigment inks for prints that last for generations.",
    href: "/pages/archivalprinting",
    image: "/images/pages/archivalprinting/photorag_bf3afa16-7fde-4d8b-a526-abdf87dc99b3.jpg",
    featured: false,
  },
  {
    title: "Process of Framing",
    text: "From consultation to dispatch: see how every piece is framed in our studio.",
    href: "/pages/process-of-framing",
    image: "/images/home/home-consultation.jpg",
    featured: false,
  },
]
