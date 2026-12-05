import { Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowUpRight, Check, FileText, Gauge, MapPin, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FadeIn } from "@/components/site/fade-in";
import { useSiteContent } from "@/lib/content-context";
import type { GranularAsphaltSlug, Lang } from "@/lib/site-content";

const benefitIcons = [ShieldCheck, Gauge, Check, MapPin];

export function GranularAsphaltPage({ lang, slug }: { lang: Lang; slug: GranularAsphaltSlug }) {
  const site = useSiteContent();
  const product = site[lang].granular[slug];
  const EMAIL = site.email;
  const base = lang === "id" ? "/id" : "";

  if (!product) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-32 text-center">
        <h1 className="text-3xl font-bold text-foreground">
          {lang === "id" ? "Halaman tidak ditemukan" : "Page not found"}
        </h1>
        <Link to={base || "/"} className="mt-6 inline-block font-semibold text-brand">
          {lang === "id" ? "Kembali ke beranda" : "Back to home"}
        </Link>
      </div>
    );
  }

  const inquiryHref = `mailto:${EMAIL}?subject=${encodeURIComponent(`${product.name} Web Inquiry`)}`;


  return (
    <div className="bg-background">
      <section className="relative min-h-[34rem] overflow-hidden">
        <img src={product.hero} alt="Granular natural asphalt" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-foreground/70" />
        <div className="relative mx-auto flex min-h-[34rem] max-w-6xl flex-col justify-end px-4 pb-14 pt-24 text-background">
          <FadeIn>
            <Link
              to={`${base}/products/${product.productSlug}` as "/"}
              className="mb-10 inline-flex items-center gap-2 text-sm font-semibold text-background/85 transition-colors hover:text-background"
            >
              <ArrowLeft className="size-4" />
              {product.backLabel}
            </Link>
            <p className="text-sm font-semibold uppercase tracking-widest text-brand-soft">{product.eyebrow}</p>
            <h1 className="mt-3 max-w-4xl text-4xl font-bold leading-tight md:text-6xl">{product.name}</h1>
            <p className="mt-3 text-xl font-semibold text-background/90 md:text-2xl">{product.fullName}</p>
            <p className="mt-5 flex items-center gap-2 text-sm text-background/80">
              <MapPin className="size-4 text-brand-soft" />
              {product.origin}
            </p>
          </FadeIn>
        </div>
      </section>

      <section className="border-b border-border bg-card">
        <div className="mx-auto grid max-w-6xl md:grid-cols-[1.4fr_0.6fr_1fr]">
          <div className="px-4 py-8 md:border-r md:border-border md:px-8">
            <p className="max-w-xl text-lg leading-relaxed text-muted-foreground">{product.introduction}</p>
          </div>
          <div className="border-t border-border px-4 py-8 md:border-r md:border-t-0 md:px-8">
            <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">{product.bitumenLabel}</p>
            <p className="mt-2 text-4xl font-bold text-brand">{product.bitumenValue}</p>
          </div>
          <div className="border-t border-border px-4 py-8 md:border-t-0 md:px-8">
            <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">{product.useLabel}</p>
            <p className="mt-2 text-lg font-bold leading-snug text-foreground">{product.useValue}</p>
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-12 px-4 py-16 md:grid-cols-[1.15fr_0.85fr] md:py-24">
        <FadeIn>
          <p className="text-sm font-semibold uppercase tracking-widest text-brand">{product.name}</p>
          <h2 className="mt-3 max-w-xl text-3xl font-bold text-foreground md:text-4xl">{product.overviewTitle}</h2>
          <div className="mt-6 max-w-2xl space-y-4 text-lg leading-relaxed text-muted-foreground">
            {product.overview.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
          </div>
        </FadeIn>
        <FadeIn delay={120} className="border-l-4 border-brand bg-muted/40 p-8">
          <h2 className="text-xl font-bold text-foreground">{product.applicationsTitle}</h2>
          <ul className="mt-6 space-y-4">
            {product.applications.map((application) => (
              <li key={application} className="flex items-center gap-3 font-semibold text-foreground">
                <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-brand text-brand-foreground">
                  <Check className="size-4" />
                </span>
                {application}
              </li>
            ))}
          </ul>
        </FadeIn>
      </section>

      <section className="bg-footer py-16 text-footer-foreground md:py-24">
        <div className="mx-auto max-w-6xl px-4">
          <FadeIn>
            <p className="text-sm font-semibold uppercase tracking-widest text-brand-soft">{product.fullName}</p>
            <h2 className="mt-3 text-3xl font-bold md:text-4xl">{product.benefitsTitle}</h2>
          </FadeIn>
          <div className="mt-10 grid gap-px overflow-hidden rounded-lg bg-footer-foreground/15 sm:grid-cols-2 lg:grid-cols-4">
            {product.benefits.map((benefit, index) => {
              const Icon = benefitIcons[index] ?? Check;
              return (
                <FadeIn key={benefit.title} delay={index * 90} className="h-full bg-footer p-7">
                  <Icon className="size-7 text-brand-soft" />
                  <h3 className="mt-5 text-lg font-bold">{benefit.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-footer-foreground/70">{benefit.description}</p>
                </FadeIn>
              );
            })}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16 md:py-24">
        <FadeIn className="grid gap-8 md:grid-cols-[0.65fr_1.35fr] md:items-start">
          <div>
            <p className="text-sm font-semibold uppercase tracking-widest text-brand">{product.name}</p>
            <h2 className="mt-3 text-3xl font-bold text-foreground">{product.labTitle}</h2>
            <p className="mt-4 leading-relaxed text-muted-foreground">{product.labDescription}</p>
          </div>
          {product.reportImage ? (
            <a href={product.reportImage} target="_blank" rel="noreferrer" className="group block border border-border bg-card p-3 shadow-sm">
              <img src={product.reportImage} alt={`${product.name} ${product.labTitle}`} className="h-auto w-full" />
              <span className="mt-3 flex items-center justify-end gap-2 text-sm font-semibold text-brand">
                {lang === "id" ? "Buka ukuran penuh" : "Open full size"} <ArrowUpRight className="size-4" />
              </span>
            </a>
          ) : (
            <div className="flex min-h-72 flex-col items-center justify-center border border-dashed border-border bg-muted/30 px-6 text-center">
              <FileText className="size-10 text-brand" />
              <p className="mt-4 font-semibold text-foreground">{product.labPending}</p>
            </div>
          )}
        </FadeIn>
      </section>

      <section className="bg-brand text-brand-foreground">
        <FadeIn className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-14 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-3xl font-bold">{product.inquiryTitle}</h2>
            <p className="mt-2 max-w-2xl text-brand-foreground/85">{product.inquiryBody}</p>
          </div>
          <Button asChild size="lg" variant="secondary" className="shrink-0">
            <a href={inquiryHref}>{product.inquiryCta}<ArrowUpRight /></a>
          </Button>
        </FadeIn>
      </section>
    </div>
  );
}
