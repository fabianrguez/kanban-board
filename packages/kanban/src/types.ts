import type { ReactNode } from "react";
import type { Board, Card, CardMoveEvent, ClassNames, Column, ColumnMoveEvent, Labels, StorageAdapter } from "@fabianrguez/kanban-core";

export type { Board, Card, CardMoveEvent, ClassNames, ClassSlot, Column, ColumnMoveEvent, Labels, StorageAdapter } from "@fabianrguez/kanban-core";

export interface CardActions {
  update: (patch: Partial<Omit<Card, "id">>) => void;
  remove: () => void;
}

export interface ColumnActions {
  rename: (title: string) => void;
  remove: () => void;
  addCard: (card: Partial<Card> & { title: string }) => void;
}

export interface CardRenderContext {
  card: Card;
  column: Column;
  isDragging: boolean;
  isOverlay: boolean;
  actions: CardActions;
  classNames: ClassNames;
}

export interface ColumnHeaderRenderContext {
  column: Column;
  actions: ColumnActions;
  classNames: ClassNames;
}

export interface AddCardRenderContext {
  column: Column;
  addCard: ColumnActions["addCard"];
  classNames: ClassNames;
}

export interface KanbanBoardProps {
  /** Modo controlado. */
  board?: Board;
  /** Modo no controlado: estado inicial. */
  defaultBoard?: Board;
  onChange?: (board: Board) => void;
  /** Dónde persistir el tablero (servidor, IndexedDB…). Puede ser asíncrono. Solo modo no controlado. */
  storage?: StorageAdapter;
  /** Error al cargar o guardar con `storage`. Por defecto `console.error`. */
  onStorageError?: (error: unknown) => void;

  onCardMove?: (e: CardMoveEvent) => void;
  onColumnMove?: (e: ColumnMoveEvent) => void;
  onCardAdd?: (card: Card, columnId: string) => void;
  onCardEdit?: (card: Card, columnId: string) => void;
  onCardRemove?: (card: Card, columnId: string) => void;
  onColumnAdd?: (column: Column) => void;
  onColumnEdit?: (column: Column) => void;
  onColumnRemove?: (column: Column) => void;

  renderCard?: (ctx: CardRenderContext) => ReactNode;
  renderColumnHeader?: (ctx: ColumnHeaderRenderContext) => ReactNode;
  renderEmptyColumn?: (column: Column) => ReactNode;
  renderAddCard?: (ctx: AddCardRenderContext) => ReactNode;

  className?: string;
  classNames?: ClassNames;
  /** Textos de la interfaz (i18n). Por defecto en inglés. */
  labels?: Partial<Labels>;

  allowAddCard?: boolean;
  allowAddColumn?: boolean;
  allowEdit?: boolean;
  allowRemove?: boolean;
  disableDrag?: boolean;
}
