// Pure rules shared by the tools. No DOM here, so the tests can run them in Node.

export const STAGES = [
  { id: "queued", name: "Queued" },
  { id: "build", name: "In the build" },
  { id: "check", name: "Quality check" },
  { id: "wrapped", name: "Wrapped" },
];

const GIVER_WORDS = { santa: "from Santa", family: "from family", reply: "Santa writes back" };

export function santaGifts(items) {
  return items.filter((i) => i.giver === "santa");
}

// Santa's gifts should stay small so children who compare notes find it fair.
export function fairness(items) {
  const count = santaGifts(items).length;
  const label = count === 1 ? "1 gift" : `${count} gifts`;
  if (count === 0) {
    return { count, label, modest: true, message: "Nothing from Santa yet. Pick one small thing for him to bring." };
  }
  if (count === 1) {
    return { count, label, modest: true, message: "Nice and modest. Fair for her and her friends." };
  }
  return { count, label, modest: false, message: "Small Santa gifts keep things fair between friends. Could one come from family?" };
}

// A gift someone else in the family is already buying should not also come from Santa.
export function duplicateWarnings(items) {
  return items.filter((i) => i.giver === "santa" && i.alsoOn);
}

// What changed between the list the North Pole last had and the list now.
export function diffWishlist(before, after) {
  const changes = [];
  const was = new Map(before.map((i) => [i.id, i]));
  const now = new Map(after.map((i) => [i.id, i]));
  for (const item of after) {
    const old = was.get(item.id);
    if (!old) {
      changes.push({ id: item.id, text: `Added ${item.name}, ${GIVER_WORDS[item.giver] || item.giver}`, santa: item.giver === "santa" });
    } else if (old.giver !== item.giver) {
      changes.push({
        id: item.id,
        text: `${item.name} now ${GIVER_WORDS[item.giver] || item.giver}`,
        santa: old.giver === "santa" || item.giver === "santa",
      });
    }
  }
  for (const item of before) {
    if (!now.has(item.id)) {
      changes.push({ id: item.id, text: `Removed ${item.name}`, santa: item.giver === "santa" });
    }
  }
  return changes;
}

// True from the day after the cut-off until the end of Christmas Day.
export function isPastCutoff(date, cutoff) {
  if (date.getMonth() + 1 !== cutoff.month) return false;
  const day = date.getDate();
  return day > cutoff.day && day <= 25;
}

export function slugify(text) {
  return String(text)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40) || "item";
}

export function uniqueId(base, taken) {
  const used = new Set(taken);
  let id = base;
  let n = 2;
  while (used.has(id)) id = `${base}-${n++}`;
  return id;
}

export function nextStage(stage) {
  const i = STAGES.findIndex((s) => s.id === stage);
  return i >= 0 && i < STAGES.length - 1 ? STAGES[i + 1].id : null;
}

export function lineProgress(cards) {
  const total = cards.reduce((sum, c) => sum + c.qty, 0);
  const wrapped = cards.filter((c) => c.stage === "wrapped").reduce((sum, c) => sum + c.qty, 0);
  return { total, wrapped, pct: total ? Math.round((wrapped / total) * 100) : 0 };
}

export function daysBetween(from, to) {
  const a = Date.UTC(from.getFullYear(), from.getMonth(), from.getDate());
  const b = Date.UTC(to.getFullYear(), to.getMonth(), to.getDate());
  return Math.round((b - a) / 86400000);
}

// Days from `date` to the next Christmas Eve (0 on the day itself).
export function daysToChristmasEve(date) {
  let eve = new Date(date.getFullYear(), 11, 24);
  if (daysBetween(date, eve) < 0) eve = new Date(date.getFullYear() + 1, 11, 24);
  return daysBetween(date, eve);
}
