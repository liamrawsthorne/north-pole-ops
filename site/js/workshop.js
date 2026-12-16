import { SHIFTS, CUTOFF } from "./data.js";
import { store } from "./store.js";
import { h, fill, icon, mountChrome, announce, todayLabel } from "./ui.js";
import { STAGES, nextStage, lineProgress, isPastCutoff, daysToChristmasEve, uniqueId } from "./logic.js";

mountChrome("workshop");

const main = document.getElementById("main");
const status = h("p", { class: "status", role: "status", "aria-live": "polite", style: "text-align: left" });
let lastStatus = "";

const DECISIONS = {
  fits: { yes: "Accept", no: "Keep as it was", yesDone: "Accepted", noDone: "Kept as it was" },
  wontFit: { yes: "Ask another team", no: "Santa writes back", yesDone: "Asked another team", noDone: "Santa writes back" },
};

function say(text) {
  lastStatus = text;
  render();
  announce(status, text);
}

function moveCard(id) {
  let moved = null;
  store.update((s) => {
    const card = s.workshop.cards.find((c) => c.id === id);
    const next = card && nextStage(card.stage);
    if (next) {
      card.stage = next;
      moved = { toy: card.toy, to: STAGES.find((st) => st.id === next).name };
    }
  });
  if (moved) say(`${moved.toy} moved to ${moved.to}.`);
}

function decide(id, yes) {
  let msg = "";
  store.update((s) => {
    const item = s.workshop.late.find((l) => l.id === id);
    if (!item) return;
    const words = item.fits ? DECISIONS.fits : DECISIONS.wontFit;
    item.status = yes ? "yes" : "no";
    item.decided = yes ? words.yesDone : words.noDone;
    msg = `${item.who}: ${item.decided.toLowerCase()}.`;
    if (yes && item.build) {
      const cardId = uniqueId(`wl-${id}`, s.workshop.cards.map((c) => c.id));
      s.workshop.cards.push({ id: cardId, toy: item.build, qty: 1, where: `For ${item.who.split(",")[0]}, from Wishline`, stage: "queued" });
      msg += ` ${item.build} added to the queue.`;
    }
  });
  if (msg) say(msg);
}

function cardView(card) {
  const next = nextStage(card.stage);
  const nextName = next && STAGES.find((s) => s.id === next).name;
  return h(
    "li",
    { class: "kcard" },
    h("span", { class: "kcard-name" }, card.toy),
    h("span", { class: "small muted" }, `${card.qty} · ${card.where}`),
    next && h("button", { type: "button", class: "btn btn-secondary", onclick: () => moveCard(card.id), "aria-label": `Move ${card.toy} (${card.where}) to ${nextName}` }, "Move on", icon("arrow", { size: 16 }))
  );
}

function lateView(item) {
  const words = item.fits ? DECISIONS.fits : DECISIONS.wontFit;
  return h(
    "li",
    { class: "late-item" },
    h("span", { style: "font-size: 14px; line-height: 1.4" }, h("strong", {}, `${item.who}: `), item.change),
    h("span", { class: "small muted" }, item.detail),
    item.status === "open"
      ? h(
          "div",
          { class: "btn-row" },
          h("button", { type: "button", class: "btn btn-pine", onclick: () => decide(item.id, true) }, words.yes),
          h("button", { type: "button", class: "btn btn-secondary", onclick: () => decide(item.id, false) }, words.no)
        )
      : h("span", { class: item.status === "yes" ? "chip chip-pine" : "chip chip-neutral", style: "align-self: flex-start" }, item.decided)
  );
}

function render() {
  const s = store.load();
  const now = new Date();
  const days = daysToChristmasEve(now);
  const progress = lineProgress(s.workshop.cards);
  const open = s.workshop.late.filter((l) => l.status === "open");
  const decided = s.workshop.late.filter((l) => l.status !== "open");
  const cutoffLine = isPastCutoff(now, CUTOFF) ? "wish changes closed on 20 December" : "wish changes close on 20 December";

  fill(main, 
    h(
      "div",
      { class: "spread", style: "flex-wrap: wrap; align-items: flex-end" },
      h(
        "div",
        { class: "page-head" },
        h("p", { class: "eyebrow" }, "Workshop board · shift lead: Juniper"),
        h("h1", { class: "title" }, "Wooden toys line"),
        h("p", { class: "lede" }, `${todayLabel(now)} · ${cutoffLine}`)
      ),
      h(
        "div",
        { class: "stack", style: "min-width: 260px; gap: 8px" },
        h("span", { class: "chip", style: "align-self: flex-end; background: var(--ink); color: var(--white); padding: 8px 14px; font-size: 14px; font-weight: 600" }, days === 0 ? "It's Christmas Eve" : `${days} day${days === 1 ? "" : "s"} to Christmas Eve`),
        h("div", { class: "spread small" }, h("strong", {}, "Wrapped so far"), h("span", {}, `${progress.wrapped} of ${progress.total} (${progress.pct}%)`)),
        h("div", { class: "meter", role: "img", "aria-label": `${progress.pct}% of toys wrapped` }, h("span", { style: `width: ${progress.pct}%` }))
      )
    ),
    status,
    h(
      "div",
      { class: "board" },
      h(
        "div",
        { class: "board-main" },
        STAGES.map((stage) => {
          const cards = s.workshop.cards.filter((c) => c.stage === stage.id);
          return h(
            "section",
            { class: "column", "aria-labelledby": `col-${stage.id}` },
            h("div", { class: "column-head" }, h("h2", { id: `col-${stage.id}`, style: "font-size: 14px" }, stage.name), h("span", { class: "muted" }, String(cards.length))),
            cards.length ? h("ul", { class: "stack", style: "list-style: none; margin: 0; padding: 0" }, cards.map(cardView)) : h("p", { class: "small muted", style: "margin: 4px" }, "Nothing here.")
          );
        })
      ),
      h(
        "div",
        { class: "board-side" },
        h(
          "section",
          { class: open.length ? "card stack late" : "card stack", "aria-labelledby": "late-title" },
          h("div", { class: "spread" }, h("h2", { id: "late-title" }, "Late changes"), h("span", { class: open.length ? "chip chip-cranberry" : "chip chip-neutral" }, open.length ? `${open.length} to decide` : "All decided")),
          open.length
            ? h("ul", { class: "stack", style: "list-style: none; margin: 0; padding: 0; gap: 12px" }, open.map(lateView))
            : h("p", { class: "small muted", style: "margin: 0" }, "Nothing waiting. Changes sent from Wishline land here."),
          decided.length > 0 &&
            h(
              "details",
              {},
              h("summary", { class: "small", style: "min-height: 44px; display: flex; align-items: center; cursor: pointer" }, `Decided (${decided.length})`),
              h("ul", { class: "stack", style: "list-style: none; margin: 8px 0 0; padding: 0; gap: 12px" }, decided.map(lateView))
            )
        ),
        h(
          "section",
          { class: "card stack", "aria-labelledby": "shift-title" },
          h("h2", { id: "shift-title" }, "Today's shifts"),
          SHIFTS.map((sh) => h("div", { class: "spread small", style: "font-size: 14px" }, h("span", {}, `${sh.name} · ${sh.hours}`), h("span", { class: "muted" }, `${sh.elves} elves`))),
          h("div", { class: "notice notice-pine" }, h("p", {}, h("strong", {}, "Protected breaks: "), "cocoa at 10:30 and 18:30. Nobody works through them."))
        )
      )
    )
  );
  status.textContent = lastStatus;
}

render();
