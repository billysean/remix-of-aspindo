import { createClient } from "@supabase/supabase-js";
import type { Database } from "./database.types";
import config from "@/config/database.json";

function createDatabaseClient() {
  if (config.publishableKey.startsWith("sb_secret_")) {
    throw new Error("Only a public database key is allowed in this website.");
  }
  return createClient<Database>(config.url, config.publishableKey, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
    global: {
      fetch: (input, init) => {
        const headers = new Headers(input instanceof Request ? input.headers : undefined);
        new Headers(init?.headers).forEach((value, key) => headers.set(key, value));
        if (config.publishableKey.startsWith("sb_publishable_") && headers.get("Authorization") === `Bearer ${config.publishableKey}`) {
          headers.delete("Authorization");
        }
        headers.set("apikey", config.publishableKey);
        return fetch(input, { ...init, headers });
      },
    },
  });
}

let client: ReturnType<typeof createDatabaseClient> | undefined;
// Lazy initialization keeps browser session storage out of build-time rendering.
export const supabase = new Proxy({} as ReturnType<typeof createDatabaseClient>, {
  get(_target, property) {
    client ??= createDatabaseClient();
    return Reflect.get(client, property, client);
  },
});

const mediaPaths = new Map<string, string>();
const mediaUrls = new Map<string, { url: string; expires: number }>();
export async function rememberMediaPaths(rows: Array<{ key: string; storage_path?: string | null }>) {
  mediaPaths.clear();
  const paths: string[] = [];
  for (const row of rows) {
    if (!row.storage_path) continue;
    mediaPaths.set(row.key, row.storage_path);
    const cached = mediaUrls.get(row.storage_path);
    if (!cached || cached.expires < Date.now()) paths.push(row.storage_path);
  }
  if (!paths.length) return;
  const { data, error } = await supabase.storage.from("site-media").createSignedUrls(paths, 3600);
  if (error) throw new Error("Could not load website images from storage.");
  for (const item of data ?? []) {
    if (item.path && item.signedUrl) mediaUrls.set(item.path, { url: item.signedUrl, expires: Date.now() + 50 * 60 * 1000 });
  }
}
export function mediaUrl(key: string | null | undefined, version?: number) {
  const path = key ? mediaPaths.get(key) : undefined;
  if (!path) return "";
  const url = mediaUrls.get(path)?.url ?? "";
  return version && url ? `${url}&v=${version}` : url;
}
