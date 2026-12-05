import { metaTags } from "@/lib/product-meta";
import { createFileRoute, Link, Outlet, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { getAdminStatus } from "@/lib/admin.functions";
import { ADMIN_GROUPS, ADMIN_SECTIONS } from "@/lib/admin-tables";
import { ADMIN_PAGES } from "@/lib/admin-pages";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({ meta: [...metaTags({ title: "Content manager — Aspindo Content Manager", description: "Manage content manager for the Aspindo Mutual Group website." }), { name: "robots", content: "noindex" }] }),
  component: AdminLayout,
});

function AdminLayout() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [state, setState] = useState<"loading" | "admin" | "denied">("loading");

  useEffect(() => {
    let active = true;
    void getAdminStatus()
      .then((res) => {
        if (active) setState(res.isAdmin ? "admin" : "denied");
      })
      .catch(() => {
        if (active) setState("denied");
      });
    return () => {
      active = false;
    };
  }, []);

  async function signOut() {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    void navigate({ to: "/auth", replace: true });
  }

  if (state === "loading") {
    return (
      <div className="mx-auto max-w-3xl space-y-4 p-10">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-40 w-full" />
      </div>
    );
  }

  if (state === "denied") {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-4 text-center">
        <h1 className="text-xl font-semibold">No access</h1>
        <p className="max-w-sm text-sm text-muted-foreground">
          This account is signed in but is not an administrator, so it cannot edit the website content.
        </p>
        <Button variant="outline" onClick={() => void signOut()}>
          Sign out
        </Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted/30">
      <header className="border-b bg-background">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
          <Link to="/admin" className="text-sm font-semibold">
            Aspindo content manager
          </Link>
          <div className="flex items-center gap-2">
            <Link to="/" className="text-sm text-muted-foreground hover:underline">
              View website
            </Link>
            <Button size="sm" variant="outline" onClick={() => void signOut()}>
              Sign out
            </Button>
          </div>
        </div>
      </header>

      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-6 md:flex-row">
        <nav className="md:w-60 md:shrink-0">
          <ul className="space-y-1">
            <li>
              <Link
                to="/admin"
                activeOptions={{ exact: true }}
                activeProps={{ className: "bg-background font-medium" }}
                className="block rounded-md px-3 py-2 text-sm hover:bg-background"
              >
                Overview
              </Link>
            </li>
            <li>
              <Link
                to="/admin/images"
                activeProps={{ className: "bg-background font-medium" }}
                className="block rounded-md px-3 py-2 text-sm hover:bg-background"
              >
                Images
              </Link>
            </li>
            <li>
              <Link
                to="/admin/products"
                activeProps={{ className: "bg-background font-medium" }}
                className="block rounded-md px-3 py-2 text-sm hover:bg-background"
              >
                Products
              </Link>
            </li>
            <li>
              <Link
                to="/admin/users"
                activeProps={{ className: "bg-background font-medium" }}
                className="block rounded-md px-3 py-2 text-sm hover:bg-background"
              >
                Administrators
              </Link>
            </li>

            <li className="pt-3">
              <p className="px-3 pb-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Pages
              </p>
              <ul className="space-y-1">
                {ADMIN_PAGES.map((p) => (
                  <li key={p.slug}>
                    <Link
                      to="/admin/pages/$page"
                      params={{ page: p.slug }}
                      activeProps={{ className: "bg-background font-medium" }}
                      className="block rounded-md px-3 py-2 text-sm hover:bg-background"
                    >
                      {p.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </li>

            {ADMIN_GROUPS.map((group) => (
              <li key={group.title} className="pt-3">
                <p className="px-3 pb-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  {group.title}
                </p>
                <ul className="space-y-1">
                  {group.slugs
                    .map((slug) => ADMIN_SECTIONS.find((s) => s.slug === slug))
                    .filter((s): s is NonNullable<typeof s> => Boolean(s))
                    .map((section) => (
                      <li key={section.slug}>
                        <Link
                          to="/admin/section/$section"
                          params={{ section: section.slug }}
                          activeProps={{ className: "bg-background font-medium" }}
                          className="block rounded-md px-3 py-2 text-sm hover:bg-background"
                        >
                          {section.title}
                        </Link>
                      </li>
                    ))}
                </ul>
              </li>
            ))}
          </ul>
        </nav>
        <main className="min-w-0 flex-1">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
