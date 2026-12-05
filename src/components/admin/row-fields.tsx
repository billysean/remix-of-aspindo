import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { humanizeColumn, SYSTEM_COLUMNS } from "@/lib/admin-tables";
import { adminListMedia, adminUploadMedia } from "@/lib/admin.functions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export type Cell = string | number | boolean | null;
export type Row = Record<string, Cell> & { id?: string };

export interface Option {
  value: string;
  label: string;
}

/** Sentinel for "nothing chosen" — Radix Select cannot hold an empty value. */
const NONE = "__none__";

/** Preset option lists for columns that only accept a few system words. */
export const COLUMN_CHOICES: Record<string, Option[]> = {
  "nav_items.placement": [
    { value: "header", label: "Top menu" },
    { value: "products", label: "Products dropdown" },
    { value: "footer", label: "Footer links" },
  ],
  "product_paragraphs.kind": [
    { value: "section", label: "Main body text" },
    { value: "coming_soon", label: "Coming soon notice" },
  ],
  "granular_asphalt_lines.kind": [
    { value: "overview", label: "Overview list" },
    { value: "application", label: "Applications list" },
  ],
  "content_items.page": [
    { value: "home", label: "Home page" },
    { value: "about", label: "About page" },
    { value: "contact", label: "Contact page" },
  ],
  "page_content.page": [
    { value: "home", label: "Home page" },
    { value: "about", label: "About page" },
    { value: "contact", label: "Contact page" },
    { value: "blog", label: "Awards page" },
    { value: "footer", label: "Footer" },
  ],
};

const YES_NO: Option[] = [
  { value: "yes", label: "Yes — show it" },
  { value: "no", label: "No — hide it" },
];

export function isMediaColumn(column: string): boolean {
  return column === "media_key" || column.endsWith("_media_key");
}

/** Preset options for a column, if it has any. */
export function choicesFor(table: string | undefined, column: string, row: Row): Option[] | undefined {
  if (!table) return undefined;
  const direct = COLUMN_CHOICES[`${table}.${column}`];
  if (direct) return direct;
  if (
    table === "page_content" &&
    /_enabled$/.test(String(row['key'] ?? "")) &&
    (column === "value_en" || column === "value_id")
  ) {
    return YES_NO;
  }
  return undefined;
}

export interface MediaItem {
  key: string;
  storage_path?: string | null;
  alt_en?: string | null;
}

let mediaPromise: Promise<MediaItem[]> | null = null;
const mediaListeners = new Set<(rows: MediaItem[]) => void>();

/** Reload the shared image list everywhere (after an upload). */
export async function refreshMediaItems() {
  mediaPromise = adminListMedia().then((res) => (res.rows as unknown as MediaItem[]) ?? []);
  const rows = await mediaPromise;
  mediaListeners.forEach((fn) => fn(rows));
}

/** Shared, cached list of uploaded images. */
export function useMediaItems(): MediaItem[] {
  const [items, setItems] = useState<MediaItem[]>([]);
  useEffect(() => {
    let active = true;
    const listener = (rows: MediaItem[]) => active && setItems(rows);
    mediaListeners.add(listener);
    mediaPromise ??= adminListMedia().then((res) => (res.rows as unknown as MediaItem[]) ?? []);
    void mediaPromise
      .then((rows) => {
        if (active) setItems(rows);
      })
      .catch(() => {
        mediaPromise = null;
      });
    return () => {
      active = false;
      mediaListeners.delete(listener);
    };
  }, []);
  return items;
}

export function mediaPreviewUrl(key: string, version?: number): string {
  return `/api/public/media/${encodeURIComponent(key)}${version ? `?v=${version}` : ""}`;
}

export function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result);
      resolve(result.slice(result.indexOf(",") + 1));
    };
    reader.onerror = () => reject(new Error("Could not read the file."));
    reader.readAsDataURL(file);
  });
}

