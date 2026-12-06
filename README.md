# Aspindo FTP website

The website uses TanStack Start in SPA mode and reads live content directly from the existing database. Its public connection is in `src/config/database.json`; no secret or service-role key is shipped. Generated Lovable integration credentials target a separate empty remix database and are not used by this application.

## FTP deployment

1. Run `bun install`, then `bun run build:ftp`.
2. Back up the old website.
3. Upload the **contents** of `ftp-dist/` to the current website document root, including `index.html` and `assets/`.
4. Open the website over HTTPS and test a product, language switch, and administrator sign-in.

The main website uses hash URLs such as `/#/products/asphalt`, which work without domain control, `.htaccess`, or web-server rewrites. Existing page directories contain redirects to those hash URLs. New product/variant pages created in the content manager work immediately using hash URLs; they do not create physical HTML folders. New layouts or unrelated page types still need a code update and a fresh FTP upload.

If a Lovable build has already produced `dist/client`, run `bun run export:ftp` to package those generated files without rebuilding. Only `ftp-dist` goes to FTP; never upload server files, source code, or environment files.

## Live data and editing

Existing database tables, existing private storage with signed read URLs, and administrator accounts are retained. Visitors fetch current published content on page load; content is refreshed on navigation/window focus. Data changes do not require FTP uploads. RLS remains the authorization boundary for all reads and writes. The database must allow administrators to edit content and upload to `site-media` through its existing storage policies; this conversion does not weaken them.

Account creation/invitations, role changes, and account deletion require privileged server access and are not available in the static admin panel. They stay with the existing database owner. Existing contact forms continue using EmailJS; this conversion does not add a new inquiry table or change their destination.

## Verification

`bun run test:ftp` checks no-rewrite hash links and safe export paths. Browser validation must also verify the emitted static files, not only the development server. Existing administrator credentials are needed to verify content saves and uploads against the real database.

The About blueprint, asphalt cover and Pertamina logo retain matching bundled original fallbacks if a storage request fails, without changing database records.
