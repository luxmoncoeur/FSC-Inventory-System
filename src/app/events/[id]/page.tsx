import Link from "next/link";
import { notFound } from "next/navigation";
import { deleteEvent } from "@/app/actions";
import BackLink from "@/components/BackLink";
import CollectionHero from "@/components/CollectionHero";
import DeleteButton from "@/components/DeleteButton";
import InventoryView, { readQuery } from "@/components/InventoryView";
import TodoList from "@/components/TodoList";
import { formatDate } from "@/lib/format";
import { getDb, getTodos } from "@/lib/store";

export default async function EventPage({ params, searchParams }: PageProps<"/events/[id]">) {
  const { id } = await params;
  const { events, items } = await getDb();
  const event = events.find((e) => e.id === id);
  if (!event) notFound();
  const todos = await getTodos(id);
  const scoped = items.filter((i) => i.eventId === id);

  return (
    <div className="flex flex-col gap-6">
      <BackLink href="/" label="Dashboard" />
      <CollectionHero eyebrow={formatDate(event.date)} title={event.name} description={event.description} image={event.image} items={scoped}>
        <Link href={`/items/new?event=${event.id}`} className="btn btn-primary flex-1 md:flex-none">Add item</Link>
        <Link href={`/events/${event.id}/edit`} className="btn border border-line bg-surface hover:bg-line/40">Edit</Link>
        <DeleteButton
          action={deleteEvent.bind(null, event.id)}
          confirmText={`Delete the event “${event.name}”? Its ${scoped.length} items will be kept and moved to General.`}
        />
      </CollectionHero>
      <TodoList eventId={event.id} todos={todos} />
      <InventoryView all={scoped} query={readQuery(await searchParams)} basePath={`/events/${event.id}`} addHref={`/items/new?event=${event.id}`} />
    </div>
  );
}
