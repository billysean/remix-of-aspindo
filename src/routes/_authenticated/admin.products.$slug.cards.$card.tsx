import { createFileRoute } from "@tanstack/react-router";
import { CardEditor } from "@/components/admin/card-editor";

export const Route = createFileRoute("/_authenticated/admin/products/$slug/cards/$card")({
  component: AdminCardPage,
});

function AdminCardPage() {
  const { slug, card } = Route.useParams();
  return <CardEditor slug={slug} cardId={card} />;
}
