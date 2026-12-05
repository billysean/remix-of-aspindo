import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";
import {
  adminListRows,
  adminSaveRows,
  adminDeleteRow,
} from "@/lib/admin.functions";
import {
  humanizeColumn,
  SYSTEM_COLUMNS,
  type AdminReference,
  type AdminSection,
} from "@/lib/admin-tables";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ChoiceField, MediaField, choicesFor, isMediaColumn } from "./row-fields";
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

type Cell = string | number | boolean | null;
type Row = Record<string, Cell> & { id?: string };

/** id -> readable name, per reference column */
type LookupMap = Record<string, Record<string, string>>;

function joinLabel(row: Row, labelColumns: string[]): string {
  return labelColumns
    .map((c) => String(row[c] ?? "").trim())
    .filter(Boolean)
    .join(" · ");
}

async function loadLookup(reference: AdminReference): Promise<Record<string, string>> {
  const res = await adminListRows({ data: { table: reference.table } });
  const rows = res.rows as Row[];
  let parents: Record<string, string> = {};
  if (reference.parent) {
    parents = await loadLookup(reference.parent.reference);
  }
  const map: Record<string, string> = {};
  for (const row of rows) {
    if (!row.id) continue;
    const own = joinLabel(row, reference.labelColumns) || "Untitled";
    const parentId = reference.parent ? String(row[reference.parent.column] ?? "") : "";
    const parentLabel = parentId ? parents[parentId] : undefined;
    map[row.id] = parentLabel ? `${parentLabel} — ${own}` : own;
  }
  return map;
}

function sortValue(row: Row, key: string, lookups: LookupMap): string | number {
  const lookup = lookups[key];
  const raw = row[key];
  if (lookup) return lookup[String(raw ?? "")] ?? String(raw ?? "");
  if (typeof raw === "number") return raw;
  return String(raw ?? "");
}

function compare(a: Row, b: Row, keys: string[], lookups: LookupMap = {}): number {
  for (const key of keys) {
    const av = sortValue(a, key, lookups);
    const bv = sortValue(b, key, lookups);
    if (av === bv) continue;
    if (typeof av === "number" && typeof bv === "number") return av - bv;
    return String(av).localeCompare(String(bv));
  }
  return 0;
}

