"use client";

import { useState } from "react";
import { saveItem } from "@/app/actions";
import type { Event, Item } from "@/lib/store";
import { Field, Form, PhotoField, Section } from "./form";

type Props = { item?: Item; eventId?: string | null; events: Event[]; categories: string[]; locations: string[] };

export default function ItemForm({ item, eventId, events, categories, locations }: Props) {
  const [qty, setQty] = useState(String(item?.quantity ?? 1));
  const step = (d: number) => setQty(String(Math.max(0, (parseInt(qty) || 0) + d)));
  const defaultEvent = item ? item.eventId ?? "" : eventId ?? "";

  return (
    <Form
      action={saveItem.bind(null, item?.id ?? null)}
      cancelHref={item ? `/items/${item.id}` : defaultEvent ? `/events/${defaultEvent}` : "/inventory"}
      submitLabel={item ? "Save changes" : "Add item"}
    >
      <Section title="Photo">
        <PhotoField current={item?.image} />
      </Section>

      <Section title="Details">
        <Field label="Name" required>
          <input name="name" required maxLength={100} defaultValue={item?.name} placeholder="e.g. Extension cord" className="field" />
        </Field>
        <Field label="Quantity" required>
          <div className="flex items-center gap-2">
            <StepButton label="Decrease quantity" onClick={() => step(-1)}>−</StepButton>
            <input
              name="quantity" type="number" inputMode="numeric" min={0} step={1} required
              value={qty} onChange={(e) => setQty(e.target.value)}
              className="field w-24 text-center tabular-nums"
            />
            <StepButton label="Increase quantity" onClick={() => step(1)}>+</StepButton>
          </div>
        </Field>
        <Field label="Short description" hint="Up to 160 characters">
          <input name="description" maxLength={160} defaultValue={item?.description} placeholder="What it is, size, color…" className="field" />
        </Field>
        <Field label="Event" hint="Leave as General if it isn’t for a specific event">
          <select name="eventId" defaultValue={defaultEvent} className="field cursor-pointer">
            <option value="">General (no event)</option>
            {events.map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}
          </select>
        </Field>
      </Section>

      <Section title="Where to find it">
        <Field label="Location" required>
          <input name="location" required maxLength={100} list="locations" defaultValue={item?.location} placeholder="e.g. SC Office, Cabinet B" className="field" autoComplete="off" />
          <datalist id="locations">{locations.map((l) => <option key={l} value={l} />)}</datalist>
        </Field>
        <Field label="Category">
          <input name="category" maxLength={60} list="categories" defaultValue={item?.category} placeholder="e.g. Electronics, Decor" className="field" autoComplete="off" />
          <datalist id="categories">{categories.map((c) => <option key={c} value={c} />)}</datalist>
        </Field>
      </Section>

      <Section title="Additional notes">
        <div className="p-4">
          <label className="sr-only" htmlFor="notes">Additional notes</label>
          <textarea id="notes" name="notes" rows={4} maxLength={2000} defaultValue={item?.notes} placeholder="Condition, who borrowed it, reminders…" className="field h-auto resize-y py-3" />
        </div>
      </Section>
    </Form>
  );
}

function StepButton({ label, onClick, children }: { label: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" aria-label={label} onClick={onClick} className="btn size-11 border border-line bg-surface p-0 text-xl hover:bg-line/40">
      {children}
    </button>
  );
}
