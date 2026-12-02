import type { APIRoute, GetStaticPaths } from "astro";
import { getPages, locales, pageMarkdown } from "../../utils/markdown";

export const getStaticPaths: GetStaticPaths = async () => {
  const all = await Promise.all(locales.map((l) => getPages(l)));
  return all.flat().map((p) => ({ params: { lang: p.lang, slug: p.slug }, props: { page: p } }));
};

export const GET: APIRoute = ({ props }) =>
  new Response(pageMarkdown(props.page), { headers: { "Content-Type": "text/markdown; charset=utf-8" } });
