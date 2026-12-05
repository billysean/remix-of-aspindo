import { createFileRoute } from "@tanstack/react-router";
import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";
import { WhatsAppButton } from "@/components/site/whatsapp-button";
import { BlogPage } from "@/components/pages/blog-page";

export const Route = createFileRoute("/id/blog")({
  head: () => ({
    meta: [
      { title: "Berita — Aspindo Mutual Group" },
      {
        name: "description",
        content:
          "Berita dan penghargaan Aspindo Mutual Group, termasuk pengakuan industri dari Pertamina.",
      },
      { property: "og:title", content: "Berita — Aspindo Mutual Group" },
      {
        property: "og:description",
        content:
          "Berita dan penghargaan Aspindo Mutual Group, termasuk pengakuan industri dari Pertamina.",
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
        <BlogPage lang="id" />
      </main>
      <SiteFooter lang="id" />
      <WhatsAppButton />
    </>
  );
}
