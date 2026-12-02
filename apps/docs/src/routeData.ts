import { defineRouteMiddleware } from "@astrojs/starlight/route-data";
import { frameworks } from "./frameworks";

type Entry = { type: "link" | "group"; label: string; isCurrent?: boolean; href?: string; entries?: Entry[] };

const flatten = (entries: Entry[]): Entry[] =>
  entries.flatMap((e) => (e.type === "group" ? flatten(e.entries ?? []) : [e]));

// Anterior/siguiente solo recorre las páginas comunes y las del adaptador actual.
export const onRequest = defineRouteMiddleware((context) => {
  const route = context.locals.starlightRoute;
  const section = context.url.pathname.split("/")[2];
  const current = frameworks.find((f) => f.id === section)?.name;
  const names = frameworks.map((f) => f.name);
  const visible = (route.sidebar as Entry[]).filter(
    (e) => e.type !== "group" || !names.includes(e.label) || e.label === current,
  );
  const links = flatten(visible);
  const i = links.findIndex((l) => l.isCurrent);
  if (i >= 0 && route.pagination) {
    const pick = (l?: Entry) => (l ? { label: l.label, href: l.href!, isCurrent: false } : undefined);
    route.pagination.prev = pick(links[i - 1]) as typeof route.pagination.prev;
    route.pagination.next = pick(links[i + 1]) as typeof route.pagination.next;
  }
});
