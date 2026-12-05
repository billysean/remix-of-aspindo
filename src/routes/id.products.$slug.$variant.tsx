import { createFileRoute } from "@tanstack/react-router";
import { GranularAsphaltPage } from "@/components/pages/granular-asphalt-page";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import { WhatsAppButton } from "@/components/site/whatsapp-button";
import { siteContentQuery } from "@/lib/site-content-query";
import { metaTags, variantMeta } from "@/lib/product-meta";

export const Route = createFileRoute("/id/products/$slug/$variant")({
  loader: async ({ context, params }) => {
    const content = await context.queryClient.ensureQueryData(siteContentQuery);
    return variantMeta(content, "id", params.variant);
  },
  head: ({ loaderData }) =>
    loaderData
      ? { meta: metaTags(loaderData) }
      : { meta: [{ title: "Tidak tersedia — Aspindo Mutual Group" }, { name: "robots", content: "noindex" }] },
  errorComponent: () => <VariantShell variant="" />,
  notFoundComponent: () => <VariantShell variant="" />,
  component: RouteComponent,
});

function VariantShell({ variant }: { variant: string }) {
  return (
    <>
      <SiteHeader lang="id" />
      <main>
        <GranularAsphaltPage lang="id" slug={variant} />
      </main>
      <SiteFooter lang="id" />
      <WhatsAppButton />
    </>
  );
}

function RouteComponent() {
  const { variant } = Route.useParams();
  return <VariantShell variant={variant} />;
}
