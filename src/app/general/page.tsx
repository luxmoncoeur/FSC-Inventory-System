import Link from "next/link";
import BackLink from "@/components/BackLink";
import CollectionHero from "@/components/CollectionHero";
import InventoryView, { readQuery } from "@/components/InventoryView";
import { getItems } from "@/lib/store";

export default async function GeneralPage({ searchParams }: PageProps<"/general">) {
  const scoped = (await getItems()).filter((i) => !i.eventId);
  return (
    <div className="flex flex-col gap-6">
      <BackLink href="/" label="Dashboard" />
      <CollectionHero eyebrow="Council-owned" title="General inventory" description="Items the council keeps year-round, not tied to one event." items={scoped} logo>
        <Link href="/items/new?event=general" className="btn btn-primary flex-1 md:flex-none">Add item</Link>
      </CollectionHero>
      <InventoryView all={scoped} query={readQuery(await searchParams)} basePath="/general" addHref="/items/new?event=general" />
    </div>
  );
}
