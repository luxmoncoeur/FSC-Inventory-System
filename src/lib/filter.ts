import type { Item } from "./store";

export const PAGE_SIZE = 12;

export type Query = { q?: string; event?: string; category?: string; location?: string; stock?: string; page?: string; view?: string };

export function filterItems(items: Item[], query: Query) {
  const terms = (query.q ?? "").toLowerCase().split(/\s+/).filter(Boolean);
  const matched = items
    .filter((i) => {
      if (query.event === "general" ? i.eventId : query.event && i.eventId !== query.event) return false;
      if (query.category && i.category !== query.category) return false;
      if (query.location && i.location !== query.location) return false;
      if (query.stock === "in" && i.quantity === 0) return false;
      if (query.stock === "out" && i.quantity > 0) return false;
      // Global search: every word must appear somewhere in the item.
      const hay = [i.name, i.category, i.location, i.description, i.notes, i.status].join(" ").toLowerCase();
      return terms.every((t) => hay.includes(t));
    })
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));

  const pages = Math.max(1, Math.ceil(matched.length / PAGE_SIZE));
  const page = Math.min(pages, Math.max(1, parseInt(query.page ?? "1") || 1));
  return { total: matched.length, ids: matched.map((i) => i.id), page, pages, items: matched.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE) };
}

export const unique = (values: string[]) =>
  [...new Set(values.filter(Boolean))].sort((a, b) => a.localeCompare(b));
