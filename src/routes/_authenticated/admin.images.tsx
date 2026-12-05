import { metaTags } from "@/lib/product-meta";
import { mediaUrl } from "@/lib/database";
import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";
import { adminListMedia, adminUploadMedia } from "@/lib/admin.functions";
import { fileToBase64, keyFromFileName, refreshMediaItems } from "@/components/admin/row-fields";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";

export const Route = createFileRoute("/_authenticated/admin/images")({
  head: () => ({ meta: [...metaTags({ title: "Images — Aspindo Content Manager", description: "Manage images for the Aspindo Mutual Group website." }), { name: "robots", content: "noindex" }] }),
  component: ImagesPage,
});

type MediaRow = {
  key: string;
  storage_path: string | null;
  alt_en: string | null;
  alt_id: string | null;
};

const LOGO_KEY = "logo-aspindo";

function ImagesPage() {
  const queryClient = useQueryClient();
  const [rows, setRows] = useState<MediaRow[] | null>(null);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let active = true;
    void adminListMedia()
      .then((res) => {
        if (active) setRows(res.rows as unknown as MediaRow[]);
      })
      .catch((err: unknown) => toast.error(err instanceof Error ? err.message : "Could not load the images."));
    return () => {
      active = false;
    };
  }, []);

  async function refresh() {
    const res = await adminListMedia();
    setRows(res.rows as unknown as MediaRow[]);
    setVersion(Date.now());
    await refreshMediaItems();
    await queryClient.invalidateQueries({ queryKey: ["site-content"] });
  }

  if (!rows) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-32 w-full" />
      </div>
    );
  }

  const logoRow = rows.find((r) => r.key === LOGO_KEY) ?? {
    key: LOGO_KEY,
    storage_path: null,
    alt_en: "Aspindo Mutual Group logo",
    alt_id: "Logo Aspindo Mutual Group",
  };
  const others = rows.filter((r) => r.key !== LOGO_KEY);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Images</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Upload new images or replace any photo, thumbnail, logo or lab report. Changes appear on the website immediately.
        </p>
      </div>

      <MediaCard
        row={logoRow}
        version={version}
        onUploaded={() => void refresh()}
        title="Website logo"
        hint="Shown in the top menu and the footer on every page. A transparent PNG works best."
        highlight
      />

      <NewImageCard existing={rows.map((r) => r.key)} onUploaded={() => void refresh()} />

      <div className="grid gap-4 md:grid-cols-2">
        {others.map((row) => (
          <MediaCard key={row.key} row={row} version={version} onUploaded={() => void refresh()} />
        ))}
      </div>
    </div>
  );
}

function NewImageCard({ existing, onUploaded }: { existing: string[]; onUploaded: () => void }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [name, setName] = useState("");
  const [altEn, setAltEn] = useState("");
  const [altId, setAltId] = useState("");
  const [busy, setBusy] = useState(false);

  const key = keyFromFileName(name);
  const taken = existing.includes(key);

  async function submit() {
    if (!file) return;
    setBusy(true);
    try {
      await adminUploadMedia({
        data: {
          key,
          fileName: file.name,
          contentType: file.type || "image/jpeg",
          base64: await fileToBase64(file),
          altEn,
          altId,
        },
      });
      toast.success(`Image "${key}" added — you can now pick it in any editor`);
      setFile(null);
      setName("");
      setAltEn("");
      setAltId("");
      if (inputRef.current) inputRef.current.value = "";
      onUploaded();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not upload the image.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Add a new image</CardTitle>
        <CardDescription>Upload a photo once, then choose it from the image dropdowns in any editor.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          onChange={(e) => {
            const f = e.target.files?.[0] ?? null;
            setFile(f);
            if (f && !name) setName(keyFromFileName(f.name));
          }}
          className="block w-full text-sm file:mr-3 file:rounded-md file:border-0 file:bg-secondary file:px-3 file:py-2 file:text-sm"
        />
        <div className="space-y-1">
          <Label htmlFor="new-image-name">Image name</Label>
          <Input id="new-image-name" value={name} placeholder="e.g. factory-photo" onChange={(e) => setName(e.target.value)} />
          {name && (
            <p className="text-xs text-muted-foreground">
              Saved as <span className="font-mono">{key}</span>
              {taken ? " — this name exists already and its image will be replaced." : ""}
            </p>
          )}
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1">
            <Label htmlFor="new-alt-en">Description (English)</Label>
            <Input id="new-alt-en" value={altEn} onChange={(e) => setAltEn(e.target.value)} />
          </div>
          <div className="space-y-1">
            <Label htmlFor="new-alt-id">Description (Indonesian)</Label>
            <Input id="new-alt-id" value={altId} onChange={(e) => setAltId(e.target.value)} />
          </div>
        </div>
        <Button disabled={!file || !name || busy} onClick={() => void submit()}>
          {busy ? "Uploading…" : "Upload image"}
        </Button>
      </CardContent>
    </Card>
  );
}

function MediaCard({
  row,
  version,
  onUploaded,
  title,
  hint,
  highlight,
}: {
  row: MediaRow;
  version: number;
  onUploaded: () => void;
  title?: string;
  hint?: string;
  highlight?: boolean;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [altEn, setAltEn] = useState(row.alt_en ?? "");
  const [altId, setAltId] = useState(row.alt_id ?? "");

  async function upload(file: File) {
    setBusy(true);
    try {
      const base64 = await fileToBase64(file);
      await adminUploadMedia({
        data: {
          key: row.key,
          fileName: file.name,
          contentType: file.type || "image/jpeg",
          base64,
          altEn,
          altId,
        },
      });
      toast.success("Image updated");
      onUploaded();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not upload the image.");
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <Card className={highlight ? "border-primary" : undefined}>
      <CardHeader>
        <CardTitle className={highlight ? "text-base" : "text-sm font-semibold"}>{title ?? row.key}</CardTitle>
        {hint && <CardDescription>{hint}</CardDescription>}
      </CardHeader>
      <CardContent className="space-y-3">
        {row.storage_path ? (
          <img
            src={mediaUrl(row.key, version)}
            alt={row.alt_en ?? row.key}
            className="h-40 w-full rounded-md border bg-muted object-contain"
          />
        ) : (
          <div className="flex h-40 items-center justify-center rounded-md border border-dashed text-sm text-muted-foreground">
            No image yet
          </div>
        )}
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1">
            <Label htmlFor={`alt-en-${row.key}`}>Description (English)</Label>
            <Input id={`alt-en-${row.key}`} value={altEn} onChange={(e) => setAltEn(e.target.value)} />
          </div>
          <div className="space-y-1">
            <Label htmlFor={`alt-id-${row.key}`}>Description (Indonesian)</Label>
            <Input id={`alt-id-${row.key}`} value={altId} onChange={(e) => setAltId(e.target.value)} />
          </div>
        </div>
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
        <Button variant="outline" disabled={busy} onClick={() => inputRef.current?.click()}>
          {busy ? "Uploading…" : row.storage_path ? "Replace image" : "Upload image"}
        </Button>
      </CardContent>
    </Card>
  );
}
