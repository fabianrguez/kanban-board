import type { Board, Card, Column } from "./types";
import * as S from "./state";
import { isBoard, isPromise, type StorageAdapter } from "./storage";

export interface KanbanStoreOptions {
  defaultBoard?: Board;
  /** Dónde persistir el tablero (servidor, IndexedDB, sessionStorage…). */
  storage?: StorageAdapter;
  /** Error al cargar o guardar con `storage`. Por defecto `console.error`. */
  onStorageError?: (error: unknown) => void;
  onChange?: (board: Board) => void;
}

export interface KanbanStore {
  getState(): Board;
  /** Se resuelve cuando termina la carga inicial del storage. */
  ready: Promise<void>;
  setBoard(board: Board): void;
  subscribe(listener: (board: Board) => void): () => void;
  moveCard(cardId: string, toColumnId: string, toIndex: number): void;
  moveColumn(columnId: string, toIndex: number): void;
  addCard(columnId: string, input: Partial<Card> & { title: string }): Card | undefined;
  updateCard(cardId: string, patch: Partial<Omit<Card, "id">>): void;
  removeCard(cardId: string): void;
  addColumn(input: Partial<Column> & { title: string }): Column;
  updateColumn(columnId: string, patch: Partial<Omit<Column, "id">>): void;
  removeColumn(columnId: string): void;
}

/** Store del tablero sin dependencias de UI ni de framework. */
export function createKanbanStore(options: KanbanStoreOptions = {}): KanbanStore {
  const storage = options.storage;
  const fail = options.onStorageError ?? ((e: unknown) => console.error("[kanban] storage error", e));
  let board: Board = options.defaultBoard ?? { columns: [] };
  let dirty = false;
  let ready: Promise<void> = Promise.resolve();
  const listeners = new Set<(board: Board) => void>();

  if (storage) {
    try {
      const loaded = storage.load();
      if (isPromise(loaded)) {
        ready = loaded
          .then((b) => {
            // Si el usuario ya cambió el tablero mientras cargaba, gana el cambio.
            if (!dirty && isBoard(b)) apply(b, false);
          })
          .catch(fail);
      } else if (isBoard(loaded)) board = loaded;
    } catch (e) {
      fail(e);
    }
  }
  function apply(next: Board, persist: boolean) {
    if (next === board) return;
    board = next;
    if (persist) {
      dirty = true;
      try {
        Promise.resolve(storage?.save(board)).catch(fail);
      } catch (e) {
        fail(e);
      }
    }
    options.onChange?.(board);
    listeners.forEach((l) => l(board));
  }
  const setBoard = (next: Board) => apply(next, true);

  return {
    getState: () => board,
    ready,
    setBoard,
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    moveCard: (id, col, idx) => setBoard(S.moveCard(board, id, col, idx)),
    moveColumn: (id, idx) => setBoard(S.moveColumn(board, id, idx)),
    addCard(columnId, input) {
      const next = S.addCard(board, columnId, input);
      setBoard(next);
      return next.columns.find((c) => c.id === columnId)?.cards.at(-1);
    },
    updateCard: (id, patch) => setBoard(S.updateCard(board, id, patch)),
    removeCard: (id) => setBoard(S.removeCard(board, id)),
    addColumn(input) {
      const next = S.addColumn(board, input);
      setBoard(next);
      return next.columns.at(-1)!;
    },
    updateColumn: (id, patch) => setBoard(S.updateColumn(board, id, patch)),
    removeColumn: (id) => setBoard(S.removeColumn(board, id)),
  };
}
