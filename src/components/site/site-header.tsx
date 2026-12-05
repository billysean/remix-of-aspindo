import { useEffect, useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { ChevronDown, Globe, Menu, X } from "lucide-react";
import { useSiteContent } from "@/lib/content-context";
import type { Lang } from "@/lib/site-content";
import logo from "@/assets/aspindo_logo.png";

export function SiteHeader({ lang }: { lang: Lang }) {
  const site = useSiteContent();
  const c = site[lang];
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const base = lang === "id" ? "/id" : "";
  const [open, setOpen] = useState(false);
  const [productsOpen, setProductsOpen] = useState(false);

  // Close the mobile drawer whenever the route changes
  useEffect(() => {
    setOpen(false);
    setProductsOpen(false);
  }, [pathname]);

  // Language toggle mirrors the current path between / and /id
  const toggleTo =
    lang === "en"
      ? pathname === "/"
        ? "/id"
        : `/id${pathname}`
      : pathname.replace(/^\/id(?=\/|$)/, "") || "/";

  const navLink = (to: string, label: string) => (
    <Link
      key={to}
      // Paths are built from a fixed set of known routes
      to={to as "/"}
      activeOptions={{ exact: to === "/" || to === "/id" }}
      className="border-b-2 border-transparent px-2 py-1 text-sm font-medium text-foreground transition-colors hover:border-brand [&.active]:border-brand"
    >
      {label}
    </Link>
  );

  const mobileLink = (to: string, label: string) => (
    <Link
      key={to}
      to={to as "/"}
      activeOptions={{ exact: to === "/" || to === "/id" }}
      onClick={() => setOpen(false)}
      className="block rounded-md px-3 py-3 text-base font-medium text-foreground transition-colors hover:bg-brand-soft hover:text-brand-deep [&.active]:text-brand"
    >
      {label}
    </Link>
  );

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur">
      <div className="mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)_auto] items-center gap-4 px-4 py-3">
        <Link to={lang === "id" ? "/id" : "/"} className="flex min-w-0 items-center">
          <img
            src={site.logo || logo}
            alt="Aspindo Mutual Group"
            className="h-10 w-auto shrink-0 sm:h-12"
          />
        </Link>

        {/* Desktop navigation */}
        <nav className="hidden flex-wrap items-center gap-x-2 md:flex">
          {navLink(base || "/", c.nav.home)}

          <div className="group relative">
            <button
              type="button"
              className="flex items-center gap-1 px-2 py-1 text-sm font-medium text-foreground transition-colors hover:text-brand"
            >
              {c.nav.products}
              <ChevronDown className="size-4" />
            </button>
            <div className="invisible absolute left-0 top-full z-50 min-w-44 rounded-md border border-border bg-background py-1 opacity-0 shadow-lg transition-all group-hover:visible group-hover:opacity-100">
              {c.nav.productItems.map((item) => (
                <Link
                  key={item.href}
                  to={`${base}${item.href}` as "/"}
                  className="block px-4 py-2 text-sm text-foreground transition-colors hover:bg-brand-soft hover:text-brand-deep"
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </div>

          {navLink(`${base}/blog`, c.nav.blog)}
          {navLink(`${base}/about`, c.nav.about)}
          {navLink(`${base}/contact`, c.nav.contact)}

          <Link
            to={toggleTo as "/"}
            className="ml-2 flex items-center gap-1 rounded-md border border-border px-3 py-1.5 text-xs font-semibold uppercase text-foreground transition-colors hover:border-brand hover:text-brand"
          >
            <Globe className="size-3.5" />
            {c.nav.toggle}
          </Link>
        </nav>

        {/* Mobile controls */}
        <div className="flex shrink-0 items-center gap-2 md:hidden">
          <Link
            to={toggleTo as "/"}
            className="flex items-center gap-1 rounded-md border border-border px-2.5 py-1.5 text-xs font-semibold uppercase text-foreground transition-colors hover:border-brand hover:text-brand"
          >
            <Globe className="size-3.5" />
            {c.nav.toggle}
          </Link>
          <button
            type="button"
            aria-label="Menu"
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
            className="rounded-md border border-border p-2 text-foreground transition-colors hover:border-brand hover:text-brand"
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      {open ? (
        <div className="border-t border-border bg-background md:hidden">
          <nav className="mx-auto max-w-6xl px-4 py-2">
            {mobileLink(base || "/", c.nav.home)}

            <button
              type="button"
              onClick={() => setProductsOpen((v) => !v)}
              aria-expanded={productsOpen}
              className="flex w-full items-center justify-between rounded-md px-3 py-3 text-base font-medium text-foreground transition-colors hover:bg-brand-soft hover:text-brand-deep"
            >
              {c.nav.products}
              <ChevronDown
                className={`size-4 transition-transform ${productsOpen ? "rotate-180" : ""}`}
              />
            </button>
            {productsOpen ? (
              <div className="ml-3 border-l border-border pl-3">
                {c.nav.productItems.map((item) => (
                  <Link
                    key={item.href}
                    to={`${base}${item.href}` as "/"}
                    onClick={() => setOpen(false)}
                    className="block rounded-md px-3 py-2.5 text-sm text-muted-foreground transition-colors hover:bg-brand-soft hover:text-brand-deep"
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            ) : null}

            {mobileLink(`${base}/blog`, c.nav.blog)}
            {mobileLink(`${base}/about`, c.nav.about)}
            {mobileLink(`${base}/contact`, c.nav.contact)}
          </nav>
        </div>
      ) : null}
    </header>
  );
}
