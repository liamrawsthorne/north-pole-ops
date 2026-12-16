import { test } from "node:test";
import assert from "node:assert/strict";
import {
  fairness,
  duplicateWarnings,
  diffWishlist,
  isPastCutoff,
  slugify,
  uniqueId,
  nextStage,
  lineProgress,
  daysToChristmasEve,
} from "../src/lib/logic.js";
import { createStore } from "../src/lib/store.js";
import { DEFAULTS, CUTOFF } from "../src/lib/data.js";

const items = (...givers) => givers.map((giver, i) => ({ id: `i${i}`, name: `Item ${i}`, giver }));

test("one Santa gift is modest, two is a nudge", () => {
  assert.equal(fairness(items("santa", "family")).modest, true);
  assert.equal(fairness(items("santa", "family")).label, "1 gift");
  const two = fairness(items("santa", "santa", "reply"));
  assert.equal(two.modest, false);
  assert.equal(two.label, "2 gifts");
  assert.equal(fairness(items("family")).count, 0);
});

test("a gift someone else is buying is flagged only while it's from Santa", () => {
  const list = [
    { id: "a", name: "Pens", giver: "santa", alsoOn: "Grandma" },
    { id: "b", name: "Book", giver: "family", alsoOn: "Uncle" },
  ];
  assert.deepEqual(duplicateWarnings(list).map((i) => i.id), ["a"]);
});

test("changes to the list are described and marked when Santa's gifts change", () => {
  const before = [
    { id: "a", name: "Toy horse", giver: "santa" },
    { id: "b", name: "Pens", giver: "santa" },
    { id: "c", name: "Book", giver: "family" },
  ];
  const after = [
    { id: "a", name: "Toy horse", giver: "santa" },
    { id: "b", name: "Pens", giver: "family" },
    { id: "d", name: "Scooter", giver: "santa" },
  ];
  const changes = diffWishlist(before, after);
  assert.deepEqual(
    changes.map((c) => [c.text, c.santa]),
    [
      ["Pens now from family", true],
      ["Added Scooter, from Santa", true],
      ["Removed Book", false],
    ]
  );
  assert.deepEqual(diffWishlist(before, before), []);
});

test("changes are late from 21 to 25 December", () => {
  assert.equal(isPastCutoff(new Date(2026, 11, 20, 23), CUTOFF), false);
  assert.equal(isPastCutoff(new Date(2026, 11, 21, 9), CUTOFF), true);
  assert.equal(isPastCutoff(new Date(2026, 11, 25), CUTOFF), true);
  assert.equal(isPastCutoff(new Date(2026, 11, 26), CUTOFF), false);
  assert.equal(isPastCutoff(new Date(2026, 10, 30), CUTOFF), false);
});

test("new wishes get tidy, unique ids", () => {
  assert.equal(slugify("A Real Horse!"), "a-real-horse");
  assert.equal(slugify("!!!"), "item");
  assert.equal(uniqueId("horse", ["horse", "horse-2"]), "horse-3");
  assert.equal(uniqueId("book", ["horse"]), "book");
});

test("cards move through the workshop and stop at wrapped", () => {
  assert.equal(nextStage("queued"), "build");
  assert.equal(nextStage("check"), "wrapped");
  assert.equal(nextStage("wrapped"), null);
  const p = lineProgress([
    { qty: 30, stage: "wrapped" },
    { qty: 70, stage: "build" },
  ]);
  assert.deepEqual(p, { total: 100, wrapped: 30, pct: 30 });
});

test("days to Christmas Eve count from today and roll on after it", () => {
  assert.equal(daysToChristmasEve(new Date(2026, 11, 16, 23)), 8);
  assert.equal(daysToChristmasEve(new Date(2026, 11, 24, 8)), 0);
  assert.equal(daysToChristmasEve(new Date(2026, 11, 26)), 363);
});

test("the demo store starts from the sample families and can be reset", () => {
  const memory = new Map();
  const storage = {
    getItem: (k) => (memory.has(k) ? memory.get(k) : null),
    setItem: (k, v) => memory.set(k, v),
    removeItem: (k) => memory.delete(k),
  };
  const store = createStore(storage);
  assert.deepEqual(store.load(), DEFAULTS);
  store.update((s) => {
    s.wishlist.items[0].giver = "family";
  });
  assert.equal(store.load().wishlist.items[0].giver, "family");
  assert.equal(DEFAULTS.wishlist.items[0].giver, "santa", "defaults are never changed");
  store.reset();
  assert.deepEqual(store.load(), DEFAULTS);
});

test("a broken saved state falls back to the sample families", () => {
  const storage = { getItem: () => "{not json", setItem: () => {}, removeItem: () => {} };
  assert.deepEqual(createStore(storage).load(), DEFAULTS);
});
