"use client";

import { saveEvent } from "@/app/actions";
import type { Event } from "@/lib/store";
import { Field, Form, PhotoField, Section } from "./form";

export default function EventForm({ event }: { event?: Event }) {
  return (
    <Form
      action={saveEvent.bind(null, event?.id ?? null)}
      cancelHref={event ? `/events/${event.id}` : "/"}
      submitLabel={event ? "Save changes" : "Create event"}
    >
      <Section title="Cover photo">
        <PhotoField current={event?.image} />
      </Section>
      <Section title="Details">
        <Field label="Event name" required>
          <input name="name" required maxLength={100} defaultValue={event?.name} placeholder="e.g. Bravevolution" className="field" />
        </Field>
        <Field label="Date">
          <input name="date" type="date" defaultValue={event?.date} className="field" />
        </Field>
        <Field label="Description" hint="Up to 300 characters">
          <textarea name="description" rows={3} maxLength={300} defaultValue={event?.description} placeholder="What the event is about" className="field h-auto resize-y py-3" />
        </Field>
      </Section>
    </Form>
  );
}
