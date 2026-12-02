import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";

export default defineConfig({
  plugins: [react()],
  resolve: { alias: { "@fabianrguez/kanban-core": fileURLToPath(new URL("../core/src/index.ts", import.meta.url)) } },
  build: {
    lib: { entry: "src/index.ts", formats: ["es"], fileName: "index" },
    rollupOptions: { external: [/^react($|\/)/, /^react-dom($|\/)/, /^@dnd-kit\//, /^@fabianrguez\/kanban-/, "tailwind-merge"] },
  },
  test: { environment: "jsdom", globals: true, setupFiles: ["./src/test-setup.ts"] },
});
