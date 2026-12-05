# Add BGA and LGA asphalt product pages

## Scope
Create dedicated detail pages for Aspindo’s two natural asbuton products:

- **Aspal B 5/20 BGA (Buton Granular Asphalt)** at `/products/asphalt/bga`
- **Aspal B 50/30 LGA (Lawele Granular Asphalt)** at `/products/asphalt/lga`
- Matching Indonesian pages at `/id/products/asphalt/bga` and `/id/products/asphalt/lga`

## Page design
- Keep the current Aspindo brand system: white surfaces, strong red accents, dark brown footer, compact industrial styling, and existing shared header/navigation.
- Give each product a focused photographic asphalt header with its full product name and mine origin immediately visible.
- Present the bitumen percentage and recommended applications as prominent, scannable product facts.
- Use an editorial two-column product overview on desktop that stacks cleanly on mobile.
- Show benefits in a structured grid with restrained icons, emphasizing deformation resistance, oxidation resistance, traffic class, and suitable project environments.
- Add a dedicated laboratory-results section displaying the supplied report image at a legible size, with click-to-open/full-size access and meaningful alternative text. Do not invent or transcribe test values.
- Finish with a clear product inquiry action using the site’s existing contact method.

## Content
### BGA
- Natural asbuton from the Kabungka mine
- Approximately 20% bitumen content
- Additive used with Pen 60/70 to improve asphalt-mix quality
- Hard and deformation-resistant
- High oxidation resistance
- Recommended for toll roads, ports, and industrial areas

### LGA
- Natural asbuton from the Lawele mine
- Approximately 30% bitumen content
- Applications: Hot Mix, Buton Seal, LPMA, and CPHMA
- High stability
- Deformation and oxidation resistance
- Recommended for heavy traffic and varied climates

All copy will be professionally written in English and Indonesian while preserving the supplied technical meaning.

## Product discovery
- Add BGA and LGA links within the existing Asphalt product page so visitors can discover both detail pages without overcrowding the global Products menu.
- Preserve language switching on every new URL so each page maps directly to its translated counterpart.

## Technical details
- Add a reusable granular-asphalt detail template and typed bilingual content for both products.
- Add four TanStack route files with unique titles, descriptions, Open Graph metadata, and Twitter card metadata.
- Reuse the existing site shell, semantic design tokens, fade-in behavior, WhatsApp control, and contact email flow.
- Optimize and store the supplied laboratory-result images as project assets; show a clearly labeled unavailable state only if an image has not yet been supplied.
- Verify all four new routes, both language toggles, Asphalt-page links, desktop/mobile layouts, image readability, metadata, and browser/runtime stability.
