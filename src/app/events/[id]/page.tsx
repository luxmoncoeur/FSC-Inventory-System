import { photoUrl } from "@/lib/photo";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { deleteEvent } from "@/app/actions";
import BackLink from "@/components/BackLink";
import DeleteButton from "@/components/DeleteButton";
import InventoryView, { readQuery } from "@/components/InventoryView";
import { formatDate } from "@/lib/format";
import { getDb } from "@/lib/store";

export default async function EventPage({ params, searchParams }: PageProps<"/events/[id]">) {
  const { id } = await params;
  const { events, items } = await getDb();
  const event = events.find((e) => e.id === id);
  if (!event) notFound();
  const scoped = items.filter((i) => i.eventId === id);
  const units = scoped.reduce((n, i) => n + i.quantity, 0);
  const out = scoped.filter((i) => i.quantity === 0).length;

  return (
    <div className="flex flex-col gap-6">
      <BackLink href="/" label="Dashboard" />

      <section className="card relative overflow-hidden">
        {event.image ? (
          <Image src={photoUrl(event.image)} alt="" fill priority sizes="(min-width:1152px) 1152px, 100vw" className="object-cover opacity-40" />
        ) : (
          <div aria-hidden className="absolute inset-0 bg-[radial-gradient(60%_120%_at_0%_0%,rgb(224_96_27/0.35),transparent_60%),radial-gradient(60%_120%_at_100%_100%,rgb(76_191_46/0.3),transparent_60%)]" />
        )}
        <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-bg/90 to-bg/30" />
        <div className="relative flex flex-col gap-5 p-5 sm:p-8 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-gold">{event.date ? formatDate(event.date) : "Event"}</p>
            <h1 className="text-brand mt-1 text-4xl font-bold tracking-tight sm:text-5xl">{event.name}</h1>
            {event.description && <p className="mt-3 text-[15px] text-ink/85">{event.description}</p>}
            <p className="mt-3 text-sm text-muted">
              {scoped.length} {scoped.length === 1 ? "item" : "items"} · {units} units{out > 0 && <span className="text-danger"> · {out} out of stock</span>}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link href={`/items/new?event=${event.id}`} className="btn btn-primary flex-1 md:flex-none">Add item</Link>
            <Link href={`/events/${event.id}/edit`} className="btn border border-line bg-surface hover:bg-line/40">Edit</Link>
            <DeleteButton
              action={deleteEvent.bind(null, event.id)}
              confirmText={`Delete the event “${event.name}”? Its ${scoped.length} items will be kept and moved to General.`}
            />
          </div>
        </div>
      </section>

      <InventoryView all={scoped} query={readQuery(await searchParams)} basePath={`/events/${event.id}`} addHref={`/items/new?event=${event.id}`} />
    </div>
  );
}
