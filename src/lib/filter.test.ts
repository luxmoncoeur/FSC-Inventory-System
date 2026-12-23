import { test } from "node:test";
import assert from "node:assert/strict";
import { filterItems, PAGE_SIZE } from "./filter.ts";

const mk = (n: number, over = {}) => ({
  id: String(n), name: `Item ${n}`, category: n % 2 ? "Decor" : "Tech", location: n % 3 ? "Office" : "Gym",
  quantity: n % 5, description: "", notes: n === 7 ? "borrowed by Ana" : "", status: "", image: null,
  updatedAt: new Date(2026, 0, n).toISOString(), ...over,
});
const items = Array.from({ length: 30 }, (_, i) => mk(i + 1));

test("search matches notes, all words required, case-insensitive", () => {
  assert.deepEqual(filterItems(items, { q: "BORROWED ana" }).items.map((i) => i.id), ["7"]);
  assert.equal(filterItems(items, { q: "borrowed zed" }).total, 0);
});

test("filters combine", () => {
  const r = filterItems(items, { category: "Tech", location: "Gym", stock: "out" });
  assert.ok(r.items.every((i) => i.category === "Tech" && i.location === "Gym" && i.quantity === 0));
  assert.deepEqual(r.ids, ["30"]); // "select all" never reaches filtered-out items
  assert.equal(r.total, 1); // only 30 is even, divisible by 3 and by 5
});

test("event filter: by id and general (no event)", () => {
  const withEvents = items.map((i, n) => ({ ...i, eventId: n < 10 ? "bv" : null }));
  assert.equal(filterItems(withEvents, { event: "bv" }).total, 10);
  assert.equal(filterItems(withEvents, { event: "general" }).total, 20);
});

test("pagination clamps and sorts newest first", () => {
  const r = filterItems(items, { page: "99" });
  assert.equal(r.pages, Math.ceil(30 / PAGE_SIZE));
  assert.equal(r.page, r.pages);
  assert.equal(r.ids.length, 30); // "select all" covers every page
  assert.equal(filterItems(items, { page: "abc" }).items[0].id, "30");
});
