import Link from "next/link";
import { notFound } from "next/navigation";
import ItemImage, { StockBadge } from "@/components/ItemImage";
import DeleteButton from "@/components/DeleteButton";
import BackLink from "@/components/BackLink";
import StatusSelect from "@/components/StatusSelect";
import { deleteItem } from "@/app/actions";
import { getDb } from "@/lib/store";

export default async function ItemPage({ params }: PageProps<"/items/[id]">) {
  const { id } = await params;
  const { items, events } = await getDb();
  const item = items.find((i) => i.id === id);
  if (!item) notFound();
  const event = events.find((e) => e.id === item.eventId);

  const rows: [string, string, string?][] = [
    ["Belongs to", event?.name ?? "General inventory", event ? `/events/${event.id}` : "/general"],
    ["Location", item.location],
    ["Quantity", String(item.quantity)],
    ["Category", item.category],
  ];

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-6">
      {event ? <BackLink href={`/events/${event.id}`} label={event.name} /> : <BackLink href="/general" label="General inventory" />}
      <div className="grid gap-6 md:grid-cols-2 md:gap-10">
        <div className="relative aspect-square overflow-hidden rounded-2xl border border-line bg-surface">
          <ItemImage image={item.image} name={item.name} sizes="(min-width:768px) 450px, 100vw" priority />
        </div>

        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-2">
            {item.quantity === 0 && <StockBadge quantity={0} />}
            <h1 className="display text-5xl">{item.name}</h1>
            {item.description && <p className="text-[17px] text-muted">{item.description}</p>}
          </div>

          <dl className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface">
            <div className="flex items-center justify-between gap-4 px-4 py-2.5 text-[15px]">
              <dt className="text-muted">Status</dt>
              <dd><StatusSelect id={item.id} status={item.status} /></dd>
            </div>
            {rows.filter(([, v]) => v).map(([k, v, href]) => (
              <div key={k} className="flex justify-between gap-4 px-4 py-3 text-[15px]">
                <dt className="text-muted">{k}</dt>
                <dd className="text-right font-medium tabular-nums">
                  {href ? <Link href={href} className="text-accent hover:underline">{v}</Link> : v}
                </dd>
              </div>
            ))}
          </dl>

          {item.notes && (
            <section>
              <h2 className="eyebrow mb-2 text-muted">Additional notes</h2>
              <p className="whitespace-pre-wrap rounded-2xl border border-line bg-surface px-4 py-3 text-[15px] leading-relaxed">{item.notes}</p>
            </section>
          )}

          <p className="text-[13px] text-muted">
            Last updated {new Date(item.updatedAt).toLocaleString("en-PH", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Manila" })}
          </p>

          <div className="flex gap-3">
            <Link href={`/items/${item.id}/edit`} className="btn flex-1 btn-primary">Edit</Link>
            <DeleteButton action={deleteItem.bind(null, item.id)} confirmText={`Delete “${item.name}”? This can’t be undone.`} />
          </div>
        </div>
      </div>
    </div>
  );
}
