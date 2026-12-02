import type { Board, Card, CardMoveEvent, ClassNames, Column, ColumnMoveEvent, Labels, StorageAdapter } from "@fabianrguez/kanban-core";

export interface CardActions {
  update(patch: Partial<Omit<Card, "id">>): void;
  remove(): void;
}

export interface ColumnActions {
  rename(title: string): void;
  remove(): void;
  addCard(card: Partial<Card> & { title: string }): void;
}

/** Los renders devuelven un nodo DOM o un string (se inserta como texto, nunca como HTML). */
export interface KanbanOptions {
  defaultBoard?: Board;
  /** Dónde persistir el tablero (servidor, IndexedDB…). Puede ser asíncrono. */
  storage?: StorageAdapter;
  onStorageError?: (error: unknown) => void;
  onChange?: (board: Board) => void;

  onCardMove?: (e: CardMoveEvent) => void;
  onColumnMove?: (e: ColumnMoveEvent) => void;
  onCardAdd?: (card: Card, columnId: string) => void;
  onCardEdit?: (card: Card, columnId: string) => void;
  onCardRemove?: (card: Card, columnId: string) => void;
  onColumnAdd?: (column: Column) => void;
  onColumnEdit?: (column: Column) => void;
  onColumnRemove?: (column: Column) => void;

  renderCard?: (ctx: { card: Card; column: Column; actions: CardActions; classNames: ClassNames }) => Node | string;
  renderColumnHeader?: (ctx: { column: Column; actions: ColumnActions; classNames: ClassNames }) => Node | string;
  renderEmptyColumn?: (column: Column) => Node | string;

  className?: string;
  classNames?: ClassNames;
  labels?: Partial<Labels>;

  allowAddCard?: boolean;
  allowAddColumn?: boolean;
  allowEdit?: boolean;
  allowRemove?: boolean;
  disableDrag?: boolean;
}

export interface KanbanInstance {
  getBoard(): Board;
  setBoard(board: Board): void;
  /** Actualiza opciones de presentación (labels, classNames, flags, renders) y vuelve a pintar. */
  update(options: Partial<KanbanOptions>): void;
  destroy(): void;
}
