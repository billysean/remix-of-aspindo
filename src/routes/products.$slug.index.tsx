import { createFileRoute } from "@tanstack/react-router";
import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";
import { WhatsAppButton } from "@/components/site/whatsapp-button";
import { ProductPage } from "@/components/pages/product-page";
import { siteContentQuery } from "@/lib/site-content-query";
import { metaTags, productMeta } from "@/lib/product-meta";

export const Route = createFileRoute("/products/$slug/")({
  loader: async ({ context, params }) => {
    const content = await context.queryClient.ensureQueryData(siteContentQuery);
    return productMeta(content, "en", params.slug);
  },
  head: ({ loaderData }) =>
    loaderData
      ? { meta: metaTags(loaderData) }
      : { meta: [{ title: "Products — Aspindo Mutual Group" }, { name: "robots", content: "noindex" }] },
  errorComponent: () => <ProductShell slug="" />,
  notFoundComponent: () => <ProductShell slug="" />,
  component: RouteComponent,
});

function ProductShell({ slug }: { slug: string }) {
  return (
    <>
      <SiteHeader lang="en" />
      <main>
        <ProductPage lang="en" slug={slug} />
      </main>
      <SiteFooter lang="en" />
      <WhatsAppButton />
    </>
  );
}

function RouteComponent() {
  const { slug } = Route.useParams();
  return <ProductShell slug={slug} />;
}
