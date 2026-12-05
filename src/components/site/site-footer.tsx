import { Link } from "@tanstack/react-router";
import { useSiteContent } from "@/lib/content-context";
import type { Lang } from "@/lib/site-content";
import logo from "@/assets/aspindo_logo.png";


export function SiteFooter({ lang }: { lang: Lang }) {
  const site = useSiteContent();
  const c = site[lang];
  const base = lang === "id" ? "/id" : "";

  return (
    <footer className="bg-footer text-footer-foreground">
      <div className="mx-auto max-w-6xl px-4 py-12">
        <div className="flex flex-col gap-10 md:flex-row md:items-start md:justify-between">
          <img src={site.logo || logo} alt="Aspindo Mutual Group" className="h-16 w-auto self-start rounded bg-background/90 p-2" />

          <nav className="grid grid-cols-2 gap-x-12 gap-y-2 text-sm">
            <Link to={base || "/"} className="opacity-80 transition-opacity hover:opacity-100">
              {c.nav.home}
            </Link>
            {c.nav.productItems.map((item) => (
              <Link
                key={item.href}
                to={`${base}${item.href}` as "/"}
                className="opacity-80 transition-opacity hover:opacity-100"
              >
                {item.label.replace(" !Upcoming", "")}
              </Link>
            ))}
            <Link to={`${base}/blog` as "/"} className="opacity-80 transition-opacity hover:opacity-100">
              {c.footer.blog}
            </Link>
            <Link to={`${base}/about` as "/"} className="opacity-80 transition-opacity hover:opacity-100">
              {c.footer.about}
            </Link>
            <Link to={`${base}/contact` as "/"} className="opacity-80 transition-opacity hover:opacity-100">
              {c.footer.contact}
            </Link>
          </nav>

          <div className="text-sm leading-6">
            <p className="font-semibold">{c.footer.headOffice} :</p>
            <p className="opacity-80">
              Kertajaya 94, Surabaya
              <br />
              +6231 - 503 2058
            </p>
            <p className="mt-4 font-semibold">Jakarta :</p>
            <p className="opacity-80">
              Treasury Tower, District 8
              <br />
              SCBD, Jakarta Selatan
            </p>
          </div>
        </div>

        <p className="mt-10 border-t border-footer-foreground/20 pt-6 text-center text-xs opacity-70">
          {c.footer.copyright}
        </p>
      </div>
    </footer>
  );
}
