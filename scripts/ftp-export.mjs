import { cp, mkdir, readFile, writeFile, access, rm } from "node:fs/promises";
import { resolve, join } from "node:path";
import { pathToFileURL } from "node:url";

export function routeFolder(path) {
  const clean = path.replace(/^\/+|\/+$/g, "");
  if (clean.split("/").some((part) => part === "." || part === "..") || /[\\\x00-\x1f]/.test(clean)) {
    throw new Error("Unsafe route path");
  }
  return clean;
}

export function redirectDocument(path) {
  const target = JSON.stringify(`/#/${routeFolder(path)}`).replaceAll("<", "\\u003c");
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Aspindo Mutual Group</title><script>location.replace(${target}+location.search);</script></head><body><a href=${target}>Aspindo Mutual Group</a></body></html>`;
}

export async function exportFtp(source = "dist/client", destination = "ftp-dist") {
  const root = resolve(source);
  const output = resolve(destination);
  if (output === root || output.startsWith(`${root}/`) || root.startsWith(`${output}/`)) throw new Error("Export directory must be separate from the build directory.");
  const shellCandidates = ["index.html", "_shell/index.html", "_shell.html"];
  let shell;
  for (const candidate of shellCandidates) {
    try { await access(join(root, candidate)); shell = await readFile(join(root, candidate), "utf8"); break; } catch {}
  }
  if (!shell || !shell.includes('<script')) throw new Error("No generated SPA shell found. Run bun run build first.");
  await rm(output, { recursive: true, force: true });
  await mkdir(output, { recursive: true });
  await cp(root, output, { recursive: true });
  await writeFile(join(output, "index.html"), shell);

  const config = JSON.parse(await readFile(new URL("../src/config/database.json", import.meta.url), "utf8"));
  const paths = new Set(["/about", "/blog", "/contact", "/id", "/id/about", "/id/blog", "/id/contact", "/auth", "/set-password", "/admin", "/admin/products", "/admin/images", "/admin/users"]);
  for (const table of ["products", "granular_asphalt_products"]) {
    const select = table === "products" ? "id,slug" : "slug,product_id";
    const res = await fetch(`${config.url}/rest/v1/${table}?select=${select}&is_published=eq.true&order=sort_order&limit=1000`, { headers: { apikey: config.publishableKey } });
    if (!res.ok) throw new Error(`Could not list ${table} for FTP export (${res.status}).`);
    const rows = await res.json();
    if (table === "products") {
      for (const row of rows) {
        productSlugs.set(row.id, row.slug);
        for (const prefix of ["", "/id"]) paths.add(`${prefix}/products/${row.slug}`);
      }
    } else {
      for (const row of rows) {
        const parent = productSlugs.get(row.product_id);
        if (parent) for (const prefix of ["", "/id"]) paths.add(`${prefix}/products/${parent}/${row.slug}`);
      }
    }
  }
  for (const path of paths) {
    const directory = join(output, routeFolder(path));
    await mkdir(directory, { recursive: true });
    await writeFile(join(directory, "index.html"), redirectDocument(path));
  }
  await writeFile(join(output, "404.html"), redirectDocument("/"));
  await writeFile(join(output, "DEPLOY.txt"), "Upload the CONTENTS of this directory to the website document root using FTP. Back up the old site first. Include assets and index.html. Existing page folders redirect to hash links. New products and variants use /#/products/slug and need no FTP reupload. No server or domain changes are needed. Use HTTPS. Existing database RLS policies must allow admin content writes and site-media uploads. Account management stays with the database owner. Contact forms retain the existing EmailJS service.\n");
  console.log(`FTP-ready files written to ${destination}; ${paths.size} existing page redirects included.`);
}
const productSlugs = new Map();
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  await exportFtp(process.argv[2] || "dist/client", process.argv[3] || "ftp-dist");
}
