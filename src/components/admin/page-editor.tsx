import { useEffect, useState } from "react";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";
import { adminListRows, adminSaveRows, adminDeleteRow } from "@/lib/admin.functions";
import type { AdminPage, PageListField, PageTextField } from "@/lib/admin-pages";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { MediaField } from "@/components/admin/row-fields";

type Row = Record<string, string | number | boolean | null> & { id?: string };

const str = (v: unknown) => (v == null ? "" : String(v));

export function PageEditor({ page }: { page: AdminPage }) {
  const queryClient = useQueryClient();
  const [texts, setTexts] = useState<Row[] | null>(null);
  const [items, setItems] = useState<Row[] | null>(null);
  const [saving, setSaving] = useState(false);

  async function load() {
    const [pc, ci] = await Promise.all([
      adminListRows({ data: { table: "page_content" } }),
      adminListRows({ data: { table: "content_items" } }),
    ]);
    setTexts((pc.rows as Row[]).filter((r) => page.dbPages.includes(str(r['page']))));
    setItems(
      (ci.rows as Row[])
        .filter((r) => page.dbPages.includes(str(r['page'])))
        .sort((a, b) => Number(a['sort_order'] ?? 0) - Number(b['sort_order'] ?? 0)),
    );
  }

  useEffect(() => {
    setTexts(null);
    setItems(null);
    load().catch((e: unknown) => toast.error(e instanceof Error ? e.message : "Could not load this page."));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page.slug]);

  function textRow(f: PageTextField): Row | undefined {
    return texts?.find((r) => r['page'] === f.page && r['key'] === f.key);
  }

  function setText(f: PageTextField, col: "value_en" | "value_id", value: string) {
    setTexts((prev) => {
      if (!prev) return prev;
      const i = prev.findIndex((r) => r['page'] === f.page && r['key'] === f.key);
      if (i === -1) {
        return [...prev, { page: f.page, key: f.key, value_en: "", value_id: "", [col]: value }];
      }
      const next = prev.slice();
      next[i] = { ...next[i], [col]: value };
      return next;
    });
  }

  function listRows(l: PageListField): Row[] {
    return (items ?? []).filter((r) => r['page'] === l.page && r['group_key'] === l.group);
  }

  function updateItem(row: Row, col: string, value: string) {
    setItems((prev) => prev?.map((r) => (r === row ? { ...r, [col]: value } : r)) ?? prev);
  }

  function moveItem(l: PageListField, row: Row, dir: -1 | 1) {
    const list = listRows(l);
    const idx = list.indexOf(row);
    const other = list[idx + dir];
    if (!other) return;
    setItems((prev) => {
      if (!prev) return prev;
      const a = { ...row, sort_order: other['sort_order'] ?? idx + dir };
      const b = { ...other, sort_order: row['sort_order'] ?? idx };
      return prev
        .map((r) => (r === row ? a : r === other ? b : r))
        .sort((x, y) => Number(x['sort_order'] ?? 0) - Number(y['sort_order'] ?? 0));
    });
  }

  function addItem(l: PageListField) {
    const list = listRows(l);
    const max = list.reduce((m, r) => Math.max(m, Number(r['sort_order'] ?? 0)), -1);
    setItems((prev) => [
      ...(prev ?? []),
      { page: l.page, group_key: l.group, sort_order: max + 1, title_en: "", title_id: "", body_en: "", body_id: "" },
    ]);
  }

  async function removeItem(row: Row) {
    if (!confirm("Delete this item? This cannot be undone.")) return;
    if (row.id) {
      try {
        await adminDeleteRow({ data: { table: "content_items", id: row.id } });
        await queryClient.invalidateQueries({ queryKey: ["site-content"] });
      } catch (e) {
        toast.error(e instanceof Error ? e.message : "Could not delete.");
        return;
      }
    }
    setItems((prev) => prev?.filter((r) => r !== row) ?? prev);
    toast.success("Item deleted");
  }

  async function save() {
    if (!texts || !items) return;
    setSaving(true);
    try {
      await adminSaveRows({ data: { table: "page_content", rows: texts } });
      await adminSaveRows({ data: { table: "content_items", rows: items } });
      await queryClient.invalidateQueries({ queryKey: ["site-content"] });
      await load();
      toast.success("Changes saved");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not save your changes.");
    } finally {
      setSaving(false);
    }
  }

  if (!texts || !items) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-32 w-full" />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="sticky top-0 z-10 flex justify-end bg-muted/30 py-2 backdrop-blur">
        <Button onClick={() => void save()} disabled={saving}>
          {saving ? "Saving…" : "Save changes"}
        </Button>
      </div>

      {page.blocks.map((block) => (
        <Card key={block.title}>
          <CardHeader>
            <CardTitle className="text-base">{block.title}</CardTitle>
            {block.description && <CardDescription>{block.description}</CardDescription>}
          </CardHeader>
          <CardContent className="space-y-6">
            {block.texts?.map((f) => {
              const row = textRow(f);
              if (f.toggle) {
                const on = str(row?.['value_en'] || "yes").trim().toLowerCase() !== "no";
                return (
                  <div key={f.key} className="flex items-center justify-between rounded-md border p-3">
                    <Label>{f.label}</Label>
                    <Switch
                      checked={on}
                      onCheckedChange={(v) => {
                        setText(f, "value_en", v ? "yes" : "no");
                        setText(f, "value_id", v ? "yes" : "no");
                      }}
                    />
                  </div>
                );
              }
              if (f.image) {
                return (
                  <MediaField
                    key={`${f.page}-${f.key}`}
                    id={`${f.page}-${f.key}`}
                    label={f.label}
                    value={str(row?.['value_en'])}
                    onChange={(v) => {
                      setText(f, "value_en", v);
                      setText(f, "value_id", v);
                    }}
                  />
                );
              }
              const Field = f.long ? Textarea : Input;
              return (
                <div key={`${f.page}-${f.key}`} className="space-y-2">
                  <Label className="font-medium">{f.label}</Label>
                  <div className="grid gap-3 md:grid-cols-2">
                    <div className="space-y-1">
                      <span className="text-xs text-muted-foreground">English</span>
                      <Field value={str(row?.['value_en'])} onChange={(e) => setText(f, "value_en", e.target.value)} />
                    </div>
                    <div className="space-y-1">
                      <span className="text-xs text-muted-foreground">Indonesian</span>
                      <Field value={str(row?.['value_id'])} onChange={(e) => setText(f, "value_id", e.target.value)} />
                    </div>
                  </div>
                </div>
              );
            })}

            {block.lists?.map((l) => {
              const rows = listRows(l);
              return (
                <div key={l.group} className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Label className="font-medium">
                      {l.label} <span className="text-muted-foreground">({rows.length})</span>
                    </Label>
                    <Button size="sm" variant="outline" onClick={() => addItem(l)}>
                      Add {l.itemLabel.toLowerCase()}
                    </Button>
                  </div>
                  {rows.map((row, i) => (
                    <div key={row.id ?? `new-${i}`} className="space-y-3 rounded-md border bg-background p-3">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">
                          {l.itemLabel} {i + 1}
                        </span>
                        <div className="flex gap-1">
                          <Button size="sm" variant="ghost" aria-label="Move up" onClick={() => moveItem(l, row, -1)}>
                            ↑
                          </Button>
                          <Button size="sm" variant="ghost" aria-label="Move down" onClick={() => moveItem(l, row, 1)}>
                            ↓
                          </Button>
                          <Button size="sm" variant="ghost" onClick={() => void removeItem(row)}>
                            Delete
                          </Button>
                        </div>
                      </div>
                      {(["title", "body"] as const).map((kind) => {
                        const label = l.uses[kind];
                        if (!label) return null;
                        const Field = kind === "body" && !l.uses.title ? Textarea : Input;
                        return (
                          <div key={kind} className="grid gap-3 md:grid-cols-2">
                            {(["en", "id"] as const).map((lang) => (
                              <div key={lang} className="space-y-1">
                                <span className="text-xs text-muted-foreground">
                                  {label} ({lang === "en" ? "English" : "Indonesian"})
                                </span>
                                <Field
                                  value={str(row[`${kind}_${lang}`])}
                                  onChange={(e) => updateItem(row, `${kind}_${lang}`, e.target.value)}
                                />
                              </div>
                            ))}
                          </div>
                        );
                      })}
                      {l.uses.image && (
                        <MediaField
                          id={`${l.group}-${row.id ?? i}-img`}
                          label={l.uses.image}
                          value={str(row['media_key'])}
                          onChange={(v) => updateItem(row, "media_key", v)}
                        />
                      )}
                    </div>
                  ))}
                </div>
              );
            })}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
