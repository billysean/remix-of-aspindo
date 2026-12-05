import { metaTags } from "@/lib/product-meta";
import { createFileRoute, Link } from "@tanstack/react-router";
import { adminPageBySlug } from "@/lib/admin-pages";
import { sectionBySlug } from "@/lib/admin-tables";
import { PageEditor } from "@/components/admin/page-editor";
import { SectionEditor } from "@/components/admin/section-editor";

export const Route = createFileRoute("/_authenticated/admin/pages/$page")({
  head: () => ({ meta: [...metaTags({ title: "Edit page — Aspindo Content Manager", description: "Manage edit page for the Aspindo Mutual Group website." }), { name: "robots", content: "noindex" }] }),
  component: PageScreen,
});

function PageScreen() {
  const { page: slug } = Route.useParams();
  const page = adminPageBySlug(slug);
  const awards = sectionBySlug("awards");

  if (!page) {
    return (
      <div className="space-y-3">
        <h1 className="text-xl font-semibold">Page not found</h1>
        <Link to="/admin" className="text-sm underline">
          Back to overview
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">{page.title}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{page.description}</p>
      </div>
      <PageEditor key={page.slug} page={page} />
      {page.awards && awards && (
        <div className="space-y-3 border-t pt-6">
          <h2 className="text-lg font-semibold">Awards list</h2>
          <SectionEditor section={awards} />
        </div>
      )}
    </div>
  );
}
