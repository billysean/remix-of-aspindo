import { metaTags } from "@/lib/product-meta";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ADMIN_GROUPS, ADMIN_SECTIONS } from "@/lib/admin-tables";
import { ADMIN_PAGES } from "@/lib/admin-pages";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export const Route = createFileRoute("/_authenticated/admin/")({
  head: () => ({ meta: [...metaTags({ title: "Website content — Aspindo Content Manager", description: "Manage website content for the Aspindo Mutual Group website." }), { name: "robots", content: "noindex" }] }),
  component: AdminOverview,
});

function AdminOverview() {
  const site = ADMIN_GROUPS.find((g) => g.title === "Site");
  const everyday = [...(site?.slugs ?? [])]
    .map((slug) => ADMIN_SECTIONS.find((s) => s.slug === slug))
    .filter((s): s is NonNullable<typeof s> => Boolean(s));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Website content</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Edit every piece of text and every image on the site. Each field has an English and an Indonesian version.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Link to="/admin/products">
          <Card className="h-full transition-colors hover:border-primary">
            <CardHeader>
              <CardTitle className="text-base">Products</CardTitle>
              <CardDescription>
                Each product in one place: page text, cards and their bullets, paragraphs, logos and variants.
              </CardDescription>
            </CardHeader>
          </Card>
        </Link>

        <Link to="/admin/images">
          <Card className="h-full transition-colors hover:border-primary">
            <CardHeader>
              <CardTitle className="text-base">Images</CardTitle>
              <CardDescription>Replace hero photos, thumbnails, logos and lab reports.</CardDescription>
            </CardHeader>
          </Card>
        </Link>

        {ADMIN_PAGES.map((p) => (
          <Link key={p.slug} to="/admin/pages/$page" params={{ page: p.slug }}>
            <Card className="h-full transition-colors hover:border-primary">
              <CardHeader>
                <CardTitle className="text-base">{p.title}</CardTitle>
                <CardDescription>{p.description}</CardDescription>
              </CardHeader>
            </Card>
          </Link>
        ))}

        {everyday.map((section) => (
          <Link key={section.slug} to="/admin/section/$section" params={{ section: section.slug }}>
            <Card className="h-full transition-colors hover:border-primary">
              <CardHeader>
                <CardTitle className="text-base">{section.title}</CardTitle>
                <CardDescription>{section.description}</CardDescription>
              </CardHeader>
            </Card>
          </Link>
        ))}
      </div>

      <p className="text-xs text-muted-foreground">
        Images and set options are chosen from dropdown lists, so nothing has to be typed by hand.
      </p>
    </div>
  );
}
