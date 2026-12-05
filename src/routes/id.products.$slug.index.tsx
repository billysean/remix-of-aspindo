import { createFileRoute } from "@tanstack/react-router";
import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";
import { WhatsAppButton } from "@/components/site/whatsapp-button";
import { ProductPage } from "@/components/pages/product-page";
import { siteContentQuery } from "@/lib/site-content-query";
import { metaTags, productMeta } from "@/lib/product-meta";

export const Route = createFileRoute("/id/products/$slug/")({
  loader: async ({ context, params }) => {
    const content = await context.queryClient.ensureQueryData(siteContentQuery);
    return productMeta(content, "id", params.slug);
  },
  head: ({ loaderData }) =>
    loaderData
      ? { meta: metaTags(loaderData) }
      : { meta: [{ title: "Produk — Aspindo Mutual Group" }, { name: "robots", content: "noindex" }] },
  errorComponent: () => <ProductShell slug="" />,
  notFoundComponent: () => <ProductShell slug="" />,
  component: RouteComponent,
});

function ProductShell({ slug }: { slug: string }) {
  return (
    <>
      <SiteHeader lang="id" />
      <main>
        <ProductPage lang="id" slug={slug} />
      </main>
      <SiteFooter lang="id" />
      <WhatsAppButton />
    </>
  );
}

function RouteComponent() {
  const { slug } = Route.useParams();
  return <ProductShell slug={slug} />;
}
