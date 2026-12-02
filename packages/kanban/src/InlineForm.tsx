import { useState, type KeyboardEvent } from "react";
import { cn } from "./utils";
import { useLabels } from "./labels";
import type { ClassNames } from "./types";

interface Props {
  initialValue?: string;
  placeholder?: string;
  submitLabel?: string;
  ariaLabel: string;
  onSubmit: (value: string) => void;
  onCancel: () => void;
  classNames: ClassNames;
}

export function InlineForm({ initialValue = "", placeholder, submitLabel, ariaLabel, onSubmit, onCancel, classNames }: Props) {
  const labels = useLabels();
  const [value, setValue] = useState(initialValue);
  const submit = () => {
    const v = value.trim();
    if (v) onSubmit(v);
    else onCancel();
  };
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === "Enter") submit();
    if (e.key === "Escape") onCancel();
  };
  return (
    <div className="flex flex-col gap-2">
      <input
        autoFocus
        aria-label={ariaLabel}
        value={value}
        placeholder={placeholder}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={onKeyDown}
        className={cn(
          "w-full rounded-md border border-slate-300 bg-white px-2 py-1 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500",
          classNames.input,
        )}
      />
      <div className="flex gap-2">
        <button
          type="button"
          onClick={submit}
          className={cn("rounded-md bg-indigo-600 px-2 py-1 text-xs font-medium text-white hover:bg-indigo-500", classNames.button)}
        >
          {submitLabel ?? labels.save}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className={cn("rounded-md px-2 py-1 text-xs text-slate-600 hover:bg-slate-200", classNames.button)}
        >
          {labels.cancel}
        </button>
      </div>
    </div>
  );
}
