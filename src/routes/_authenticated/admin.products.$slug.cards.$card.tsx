import { metaTags } from "@/lib/product-meta";
import { createFileRoute } from "@tanstack/react-router";
import { CardEditor } from "@/components/admin/card-editor";

export const Route = createFileRoute("/_authenticated/admin/products/$slug/cards/$card")({
  head: () => ({ meta: [...metaTags({ title: "Edit product card — Aspindo Content Manager", description: "Manage edit product card for the Aspindo Mutual Group website." }), { name: "robots", content: "noindex" }] }),
  component: AdminCardPage,
});

function AdminCardPage() {
  const { slug, card } = Route.useParams();
  return <CardEditor slug={slug} cardId={card} />;
}