/** Turn a file name into a short image name, e.g. "Factory Photo.JPG" -> "factory-photo". */
export function keyFromFileName(name: string): string {
  return (
    name
      .replace(/\.[^.]+$/, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "image"
  );
}

/** Image chooser with a live thumbnail and a quick "upload new" button. */
export function MediaField({
  id,
  label,
  value,
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  const items = useMediaItems();
  const selected = items.find((m) => m.key === value);
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [version, setVersion] = useState(0);

  async function upload(file: File) {
    setBusy(true);
    try {
      let key = keyFromFileName(file.name);
      if (items.some((m) => m.key === key)) key = `${key}-${Date.now().toString(36)}`;
      await adminUploadMedia({
        data: {
          key,
          fileName: file.name,
          contentType: file.type || "image/jpeg",
          base64: await fileToBase64(file),
          altEn: "",
          altId: "",
        },
      });
      await refreshMediaItems();
      setVersion(Date.now());
      onChange(key);
      toast.success("Image uploaded — remember to save");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not upload the image.");
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      <div className="flex items-center gap-3">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded border bg-muted">
          {value && selected?.storage_path ? (
            <img src={mediaPreviewUrl(value, version)} alt="" className="h-full w-full object-contain" />
          ) : (
            <span className="text-[10px] text-muted-foreground">none</span>
          )}
        </div>
        <Select
          value={value || NONE}
          onValueChange={(v) => onChange(v === NONE ? "" : v)}
        >
          <SelectTrigger id={id} className="flex-1">
            <SelectValue placeholder="Choose an image…" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={NONE}>No image</SelectItem>
            {items.map((m) => (
              <SelectItem key={m.key} value={m.key}>
                {m.alt_en ? `${m.key} — ${m.alt_en}` : m.key}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) void upload(file);
          }}
        />
        <Button type="button" variant="outline" size="sm" disabled={busy} onClick={() => inputRef.current?.click()}>
          {busy ? "Uploading…" : "Upload new"}
        </Button>
      </div>
    </div>
  );
}

/** Dropdown of preset values. */
export function ChoiceField({
  id,
  label,
  value,
  options,
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  options: Option[];
  onChange: (value: string) => void;
}) {
  const known = options.some((o) => o.value === value);
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      <Select value={value || NONE} onValueChange={(v) => onChange(v === NONE ? "" : v)}>
        <SelectTrigger id={id}>
          <SelectValue placeholder="Choose…" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={NONE}>Not set</SelectItem>
          {options.map((o) => (
            <SelectItem key={o.value} value={o.value}>
              {o.label}
            </SelectItem>
          ))}
          {value && !known && <SelectItem value={value}>{value}</SelectItem>}
        </SelectContent>
      </Select>
    </div>
  );
}

interface RowFieldsProps {
  row: Row;
  /** Table the row belongs to; enables the preset dropdowns */
  table?: string;
  /** Field order; defaults to the row's own key order */
  columns?: string[];
  hidden?: string[];
  longText?: string[];
  /** Friendly overrides, e.g. { kind: "Section type" } */
  labels?: Record<string, string>;
  idPrefix: string;
  onChange: (column: string, value: Cell) => void;
}

/** Renders the editable fields of a single database row. */
export function RowFields({
  row,
  table,
  columns,
  hidden = [],
  longText = [],
  labels = {},
  idPrefix,
  onChange,
}: RowFieldsProps) {
  const allColumns = Object.keys(row);
  const visible = (columns ?? allColumns).filter(
    (c) => !SYSTEM_COLUMNS.includes(c) && !hidden.includes(c),
  );

  return (
    <div className="grid gap-4 md:grid-cols-2">
      {visible.map((column) => {
        const value = row[column];
        const id = `${idPrefix}-${column}`;
        const label = labels[column] ?? humanizeColumn(column, allColumns);

        if (isMediaColumn(column)) {
          return (
            <MediaField
              key={column}
              id={id}
              label={label}
              value={value === null || value === undefined ? "" : String(value)}
              onChange={(v) => onChange(column, v)}
            />
          );
        }

        const options = choicesFor(table, column, row);
        if (options) {
          return (
            <ChoiceField
              key={column}
              id={id}
              label={label}
              value={value === null || value === undefined ? "" : String(value)}
              options={options}
              onChange={(v) => onChange(column, v)}
            />
          );
        }

        if (typeof value === "boolean") {
          return (
            <div key={column} className="flex items-center gap-3 pt-2">
              <Switch id={id} checked={value} onCheckedChange={(v) => onChange(column, v)} />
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
                onChange={(e) => onChange(column, Number(e.target.value))}
              />
            </div>
          );
        }

        const text = value === null ? "" : String(value);
        const isLong = longText.includes(column) || text.length > 90;
        return (
          <div key={column} className={`space-y-2 ${isLong ? "md:col-span-2" : ""}`}>
            <Label htmlFor={id}>{label}</Label>
            {isLong ? (
              <Textarea id={id} rows={3} value={text} onChange={(e) => onChange(column, e.target.value)} />
            ) : (
              <Input id={id} value={text} onChange={(e) => onChange(column, e.target.value)} />
            )}
          </div>
        );
      })}
    </div>
  );
}

/** Builds a blank row using an existing row of the same table as the shape template. */
export function blankRow(template: Row | undefined, overrides: Row = {}): Row {
  const blank: Row = {};
  for (const [column, sample] of Object.entries(template ?? {})) {
    if (SYSTEM_COLUMNS.includes(column)) continue;
    blank[column] =
      typeof sample === "boolean" ? true : typeof sample === "number" ? 0 : "";
  }
  return { ...blank, ...overrides };
}

export function bySortOrder(a: Row, b: Row): number {
  return Number(a['sort_order'] ?? 0) - Number(b['sort_order'] ?? 0);
}

/** Swaps two rows' sort_order values and returns the reordered list. */
export function moveRow(rows: Row[], index: number, direction: -1 | 1): Row[] {
  const target = index + direction;
  if (target < 0 || target >= rows.length) return rows;
  const next = rows.slice();
  const a = { ...(next[index] as Row) };
  const b = { ...(next[target] as Row) };
  const tmp = a['sort_order'] ?? 0;
  a['sort_order'] = b['sort_order'] ?? 0;
  b['sort_order'] = tmp;
  next[index] = b;
  next[target] = a;
  return next;
}
