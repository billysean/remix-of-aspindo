import { createFileRoute } from "@tanstack/react-router";
import { VariantEditor } from "@/components/admin/variant-editor";

export const Route = createFileRoute("/_authenticated/admin/variants/$variant")({
  component: AdminVariantPage,
});

function AdminVariantPage() {
  const { variant } = Route.useParams();
  return <VariantEditor slug={variant} />;
}
