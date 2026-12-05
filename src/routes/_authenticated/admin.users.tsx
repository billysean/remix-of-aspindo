import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { adminGenerateUserLink, adminInviteUser, adminListUsers, adminRemoveUser } from "@/lib/admin.functions";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";

export const Route = createFileRoute("/_authenticated/admin/users")({
  component: UsersPage,
});

type UserRow = {
  id: string;
  email: string;
  createdAt: string;
  lastSignIn: string | null;
  isAdmin: boolean;
  hasSignedIn: boolean;
};

function fmt(d: string | null) {
  return d ? new Date(d).toLocaleString() : "Never";
}

function LinkBox({ link }: { link: string }) {
  return (
    <div className="mt-2 flex gap-2">
      <Input readOnly value={link} onFocus={(e) => e.currentTarget.select()} className="text-xs" />
      <Button
        type="button"
        variant="secondary"
        onClick={() => {
          void navigator.clipboard.writeText(link);
          toast.success("Link copied");
        }}
      >
        Copy
      </Button>
    </div>
  );
}

function UsersPage() {
  const [users, setUsers] = useState<UserRow[] | null>(null);
  const [me, setMe] = useState("");
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [links, setLinks] = useState<Record<string, string>>({});

  const load = useCallback(async () => {
    try {
      const res = await adminListUsers();
      setUsers(res.users);
      setMe(res.currentUserId);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not load users");
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function invite(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await adminInviteUser({ data: { email, origin: window.location.origin } });
      setLinks((l) => ({ ...l, [email.trim().toLowerCase()]: res.link }));
      toast.success("Administrator added — share the signup link");
      setEmail("");
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not add administrator");
    } finally {
      setBusy(false);
    }
  }

  async function makeLink(u: UserRow) {
    try {
      const res = await adminGenerateUserLink({ data: { email: u.email, origin: window.location.origin } });
      setLinks((l) => ({ ...l, [u.email]: res.link }));
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not create link");
    }
  }

  async function remove(u: UserRow) {
    if (!confirm(`Remove ${u.email}? They will no longer be able to sign in.`)) return;
    try {
      await adminRemoveUser({ data: { userId: u.id } });
      toast.success("User removed");
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not remove user");
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Administrators</h1>
        <p className="text-sm text-muted-foreground">
          People who can sign in and edit the website. Links are single-use and expire after a short time.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Add an administrator</CardTitle>
          <CardDescription>
            Enter their email, then send them the signup link. They open it and choose their own password.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={invite} className="flex flex-col gap-2 sm:flex-row sm:items-end">
            <div className="flex-1 space-y-1">
              <Label htmlFor="new-admin">Email</Label>
              <Input id="new-admin" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            <Button type="submit" disabled={busy}>
              {busy ? "Adding…" : "Add & create link"}
            </Button>
          </form>
        </CardContent>
      </Card>

      <div className="space-y-3">
        {users === null ? (
          <Skeleton className="h-24 w-full" />
        ) : (
          users.map((u) => (
            <Card key={u.id}>
              <CardContent className="pt-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 font-medium">
                      {u.email}
                      {u.id === me && <Badge variant="secondary">You</Badge>}
                      {u.isAdmin ? <Badge>Admin</Badge> : <Badge variant="outline">No access</Badge>}
                      {!u.hasSignedIn && <Badge variant="outline">Hasn't signed up yet</Badge>}
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Added {fmt(u.createdAt)} · Last sign-in {fmt(u.lastSignIn)}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" onClick={() => void makeLink(u)}>
                      {u.hasSignedIn ? "Password reset link" : "Signup link"}
                    </Button>
                    {u.id !== me && (
                      <Button variant="destructive" size="sm" onClick={() => void remove(u)}>
                        Remove
                      </Button>
                    )}
                  </div>
                </div>
                {links[u.email] && <LinkBox link={links[u.email]!} />}
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
