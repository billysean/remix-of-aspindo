import { metaTags } from "@/lib/product-meta";
import { createFileRoute } from "@tanstack/react-router";
import { ProductEditor } from "@/components/admin/product-editor";

export const Route = createFileRoute("/_authenticated/admin/products/$slug/")({
  head: () => ({ meta: [...metaTags({ title: "Edit product — Aspindo Content Manager", description: "Manage edit product for the Aspindo Mutual Group website." }), { name: "robots", content: "noindex" }] }),
  component: AdminProductPage,
});

function AdminProductPage() {
  const { slug } = Route.useParams();
  return <ProductEditor slug={slug} />;
}
