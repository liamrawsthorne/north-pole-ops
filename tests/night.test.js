import { test } from "node:test";
import assert from "node:assert/strict";
import {
  nightWindow,
  nightFor,
  santaAt,
  zoneStatuses,
  reindeerAt,
  sackAt,
  weatherNear,
  fogNow,
  homeStop,
  formatDuration,
  formatUTC,
  zoneLabel,
  ZONES,
} from "../src/lib/night.js";

const utc = (y, mo, d, h = 0, mi = 0) => Date.UTC(y, mo - 1, d, h, mi);

test("the night runs from 09:30 UTC on the 24th to 12:30 UTC on the 25th", () => {
  const w = nightWindow(2026);
  assert.equal(w.start, utc(2026, 12, 24, 9, 30));
  assert.equal(w.end, utc(2026, 12, 25, 12, 30));
});

test("there is one slot per hour from UTC+14 to UTC-12", () => {
  assert.equal(ZONES.length, 27);
  assert.equal(ZONES[0].offset, 14);
  assert.equal(ZONES.at(-1).offset, -12);
});

test("before the night Santa hasn't left", () => {
  const s = santaAt(utc(2026, 12, 16, 23, 0));
  assert.equal(s.phase, "before");
  assert.equal(s.offset, null);
  assert.equal(s.progress, 0);
});

test("at 23:41 UTC on Christmas Eve Santa is over the UK", () => {
  const s = santaAt(utc(2026, 12, 24, 23, 41));
  assert.equal(s.phase, "during");
  assert.equal(s.offset, 0);
  const statuses = zoneStatuses(s);
  assert.equal(statuses.filter((z) => z.status === "delivered").length, 14);
  assert.equal(statuses.filter((z) => z.status === "now").length, 1);
  assert.equal(statuses.filter((z) => z.status === "upcoming").length, 12);
});

test("the first slot is Kiribati and the last is UTC-12", () => {
  assert.equal(santaAt(utc(2026, 12, 24, 9, 30)).offset, 14);
  assert.equal(santaAt(utc(2026, 12, 25, 12, 29)).offset, -12);
});

test("just after the night it's done, and a few days later next year's night is next", () => {
  assert.equal(santaAt(utc(2026, 12, 25, 13, 0)).phase, "after");
  const later = santaAt(utc(2026, 12, 28, 9, 0));
  assert.equal(later.phase, "before");
  assert.equal(later.window.year, 2027);
  assert.equal(nightFor(utc(2027, 1, 5)).year, 2027);
});

test("fog over the Pennines puts Rudolph in front at midnight in the UK", () => {
  const s = santaAt(utc(2026, 12, 24, 23, 50));
  assert.ok(fogNow(s));
  assert.ok(weatherNear(s).some((w) => w.place === "Pennines"));
  const deer = reindeerAt(s);
  assert.equal(deer.leader, "Rudolph");
  assert.equal(deer.herd.length, 9);
  for (const r of deer.herd) assert.ok(r.stamina >= 5 && r.stamina <= 100);
});

test("without fog, Dasher leads", () => {
  const s = santaAt(utc(2026, 12, 24, 15, 0));
  assert.equal(fogNow(s), false);
  assert.equal(reindeerAt(s).leader, "Dasher");
});

test("stamina is full before the night", () => {
  const deer = reindeerAt(santaAt(utc(2026, 12, 20)));
  assert.ok(deer.herd.every((r) => r.stamina === 100));
});

test("the sack empties three times over the night", () => {
  assert.deepEqual(sackAt(santaAt(utc(2026, 12, 20))), { sack: 1, of: 3, left: 100 });
  assert.equal(sackAt(santaAt(utc(2026, 12, 24, 23, 41))).sack, 2);
  assert.deepEqual(sackAt(santaAt(utc(2026, 12, 25, 13))), { sack: 3, of: 3, left: 0 });
});

test("the demo family's stop is 12 minutes after midnight UK time", () => {
  const s = santaAt(utc(2026, 12, 24, 20));
  assert.equal(homeStop(s).arrives, utc(2026, 12, 25, 0, 12));
});

test("durations and labels read naturally", () => {
  assert.equal(formatDuration(5 * 60000), "5m");
  assert.equal(formatDuration(3 * 3600000 + 12 * 60000), "3h 12m");
  assert.equal(formatDuration(26 * 3600000), "1 day 2h");
  assert.equal(formatDuration(-1), "0m");
  assert.equal(formatUTC(utc(2026, 12, 24, 23, 41)), "23:41 UTC");
  assert.equal(zoneLabel(0), "UTC+0");
  assert.equal(zoneLabel(-5), "UTC\u22125");
  assert.equal(zoneLabel(9), "UTC+9");
});
