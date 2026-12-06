// vite.config.ts
import { defineConfig } from "@lovable.dev/vite-tanstack-config";

export default defineConfig({
  tanstackStart: {
    spa: { enabled: true, prerender: { outputPath: "/index.html" } },
    prerender: { autoStaticPathsDiscovery: false },
    server: { entry: "server" },
  },
});
