import { metaTags } from "@/lib/product-meta";
import { createFileRoute, Link } from "@tanstack/react-router";
import { sectionBySlug } from "@/lib/admin-tables";
import { SectionEditor } from "@/components/admin/section-editor";

export const Route = createFileRoute("/_authenticated/admin/section/$section")({
  head: () => ({ meta: [...metaTags({ title: "Edit section — Aspindo Content Manager", description: "Manage edit section for the Aspindo Mutual Group website." }), { name: "robots", content: "noindex" }] }),
  component: SectionPage,
});

function SectionPage() {
  const { section: slug } = Route.useParams();
  const section = sectionBySlug(slug);

  if (!section) {
    return (
      <div className="space-y-3">
        <h1 className="text-xl font-semibold">Section not found</h1>
        <Link to="/admin" className="text-sm underline">
          Back to overview
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">{section.title}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{section.description}</p>
      </div>
      <SectionEditor section={section} />
    </div>
  );
}
