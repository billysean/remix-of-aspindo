import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/lib/database";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export const Route = createFileRoute("/set-password")({
  head: () => ({
    meta: [
      { title: "Choose your password — Aspindo Content Manager" },
      { name: "description", content: "Set the password for your Aspindo content manager account." },
      { property: "og:title", content: "Choose your password — Aspindo Content Manager" },
      { property: "og:description", content: "Set the password for your Aspindo content manager account." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: SetPasswordPage,
});

function SetPasswordPage() {
  const navigate = useNavigate();
  const [ready, setReady] = useState<boolean | null>(null);
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => {
      if (session) setReady(true);
    });
    const params = new URLSearchParams(window.location.hash.split("?")[1] ?? window.location.search);
    const tokenHash = params.get("token_hash");
    const type = params.get("type");
    if (tokenHash && (type === "invite" || type === "recovery" || type === "magiclink" || type === "signup")) {
      void supabase.auth.verifyOtp({ token_hash: tokenHash, type }).then(({ data, error }) => {
        window.history.replaceState(null, "", `${window.location.pathname}#/set-password`);
        if (error || !data.session) setReady(false);
        else setReady(true);
      });
    } else {
      void supabase.auth.getSession().then(({ data }) => {
        if (data.session) setReady(true);
        else setTimeout(() => setReady((r) => r ?? false), 2500);
      });
    }
    return () => sub.subscription.unsubscribe();
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (password.length < 8) {
      toast.error("Password must be at least 8 characters.");
      return;
    }
    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Password saved");
    void navigate({ to: "/admin", replace: true });
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-muted p-4">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle>Choose your password</CardTitle>
          <CardDescription>
            {ready === false
              ? "This link is invalid or has expired. Ask an administrator for a new one."
              : "Pick a password you'll use to sign in to the content manager."}
          </CardDescription>
        </CardHeader>
        {ready && (
          <CardContent>
            <form onSubmit={submit} className="space-y-3">
              <div className="space-y-1">
                <Label htmlFor="pw">New password</Label>
                <Input id="pw" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
              </div>
              <Button type="submit" className="w-full" disabled={busy}>
                {busy ? "Saving…" : "Save and continue"}
              </Button>
            </form>
          </CardContent>
        )}
      </Card>
    </div>
  );
}
