# Admin area for editing all site content

## Goal

A password-protected `/admin` area where an administrator can edit every piece of text and every image on the site, in both English and Indonesian, with changes appearing on the public pages immediately.

## Sign-in

There are no accounts yet. The plan adds:

- `/auth` — a simple email + password sign-in page (no public sign-up link; accounts are created deliberately).
- `/admin` and all its sub-pages sit behind sign-in, and additionally require the account to hold the "admin" role. A signed-in non-admin sees a short "no access" notice.
- The first administrator account is created for you; tell me the email address to use and I'll set it up and grant the admin role. Otherwise I'll create the sign-in page and you can give me the email afterwards.

## What can be edited

One section per screen, matching how the content is stored:

1. **General** — contact email, WhatsApp number, copyright line, language-toggle labels.
2. **Navigation** — header menu labels, product dropdown entries (label + optional badge like "Upcoming"), order, show/hide.
3. **Home page** — hero lines, banner heading and body, core values list, product-selection heading, inquiry line, statistics, fleet items.
4. **About page** — hero heading, section heading, paragraphs, statistics.
5. **Contact page** — all labels, form wording, success/failure messages, both office addresses.
6. **Awards (Blog)** — the award list: year, type, title, awarded by; add, reorder, remove.
7. **Products** (Asphalt, LPG, BBM, Seafood) — hero heading, tag, cards and their bullet lines, section heading and paragraphs, partner logos, "coming soon" text, home-page thumbnail text and inquiry email subject/body.
8. **Granular asphalt** (BGA, LGA) — every field on those two pages: names, origin, introduction, bitumen and use values, overview lines, applications, benefit cards, lab section wording.
9. **Images** — the full media list with a preview, plus upload/replace for each one (hero photos, product thumbnails, logos, lab report images).

Every text field shows English and Indonesian side by side. Repeating lists (values, paragraphs, cards, bullet lines, awards, benefits) support add, remove, and drag-free up/down reordering. Each screen has an explicit Save with a success toast.

## Behaviour

- Public pages keep working exactly as now; after a save, the public content refreshes so edits are visible on reload.
- Deleting is confirmed before it happens.
- Only admins can write; the database rules already enforce this, and the editing screens enforce it again on the server.

## Technical notes

- Add `/auth` (public) and a protected `_authenticated` layout; `/admin` routes live under it with an extra admin-role check via the existing `has_role()` function.
- Register the Supabase bearer-token attacher in `src/start.ts` alongside the existing error and CSRF middleware (append, don't replace).
- New `src/lib/admin.functions.ts`: read-all-rows and save server functions per section, each using `requireSupabaseAuth` and verifying `has_role(uid,'admin')` before writing; writes go through the user-scoped client so RLS still applies.
- Image upload goes to the existing private `site-media` bucket through an admin-only server function; `media.storage_path` is updated and the public proxy route at `/api/public/media/$key` serves it unchanged.
- After a save, invalidate the `site-content` query so the public pages pick up new values; drop the 60s stale window to zero for immediate feedback.
- Admin screens use existing shadcn inputs, textarea, select, card, tabs, and sonner toasts.

## Not included

- Multiple admin accounts management UI (roles are granted directly in the database for now).
- Editing page URLs or adding brand-new pages/products from the admin area — the editors cover the existing structure.
