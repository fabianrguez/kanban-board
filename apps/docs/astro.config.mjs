import { defineConfig } from "astro/config";
import starlight from "@astrojs/starlight";
import react from "@astrojs/react";
import tailwindcss from "@tailwindcss/vite";
import { fileURLToPath } from "node:url";
import { readFileSync } from "node:fs";
import { ExpressiveCodeTheme } from "astro-expressive-code";

const fleetDark = ExpressiveCodeTheme.fromJSONString(
  readFileSync(new URL("./src/styles/fleet-dark.json", import.meta.url), "utf-8"),
);

export default defineConfig({
  // Define SITE_URL en producción para que llms.txt use URLs absolutas
  site: process.env.SITE_URL,
  integrations: [
    react(),
    starlight({
      title: "Kanban",
      logo: { src: "./src/assets/logo.svg" },
      favicon: "/favicon.svg",
      defaultLocale: "en",
      // Idioma por defecto: en (src/pages/index.astro elige según el navegador).
      // Para añadir un idioma: nueva entrada aquí + carpeta src/content/docs/<código>/
      locales: {
        es: { label: "Español", lang: "es" },
        en: { label: "English", lang: "en" },
      },
      routeMiddleware: "./src/routeData.ts",
      components: { Sidebar: "./src/components/Sidebar.astro",
        PageTitle: "./src/components/PageTitle.astro",
        ThemeSelect: "./src/components/Empty.astro",
        LanguageSelect: "./src/components/Empty.astro" },
      customCss: ["./src/styles/global.css"],
      expressiveCode: { themes: [fleetDark, "light-plus"] },
      sidebar: [
        {
          label: "Getting started",
          translations: { es: "Empezar" },
          items: ["index", "installation", "architecture"],
        },
        {
          label: "React",
          items: [
            "react/quick-start",
            "react/controlled",
            "react/controls",
            "react/events",
            "react/render-props",
            "react/styling",
            "react/examples",
            "react/reference",
          ],
        },
        {
          label: "Vanilla JS",
          items: ["vanilla/quick-start", "vanilla/controls", "vanilla/render", "vanilla/styling", "vanilla/state", "vanilla/reference"],
        },
        { label: "Guides", translations: { es: "Guías" }, items: ["guides/storage", "guides/i18n"] },
      ],
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
    resolve: {
      alias: {
        "@fabianrguez/kanban-core": fileURLToPath(new URL("../../packages/core/src/index.ts", import.meta.url)),
        "@fabianrguez/kanban-vanilla": fileURLToPath(new URL("../../packages/vanilla/src/index.ts", import.meta.url)),
        "@fabianrguez/kanban-storage": fileURLToPath(new URL("../../packages/storage/src/index.ts", import.meta.url)),
        "@fabianrguez/kanban-react": fileURLToPath(new URL("../../packages/kanban/src/index.ts", import.meta.url)) },
    },
  },
});
