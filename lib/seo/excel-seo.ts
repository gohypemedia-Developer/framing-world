import type { Metadata } from "next"

export const CANONICAL_ORIGIN = "https://www.framingworld.in"

export type SeoEntry = {
  title: string
  description: string
}

export function canonicalUrl(path: string): string {
  if (!path || path === "/") return `${CANONICAL_ORIGIN}/`
  return `${CANONICAL_ORIGIN}${path.startsWith("/") ? path : `/${path}`}`
}

export function buildSeoMetadata(
  path: string,
  entry: SeoEntry,
  overrides?: {
    openGraph?: Metadata["openGraph"]
    robots?: Metadata["robots"]
  },
): Metadata {
  const url = canonicalUrl(path)
  return {
    title: entry.title,
    description: entry.description,
    alternates: { canonical: url },
    openGraph: {
      title: entry.title,
      description: entry.description,
      url,
      ...(overrides?.openGraph ?? {}),
    },
    twitter: {
      card: "summary_large_image",
      title: entry.title,
      description: entry.description,
    },
    ...(overrides?.robots ? { robots: overrides.robots } : {}),
  }
}

/** Static top-level pages (excluding held/flagged: /size-guide, /shop, /login). */
export const STATIC_PAGE_SEO = {
  "/": {
    title: "Custom Photo Frames & Art Framing in Delhi | Framing World",
    description:
      "Get custom framing for photos, paintings and prints at our Okhla studio in New Delhi. Explore handcrafted wooden frames online or visit us for a quote.",
  },
  "/collections/shop": {
    title: "Shop Premium Photo Frames Online in India | Framing World",
    description:
      "Browse wooden picture frames, gallery wall sets and fine art prints. Compare styles and prices to find a frame for your photo, painting or print.",
  },
  "/services": {
    title: "Painting & Artwork Framing in Delhi | Framing World",
    description:
      "Bring an oil painting, watercolour or certificate to our Delhi studio. Discuss frame styles, mount boards and glass options for your piece.",
  },
  "/papers": {
    title: "Fine Art & Photo Printing Papers | Framing World",
    description:
      "Compare paper options for photographs and fine art prints. Find a surface that suits the colours, fine detail and texture of your artwork.",
  },
  "/quote": {
    title: "Request a Custom Framing Quote in Delhi | Framing World",
    description:
      "Planning to frame a photo, canvas or collection of prints? Share the artwork dimensions and preferred finish with Framing World for a quote.",
  },
  "/contact": {
    title: "Visit Our Frame Shop in Okhla, New Delhi | Framing World",
    description:
      "Find Framing World at D-96, Okhla Phase I, New Delhi. Check studio hours, get directions or call +91 98180 40566 to discuss your framing project.",
  },
  "/blogs/news": {
    title: "Picture Framing & Fine Art Printing Blog | Framing World",
    description:
      "Read practical guides to choosing photo frames, printing digital art, protecting paintings and arranging a gallery wall at home.",
  },
  "/returns-policy": {
    title: "Returns Policy | Framing World",
    description:
      "Read Framing World’s returns policy before placing an order. Check the conditions that apply to your purchase and how to raise a return request.",
  },
  "/privacy": {
    title: "Privacy Policy | Framing World",
    description:
      "Learn how Framing World collects and uses personal information when you browse the website, make an enquiry or place an order online.",
  },
  "/terms": {
    title: "Terms & Conditions | Framing World",
    description:
      "Review the terms for using the Framing World website and ordering products or services. Read the conditions that apply before you buy.",
  },
  "/products/custom-mount-board": {
    title: "Custom Mount Board & Frame Visualiser | Framing World",
    description:
      "Upload your photo to preview a custom mount board. Adjust the border, compare frame finishes and see how your framed picture could look on a wall.",
  },
  "/products/custom-stretcher": {
    title: "Custom Canvas Stretcher Frames in Delhi | Framing World",
    description:
      "Order a made-to-size stretcher frame for your canvas. Enter your dimensions and review the options before stretching a painting or print.",
  },
} as const satisfies Record<string, SeoEntry>

/** /pages/[slug] routes (excluding held: archivalprinting). */
export const CONTENT_PAGE_SEO: Record<string, SeoEntry> = {
  "about-us": {
    title: "About Framing World – Delhi Framing Studio",
    description:
      "Meet the Delhi team behind Framing World. Learn how we frame photographs, paintings and exhibition pieces for artists, collectors and art galleries.",
  },
  "printing-services": {
    title: "Fine Art & Photo Printing in Delhi | Framing World",
    description:
      "Compare fine art, canvas, photo and flatbed UV printing at our Delhi studio. Ask about colour correction, image restoration and paper choices.",
  },
  "diasec-mounting": {
    title: "Diasec Mounting & Acrylic Face Mounting | Framing World",
    description:
      "Explore Diasec mounting in India for photographs and fine art prints. See how acrylic face mounting gives an image depth and a frameless finish.",
  },
  mountcuttingservice: {
    title: "Custom Mount Cutting Service in Delhi | Framing World",
    description:
      "Get a mount cut to fit your photograph, certificate or artwork. Discuss the opening size, border width and board colour with our Delhi studio.",
  },
  gallery: {
    title: "Custom Framing Gallery | Framing World",
    description:
      "See how different frames, mounts and layouts look together. Browse completed projects for ideas for a single print or a gallery wall.",
  },
  faqs: {
    title: "Photo Framing & Printing FAQs | Framing World",
    description:
      "Find answers to common questions about custom framing and printing. Contact our Okhla team for help with a particular size, material or order.",
  },
  "premium-gold-printing": {
    title: "Gold Leaf for Art & Certificates in Delhi | Framing World",
    description:
      "Add a metallic gold finish to calligraphy, artwork, monograms or certificates. Ask our Delhi studio about paper, mounting and framing options.",
  },
}

/** /collections/[slug] routes. */
export const COLLECTION_SEO: Record<string, SeoEntry> = {
  "art-store": {
    title: "Art Supplies & Wooden Canvas Stretchers | Framing World",
    description:
      "Browse Framing World’s art store for wooden stretcher frames. Check the dimensions and choose a support for your canvas painting or print.",
  },
  "best-selling-frames": {
    title: "Digital Fine Art Printing on Canvas | Framing World",
    description:
      "Browse digital fine art on canvas, from Roma Aurea to Coastal Reverie. Compare compositions and print sizes to find a piece that fits your wall.",
  },
  "fine-art-prints": {
    title: "Buy Fine Art Prints Online in India | Framing World",
    description:
      "Shop square and rectangular fine art prints, mini prints and archival bookmarks. Compare paper formats and sizes for gifts and wall displays.",
  },
  herman: {
    title: "Herman Canvas Art Collection | Framing World",
    description:
      "Explore Herman’s four art series on canvas. View each design individually or choose a group of prints to hang together on one wall.",
  },
  "imported-wooden-frames": {
    title: "Imported Wooden Photo Frames in Delhi | Framing World",
    description:
      "Shop imported wooden frames in black, brown, white and gold finishes. Compare frame profiles for photographs, paintings and fine art prints.",
  },
  "miniature-metal-frames": {
    title: "Miniature Metal Photo Frames | Framing World",
    description:
      "Explore miniature metal frames for small photos and prints. Take a closer look at the flat black finish and choose how to display your picture.",
  },
  molding: {
    title: "Wooden Picture Frame Mouldings | Framing World",
    description:
      "Compare wooden frame mouldings by profile, colour and model number. Choose a finish for your artwork and ask our studio about custom sizing.",
  },
  "table-top-frame": {
    title: "Tabletop Photo Frames | Framing World",
    description:
      "Browse tabletop photo frames for family portraits and favourite snapshots. Choose a frame to display on a desk, bedside table or bookshelf.",
  },
  "uv-prints": {
    title: "UV Printing on Acrylic & Wood | Framing World",
    description:
      "Explore UV prints on acrylic and wood, tabletop displays and UV DTF stickers. Compare sizes and finishes for your photos or designs.",
  },
  "wall-gallery": {
    title: "Gallery Wall Frame Sets Online in India | Framing World",
    description:
      "Shop coordinated gallery wall frames for family photos and artwork. Compare pairs, trios and larger sets to plan a layout that fits your wall.",
  },
}

