# Migrate aspindo-front (Aspindo Mutual Group site) to Lovable

The real source is `github.com/billysean/aspindo-front` — a bilingual (English +
Indonesian) company website for **Aspindo Mutual Group**, an Indonesian industrial
supplier (asphalt since 1980, plus LPG, bio-diesel fuel, and an upcoming seafood
business). It's built on Gridsome/Vue 2, which can't run here, so we rebuild it page
for page in this project's React stack, keeping the same content, structure, and look
(white pages, red accents, dark brown footer).

## Pages (English + Indonesian mirror under /id)

- **Home** `/` and `/id` — hero with asphalt-road background ("Indonesia's Leading
  Industrial Supplier"), red intro banner, product carousel (Asphalt, LPG, BBM,
  Seafood) with hover overlays and inquiry links, stats (4 asphalt terminals, 200
  tanker trucks, 2 tanker ships), fleet section with ship images
- **About** `/about`, `/id/about` — company history (founded 1980), HQ + Jakarta SCBD
  branch description with HQ image, awards stats band
- **Products** — `/products/asphalt`, `/products/lpg`, `/products/bbm`,
  `/products/seafood` (and `/id/...` mirrors), each with hero image, product cards
  (e.g. Drum/Bag/Bulk asphalt, LPG 50kg/12kg/Bright Gas, Bio-Diesel), Pertamina/Esso
  partner logos; Seafood page shows "coming soon / submit inquiry"
- **Blog** `/blog`, `/id/blog` — the source's blog page is actually a static awards
  list (2014–2019 Pertamina awards); we reproduce that content
- **Contact** `/contact`, `/id/contact` — contact form (Name/Email/Message) plus head
  office (Surabaya) and Jakarta office addresses, COVID-19 question banner
- 404 page

## Shared layout (both languages)

- Header: Aspindo logo, nav (Home, Products dropdown, Blog, About, Contact), red
  EN/ID language toggle switching between `/` and `/id/...` versions
- Footer: logo, link columns, both office addresses, copyright
- Floating WhatsApp button (wa.me/6281938191551) on every page — using a local icon
  instead of the original's hotlinked one

## Technical approach

- TanStack Start routes mirroring the source paths exactly (`/`, `/about`,
  `/products/asphalt`, ..., `/id`, `/id/about`, ...), each with its own head()
  metadata (title, description, og tags)
- Download the used images from the repo (hero photos, product thumbnails, logo,
  partner logos, HQ, ship, industry background) and ship them as bundled app assets
- Styling: Tailwind v4 semantic tokens in `src/styles.css` — red primary accent,
  dark-brown footer token, gray body text; scroll fade-in animations via Motion
- Contact form: the original used EmailJS with public client-side IDs. We keep the
  same EmailJS configuration so the form keeps working as before; if you'd rather
  not use EmailJS, say so and we'll swap it for a simple backend form
- Content: copied from the source pages; the two Markdown demo posts in the repo are
  Latin filler text, so we skip them (the Blog page shows the awards list instead)
- Dead/unfinished code in the source (empty post stub, commented-out grids, empty
  "Download Catalog" buttons) is cleaned up rather than copied; "Download Catalog"
  buttons are omitted since the source has no catalogs

## Verification

- Every route (EN + ID) loads without errors; dropdown, language toggle, and WhatsApp
  button work; form submits via EmailJS; pages match the source content and layout
