"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { filterItems } from "@/lib/filter";
import type { Db } from "@/lib/store";

type Result = { key: string; label: string; sub?: string; href: string; group: string };

const ACTIONS: Result[] = [
  { key: "a-dash", label: "Go to Dashboard", href: "/", group: "Actions" },
  { key: "a-inv", label: "Go to All inventory", href: "/inventory", group: "Actions" },
  { key: "a-gen", label: "Go to General inventory", href: "/general", group: "Actions" },
  { key: "a-add", label: "Add item", href: "/items/new", group: "Actions" },
  { key: "a-event", label: "New event", href: "/events/new", group: "Actions" },
  { key: "a-out", label: "Show out of stock", href: "/inventory?stock=out", group: "Actions" },
];

export default function CommandMenu() {
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const [q, setQ] = useState("");
  const [db, setDb] = useState<Db>({ items: [], events: [] });
  const [sel, setSel] = useState(0);
  const isMac = useSyncExternalStore(() => () => {}, () => /Mac|iPhone|iPad/.test(navigator.platform), () => true);

  const open = () => {
    setQ(""); setSel(0);
    dialog.current?.showModal();
    // Refetch on every open so the list reflects edits made since.
    fetch("/api/search").then((r) => r.json()).then(setDb).catch(() => {});
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key?.toLowerCase() === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        if (dialog.current?.open) dialog.current.close(); else open();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const term = q.trim().toLowerCase();
  const eventName = Object.fromEntries(db.events.map((e) => [e.id, e.name]));
  const results: Result[] = [
    ...db.events
      .filter((e) => term.split(/\s+/).every((t) => `${e.name} ${e.description}`.toLowerCase().includes(t)))
      .slice(0, 4)
      .map((e) => ({ key: e.id, label: e.name, sub: "Event", href: `/events/${e.id}`, group: "Events" })),
    ...filterItems(db.items, { q }).items.slice(0, 7).map((i) => ({
      key: i.id,
      label: i.name,
      sub: [i.location, (i.eventId && eventName[i.eventId]) || "General inventory", i.quantity === 0 ? "Out of stock" : `Qty ${i.quantity}`].join(" · "),
      href: `/items/${i.id}`,
      group: term ? "Items" : "Recent items",
    })),
    ...ACTIONS.filter((a) => a.label.toLowerCase().includes(term)),
  ];
  if (term) results.push({ key: "a-all", label: `Search inventory for “${q.trim()}”`, href: `/inventory?${new URLSearchParams({ q: q.trim() })}`, group: "Actions" });
  const current = Math.min(sel, results.length - 1);

  const go = (r?: Result) => {
    if (!r) return;
    dialog.current?.close();
    router.push(r.href);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") { e.preventDefault(); setSel((current + 1) % results.length); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setSel((current - 1 + results.length) % results.length); }
    else if (e.key === "Enter") { e.preventDefault(); go(results[current]); }
  };

  useEffect(() => {
    document.getElementById(`cmd-${current}`)?.scrollIntoView({ block: "nearest" });
  }, [current]);

  return (
    <>
      <button
        type="button"
        onClick={open}
        aria-label="Search"
        className="flex h-10 items-center gap-2 rounded-full border border-line bg-surface/70 px-3 text-sm text-muted transition-colors hover:text-ink sm:w-56 sm:px-3.5"
      >
        <svg aria-hidden width="16" height="16" viewBox="0 0 16 16" fill="none"><circle cx="7" cy="7" r="5.25" stroke="currentColor" strokeWidth="1.5" /><path d="m11 11 3.5 3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /></svg>
        <span className="hidden flex-1 text-left sm:inline">Search…</span>
        <kbd className="hidden rounded-md border border-line px-1.5 py-0.5 font-sans text-xs sm:inline">{isMac ? "⌘" : "Ctrl "}K</kbd>
      </button>

      <dialog
        ref={dialog}
        aria-label="Search and commands"
        onClick={(e) => { if (e.target === dialog.current) dialog.current.close(); }}
        className="m-0 mx-auto mt-[12vh] w-[calc(100%-2rem)] max-w-xl overflow-hidden rounded-2xl border border-line bg-surface p-0 text-ink shadow-2xl shadow-black/60 backdrop:bg-black/60 backdrop:backdrop-blur-sm"
      >
        <div className="flex items-center gap-3 border-b border-line px-4">
          <svg aria-hidden width="18" height="18" viewBox="0 0 16 16" fill="none" className="shrink-0 text-muted"><circle cx="7" cy="7" r="5.25" stroke="currentColor" strokeWidth="1.5" /><path d="m11 11 3.5 3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /></svg>
          <input
            autoFocus
            value={q}
            onChange={(e) => { setQ(e.target.value); setSel(0); }}
            onKeyDown={onKeyDown}
            placeholder="Search items or jump to…"
            role="combobox"
            aria-expanded
            aria-controls="cmd-list"
            aria-activedescendant={results.length ? `cmd-${current}` : undefined}
            className="h-14 flex-1 bg-transparent text-[16px] outline-none placeholder:text-muted"
          />
          <kbd className="hidden rounded-md border border-line px-1.5 py-0.5 text-xs text-muted sm:inline">Esc</kbd>
        </div>

        <ul id="cmd-list" role="listbox" className="max-h-[min(60vh,420px)] overflow-y-auto p-2">
          {results.length === 0 && <li className="px-3 py-8 text-center text-[15px] text-muted">No results</li>}
          {results.map((r, i) => (
            <li key={r.key} role="presentation">
              {(i === 0 || results[i - 1].group !== r.group) && (
                <p className="px-3 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-wider text-muted">{r.group}</p>
              )}
              <button
                id={`cmd-${i}`}
                role="option"
                aria-selected={i === current}
                tabIndex={-1}
                onMouseMove={() => setSel(i)}
                onClick={() => go(r)}
                className={`flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left ${i === current ? "bg-line text-ink" : "text-ink/90"}`}
              >
                <span className="min-w-0">
                  <span className="block truncate text-[15px] font-medium">{r.label}</span>
                  {r.sub && <span className="block truncate text-[13px] text-muted">{r.sub}</span>}
                </span>
                {i === current && <span aria-hidden className="shrink-0 text-xs text-muted">↵</span>}
              </button>
            </li>
          ))}
        </ul>
      </dialog>
    </>
  );
}
