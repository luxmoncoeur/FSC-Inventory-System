import "server-only";
import { randomUUID } from "crypto";
import { supabase } from "./supabase";

export type Item = {
  id: string;
  name: string;
  category: string;
  location: string;
  quantity: number;
  description: string;
  notes: string;
  status: string; // "" = none; e.g. TO BUY, HAVE, COMPLETE
  image: string | null; // object name in the "photos" bucket
  eventId?: string | null; // null = general inventory
  updatedAt: string;
};

export type Event = {
  id: string;
  name: string;
  date: string; // yyyy-mm-dd or ""
  description: string;
  image: string | null;
  createdAt: string;
};

export type Db = { events: Event[]; items: Item[] };

export const IMAGE_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
};
export const MAX_IMAGE_BYTES = 10 * 1024 * 1024;

type ItemRow = { id: string; name: string; category: string; location: string; quantity: number; description: string; notes: string; status: string; image: string | null; event_id: string | null; updated_at: string };
type EventRow = { id: string; name: string; date: string | null; description: string; image: string | null; created_at: string };

const toItem = (r: ItemRow): Item => ({
  id: r.id, name: r.name, category: r.category, location: r.location, quantity: r.quantity,
  description: r.description, notes: r.notes, status: r.status, image: r.image, eventId: r.event_id, updatedAt: r.updated_at,
});
const toEvent = (r: EventRow): Event => ({
  id: r.id, name: r.name, date: r.date ?? "", description: r.description, image: r.image, createdAt: r.created_at,
});

export const itemRow = (i: Omit<Item, "id" | "image" | "updatedAt" | "status">) => ({
  name: i.name, category: i.category, location: i.location, quantity: i.quantity,
  description: i.description, notes: i.notes, event_id: i.eventId ?? null,
});
export const eventRow = (e: Omit<Event, "id" | "image" | "createdAt">) => ({
  name: e.name, date: e.date || null, description: e.description,
});

function check<T>(res: { data: T | null; error: { message: string } | null }): T {
  if (res.error) throw new Error(res.error.message);
  return res.data as T;
}

// shortcut: loads every event and item and filters in JS; fine for a council inventory (a few thousand rows). Move search/paging into SQL past that.
export async function getDb(): Promise<Db> {
  const sb = await supabase();
  const [events, items] = await Promise.all([
    sb.from("events").select("*").order("created_at"),
    sb.from("items").select("*").order("updated_at", { ascending: false }),
  ]);
  return { events: check(events).map(toEvent), items: check(items).map(toItem) };
}

export const getItems = async () => (await getDb()).items;

export async function getEvent(id: string) {
  const sb = await supabase();
  const row = check(await sb.from("events").select("*").eq("id", id).maybeSingle());
  return row ? toEvent(row) : null;
}

export async function saveImage(file: File): Promise<string> {
  const ext = IMAGE_TYPES[file.type];
  if (!ext) throw new Error("Unsupported image type");
  const name = `${randomUUID()}.${ext}`;
  const sb = await supabase();
  const { error } = await sb.storage.from("photos").upload(name, file, { contentType: file.type });
  if (error) throw new Error(error.message);
  return name;
}

export async function deleteImage(...images: (string | null)[]) {
  const names = images.filter((n) => n !== null);
  if (!names.length) return;
  const sb = await supabase();
  await sb.storage.from("photos").remove(names); // best effort: an orphaned photo is harmless
}

export type Todo = { id: string; text: string; done: boolean };

export async function getTodos(eventId: string): Promise<Todo[]> {
  const sb = await supabase();
  return check(await sb.from("todos").select("id, text, done").eq("event_id", eventId).order("created_at"));
}
