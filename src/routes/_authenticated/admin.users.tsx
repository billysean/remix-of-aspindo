import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { metaTags } from "@/lib/product-meta";
import { addAdmin, listAdmins, removeAdmin } from "@/lib/admin-users";
import { supabase } from "@/lib/database";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export const Route = createFileRoute("/_authenticated/admin/users")({
  head: () => ({ meta: [...metaTags({ title: "Administrators — Aspindo Content Manager", description: "Administrator account management for Aspindo Mutual Group." }), { name: "robots", content: "noindex" }] }),
  component: AdminUsersPage,
});

function AdminUsersPage() {
  const qc = useQueryClient();
  const admins = useQuery({ queryKey: ["admin-users"], queryFn: listAdmins });
  const me = useQuery({ queryKey: ["me"], queryFn: async () => (await supabase.auth.getUser()).data.user?.id ?? null });
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [notice, setNotice] = useState("");

  const add = useMutation({
    mutationFn: () => addAdmin(email, password),
    onSuccess: () => {
      setNotice(`${email.trim()} is now an administrator.${password ? " Share the temporary password with them; they may need to confirm their email first." : ""}`);
      setEmail("");
      setPassword("");
      void qc.invalidateQueries({ queryKey: ["admin-users"] });
    },
  });
  const remove = useMutation({
    mutationFn: removeAdmin,
    onSuccess: () => void qc.invalidateQueries({ queryKey: ["admin-users"] }),
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Administrators</h1>
        <p className="text-sm text-muted-foreground">People listed here can sign in and edit website content.</p>
      </div>

      <section className="rounded-lg border bg-background p-4">
        <h2 className="mb-3 font-medium">Current administrators</h2>
        {admins.isLoading && <p className="text-sm text-muted-foreground">Loading…</p>}
        {admins.error && <p className="text-sm text-destructive">{(admins.error as Error).message}</p>}
        <ul className="divide-y">
          {admins.data?.map((a) => (
            <li key={a.user_id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-2">
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">{a.email}{a.user_id === me.data ? " (you)" : ""}</p>
                <p className="text-xs text-muted-foreground">Added {new Date(a.added_at).toLocaleDateString()}</p>
              </div>
              {a.user_id !== me.data && (
                <Button size="sm" variant="outline" disabled={remove.isPending}
                  onClick={() => { if (confirm(`Remove administrator access for ${a.email}?`)) remove.mutate(a.user_id); }}>
                  Remove
                </Button>
              )}
            </li>
          ))}
        </ul>
        {remove.error && <p className="mt-2 text-sm text-destructive">{(remove.error as Error).message}</p>}
      </section>

      <section className="rounded-lg border bg-background p-4">
        <h2 className="mb-1 font-medium">Add administrator</h2>
        <p className="mb-3 text-sm text-muted-foreground">Enter a temporary password to create a new account. Leave it empty if the person already has an account.</p>
        <form className="grid gap-3 sm:max-w-md" onSubmit={(e) => { e.preventDefault(); setNotice(""); add.mutate(); }}>
          <div className="grid gap-1">
            <Label htmlFor="admin-email">Email</Label>
            <Input id="admin-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div className="grid gap-1">
            <Label htmlFor="admin-password">Temporary password (optional)</Label>
            <Input id="admin-password" type="text" value={password} onChange={(e) => setPassword(e.target.value)} />
          </div>
          <Button type="submit" disabled={add.isPending}>{add.isPending ? "Adding…" : "Add administrator"}</Button>
          {add.error && <p className="text-sm text-destructive">{(add.error as Error).message}</p>}
          {notice && <p className="text-sm text-green-700">{notice}</p>}
        </form>
      </section>
    </div>
  );
}
