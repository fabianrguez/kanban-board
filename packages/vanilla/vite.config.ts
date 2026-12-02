import { defineConfig } from "vitest/config";
import { fileURLToPath } from "node:url";

export default defineConfig({
  resolve: { alias: { "@fabianrguez/kanban-core": fileURLToPath(new URL("../core/src/index.ts", import.meta.url)) } },
  build: {
    lib: { entry: "src/index.ts", formats: ["es"], fileName: "index" },
    rollupOptions: { external: [/^@dnd-kit\//, /^@fabianrguez\/kanban-/, "tailwind-merge"] },
  },
  test: { environment: "jsdom", globals: true },
});
