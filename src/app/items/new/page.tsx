import BackLink from "@/components/BackLink";
import ItemForm from "@/components/ItemForm";
import { unique } from "@/lib/filter";
import { getDb } from "@/lib/store";

export default async function NewItemPage({ searchParams }: PageProps<"/items/new">) {
  const { event } = await searchParams;
  const { items, events } = await getDb();
  const found = events.find((e) => e.id === event);
  // Where the user came from: an event, the General inventory, or nowhere specific.
  const from = found
    ? { id: found.id, name: found.name, href: `/events/${found.id}` }
    : event === "general" ? { id: "", name: "General inventory", href: "/general" } : null;
  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-4">
      {from ? <BackLink href={from.href} label={from.name} /> : <BackLink />}
      <h1 className="text-3xl font-semibold tracking-tight">Add item{from && <span className="text-muted"> to {from.name}</span>}</h1>
      <ItemForm eventId={from?.id} cancelHref={from?.href} events={events} categories={unique(items.map((i) => i.category))} locations={unique(items.map((i) => i.location))} />
    </div>
  );
}
