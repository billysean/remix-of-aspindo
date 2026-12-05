import { createFileRoute } from "@tanstack/react-router";
import { metaTags } from "@/lib/product-meta";

export const Route = createFileRoute("/_authenticated/admin/users")({
  head: () => ({ meta: [...metaTags({ title: "Administrators — Aspindo Content Manager", description: "Administrator account management for Aspindo Mutual Group." }), { name: "robots", content: "noindex" }] }),
  component: () => (
    <div className="space-y-3">
      <h1 className="text-2xl font-semibold">Administrators</h1>
      <p className="text-sm text-muted-foreground">Your existing administrator accounts can sign in and edit website content.</p>
      <p className="text-sm text-muted-foreground">Account invitations, role changes and account deletion must be handled by the database owner; they are unavailable on this FTP-hosted website.</p>
    </div>
  ),
});
