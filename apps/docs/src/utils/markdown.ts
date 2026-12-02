import { getCollection } from "astro:content";

export const locales = ["en", "es"] as const;
export const defaultLang = "en";

// Orden de lectura (el de la barra lateral).
const order = [
  "index", "installation", "architecture",
  "react/quick-start", "react/controlled", "react/controls", "react/events", "react/render-props",
  "react/styling", "react/examples", "react/reference",
  "vanilla/quick-start", "vanilla/controls", "vanilla/render", "vanilla/styling", "vanilla/state", "vanilla/reference",
  "guides/storage", "guides/i18n",
];

export interface DocPage {
  lang: string;
  slug: string; // sin idioma: "react/quick-start"
  title: string;
  description: string;
  markdown: string;
  path: string; // URL de la página HTML
  mdPath: string; // URL de la versión Markdown
}

/** Quita imports y JSX propio de Starlight/Astro y deja Markdown plano. */
export function cleanMdx(body: string): string {
  return body
    .replace(/^import .*$/gm, "")
    // ejemplos en vivo (componentes capitalizados autocerrados)
    .replace(/^\s*<[A-Z][\w.]*\b[^>]*\/>\s*$/gm, "")
    .replace(/<TabItem label="([^"]+)"[^>]*>/g, "\n#### $1\n")
    .replace(/<\/?(Tabs|TabItem|CardGrid)[^>]*>/g, "")
    .replace(/<LinkCard title="([^"]+)" description="([^"]*)" href="([^"]+)"[^>]*\/>/g, "- [$1]($3): $2")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export async function getPages(lang: string): Promise<DocPage[]> {
  const entries = await getCollection("docs", (e) => e.id.split("/")[0] === lang);
  const pages = entries.map((e) => {
    const slug = e.id.split("/").slice(1).join("/") || "index";
    const url = slug === "index" ? `/${lang}/` : `/${lang}/${slug}/`;
    return {
      lang,
      slug,
      title: e.data.title,
      description: e.data.description ?? "",
      markdown: cleanMdx(e.body ?? ""),
      path: url,
      mdPath: `/${lang}/${slug}.md`,
    };
  });
  const rank = (s: string) => (order.includes(s) ? order.indexOf(s) : order.length);
  return pages.sort((a, b) => rank(a.slug) - rank(b.slug));
}

export const pageMarkdown = (p: DocPage) =>
  `# ${p.title}\n\n${p.description ? `> ${p.description}\n\n` : ""}${p.markdown}\n`;
