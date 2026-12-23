import BackLink from "@/components/BackLink";
import EventForm from "@/components/EventForm";

export default function NewEventPage() {
  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-4">
      <BackLink href="/" label="Dashboard" />
      <h1 className="display text-5xl">New event</h1>
      <EventForm />
    </div>
  );
}
