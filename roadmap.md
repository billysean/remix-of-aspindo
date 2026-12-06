# FTP SPA conversion
- [x] Connect the existing external database; do not migrate content to the empty remix database.
- [x] Replace website server calls with direct database access for public content and content editing.
- [x] Configure TanStack SPA export and no-rewrite hash routing for FTP.
- [x] Retain site-media access through authorized signed image links.
- [x] Document privileged account-management limitations and deployment steps.
- [x] Verify live public pages, page refresh, sign-in screen, and access protection; run export and administrator-access tests.
- [ ] Verify actual FTP output and produce deployment ZIP — blocked: no generated static output is provided by the automatic build here.
- [ ] Verify signed-in content saves and uploads — blocked: no authorized session for the existing external database is available.
