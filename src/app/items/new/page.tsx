import BackLink from "@/components/BackLink";
import ItemForm from "@/components/ItemForm";
import { unique } from "@/lib/filter";
import { getDb } from "@/lib/store";

export default async function NewItemPage({ searchParams }: PageProps<"/items/new">) {
  const { event } = await searchParams;
  const { items, events } = await getDb();
  const preset = events.find((e) => e.id === event);
  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-4">
      {preset ? <BackLink href={`/events/${preset.id}`} label={preset.name} /> : <BackLink />}
      <h1 className="text-3xl font-semibold tracking-tight">Add item{preset && <span className="text-muted"> to {preset.name}</span>}</h1>
      <ItemForm eventId={preset?.id} events={events} categories={unique(items.map((i) => i.category))} locations={unique(items.map((i) => i.location))} />
    </div>
  );
}
