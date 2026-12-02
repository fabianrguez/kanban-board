import "fake-indexeddb/auto";
import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { createIndexedDBStorage, createLocalStorage, createSessionStorage } from "./index";
import { useLocalStorage } from "./react";

const board = { columns: [{ id: "c", title: "T", cards: [] }] };

describe("storage adapters", () => {
  it("round-trips through localStorage and sessionStorage", () => {
    for (const make of [createLocalStorage, createSessionStorage]) {
      const s = make("k");
      expect(s.load()).toBeNull();
      s.save(board);
      expect(s.load()).toEqual(board);
    }
    expect(localStorage.getItem("k")).not.toBeNull();
    expect(sessionStorage.getItem("k")).not.toBeNull();
  });

  it("round-trips through IndexedDB", async () => {
    const s = createIndexedDBStorage({ dbName: "t" });
    expect(await s.load()).toBeNull();
    await s.save(board);
    expect(await createIndexedDBStorage({ dbName: "t" }).load()).toEqual(board);
  });

  it("hooks return a stable adapter", () => {
    const { result, rerender } = renderHook(() => useLocalStorage("a"));
    const first = result.current;
    rerender();
    expect(result.current).toBe(first);
  });
});
