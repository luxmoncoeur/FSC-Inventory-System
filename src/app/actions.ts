"use server";

import { randomUUID } from "crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { deleteImage, eventRow, IMAGE_TYPES, itemRow, MAX_IMAGE_BYTES, saveImage } from "@/lib/store";
import { supabase } from "@/lib/supabase";

export type FormState = { error?: string };

const text = (fd: FormData, key: string, max: number) =>
  String(fd.get(key) ?? "").trim().slice(0, max);

function parsePhoto(fd: FormData) {
  const file = fd.get("image");
  const image = file instanceof File && file.size > 0 ? file : null;
  if (image && !IMAGE_TYPES[image.type]) return { error: "Photo must be JPG, PNG, WebP or GIF." };
  if (image && image.size > MAX_IMAGE_BYTES) return { error: "Photo must be under 10 MB." };
  return { image, removeImage: fd.get("removeImage") === "1" };
}

/** Insert or update a row, handling photo replace/remove. Returns an error message or null. */
async function upsert(
  table: "items" | "events",
  id: string | null,
  newId: string,
  photo: { image: File | null; removeImage: boolean },
  row: Record<string, unknown>,
): Promise<string | null> {
  const sb = await supabase();
  let old: string | null = null;
  if (id) {
    const { data } = await sb.from(table).select("image").eq("id", id).maybeSingle();
    if (!data) return "This no longer exists.";
    old = data.image;
  }

  let newImage: string | null = null;
  try {
    newImage = photo.image ? await saveImage(photo.image) : null;
  } catch {
    return "Couldn’t upload the photo. Please try again.";
  }
  const image = newImage ?? (photo.removeImage ? null : old);

  const { error } = id
    ? await sb.from(table).update({ ...row, image }).eq("id", id)
    : await sb.from(table).insert({ ...row, id: newId, image });
  if (error) {
    await deleteImage(newImage);
    return error.code === "23503" ? "That event no longer exists." : "Couldn’t save. Please try again.";
  }
  if (old && old !== image) await deleteImage(old);
  return null;
}

export async function saveItem(id: string | null, _prev: FormState, fd: FormData): Promise<FormState> {
  const name = text(fd, "name", 100);
  const location = text(fd, "location", 100);
  const qtyRaw = String(fd.get("quantity") ?? "").trim();
  const quantity = Number(qtyRaw);
  if (!name) return { error: "Enter an item name." };
  if (!location) return { error: "Enter where the item is located." };
  if (qtyRaw === "" || !Number.isInteger(quantity) || quantity < 0 || quantity > 1_000_000)
    return { error: "Quantity must be a whole number, 0 or more." };
  const photo = parsePhoto(fd);
  if ("error" in photo) return { error: photo.error };

  const itemId = id ?? randomUUID();
  const row = itemRow({
    name, location, quantity,
    eventId: text(fd, "eventId", 64) || null,
    category: text(fd, "category", 60),
    description: text(fd, "description", 160),
    notes: text(fd, "notes", 2000),
  });
  const error = await upsert("items", id, itemId, photo, { ...row, updated_at: new Date().toISOString() });
  if (error) return { error };

  revalidatePath("/", "layout");
  redirect(`/items/${itemId}`);
}

export async function deleteItem(id: string) {
  const sb = await supabase();
  const { data } = await sb.from("items").delete().eq("id", id).select("image, event_id").maybeSingle();
  await deleteImage(data?.image ?? null);
  revalidatePath("/", "layout");
  redirect(data?.event_id ? `/events/${data.event_id}` : "/general");
}

/** Deletes many items at once. Returns an error message, or null when all are gone. */
export async function deleteItems(ids: string[]): Promise<string | null> {
  if (!Array.isArray(ids) || !ids.every((id) => typeof id === "string")) return "Couldn’t delete the items.";
  const sb = await supabase();
  let failed = false;
  // 100 at a time: the ids travel in the request URL, which has a length limit.
  for (let i = 0; i < ids.length && !failed; i += 100) {
    const { data, error } = await sb.from("items").delete().in("id", ids.slice(i, i + 100)).select("image");
    if (error) failed = true;
    else await deleteImage(...data.map((r) => r.image));
  }
  revalidatePath("/", "layout");
  return failed ? "Some items couldn’t be deleted. Please try again." : null;
}

export async function saveEvent(id: string | null, _prev: FormState, fd: FormData): Promise<FormState> {
  const name = text(fd, "name", 100);
  const date = text(fd, "date", 10);
  if (!name) return { error: "Enter an event name." };
  if (date && !/^\d{4}-\d{2}-\d{2}$/.test(date)) return { error: "Enter a valid date." };
  const photo = parsePhoto(fd);
  if ("error" in photo) return { error: photo.error };

  const eventId = id ?? randomUUID();
  const error = await upsert("events", id, eventId, photo, eventRow({ name, date, description: text(fd, "description", 300) }));
  if (error) return { error };

  revalidatePath("/", "layout");
  redirect(`/events/${eventId}`);
}

/** Deletes the event only; the database moves its items to General (on delete set null). */
export async function deleteEvent(id: string) {
  const sb = await supabase();
  const { data } = await sb.from("events").delete().eq("id", id).select("image").maybeSingle();
  await deleteImage(data?.image ?? null);
  revalidatePath("/", "layout");
  redirect("/");
}

export async function setItemStatus(id: string, status: string) {
  const sb = await supabase();
  // Not touching updated_at: a status click shouldn't reshuffle the newest-first list.
  const { error } = await sb.from("items").update({ status: String(status).trim().slice(0, 60) }).eq("id", id);
  if (error) throw new Error("Couldn’t update the status. Please try again.");
  revalidatePath("/", "layout");
}

export async function addTodo(eventId: string, fd: FormData) {
  const todo = text(fd, "text", 200);
  if (!todo) return;
  const sb = await supabase();
  const { error } = await sb.from("todos").insert({ event_id: eventId, text: todo });
  if (error) throw new Error("Couldn’t update the to-do list. Please try again.");
  revalidatePath(`/events/${eventId}`);
}

export async function toggleTodo(eventId: string, id: string, done: boolean) {
  const sb = await supabase();
  const { error } = await sb.from("todos").update({ done }).eq("id", id);
  if (error) throw new Error("Couldn’t update the to-do list. Please try again.");
  revalidatePath(`/events/${eventId}`);
}

export async function deleteTodo(eventId: string, id: string) {
  const sb = await supabase();
  const { error } = await sb.from("todos").delete().eq("id", id);
  if (error) throw new Error("Couldn’t update the to-do list. Please try again.");
  revalidatePath(`/events/${eventId}`);
}

export async function signIn(_prev: FormState, fd: FormData): Promise<FormState> {
  const email = text(fd, "email", 200);
  const password = String(fd.get("password") ?? "");
  if (!email || !password) return { error: "Enter your email and password." };
  const sb = await supabase();
  const { error } = await sb.auth.signInWithPassword({ email, password });
  if (error) return { error: "Wrong email or password." };
  const next = text(fd, "next", 300);
  // Only allow same-site paths (blocks open redirects like //evil.com).
  redirect(next.startsWith("/") && !next.startsWith("//") ? next : "/");
}

export async function signOut() {
  const sb = await supabase();
  await sb.auth.signOut();
  redirect("/login");
}
