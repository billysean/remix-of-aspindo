import { createFileRoute } from "@tanstack/react-router";
import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";
import { WhatsAppButton } from "@/components/site/whatsapp-button";
import { AboutPage } from "@/components/pages/about-page";

export const Route = createFileRoute("/id/about")({
  head: () => ({
    meta: [
      { title: "Tentang Kami — Aspindo Mutual Group" },
      {
        name: "description",
        content:
          "Aspindo Group berkembang sejak 1980 menjadi salah satu perusahaan aspal terbesar di Indonesia, dengan kantor di Surabaya dan Jakarta.",
      },
      { property: "og:title", content: "Tentang Kami — Aspindo Mutual Group" },
      {
        property: "og:description",
        content:
          "Aspindo Group berkembang sejak 1980 menjadi salah satu perusahaan aspal terbesar di Indonesia, dengan kantor di Surabaya dan Jakarta.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: RouteComponent,
});

function RouteComponent() {
  return (
    <>
      <SiteHeader lang="id" />
      <main>
        <AboutPage lang="id" />
      </main>
      <SiteFooter lang="id" />
      <WhatsAppButton />
    </>
  );
}
