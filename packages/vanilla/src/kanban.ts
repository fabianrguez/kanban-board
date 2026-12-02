import { DragDropManager, Droppable } from "@dnd-kit/dom";
import { Sortable } from "@dnd-kit/dom/sortable";

const DROP_PREFIX = "drop:";
import { createKanbanStore, defaultLabels, type Board, type Card, type Column, type Labels } from "@fabianrguez/kanban-core";
import { cn, h, toNode } from "./dom";
import type { CardActions, ColumnActions, KanbanInstance, KanbanOptions } from "./types";

export function createKanban(root: HTMLElement, initial: KanbanOptions = {}): KanbanInstance {
  let opts = initial;
  const store = createKanbanStore({
    defaultBoard: opts.defaultBoard,
    storage: opts.storage,
    onStorageError: opts.onStorageError,
    onChange: (b) => opts.onChange?.(b),
  });
  const manager = new DragDropManager();
  let sortables: { destroy(): void }[] = [];
  let destroyed = false;

  const labels = (): Labels => ({ ...defaultLabels, ...opts.labels });
  const cx = () => opts.classNames ?? {};

  const cardActions = (card: Card, column: Column): CardActions => ({
    update(patch) {
      store.updateCard(card.id, patch);
      opts.onCardEdit?.({ ...card, ...patch }, column.id);
    },
    remove() {
      store.removeCard(card.id);
      opts.onCardRemove?.(card, column.id);
    },
  });

  const columnActions = (column: Column): ColumnActions => ({
    rename(title) {
      store.updateColumn(column.id, { title });
      opts.onColumnEdit?.({ ...column, title });
    },
    remove() {
      store.removeColumn(column.id);
      opts.onColumnRemove?.(column);
    },
    addCard(input) {
      const added = store.addCard(column.id, input);
      if (added) opts.onCardAdd?.(added, column.id);
    },
  });

  function inlineForm(o: {
    initial?: string; placeholder?: string; ariaLabel: string; submit?: string;
    onSubmit: (v: string) => void; onCancel: () => void;
  }) {
    const l = labels();
    const input = h("input", {
      "aria-label": o.ariaLabel,
      placeholder: o.placeholder,
      value: o.initial ?? "",
      class: cn(
        "w-full rounded-md border border-slate-300 bg-white px-2 py-1 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500",
        cx().input,
      ),
    });
    const submit = () => {
      const v = input.value.trim();
      if (v) o.onSubmit(v);
      else o.onCancel();
    };
    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter") submit();
      if (e.key === "Escape") o.onCancel();
    });
    const ok = h("button", { type: "button", class: cn("rounded-md bg-indigo-600 px-2 py-1 text-xs font-medium text-white hover:bg-indigo-500", cx().button) }, o.submit ?? l.save);
    ok.addEventListener("click", submit);
    const cancel = h("button", { type: "button", class: cn("rounded-md px-2 py-1 text-xs text-slate-600 hover:bg-slate-200", cx().button) }, l.cancel);
    cancel.addEventListener("click", o.onCancel);
    const form = h("div", { class: "flex flex-col gap-2" }, input, h("div", { class: "flex gap-2" }, ok, cancel));
    queueMicrotask(() => input.focus());
    return form;
  }

  function iconButton(label: string, text: string, hover: string, onClick: () => void) {
    const b = h("button", { type: "button", "aria-label": label, class: cn(`rounded px-1 text-xs text-slate-500 ${hover}`, cx().button) }, text);
    b.addEventListener("click", onClick);
    return b;
  }

  function cardContent(card: Card, column: Column): Node {
    const actions = cardActions(card, column);
    if (opts.renderCard) return toNode(opts.renderCard({ card, column, actions, classNames: cx() }));
    const l = labels();
    const wrap = h("div");
    const show = () => {
      const buttons = h("div", { class: "flex shrink-0 gap-1" },
        opts.allowEdit && iconButton(l.editCard(card.title), "✎", "hover:bg-slate-100", edit),
        opts.allowRemove && iconButton(l.removeCard(card.title), "✕", "hover:bg-red-100 hover:text-red-600", actions.remove),
      );
      wrap.replaceChildren(
        h("div", { class: "flex items-start justify-between gap-2" },
          h("div", { class: "min-w-0" },
            h("p", { class: cn("break-words text-sm font-medium text-slate-900", cx().cardTitle) }, card.title),
            card.description && h("p", { class: cn("mt-1 text-xs text-slate-500", cx().cardDescription) }, card.description),
          ),
          (opts.allowEdit || opts.allowRemove) && buttons,
        ),
      );
    };
    const edit = () =>
      wrap.replaceChildren(inlineForm({
        initial: card.title, ariaLabel: l.cardTitle,
        onSubmit: (title) => actions.update({ title }),
        onCancel: show,
      }));
    show();
    return wrap;
  }

  function columnHeader(column: Column): Node {
    const actions = columnActions(column);
    if (opts.renderColumnHeader) return toNode(opts.renderColumnHeader({ column, actions, classNames: cx() }));
    const l = labels();
    const wrap = h("div");
    const show = () => {
      wrap.replaceChildren(
        h("div", { class: "flex items-center justify-between gap-2" },
          h("h3", { class: cn("truncate text-sm font-semibold text-slate-700", cx().columnTitle) },
            column.title,
            h("span", { class: "ml-2 rounded-full bg-slate-200 px-2 text-xs font-normal text-slate-600" }, String(column.cards.length)),
          ),
          h("div", { class: "flex gap-1" },
            opts.allowEdit && iconButton(l.renameColumn(column.title), "✎", "hover:bg-slate-200", edit),
            opts.allowRemove && iconButton(l.removeColumn(column.title), "✕", "hover:bg-red-100 hover:text-red-600", actions.remove),
          ),
        ),
      );
    };
    const edit = () =>
      wrap.replaceChildren(inlineForm({
        initial: column.title, ariaLabel: l.columnTitle,
        onSubmit: (t) => actions.rename(t),
        onCancel: show,
      }));
    show();
    return wrap;
  }

  function addCardArea(column: Column): Node {
    const l = labels();
    const wrap = h("div", { class: "pt-2" });
    const button = h("button", { type: "button", class: cn("w-full rounded-md px-2 py-1 text-left text-sm text-slate-500 hover:bg-slate-200", cx().addCard) }, l.addCard);
    const close = () => wrap.replaceChildren(button);
    button.addEventListener("click", () =>
      wrap.replaceChildren(inlineForm({
        ariaLabel: l.newCardTitle, placeholder: l.newCardPlaceholder, submit: l.add,
        onSubmit: (title) => columnActions(column).addCard({ title }),
        onCancel: close,
      })),
    );
    wrap.append(button);
    return wrap;
  }

  function addColumnArea(): Node {
    const l = labels();
    const wrap = h("div", { class: cn("w-72 shrink-0", cx().addColumn) });
    const button = h("button", { type: "button", class: "w-full rounded-xl border border-dashed border-slate-300 p-3 text-left text-sm text-slate-500 hover:bg-slate-100" }, l.addColumn);
    const close = () => wrap.replaceChildren(button);
    button.addEventListener("click", () =>
      wrap.replaceChildren(
        h("div", { class: "rounded-xl bg-slate-100 p-3" },
          inlineForm({
            ariaLabel: l.newColumnTitle, placeholder: l.newColumnPlaceholder, submit: l.add,
            onSubmit: (title) => opts.onColumnAdd?.(store.addColumn({ title })),
            onCancel: close,
          }),
        ),
      ),
    );
    wrap.append(button);
    return wrap;
  }

  function render() {
    if (destroyed) return;
    sortables.forEach((s) => s.destroy());
    sortables = [];
    const board = store.getState();
    const l = labels();
    const disabled = !!opts.disableDrag;
    const boardEl = h("div", { class: cn("flex items-start gap-4 overflow-x-auto p-4", opts.className, cx().board) });

    board.columns.forEach((column, colIndex) => {
      const body = h("div", { class: cn("flex min-h-8 flex-1 flex-col gap-2", cx().columnBody) });
      const headerHandle = h("div", { class: cn(!disabled && "cursor-grab touch-manipulation") }, columnHeader(column));
      const section = h("section", {
        "aria-label": column.title,
        "data-column-id": column.id,
        class: cn("flex w-72 shrink-0 flex-col rounded-xl bg-slate-100 p-3", cx().column),
      },
        h("div", { class: cn("px-1 pb-2", cx().columnHeader) }, headerHandle),
        body,
        opts.allowAddCard && addCardArea(column),
      );

      column.cards.forEach((card, cardIndex) => {
        const el = h("div", {
          "data-card-id": card.id,
          class: cn("rounded-lg border border-slate-200 bg-white p-3 shadow-sm", !disabled && "cursor-grab touch-manipulation", cx().card),
        }, cardContent(card, column));
        body.append(el);
        sortables.push(new Sortable({
          id: card.id, index: cardIndex, group: column.id, type: "item", accept: "item",
          element: el, disabled,
        }, manager));
      });

      if (column.cards.length === 0) {
        const custom = opts.renderEmptyColumn?.(column);
        const empty = h("div", { "data-empty": "" });
        if (custom !== undefined) empty.append(toNode(custom));
        else empty.append(h("p", { class: "rounded-md border border-dashed border-slate-300 py-4 text-center text-xs text-slate-400" }, l.emptyColumn));
        body.append(empty);
      }

      boardEl.append(section);
      sortables.push(new Sortable({
        id: column.id, index: colIndex, group: "columns", type: "column", accept: "column",
        element: section, handle: headerHandle, disabled,
      }, manager));
      sortables.push(new Droppable({ id: DROP_PREFIX + column.id, element: body, accept: "item" }, manager));
    });

    if (opts.allowAddColumn) boardEl.append(addColumnArea());
    root.replaceChildren(boardEl);
  }

  // Soltar sobre el cuerpo de una columna (p. ej. vacía): el plugin de ordenación solo mueve entre sortables.
  manager.monitor.addEventListener("dragover", (event) => {
    const { source, target } = event.operation;
    if (!source || !target || !String(target.id).startsWith(DROP_PREFIX)) return;
    const sortable = (source as unknown as { sortable?: Sortable }).sortable;
    const body = target.element;
    if (!sortable || sortable.type !== "item" || !body) return;
    const columnId = String(target.id).slice(DROP_PREFIX.length);
    if (String(sortable.group) === columnId) return;
    const el = sortable.element;
    if (!el) return;
    body.querySelector("[data-empty]")?.remove();
    body.append(el);
    sortable.group = columnId;
    sortable.index = body.querySelectorAll("[data-card-id]").length - 1;
  });
  manager.monitor.addEventListener("dragend", (event) => {
    const { source } = event.operation;
    if (!source || !("sortable" in source)) return;
    const sortable = (source as unknown as { sortable: Sortable }).sortable;
    const id = String(source.id);
    if (!event.canceled) {
      const before = store.getState();
      if (sortable.type === "column") {
        const fromIndex = sortable.initialIndex;
        store.moveColumn(id, sortable.index);
        const toIndex = store.getState().columns.findIndex((c) => c.id === id);
        if (toIndex !== fromIndex) {
          opts.onColumnMove?.({ column: store.getState().columns[toIndex], fromIndex, toIndex });
        }
      } else {
        const fromColumnId = String(sortable.initialGroup);
        const fromIndex = sortable.initialIndex;
        store.moveCard(id, String(sortable.group), sortable.index);
        const col = store.getState().columns.find((c) => c.cards.some((x) => x.id === id));
        if (col) {
          const toIndex = col.cards.findIndex((x) => x.id === id);
          if (col.id !== fromColumnId || toIndex !== fromIndex) {
            opts.onCardMove?.({ card: col.cards[toIndex], fromColumnId, toColumnId: col.id, toIndex });
          }
        }
      }
      if (store.getState() !== before) return; // el store ya vuelve a pintar
    }
    // Cancelado o sin cambios: restaura el DOM movido de forma optimista.
    queueMicrotask(render);
  });

  const unsubscribe = store.subscribe(() => queueMicrotask(render));
  render();

  return {
    getBoard: () => store.getState(),
    setBoard: (b) => store.setBoard(b),
    update(next) {
      opts = { ...opts, ...next };
      render();
    },
    destroy() {
      destroyed = true;
      unsubscribe();
      sortables.forEach((s) => s.destroy());
      manager.destroy();
      root.replaceChildren();
    },
  };
}
