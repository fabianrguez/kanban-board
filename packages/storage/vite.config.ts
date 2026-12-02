import { defineConfig } from "vitest/config";
import { fileURLToPath } from "node:url";

export default defineConfig({
  resolve: { alias: { "@fabianrguez/kanban-core": fileURLToPath(new URL("../core/src/index.ts", import.meta.url)) } },
  build: {
    lib: { entry: { index: "src/index.ts", react: "src/react.ts" }, formats: ["es"] },
    rollupOptions: { external: [/^react($|\/)/, /^@fabianrguez\/kanban-/] },
  },
  test: { environment: "jsdom", globals: true },
});
