import type { APIRoute } from "astro";
import { getPages, locales, defaultLang, pageMarkdown } from "../utils/markdown";

export const GET: APIRoute = async ({ site }) => {
  const base = (site?.origin ?? "").replace(/\/$/, "");
  const names: Record<string, string> = { en: "English", es: "Español" };
  let out = `# Kanban\n\n> Customizable Kanban board with drag and drop, styled with Tailwind CSS v4. Framework-agnostic core (@fabianrguez/kanban-core) with adapters: React (@fabianrguez/kanban-react) and vanilla JS (@fabianrguez/kanban-vanilla).\n\n`;
  out += `Full documentation in one file: ${base}/llms-full.txt (English) and ${base}/es/llms-full.txt (Español). Every page is also available as Markdown by replacing the trailing slash with \`.md\`.\n`;
  for (const lang of [defaultLang, ...locales.filter((l) => l !== defaultLang)]) {
    out += `\n## ${names[lang] ?? lang}\n\n`;
    for (const p of await getPages(lang)) {
      out += `- [${p.title}](${base}${p.mdPath})${p.description ? `: ${p.description}` : ""}\n`;
    }
  }
  return new Response(out, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
};