/** /products/[slug] routes (161 non-flagged entries; 12 flagged entries excluded). */
export const PRODUCT_SEO: Record<string, SeoEntry> = {
  "custom-mount-board": STATIC_PAGE_SEO["/products/custom-mount-board"],
  "custom-stretcher": STATIC_PAGE_SEO["/products/custom-stretcher"],
  "handcrafted-ornate-frames": {
    title: "Handcrafted Ornate Frames in Black & Gold | Framing World",
    description:
      "Frame a portrait or painting with a handcrafted black frame and antique gold detailing. Compare sizes and glazing options for your artwork.",
  },
  "whispers-of-the-dunes": {
    title: "Whispers of the Dunes – Desert Wall Art | Framing World",
    description:
      "Bring the soft curves and golden shadows of desert dunes to your wall with a four-piece arrangement in warm, earthy tones.",
  },
  "uv-dtf-sticker": {
    title: "Custom UV DTF Stickers | Framing World",
    description:
      "Turn your design into a UV DTF sticker. Review the size and quantity options and ask our studio about applying the transfer to your chosen surface.",
  },
  "the-city-between-shadows": {
    title: "The City Between Shadows – Urban Wall Art | Framing World",
    description:
      "Explore black-and-white architectural photographs of quiet streets and sharply lit buildings. Compare frames for this city gallery wall.",
  },
  "petals-in-stillness": {
    title: "Petals in Stillness – Floral Gallery Wall | Framing World",
    description:
      "Soft flower studies bring subtle colour and texture to Petals in Stillness. Compare paper and frame options for a bedroom or reading corner.",
  },
  "waterbound-grace": {
    title: "Waterbound Grace – Bird Photography Set | Framing World",
    description:
      "Explore a series of bird photographs taken along the water. Choose paper and frames for a gallery wall built around reflections and movement.",
  },
  "bloom-and-brushstrokes": {
    title: "Bloom & Brushstrokes – Floral Wall Art | Framing World",
    description:
      "Pair flower photography with abstract art in Bloom & Brushstrokes. Explore the contrast between delicate petals and bold colour across the set.",
  },
  "whispering-leaves": {
    title: "Whispering Leaves – Botanical Wall Art | Framing World",
    description:
      "Explore monochrome botanical studies in Whispering Leaves. Choose a paper finish and frame that bring out the fine lines of each leaf.",
  },
  "heritage-wheels-duo": {
    title: "Heritage Wheels Duo – Vintage Car Prints | Framing World",
    description:
      "Hang two vintage-inspired car prints together. Compare frame finishes for a classic automotive display in a study or living room.",
  },
  "retro-harmony-frames": {
    title: "Retro Harmony – Music Gallery Wall | Framing World",
    description:
      "Bring vintage music imagery into a listening room with Retro Harmony. Review the print and frame choices for this coordinated wall display.",
  },
  "countryside-echoes": {
    title: "Countryside Echoes – Landscape Wall Art | Framing World",
    description:
      "Create a gallery wall of rural landscapes with Countryside Echoes. Compare print surfaces and frames for the wide views in this collection.",
  },
  "cinematic-streets-collection": {
    title: "Cinematic Streets – Urban Photo Gallery | Framing World",
    description:
      "See city streets through a series of framed photographs. Explore the Cinematic Streets collection and plan the layout for a hallway or lounge.",
  },
  "nature-nest": {
    title: "Nature Nest – Nature Gallery Wall | Framing World",
    description:
      "Group nature-inspired prints in a single wall arrangement with Nature Nest. Compare paper finishes and frames for your room.",
  },
  "quad-frame-set": {
    title: "Quad Frame Set – Four-Piece Gallery Wall | Framing World",
    description:
      "Arrange four frames as one gallery display. Explore the Quad Frame Set and compare the paper and framing choices before you order.",
  },
  "abstract-calm": {
    title: "Abstract Calm – Gallery Wall Art | Framing World",
    description:
      "Explore the Abstract Calm gallery wall arrangement. Compare paper finishes and check the overall layout before choosing a spot for the set.",
  },
  "metal-frame": {
    title: "Flat Black Miniature Metal Photo Frame | Framing World",
    description:
      "Give a small photograph a clean black edge. Explore the flat metal profile and compare glazing and print options for your picture.",
  },
  "art-of-strength": {
    title: "Art of Strength – Gallery Wall Art | Framing World",
    description:
      "Plan a gallery wall around Art of Strength. View the full arrangement and compare how different paper surfaces suit the artwork.",
  },
  "driven-moments": {
    title: "Driven Moments – Gallery Wall Art | Framing World",
    description:
      "Compare wooden and synthetic frames for Driven Moments. Choose a paper finish and see how the pieces fit together as a gallery wall.",
  },
  "generations-of-love": {
    title: "Generations of Love – Gallery Wall Art | Framing World",
    description:
      "Explore the Generations of Love gallery wall arrangement. Compare paper finishes and check the overall layout before choosing a spot for the set.",
  },
  "paths-of-light": {
    title: "Paths of Light – Gallery Wall Art | Framing World",
    description:
      "Compare wooden and synthetic frames for Paths of Light. Choose a paper finish and see how the pieces fit together as a gallery wall.",
  },
  "the-tiger-trilogy": {
    title: "The Tiger Trilogy – Gallery Wall Art | Framing World",
    description:
      "Plan a gallery wall around The Tiger Trilogy. View the full arrangement and compare how different paper surfaces suit the artwork.",
  },
  "orbit-of-imagination": {
    title: "Orbit of Imagination – Canvas Art Print | Framing World",
    description:
      "Bring Orbit of Imagination into your room as a canvas print. Compare the 12 × 12 option with larger sizes and check the frame finishes.",
  },
  "radiant-soul": {
    title: "Radiant Soul – Canvas Art Print | Framing World",
    description:
      "Explore Radiant Soul on canvas, starting at 12 × 12. Compare the rolled print with framed options to find a fit for your wall.",
  },
  "pastoral-dreams": {
    title: "Pastoral Dreams – Gallery Wall Art | Framing World",
    description:
      "Plan a gallery wall around Pastoral Dreams. View the full arrangement and compare how different paper surfaces suit the artwork.",
  },
  ravimaaya: {
    title: "Ravimaaya – Canvas Art Print | Framing World",
    description:
      "Choose a finish for Ravimaaya, from rolled canvas to a framed print. See how the 12 × 12 format fits alongside your existing art.",
  },
  navrang: {
    title: "Navrang – Canvas Art Print | Framing World",
    description:
      "Bring Navrang into your room as a canvas print. Compare the 12 × 12 option with larger sizes and check the frame finishes.",
  },
  "morning-calm": {
    title: "Morning Calm – Canvas Art Print | Framing World",
    description:
      "See Morning Calm on canvas in sizes starting at 12 × 12. Review the proportions and choose a rolled or framed version online.",
  },
  swara: {
    title: "Swara – Canvas Art Print | Framing World",
    description:
      "Explore Swara on canvas, starting at 12 × 12. Compare the rolled print with framed options to find a fit for your wall.",
  },
  "roop-darshan": {
    title: "Roop Darshan – Gallery Wall Art | Framing World",
    description:
      "Compare wooden and synthetic frames for Roop Darshan. Choose a paper finish and see how the pieces fit together as a gallery wall.",
  },
  "bound-by-autumn": {
    title: "Bound by Autumn – Canvas Art Print | Framing World",
    description:
      "Choose a finish for Bound by Autumn, from rolled canvas to a framed print. See how the 12 × 17 format fits alongside your existing art.",
  },
  "timeless-bonds-1": {
    title: "Timeless Bonds – Gallery Wall Art | Framing World",
    description:
      "Plan a gallery wall around Timeless Bonds. View the full arrangement and compare how different paper surfaces suit the artwork.",
  },
  "classic-cinema-gallery": {
    title: "Classic Cinema Gallery – Gallery Wall Art | Framing World",
    description:
      "View Classic Cinema Gallery from the Framing World wall gallery. Check the print finish and allow space around each piece when planning your display.",
  },
  "bold-move": {
    title: "Bold Move – Canvas Art Print | Framing World",
    description:
      "View Bold Move as a canvas print. Try the 12 × 18 size for a small space or compare larger formats for a feature wall.",
  },
  "the-northern-guest": {
    title: "The Northern Guest – Canvas Art Print | Framing World",
    description:
      "Choose a finish for The Northern Guest, from rolled canvas to a framed print. See how the 12 × 17 format fits alongside your existing art.",
  },
  "color-bloom": {
    title: "Color Bloom – Canvas Art Print | Framing World",
    description:
      "Bring Color Bloom into your room as a canvas print. Compare the 12 × 17 option with larger sizes and check the frame finishes.",
  },
  "slow-luxe": {
    title: "Slow Luxe – Canvas Art Print | Framing World",
    description:
      "See Slow Luxe on canvas in sizes starting at 12 × 12. Review the proportions and choose a rolled or framed version online.",
  },
  "whispers-of-the-wild": {
    title: "Whispers of the Wild – Gallery Wall Art | Framing World",
    description:
      "Explore the Whispers of the Wild gallery wall arrangement. Compare paper finishes and check the overall layout before choosing a spot for the set.",
  },
  "a-winters-embrace": {
    title: "A Winter's Embrace – Canvas Art Print | Framing World",
    description:
      "View A Winter's Embrace as a canvas print. Try the 12 × 17 size for a small space or compare larger formats for a feature wall.",
  },
  "moments-en-cadre": {
    title: "Moments en Cadre – Gallery Wall Art | Framing World",
    description:
      "Plan a gallery wall around Moments en Cadre. View the full arrangement and compare how different paper surfaces suit the artwork.",
  },
  "fleur-eternelle": {
    title: "Fleur Éternelle – Canvas Art Print | Framing World",
    description:
      "Bring Fleur Éternelle into your room as a canvas print. Compare the 12 × 17 option with larger sizes and check the frame finishes.",
  },
  "frame-consultancy-service": {
    title: "Personalised Frame Consultation | Framing World",
    description:
      "Get help choosing a frame for your artwork. Discuss the image, wall space, mount and finish with Framing World before placing a custom order.",
  },
  "fruits-et-fleurs": {
    title: "Fruits et Fleurs – Canvas Art Print | Framing World",
    description:
      "Explore Fruits et Fleurs on canvas, starting at 12 × 17. Compare the rolled print with framed options to find a fit for your wall.",
  },
  "divine-reflections": {
    title: "Divine Reflections – Canvas Art Print | Framing World",
    description:
      "View Divine Reflections as a canvas print. Try the 12 × 12 size for a small space or compare larger formats for a feature wall.",
  },
  "shadow-elegance": {
    title: "Shadow Elegance – Canvas Art Print | Framing World",
    description:
      "Choose a finish for Shadow Elegance, from rolled canvas to a framed print. See how the 12 × 17 format fits alongside your existing art.",
  },
  "timeless-craft": {
    title: "Timeless Craft – Gallery Wall Art | Framing World",
    description:
      "Explore the Timeless Craft gallery wall arrangement. Compare paper finishes and check the overall layout before choosing a spot for the set.",
  },
  "majnu-bhai": {
    title: "Majnu Bhai – Canvas Art Print | Framing World",
    description:
      "See Majnu Bhai on canvas in sizes starting at 15 × 10. Review the proportions and choose a rolled or framed version online.",
  },
  "jardin-elegant": {
    title: "Jardin Élégant – Canvas Art Print | Framing World",
    description:
      "Explore Jardin Élégant on canvas, starting at 12 × 17. Compare the rolled print with framed options to find a fit for your wall.",
  },
  "jardin-noir": {
    title: "Jardin Noir – Gallery Wall Art | Framing World",
    description:
      "Compare wooden and synthetic frames for Jardin Noir. Choose a paper finish and see how the pieces fit together as a gallery wall.",
  },
  "fleur-dor": {
    title: "Fleur d'Or – Canvas Art Print | Framing World",
    description:
      "Choose a finish for Fleur d'Or, from rolled canvas to a framed print. See how the 12 × 17 format fits alongside your existing art.",
  },
  "gilded-ascent": {
    title: "Gilded Ascent – Canvas Art Print | Framing World",
    description:
      "Bring Gilded Ascent into your room as a canvas print. Compare the 12 × 17 option with larger sizes and check the frame finishes.",
  },
  "golden-embrace": {
    title: "Golden Embrace – Gallery Wall Art | Framing World",
    description:
      "Plan a gallery wall around Golden Embrace. View the full arrangement and compare how different paper surfaces suit the artwork.",
  },
  "golden-reverie": {
    title: "Golden Reverie – Canvas Art Print | Framing World",
    description:
      "Explore Golden Reverie on canvas, starting at 12 × 12. Compare the rolled print with framed options to find a fit for your wall.",
  },
  "imperial-bloom": {
    title: "Imperial Bloom – Gallery Wall Art | Framing World",
    description:
      "Explore the Imperial Bloom gallery wall arrangement. Compare paper finishes and check the overall layout before choosing a spot for the set.",
  },
  "wild-reverie": {
    title: "Wild Reverie – Gallery Wall Art | Framing World",
    description:
      "Compare wooden and synthetic frames for Wild Reverie. Choose a paper finish and see how the pieces fit together as a gallery wall.",
  },
  "vivid-essence": {
    title: "Vivid Essence – Canvas Art Print | Framing World",
    description:
      "Bring Vivid Essence into your room as a canvas print. Compare the 12 × 12 option with larger sizes and check the frame finishes.",
  },
  "golden-stillness": {
    title: "Golden Stillness – Canvas Art Print | Framing World",
    description:
      "See Golden Stillness on canvas in sizes starting at 12 × 12. Review the proportions and choose a rolled or framed version online.",
  },
  "timeless-vows": {
    title: "Timeless Vows – Gallery Wall Art | Framing World",
    description:
      "Explore the Timeless Vows gallery wall arrangement. Compare paper finishes and check the overall layout before choosing a spot for the set.",
  },
  "coastal-reverie": {
    title: "Coastal Reverie – Canvas Art Print | Framing World",
    description:
      "View Coastal Reverie as a canvas print. Try the 12 × 12 size for a small space or compare larger formats for a feature wall.",
  },
  "silent-inquiry": {
    title: "Silent Inquiry – Gallery Wall Art | Framing World",
    description:
      "Plan a gallery wall around Silent Inquiry. View the full arrangement and compare how different paper surfaces suit the artwork.",
  },
  "solar-reverie": {
    title: "Solar Reverie – Canvas Art Print | Framing World",
    description:
      "Bring Solar Reverie into your room as a canvas print. Compare the 12 × 17 option with larger sizes and check the frame finishes.",
  },
  "chromatic-muse": {
    title: "Chromatic Muse – Canvas Art Print | Framing World",
    description:
      "Choose a finish for Chromatic Muse, from rolled canvas to a framed print. See how the 12 × 17 format fits alongside your existing art.",
  },
  "noir-arabesque": {
    title: "Noir Arabesque – Gallery Wall Art | Framing World",
    description:
      "Explore the Noir Arabesque gallery wall arrangement. Compare paper finishes and check the overall layout before choosing a spot for the set.",
  },
  venice: {
    title: "Venice – Canvas Art Print | Framing World",
    description:
      "See Venice on canvas in sizes starting at 12 × 17. Review the proportions and choose a rolled or framed version online.",
  },
  "timeless-crossing": {
    title: "Timeless Crossing – Canvas Art Print | Framing World",
    description:
      "Explore Timeless Crossing on canvas, starting at 12 × 17. Compare the rolled print with framed options to find a fit for your wall.",
  },
  "sunlit-passage": {
    title: "Sunlit Passage – Canvas Art Print | Framing World",
    description:
      "View Sunlit Passage as a canvas print. Try the 12 × 17 size for a small space or compare larger formats for a feature wall.",
  },
  "iron-elegance": {
    title: "Iron Elegance – Canvas Art Print | Framing World",
    description:
      "Choose a finish for Iron Elegance, from rolled canvas to a framed print. See how the 12 × 17 format fits alongside your existing art.",
  },
  "gran-vista": {
    title: "Gran Vista – Canvas Art Print | Framing World",
    description:
      "Bring Gran Vista into your room as a canvas print. Compare the 12 × 17 option with larger sizes and check the frame finishes.",
  },
  "golden-minarets": {
    title: "Golden Minarets – Canvas Art Print | Framing World",
    description:
      "See Golden Minarets on canvas in sizes starting at 12 × 17. Review the proportions and choose a rolled or framed version online.",
  },
  "eternal-majesty": {
    title: "Eternal Majesty – Canvas Art Print | Framing World",
    description:
      "Explore Eternal Majesty on canvas, starting at 12 × 17. Compare the rolled print with framed options to find a fit for your wall.",
  },
  "citrus-riviera": {
    title: "Citrus Riviera – Canvas Art Print | Framing World",
    description:
      "View Citrus Riviera as a canvas print. Try the 12 × 17 size for a small space or compare larger formats for a feature wall.",
  },
  "canal-heritage": {
    title: "Canal Heritage – Canvas Art Print | Framing World",
    description:
      "Choose a finish for Canal Heritage, from rolled canvas to a framed print. See how the 12 × 17 format fits alongside your existing art.",
  },
  "andalusian-grace": {
    title: "Andalusian Grace – Canvas Art Print | Framing World",
    description:
      "Bring Andalusian Grace into your room as a canvas print. Compare the 12 × 17 option with larger sizes and check the frame finishes.",
  },
  "midnight-reverie": {
    title: "Midnight Reverie – Canvas Art Print | Framing World",
    description:
      "See Midnight Reverie on canvas in sizes starting at 12 × 17. Review the proportions and choose a rolled or framed version online.",
  },
  "monochrome-reverie": {
    title: "Monochrome Reverie – Canvas Art Print | Framing World",
    description:
      "Explore Monochrome Reverie on canvas, starting at 12 × 12. Compare the rolled print with framed options to find a fit for your wall.",
  },
  "noir-whirl": {
    title: "Noir Whirl – Canvas Art Print | Framing World",
    description:
      "View Noir Whirl as a canvas print. Try the 12 × 17 size for a small space or compare larger formats for a feature wall.",
  },
  "eternal-ascent": {
    title: "Eternal Ascent – Canvas Art Print | Framing World",
    description:
      "Choose a finish for Eternal Ascent, from rolled canvas to a framed print. See how the 12 × 12 format fits alongside your existing art.",
  },
  "timeless-vista": {
    title: "Timeless Vista – Gallery Wall Art | Framing World",
    description:
      "Compare wooden and synthetic frames for Timeless Vista. Choose a paper finish and see how the pieces fit together as a gallery wall.",
  },
  "golden-haven": {
    title: "Golden Haven – Gallery Wall Art | Framing World",
    description:
      "Explore the Golden Haven gallery wall arrangement. Compare paper finishes and check the overall layout before choosing a spot for the set.",
  },
  "veiled-identity": {
    title: "Veiled Identity – Canvas Art Print | Framing World",
    description:
      "Explore Veiled Identity on canvas, starting at 12 × 12. Compare the rolled print with framed options to find a fit for your wall.",
  },
  "harbor-serenity": {
    title: "Harbor Serenity – Canvas Art Print | Framing World",
    description:
      "Bring Harbor Serenity into your room as a canvas print. Compare the 12 × 18 option with larger sizes and check the frame finishes.",
  },
  "monochrome-drift": {
    title: "Monochrome Drift – Gallery Wall Art | Framing World",
    description:
      "Compare wooden and synthetic frames for Monochrome Drift. Choose a paper finish and see how the pieces fit together as a gallery wall.",
  },
  "verdant-escape": {
    title: "Verdant Escape – Archival Wall Print | Framing World",
    description:
      "View Verdant Escape on enhanced matt archival paper. Compare the available display options and check the finished dimensions for your wall.",
  },
  "celestial-voyage": {
    title: "Celestial Voyage – Canvas Art Print | Framing World",
    description:
      "View Celestial Voyage as a canvas print. Try the 15 × 10 size for a small space or compare larger formats for a feature wall.",
  },
  "series-4": {
    title: "Herman Series 4 – Canvas Art Print | Framing World",
    description:
      "View Series 4 from the Herman collection as a 10 × 8 inch print. Compare matt polyester and fine art canvas for your display.",
  },
  "series-3": {
    title: "Herman Series 3 – Canvas Art Print | Framing World",
    description:
      "View Series 3 from the Herman collection as a 10 × 8 inch print. Compare matt polyester and fine art canvas for your display.",
  },
  "series-2": {
    title: "Herman Series 2 – Canvas Art Print | Framing World",
    description:
      "View Series 2 from the Herman collection as a 10 × 8 inch print. Compare matt polyester and fine art canvas for your display.",
  },
  "art-by-herman": {
    title: "Herman Series 1 – Canvas Art Print | Framing World",
    description:
      "View Series 1 from the Herman collection as a 10 × 8 inch print. Compare matt polyester and fine art canvas for your display.",
  },
  "the-serenity-collection": {
    title: "The Serenity Collection – Gallery Wall Art | Framing World",
    description:
      "View The Serenity Collection from the Framing World wall gallery. Check the print finish and allow space around each piece when planning your display.",
  },
  "aqua-legacy": {
    title: "Aqua Legacy – Gallery Wall Art | Framing World",
    description:
      "Explore the Aqua Legacy gallery wall arrangement. Compare paper finishes and check the overall layout before choosing a spot for the set.",
  },
  "natural-pair": {
    title: "Natural Pair – Gallery Wall Art | Framing World",
    description:
      "See how the pieces in Natural Pair work together on a wall. Review the print options and plan the spacing above a sofa or console.",
  },
  "102-natural": {
    title: "Elevated Horizons – Gallery Wall Art | Framing World",
    description:
      "Plan a gallery wall around Elevated Horizons. View the full arrangement and compare how different paper surfaces suit the artwork.",
  },
  "gallry-wall-set-of-2": {
    title: "Gallery Wall Set of 2 Wooden Frames | Framing World",
    description:
      "Display two favourite photographs side by side in wooden frames with glass. Try the pair above a desk or on a narrow section of wall.",
  },
  "gallry-wall-set-of-three-1": {
    title: "Gallery Wall Trio – Framed Photographs | Framing World",
    description:
      "Group three framed photographs on one wall. Explore the wooden frames and glass finish and plan the spacing for your display.",
  },
  "gallry-wall-set-of-three": {
    title: "Monochrome Gallery Wall Set of 3 | Framing World",
    description:
      "Create a black-and-white gallery wall with three monochrome art prints in wooden frames. View the set and plan a balanced arrangement.",
  },
  "canvas-printing": {
    title: "Canvas Printing in Delhi – Order Online | Framing World",
    description:
      "Turn a photo or artwork into a canvas print. Compare three canvas materials, select your size and order a rolled or stretched canvas online.",
  },
  "gallry-wall-set-of-4": {
    title: "Black & White Portrait Gallery Set of 4 | Framing World",
    description:
      "Hang four black-and-white portraits together in wooden frames. Explore the arrangement and check how much wall space the group needs.",
  },
  "gallry-set-of-4": {
    title: "Heartfelt Showcase – Gallery Wall Frames | Framing World",
    description:
      "Plan a personal photo wall with Heartfelt Showcase. View the wooden frames and glass finish, then decide how to arrange the set in your room.",
  },
  "gallry-wall-set-of-3": {
    title: "Admire Scene – Wooden Gallery Wall Frames | Framing World",
    description:
      "Explore the Admire Scene gallery wall arrangement. See how wooden frames and glass bring the pictures together as a single display.",
  },
  "gallry-wall-set-of-7": {
    title: "Gallery Wall Set of 7 Wooden Frames | Framing World",
    description:
      "Build a gallery wall with seven wooden frames. Check the layout and leave room between pictures before marking the hanging points.",
  },
  "acrylic-prints": {
    title: "Acrylic Photo Prints Online | Framing World",
    description:
      "Print a photograph on acrylic for a glossy, contemporary display. Compare print sizes and mounting options to suit your wall.",
  },
  "mini-print": {
    title: "Mini Acrylic Photo Prints | Framing World",
    description:
      "Turn a favourite snapshot into a compact acrylic print. Check the dimensions for a desk, shelf or small personalised gift.",
  },
  "wooden-printing": {
    title: "Custom Photo Printing on Wood | Framing World",
    description:
      "Explore photos printed on wood for a warmer display. Review the available sizes and consider how the surface will complement your image.",
  },
  "table-top-frame": {
    title: "Tabletop Acrylic Photo Prints | Framing World",
    description:
      "Display a photo on your desk or bedside table with a tabletop acrylic print. Check the available sizes to find a fit for your space.",
  },
  "poloroid-prints": {
    title: "Retro Instant-Style Photo Prints | Framing World",
    description:
      "Give digital snapshots the look of instant photos. Choose images for a scrapbook, a small wall display or a personalised keepsake.",
  },
  "51-brown": {
    title: "Brown Tabletop Photo Frame – Model 51 | Framing World",
    description:
      "Place a favourite portrait on a shelf or desk in the brown Model 51 frame. Explore the glass and archival print options for your photograph.",
  },
  "355-golden-with": {
    title: "Gold Wooden Picture Frame – Model 355 | Framing World",
    description:
      "Add a gold border to a photograph or artwork with the Model 355 wooden frame. Compare the finish with your print and check sizing online.",
  },
  "mini-prints": {
    title: "Mini Photo Prints – Set of 5 | Framing World",
    description:
      "Print five small photographs on enhanced matt archival paper. The 2 × 3 inch format fits neatly into an album, a gift envelope or a collage.",
  },
  strip: {
    title: "Photo Strip Prints on Archival Paper | Framing World",
    description:
      "Arrange favourite snapshots in a narrow 2 × 8 inch photo strip. Explore the enhanced matt paper finish for a keepsake or album.",
  },
  "archival-bookmark-prints": {
    title: "Archival Bookmark Prints – Set of 2 | Framing World",
    description:
      "Turn photographs or artwork into a pair of 2 × 8 inch bookmarks on enhanced matt archival paper. Choose a design for yourself or a gift.",
  },
  "square-fine-art-prints": {
    title: "Square Fine Art Prints on Archival Paper | Framing World",
    description:
      "Print photographs or illustrations in a square format on enhanced matt archival paper. Review the crop and choose a border or full-bleed finish.",
  },
  "classic-fine-art-prints": {
    title: "Rectangular Fine Art Prints | Framing World",
    description:
      "Choose a rectangular fine art print for a portrait or landscape. Check the image proportions and explore the enhanced matt archival paper finish.",
  },
  "wooden-stretcher": {
    title: "Wooden Canvas Stretcher Frame | Framing World",
    description:
      "Support a painting or printed canvas with an imported wood stretcher. Check the fixed frame size and allow enough canvas to wrap the edges.",
  },
  "352": {
    title: "Imported Wooden Picture Frame – Model 352 | Framing World",
    description:
      "Explore the Model 352 wooden frame for a photograph or art print. View the profile and compare print and glass options for your picture.",
  },
  "305-black-with-red-line": {
    title: "Black Wooden Frame With Red Line – 305 | Framing World",
    description:
      "Pick up a red detail in your artwork with a fine line of colour around the black Model 305 frame. Check sizes for your photo or print.",
  },
  "204-molding": {
    title: "Wooden Frame Moulding – Model 204 | Framing World",
    description:
      "View the 204 wooden frame profile in dark brown, grey and natural wood. Match the edge to your print and get a quote for custom framing.",
  },
  "402-molding": {
    title: "Wooden Frame Moulding – Model 402 | Framing World",
    description:
      "Consider grey, brown and dark brown for the Model 402 frame moulding. See the profile detail and ask our Delhi studio about a made-to-size frame.",
  },
  "401-molding": {
    title: "Wooden Frame Moulding – Model 401 | Framing World",
    description:
      "Explore Model 401 in brown, natural wood and grey. Compare this wooden moulding with your artwork and ask about pricing for your frame size.",
  },
  "152-double-mount-picture-frame": {
    title: "Double Mount Picture Frame – Model 152 | Framing World",
    description:
      "Give your picture a layered border with the Model 152 double mount frame. Review the opening and overall dimensions before choosing a size.",
  },
  "351-molding": {
    title: "Wooden Frame Moulding – Model 351 | Framing World",
    description:
      "Consider dark grey, grey and black for the Model 351 frame moulding. See the profile detail and ask our Delhi studio about a made-to-size frame.",
  },
  "206-molding": {
    title: "Wooden Frame Moulding – Model 206 | Framing World",
    description:
      "Explore Model 206 in gold. Compare this wooden moulding with your artwork and ask about pricing for your frame size.",
  },
  "200": {
    title: "Wooden Frame Moulding – Model 200 | Framing World",
    description:
      "View the 200 wooden frame profile in grey, natural wood and white. Match the edge to your print and get a quote for custom framing.",
  },
  "102-molding": {
    title: "Wooden Frame Moulding – Model 102 | Framing World",
    description:
      "Consider black, brown and natural wood for the Model 102 frame moulding. See the profile detail and ask our Delhi studio about a made-to-size frame.",
  },
  "355-molding": {
    title: "Wooden Frame Moulding – Model 355 | Framing World",
    description:
      "Explore Model 355 in golden, natural wood and grey. Compare this wooden moulding with your artwork and ask about pricing for your frame size.",
  },
  "304-molding": {
    title: "Wooden Frame Moulding – Model 304 | Framing World",
    description:
      "View the 304 wooden frame profile in dark brown, black and natural wood. Match the edge to your print and get a quote for custom framing.",
  },
  "302-molding": {
    title: "Wooden Frame Moulding – Model 302 | Framing World",
    description:
      "Consider grey, black and champagne for the Model 302 frame moulding. See the profile detail and ask our Delhi studio about a made-to-size frame.",
  },
  "205-molding": {
    title: "Wooden Frame Moulding – Model 205 | Framing World",
    description:
      "Explore Model 205 in golden, black and grey. Compare this wooden moulding with your artwork and ask about pricing for your frame size.",
  },
  "202-molding": {
    title: "Wooden Frame Moulding – Model 202 | Framing World",
    description:
      "View the 202 wooden frame profile in dark brown, black and natural wood. Match the edge to your print and get a quote for custom framing.",
  },
  "153-molding": {
    title: "Wooden Frame Moulding – Model 153 | Framing World",
    description:
      "Consider grey, natural wood and black for the Model 153 frame moulding. See the profile detail and ask our Delhi studio about a made-to-size frame.",
  },
  "51-molding": {
    title: "Wooden Frame Moulding – Model 51 | Framing World",
    description:
      "Explore Model 51 in black, white and brown. Compare this wooden moulding with your artwork and ask about pricing for your frame size.",
  },
  "50-molding": {
    title: "Wooden Frame Moulding – Model 50 | Framing World",
    description:
      "View the 50 wooden frame profile in black, white and champagne. Match the edge to your print and get a quote for custom framing.",
  },
  "72-molding": {
    title: "Wooden Frame Moulding – Model 72 | Framing World",
    description:
      "Consider grey, dark brown and natural wood for the Model 72 frame moulding. See the profile detail and ask our Delhi studio about a made-to-size frame.",
  },
  "71-molding": {
    title: "Wooden Frame Moulding – Model 71 | Framing World",
    description:
      "Explore Model 71 in grey, champagne and natural wood. Compare this wooden moulding with your artwork and ask about pricing for your frame size.",
  },
  "42-molding": {
    title: "Champagne Frame Moulding – Model 42 | Framing World",
    description:
      "Explore the champagne finish on the Model 42 frame moulding. Check the profile width and discuss custom sizing with the Delhi studio.",
  },
  "43-molding": {
    title: "Wooden Frame Moulding – Model 43 | Framing World",
    description:
      "Consider black, white and champagne for the Model 43 frame moulding. See the profile detail and ask our Delhi studio about a made-to-size frame.",
  },
  "502-molding": {
    title: "Wooden Frame Moulding – Model 502 | Framing World",
    description:
      "Explore Model 502 in black, grey and silver. Compare this wooden moulding with your artwork and ask about pricing for your frame size.",
  },
  "208-molding": {
    title: "Wooden Frame Moulding – Model 208 | Framing World",
    description:
      "View the 208 wooden frame profile in dark brown, black and brown. Match the edge to your print and get a quote for custom framing.",
  },
  "105-white-frame": {
    title: "White Wooden Photo Frame – Model 105 | Framing World",
    description:
      "Give a photograph a light border with the white Model 105 frame. See how the finish looks against your wall and choose a print size.",
  },
  "molding-product-16": {
    title: "Wooden Frame Moulding – Model 403 | Framing World",
    description:
      "Explore Model 403 in brown, black and grey. Compare this wooden moulding with your artwork and ask about pricing for your frame size.",
  },
  "molding-product-15": {
    title: "Wooden Frame Moulding – Model 305 | Framing World",
    description:
      "View the 305 wooden frame profile in golden, brownish red and dark brown. Match the edge to your print and get a quote for custom framing.",
  },
  "molding-product-14": {
    title: "Wooden Frame Moulding – Model 301 | Framing World",
    description:
      "Consider brown, black and natural wood for the Model 301 frame moulding. See the profile detail and ask our Delhi studio about a made-to-size frame.",
  },
  "molding-product-13": {
    title: "Wooden Frame Moulding – Model 207 | Framing World",
    description:
      "Explore Model 207 in black, natural wood and golden. Compare this wooden moulding with your artwork and ask about pricing for your frame size.",
  },
  "molding-product-12": {
    title: "Wooden Frame Moulding – Model 151 | Framing World",
    description:
      "View the 151 wooden frame profile in black, brown and champagne. Match the edge to your print and get a quote for custom framing.",
  },
  "molding-product-11": {
    title: "Wooden Frame Moulding – Model 105 | Framing World",
    description:
      "Compare natural wood with brown finishes featuring a silver line or gold foil. See the Model 105 moulding and request a quote for your frame.",
  },
  "molding-product-1": {
    title: "Wooden Frame Moulding – Model 73 | Framing World",
    description:
      "Explore Model 73 in grey, natural wood and champagne. Compare this wooden moulding with your artwork and ask about pricing for your frame size.",
  },
  "304-brown-wooden-frame": {
    title: "Brown Wooden Photo Frame – Model 304 | Framing World",
    description:
      "View the Model 304 brown wooden frame with your choice of glass and archival print options. Check the size before ordering online.",
  },
  "102-brown-wooden-frame": {
    title: "Brown Wooden Photo Frame – Model 102 | Framing World",
    description:
      "View the Model 102 brown wooden frame with your choice of glass and archival print options. Check the size before ordering online.",
  },
  "202-black-wooden-frame": {
    title: "Black Wooden Photo Frame – Model 202 | Framing World",
    description:
      "View the Model 202 black wooden frame with your choice of glass and archival print options. Check the size before ordering online.",
  },
  "208-black-wooden-frame": {
    title: "Black Wooden Photo Frame – Model 208 | Framing World",
    description:
      "View the Model 208 black wooden frame with your choice of glass and archival print options. Check the size before ordering online.",
  },
  "152-black-wooden-frame": {
    title: "Black Wooden Photo Frame – Model 152 | Framing World",
    description:
      "View the Model 152 black wooden frame with your choice of glass and archival print options. Check the size before ordering online.",
  },
  "105-brown-wooden-frame": {
    title: "Brown Wooden Photo Frame – Model 105 | Framing World",
    description:
      "View the Model 105 brown wooden frame with your choice of glass and archival print options. Check the size before ordering online.",
  },
  "153-boat": {
    title: "Model 153 Wooden Frame With Boat Artwork | Framing World",
    description:
      "See how the Model 153 wooden frame surrounds a boating scene. Review the frame details and ask the studio about fitting your own photograph.",
  },
  "black-frame-with-golden-line": {
    title: "Black Photo Frame With Gold Line | Framing World",
    description:
      "A fine gold line adds a warm accent to this black frame. Compare the edge detail with your artwork and choose a size for your print.",
  },
  "classic-black-wooden-frame": {
    title: "Black Wooden Frame With Silver Line | Framing World",
    description:
      "Pair a cool-toned photograph or monochrome print with a classic black wooden frame. A silver line adds a subtle highlight around the picture.",
  },
  "frame-molding-call-for-pricing": {
    title: "Wooden Frame Moulding – Model 41 | Framing World",
    description:
      "Consider black, white and champagne for the Model 41 frame moulding. See the profile detail and ask our Delhi studio about a made-to-size frame.",
  },
  canvas5: {
    title: "Black Botanical Silhouette Canvas Print | Framing World",
    description:
      "Six leaves on a single stem stand out against a soft abstract background. View the botanical canvas and check the proportions for a narrow wall.",
  },
  canvas4: {
    title: "Surreal Landscape Canvas Print | Framing World",
    description:
      "Two figures stand in an open, dreamlike landscape. Explore this wide canvas print and check its dimensions for a space above a sofa or console.",
  },
  canvas3: {
    title: "Venetian Canal Canvas Print | Framing World",
    description:
      "Bring a quiet Venetian canal scene into a reading corner or hallway. Explore the canvas print and plan the frame around its vertical format.",
  },
  canvas2: {
    title: "Monochrome Hilltop Canvas Print | Framing World",
    description:
      "A lone figure looks out from a hill in this black-and-white illustration. See the canvas format and choose a spot where the silhouette stands out.",
  },
  canvas: {
    title: "Black & White Abstract Canvas Print | Framing World",
    description:
      "Explore a square abstract composition in black, white and grey. View the rolled canvas print and consider a slim frame for a clean edge.",
  },
}

