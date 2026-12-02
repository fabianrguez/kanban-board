import { useState, type ReactNode, type CSSProperties } from "react";
import { SortableContext, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { InlineForm } from "./InlineForm";
import { DefaultCard } from "./DefaultCard";
import { cn } from "./utils";
import { useLabels } from "./labels";
import type {
  Card, CardRenderContext, ClassNames, Column, ColumnActions, KanbanBoardProps,
} from "./types";

type Shared = Pick<
  KanbanBoardProps,
  "renderCard" | "renderColumnHeader" | "renderEmptyColumn" | "renderAddCard"
> & {
  classNames: ClassNames;
  allowAddCard: boolean;
  allowEdit: boolean;
  allowRemove: boolean;
  disableDrag: boolean;
  cardActions: (card: Card, column: Column) => CardRenderContext["actions"];
  columnActions: (column: Column) => ColumnActions;
};

export function CardContent({ card, column, shared, isDragging = false, isOverlay = false }: {
  card: Card; column: Column; shared: Shared; isDragging?: boolean; isOverlay?: boolean;
}) {
  const ctx: CardRenderContext = {
    card, column, isDragging, isOverlay,
    actions: shared.cardActions(card, column),
    classNames: shared.classNames,
  };
  return shared.renderCard ? (
    <>{shared.renderCard(ctx)}</>
  ) : (
    <DefaultCard ctx={ctx} allowEdit={shared.allowEdit} allowRemove={shared.allowRemove} />
  );
}

export function cardShellClass(classNames: ClassNames, extra?: string) {
  return cn(
    "rounded-lg border border-slate-200 bg-white p-3 shadow-sm",
    extra,
    classNames.card,
  );
}

function SortableCard({ card, column, shared }: { card: Card; column: Column; shared: Shared }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: card.id,
    data: { type: "card" },
    disabled: shared.disableDrag,
  });
  const style: CSSProperties = { transform: CSS.Transform.toString(transform), transition };
  return (
    <div
      ref={setNodeRef}
      style={style}
      data-card-id={card.id}
      data-dragging={isDragging || undefined}
      className={cardShellClass(shared.classNames, cn(!shared.disableDrag && "cursor-grab touch-manipulation", isDragging && "opacity-40"))}
      {...attributes}
      {...listeners}
    >
      <CardContent card={card} column={column} shared={shared} isDragging={isDragging} />
    </div>
  );
}

function AddCard({ column, shared }: { column: Column; shared: Shared }) {
  const labels = useLabels();
  const [open, setOpen] = useState(false);
  const actions = shared.columnActions(column);
  if (shared.renderAddCard) {
    return <>{shared.renderAddCard({ column, addCard: actions.addCard, classNames: shared.classNames })}</>;
  }
  if (open) {
    return (
      <InlineForm
        ariaLabel={labels.newCardTitle}
        placeholder={labels.newCardPlaceholder}
        submitLabel={labels.add}
        classNames={shared.classNames}
        onSubmit={(title) => {
          actions.addCard({ title });
          setOpen(false);
        }}
        onCancel={() => setOpen(false)}
      />
    );
  }
  return (
    <button
      type="button"
      onClick={() => setOpen(true)}
      className={cn("w-full rounded-md px-2 py-1 text-left text-sm text-slate-500 hover:bg-slate-200", shared.classNames.addCard)}
    >
      {labels.addCard}
    </button>
  );
}

