import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/public/media/$key")({
  server: {
    handlers: {
      GET: async ({ params }) => {
        const key = params.key;
        if (!/^[a-z0-9-]+$/.test(key)) return new Response("Not found", { status: 404 });

        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const { data: row } = await supabaseAdmin
          .from("media")
          .select("storage_path")
          .eq("key", key)
          .maybeSingle();

        if (!row?.storage_path) return new Response("Not found", { status: 404 });

        const { data: file, error } = await supabaseAdmin.storage
          .from("site-media")
          .download(row.storage_path);

        if (error || !file) return new Response("Not found", { status: 404 });

        return new Response(await file.arrayBuffer(), {
          headers: {
            "content-type": file.type || "application/octet-stream",
            "cache-control": "public, max-age=60, stale-while-revalidate=600",
          },
        });
      },
    },
  },
});
