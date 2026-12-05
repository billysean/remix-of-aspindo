import { Link } from "@tanstack/react-router";
import { useSiteContent } from "@/lib/content-context";
import type { Lang } from "@/lib/site-content";
import { FadeIn } from "@/components/site/fade-in";

export function HomePage({ lang }: { lang: Lang }) {
  const site = useSiteContent();
  const c = site[lang].home;
  const images = site.images;
  const WHATSAPP = site.whatsapp;
  const EMAIL = site.email;
  const base = lang === "id" ? "/id" : "";

  return (
    <div>
      {/* Hero */}
      <section className="relative flex min-h-[85vh] items-center">
        <img
          src={images.heroHome}
          alt="Asphalt road"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-foreground/50" />
        <div className="relative mx-auto w-full max-w-6xl px-4 py-24">
          <FadeIn>
            <h1 className="max-w-3xl text-4xl font-bold leading-tight text-background md:text-6xl">
              {c.heroTitle.map((line) => (
                <span key={line} className="block">
                  {line}
                </span>
              ))}
            </h1>
            <div className="mt-6 text-xl font-bold uppercase tracking-wide text-brand md:text-2xl">
              {c.heroSub.map((line) => (
                <span key={line} className="block">
                  {line}
                </span>
              ))}
            </div>
          </FadeIn>
        </div>
      </section>

      {/* Red banner */}
      <section className="bg-brand text-brand-foreground">
        <div className="mx-auto max-w-6xl px-4 py-16">
          <FadeIn>
            <h2 className="text-3xl font-bold uppercase tracking-wide">{c.bannerTitle}</h2>
            <p className="mt-4 max-w-3xl text-lg leading-relaxed opacity-90">{c.bannerBody}</p>
          </FadeIn>
        </div>
      </section>

      {/* Core values */}
      <section className="bg-background">
        <div className="mx-auto max-w-6xl px-4 py-16">
          <FadeIn className="mx-auto max-w-2xl rounded-xl border border-border bg-card p-10 text-center shadow-lg">
            <h2 className="text-2xl font-bold uppercase tracking-widest text-brand">
              {c.valuesTitle}
            </h2>
            <div className="mt-6 space-y-3">
              {c.values.map(([lead, rest]) => (
                <p key={lead} className="text-lg text-foreground">
                  <span className="font-bold">{lead}</span> {rest}
                </p>
              ))}
            </div>
            <a
              href={WHATSAPP}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-8 inline-block rounded-md bg-brand px-6 py-3 text-sm font-semibold text-brand-foreground transition-colors hover:bg-brand-hover"
            >
              {c.valuesCta}
            </a>
          </FadeIn>
        </div>
      </section>

      {/* Product selection */}
      <section className="bg-muted/40">
        <div className="mx-auto max-w-6xl px-4 py-16">
          <FadeIn>
            <h2 className="text-center text-3xl font-bold uppercase tracking-wide text-foreground">
              {c.selectionTitle}
            </h2>
          </FadeIn>
          <div className="mt-10 flex snap-x snap-mandatory gap-6 overflow-x-auto pb-4">
            {c.products.map((p, i) => (
              <FadeIn
                key={p.slug}
                delay={i * 100}
                className="group relative w-80 shrink-0 snap-start overflow-hidden rounded-xl shadow-md"
              >
                <img
                  src={p.image}
                  alt={p.title}
                  className="h-96 w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 flex flex-col justify-end bg-foreground/60 p-6 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                  <h3 className="text-2xl font-bold text-background">{p.title}</h3>
                  <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-background/90">
                    {p.desc}
                    {p.lines ? `\n\n${p.lines}` : ""}
                  </p>
                  <a
                    href={`mailto:${EMAIL}?subject=${encodeURIComponent(p.mailSubject)}&body=${encodeURIComponent(p.mailBody)}`}
                    className="mt-4 inline-block w-fit rounded-md bg-brand px-4 py-2 text-sm font-semibold text-brand-foreground transition-colors hover:bg-brand-hover"
                  >
                    {c.inquiry}
                  </a>
                  <Link
                    to={`${base}/products/${p.slug}` as "/"}
                    className="mt-2 text-sm font-medium text-background underline underline-offset-4"
                  >
                    {p.title}
                  </Link>
                </div>
                <div className="absolute bottom-0 left-0 right-0 bg-foreground/50 px-6 py-3 text-xl font-bold text-background transition-opacity group-hover:opacity-0">
                  {p.title}
                </div>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* Stats + fleet */}
      <section className="relative">
        <img
          src={images.industryBg}
          alt="Industrial facility"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-foreground/60" />
        <div className="relative mx-auto max-w-6xl px-4 py-20">
          <FadeIn className="flex flex-wrap justify-center gap-12 text-center text-background">
            {c.stats.map(([num, label]) => (
              <div key={label}>
                <p className="text-5xl font-bold">{num}</p>
                <p className="mt-2 text-sm font-medium uppercase tracking-widest opacity-90">
                  {label}
                </p>
              </div>
            ))}
          </FadeIn>

          <FadeIn className="mt-16">
            <h2 className="text-center text-3xl font-bold uppercase tracking-wide text-background">
              {c.fleetTitle}
            </h2>
          </FadeIn>
          <div className="mt-10 grid gap-8 md:grid-cols-2">
            {c.fleet.map((f, i) => (
              <FadeIn
                key={f.title}
                delay={i * 150}
                className="rounded-xl bg-background/95 p-8 shadow-lg"
              >
                <img src={f.image || images.shipImg} alt={f.title} className="h-40 w-full rounded-lg object-cover" />
                <h3 className="mt-4 text-xl font-bold text-foreground">{f.title}</h3>
                <p className="mt-2 leading-relaxed text-muted-foreground">{f.body}</p>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
