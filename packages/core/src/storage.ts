import type { Board } from "./types";

type MaybePromise<T> = T | Promise<T>;

/** Dónde se guarda el tablero. Puede ser síncrono o asíncrono. */
export interface StorageAdapter {
  /** Devuelve el tablero guardado o `null` si no hay nada (o no es válido). */
  load(): MaybePromise<Board | null>;
  save(board: Board): MaybePromise<void>;
}

export const isBoard = (value: unknown): value is Board =>
  !!value && Array.isArray((value as Board).columns);

/** Adaptador para cualquier objeto con la interfaz de `Storage` (localStorage por defecto). */
export function createWebStorage(key: string, storage?: Pick<Storage, "getItem" | "setItem">): StorageAdapter {
  const target = () => storage ?? (typeof localStorage === "undefined" ? undefined : localStorage);
  return {
    load() {
      try {
        const raw = target()?.getItem(key);
        const parsed = raw ? JSON.parse(raw) : null;
        return isBoard(parsed) ? parsed : null;
      } catch {
        return null;
      }
    },
    save(board) {
      target()?.setItem(key, JSON.stringify(board));
    },
  };
}

export const isPromise = <T,>(v: MaybePromise<T>): v is Promise<T> => typeof (v as Promise<T>)?.then === "function";
