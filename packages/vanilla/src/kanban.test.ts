import { beforeEach, describe, expect, it, vi } from "vitest";
import { createKanban } from "./kanban";

const board = () => ({
  columns: [
    { id: "todo", title: "Todo", cards: [{ id: "1", title: "Write docs" }] },
    { id: "done", title: "Done", cards: [] },
  ],
});

let root: HTMLElement;
beforeEach(() => {
  localStorage.clear();
  document.body.innerHTML = '<div id="root"></div>';
  root = document.getElementById("root")!;
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as never;
});

const flush = () => new Promise((r) => setTimeout(r, 0));

describe("createKanban", () => {
  it("renders columns and cards, hides controls by default", () => {
    createKanban(root, { defaultBoard: board() });
    expect(root.textContent).toContain("Write docs");
    expect(root.textContent).toContain("No cards");
    expect(root.querySelector("[aria-label='Delete Write docs']")).toBeNull();
    expect(root.textContent).not.toContain("+ Add card");
  });

  it("removes a card and fires callbacks", async () => {
    const onCardRemove = vi.fn();
    const onChange = vi.fn();
    createKanban(root, { defaultBoard: board(), allowRemove: true, onCardRemove, onChange });
    root.querySelector<HTMLButtonElement>("[aria-label='Delete Write docs']")!.click();
    await flush();
    expect(root.textContent).not.toContain("Write docs");
    expect(onCardRemove).toHaveBeenCalled();
    expect(onChange).toHaveBeenCalled();
  });

  it("adds a card via the inline form", async () => {
    const onCardAdd = vi.fn();
    const k = createKanban(root, { defaultBoard: board(), allowAddCard: true, onCardAdd });
    [...root.querySelectorAll<HTMLButtonElement>("button")]
      .filter((b) => b.textContent === "+ Add card")[1]
      .click();
    const input = root.querySelector<HTMLInputElement>("[aria-label='New card title']")!;
    input.value = "New";
    input.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter" }));
    await flush();
    expect(k.getBoard().columns[1].cards[0].title).toBe("New");
    expect(onCardAdd).toHaveBeenCalledWith(expect.objectContaining({ title: "New" }), "done");
  });

  it("supports custom render, labels and persistence; renders text safely", () => {
    const k = createKanban(root, {
      defaultBoard: { columns: [{ id: "a", title: "<b>A</b>", cards: [{ id: "1", title: "x" }] }] },
      storage: { load: () => null, save: (b) => localStorage.setItem("k", JSON.stringify(b)) },
      labels: { addColumn: "+ Añadir columna" },
      allowAddColumn: true,
      renderCard: ({ card }) => `custom ${card.title}`,
    });
    expect(root.textContent).toContain("custom x");
    expect(root.textContent).toContain("+ Añadir columna");
    expect(root.querySelector("b")).toBeNull();
    k.setBoard({ columns: [] });
    expect(JSON.parse(localStorage.getItem("k")!).columns).toHaveLength(0);
    k.destroy();
    expect(root.innerHTML).toBe("");
  });
});
