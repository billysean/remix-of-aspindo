<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

## FTP deployment
- Use TanStack Start SPA mode with client-only route loading; the FTP host serves static files and does not run application server functions.
- Import the application database client directly from `src/lib/database.ts`; its checked-in public configuration targets the existing external database rather than integration-managed remix credentials.
- Retain database-enforced RLS and role RPC checks for all editing; never ship privileged account-management keys or bypass storage policies in the browser.
- Export the generated SPA shell at the document root and existing routes as physical redirect directories; TanStack hash history guarantees new database-backed pages work without host rewrites.

- Load media using database-authorized signed URLs and renew them before expiry; the existing storage bucket is private and public object URLs do not work.
- Administrator management uses security-definer RPCs from `supabase/manual/admin-management.sql` (run manually on the external database) plus a session-less sign-up client; no edge function or service key is needed for FTP hosting.
