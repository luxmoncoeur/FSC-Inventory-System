import InventoryView, { readQuery } from "@/components/InventoryView";
import { getDb } from "@/lib/store";

export default async function InventoryPage({ searchParams }: PageProps<"/inventory">) {
  const { items, events } = await getDb();
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">All inventory</h1>
        <p className="mt-1 text-muted">
          {items.length} {items.length === 1 ? "item" : "items"} · {items.reduce((n, i) => n + i.quantity, 0)} total units · across all events
        </p>
      </div>
      <InventoryView all={items} query={readQuery(await searchParams)} basePath="/inventory" addHref="/items/new" events={events} />
    </div>
  );
}
