"use client";

import { useOptimistic, useTransition } from "react";
import { setItemStatus } from "@/app/actions";

const STATUSES = ["TO REQUEST", "REQUESTED", "TO BUY", "TO PRINT", "TO CREATE", "TO MAKE", "TO RENT", "HAVE", "COMPLETE"];
const DONE = new Set(["HAVE", "COMPLETE"]);

/** Change an item's status in place, without opening the edit form. */
export default function StatusSelect({ id, status }: { id: string; status: string }) {
  const [pending, start] = useTransition();
  const [value, setValue] = useOptimistic(status);
  // Keep imported combos like "HAVE, TO BUY" selectable until someone changes them.
  const options = status && !STATUSES.includes(status) ? [status, ...STATUSES] : STATUSES;

  return (
    <label className="shrink-0">
      <span className="sr-only">Status</span>
      <select
        value={value}
        disabled={pending}
        onChange={(e) => {
          const next = e.target.value;
          start(async () => { setValue(next); await setItemStatus(id, next); });
        }}
        className={`h-8 w-full max-w-44 cursor-pointer truncate rounded-lg border px-2 text-xs font-medium ${
          DONE.has(value) ? "border-accent/50 bg-accent/10 text-accent" : value ? "border-gold/40 bg-gold/10 text-gold" : "border-line bg-surface text-muted"
        }`}
      >
        <option value="">No status</option>
        {options.map((s) => <option key={s} value={s}>{s}</option>)}
      </select>
    </label>
  );
}
