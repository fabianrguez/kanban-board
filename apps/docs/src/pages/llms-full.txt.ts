import type { APIRoute } from "astro";
import { getPages, defaultLang, pageMarkdown } from "../utils/markdown";

export const GET: APIRoute = async () => {
  const pages = await getPages(defaultLang);
  return new Response(pages.map(pageMarkdown).join("\n---\n\n"), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
};
