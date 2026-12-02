import { useRef, useState } from "react";
import {
  DndContext, DragOverlay, KeyboardSensor, PointerSensor, closestCorners, useSensor, useSensors,
  type DragEndEvent, type DragOverEvent, type DragStartEvent,
} from "@dnd-kit/core";
import { SortableContext, horizontalListSortingStrategy, sortableKeyboardCoordinates } from "@dnd-kit/sortable";
import { useBoardState } from "./hooks/useBoardState";
import {
  CardContent, ColumnOverlay, SortableColumn, cardShellClass, type Shared,
} from "./ColumnView";
import { InlineForm } from "./InlineForm";
import { boardUtils as S } from "@fabianrguez/kanban-core";
import { cn } from "./utils";
import { defaultLabels } from "@fabianrguez/kanban-core";
import { LabelsContext, useLabels } from "./labels";
import type { Board as BoardData, KanbanBoardProps } from "./types";

interface DragInfo {
  type: "card" | "column";
  id: string;
  fromColumnId: string;
  fromIndex: number;
}

export function KanbanBoard({ labels: labelsProp, ...rest }: KanbanBoardProps) {
  const merged = { ...defaultLabels, ...labelsProp };
  return (
    <LabelsContext.Provider value={merged}>
      <Board {...rest} />
    </LabelsContext.Provider>
  );
}