export function SectionEditor({ section }: { section: AdminSection }) {
  const queryClient = useQueryClient();
  const [rows, setRows] = useState<Row[] | null>(null);
  const [columns, setColumns] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<number | null>(null);
  const [lookups, setLookups] = useState<LookupMap>({});

  useEffect(() => {
    let active = true;
    const references = section.references ?? {};
    setLookups({});
    void (async () => {
      const next: LookupMap = {};
      for (const [column, reference] of Object.entries(references)) {
        try {
          next[column] = await loadLookup(reference);
        } catch {
          next[column] = {};
        }
      }
      if (active) setLookups(next);
    })();
    return () => {
      active = false;
    };
  }, [section]);

  useEffect(() => {
    let active = true;
    setRows(null);
    void adminListRows({ data: { table: section.table } })
      .then((res) => {
        if (!active) return;
        const list = (res.rows as Row[]).slice().sort((a, b) => compare(a, b, section.orderBy));
        setRows(list);
        setColumns(Object.keys(list[0] ?? {}).filter((c) => !SYSTEM_COLUMNS.includes(c)));
      })
      .catch((err: unknown) => {
        toast.error(err instanceof Error ? err.message : "Could not load this section.");
      });
    return () => {
      active = false;
    };
  }, [section]);

  // Re-sort once the readable names are available
  useEffect(() => {
    if (!Object.keys(lookups).length) return;
    setRows((prev) =>
      prev ? prev.slice().sort((a, b) => compare(a, b, section.orderBy, lookups)) : prev,
    );
  }, [lookups, section.orderBy]);

  function referenceFor(column: string): AdminReference | undefined {
    return section.references?.[column];
  }

  function labelFor(column: string, value: Cell): string {
    const lookup = lookups[column];
    if (lookup) return lookup[String(value ?? "")] ?? "";
    return String(value ?? "");
  }

  const editableColumns = useMemo(
    () => columns.filter((c) => !(section.hidden ?? []).includes(c)),
    [columns, section.hidden],
  );

  function update(index: number, column: string, value: Cell) {
    setRows((prev) => {
      if (!prev) return prev;
      const next = prev.slice();
      next[index] = { ...next[index], [column]: value };
      return next;
    });
  }

  function move(index: number, direction: -1 | 1) {
    setRows((prev) => {
      if (!prev) return prev;
      const target = index + direction;
      if (target < 0 || target >= prev.length) return prev;
      const next = prev.slice();
      const a = { ...(next[index] as Row) };
      const b = { ...(next[target] as Row) };
      if ("sort_order" in a && "sort_order" in b) {
        const tmp = a['sort_order'] as Cell;
        a['sort_order'] = b['sort_order'] as Cell;
        b['sort_order'] = tmp;
      }
      next[index] = b;
      next[target] = a;
      return next;
    });
  }

  function addRow() {
    setRows((prev) => {
      if (!prev) return prev;
      const template = prev[0] ?? {};
      const blank: Row = {};
      for (const column of columns) {
        const sample = template[column];
        blank[column] =
          column === "sort_order"
            ? prev.length
            : typeof sample === "boolean"
              ? true
              : typeof sample === "number"
                ? 0
                : "";
      }
      return [...prev, blank];
    });
  }

  async function removeRow(index: number) {
    const row = rows?.[index];
    if (!row) return;
    if (row.id) {
      try {
        await adminDeleteRow({ data: { table: section.table, id: row.id } });
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Could not delete this item.");
        return;
      }
    }
    setRows((prev) => prev?.filter((_, i) => i !== index) ?? prev);
    await queryClient.invalidateQueries({ queryKey: ["site-content"] });
    toast.success("Item deleted");
  }

  async function save() {
    if (!rows) return;
    setSaving(true);
    try {
      await adminSaveRows({ data: { table: section.table, rows } });
      await queryClient.invalidateQueries({ queryKey: ["site-content"] });
      const res = await adminListRows({ data: { table: section.table } });
      setRows((res.rows as Row[]).slice().sort((a, b) => compare(a, b, section.orderBy, lookups)));
      toast.success("Changes saved");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not save your changes.");
    } finally {
      setSaving(false);
    }
  }

  if (!rows) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-24 w-full" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          {rows.length} {rows.length === 1 ? "item" : "items"}
        </p>
        <div className="flex gap-2">
          {!section.fixedRows && (
            <Button variant="outline" onClick={addRow}>
              Add item
            </Button>
          )}
          <Button onClick={() => void save()} disabled={saving}>
            {saving ? "Saving…" : "Save changes"}
          </Button>
        </div>
      </div>

      {rows.map((row, index) => (
        <Card key={row.id ?? `new-${index}`}>
          <CardHeader className="flex flex-row items-center justify-between gap-3 space-y-0">
            <CardTitle className="text-sm font-semibold">
              {section.labelColumns
                .map((c) => labelFor(c, row[c] ?? null))
                .filter(Boolean)
                .join(" · ")
                .slice(0, 110) || `Item ${index + 1}`}
            </CardTitle>
            <div className="flex gap-1">
              {"sort_order" in row && (
                <>
                  <Button size="sm" variant="ghost" onClick={() => move(index, -1)} aria-label="Move up">
                    ↑
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => move(index, 1)} aria-label="Move down">
                    ↓
                  </Button>
                </>
              )}
              {!section.fixedRows && (
                <Button size="sm" variant="ghost" onClick={() => setPendingDelete(index)}>
                  Delete
                </Button>
              )}
            </div>
          </CardHeader>
          <CardContent className="grid gap-4 md:grid-cols-2">
            {editableColumns.map((column) => {
              const value = row[column];
              const id = `${index}-${column}`;
              const reference = referenceFor(column);
              const label = reference
                ? humanizeColumn(column.replace(/_id$/, ""), [])
                : humanizeColumn(column, columns);
              if (reference) {
                const options = Object.entries(lookups[column] ?? {});
                return (
                  <div key={column} className="space-y-2">
                    <Label htmlFor={id}>{label}</Label>
                    <Select
                      value={String(value ?? "")}
                      onValueChange={(v) => update(index, column, v)}
                      disabled={options.length === 0}
                    >
                      <SelectTrigger id={id}>
                        <SelectValue placeholder="Choose…" />
                      </SelectTrigger>
                      <SelectContent>
                        {options.map(([optionValue, optionLabel]) => (
                          <SelectItem key={optionValue} value={optionValue}>
                            {optionLabel}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                );
              }
              if (isMediaColumn(column)) {
                return (
                  <MediaField
                    key={column}
                    id={id}
                    label={label}
                    value={value === null || value === undefined ? "" : String(value)}
                    onChange={(v) => update(index, column, v)}
                  />
                );
              }
              const presets = choicesFor(section.table, column, row);
              if (presets) {
                return (
                  <ChoiceField
                    key={column}
                    id={id}
                    label={label}
                    value={value === null || value === undefined ? "" : String(value)}
                    options={presets}
                    onChange={(v) => update(index, column, v)}
                  />
                );
              }
              if (typeof value === "boolean") {
                return (
                  <div key={column} className="flex items-center gap-3 pt-2">
                    <Switch id={id} checked={value} onCheckedChange={(v) => update(index, column, v)} />
                    <Label htmlFor={id}>{label}</Label>
                  </div>
                );
              }
              if (typeof value === "number") {
                return (
                  <div key={column} className="space-y-2">
                    <Label htmlFor={id}>{label}</Label>
                    <Input
                      id={id}
                      type="number"
                      value={value}
                      onChange={(e) => update(index, column, Number(e.target.value))}
                    />
                  </div>
                );
              }
              const text = value === null ? "" : String(value);
              const isLong = (section.longText ?? []).includes(column) || text.length > 90;
              return (
                <div key={column} className={`space-y-2 ${isLong ? "md:col-span-2" : ""}`}>
                  <Label htmlFor={id}>{label}</Label>
                  {isLong ? (
                    <Textarea id={id} rows={3} value={text} onChange={(e) => update(index, column, e.target.value)} />
                  ) : (
                    <Input id={id} value={text} onChange={(e) => update(index, column, e.target.value)} />
                  )}
                </div>
              );
            })}
          </CardContent>
        </Card>
      ))}

      <div className="flex justify-end">
        <Button onClick={() => void save()} disabled={saving}>
          {saving ? "Saving…" : "Save changes"}
        </Button>
      </div>

      <AlertDialog open={pendingDelete !== null} onOpenChange={(open) => !open && setPendingDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this item?</AlertDialogTitle>
            <AlertDialogDescription>
              It will be removed from the website straight away. This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                const index = pendingDelete;
                setPendingDelete(null);
                if (index !== null) void removeRow(index);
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
