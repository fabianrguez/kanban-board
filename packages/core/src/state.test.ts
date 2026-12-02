import { describe, expect, it } from "vitest";
import * as S from "./state";
import type { Board } from "./types";

const board = (): Board => ({
  columns: [
    { id: "a", title: "A", cards: [{ id: "1", title: "one" }, { id: "2", title: "two" }] },
    { id: "b", title: "B", cards: [{ id: "3", title: "three" }] },
  ],
});

describe("state", () => {
  it("moves a card between columns at an index", () => {
    const next = S.moveCard(board(), "1", "b", 0);
    expect(next.columns[0].cards.map((c) => c.id)).toEqual(["2"]);
    expect(next.columns[1].cards.map((c) => c.id)).toEqual(["1", "3"]);
  });

  it("reorders within a column", () => {
    const next = S.moveCard(board(), "1", "a", 1);
    expect(next.columns[0].cards.map((c) => c.id)).toEqual(["2", "1"]);
  });

  it("returns same board when nothing changes", () => {
    const b = board();
    expect(S.moveCard(b, "1", "a", 0)).toBe(b);
    expect(S.moveColumn(b, "a", 0)).toBe(b);
  });

  it("reorders columns", () => {
    expect(S.moveColumn(board(), "a", 1).columns.map((c) => c.id)).toEqual(["b", "a"]);
  });

  it("does CRUD on cards and columns", () => {
    let b = S.addCard(board(), "b", { title: "new" });
    expect(b.columns[1].cards).toHaveLength(2);
    b = S.updateCard(b, "3", { title: "x" });
    expect(b.columns[1].cards[0].title).toBe("x");
    b = S.removeCard(b, "3");
    expect(b.columns[1].cards).toHaveLength(1);
    b = S.addColumn(b, { title: "C" });
    expect(b.columns).toHaveLength(3);
    b = S.removeColumn(b, "a");
    expect(b.columns).toHaveLength(2);
  });
});
