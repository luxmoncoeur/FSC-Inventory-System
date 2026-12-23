import Link from "next/link";
import BulkDelete, { SelectItem } from "@/components/BulkDelete";
import Toolbar from "@/components/Toolbar";
import ItemImage, { StockBadge } from "@/components/ItemImage";
import StatusSelect from "@/components/StatusSelect";
import { filterItems, unique, type Query } from "@/lib/filter";
import type { Item } from "@/lib/store";

export const QUERY_KEYS = ["q", "event", "category", "location", "stock", "page", "view"] as const;

export function readQuery(sp: Record<string, string | string[] | undefined>): Query {
  return Object.fromEntries(QUERY_KEYS.map((k) => [k, typeof sp[k] === "string" ? sp[k] : undefined]));
}

type Props = {
  all: Item[]; // items in scope (whole inventory, or one event)
  query: Query;
  basePath: string;
  addHref: string;
  events?: { id: string; name: string }[]; // given on the all-items view: enables the Event filter + labels
};

/** Searchable, filterable, paginated item grid shared by /inventory and /events/[id]. */
export default function InventoryView({ all, query, basePath, addHref, events }: Props) {
  const { items, ids, total, page, pages } = filterItems(all, query);
  const filtered = Boolean(query.q || query.event || query.category || query.location || query.stock);
  const eventName = events && Object.fromEntries(events.map((e) => [e.id, e.name]));

  const view = query.view === "list" || query.view === "lg" ? query.view : "md";

  const href = (patch: Partial<Query>) => {
    const params = new URLSearchParams();
    for (const [k, v] of Object.entries({ ...query, ...patch })) if (v) params.set(k, v);
    return params.size ? `${basePath}?${params}` : basePath;
  };
  const pageHref = (p: number) => href({ page: p > 1 ? String(p) : undefined });
  const clearHref = view === "md" ? basePath : `${basePath}?view=${view}`;

  return (
    <div className="flex flex-col gap-6">
      {all.length > 0 && (
        <Toolbar
          query={query}
          basePath={basePath}
          categories={unique(all.map((i) => i.category))}
          locations={unique(all.map((i) => i.location))}
          events={events}
        />
      )}

      {all.length > 0 && (
        <div className="-mt-2 flex items-center justify-between gap-3 text-sm">
          <span className="flex items-center gap-3">
            {filtered && (
              <>
                <span className="text-muted" aria-live="polite">{total} {total === 1 ? "result" : "results"}</span>
                <Link href={clearHref} className="font-medium text-accent hover:underline">Clear filters</Link>
              </>
            )}
          </span>
          <nav aria-label="View" className="flex shrink-0 rounded-xl border border-line bg-surface p-0.5">
            {VIEWS.map((v) => (
              <Link
                key={v.id}
                href={href({ view: v.id === "md" ? undefined : v.id })}
                scroll={false}
                aria-label={v.label}
                title={v.label}
                aria-current={view === v.id ? "true" : undefined}
                className={`flex size-8 items-center justify-center rounded-lg ${view === v.id ? "bg-line/70 text-ink" : "text-muted hover:text-ink"}`}
              >
                <svg aria-hidden width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">{v.icon}</svg>
              </Link>
            ))}
          </nav>
        </div>
      )}

      {items.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-line px-6 py-20 text-center">
          <p className="text-lg font-semibold">{all.length === 0 ? "No items yet" : "No matching items"}</p>
          <p className="max-w-sm text-muted">
            {all.length === 0 ? "Add your first item with a photo, location and quantity." : "Try a different search or clear the filters."}
          </p>
          {all.length === 0 ? (
            <Link href={addHref} className="btn mt-2 btn-primary">Add item</Link>
          ) : (
            <Link href={clearHref} className="btn mt-2 border border-line bg-surface hover:bg-line/40">Clear filters</Link>
          )}
        </div>
      ) : (
        <BulkDelete ids={ids}>{view === "list" ? (
          <ul className="card flex flex-col divide-y divide-line overflow-hidden">
            {items.map((item) => (
              <li key={item.id} className="flex items-center gap-3 px-3 py-2.5 sm:px-4">
                <SelectItem id={item.id} name={item.name} className="-mx-2" />
                <Link href={`/items/${item.id}`} className="group flex min-w-0 flex-1 items-center gap-3">
                  <span className="relative size-12 shrink-0 overflow-hidden rounded-lg border border-line">
                    <ItemImage image={item.image} name={item.name} sizes="48px" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[15px] font-medium group-hover:text-accent">{item.name}</span>
                    <span className="block truncate text-[13px] text-muted">
                      {[item.location, item.category, eventName && item.eventId && eventName[item.eventId]].filter(Boolean).join(" · ")}
                    </span>
                  </span>
                </Link>
                <StatusSelect id={item.id} status={item.status} />
                <span className={`hidden w-14 shrink-0 text-right text-sm tabular-nums sm:block ${item.quantity === 0 ? "text-danger" : "text-muted"}`}>
                  {item.quantity === 0 ? "Out" : `×${item.quantity}`}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <ul className={view === "lg" ? "grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3" : "grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4"}>
            {items.map((item, idx) => (
              <li key={item.id} className="card relative flex flex-col overflow-hidden transition-colors hover:border-gold/40">
                <SelectItem id={item.id} name={item.name} className="absolute left-2 top-2 z-10 rounded-xl border border-line bg-surface/90" />
                <Link href={`/items/${item.id}`} className="group flex flex-1 flex-col focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-accent/25">
                  <div className="relative aspect-[4/3]">
                    <ItemImage
                      image={item.image}
                      name={item.name}
                      sizes={view === "lg" ? "(min-width:1024px) 380px, (min-width:640px) 50vw, 100vw" : "(min-width:1024px) 280px, (min-width:768px) 33vw, 50vw"}
                      priority={idx < 4}
                    />
                  </div>
                  <div className={`flex flex-1 flex-col gap-1.5 ${view === "lg" ? "p-4 sm:p-5" : "p-3 sm:p-4"}`}>
                    <h2 className={`line-clamp-2 font-semibold leading-snug ${view === "lg" ? "text-lg" : "text-[15px]"}`}>{item.name}</h2>
                    <p className="flex items-center gap-1 truncate text-[13px] text-muted">
                      <svg aria-hidden width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="shrink-0">
                        <path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21Z" /><circle cx="12" cy="9.5" r="2.5" />
                      </svg>
                      <span className="truncate">{item.location}</span>
                    </p>
                    {eventName && item.eventId && eventName[item.eventId] && (
                      <p className="truncate text-[12px] font-medium text-gold">{eventName[item.eventId]}</p>
                    )}
                    {item.description && (
                      <p className={view === "lg" ? "line-clamp-3 text-[14px] text-muted" : "hidden line-clamp-2 text-[13px] text-muted sm:block"}>{item.description}</p>
                    )}
                    <div className="mt-auto pt-1.5"><StockBadge quantity={item.quantity} /></div>
                  </div>
                </Link>
                <div className={view === "lg" ? "px-4 pb-4 sm:px-5 sm:pb-5" : "px-3 pb-3 sm:px-4 sm:pb-4"}>
                  <StatusSelect id={item.id} status={item.status} />
                </div>
              </li>
            ))}
          </ul>
        )}</BulkDelete>
      )}

      {pages > 1 && (
        <nav aria-label="Pagination" className="flex items-center justify-between gap-3 border-t border-line pt-5">
          <PageLink href={pageHref(page - 1)} disabled={page === 1}>Previous</PageLink>
          <span className="text-sm tabular-nums text-muted">Page {page} of {pages}</span>
          <PageLink href={pageHref(page + 1)} disabled={page === pages}>Next</PageLink>
        </nav>
      )}
    </div>
  );
}

const VIEWS = [
  { id: "list", label: "List", icon: <path d="M2.5 4h11M2.5 8h11M2.5 12h11" strokeLinecap="round" /> },
  { id: "md", label: "Grid", icon: <><rect x="2" y="2" width="5" height="5" rx="1" /><rect x="9" y="2" width="5" height="5" rx="1" /><rect x="2" y="9" width="5" height="5" rx="1" /><rect x="9" y="9" width="5" height="5" rx="1" /></> },
  { id: "lg", label: "Large grid", icon: <><rect x="2" y="2" width="12" height="5.5" rx="1" /><rect x="2" y="9.5" width="12" height="4.5" rx="1" /></> },
];

function PageLink({ href, disabled, children }: { href: string; disabled: boolean; children: React.ReactNode }) {
  const cls = "btn h-10 border border-line bg-surface text-sm";
  return disabled ? (
    <span className={`${cls} opacity-40`} aria-disabled>{children}</span>
  ) : (
    <Link href={href} className={`${cls} hover:bg-line/40`}>{children}</Link>
  );
}
