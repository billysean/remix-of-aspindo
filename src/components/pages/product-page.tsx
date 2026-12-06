import asphalt from "@/assets/asphalt.png";
import pertamina from "@/assets/pertamina.png";
import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { useSiteContent } from "@/lib/content-context";
import type { Lang, ProductInfo, ProductSlug } from "@/lib/site-content";
import { FadeIn } from "@/components/site/fade-in";

export function ProductPage({ lang, slug }: { lang: Lang; slug: ProductSlug }) {
  const site = useSiteContent();
  const product: ProductInfo | undefined = site[lang].products[slug];
  const EMAIL = site.email;
  const base = lang === "id" ? "/id" : "";
  const granularProducts = Object.values(site[lang].granular)
    .filter((g) => g.productSlug === slug)
    .map((g) => ({
      slug: g.slug,
      title: g.name,
      subtitle: g.fullName,
      detail: [g.origin, g.bitumenValue].filter(Boolean).join(" · "),
    }));

  if (!product) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-32 text-center">
        <h1 className="text-3xl font-bold text-foreground">
          {lang === "id" ? "Produk tidak ditemukan" : "Product not found"}
        </h1>
        <Link to={base || "/"} className="mt-6 inline-block font-semibold text-brand">
          {lang === "id" ? "Kembali ke beranda" : "Back to home"}
        </Link>
      </div>
    );
  }


  return (
    <div>
      {/* Hero */}
      <section className="relative flex h-72 items-center md:h-96">
        <img
          src={product.hero}
          onError={(event) => { if (slug === "asphalt" && !event.currentTarget.src.endsWith(asphalt)) event.currentTarget.src = asphalt; }}
          alt={product.tag}
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-foreground/40" />
        <div className="relative mx-auto w-full max-w-6xl px-4">
          <FadeIn>
            <h1 className="text-4xl font-bold uppercase text-background md:text-5xl">
              {product.heroTitle}
            </h1>
          </FadeIn>
        </div>
      </section>

      {/* Product cards */}
      {product.cards.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 py-14">
          <div
            className={`grid gap-6 sm:grid-cols-2 ${
              product.cards.length >= 3 ? "lg:grid-cols-3" : "lg:grid-cols-2"
            }`}
          >
            {product.cards.map((card, i) => (
              <FadeIn key={card.title} delay={i * 100}>
                <div className="relative h-full rounded-xl border border-border bg-card p-6 transition-all duration-200 hover:-translate-y-1 hover:shadow-lg">
                  <span className="absolute right-4 top-4 animate-pulse rounded bg-brand-soft px-2 py-0.5 font-mono text-sm text-brand-deep">
                    {product.tag}
                  </span>
                  <h2 className="border-b border-border pb-4 pr-20 pt-10 text-center text-xl font-bold uppercase text-foreground">
                    {card.title}
                  </h2>
                  <ul className="mt-6 space-y-3 px-4 text-center text-lg text-muted-foreground">
                    {card.lines.map((line) => (
                      <li key={line}>{line}</li>
                    ))}
                  </ul>
                </div>
              </FadeIn>
            ))}
          </div>
        </section>
      )}

      {granularProducts.length > 0 && (
        <section className="border-y border-border bg-muted/40">
          <div className="mx-auto max-w-6xl px-4 py-16">
            <FadeIn>
              <p className="text-sm font-semibold uppercase tracking-widest text-brand">
                {slug === "asphalt"
                  ? lang === "id"
                    ? "Asbuton granular"
                    : "Granular natural asphalt"
                  : lang === "id"
                    ? "Varian produk"
                    : "Product variants"}
              </p>
              <h2 className="mt-3 max-w-2xl text-3xl font-bold text-foreground">
                {slug === "asphalt"
                  ? lang === "id"
                    ? "Produk aspal Buton untuk kebutuhan khusus"
                    : "Buton asphalt for specialized applications"
                  : lang === "id"
                    ? `Varian ${product.heroTitle}`
                    : `${product.heroTitle} variants`}
              </h2>
            </FadeIn>
            <div className="mt-8 grid gap-5 md:grid-cols-2">
              {granularProducts.map((item, index) => (
                <FadeIn key={item.slug} delay={index * 100}>
                  <Link
                    to={`${base}/products/${slug}/${item.slug}` as "/"}
                    className="group flex h-full items-end justify-between gap-5 rounded-lg border border-border bg-card p-7 transition-all duration-200 hover:-translate-y-1 hover:border-brand hover:shadow-lg"
                  >
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">{item.detail}</p>
                      <h3 className="mt-3 text-2xl font-bold text-foreground">{item.title}</h3>
                      <p className="mt-1 text-muted-foreground">{item.subtitle}</p>
                    </div>
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-brand text-brand-foreground transition-transform group-hover:translate-x-1">
                      <ArrowRight className="size-5" />
                    </span>
                  </Link>
                </FadeIn>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Description / partner section */}
      {product.sectionTitle && (
        <section className="bg-muted/40">
          <FadeIn className="mx-auto max-w-4xl px-4 py-14 text-center">
            <h2 className="text-3xl font-bold text-foreground">{product.sectionTitle}</h2>
            <div className="mt-6 space-y-4 leading-relaxed text-muted-foreground">
              {product.sectionBody?.map((p) => <p key={p.slice(0, 24)}>{p}</p>)}
            </div>
            {product.logos && (
              <div className="mt-10 flex flex-wrap items-center justify-center gap-10">
                {product.logos.map((logo) => (
                  <img
                    key={logo}
                    src={logo}
                    onError={(event) => { if (logo.includes("logo-pertamina/") && !event.currentTarget.src.endsWith(pertamina)) event.currentTarget.src = pertamina; }}
                    alt="Partner logo"
                    className="h-20 w-auto object-contain"
                  />
                ))}
              </div>
            )}
          </FadeIn>
        </section>
      )}

      {/* Coming soon (seafood) */}
      {product.comingSoon && (
        <section className="mx-auto max-w-3xl px-4 py-16 text-center">
          <FadeIn>
            <div className="space-y-4 text-lg leading-relaxed text-muted-foreground">
              {product.comingSoon.body.map((p, i) => (
                <p
                  key={p.slice(0, 24)}
                  className={i === (product.comingSoon?.body.length ?? 0) - 1 ? "font-bold text-foreground" : ""}
                >
                  {p}
                </p>
              ))}
            </div>
            <p className="mt-10 text-sm font-semibold uppercase tracking-widest text-muted-foreground">
              {lang === "id" ? "ATAU" : "OR"}
            </p>
            <a
              href={`mailto:${EMAIL}?subject=${encodeURIComponent("Seafood Web Inquiry")}`}
              className="mt-4 inline-block rounded-md bg-brand px-8 py-3 text-sm font-semibold text-brand-foreground transition-colors hover:bg-brand-hover"
            >
              {product.comingSoon.cta}
            </a>
          </FadeIn>
        </section>
      )}
    </div>
  );
}