/** /blogs/news/[slug] routes (82 non-flagged entries; 10 flagged entries excluded). */
export const ARTICLE_SEO: Record<string, SeoEntry> = {
  "ar-technology-for-interior-design-see-your-photo-frame-on-the-wall-before-purchasing": {
    title: "Preview Photo Frames on Your Wall With AR | Framing World",
    description:
      "Will that frame fit above the sofa? See how augmented reality helps you preview scale, placement and colour in your room before you buy.",
  },
  "face-mounting-acrylic-printing-technology-modern-alternatives-to-traditional-frames": {
    title: "Acrylic Face Mounting vs Acrylic Printing | Framing World",
    description:
      "Compare a photo bonded to acrylic with an image printed directly on the surface. See how the two methods affect depth, detail and finish.",
  },
  "ai-color-restoration-how-old-black-and-white-photos-can-be-recreated-for-framing": {
    title: "Restoring Colour to Old Family Photos With AI",
    description:
      "Explore how AI adds colour to black-and-white photos and what to check in faces, clothing and backgrounds before framing a restored print.",
  },
  "ai-photo-enhancement-how-artificial-intelligence-is-improving-custom-photo-frames": {
    title: "AI Photo Enhancement Before Framing | Framing World",
    description:
      "Find out how sharpening, noise reduction and resolution affect a framed enlargement, and where to look for unnatural details before printing.",
  },
  "what-is-giclee-printing-benefits-process-and-applications": {
    title: "What Is Giclée Printing and How Does It Work?",
    description:
      "Learn how inkjet technology, pigment inks and paper work together in giclée printing and why artists use it to reproduce detailed artwork.",
  },
  "framing-shop-in-delhi-custom-frames-printing-and-mounting-services": {
    title: "What to Ask a Framing Shop in Delhi | Framing World",
    description:
      "Taking artwork to a Delhi framer? Find out which measurements to bring and what to ask about printing, mounting and frame finishes.",
  },
  "frame-gallery-how-to-display-photos-and-artwork": {
    title: "How to Display Photos and Artwork Together | Framing World",
    description:
      "Mix portraits, prints and paintings in one frame gallery. Use spacing, shared colours and a focal piece to bring different sizes together.",
  },
  "digital-art-to-physical-frame-how-ai-art-is-creating-new-framing-trends": {
    title: "From AI Artwork to a Physical Print | Framing World",
    description:
      "Turn an AI-generated image into a piece you can hang. Consider resolution, print proportions and frame depth before choosing the final size.",
  },
  "best-photo-frames-for-travel-memories-vacation-pictures": {
    title: "Photo Frame Ideas for Travel Memories | Framing World",
    description:
      "Pair landscapes, street scenes and candid holiday photos with frames that suit each destination. Plan a display around one trip or several.",
  },
  "what-does-a-professional-frame-manufacturer-offer": {
    title: "What Does a Frame Manufacturer Do? | Framing World",
    description:
      "Follow a frame from material selection to cutting, joining and finishing. Learn what to ask a manufacturer about sizes and custom work.",
  },
  "how-is-essential-materials-equipment-and-services-important-in-framing-industry": {
    title: "Picture Framing Materials and Equipment | Framing World",
    description:
      "Get to know the tools and materials behind a finished frame, from moulding and mount board to cutting equipment and protective glazing.",
  },
  "canvas-print-trends-2026-how-to-turn-your-walls-into-a-personal-art-gallery": {
    title: "Canvas Print Trends for Home Galleries | Framing World",
    description:
      "Plan a home gallery with canvas prints. Compare one large artwork with a series of smaller pieces and decide how much space to leave between them.",
  },
  "acrylic-photo-prints-vs-traditional-frames-understanding-the-difference": {
    title: "Acrylic Photo Prints vs Traditional Frames | Framing World",
    description:
      "Compare the edge detail, reflections and visual depth of acrylic prints and framed photos to choose a display for your room.",
  },
  "giclee-printing-the-premium-choice-for-museum-quality-art-reproduction": {
    title: "Giclée Prints for Fine Art Reproduction | Framing World",
    description:
      "Reproducing an original painting? Learn how paper texture, colour matching and fine detail influence the appearance of a giclée print.",
  },
  "why-handmade-photo-frames-are-worth-the-investment": {
    title: "Are Handmade Photo Frames Worth the Cost? | Framing World",
    description:
      "See where the cost of a handmade frame goes, from fitting unusual sizes to finishing the corners and choosing materials for your picture.",
  },
  "how-to-turn-walls-into-beautiful-centre-pieces": {
    title: "How to Create a Focal Point With Wall Art | Framing World",
    description:
      "Turn a blank wall into the centre of a room. Start with one artwork, then use lighting, scale and nearby furniture to guide its placement.",
  },
  "ai-generated-art-and-custom-framing-a-new-trend-in-modern-home-decor-2026": {
    title: "AI Art and Custom Frames in Modern Homes | Framing World",
    description:
      "See how a custom frame can connect AI-generated art with the colours and materials in your home, from natural wood to a thin black edge.",
  },
  "handmade-photo-frames-vs-machine-made-frames-which-one-should-you-choose": {
    title: "Handmade vs Machine-Made Photo Frames | Framing World",
    description:
      "Compare the fit, finish, price and production time of handmade and machine-made frames for a standard print or an unusual piece of art.",
  },
  "home-interior-design-trends-in-india": {
    title: "Interior Design Trends for Indian Homes | Framing World",
    description:
      "Explore how colours, materials and framed artwork shape Indian interiors. Pick details that work with your furniture and the light in your room.",
  },
  "modern-wall-decor-ideas-for-indian-homes-from-statement-mirrors-to-heritage-inspired-art": {
    title: "Modern Indian Wall Décor Ideas | Framing World",
    description:
      "Combine statement mirrors, heritage-inspired prints and contemporary frames. Find a balance between decorative detail and open wall space.",
  },
  "why-acrylic-photo-prints-are-trending-in-2026": {
    title: "Why Acrylic Photo Prints Look Different | Framing World",
    description:
      "Discover how a glossy acrylic surface affects colour and depth. Think about window reflections and viewing angles before choosing a wall.",
  },
  "the-connected-living-room-smart-home-decor-ideas-for-modern-families": {
    title: "Smart Décor for a Connected Living Room | Framing World",
    description:
      "Plan a family living room where screens, lighting and framed art share the same wall without competing for attention.",
  },
  "custom-photo-frames-vs-ready-made-frames-which-is-better": {
    title: "Custom vs Ready-Made Photo Frames | Framing World",
    description:
      "Does your print fit a standard frame? Compare sizing, mount options and cost to decide when a made-to-measure frame is worth ordering.",
  },
  "photo-printing-vs-acrylic-photo-printing-which-lasts-longer": {
    title: "Photo Paper vs Acrylic Print Longevity | Framing World",
    description:
      "Compare how paper and acrylic prints respond to light, handling and everyday cleaning. Choose a display method for the room you have in mind.",
  },
  "how-custom-framing-protects-your-photos-for-years": {
    title: "How Custom Framing Protects Photographs | Framing World",
    description:
      "Learn how glazing, backing and a mount work together to separate a photo from the glass and reduce common sources of damage.",
  },
  "photo-frame-buying-guide-2026-how-to-choose-the-perfect-frame-for-every-space": {
    title: "How to Choose a Photo Frame for Any Room | Framing World",
    description:
      "Start with the dimensions of your picture and the wall around it. Compare widths, colours and finishes for bedrooms, halls and living rooms.",
  },
  "best-online-photo-framing-services-in-india-tips-for-choosing-the-frame": {
    title: "Choosing an Online Framing Service in India | Framing World",
    description:
      "Compare online framers by size choices, preview tools, material details and delivery information before sending a favourite photo to print.",
  },
  "how-uv-protective-glass-keeps-your-artwork-looking-new": {
    title: "What UV-Protective Glass Does for Art | Framing World",
    description:
      "Learn how UV-filtering glass can slow fading in photos and works on paper, and why the position of a frame still matters.",
  },
  "home-decor-trends-2026-transform-your-space-with-the-latest-styles": {
    title: "Home Décor Trends for 2026 | Framing World",
    description:
      "Explore colours, textures and wall displays for 2026. Try a different frame finish or rearrange artwork to update a room you already love.",
  },
  "ai-and-home-decor-how-technology-is-changing-interior-design": {
    title: "AI Tools for Planning Home Décor | Framing World",
    description:
      "See how AI can help you picture different room layouts, colour palettes and artwork sizes before moving furniture or buying frames.",
  },
  "why-personalised-wall-art-is-trending-in-2026": {
    title: "Personalised Wall Art Ideas | Framing World",
    description:
      "Design a wall around your own photographs, names and milestones. Find ways to make a personal display feel at home in a shared space.",
  },
  "best-wall-art-ideas-for-living-room-decoration-guide-in-2026": {
    title: "Living Room Wall Art Ideas for 2026 | Framing World",
    description:
      "Choose art for the wall above a sofa, a narrow corner or an open living area. Compare statement prints with smaller framed groups.",
  },
  "top-framing-trends-why-custom-framing-is-becoming-a-must-have-for-modern-homes": {
    title: "Custom Framing Trends for Modern Homes | Framing World",
    description:
      "Explore how frame profiles, border widths and made-to-measure sizes change the way photographs and artwork sit in modern interiors.",
  },
  "diasec-mounting-in-2026-the-ultimate-guide-to-museum-quality-photo-art-display": {
    title: "Diasec Mounting for Photographic Displays | Framing World",
    description:
      "See how a photograph looks when mounted behind acrylic. Explore depth, surface reflections and display choices for a gallery setting.",
  },
  "wedding-photo-framing-ideas-creative-ways-to-preserve-your-special-memories": {
    title: "Wedding Photo Framing Ideas | Framing World",
    description:
      "Build a wedding display around a favourite portrait, candid moments or a sequence of ceremony photos. Choose frames that work together.",
  },
  "before-and-after-framing-transformations": {
    title: "Before and After Custom Framing | Framing World",
    description:
      "See how a wider mount, a different frame colour or a change of scale can draw attention to details in the same photograph or artwork.",
  },
  "acrylic-framing-vs-glass-framing-which-is-better-in-2026": {
    title: "Acrylic vs Glass Glazing for Picture Frames | Framing World",
    description:
      "Compare weight, clarity, scratch resistance and handling when choosing between acrylic and glass for a small photo or a large framed work.",
  },
  "photo-frame-online-why-floating-frames-are-transforming-modern-interiors": {
    title: "How Floating Frames Work With Canvas Art | Framing World",
    description:
      "Find out how the gap between canvas and frame creates a floating effect. Consider shadow, depth and edge colour when choosing a profile.",
  },
  "best-photo-frame-color-combinations-trends-custom-framing-fine-art-printing-guide": {
    title: "Photo Frame Colour Combinations | Framing World",
    description:
      "Match a frame to the tones in a photograph, the wall behind it or the surrounding furniture. Try contrast, warm wood or a neutral border.",
  },
  "art-framing-in-delhi-modern-office-artwork-framing-ideas": {
    title: "Office Art Framing Ideas for Delhi Workspaces",
    description:
      "Plan artwork for a Delhi reception area, meeting room or corridor. Choose frame sizes and finishes that work across a shared workspace.",
  },
  "top-benefits-of-professional-high-quality-photo-printing-services": {
    title: "Benefits of Professional Photo Printing | Framing World",
    description:
      "See how colour management, paper choice and image preparation affect skin tones, shadow detail and sharpness in a finished photograph.",
  },
  "best-custom-framing-trends-in-2026-for-modern-homes-and-offices": {
    title: "Framing Ideas for Homes and Offices in 2026 | Framing World",
    description:
      "Compare approaches to framing a personal living space and a professional office, from mixed family photographs to coordinated art series.",
  },
  "high-quality-photo-printing-and-custom-framing-work-in-india": {
    title: "Photo Printing and Framing in India | Framing World",
    description:
      "Follow the process from choosing a digital image to selecting paper, a mount and a frame for a finished print in India.",
  },
  "top-benefits-of-professional-art-framing-for-your-home-office": {
    title: "Professional Art Framing for Home and Office | Framing World",
    description:
      "Learn when a professional framer can help with an unusual artwork size, a delicate surface or a consistent look across several rooms.",
  },
  "complete-guide-to-custom-picture-framing-and-fine-art-framing": {
    title: "A Guide to Picture and Fine Art Framing | Framing World",
    description:
      "Understand the differences between framing photographs, works on paper and canvas paintings. Compare mount boards, glazing and frame profiles.",
  },
  "creative-wall-frame-design-ideas-to-transform-your-home-decor": {
    title: "Creative Wall Frame Layouts | Framing World",
    description:
      "Try a symmetrical grid, a staggered arrangement or a mix of large and small frames. Choose a layout that suits your wall and pictures.",
  },
  "top-7-creative-ways-to-display-art-in-your-home": {
    title: "7 Ways to Display Art at Home | Framing World",
    description:
      "Explore seven ways to show art at home, from a single framed centrepiece to a group of smaller works arranged across a wall.",
  },
  "canvas-prints-vs-photo-frames-which-should-you-choose-in-2026": {
    title: "Canvas Prints vs Framed Photos | Framing World",
    description:
      "Compare the texture of canvas with the detail of a framed photograph. Consider room lighting, image size and the look you want on the wall.",
  },
  "photo-frame-manufacturing-cost-profit-margin-explained-complete-guide": {
    title: "Photo Frame Manufacturing Costs and Margins | Framing World",
    description:
      "Explore the costs behind making picture frames, including materials, labour and waste. See how pricing decisions affect the margin on a job.",
  },
  "why-online-picture-framing-services-are-better-than-local-shops-in-2026": {
    title: "Ordering Frames Online vs Visiting a Shop | Framing World",
    description:
      "Compare online previews and ordering convenience with seeing samples in person. Decide which route makes sense for your framing project.",
  },
  "custom-laser-cutting-for-business-everything-you-need-to-know": {
    title: "Custom Laser Cutting for Businesses | Framing World",
    description:
      "Explore how laser cutting works for business projects, what affects the finish and which design details to share when requesting a quote.",
  },
  "framing-world-services-you-need-to-try-today": {
    title: "A Guide to Framing World Services",
    description:
      "Find the right starting point for your project. Explore printing, custom frames and mounting options for photographs, artwork and keepsakes.",
  },
  "photo-frame-decoration-ideas-for-festivals-and-special-occasions": {
    title: "Festival Photo Frame Decoration Ideas | Framing World",
    description:
      "Refresh your photo display for festivals and family celebrations. Combine favourite pictures with seasonal colours and small decorative accents.",
  },
  "digital-photo-printing-and-framing-the-future-of-wall-decor": {
    title: "Digital Photo Printing for Wall Décor | Framing World",
    description:
      "Learn how resolution, cropping and print finish shape a digital photo on the wall. Choose a frame that gives the image enough space.",
  },
  "best-wall-photo-frame-arrangement-ideas-for-bedrooms": {
    title: "Bedroom Photo Frame Arrangement Ideas | Framing World",
    description:
      "Plan a row of prints above a headboard or a small group beside a dresser. Use frame spacing and scale to suit the bedroom layout.",
  },
  "custom-photo-frame-shop-near-me-how-to-choose-the-best-one": {
    title: "Choosing a Custom Framer Near You | Framing World",
    description:
      "Compare nearby framing shops by the samples they show, the questions they ask and the detail in their quotes before leaving your artwork.",
  },
  "diasec-mounting-premium-acrylic-photo-mounting-by-framingworld": {
    title: "Acrylic Photo Mounting at Framing World",
    description:
      "Explore Framing World’s approach to Diasec mounting. Learn what to ask about the photograph, acrylic surface and finished display.",
  },
  "how-to-find-the-best-photo-frame-shop-in-delhi-for-custom-artwork": {
    title: "Finding an Art Framer in Delhi | Framing World",
    description:
      "Looking for a Delhi shop to frame original art? Compare examples of past work and ask how each studio would handle, mount and frame your piece.",
  },
  "how-high-quality-photo-printing-makes-your-memories-last-longer": {
    title: "Making Photo Prints Last Longer | Framing World",
    description:
      "See how paper, ink, storage and display conditions affect a photograph over time. Learn which choices matter before and after printing.",
  },
  "professional-mountboard-cutting-services-for-artwork-framing": {
    title: "Mount Board Cutting for Artwork | Framing World",
    description:
      "See how the opening, border width and cut edge of a mount board affect the look and fit of a photograph or work on paper.",
  },
  "eco-friendly-sustainable-picture-frames-the-future-of-framing": {
    title: "Choosing Sustainable Picture Frames | Framing World",
    description:
      "Consider material sourcing, durability and reuse when buying a picture frame. Find questions to ask about wood, backing and packaging.",
  },
  "step-by-step-guide-to-starting-a-photo-framing-business": {
    title: "How to Start a Photo Framing Business | Framing World",
    description:
      "Plan the first steps of a framing business, from choosing equipment and suppliers to deciding which products and services to offer.",
  },
  "unveil-hidden-beauty-with-framing-world-s-exquisite-collection": {
    title: "Exploring the Framing World Collection",
    description:
      "Browse ideas from Framing World’s collections and compare decorative frames, simple profiles and wall displays for different styles of art.",
  },
  "canvas-printing-laser-mount-cutting-cnc-router-print-mounting": {
    title: "Canvas Printing, CNC Routing and Mounting | Framing World",
    description:
      "See where canvas printing, laser mount cutting, CNC routing and print mounting fit into the process of making a finished display.",
  },
  "high-quality-printing-solutions-turning-images-into-stunning-visual-experiences": {
    title: "Printing Options for Detailed Images | Framing World",
    description:
      "Explore how the printing process, surface and image quality work together to bring out texture, colour and fine lines in a finished piece.",
  },
  "transform-your-memories-into-stunning-works-of-art": {
    title: "Turning Personal Photos Into Wall Art | Framing World",
    description:
      "Choose a meaningful photograph and decide how to crop, enlarge and frame it so the part you remember most stays in focus.",
  },
  "how-framing-world-transforms-spaces-with-custom-frames": {
    title: "Custom Frames for Different Spaces | Framing World",
    description:
      "See how Framing World uses frame proportions, finishes and artwork placement to suit a compact corner, a feature wall or a shared room.",
  },
  "how-ordering-prints-online": {
    title: "How to Order Photo Prints Online | Framing World",
    description:
      "Prepare a photo for online printing. Check the image dimensions, select a print size and review the crop before submitting your order.",
  },
  "trending-custom-photo-frame-styles-transforming-modern-home-decor": {
    title: "Custom Photo Frame Styles for Modern Décor | Framing World",
    description:
      "Compare slim edges, natural wood and decorative profiles. Find a custom frame style that fits the other materials in a modern room.",
  },
  "elevating-art-memories-the-magic-of-museum-grade-custom-framing-and-expert-craftsmanship": {
    title: "What Museum-Grade Framing Involves | Framing World",
    description:
      "Explore the materials and handling behind conservation framing. Learn what to ask about mounts, glazing and how artwork is secured.",
  },
  "personalized-photo-frames-perfect-gifts-keepsakes-for-every-occasion": {
    title: "Personalised Photo Frames as Gifts | Framing World",
    description:
      "Choose a meaningful photo, frame style and size for a birthday, wedding or anniversary gift that fits the recipient’s home.",
  },
  "framing-world-transforming-spaces-with-custom-frames-and-decor": {
    title: "Decorating With Framing World",
    description:
      "Explore ways to coordinate custom frames with room colours, furniture and existing wall décor when planning a new display.",
  },
  "how-to-create-a-stunning-gallery-wall-in-your-living-room": {
    title: "How to Build a Living Room Gallery Wall | Framing World",
    description:
      "Select a group of pictures, test the layout on the floor and plan even gaps before hanging a gallery wall in your living room.",
  },
  "trending-photo-frame-designs-that-turn-your-memories-into-masterpieces": {
    title: "Photo Frame Designs for Family Memories | Framing World",
    description:
      "Match a favourite family photo to a frame design. Compare individual portraits, grouped snapshots and arrangements for milestone moments.",
  },
  "archival-printing-diasec-mounting-face-mounting-your-go-to-guide-for-fine-art-photography": {
    title: "Archival Printing vs Acrylic Face Mounting | Framing World",
    description:
      "Learn where archival printing ends and acrylic face mounting begins. See how photographers combine printing and display techniques.",
  },
  "transform-your-walls-discover-the-magic-of-custom-framing": {
    title: "When to Choose Custom Framing | Framing World",
    description:
      "Explore the difference a tailored frame can make for an oversized print, a sentimental photo or a piece that needs an unusual mount.",
  },
  "archival-photo-printing-amp-custom-framing-why-framing-world-is-the-best-framing-company-in-delhi": {
    title: "Archival Photo Printing and Framing in Delhi | Framing World",
    description:
      "Explore how a Delhi studio can take a photograph from an archival print to a finished frame. Consider paper, mounting and glazing together.",
  },
  "complete-guide-to-modern-wall-moulding-designs-pvc-mouldings-and-architectural-styling": {
    title: "PVC Wall Moulding Design Guide | Framing World",
    description:
      "Compare panel layouts, trim profiles and spacing for decorative wall mouldings. See how architectural details can frame a room.",
  },
  "the-framing-company-custom-picture-framing-near-me": {
    title: "What to Expect From a Local Framing Company | Framing World",
    description:
      "Prepare for a visit to a picture framer. Bring your artwork measurements and ask to see frame samples, mount colours and glazing choices.",
  },
  "photo-frame-business-complete-guide-to-starting-growing-scaling-a-profitable-framing-shop": {
    title: "Growing a Photo Frame Business | Framing World",
    description:
      "Explore how a framing shop can expand its range, manage production costs and plan for more orders while keeping finishes consistent.",
  },
  "vintage-photo-frames-a-timeless-touch-for-your-memories": {
    title: "Vintage Photo Frames for Modern Rooms | Framing World",
    description:
      "Pair antique-style detailing with family portraits or contemporary prints. Explore how aged finishes and ornate edges work in a modern room.",
  },
  "metal-frame-order-service-online-photo-frame-order-guide-in-delhi": {
    title: "Ordering Metal Photo Frames in Delhi | Framing World",
    description:
      "Plan an online metal frame order in Delhi. Check the picture dimensions, profile finish and glazing options before confirming the order.",
  },
}
