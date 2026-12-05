import { createFileRoute } from "@tanstack/react-router";
import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";
import { WhatsAppButton } from "@/components/site/whatsapp-button";
import { ContactPage } from "@/components/pages/contact-page";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact Us — Aspindo Mutual Group" },
      {
        name: "description",
        content:
          "Get in touch with Aspindo Mutual Group — head office in Surabaya and branch office in SCBD, Jakarta.",
      },
      { property: "og:title", content: "Contact Us — Aspindo Mutual Group" },
      {
        property: "og:description",
        content:
          "Get in touch with Aspindo Mutual Group — head office in Surabaya and branch office in SCBD, Jakarta.",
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
      <SiteHeader lang="en" />
      <main>
        <ContactPage lang="en" />
      </main>
      <SiteFooter lang="en" />
      <WhatsAppButton />
    </>
  );
}
