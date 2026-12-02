export interface Card {
  id: string;
  title: string;
  description?: string;
  /** Datos arbitrarios para renders personalizados. */
  data?: Record<string, unknown>;
}

export interface Column {
  id: string;
  title: string;
  cards: Card[];
}

export interface Board {
  columns: Column[];
}

export type ClassSlot =
  | "board"
  | "column"
  | "columnHeader"
  | "columnTitle"
  | "columnBody"
  | "card"
  | "cardTitle"
  | "cardDescription"
  | "button"
  | "input"
  | "addCard"
  | "addColumn";

export type ClassNames = Partial<Record<ClassSlot, string>>;

export interface CardMoveEvent {
  card: Card;
  fromColumnId: string;
  toColumnId: string;
  toIndex: number;
}

export interface ColumnMoveEvent {
  column: Column;
  fromIndex: number;
  toIndex: number;
}
