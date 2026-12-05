import { useEffect, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";
import {
  adminCreateVariant,
  adminDeleteRow,
  adminDeleteVariant,
  adminListRows,
  adminSaveRows,
} from "@/lib/admin.functions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  MediaField,
  RowFields,
  blankRow,
  bySortOrder,
  moveRow,
  type Cell,
  type Row,
} from "./row-fields";

export type LRow = Row & { _k: string };

const TABLES = [
  "products",
  "product_cards",
  "product_card_lines",
  "product_paragraphs",
  "product_logos",
  "granular_asphalt_products",
] as const;

type TableName = (typeof TABLES)[number];
type Data = Record<string, LRow[]>;

let counter = 0;
export function withKeys(rows: Row[]): LRow[] {
  return rows.map((r) => ({ ...r, _k: (r.id as string | undefined) ?? `new-${++counter}` }));
}

export function stripKeys(rows: LRow[]): Row[] {
  return rows.map(({ _k: _ignored, ...rest }) => rest as Row);
}

export async function loadTables(tables: readonly string[]): Promise<Data> {
  const results = await Promise.all(
    tables.map(async (table) => {
      const res = await adminListRows({ data: { table } });
      return [table, withKeys(res.rows as Row[])] as const;
    }),
  );
  return Object.fromEntries(results);
}

