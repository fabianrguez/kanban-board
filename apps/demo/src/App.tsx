import { KanbanBoard, type Board, type Labels } from "@fabianrguez/kanban-react";
import { createLocalStorage } from "@fabianrguez/kanban-storage";

const storage = createLocalStorage("kanban-demo-default");

const es: Partial<Labels> = {
  save: "Guardar", add: "Añadir", cancel: "Cancelar",
  addCard: "+ Añadir tarjeta", addColumn: "+ Añadir columna", emptyColumn: "Sin tarjetas",
  cardTitle: "Título de la tarjeta", newCardTitle: "Título de la nueva tarjeta", newCardPlaceholder: "Título de la tarjeta",
  columnTitle: "Título de la columna", newColumnTitle: "Título de la nueva columna", newColumnPlaceholder: "Título de la columna",
  editCard: (t) => `Editar ${t}`, removeCard: (t) => `Eliminar ${t}`,
  renameColumn: (t) => `Renombrar columna ${t}`, removeColumn: (t) => `Eliminar columna ${t}`,
};

const initial: Board = {
  columns: [
    {
      id: "todo", title: "Por hacer",
      cards: [
        { id: "c1", title: "Diseñar el tablero", description: "Wireframes y colores", data: { priority: "alta" } },
        { id: "c2", title: "Configurar Tailwind", data: { priority: "media" } },
      ],
    },
    { id: "doing", title: "En curso", cards: [{ id: "c3", title: "Implementar drag & drop", data: { priority: "alta" } }] },
    { id: "done", title: "Hecho", cards: [] },
  ],
};

export function App() {
  return (
    <main className="min-h-screen bg-slate-50 py-6">
      <h1 className="px-4 text-2xl font-bold text-slate-800">Kanban demo</h1>

      <h2 className="mt-6 px-4 text-sm font-semibold text-slate-500">Por defecto (persistido en localStorage)</h2>
      <KanbanBoard labels={es} defaultBoard={initial} storage={storage} allowAddCard allowAddColumn allowEdit allowRemove />

      <h2 className="mt-6 px-4 text-sm font-semibold text-slate-500">Personalizado (render props + classNames)</h2>
      <KanbanBoard
        labels={es}
        defaultBoard={initial}
        classNames={{ column: "bg-indigo-50", card: "border-l-4 border-indigo-400", columnTitle: "text-indigo-700" }}
        renderCard={({ card, actions }) => (
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm">{card.title}</span>
            <span className="flex items-center gap-2">
              {card.data?.priority === "alta" && (
                <span className="rounded bg-red-100 px-1.5 text-xs text-red-700">alta</span>
              )}
              <button type="button" onClick={actions.remove} className="text-xs text-slate-400 hover:text-red-600">
                borrar
              </button>
            </span>
          </div>
        )}
        renderEmptyColumn={() => <p className="text-center text-xs text-indigo-300">Suelta aquí</p>}
      />
    </main>
  );
}
