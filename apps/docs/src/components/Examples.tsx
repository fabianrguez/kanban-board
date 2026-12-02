import { useState } from "react";
import { KanbanBoard, boardUtils, type Board, type Labels } from "@fabianrguez/kanban-react";

export type Lang = "es" | "en";

const text = {
  es: { todo: "Por hacer", doing: "En curso", done: "Hecho", task: "Tarea", high: "alta", drop: "Suelta aquí" },
  en: { todo: "To do", doing: "In progress", done: "Done", task: "Task", high: "high", drop: "Drop here" },
};

const labels: Record<Lang, Partial<Labels> | undefined> = {
  en: undefined,
  es: {
    save: "Guardar", add: "Añadir", cancel: "Cancelar",
    addCard: "+ Añadir tarjeta", addColumn: "+ Añadir columna", emptyColumn: "Sin tarjetas",
    cardTitle: "Título de la tarjeta", newCardTitle: "Título de la nueva tarjeta", newCardPlaceholder: "Título de la tarjeta",
    columnTitle: "Título de la columna", newColumnTitle: "Título de la nueva columna", newColumnPlaceholder: "Título de la columna",
    editCard: (t) => `Editar ${t}`, removeCard: (t) => `Eliminar ${t}`,
    renameColumn: (t) => `Renombrar columna ${t}`, removeColumn: (t) => `Eliminar columna ${t}`,
  },
};

const sample = (lang: Lang): Board => {
  const t = text[lang];
  return {
    columns: [
      { id: "todo", title: t.todo, cards: [{ id: "1", title: `${t.task} A`, data: { priority: "high" } }, { id: "2", title: `${t.task} B` }] },
      { id: "doing", title: t.doing, cards: [{ id: "3", title: `${t.task} C` }] },
      { id: "done", title: t.done, cards: [] },
    ],
  };
};

const Frame = ({ children }: { children: React.ReactNode }) => (
  <div className="not-content my-4 overflow-x-auto rounded-lg border border-slate-300 bg-white">{children}</div>
);

export const Basic = ({ lang }: { lang: Lang }) => (
  <Frame><KanbanBoard defaultBoard={sample(lang)} labels={labels[lang]} /></Frame>
);

export const Controls = ({ lang }: { lang: Lang }) => (
  <Frame><KanbanBoard defaultBoard={sample(lang)} labels={labels[lang]} allowAddCard allowAddColumn allowEdit allowRemove /></Frame>
);

export const RenderProps = ({ lang }: { lang: Lang }) => (
  <Frame>
    <KanbanBoard
      defaultBoard={sample(lang)}
      labels={labels[lang]}
      renderColumnHeader={({ column }) => (
        <div className="flex items-center justify-between text-sm font-semibold text-slate-700">
          <span>{column.title}</span>
          <span className="rounded-full bg-slate-200 px-2 text-xs">{column.cards.length}</span>
        </div>
      )}
      renderCard={({ card }) => (
        <div className="flex items-center justify-between gap-2 text-sm text-slate-900">
          <span>{card.title}</span>
          {card.data?.priority === "high" && (
            <span className="rounded-full bg-red-100 px-2 py-0.5 text-[11px] font-medium text-red-700">{text[lang].high}</span>
          )}
        </div>
      )}
      renderEmptyColumn={() => <p className="text-center text-xs text-slate-400">{text[lang].drop}</p>}
    />
  </Frame>
);

export const EventsDemo = ({ lang }: { lang: Lang }) => {
  const [lines, setLines] = useState<string[]>([]);
  const log = (line: string) => setLines((l) => [line, ...l].slice(0, 20));
  const empty = lang === "es" ? "Aún no hay eventos" : "No events yet";
  return (
    <div className="not-content my-6 space-y-2">
      <Frame>
        <KanbanBoard
          defaultBoard={sample(lang)}
          labels={labels[lang]}
          allowAddCard
          allowEdit
          allowRemove
          onCardMove={(e) => log(`onCardMove  ${e.card.title}: ${e.fromColumnId} → ${e.toColumnId} [${e.toIndex}]`)}
          onColumnMove={(e) => log(`onColumnMove  ${e.column.title}: ${e.fromIndex} → ${e.toIndex}`)}
          onCardAdd={(c, col) => log(`onCardAdd  ${c.title} (${col})`)}
          onCardEdit={(c) => log(`onCardEdit  ${c.title}`)}
          onCardRemove={(c) => log(`onCardRemove  ${c.title}`)}
        />
      </Frame>
      <pre className="max-h-40 overflow-auto rounded-md border border-slate-300 bg-white p-2 text-xs text-slate-700">{lines.join("\n") || empty}</pre>
    </div>
  );
};

export const Styled = ({ lang }: { lang: Lang }) => (
  <Frame>
    <KanbanBoard
      defaultBoard={sample(lang)}
      labels={labels[lang]}
      classNames={{ column: "bg-indigo-50", card: "border-l-4 border-indigo-400" }}
    />
  </Frame>
);

// Modo controlado: el estado vive fuera, con un límite de 3 tarjetas en "En curso" y botones externos.
export const ControlledDemo = ({ lang }: { lang: Lang }) => {
  const [board, setBoard] = useState<Board>(() => sample(lang));
  const [msg, setMsg] = useState("");
  const L = lang === "es"
    ? { add: "Añadir tarjeta desde fuera", reset: "Reiniciar", limit: "Límite: 2 tarjetas en “En curso”", state: "Estado actual" }
    : { add: "Add a card from outside", reset: "Reset", limit: "Limit: 2 cards in “In progress”", state: "Current state" };

  const onChange = (next: Board) => {
    const doing = next.columns.find((c) => c.id === "doing");
    if (doing && doing.cards.length > 2) return setMsg(L.limit);
    setMsg("");
    setBoard(next);
  };

  const btn = "rounded-md border border-slate-300 bg-white px-2 py-1 text-xs text-slate-700 hover:bg-slate-100";
  return (
    <div className="not-content my-6 space-y-2">
      <div className="flex flex-wrap items-center gap-2">
        <button style={{ fontSize: "0.75rem" }} className={btn} onClick={() => setBoard(boardUtils.addCard(board, "todo", { title: `${text[lang].task} ${Date.now() % 1000}` }))}>{L.add}</button>
        <button style={{ fontSize: "0.75rem" }} className={btn} onClick={() => { setMsg(""); setBoard(sample(lang)); }}>{L.reset}</button>
        {msg && <span className="text-xs font-medium text-red-600">{msg}</span>}
      </div>
      <Frame><KanbanBoard board={board} onChange={onChange} labels={labels[lang]} /></Frame>
      <details className="rounded-md border border-slate-300 bg-white p-2 text-xs text-slate-700">
        <summary className="cursor-pointer">{L.state}</summary>
        <pre className="mt-2 overflow-x-auto">{JSON.stringify(board.columns.map((c) => ({ [c.title]: c.cards.map((k) => k.title) })), null, 1)}</pre>
      </details>
    </div>
  );
};
