# Move all site content into the database

Today every piece of text and every image on the Aspindo site lives inside the code. This plan moves all of it into your Supabase database, adds an image library, and gives you a private admin area where you can edit the site yourself in both English and Indonesian.

## What you get

- All page text stored in the database, in English and Indonesian side by side.
- All site images uploaded to a storage library, referenced by the pages.
- A sign-in protected admin area at `/admin` to edit text and swap images.
- The public site reads from the database, so edits appear without a code change.

## Database tables

Each table holds one row per item with `_en` and `_id` text columns, plus a sort order and a published flag where it makes sense.

- **site_settings** — contact email, WhatsApp link, copyright line.
- **nav_items** / **footer_links** — menu labels and destinations.
- **home_content** — hero lines, banner title and body, core values, values button, product-selection heading, fleet stats, fleet cards.
- **about_content** — hero title, section title, paragraphs, award counts.
- **contact_content** — COVID banner, intro text, form labels, status messages, both office addresses.
- **awards** — the 17 award entries (kind, year, title, awarded by).
- **products** — the four product families (asphalt, LPG, BBM, seafood): titles, descriptions, shipping lines, inquiry subject and body, hero title, tag, section title and paragraphs, coming-soon copy.
- **product_cards** — the spec cards under each product, with their bullet lines.
- **product_logos** — partner logos (Pertamina, Esso) attached to a product.
- **granular_asphalt_products** — the BGA and LGA pages: name, full name, origin, bitumen content, overview, applications, lab-results copy and report image, inquiry copy.
- **granular_asphalt_benefits** — the benefit items for each of those two pages.
- **media** — the image library: storage path, alt text in both languages, and a stable key the pages use (`hero-home`, `thumb-lpg`, and so on).
- **admin_users** (role table) — who may access the admin area.

Access rules: anyone visiting the site can read published content and images; only signed-in admins can create, edit, or delete. Images live in a public storage bucket; uploads are admin-only.

## Admin area

`/admin`, behind sign-in, with one section per content group: site settings, navigation, home, about, contact, awards, products and their cards, BGA/LGA pages, and the media library. Each editable field shows the English and Indonesian versions together. Lists (awards, cards, benefits) support add, reorder, and remove. The media library supports upload, replace, and alt text.

## Rollout

1. Create all tables, access rules, and the storage bucket, with every current piece of text and image reference seeded in as starting data — the live site looks identical on day one.
2. Upload the existing images to the storage bucket and link them to the media records.
3. Switch the public pages to read from the database, keeping the current layouts and design untouched.
4. Build the admin area and sign-in.

## Technical notes

- Migrations create the schema plus literal seed INSERTs mirroring `src/lib/content.ts` and `src/lib/granular-asphalt.ts`; grants and RLS are set per table (public anon read on published rows, writes gated by a `has_role(auth.uid(),'admin')` security-definer function against a separate `user_roles` table).
- Repeating text groups (hero lines, paragraph arrays, value pairs, stats) are stored as ordered child rows rather than JSON, so they stay editable in the admin UI.
- Public pages fetch through public read-only server functions called from route loaders, preserving SSR and the existing per-route `head()` metadata; admin pages use authenticated server functions under the protected route layout.
- Image references resolve by media key to public storage URLs; the current `src/assets` imports become the seeded uploads. Hero images with absolute storage URLs can then feed `og:image`.
- `src/lib/content.ts` and `src/lib/granular-asphalt.ts` shrink to type definitions only once pages read from the database.
