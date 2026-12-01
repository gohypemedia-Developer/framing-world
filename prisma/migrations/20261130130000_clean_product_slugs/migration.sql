-- Clean product URLs: duplicated "-copy" handles and misspellings (see lib/product-slug-redirects.ts).
-- Old URLs keep working through permanent redirects in next.config.ts.
CREATE TEMP TABLE "_product_slug_map" ("old_slug" TEXT PRIMARY KEY, "new_slug" TEXT NOT NULL);
INSERT INTO "_product_slug_map" ("old_slug", "new_slug") VALUES
  ('glass-printig', 'acrylic-prints'),
  ('arcylic-prints-copy', 'uv-dtf-sticker'),
  ('moments-forever-copy', 'whispers-of-the-dunes'),
  ('wanderers-horizon-copy-1', 'the-city-between-shadows'),
  ('wanderers-horizon-copy', 'petals-in-stillness'),
  ('heritage-wheels-duo-copy-1', 'waterbound-grace'),
  ('whispering-leaves-copy', 'bloom-and-brushstrokes'),
  ('heritage-wheels-duo-copy', 'whispering-leaves'),
  ('countryside-echoes-copy', 'heritage-wheels-duo'),
  ('cinematic-streets-collection-copy', 'retro-harmony-frames'),
  ('nature-nest-copy-1', 'countryside-echoes'),
  ('nature-nest-copy', 'cinematic-streets-collection'),
  ('generations-of-love-copy', 'nature-nest'),
  ('art-of-strength-copy', 'quad-frame-set'),
  ('golden-haven-copy-1', 'abstract-calm'),
  ('golden-haven-copy', 'timeless-vista'),
  ('elevated-horizons-copy', 'imperial-bloom'),
  ('noir-whirl-copy', 'midnight-reverie'),
  ('veiled-identity-copy-1', 'monochrome-reverie'),
  ('veiled-identity-copy', 'eternal-ascent'),
  ('harbor-serenity-copy-1', 'roma-aurea-fine-art-print'),
  ('harbor-serenity-copy', 'velvet-autumn-fine-art-print'),
  ('roma-aurea-copy', 'roma-aurea-classic');

-- Skip any rename whose target is already taken rather than failing the deploy.
UPDATE "products" AS p
SET "slug" = m."new_slug", "updatedAt" = CURRENT_TIMESTAMP
FROM "_product_slug_map" AS m
WHERE p."slug" = m."old_slug"
  AND NOT EXISTS (SELECT 1 FROM "products" AS taken WHERE taken."slug" = m."new_slug");

-- Banner links saved in the dashboard that point at an old product URL.
UPDATE "banners" AS b
SET "ctaLink" = '/products/' || m."new_slug", "updatedAt" = CURRENT_TIMESTAMP
FROM "_product_slug_map" AS m
WHERE b."ctaLink" = '/products/' || m."old_slug";

-- Misspelled product titles.
UPDATE "products" SET "title" = 'Acrylic Prints', "updatedAt" = CURRENT_TIMESTAMP WHERE "title" = 'Arcylic Prints';
UPDATE "products" SET "title" = 'UV DTF Sticker', "updatedAt" = CURRENT_TIMESTAMP WHERE "title" = 'UV DTF STICKE';

DROP TABLE "_product_slug_map";