export function ProductEditor({ slug }: { slug: string }) {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [data, setData] = useState<Data | null>(null);
  const [saving, setSaving] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<{ table: TableName; row: LRow; what: string } | null>(null);
  const [variantForm, setVariantForm] = useState<{ slug: string; nameEn: string; nameId: string } | null>(null);
  const [pendingVariantDelete, setPendingVariantDelete] = useState<LRow | null>(null);
  const [creating, setCreating] = useState(false);

  async function createVariant(productId: string) {
    if (!variantForm) return;
    setCreating(true);
    try {
      await adminCreateVariant({ data: { productId, ...variantForm } });
      setVariantForm(null);
      await queryClient.invalidateQueries({ queryKey: ["site-content"] });
      setData(await loadTables(TABLES));
      toast.success("Variant created");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not create this variant.");
    } finally {
      setCreating(false);
    }
  }

  async function deleteVariant(row: LRow) {
    try {
      if (row.id) await adminDeleteVariant({ data: { id: row.id as string } });
      await queryClient.invalidateQueries({ queryKey: ["site-content"] });
      setData(await loadTables(TABLES));
      toast.success("Variant deleted");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not delete this variant.");
    }
  }

  useEffect(() => {
    let active = true;
    setData(null);
    void loadTables(TABLES)
      .then((next) => {
        if (active) setData(next);
      })
      .catch((err: unknown) =>
        toast.error(err instanceof Error ? err.message : "Could not load this product."),
      );
    return () => {
      active = false;
    };
  }, [slug]);

  function update(table: TableName, key: string, column: string, value: Cell) {
    setData((prev) =>
      prev
        ? { ...prev, [table]: (prev[table] ?? []).map((r) => (r._k === key ? { ...r, [column]: value } : r)) }
        : prev,
    );
  }

  function replaceSubset(table: TableName, subset: LRow[]) {
    setData((prev) => {
      if (!prev) return prev;
      const keys = new Set(subset.map((r) => r._k));
      const others = (prev[table] ?? []).filter((r) => !keys.has(r._k));
      return { ...prev, [table]: [...others, ...subset] };
    });
  }

  function addRow(table: TableName, overrides: Row) {
    setData((prev) => {
      if (!prev) return prev;
      const list = prev[table] ?? [];
      const created = { ...blankRow(list[0], overrides), _k: `new-${++counter}` } as LRow;
      return { ...prev, [table]: [...list, created] };
    });
  }

  async function removeRow(table: TableName, row: LRow) {
    if (row.id) {
      try {
        await adminDeleteRow({ data: { table, id: row.id } });
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Could not delete this item.");
        return;
      }
    }
    setData((prev) => (prev ? { ...prev, [table]: (prev[table] ?? []).filter((r) => r._k !== row._k) } : prev));
    await queryClient.invalidateQueries({ queryKey: ["site-content"] });
    toast.success("Deleted");
  }

  async function save(tables: TableName[], rowsByTable: Partial<Record<TableName, LRow[]>>) {
    setSaving(true);
    try {
      for (const table of tables) {
        const rows = rowsByTable[table] ?? [];
        if (!rows.length) continue;
        await adminSaveRows({ data: { table, rows: stripKeys(rows) } });
      }
      await queryClient.invalidateQueries({ queryKey: ["site-content"] });
      setData(await loadTables(TABLES));
      toast.success("Changes saved");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not save your changes.");
    } finally {
      setSaving(false);
    }
  }

  if (!data) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  const product = (data['products'] ?? []).find((p) => p['slug'] === slug);
  if (!product) {
    return <p className="text-sm text-muted-foreground">This product could not be found.</p>;
  }

  const productId = product.id as string;
  const cards = (data['product_cards'] ?? []).filter((c) => c['product_id'] === productId).sort(bySortOrder);
  const paragraphs = (data['product_paragraphs'] ?? [])
    .filter((p) => p['product_id'] === productId)
    .sort(bySortOrder);
  const logos = (data['product_logos'] ?? []).filter((l) => l['product_id'] === productId).sort(bySortOrder);
  const allLines = data['product_card_lines'] ?? [];
  const variants = (data['granular_asphalt_products'] ?? [])
    .filter((v) => v['product_id'] === productId)
    .sort(bySortOrder);

  async function createCard() {
    if (!data) return;
    setSaving(true);
    try {
      const known = new Set((data['product_cards'] ?? []).map((c) => c.id as string));
      const template = (data['product_cards'] ?? [])[0];
      const row = blankRow(template, {
        product_id: productId,
        sort_order: cards.length,
        title_en: "New card",
        title_id: "Kartu baru",
      });
      await adminSaveRows({ data: { table: "product_cards", rows: [row] } });
      const next = await loadTables(TABLES);
      setData(next);
      await queryClient.invalidateQueries({ queryKey: ["site-content"] });
      const created = (next['product_cards'] ?? []).find(
        (c) => c['product_id'] === productId && !known.has(c.id as string),
      );
      if (created?.id) {
        void navigate({
          to: "/admin/products/$slug/cards/$card",
          params: { slug, card: created.id as string },
        });
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not add this card.");
    } finally {
      setSaving(false);
    }
  }

  const saveBar = (tables: TableName[], rowsByTable: Partial<Record<TableName, LRow[]>>) => (
    <div className="flex justify-end">
      <Button onClick={() => void save(tables, rowsByTable)} disabled={saving}>
        {saving ? "Saving…" : "Save changes"}
      </Button>
    </div>
  );

  return (
    <div className="space-y-8">
      <div>
        <Link to="/admin/products" className="text-sm text-muted-foreground hover:underline">
          ← All products
        </Link>
        <h1 className="mt-2 text-2xl font-semibold">{String(product['title_en'] || slug)}</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Everything on this product page, in the order it appears on the website.
        </p>
      </div>

      {/* ---------------- 1. Page details ---------------- */}
      <section className="space-y-4">
        <div>
          <h2 className="text-lg font-semibold">1. Page details &amp; banner</h2>
          <p className="text-sm text-muted-foreground">Title, description and the large image at the top.</p>
        </div>
        <Card>
          <CardContent className="pt-6">
            <RowFields
              row={product}
              table="products"
              idPrefix="product"
              hidden={["_k", "slug"]}
              longText={["desc_en", "desc_id", "lines_en", "lines_id", "mail_body"]}
              labels={{
                sort_order: "Order on the home page",
                is_published: "Show on the website",
                thumb_media_key: "Home page thumbnail",
                hero_media_key: "Hero image",
                mail_subject: "Inquiry email subject",
                mail_body: "Inquiry email body",
              }}
              onChange={(column, value) => update("products", product._k, column, value)}
            />
          </CardContent>
        </Card>
        {saveBar(["products"], { products: [product] })}
      </section>

      {/* ---------------- 2. Product cards ---------------- */}
      <section className="space-y-4">
        <div className="flex items-end justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold">2. Product cards</h2>
            <p className="text-sm text-muted-foreground">
              Click a card to edit its title and bullet points on its own screen.
            </p>
          </div>
          <Button variant="outline" disabled={saving} onClick={() => void createCard()}>
            Add card
          </Button>
        </div>

        {cards.length === 0 && <p className="text-sm text-muted-foreground">No cards yet.</p>}

        {cards.map((card, index) => {
          const lineCount = allLines.filter((l) => l['card_id'] === card.id).length;
          return (
            <Card key={card._k}>
              <CardHeader className="flex flex-row items-center justify-between gap-3 space-y-0">
                <div className="min-w-0">
                  <CardTitle className="text-sm font-semibold">
                    {String(card['title_en'] || "Untitled card")}
                  </CardTitle>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {lineCount} {lineCount === 1 ? "bullet point" : "bullet points"}
                  </p>
                </div>
                <div className="flex items-center gap-1">
                  <Button
                    size="sm"
                    variant="ghost"
                    aria-label="Move card up"
                    onClick={() => replaceSubset("product_cards", moveRow(cards, index, -1) as LRow[])}
                  >
                    ↑
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    aria-label="Move card down"
                    onClick={() => replaceSubset("product_cards", moveRow(cards, index, 1) as LRow[])}
                  >
                    ↓
                  </Button>
                  <Link
                    to="/admin/products/$slug/cards/$card"
                    params={{ slug, card: String(card.id ?? "") }}
                  >
                    <Button size="sm" variant="outline">
                      Edit card
                    </Button>
                  </Link>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => setPendingDelete({ table: "product_cards", row: card, what: "card" })}
                  >
                    Delete
                  </Button>
                </div>
              </CardHeader>
            </Card>
          );
        })}

        {cards.length > 1 && saveBar(["product_cards"], { product_cards: cards })}
      </section>

      {/* ---------------- 3. Story ---------------- */}
      <section className="space-y-4">
        <div className="flex items-end justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold">3. Product story</h2>
            <p className="text-sm text-muted-foreground">Body paragraphs shown below the cards.</p>
          </div>
          <Button
            variant="outline"
            onClick={() =>
              addRow("product_paragraphs", {
                product_id: productId,
                kind: "section",
                sort_order: paragraphs.length,
              })
            }
          >
            Add paragraph
          </Button>
        </div>

        {paragraphs.map((paragraph, index) => (
          <Card key={paragraph._k}>
            <CardHeader className="flex flex-row items-center justify-between gap-3 space-y-0">
              <CardTitle className="text-sm font-semibold">
                {String(paragraph['kind'] ?? "section")} paragraph {index + 1}
              </CardTitle>
              <div className="flex gap-1">
                <Button
                  size="sm"
                  variant="ghost"
                  aria-label="Move paragraph up"
                  onClick={() => replaceSubset("product_paragraphs", moveRow(paragraphs, index, -1) as LRow[])}
                >
                  ↑
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  aria-label="Move paragraph down"
                  onClick={() => replaceSubset("product_paragraphs", moveRow(paragraphs, index, 1) as LRow[])}
                >
                  ↓
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() =>
                    setPendingDelete({ table: "product_paragraphs", row: paragraph, what: "paragraph" })
                  }
                >
                  Delete
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <RowFields
                row={paragraph}
                table="product_paragraphs"
                idPrefix={`paragraph-${paragraph._k}`}
                hidden={["_k", "product_id", "sort_order"]}
                longText={["body_en", "body_id"]}
                labels={{ kind: "Where it appears" }}
                onChange={(column, value) => update("product_paragraphs", paragraph._k, column, value)}
              />
            </CardContent>
          </Card>
        ))}

        {saveBar(["product_paragraphs"], { product_paragraphs: paragraphs })}
      </section>

      {/* ---------------- 4. Partner logos ---------------- */}
      <section className="space-y-4">
        <div className="flex items-end justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold">4. Partner logos</h2>
            <p className="text-sm text-muted-foreground">Logos shown on this product page.</p>
          </div>
          <Button
            variant="outline"
            onClick={() => addRow("product_logos", { product_id: productId, sort_order: logos.length })}
          >
            Add logo
          </Button>
        </div>
        <Card>
          <CardContent className="space-y-3 pt-6">
            {logos.length === 0 && <p className="text-sm text-muted-foreground">No logos on this page.</p>}
            {logos.map((logo, index) => (
              <div key={logo._k} className="grid gap-2 md:grid-cols-[1fr_auto]">
                <MediaField
                  id={`logo-${logo._k}`}
                  label="Logo image"
                  value={String(logo['media_key'] ?? "")}
                  onChange={(v) => update("product_logos", logo._k, "media_key", v)}
                />
                <div className="flex gap-1">
                  <Button
                    size="sm"
                    variant="ghost"
                    aria-label="Move logo up"
                    onClick={() => replaceSubset("product_logos", moveRow(logos, index, -1) as LRow[])}
                  >
                    ↑
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    aria-label="Move logo down"
                    onClick={() => replaceSubset("product_logos", moveRow(logos, index, 1) as LRow[])}
                  >
                    ↓
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => setPendingDelete({ table: "product_logos", row: logo, what: "logo" })}
                  >
                    ✕
                  </Button>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
        {saveBar(["product_logos"], { product_logos: logos })}
      </section>

      {/* ---------------- 5. Variants ---------------- */}
      <section className="space-y-4">
        <div className="flex items-end justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold">5. Variants</h2>
            <p className="text-sm text-muted-foreground">
              Sub-products of this product, each with its own page on the website.
            </p>
          </div>
          <Button variant="outline" onClick={() => setVariantForm({ slug: "", nameEn: "", nameId: "" })}>
            Add variant
          </Button>
        </div>
        {variants.length === 0 && <p className="text-sm text-muted-foreground">No variants yet.</p>}
        {variants.map((variant) => (
          <Card key={variant._k}>
            <CardHeader className="flex flex-row items-center justify-between gap-3 space-y-0">
              <div>
                <CardTitle className="text-sm font-semibold">
                  {String(variant['name_en'] || variant['slug'])}
                </CardTitle>
                <p className="mt-1 text-xs text-muted-foreground">
                  /products/{slug}/{String(variant['slug'])}
                </p>
              </div>
              <div className="flex gap-2">
                <Link to="/admin/variants/$variant" params={{ variant: String(variant['slug']) }}>
                  <Button size="sm" variant="outline">
                    Edit variant
                  </Button>
                </Link>
                <Button size="sm" variant="ghost" onClick={() => setPendingVariantDelete(variant)}>
                  Delete
                </Button>
              </div>
            </CardHeader>
          </Card>
        ))}
      </section>

      <Dialog open={variantForm !== null} onOpenChange={(open) => !open && setVariantForm(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add a variant</DialogTitle>
            <DialogDescription>
              A variant gets its own page under this product. You can fill in the rest afterwards.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1.5">
              <Label htmlFor="variant-slug">Web address (lowercase, no spaces)</Label>
              <Input
                id="variant-slug"
                value={variantForm?.slug ?? ""}
                placeholder="e.g. bga"
                onChange={(e) => setVariantForm((f) => (f ? { ...f, slug: e.target.value } : f))}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="variant-name-en">Name (English)</Label>
              <Input
                id="variant-name-en"
                value={variantForm?.nameEn ?? ""}
                onChange={(e) => setVariantForm((f) => (f ? { ...f, nameEn: e.target.value } : f))}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="variant-name-id">Name (Indonesian)</Label>
              <Input
                id="variant-name-id"
                value={variantForm?.nameId ?? ""}
                onChange={(e) => setVariantForm((f) => (f ? { ...f, nameId: e.target.value } : f))}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setVariantForm(null)}>
              Cancel
            </Button>
            <Button disabled={creating} onClick={() => void createVariant(productId)}>
              {creating ? "Creating…" : "Create variant"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog
        open={pendingVariantDelete !== null}
        onOpenChange={(open) => !open && setPendingVariantDelete(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this variant page?</AlertDialogTitle>
            <AlertDialogDescription>
              The variant page and all of its text will be removed from the website. This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                const pending = pendingVariantDelete;
                setPendingVariantDelete(null);
                if (pending) void deleteVariant(pending);
              }}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={pendingDelete !== null} onOpenChange={(open) => !open && setPendingDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this {pendingDelete?.what}?</AlertDialogTitle>
            <AlertDialogDescription>
              It will be removed from the website straight away. This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                const pending = pendingDelete;
                setPendingDelete(null);
                if (pending) void removeRow(pending.table, pending.row);
              }}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