function DefaultHeader({ column, shared }: { column: Column; shared: Shared }) {
  const labels = useLabels();
  const [editing, setEditing] = useState(false);
  const actions = shared.columnActions(column);
  const { classNames } = shared;
  if (editing) {
    return (
      <InlineForm
        ariaLabel={labels.columnTitle}
        initialValue={column.title}
        classNames={classNames}
        onSubmit={(t) => {
          actions.rename(t);
          setEditing(false);
        }}
        onCancel={() => setEditing(false)}
      />
    );
  }
  return (
    <div className="flex items-center justify-between gap-2">
      <h3 className={cn("truncate text-sm font-semibold text-slate-700", classNames.columnTitle)}>
        {column.title}
        <span className="ml-2 rounded-full bg-slate-200 px-2 text-xs font-normal text-slate-600">
          {column.cards.length}
        </span>
      </h3>
      <div className="flex gap-1">
        {shared.allowEdit && (
          <button
            type="button"
            aria-label={labels.renameColumn(column.title)}
            onClick={() => setEditing(true)}
            className={cn("rounded px-1 text-xs text-slate-500 hover:bg-slate-200", classNames.button)}
          >
            ✎
          </button>
        )}
        {shared.allowRemove && (
          <button
            type="button"
            aria-label={labels.removeColumn(column.title)}
            onClick={actions.remove}
            className={cn("rounded px-1 text-xs text-slate-500 hover:bg-red-100 hover:text-red-600", classNames.button)}
          >
            ✕
          </button>
        )}
      </div>
    </div>
  );
}

export function ColumnShell({ column, shared, children, header }: {
  column: Column; shared: Shared; children: ReactNode; header: ReactNode;
}) {
  return (
    <>
      <div className={cn("px-1 pb-2", shared.classNames.columnHeader)}>{header}</div>
      <div className={cn("flex min-h-8 flex-1 flex-col gap-2", shared.classNames.columnBody)}>{children}</div>
      {shared.allowAddCard && (
        <div className="pt-2">
          <AddCard column={column} shared={shared} />
        </div>
      )}
    </>
  );
}

export const columnShellClass = (classNames: ClassNames, extra?: string) =>
  cn("flex w-72 shrink-0 flex-col rounded-xl bg-slate-100 p-3", extra, classNames.column);

export function SortableColumn({ column, shared }: { column: Column; shared: Shared }) {
  const labels = useLabels();
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } =
    useSortable({ id: column.id, data: { type: "column" }, disabled: shared.disableDrag });
  const style: CSSProperties = { transform: CSS.Transform.toString(transform), transition };
  const actions = shared.columnActions(column);
  const header = shared.renderColumnHeader ? (
    shared.renderColumnHeader({ column, actions, classNames: shared.classNames })
  ) : (
    <DefaultHeader column={column} shared={shared} />
  );
  return (
    <section
      ref={setNodeRef}
      style={style}
      data-column-id={column.id}
      data-dragging={isDragging || undefined}
      aria-label={column.title}
      className={columnShellClass(shared.classNames, isDragging ? "opacity-40" : undefined)}
      {...attributes}
    >
      <ColumnShell
        column={column}
        shared={shared}
        header={
          <div
            ref={setActivatorNodeRef}
            className={cn(!shared.disableDrag && "cursor-grab touch-manipulation")}
            {...listeners}
          >
            {header}
          </div>
        }
      >
        <SortableContext items={column.cards.map((c) => c.id)} strategy={verticalListSortingStrategy}>
          {column.cards.map((card) => (
            <SortableCard key={card.id} card={card} column={column} shared={shared} />
          ))}
        </SortableContext>
        {column.cards.length === 0 &&
          (shared.renderEmptyColumn ? (
            shared.renderEmptyColumn(column)
          ) : (
            <p className="rounded-md border border-dashed border-slate-300 py-4 text-center text-xs text-slate-400">
              {labels.emptyColumn}
            </p>
          ))}
      </ColumnShell>
    </section>
  );
}

export function ColumnOverlay({ column, shared }: { column: Column; shared: Shared }) {
  return (
    <section className={columnShellClass(shared.classNames, "shadow-xl")}>
      <ColumnShell
        column={column}
        shared={{ ...shared, allowAddCard: false }}
        header={<DefaultHeader column={column} shared={{ ...shared, allowEdit: false, allowRemove: false }} />}
      >
        {column.cards.map((card) => (
          <div key={card.id} className={cardShellClass(shared.classNames)}>
            <CardContent card={card} column={column} shared={shared} isOverlay />
          </div>
        ))}
      </ColumnShell>
    </section>
  );
}

export type { Shared };
