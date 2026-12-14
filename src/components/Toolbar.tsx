"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { Query } from "@/lib/filter";

type Props = { query: Query; basePath: string; categories: string[]; locations: string[]; events?: { id: string; name: string }[] };

export default function Toolbar({ query, basePath, categories, locations, events }: Props) {
  const router = useRouter();
  const [q, setQ] = useState(query.q ?? "");
  const first = useRef(true);

  // Any change resets to page 1; replace() keeps typing out of the back-button history.
  const go = (patch: Partial<Query>, replace = false) => {
    const params = new URLSearchParams();
    for (const [k, v] of Object.entries({ ...query, ...patch, page: undefined })) if (v) params.set(k, v);
    const url = params.size ? `${basePath}?${params}` : basePath;
    if (replace) router.replace(url, { scroll: false });
    else router.push(url, { scroll: false });
  };

  useEffect(() => {
    if (first.current) { first.current = false; return; }
    const t = setTimeout(() => go({ q: q.trim() }, true), 250);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);

  const selects: { key: keyof Query; label: string; all: string; value?: string; options: string[][] }[] = [
    ...(events ? [{ key: "event" as const, label: "Event", all: "All events", value: query.event, options: [["general", "General (no event)"], ...events.map((e) => [e.id, e.name])] }] : []),
    { key: "category", label: "Category", all: "All categories", value: query.category, options: categories.map((c) => [c, c]) },
    { key: "location", label: "Location", all: "All locations", value: query.location, options: locations.map((l) => [l, l]) },
    { key: "stock", label: "Stock", all: "Any stock", value: query.stock, options: [["in", "In stock"], ["out", "Out of stock"]] },
  ];

  return (
    <div className="flex flex-col gap-3 md:flex-row">
      <label className="relative flex-1">
        <span className="sr-only">Search items</span>
        <svg aria-hidden className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" width="16" height="16" viewBox="0 0 16 16" fill="none">
          <circle cx="7" cy="7" r="5.25" stroke="currentColor" strokeWidth="1.5" />
          <path d="m11 11 3.5 3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search name, location, notes…"
          className="field pl-10"
          enterKeyHint="search"
        />
      </label>
      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 [scrollbar-width:none] sm:-mx-6 sm:px-6 md:mx-0 md:overflow-visible md:px-0">
        {selects.map((s) => (
          <label key={s.key} className="shrink-0">
            <span className="sr-only">{s.label}</span>
            <select
              value={s.value ?? ""}
              onChange={(e) => go({ [s.key]: e.target.value })}
              className={`field w-auto cursor-pointer pr-8 md:w-40 ${s.value ? "border-accent text-accent" : ""}`}
            >
              <option value="">{s.all}</option>
              {s.options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
          </label>
        ))}
      </div>
    </div>
  );
}
