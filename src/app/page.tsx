import Link from "next/link";
import EventCard from "@/components/EventCard";
import ItemImage from "@/components/ItemImage";
import { formatDate } from "@/lib/format";
import { getDb, type Item } from "@/lib/store";

export const dynamic = "force-dynamic"; // live counts

export default async function Dashboard() {
  const { items, events } = await getDb();
  const units = items.reduce((n, i) => n + i.quantity, 0);
  const out = items.filter((i) => i.quantity === 0);
  const byLocation = groupBy(items, (i) => i.location);
  const byCategory = groupBy(items, (i) => i.category || "Uncategorized");
  const recent = [...items].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).slice(0, 5);
  const general = items.filter((i) => !i.eventId);
  // Newest event first (by date, then by when it was created).
  const sortedEvents = [...events].sort((a, b) => (b.date || b.createdAt).localeCompare(a.date || a.createdAt));

  return (
    <div className="flex flex-col gap-12">
      <header>
        <p className="eyebrow text-gold">FAITH Student Council</p>
        <h1 className="text-brand display mt-2 text-5xl sm:text-7xl">Dashboard</h1>
      </header>

      {items.length > 0 && (
        <section aria-label="Summary" className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          <Stat label="Events" value={events.length} href="/#inventories" />
          <Stat label="Items" value={items.length} href="/inventory" />
          <Stat label="Total units" value={units} href="/inventory" />
          <Stat label="Out of stock" value={out.length} href="/inventory?stock=out" warn={out.length > 0} />
        </section>
      )}

      <section id="inventories" aria-labelledby="inv-h" className="scroll-mt-24">
        <div className="mb-4 flex items-baseline justify-between">
          <h2 id="inv-h" className="display text-3xl">Inventories</h2>
          <Link href="/events/new" className="text-sm font-medium text-accent hover:underline">New event</Link>
        </div>
        <ul className="grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
          <li><EventCard href="/general" title="General inventory" eyebrow="Council-owned" items={general.length} logo /></li>
          {sortedEvents.map((e) => (
            <li key={e.id}>
              <EventCard href={`/events/${e.id}`} title={e.name} eyebrow={formatDate(e.date) || "Event"} items={items.filter((i) => i.eventId === e.id).length} image={e.image} />
            </li>
          ))}
          <li>
            <Link
              href="/events/new"
              className="flex aspect-[16/10] flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-line text-muted transition-colors hover:border-accent hover:text-accent"
            >
              <svg aria-hidden width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M12 5v14M5 12h14" /></svg>
              <span className="text-[15px] font-medium">New event</span>
            </Link>
          </li>
        </ul>
      </section>

      {items.length === 0 ? (
        <div className="card flex flex-col items-center gap-3 px-6 py-16 text-center">
          <p className="text-xl font-semibold">No items yet</p>
          <Link href="/items/new" className="btn btn-primary mt-1">Add item</Link>
        </div>
      ) : (
        <>
          <section className="grid gap-4 sm:gap-5 lg:grid-cols-2">
            <Breakdown title="By location" rows={byLocation} param="location" />
            <Breakdown title="By category" rows={byCategory} param="category" />
          </section>

          <section className="grid gap-4 sm:gap-5 lg:grid-cols-2">
            <ItemList title="Recently updated" items={recent} href="/inventory" empty="" />
            <ItemList title="Out of stock" items={out.slice(0, 5)} href="/inventory?stock=out" empty="Everything is in stock." />
          </section>
        </>
      )}
    </div>
  );
}

function groupBy(items: Item[], key: (i: Item) => string) {
  const map = new Map<string, number>();
  for (const i of items) {
    map.set(key(i), (map.get(key(i)) ?? 0) + 1);
  }
  return [...map].map(([name, items]) => ({ name, items })).sort((a, b) => b.items - a.items || a.name.localeCompare(b.name));
}

function Stat({ label, value, href, warn }: { label: string; value: number; href: string; warn?: boolean }) {
  return (
    <Link href={href} className="card flex flex-col gap-2 p-4 transition-colors hover:border-gold/40 sm:p-5">
      <span className="eyebrow flex items-center gap-1.5 text-muted">
        {warn && (
          <svg aria-hidden width="13" height="13" viewBox="0 0 16 16" className="text-danger"><path d="M8 1.5 15 14H1L8 1.5Z" fill="currentColor" /><path d="M8 6v3.5M8 11.5v.5" stroke="#0b0906" strokeWidth="1.6" strokeLinecap="round" /></svg>
        )}
        {label}
      </span>
      <span className="display text-5xl tabular-nums sm:text-6xl">{value.toLocaleString()}</span>
    </Link>
  );
}

function Breakdown({ title, rows, param }: { title: string; rows: { name: string; items: number }[]; param: string }) {
  const top = rows.slice(0, 6);
  const max = Math.max(...top.map((r) => r.items));
  return (
    <div className="card p-5 sm:p-6">
      <div className="mb-3 flex items-baseline justify-between">
        <h2 className="eyebrow text-muted">{title}</h2>
      </div>
      <ul className="flex flex-col">
        {top.map((r) => (
          <li key={r.name}>
            <Link
              href={r.name === "Uncategorized" ? "/inventory" : `/inventory?${new URLSearchParams({ [param]: r.name })}`}
              className="-mx-2 flex flex-col gap-1.5 rounded-lg px-2 py-2 hover:bg-line/40"
            >
              <span className="flex items-baseline justify-between gap-3 text-[15px]">
                <span className="truncate">{r.name}</span>
                <span className="shrink-0 tabular-nums text-muted">{r.items}</span>
              </span>
              <span className="h-1.5 rounded-full bg-line/60">
                <span className="block h-full rounded-full bg-accent" style={{ width: `${(r.items / max) * 100}%` }} />
              </span>
            </Link>
          </li>
        ))}
      </ul>
      {rows.length > top.length && <p className="mt-2 text-[13px] text-muted">+{rows.length - top.length} more</p>}
    </div>
  );
}

function ItemList({ title, items, href, empty }: { title: string; items: Item[]; href: string; empty: string }) {
  return (
    <div className="card p-5 sm:p-6">
      <div className="mb-2 flex items-baseline justify-between">
        <h2 className="eyebrow text-muted">{title}</h2>
        <Link href={href} className="text-sm font-medium text-accent hover:underline">See all</Link>
      </div>
      {items.length === 0 ? (
        <p className="py-6 text-center text-[15px] text-muted">{empty}</p>
      ) : (
        <ul className="flex flex-col divide-y divide-line">
          {items.map((i) => (
            <li key={i.id}>
              <Link href={`/items/${i.id}`} className="-mx-2 flex items-center gap-3 rounded-lg px-2 py-2.5 hover:bg-line/40">
                <span className="relative size-11 shrink-0 overflow-hidden rounded-lg border border-line">
                  <ItemImage image={i.image} name={i.name} sizes="44px" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[15px] font-medium">{i.name}</span>
                  <span className="block truncate text-[13px] text-muted">{i.location}</span>
                </span>
                <span className={`shrink-0 text-sm tabular-nums ${i.quantity === 0 ? "text-danger" : "text-muted"}`}>
                  {i.quantity === 0 ? "Out" : `×${i.quantity}`}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
