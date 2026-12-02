import { beforeEach, describe, expect, it, vi } from "vitest";
import { createKanbanStore } from "./store";
import { createWebStorage } from "./storage";

const ls = createWebStorage("k");

beforeEach(() => localStorage.clear());

const initial = () => ({ columns: [{ id: "a", title: "A", cards: [] }, { id: "b", title: "B", cards: [] }] });

describe("createKanbanStore", () => {
  it("notifies subscribers and calls onChange", () => {
    const onChange = vi.fn();
    const store = createKanbanStore({ defaultBoard: initial(), onChange });
    const listener = vi.fn();
    const off = store.subscribe(listener);
    const card = store.addCard("a", { title: "x" })!;
    store.moveCard(card.id, "b", 0);
    expect(store.getState().columns[1].cards).toHaveLength(1);
    expect(listener).toHaveBeenCalledTimes(2);
    expect(onChange).toHaveBeenCalledTimes(2);
    off();
    store.removeCard(card.id);
    expect(listener).toHaveBeenCalledTimes(2);
  });

  it("persists and restores from localStorage", () => {
    const store = createKanbanStore({ defaultBoard: initial(), storage: ls });
    store.addColumn({ title: "C" });
    const restored = createKanbanStore({ defaultBoard: initial(), storage: ls });
    expect(restored.getState().columns).toHaveLength(3);
  });
});

describe("storage adapter", () => {
  const board = (t: string) => ({ columns: [{ id: "c", title: t, cards: [] }] });

  it("loads from an async adapter and saves changes", async () => {
    const save = vi.fn();
    const store = createKanbanStore({
      defaultBoard: board("default"),
      storage: { load: async () => board("remote"), save },
    });
    expect(store.getState().columns[0].title).toBe("default");
    await store.ready;
    expect(store.getState().columns[0].title).toBe("remote");
    expect(save).not.toHaveBeenCalled();
    store.updateColumn("c", { title: "x" });
    expect(save).toHaveBeenCalledOnce();
  });

  it("keeps local changes made while the load is pending", async () => {
    let resolve!: (b: ReturnType<typeof board>) => void;
    const store = createKanbanStore({
      defaultBoard: board("default"),
      storage: { load: () => new Promise((r) => (resolve = r)), save: () => {} },
    });
    store.updateColumn("c", { title: "local" });
    resolve(board("remote"));
    await store.ready;
    expect(store.getState().columns[0].title).toBe("local");
  });

  it("reports storage errors instead of throwing", async () => {
    const onStorageError = vi.fn();
    const store = createKanbanStore({
      defaultBoard: board("d"),
      storage: { load: () => null, save: async () => { throw new Error("boom"); } },
      onStorageError,
    });
    store.updateColumn("c", { title: "x" });
    await Promise.resolve();
    await Promise.resolve();
    expect(onStorageError).toHaveBeenCalled();
  });
});
