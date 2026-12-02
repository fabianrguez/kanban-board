import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { fileURLToPath } from "node:url";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: { alias: { "@fabianrguez/kanban-core": fileURLToPath(new URL("../../packages/core/src/index.ts", import.meta.url)), "@fabianrguez/kanban-storage": fileURLToPath(new URL("../../packages/storage/src/index.ts", import.meta.url)), "@fabianrguez/kanban-react": fileURLToPath(new URL("../../packages/kanban/src/index.ts", import.meta.url)) } },
});
