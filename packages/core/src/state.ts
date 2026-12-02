import type { Board, Card, Column } from "./types";
import { createId } from "./id";

export function arrayMove<T>(arr: T[], from: number, to: number): T[] {
  const copy = arr.slice();
  const [item] = copy.splice(from, 1);
  copy.splice(to, 0, item);
  return copy;
}

export const findColumnByCard = (board: Board, cardId: string) =>
  board.columns.find((c) => c.cards.some((card) => card.id === cardId));

export function moveCard(board: Board, cardId: string, toColumnId: string, toIndex: number): Board {
  const from = findColumnByCard(board, cardId);
  const to = board.columns.find((c) => c.id === toColumnId);
  if (!from || !to) return board;
  const card = from.cards.find((c) => c.id === cardId)!;
  const fromIndex = from.cards.indexOf(card);

  if (from.id === to.id) {
    const idx = Math.max(0, Math.min(toIndex, from.cards.length - 1));
    if (idx === fromIndex) return board;
    return {
      columns: board.columns.map((c) =>
        c.id === from.id ? { ...c, cards: arrayMove(c.cards, fromIndex, idx) } : c,
      ),
    };
  }
  const idx = Math.max(0, Math.min(toIndex, to.cards.length));
  return {
    columns: board.columns.map((c) => {
      if (c.id === from.id) return { ...c, cards: c.cards.filter((x) => x.id !== cardId) };
      if (c.id === to.id) {
        const cards = c.cards.slice();
        cards.splice(idx, 0, card);
        return { ...c, cards };
      }
      return c;
    }),
  };
}

export function moveColumn(board: Board, columnId: string, toIndex: number): Board {
  const from = board.columns.findIndex((c) => c.id === columnId);
  if (from === -1) return board;
  const to = Math.max(0, Math.min(toIndex, board.columns.length - 1));
  if (from === to) return board;
  return { columns: arrayMove(board.columns, from, to) };
}

export function addCard(board: Board, columnId: string, input: Partial<Card> & { title: string }): Board {
  const card: Card = { id: createId(), ...input };
  return {
    columns: board.columns.map((c) => (c.id === columnId ? { ...c, cards: [...c.cards, card] } : c)),
  };
}

export function updateCard(board: Board, cardId: string, patch: Partial<Omit<Card, "id">>): Board {
  return {
    columns: board.columns.map((c) => ({
      ...c,
      cards: c.cards.map((card) => (card.id === cardId ? { ...card, ...patch } : card)),
    })),
  };
}

export function removeCard(board: Board, cardId: string): Board {
  return {
    columns: board.columns.map((c) => ({ ...c, cards: c.cards.filter((card) => card.id !== cardId) })),
  };
}

export function addColumn(board: Board, input: Partial<Column> & { title: string }): Board {
  return { columns: [...board.columns, { id: createId(), cards: [], ...input }] };
}

export function updateColumn(board: Board, columnId: string, patch: Partial<Omit<Column, "id">>): Board {
  return { columns: board.columns.map((c) => (c.id === columnId ? { ...c, ...patch } : c)) };
}

export function removeColumn(board: Board, columnId: string): Board {
  return { columns: board.columns.filter((c) => c.id !== columnId) };
}
