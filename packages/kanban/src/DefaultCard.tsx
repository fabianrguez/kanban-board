import { useState } from "react";
import { InlineForm } from "./InlineForm";
import { cn } from "./utils";
import { useLabels } from "./labels";
import type { CardRenderContext } from "./types";

export function DefaultCard({
  ctx,
  allowEdit,
  allowRemove,
}: {
  ctx: CardRenderContext;
  allowEdit: boolean;
  allowRemove: boolean;
}) {
  const { card, actions, classNames } = ctx;
  const labels = useLabels();
  const [editing, setEditing] = useState(false);

  if (editing) {
    return (
      <InlineForm
        ariaLabel={labels.cardTitle}
        initialValue={card.title}
        classNames={classNames}
        onSubmit={(title) => {
          actions.update({ title });
          setEditing(false);
        }}
        onCancel={() => setEditing(false)}
      />
    );
  }
  return (
    <div className="flex items-start justify-between gap-2">
      <div className="min-w-0">
        <p className={cn("break-words text-sm font-medium text-slate-900", classNames.cardTitle)}>{card.title}</p>
        {card.description && (
          <p className={cn("mt-1 text-xs text-slate-500", classNames.cardDescription)}>{card.description}</p>
        )}
      </div>
      {(allowEdit || allowRemove) && !ctx.isOverlay && (
        <div className="flex shrink-0 gap-1">
          {allowEdit && (
            <button
              type="button"
              aria-label={labels.editCard(card.title)}
              onClick={() => setEditing(true)}
              className={cn("rounded px-1 text-xs text-slate-500 hover:bg-slate-100", classNames.button)}
            >
              ✎
            </button>
          )}
          {allowRemove && (
            <button
              type="button"
              aria-label={labels.removeCard(card.title)}
              onClick={actions.remove}
              className={cn("rounded px-1 text-xs text-slate-500 hover:bg-red-100 hover:text-red-600", classNames.button)}
            >
              ✕
            </button>
          )}
        </div>
      )}
    </div>
  );
}
