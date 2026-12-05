import { createFileRoute } from "@tanstack/react-router";
import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";
import { WhatsAppButton } from "@/components/site/whatsapp-button";
import { ContactPage } from "@/components/pages/contact-page";

export const Route = createFileRoute("/id/contact")({
  head: () => ({
    meta: [
      { title: "Kontak Kami — Aspindo Mutual Group" },
      {
        name: "description",
        content:
          "Hubungi Aspindo Mutual Group — kantor pusat di Surabaya dan kantor cabang di SCBD, Jakarta Selatan.",
      },
      { property: "og:title", content: "Kontak Kami — Aspindo Mutual Group" },
      {
        property: "og:description",
        content:
          "Hubungi Aspindo Mutual Group — kantor pusat di Surabaya dan kantor cabang di SCBD, Jakarta Selatan.",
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
        <ContactPage lang="id" />
      </main>
      <SiteFooter lang="id" />
      <WhatsAppButton />
    </>
  );
}
