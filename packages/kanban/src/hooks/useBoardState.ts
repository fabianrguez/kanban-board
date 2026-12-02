import { useCallback, useEffect, useRef, useState } from "react";
import type { StorageAdapter } from "@fabianrguez/kanban-core";
import type { Board } from "../types";

const isBoard = (v: unknown): v is Board => !!v && Array.isArray((v as Board).columns);
const isPromise = (v: unknown): v is Promise<unknown> => typeof (v as Promise<unknown>)?.then === "function";

/** Estado del tablero: controlado (`board`) o no controlado (`defaultBoard` + storage opcional). */
export function useBoardState(opts: {
  board?: Board;
  defaultBoard?: Board;
  storage?: StorageAdapter;
  onStorageError?: (error: unknown) => void;
  onChange?: (board: Board) => void;
}): [Board, (next: Board) => void] {
  const { board, defaultBoard, storage: storageProp, onStorageError, onChange } = opts;
  const controlled = board !== undefined;
  const storage = controlled ? undefined : storageProp;
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;
  const onErrorRef = useRef(onStorageError);
  onErrorRef.current = onStorageError;
  const fail = useCallback((e: unknown) => (onErrorRef.current ?? console.error)("[kanban] storage error", e), []);
  const dirty = useRef(false);

  const initial = useRef<{ storage?: StorageAdapter; promise: Promise<unknown> } | null>(null);
  const [internal, setInternal] = useState<Board>(() => {
    try {
      const loaded = storage?.load();
      if (isPromise(loaded)) initial.current = { storage, promise: loaded };
      if (isBoard(loaded)) return loaded;
    } catch (e) {
      fail(e);
    }
    return defaultBoard ?? { columns: [] };
  });

  // Carga asíncrona: si el usuario cambió algo mientras cargaba, gana el cambio.
  useEffect(() => {
    if (!storage) return;
    let cancelled = false;
    let loaded: unknown;
    try {
      // Reutiliza la petición del primer render para no cargar dos veces.
      loaded = initial.current?.storage === storage ? initial.current.promise : storage.load();
    } catch {
      return;
    }
    if (!isPromise(loaded)) return;
    loaded
      .then((b) => {
        if (!cancelled && !dirty.current && isBoard(b)) setInternal(b);
      })
      .catch(fail);
    return () => {
      cancelled = true;
    };
  }, [storage, fail]);

  const set = useCallback(
    (next: Board) => {
      if (!controlled) {
        dirty.current = true;
        setInternal(next);
        try {
          Promise.resolve(storage?.save(next)).catch(fail);
        } catch (e) {
          fail(e);
        }
      }
      onChangeRef.current?.(next);
    },
    [controlled, storage, fail],
  );

  return [controlled ? board : internal, set];
}
