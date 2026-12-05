import { metaTags } from "@/lib/product-meta";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { adminCreateProduct, adminListRows } from "@/lib/admin.functions";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";

export const Route = createFileRoute("/_authenticated/admin/products/")({
  head: () => ({ meta: [...metaTags({ title: "Products — Aspindo Content Manager", description: "Manage products for the Aspindo Mutual Group website." }), { name: "robots", content: "noindex" }] }),
  component: AdminProductList,
});

type Row = Record<string, string | number | boolean | null>;

function AdminProductList() {
  const navigate = useNavigate();
  const [products, setProducts] = useState<Row[] | null>(null);
  const [form, setForm] = useState<{ slug: string; titleEn: string; titleId: string } | null>(null);
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    let active = true;
    void adminListRows({ data: { table: "products" } })
      .then((res) => {
        if (!active) return;
        const rows = (res.rows as Row[])
          .slice()
          .sort((a, b) => Number(a['sort_order'] ?? 0) - Number(b['sort_order'] ?? 0));
        setProducts(rows);
      })
      .catch((err: unknown) =>
        toast.error(err instanceof Error ? err.message : "Could not load the products."),
      );
    return () => {
      active = false;
    };
  }, []);

  async function create() {
    if (!form) return;
    setCreating(true);
    try {
      const res = await adminCreateProduct({ data: form });
      setForm(null);
      toast.success("Product created");
      await navigate({ to: "/admin/products/$slug", params: { slug: res.slug } });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not create this product.");
    } finally {
      setCreating(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Products</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Choose a product to edit its page text, cards, bullet points, paragraphs, logos and variants.
          </p>
        </div>
        <Button onClick={() => setForm({ slug: "", titleEn: "", titleId: "" })}>Add product</Button>
      </div>

      {!products ? (
        <div className="grid gap-4 sm:grid-cols-2">
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {products.map((product) => (
            <Link
              key={String(product['slug'])}
              to="/admin/products/$slug"
              params={{ slug: String(product['slug']) }}
            >
              <Card className="h-full transition-colors hover:border-primary">
                <CardHeader>
                  <CardTitle className="text-base">
                    {String(product['title_en'] || product['slug'])}
                  </CardTitle>
                  <CardDescription>
                    {String(product['tag_en'] || "Product page, cards and text")}
                  </CardDescription>
                </CardHeader>
              </Card>
            </Link>
          ))}
        </div>
      )}

      <Dialog open={form !== null} onOpenChange={(open) => !open && setForm(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add a product</DialogTitle>
            <DialogDescription>
              This creates a new product page and adds it to the Products menu. You can fill in the rest
              afterwards.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1.5">
              <Label htmlFor="product-slug">Web address (lowercase, no spaces)</Label>
              <Input
                id="product-slug"
                placeholder="e.g. coal"
                value={form?.slug ?? ""}
                onChange={(e) => setForm((f) => (f ? { ...f, slug: e.target.value } : f))}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="product-title-en">Name (English)</Label>
              <Input
                id="product-title-en"
                value={form?.titleEn ?? ""}
                onChange={(e) => setForm((f) => (f ? { ...f, titleEn: e.target.value } : f))}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="product-title-id">Name (Indonesian)</Label>
              <Input
                id="product-title-id"
                value={form?.titleId ?? ""}
                onChange={(e) => setForm((f) => (f ? { ...f, titleId: e.target.value } : f))}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setForm(null)}>
              Cancel
            </Button>
            <Button disabled={creating} onClick={() => void create()}>
              {creating ? "Creating…" : "Create product"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
