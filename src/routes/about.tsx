import { createFileRoute } from "@tanstack/react-router";
import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";
import { WhatsAppButton } from "@/components/site/whatsapp-button";
import { AboutPage } from "@/components/pages/about-page";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About Us — Aspindo Mutual Group" },
      {
        name: "description",
        content:
          "Aspindo Group has grown since 1980 into an industry-leading asphalt manufacturer in Indonesia, with offices in Surabaya and Jakarta.",
      },
      { property: "og:title", content: "About Us — Aspindo Mutual Group" },
      {
        property: "og:description",
        content:
          "Aspindo Group has grown since 1980 into an industry-leading asphalt manufacturer in Indonesia, with offices in Surabaya and Jakarta.",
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
        <AboutPage lang="en" />
      </main>
      <SiteFooter lang="en" />
      <WhatsAppButton />
    </>
  );
}
