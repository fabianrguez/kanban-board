import { KanbanBoard, type Board } from "@fabianrguez/kanban-react";
import type { Lang } from "./Examples";

const t = {
  es: { backlog: "Backlog", doing: "En curso", review: "Revisión", done: "Hecho", c: ["Diseñar la página de login", "Migrar a Tailwind v4", "Revisar accesibilidad", "Publicar versión 1.0", "Escribir la documentación", "Configurar CI"], desc: "Resumen breve de la tarea", add: "Añadir tarjeta" },
  en: { backlog: "Backlog", doing: "In progress", review: "Review", done: "Done", c: ["Design the login page", "Migrate to Tailwind v4", "Review accessibility", "Ship version 1.0", "Write the documentation", "Set up CI"], desc: "Short task summary", add: "Add card" },
};

const board = (lang: Lang): Board => {
  const x = t[lang];
  return {
    columns: [
      { id: "backlog", title: x.backlog, cards: [
        { id: "1", title: x.c[0], description: x.desc, data: { tag: "Design", who: "AL" } },
        { id: "2", title: x.c[1], data: { tag: "Dev", who: "MR" } },
      ] },
      { id: "doing", title: x.doing, cards: [{ id: "3", title: x.c[2], description: x.desc, data: { tag: "QA", who: "SG" } }] },
      { id: "review", title: x.review, cards: [{ id: "4", title: x.c[3], data: { tag: "Dev", who: "AL" } }] },
      { id: "done", title: x.done, cards: [{ id: "5", title: x.c[4], data: { tag: "Docs", who: "MR" } }] },
    ],
  };
};

const Frame = ({ dark, className = "", children }: { dark?: boolean; className?: string; children: React.ReactNode }) => (
  <div className={`not-content my-4 overflow-x-auto rounded-xl border ${dark ? "border-slate-800 bg-slate-950" : "border-zinc-200 bg-white"} ${className}`}>
    {children}
  </div>
);

// 1. Estilo shadcn/ui: neutros zinc, bordes finos, radio pequeño. Claro y oscuro con `dark:`.
export const Shadcn = ({ lang }: { lang: Lang }) => (
  <Frame className="dark:!border-zinc-800 dark:!bg-zinc-950">
    <KanbanBoard
      defaultBoard={board(lang)}
      allowAddCard
      allowEdit
      allowRemove
      labels={lang === "es" ? { addCard: "+ Añadir tarjeta", add: "Añadir", cancel: "Cancelar", save: "Guardar", emptyColumn: "Sin tarjetas" } : undefined}
      classNames={{
        board: "gap-3",
        column: "w-72 rounded-lg border border-zinc-200 bg-zinc-50/60 p-2 dark:border-zinc-800 dark:bg-zinc-900/50",
        columnHeader: "px-2 pt-1",
        card: "rounded-lg border border-zinc-200 bg-white p-3 shadow-sm transition-shadow hover:shadow-md data-[dragging]:ring-2 data-[dragging]:ring-zinc-950/10 dark:border-zinc-800 dark:bg-zinc-950 dark:data-[dragging]:ring-zinc-50/20",
        cardTitle: "text-sm font-medium text-zinc-950 dark:text-zinc-50",
        cardDescription: "text-xs text-zinc-500 dark:text-zinc-400",
        button: "rounded-md border-0 bg-transparent px-1.5 py-1 text-xs font-medium text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-50",
        input: "h-9 rounded-md border border-zinc-200 bg-white px-3 text-sm text-zinc-950 shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50 dark:focus-visible:ring-zinc-300",
        addCard: "rounded-md border-0 bg-transparent px-2 py-1.5 text-sm font-medium text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-50",
      }}
      renderColumnHeader={({ column }) => (
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-medium tracking-tight text-zinc-950 dark:text-zinc-50">{column.title}</h3>
          <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-md border border-zinc-200 bg-white px-1.5 text-xs font-medium text-zinc-600 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400">
            {column.cards.length}
          </span>
        </div>
      )}
    />
  </Frame>
);

const tagColors: Record<string, string> = {
  Design: "bg-pink-500/15 text-pink-300 ring-pink-500/30",
  Dev: "bg-sky-500/15 text-sky-300 ring-sky-500/30",
  QA: "bg-amber-500/15 text-amber-300 ring-amber-500/30",
  Docs: "bg-emerald-500/15 text-emerald-300 ring-emerald-500/30",
};

// 2. Oscuro con etiquetas y avatares (render props en tarjeta y cabecera).
export const Dark = ({ lang }: { lang: Lang }) => (
  <Frame dark>
    <KanbanBoard
      defaultBoard={board(lang)}
      classNames={{
        column: "bg-slate-900 border border-slate-800 rounded-xl",
        card: "bg-slate-800/80 border border-slate-700 rounded-lg hover:border-slate-600",
        cardTitle: "text-slate-100",
        cardDescription: "text-slate-400",
      }}
      renderColumnHeader={({ column }) => (
        <div className="flex items-center gap-2 text-sm font-semibold text-slate-200">
          <span className="size-2 rounded-full bg-indigo-400" />
          {column.title}
          <span className="ml-auto text-xs font-normal text-slate-500">{column.cards.length}</span>
        </div>
      )}
      renderCard={({ card }) => (
        <div className="space-y-2">
          <p className="text-sm font-medium text-slate-100">{card.title}</p>
          <div className="flex items-center justify-between">
            <span className={`rounded-full px-2 py-0.5 text-[11px] font-medium ring-1 ${tagColors[String(card.data?.tag)] ?? ""}`}>
              {String(card.data?.tag)}
            </span>
            <span className="grid size-6 place-items-center rounded-full bg-indigo-500 text-[10px] font-semibold text-white">
              {String(card.data?.who)}
            </span>
          </div>
        </div>
      )}
    />
  </Frame>
);

const accents = ["border-t-violet-500", "border-t-sky-500", "border-t-amber-500", "border-t-emerald-500"];

// 3. Minimal tipo Notion: sin cajas en columnas, tarjetas planas.
export const Minimal = ({ lang }: { lang: Lang }) => (
  <Frame>
    <KanbanBoard
      defaultBoard={board(lang)}
      classNames={{
        board: "gap-6",
        column: "w-64 bg-transparent p-0",
        columnTitle: "text-xs font-semibold uppercase tracking-wider text-zinc-500",
        card: "rounded-md border-0 bg-transparent px-2 py-1.5 shadow-none hover:bg-zinc-100",
        cardTitle: "font-normal text-zinc-800",
      }}
    />
  </Frame>
);

// 4. Columnas con color de acento arriba y tarjetas con barra lateral.
export const Colorful = ({ lang }: { lang: Lang }) => (
  <Frame>
    <KanbanBoard
      defaultBoard={board(lang)}
      renderColumnHeader={({ column, classNames }) => {
        const i = Math.max(0, ["backlog", "doing", "review", "done"].indexOf(column.id));
        return (
          <div className={`-mx-3 -mt-3 mb-1 rounded-t-xl border-t-4 px-3 pt-2 ${accents[i]} ${classNames.columnHeader ?? ""}`}>
            <h3 className="text-sm font-bold text-slate-800">{column.title}</h3>
          </div>
        );
      }}
      classNames={{ column: "bg-white shadow-sm ring-1 ring-slate-200", card: "border-l-4 border-l-indigo-400" }}
    />
  </Frame>
);