function Board(props: Omit<KanbanBoardProps, "labels">) {
  const labels = useLabels();
  const {
    board: boardProp, defaultBoard, storage, onStorageError, onChange,
    className, classNames = {},
    allowAddCard = false, allowAddColumn = false, allowEdit = false, allowRemove = false, disableDrag = false,
  } = props;

  const [board, setBoard] = useBoardState({ board: boardProp, defaultBoard, storage, onStorageError, onChange });
  const [draft, setDraft] = useState<BoardData | null>(null);
  const [drag, setDrag] = useState<DragInfo | null>(null);
  const [addingColumn, setAddingColumn] = useState(false);
  const dragRef = useRef<DragInfo | null>(null);

  const view = draft ?? board;

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const shared: Shared = {
    renderCard: props.renderCard,
    renderColumnHeader: props.renderColumnHeader,
    renderEmptyColumn: props.renderEmptyColumn,
    renderAddCard: props.renderAddCard,
    classNames, allowAddCard, allowEdit, allowRemove, disableDrag,
    cardActions: (card, column) => ({
      update: (patch) => {
        setBoard(S.updateCard(board, card.id, patch));
        props.onCardEdit?.({ ...card, ...patch }, column.id);
      },
      remove: () => {
        setBoard(S.removeCard(board, card.id));
        props.onCardRemove?.(card, column.id);
      },
    }),
    columnActions: (column) => ({
      rename: (title) => {
        setBoard(S.updateColumn(board, column.id, { title }));
        props.onColumnEdit?.({ ...column, title });
      },
      remove: () => {
        setBoard(S.removeColumn(board, column.id));
        props.onColumnRemove?.(column);
      },
      addCard: (input) => {
        const next = S.addCard(board, column.id, input);
        setBoard(next);
        const added = next.columns.find((c) => c.id === column.id)!.cards.at(-1)!;
        props.onCardAdd?.(added, column.id);
      },
    }),
  };

  const onDragStart = ({ active }: DragStartEvent) => {
    const type = active.data.current?.type as "card" | "column";
    const id = String(active.id);
    const info: DragInfo =
      type === "column"
        ? { type, id, fromColumnId: id, fromIndex: board.columns.findIndex((c) => c.id === id) }
        : (() => {
            const col = S.findColumnByCard(board, id)!;
            return { type, id, fromColumnId: col.id, fromIndex: col.cards.findIndex((c) => c.id === id) };
          })();
    dragRef.current = info;
    setDrag(info);
    setDraft(board);
  };

  // Resuelve la columna y el índice de destino para una tarjeta arrastrada.
  const resolveTarget = (b: BoardData, overId: string) => {
    const col = b.columns.find((c) => c.id === overId);
    if (col) return { columnId: col.id, index: col.cards.length };
    const owner = S.findColumnByCard(b, overId);
    if (!owner) return null;
    return { columnId: owner.id, index: owner.cards.findIndex((c) => c.id === overId) };
  };

  const onDragOver = ({ active, over }: DragOverEvent) => {
    const info = dragRef.current;
    if (!over || !draft || info?.type !== "card") return;
    const target = resolveTarget(draft, String(over.id));
    const current = S.findColumnByCard(draft, String(active.id));
    if (!target || !current || current.id === target.columnId) return;
    setDraft(S.moveCard(draft, String(active.id), target.columnId, target.index));
  };

  const finish = () => {
    dragRef.current = null;
    setDrag(null);
    setDraft(null);
  };

  const onDragEnd = ({ active, over }: DragEndEvent) => {
    const info = dragRef.current;
    if (!info || !draft) return finish();
    let next = draft;

    if (over) {
      const overId = String(over.id);
      if (info.type === "column") {
        const overColId = next.columns.some((c) => c.id === overId)
          ? overId
          : S.findColumnByCard(next, overId)?.id;
        const toIndex = next.columns.findIndex((c) => c.id === overColId);
        if (toIndex !== -1) next = S.moveColumn(next, info.id, toIndex);
      } else {
        const target = resolveTarget(next, overId);
        if (target && overId !== String(active.id)) {
          next = S.moveCard(next, info.id, target.columnId, target.index);
        }
      }
    }

    if (next !== board) {
      setBoard(next);
      if (info.type === "column") {
        const toIndex = next.columns.findIndex((c) => c.id === info.id);
        if (toIndex !== info.fromIndex) {
          props.onColumnMove?.({ column: next.columns[toIndex], fromIndex: info.fromIndex, toIndex });
        }
      } else {
        const col = S.findColumnByCard(next, info.id)!;
        const toIndex = col.cards.findIndex((c) => c.id === info.id);
        if (col.id !== info.fromColumnId || toIndex !== info.fromIndex) {
          props.onCardMove?.({
            card: col.cards[toIndex], fromColumnId: info.fromColumnId, toColumnId: col.id, toIndex,
          });
        }
      }
    }
    finish();
  };

  const activeCard = drag?.type === "card" ? S.findColumnByCard(view, drag.id) : undefined;
  const activeColumn = drag?.type === "column" ? view.columns.find((c) => c.id === drag.id) : undefined;

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={onDragStart}
      onDragOver={onDragOver}
      onDragEnd={onDragEnd}
      onDragCancel={finish}
    >
      <div className={cn("flex items-start gap-4 overflow-x-auto p-4", className, classNames.board)}>
        <SortableContext items={view.columns.map((c) => c.id)} strategy={horizontalListSortingStrategy}>
          {view.columns.map((column) => (
            <SortableColumn key={column.id} column={column} shared={shared} />
          ))}
        </SortableContext>

        {allowAddColumn && (
          <div className={cn("w-72 shrink-0", classNames.addColumn)}>
            {addingColumn ? (
              <div className="rounded-xl bg-slate-100 p-3">
                <InlineForm
                  ariaLabel={labels.newColumnTitle}
                  placeholder={labels.newColumnPlaceholder}
                  submitLabel={labels.add}
                  classNames={classNames}
                  onSubmit={(title) => {
                    const next = S.addColumn(board, { title });
                    setBoard(next);
                    props.onColumnAdd?.(next.columns.at(-1)!);
                    setAddingColumn(false);
                  }}
                  onCancel={() => setAddingColumn(false)}
                />
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setAddingColumn(true)}
                className="w-full rounded-xl border border-dashed border-slate-300 p-3 text-left text-sm text-slate-500 hover:bg-slate-100"
              >
                {labels.addColumn}
              </button>
            )}
          </div>
        )}
      </div>

      <DragOverlay>
        {activeCard && drag?.type === "card" ? (
          <div className={cardShellClass(classNames, "cursor-grabbing shadow-xl")}>
            <CardContent
              card={activeCard.cards.find((c) => c.id === drag.id)!}
              column={activeCard}
              shared={shared}
              isOverlay
            />
          </div>
        ) : activeColumn ? (
          <ColumnOverlay column={activeColumn} shared={shared} />
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}
