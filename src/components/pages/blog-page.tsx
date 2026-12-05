import { useSiteContent } from "@/lib/content-context";
import type { Lang } from "@/lib/site-content";
import { FadeIn } from "@/components/site/fade-in";

export function BlogPage({ lang }: { lang: Lang }) {
  const site = useSiteContent();
  const c = site[lang].blog;
  const awards = site.awards;

  return (
    <div className="mx-auto max-w-4xl px-4 py-16">
      <FadeIn>
        <h1 className="text-4xl font-bold uppercase text-brand">{c.title}</h1>
      </FadeIn>
      <div className="mt-10 space-y-4">
        {awards.map((a, i) => (
          <FadeIn key={`${i}-${a.year}-${a.title}`} delay={Math.min(i, 6) * 60}>
            <article className="flex gap-6 rounded-xl border border-border bg-card p-6 transition-shadow hover:shadow-md">
              <div className="flex flex-col items-center">
                <span className="text-2xl font-bold text-brand">{a.year}</span>
                <span className="mt-1 rounded bg-brand-soft px-2 py-0.5 text-xs font-semibold uppercase text-brand-deep">
                  {a.kind}
                </span>
              </div>
              <div>
                <h2 className="text-lg font-bold text-foreground">{a.title}</h2>
                <p className="mt-1 text-sm text-muted-foreground">{a.by}</p>
              </div>
            </article>
          </FadeIn>
        ))}
      </div>
    </div>
  );
}
