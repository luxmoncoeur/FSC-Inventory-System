import Link from "next/link";
import Toolbar from "@/components/Toolbar";
import ItemImage, { StockBadge } from "@/components/ItemImage";
import { filterItems, unique, type Query } from "@/lib/filter";
import type { Item } from "@/lib/store";

export const QUERY_KEYS = ["q", "event", "category", "location", "stock", "page"] as const;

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
  const { items, total, page, pages } = filterItems(all, query);
  const filtered = Boolean(query.q || query.event || query.category || query.location || query.stock);
  const eventName = events && Object.fromEntries(events.map((e) => [e.id, e.name]));

  const pageHref = (p: number) => {
    const params = new URLSearchParams();
    for (const [k, v] of Object.entries({ ...query, page: p > 1 ? String(p) : undefined })) if (v) params.set(k, v);
    return params.size ? `${basePath}?${params}` : basePath;
  };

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

      {filtered && (
        <div className="-mt-2 flex items-center justify-between text-sm">
          <span className="text-muted" aria-live="polite">{total} {total === 1 ? "result" : "results"}</span>
          <Link href={basePath} className="font-medium text-accent hover:underline">Clear filters</Link>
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
            <Link href={basePath} className="btn mt-2 border border-line bg-surface hover:bg-line/40">Clear filters</Link>
          )}
        </div>
      ) : (
        <ul className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
          {items.map((item, idx) => (
            <li key={item.id}>
              <Link
                href={`/items/${item.id}`}
                className="card group flex h-full flex-col overflow-hidden transition-colors hover:border-gold/40 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-accent/25"
              >
                <div className="relative aspect-[4/3]">
                  <ItemImage image={item.image} name={item.name} sizes="(min-width:1024px) 280px, (min-width:768px) 33vw, 50vw" priority={idx < 4} />
                </div>
                <div className="flex flex-1 flex-col gap-1.5 p-3 sm:p-4">
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="line-clamp-2 text-[15px] font-semibold leading-snug">{item.name}</h2>
                  </div>
                  <p className="flex items-center gap-1 truncate text-[13px] text-muted">
                    <svg aria-hidden width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="shrink-0">
                      <path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21Z" /><circle cx="12" cy="9.5" r="2.5" />
                    </svg>
                    <span className="truncate">{item.location}</span>
                  </p>
                  {eventName && item.eventId && eventName[item.eventId] && (
                    <p className="truncate text-[12px] font-medium text-gold">{eventName[item.eventId]}</p>
                  )}
                  {item.description && <p className="hidden line-clamp-2 text-[13px] text-muted sm:block">{item.description}</p>}
                  <div className="mt-auto pt-1.5"><StockBadge quantity={item.quantity} /></div>
                </div>
              </Link>
            </li>
          ))}
        </ul>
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

function PageLink({ href, disabled, children }: { href: string; disabled: boolean; children: React.ReactNode }) {
  const cls = "btn h-10 border border-line bg-surface text-sm";
  return disabled ? (
    <span className={`${cls} opacity-40`} aria-disabled>{children}</span>
  ) : (
    <Link href={href} className={`${cls} hover:bg-line/40`}>{children}</Link>
  );
}
