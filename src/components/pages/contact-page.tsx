import { useRef, useState, type FormEvent } from "react";
import emailjs from "@emailjs/browser";
import { useSiteContent } from "@/lib/content-context";
import type { Lang } from "@/lib/site-content";
import { FadeIn } from "@/components/site/fade-in";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

export function ContactPage({ lang }: { lang: Lang }) {
  const site = useSiteContent();
  const c = site[lang].contact;
  const EMAIL = site.email;
  const formRef = useRef<HTMLFormElement>(null);
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!formRef.current) return;
    setStatus("sending");
    try {
      await emailjs.sendForm(
        "service_2ba1p0e",
        "template_wpewr8t",
        formRef.current,
        { publicKey: "user_u2gM4HbzaCEFMf93EE07C" },
      );
      setStatus("sent");
      formRef.current.reset();
    } catch {
      setStatus("error");
    }
  }

  return (
    <div>
      {c.bannerEnabled && c.bannerTitle ? (
        <section className="bg-brand text-brand-foreground">
          <FadeIn className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-8 text-center sm:flex-row sm:py-10 sm:text-left">
            <h2 className="text-xl font-bold sm:text-2xl">{c.bannerTitle}</h2>
            <a
              href={`mailto:${EMAIL}`}
              className="shrink-0 rounded-md bg-background px-6 py-3 text-sm font-semibold text-brand transition-opacity hover:opacity-90"
            >
              {c.bannerCta}
            </a>
          </FadeIn>
        </section>
      ) : null}

      <section className="mx-auto max-w-6xl px-4 py-16">
        <div className="grid gap-12 md:grid-cols-2">
          <FadeIn>
            <h1 className="text-4xl font-bold uppercase text-brand">{c.title}</h1>
            <p className="mt-3 text-lg text-muted-foreground">{c.intro}</p>

            <form ref={formRef} onSubmit={handleSubmit} className="mt-8 space-y-5">
              <div className="space-y-2">
                <Label htmlFor="from_name">{c.name}</Label>
                <Input id="from_name" name="from_name" required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="reply_to">{c.email}</Label>
                <Input id="reply_to" name="reply_to" type="email" required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="message">{c.message}</Label>
                <Textarea id="message" name="message" rows={5} required />
              </div>
              <Button
                type="submit"
                disabled={status === "sending"}
                className="bg-brand text-brand-foreground hover:bg-brand-hover"
              >
                {c.submit}
              </Button>
              {status === "sent" && (
                <p className="text-sm font-medium text-brand">{c.sent}</p>
              )}
              {status === "error" && (
                <p className="text-sm font-medium text-destructive">{c.failed}</p>
              )}
            </form>
          </FadeIn>

          <FadeIn delay={150} className="space-y-8">
            <div>
              <h2 className="text-xl font-bold text-foreground">{c.headOffice}</h2>
              <p className="mt-2 leading-relaxed text-muted-foreground">
                {c.headOfficeLines.map((l) => (
                  <span key={l} className="block">
                    {l}
                  </span>
                ))}
              </p>
            </div>
            <div>
              <h2 className="text-xl font-bold text-foreground">{c.jakarta}</h2>
              <p className="mt-2 leading-relaxed text-muted-foreground">
                {c.jakartaLines.map((l) => (
                  <span key={l} className="block">
                    {l}
                  </span>
                ))}
              </p>
            </div>
          </FadeIn>
        </div>
      </section>
    </div>
  );
}
