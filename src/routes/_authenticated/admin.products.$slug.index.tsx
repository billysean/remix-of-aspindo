import { createFileRoute } from "@tanstack/react-router";
import { ProductEditor } from "@/components/admin/product-editor";

export const Route = createFileRoute("/_authenticated/admin/products/$slug/")({
  component: AdminProductPage,
});

function AdminProductPage() {
  const { slug } = Route.useParams();
  return <ProductEditor slug={slug} />;
}
