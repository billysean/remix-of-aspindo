import { metaTags } from "@/lib/product-meta";
import { createFileRoute } from "@tanstack/react-router";
import { VariantEditor } from "@/components/admin/variant-editor";

export const Route = createFileRoute("/_authenticated/admin/variants/$variant")({
  head: () => ({ meta: [...metaTags({ title: "Edit variant — Aspindo Content Manager", description: "Manage edit variant for the Aspindo Mutual Group website." }), { name: "robots", content: "noindex" }] }),
  component: AdminVariantPage,
});

function AdminVariantPage() {
  const { variant } = Route.useParams();
  return <VariantEditor slug={variant} />;
}
