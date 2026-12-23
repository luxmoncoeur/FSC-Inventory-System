"use client";

import { createContext, useContext, useState, useTransition } from "react";
import { deleteItems } from "@/app/actions";

const Selection = createContext<{ selected: Set<string>; toggle: (id: string) => void; pending: boolean } | null>(null);

/** Tick several items, delete them in one go. `ids` = every item matching the current filters, on all pages. */
export default function BulkDelete({ ids, children }: { ids: string[]; children: React.ReactNode }) {
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  // Only what the current filters match, so a hidden item is never deleted by surprise.
  const chosen = ids.filter((id) => selected.has(id));

  const toggle = (id: string) => setSelected((prev) => {
    const next = new Set(prev);
    if (!next.delete(id)) next.add(id);
    return next;
  });

  const remove = () => {
    if (!confirm(`Delete ${chosen.length} ${chosen.length === 1 ? "item" : "items"}? This can’t be undone.`)) return;
    setError("");
    start(async () => {
      const message = await deleteItems(chosen).catch(() => "Couldn’t reach the server. Please try again.");
      if (message) setError(message);
      else setSelected(new Set());
    });
  };

  return (
    <Selection value={{ selected, toggle, pending }}>
      {children}
      {error && <p role="alert" className="text-sm text-danger">{error}</p>}
      {chosen.length > 0 && (
        <div className="card sticky bottom-[calc(5rem+env(safe-area-inset-bottom))] z-20 flex flex-wrap items-center justify-between gap-2 p-3 text-sm shadow-lg md:bottom-4">
          <span className="font-medium tabular-nums" aria-live="polite">{chosen.length} selected</span>
          <span className="flex flex-wrap items-center gap-2">
            {chosen.length < ids.length && (
              <button type="button" disabled={pending} onClick={() => setSelected(new Set(ids))} className="btn h-10 border border-line bg-surface text-sm hover:bg-line/40">
                Select all {ids.length}
              </button>
            )}
            <button type="button" disabled={pending} onClick={() => setSelected(new Set())} className="btn h-10 border border-line bg-surface text-sm hover:bg-line/40">Clear</button>
            <button type="button" disabled={pending} onClick={remove} className="btn h-10 border border-line bg-surface text-sm text-danger hover:bg-danger/5">
              {pending ? "Deleting…" : `Delete ${chosen.length}`}
            </button>
          </span>
        </div>
      )}
    </Selection>
  );
}

export function SelectItem({ id, name, className = "" }: { id: string; name: string; className?: string }) {
  const { selected, toggle, pending } = useContext(Selection)!;
  return (
    <label className={`flex size-10 shrink-0 cursor-pointer items-center justify-center ${className}`}>
      <input type="checkbox" aria-label={`Select ${name}`} checked={selected.has(id)} disabled={pending} onChange={() => toggle(id)} className="size-5 cursor-pointer accent-accent" />
    </label>
  );
}
