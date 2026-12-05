import { createFileRoute } from "@tanstack/react-router";
import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";
import { WhatsAppButton } from "@/components/site/whatsapp-button";
import { HomePage } from "@/components/pages/home-page";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Aspindo Mutual Group — Indonesia's Leading Industrial Supplier" },
      {
        name: "description",
        content:
          "Founded in 1980, Aspindo Mutual Group is an industry-leading asphalt, LPG and fuel supplier serving infrastructure projects across Indonesia.",
      },
      { property: "og:title", content: "Aspindo Mutual Group — Indonesia's Leading Industrial Supplier" },
      {
        property: "og:description",
        content:
          "Founded in 1980, Aspindo Mutual Group is an industry-leading asphalt, LPG and fuel supplier serving infrastructure projects across Indonesia.",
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
        <HomePage lang="en" />
      </main>
      <SiteFooter lang="en" />
      <WhatsAppButton />
    </>
  );
}
