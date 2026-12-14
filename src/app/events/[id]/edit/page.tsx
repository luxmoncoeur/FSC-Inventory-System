import { notFound } from "next/navigation";
import BackLink from "@/components/BackLink";
import EventForm from "@/components/EventForm";
import { getEvent } from "@/lib/store";

export default async function EditEventPage({ params }: PageProps<"/events/[id]/edit">) {
  const event = await getEvent((await params).id);
  if (!event) notFound();
  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-4">
      <BackLink href={`/events/${event.id}`} label={event.name} />
      <h1 className="text-3xl font-semibold tracking-tight">Edit event</h1>
      <EventForm event={event} />
    </div>
  );
}
