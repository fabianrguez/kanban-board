import { useMemo } from "react";
import {
  createIndexedDBStorage,
  createLocalStorage,
  createSessionStorage,
  type IndexedDBStorageOptions,
  type StorageAdapter,
} from "./index";

/** Adaptador de localStorage con identidad estable entre renders. */
export const useLocalStorage = (key: string): StorageAdapter => useMemo(() => createLocalStorage(key), [key]);

/** Adaptador de sessionStorage con identidad estable entre renders. */
export const useSessionStorage = (key: string): StorageAdapter => useMemo(() => createSessionStorage(key), [key]);

/** Adaptador de IndexedDB con identidad estable entre renders. */
export const useIndexedDBStorage = (options: IndexedDBStorageOptions = {}): StorageAdapter => {
  const { dbName, storeName, key } = options;
  return useMemo(() => createIndexedDBStorage({ dbName, storeName, key }), [dbName, storeName, key]);
};

export type { IndexedDBStorageOptions, StorageAdapter };
