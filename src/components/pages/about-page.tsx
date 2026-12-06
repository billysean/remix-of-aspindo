import blueprint from "@/assets/blueprint.jpg";
import { useSiteContent } from "@/lib/content-context";
import type { Lang } from "@/lib/site-content";
import { FadeIn } from "@/components/site/fade-in";

export function AboutPage({ lang }: { lang: Lang }) {
  const site = useSiteContent();
  const c = site[lang].about;
  const images = site.images;

  return (
    <div>
      <section className="relative flex h-72 items-center md:h-96">
        <img
          src={images.heroAbout}
          onError={(event) => { if (!event.currentTarget.src.endsWith(blueprint)) event.currentTarget.src = blueprint; }}
          alt="Infrastructure blueprint"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-foreground/50" />
        <div className="relative mx-auto w-full max-w-6xl px-4">
          <FadeIn>
            <h1 className="text-4xl font-bold uppercase text-background md:text-5xl">
              {c.heroTitle}
            </h1>
          </FadeIn>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16">
        <div className="grid items-center gap-10 md:grid-cols-2">
          <FadeIn>
            <h2 className="text-3xl font-bold text-brand">{c.sectionTitle}</h2>
            <div className="mt-6 space-y-4 leading-relaxed text-foreground">
              {c.paragraphs.map((p) => (
                <p key={p.slice(0, 24)}>{p}</p>
              ))}
            </div>
          </FadeIn>
          <FadeIn delay={150}>
            <img
              src={images.hqImg}
              alt="Aspindo headquarters"
              className="w-full rounded-xl object-cover shadow-lg"
            />
          </FadeIn>
        </div>
      </section>

      <section className="bg-brand text-brand-foreground">
        <FadeIn className="mx-auto flex max-w-6xl flex-wrap justify-center gap-16 px-4 py-14 text-center">
          {c.stats.map(([num, label]) => (
            <div key={label}>
              <p className="text-5xl font-bold">{num}</p>
              <p className="mt-2 text-sm font-medium uppercase tracking-widest opacity-90">
                {label}
              </p>
            </div>
          ))}
        </FadeIn>
      </section>
    </div>
  );
}
