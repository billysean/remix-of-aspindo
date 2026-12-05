import { createFileRoute } from "@tanstack/react-router";
import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";
import { WhatsAppButton } from "@/components/site/whatsapp-button";
import { BlogPage } from "@/components/pages/blog-page";

export const Route = createFileRoute("/blog")({
  head: () => ({
    meta: [
      { title: "Blog — Aspindo Mutual Group" },
      {
        name: "description",
        content:
          "News and awards from Aspindo Mutual Group, including industry recognition from Pertamina.",
      },
      { property: "og:title", content: "Blog — Aspindo Mutual Group" },
      {
        property: "og:description",
        content:
          "News and awards from Aspindo Mutual Group, including industry recognition from Pertamina.",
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
        <BlogPage lang="en" />
      </main>
      <SiteFooter lang="en" />
      <WhatsAppButton />
    </>
  );
}
