import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";
import { adminDeleteRow, adminSaveRows } from "@/lib/admin.functions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { RowFields, blankRow, bySortOrder, moveRow, type Cell, type Row } from "./row-fields";
import { loadTables, stripKeys, type LRow } from "./product-editor";

const TABLES = ["products", "product_cards", "product_card_lines"] as const;
type Data = Record<string, LRow[]>;

let counter = 0;

export function CardEditor({ slug, cardId }: { slug: string; cardId: string }) {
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
        toast.error(err instanceof Error ? err.message : "Could not load this card."),
      );
    return () => {
      active = false;
    };
  }, [cardId]);

  function update(table: string, key: string, column: string, value: Cell) {
    setData((prev) =>
      prev
        ? { ...prev, [table]: (prev[table] ?? []).map((r) => (r._k === key ? { ...r, [column]: value } : r)) }
        : prev,
    );
  }

  function replaceLines(subset: LRow[]) {
    setData((prev) => {
      if (!prev) return prev;
      const keys = new Set(subset.map((r) => r._k));
      const others = (prev['product_card_lines'] ?? []).filter((r) => !keys.has(r._k));
      return { ...prev, product_card_lines: [...others, ...subset] };
    });
  }

  async function removeLine(row: LRow) {
    if (row.id) {
      try {
        await adminDeleteRow({ data: { table: "product_card_lines", id: row.id } });
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Could not delete this bullet point.");
        return;
      }
    }
    setData((prev) =>
      prev
        ? {
            ...prev,
            product_card_lines: (prev['product_card_lines'] ?? []).filter((r) => r._k !== row._k),
          }
        : prev,
    );
    await queryClient.invalidateQueries({ queryKey: ["site-content"] });
  }

  if (!data) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  const card = (data['product_cards'] ?? []).find((c) => c.id === cardId);
  const product = (data['products'] ?? []).find((p) => p['slug'] === slug);

  if (!card) {
    return <p className="text-sm text-muted-foreground">This card could not be found.</p>;
  }

  const lines = (data['product_card_lines'] ?? []).filter((l) => l['card_id'] === cardId).sort(bySortOrder);

  function addLine() {
    setData((prev) => {
      if (!prev) return prev;
      const list = prev['product_card_lines'] ?? [];
      const created = {
        ...blankRow(list[0], { card_id: cardId, sort_order: lines.length, text_en: "", text_id: "" }),
        _k: `new-line-${++counter}`,
      } as LRow;
      return { ...prev, product_card_lines: [...list, created] };
    });
  }

  async function saveAll() {
    if (!card) return;
    setSaving(true);
    try {
      await adminSaveRows({ data: { table: "product_cards", rows: stripKeys([card]) } });
      if (lines.length) {
        await adminSaveRows({
          data: { table: "product_card_lines", rows: stripKeys(lines) as Row[] },
        });
      }
      await queryClient.invalidateQueries({ queryKey: ["site-content"] });
      setData(await loadTables(TABLES));
      toast.success("Card saved");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not save this card.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <Link to="/admin/products/$slug" params={{ slug }} className="text-sm text-muted-foreground hover:underline">
          ← Back to {String(product?.['title_en'] || slug)}
        </Link>
        <h1 className="mt-2 text-2xl font-semibold">{String(card['title_en'] || "Untitled card")}</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          One card on the {String(product?.['title_en'] || slug)} page, with its bullet points.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-semibold">Card title</CardTitle>
        </CardHeader>
        <CardContent>
          <RowFields
            row={card}
            table="product_cards"
            idPrefix={`card-${card._k}`}
            hidden={["_k", "product_id", "sort_order"]}
            onChange={(column, value) => update("product_cards", card._k, column, value)}
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-3 space-y-0">
          <CardTitle className="text-sm font-semibold">Bullet points</CardTitle>
          <Button size="sm" variant="outline" onClick={addLine}>
            Add bullet
          </Button>
        </CardHeader>
        <CardContent className="space-y-3">
          {lines.length === 0 && <p className="text-sm text-muted-foreground">No bullet points yet.</p>}
          {lines.map((line, index) => (
            <div key={line._k} className="grid gap-2 md:grid-cols-[1fr_1fr_auto]">
              <Input
                aria-label="Bullet (English)"
                placeholder="English"
                value={String(line['text_en'] ?? "")}
                onChange={(e) => update("product_card_lines", line._k, "text_en", e.target.value)}
              />
              <Input
                aria-label="Bullet (Indonesian)"
                placeholder="Indonesian"
                value={String(line['text_id'] ?? "")}
                onChange={(e) => update("product_card_lines", line._k, "text_id", e.target.value)}
              />
              <div className="flex gap-1">
                <Button
                  size="sm"
                  variant="ghost"
                  aria-label="Move bullet up"
                  onClick={() => replaceLines(moveRow(lines, index, -1) as LRow[])}
                >
                  ↑
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  aria-label="Move bullet down"
                  onClick={() => replaceLines(moveRow(lines, index, 1) as LRow[])}
                >
                  ↓
                </Button>
                <Button size="sm" variant="ghost" aria-label="Delete bullet" onClick={() => void removeLine(line)}>
                  ✕
                </Button>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button disabled={saving} onClick={() => void saveAll()}>
          {saving ? "Saving…" : "Save card"}
        </Button>
      </div>
    </div>
  );
}
