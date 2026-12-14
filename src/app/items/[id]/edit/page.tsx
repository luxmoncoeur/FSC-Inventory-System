import { notFound } from "next/navigation";
import BackLink from "@/components/BackLink";
import ItemForm from "@/components/ItemForm";
import { unique } from "@/lib/filter";
import { getDb } from "@/lib/store";

export default async function EditItemPage({ params }: PageProps<"/items/[id]/edit">) {
  const { id } = await params;
  const { items, events } = await getDb();
  const item = items.find((i) => i.id === id);
  if (!item) notFound();
  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-4">
      <BackLink href={`/items/${id}`} label={item.name} />
      <h1 className="text-3xl font-semibold tracking-tight">Edit item</h1>
      <ItemForm item={item} events={events} categories={unique(items.map((i) => i.category))} locations={unique(items.map((i) => i.location))} />
    </div>
  );
}
