/**
 * Product URLs renamed for SEO: duplicated "-copy" handles from the old
 * Shopify store and misspellings. Old URLs redirect permanently (see
 * next.config.ts); the database is updated by the
 * 20261130130000_clean_product_slugs migration.
 */
export const PRODUCT_SLUG_REDIRECTS: Record<string, string> = {
  "glass-printig": "acrylic-prints",
  "arcylic-prints-copy": "uv-dtf-sticker",
  "moments-forever-copy": "whispers-of-the-dunes",
  "wanderers-horizon-copy-1": "the-city-between-shadows",
  "wanderers-horizon-copy": "petals-in-stillness",
  "heritage-wheels-duo-copy-1": "waterbound-grace",
  "whispering-leaves-copy": "bloom-and-brushstrokes",
  "heritage-wheels-duo-copy": "whispering-leaves",
  "countryside-echoes-copy": "heritage-wheels-duo",
  "cinematic-streets-collection-copy": "retro-harmony-frames",
  "nature-nest-copy-1": "countryside-echoes",
  "nature-nest-copy": "cinematic-streets-collection",
  "generations-of-love-copy": "nature-nest",
  "art-of-strength-copy": "quad-frame-set",
  "golden-haven-copy-1": "abstract-calm",
  "golden-haven-copy": "timeless-vista",
  "elevated-horizons-copy": "imperial-bloom",
  "noir-whirl-copy": "midnight-reverie",
  "veiled-identity-copy-1": "monochrome-reverie",
  "veiled-identity-copy": "eternal-ascent",
  "harbor-serenity-copy-1": "roma-aurea-fine-art-print",
  "harbor-serenity-copy": "velvet-autumn-fine-art-print",
  "roma-aurea-copy": "roma-aurea-classic",
}
