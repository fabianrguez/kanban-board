import { createWebStorage, type Board, type StorageAdapter } from "@fabianrguez/kanban-core";

export type { StorageAdapter };

export const createLocalStorage = (key: string): StorageAdapter => createWebStorage(key, undefined);

export const createSessionStorage = (key: string): StorageAdapter =>
  createWebStorage(key, typeof sessionStorage === "undefined" ? undefined : sessionStorage);

export interface IndexedDBStorageOptions {
  /** Nombre de la base de datos. Por defecto `"kanban"`. */
  dbName?: string;
  /** Nombre del object store. Por defecto `"boards"`. */
  storeName?: string;
  /** Clave del tablero dentro del store. Por defecto `"board"`. */
  key?: string;
}

const isBoard = (v: unknown): v is Board => !!v && Array.isArray((v as Board).columns);

/** Guarda el tablero en IndexedDB (asíncrono, sin dependencias). */
export function createIndexedDBStorage(options: IndexedDBStorageOptions = {}): StorageAdapter {
  const { dbName = "kanban", storeName = "boards", key = "board" } = options;
  let dbPromise: Promise<IDBDatabase> | undefined;

  const open = () =>
    (dbPromise ??= new Promise<IDBDatabase>((resolve, reject) => {
      if (typeof indexedDB === "undefined") return reject(new Error("IndexedDB is not available"));
      const req = indexedDB.open(dbName, 1);
      req.onupgradeneeded = () => {
        if (!req.result.objectStoreNames.contains(storeName)) req.result.createObjectStore(storeName);
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => {
        dbPromise = undefined;
        reject(req.error);
      };
    }));

  const run = async <T,>(mode: IDBTransactionMode, op: (s: IDBObjectStore) => IDBRequest<T>) => {
    const db = await open();
    return new Promise<T>((resolve, reject) => {
      const tx = db.transaction(storeName, mode);
      const req = op(tx.objectStore(storeName));
      tx.oncomplete = () => resolve(req.result);
      tx.onerror = tx.onabort = () => reject(tx.error);
    });
  };

  return {
    async load() {
      const value = await run("readonly", (s) => s.get(key));
      return isBoard(value) ? value : null;
    },
    async save(board) {
      await run("readwrite", (s) => s.put(board, key));
    },
  };
}
