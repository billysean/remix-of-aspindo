import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";
import { adminDeleteRow, adminSaveRows } from "@/lib/admin.functions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { RowFields, blankRow, bySortOrder, moveRow, type Cell, type Row } from "./row-fields";
import { loadTables, type LRow, stripKeys } from "./product-editor";

const TABLES = [
  "granular_asphalt_products",
  "granular_asphalt_lines",
  "granular_asphalt_benefits",
] as const;

type TableName = (typeof TABLES)[number];
type Data = Record<string, LRow[]>;

let counter = 0;

export function VariantEditor({ slug }: { slug: string }) {
  const queryClient = useQueryClient();
  const [data, setData] = useState<Data | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    setData(null);
    void loadTables(TABLES)
      .then((next) => {
        if (active) setData(next);
      })
      .catch((err: unknown) =>
        toast.error(err instanceof Error ? err.message : "Could not load this variant."),
      );
    return () => {
      active = false;
    };
  }, [slug]);

  const variant = useMemo(
    () => data?.['granular_asphalt_products']?.find((v) => v['slug'] === slug),
    [data, slug],
  );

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
      const created = { ...blankRow(list[0], overrides), _k: `vnew-${++counter}` } as LRow;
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

  async function save(rowsByTable: Partial<Record<TableName, LRow[]>>) {
    setSaving(true);
    try {
      for (const table of TABLES) {
        const rows = rowsByTable[table];
        if (!rows?.length) continue;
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

  if (!variant) {
    return <p className="text-sm text-muted-foreground">This variant could not be found.</p>;
  }

  const variantId = variant.id as string;
  const overview = (data['granular_asphalt_lines'] ?? [])
    .filter((l) => l['product_id'] === variantId && l['kind'] === "overview")
    .sort(bySortOrder);
  const applications = (data['granular_asphalt_lines'] ?? [])
    .filter((l) => l['product_id'] === variantId && l['kind'] === "application")
    .sort(bySortOrder);
  const otherLines = (data['granular_asphalt_lines'] ?? []).filter(
    (l) => l['product_id'] === variantId && !["overview", "application"].includes(String(l['kind'])),
  );
  const benefits = (data['granular_asphalt_benefits'] ?? [])
    .filter((b) => b['product_id'] === variantId)
    .sort(bySortOrder);

  const lineList = (title: string, kind: string, rows: LRow[]) => (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-3 space-y-0">
        <CardTitle className="text-sm font-semibold">{title}</CardTitle>
        <Button
          size="sm"
          variant="outline"
          onClick={() =>
            addRow("granular_asphalt_lines", { product_id: variantId, kind, sort_order: rows.length })
          }
        >
          Add line
        </Button>
      </CardHeader>
      <CardContent className="space-y-3">
        {rows.length === 0 && <p className="text-sm text-muted-foreground">Nothing here yet.</p>}
        {rows.map((row, index) => (
          <div key={row._k} className="grid gap-2 md:grid-cols-[1fr_1fr_auto]">
            <Input
              aria-label={`${title} (English)`}
              placeholder="English"
              value={String(row['text_en'] ?? "")}
              onChange={(e) => update("granular_asphalt_lines", row._k, "text_en", e.target.value)}
            />
            <Input
              aria-label={`${title} (Indonesian)`}
              placeholder="Indonesian"
              value={String(row['text_id'] ?? "")}
              onChange={(e) => update("granular_asphalt_lines", row._k, "text_id", e.target.value)}
            />
            <div className="flex gap-1">
              <Button
                size="sm"
                variant="ghost"
                aria-label="Move line up"
                onClick={() => replaceSubset("granular_asphalt_lines", moveRow(rows, index, -1) as LRow[])}
              >
                ↑
              </Button>
              <Button
                size="sm"
                variant="ghost"
                aria-label="Move line down"
                onClick={() => replaceSubset("granular_asphalt_lines", moveRow(rows, index, 1) as LRow[])}
              >
                ↓
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => void removeRow("granular_asphalt_lines", row)}
              >
                ✕
              </Button>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-semibold">{String(variant['name_en'] || slug)}</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Variant page · /products/…/{String(variant['slug'])}
        </p>
      </div>

      <Tabs defaultValue="details">
        <TabsList>
          <TabsTrigger value="details">Page details</TabsTrigger>
          <TabsTrigger value="lines">Overview &amp; applications</TabsTrigger>
          <TabsTrigger value="benefits">Benefits</TabsTrigger>
        </TabsList>

        <TabsContent value="details" className="space-y-4 pt-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-semibold">All page text</CardTitle>
            </CardHeader>
            <CardContent>
              <RowFields
                row={variant}
                table="granular_asphalt_products"
                idPrefix="variant"
                hidden={["_k"]}
                longText={[
                  "introduction_en",
                  "introduction_id",
                  "lab_description_en",
                  "lab_description_id",
                  "inquiry_body_en",
                  "inquiry_body_id",
                ]}
                labels={{
                  slug: "Page address (slug)",
                  is_published: "Show on the website",
                  sort_order: "Order on the asphalt page",
                  hero_media_key: "Hero image",
                  report_media_key: "Lab report image",
                }}
                onChange={(column, value) => update("granular_asphalt_products", variant._k, column, value)}
              />
            </CardContent>
          </Card>
          <div className="flex justify-end">
            <Button onClick={() => void save({ granular_asphalt_products: [variant] })} disabled={saving}>
              {saving ? "Saving…" : "Save changes"}
            </Button>
          </div>
        </TabsContent>

        <TabsContent value="lines" className="space-y-4 pt-4">
          {lineList("Overview lines", "overview", overview)}
          {lineList("Application lines", "application", applications)}
          <div className="flex justify-end">
            <Button
              onClick={() =>
                void save({ granular_asphalt_lines: [...overview, ...applications, ...otherLines] })
              }
              disabled={saving}
            >
              {saving ? "Saving…" : "Save changes"}
            </Button>
          </div>
        </TabsContent>

        <TabsContent value="benefits" className="space-y-4 pt-4">
          <div className="flex items-center justify-between">
            <Label className="text-sm text-muted-foreground">Benefit cards shown on the variant page.</Label>
            <Button
              variant="outline"
              onClick={() =>
                addRow("granular_asphalt_benefits", { product_id: variantId, sort_order: benefits.length })
              }
            >
              Add benefit
            </Button>
          </div>
          {benefits.map((benefit, index) => (
            <Card key={benefit._k}>
              <CardHeader className="flex flex-row items-center justify-between gap-3 space-y-0">
                <CardTitle className="text-sm font-semibold">
                  {String(benefit['title_en'] || `Benefit ${index + 1}`)}
                </CardTitle>
                <div className="flex gap-1">
                  <Button
                    size="sm"
                    variant="ghost"
                    aria-label="Move benefit up"
                    onClick={() =>
                      replaceSubset("granular_asphalt_benefits", moveRow(benefits, index, -1) as LRow[])
                    }
                  >
                    ↑
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    aria-label="Move benefit down"
                    onClick={() =>
                      replaceSubset("granular_asphalt_benefits", moveRow(benefits, index, 1) as LRow[])
                    }
                  >
                    ↓
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => void removeRow("granular_asphalt_benefits", benefit)}
                  >
                    Delete
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <RowFields
                  row={benefit}
                  table="granular_asphalt_benefits"
                  idPrefix={`benefit-${benefit._k}`}
                  hidden={["_k", "product_id", "sort_order"]}
                  longText={["description_en", "description_id"]}
                  onChange={(column, value) => update("granular_asphalt_benefits", benefit._k, column, value)}
                />
              </CardContent>
            </Card>
          ))}
          <div className="flex justify-end">
            <Button onClick={() => void save({ granular_asphalt_benefits: benefits })} disabled={saving}>
              {saving ? "Saving…" : "Save changes"}
            </Button>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
