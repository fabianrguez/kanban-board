import type { APIRoute, GetStaticPaths } from "astro";
import { getPages, locales, pageMarkdown } from "../../utils/markdown";

export const getStaticPaths: GetStaticPaths = () => locales.map((lang) => ({ params: { lang } }));

export const GET: APIRoute = async ({ params }) => {
  const pages = await getPages(params.lang!);
  return new Response(pages.map(pageMarkdown).join("\n---\n\n"), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
};
