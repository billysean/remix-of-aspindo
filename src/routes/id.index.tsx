import { createFileRoute } from "@tanstack/react-router";
import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";
import { WhatsAppButton } from "@/components/site/whatsapp-button";
import { HomePage } from "@/components/pages/home-page";
import { getRequestOrigin } from "@/lib/origin.functions";

export const Route = createFileRoute("/id/")({
  loader: async () => ({ origin: await getRequestOrigin() }),
  head: ({ loaderData }) => ({
    meta: [
      { title: "Aspindo Mutual Group — Supplier Industri Terkemuka Indonesia" },
      {
        name: "description",
        content:
          "Didirikan tahun 1980, Aspindo Mutual Group adalah salah satu pemasok aspal, LPG, dan bahan bakar industri terbesar di Indonesia.",
      },
      { property: "og:title", content: "Aspindo Mutual Group — Supplier Industri Terkemuka Indonesia" },
      {
        property: "og:description",
        content:
          "Didirikan tahun 1980, Aspindo Mutual Group adalah salah satu pemasok aspal, LPG, dan bahan bakar industri terbesar di Indonesia.",
      },
      { property: "og:type", content: "website" },
      { property: "og:image", content: `${loaderData?.origin ?? ""}/og-image.jpg` },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:image", content: `${loaderData?.origin ?? ""}/og-image.jpg` },
    ],
  }),
  component: RouteComponent,
});

function RouteComponent() {
  return (
    <>
      <SiteHeader lang="id" />
      <main>
        <HomePage lang="id" />
      </main>
      <SiteFooter lang="id" />
      <WhatsAppButton />
    </>
  );
}
