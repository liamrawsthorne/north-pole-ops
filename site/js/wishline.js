import { DEFAULTS, FAMILY, CUTOFF } from "./data.js";
import { store, clone } from "./store.js";
import { h, fill, icon, mountChrome, announce } from "./ui.js";
import { fairness, duplicateWarnings, diffWishlist, isPastCutoff, slugify, uniqueId } from "./logic.js";

mountChrome("wishline");

const main = document.getElementById("main");
const status = h("p", { class: "status", role: "status", "aria-live": "polite" });
let lastStatus = "";

function setGiver(id, giver) {
  store.update((s) => {
    const item = s.wishlist.items.find((i) => i.id === id);
    if (item) item.giver = giver;
  });
  render();
}

function removeItem(id) {
  const removed = store.load().wishlist.items.find((i) => i.id === id);
  store.update((s) => {
    s.wishlist.items = s.wishlist.items.filter((i) => i.id !== id);
  });
  lastStatus = removed ? `Removed ${removed.name}.` : "";
  render();
  announce(status, lastStatus);
}

function addItem(name) {
  const date = new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long" });
  store.update((s) => {
    const id = uniqueId(slugify(name), s.wishlist.items.map((i) => i.id));
    s.wishlist.items.push({ id, name, source: `Added ${date}`, giver: "santa" });
  });
  lastStatus = `Added ${name}.`;
  render();
  announce(status, lastStatus);
}

function send() {
  const now = new Date();
  const late = isPastCutoff(now, CUTOFF);
  let sentCount = 0;
  let workshopCount = 0;
  store.update((s) => {
    const baseline = s.wishlist.sent || DEFAULTS.wishlist.items;
    const changes = diffWishlist(baseline, s.wishlist.items);
    sentCount = changes.length;
    const ids = s.workshop.late.map((l) => l.id);
    for (const c of changes.filter((c) => c.santa)) {
      const item = s.wishlist.items.find((i) => i.id === c.id);
      const id = uniqueId(`wl-${c.id}`, ids);
      ids.push(id);
      s.workshop.late.unshift({
        id,
        who: `${FAMILY.child}, ${FAMILY.age}`,
        change: c.text,
        detail: late ? "From Wishline, after the cut-off" : "From Wishline, before the cut-off",
        fits: true,
        status: "open",
        build: item && item.giver === "santa" ? item.name : null,
      });
      workshopCount++;
    }
    s.wishlist.sent = clone(s.wishlist.items);
    s.wishlist.sentAt = now.toISOString();
  });
  lastStatus = workshopCount
    ? `Sent ${sentCount} change${sentCount === 1 ? "" : "s"}. The workshop has ${workshopCount} to look at.`
    : `Sent ${sentCount} change${sentCount === 1 ? "" : "s"}. Nothing changes for the workshop.`;
  render();
  announce(status, lastStatus);
}

function wishRow(item) {
  if (item.giver === "reply") {
    return h(
      "li",
      { class: "wish wish-reply" },
      h("div", { class: "wish-icon" }, icon("chat")),
      h("div", { class: "wish-text" }, h("span", { class: "wish-name" }, item.name), h("span", { class: "wish-meta" }, item.note || "Santa will write back about this one")),
      h("button", { type: "button", class: "icon-button", "aria-label": `Remove ${item.name}`, onclick: () => removeItem(item.id) }, icon("x"))
    );
  }
  return h(
    "li",
    { class: "wish wish-gift" },
    h("div", { class: "wish-icon" }, icon("gift")),
    h("div", { class: "wish-text" }, h("span", { class: "wish-name" }, item.name), h("span", { class: "wish-meta" }, item.source)),
    h(
      "div",
      { class: "segmented", role: "group", "aria-label": `Who gives ${item.name}` },
      h("button", { type: "button", "aria-pressed": String(item.giver === "santa"), onclick: () => setGiver(item.id, "santa") }, "Santa"),
      h("button", { type: "button", "aria-pressed": String(item.giver === "family"), onclick: () => setGiver(item.id, "family") }, "Family")
    ),
    h("button", { type: "button", class: "icon-button", "aria-label": `Remove ${item.name}`, onclick: () => removeItem(item.id) }, icon("x"))
  );
}

function render() {
  const s = store.load();
  const items = s.wishlist.items;
  const now = new Date();
  const late = isPastCutoff(now, CUTOFF);
  const fair = fairness(items);
  const pending = diffWishlist(s.wishlist.sent || DEFAULTS.wishlist.items, items);
  const sentLine = s.wishlist.sentAt
    ? `Last sent ${new Date(s.wishlist.sentAt).toLocaleString("en-GB", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" })}`
    : "Letter received 14 October";
  const santaNote = s.niceNotes.find((n) => n.mention && n.child.startsWith(FAMILY.child));

  const input = h("input", { id: "new-wish", class: "input", type: "text", maxlength: "60", autocomplete: "off", placeholder: "Something new on the list" });
  const error = h("p", { class: "error", id: "new-wish-error", "aria-live": "polite" });
  const addForm = h(
    "form",
    {
      class: "stack",
      novalidate: true,
      onsubmit: (e) => {
        e.preventDefault();
        const name = input.value.trim();
        if (!name) {
          error.textContent = "Type a wish first.";
          input.setAttribute("aria-invalid", "true");
          input.focus();
          return;
        }
        addItem(name);
        document.getElementById("new-wish")?.focus();
      },
    },
    h("label", { for: "new-wish", class: "visually-hidden" }, "Add a wish"),
    h("div", { class: "add-row" }, input, h("button", { type: "submit", class: "btn btn-secondary" }, icon("plus", { size: 18 }), "Add")),
    error
  );
  input.addEventListener("input", () => {
    error.textContent = "";
    input.removeAttribute("aria-invalid");
  });

  fill(main, 
    h(
      "div",
      { class: "page-head" },
      h("p", { class: "eyebrow" }, `Wishline · ${FAMILY.parent}'s view`),
      h("h1", { class: "title" }, `${FAMILY.child}'s list`),
      h("p", { class: "lede" }, sentLine)
    ),
    h(
      "div",
      { class: late ? "notice notice-cranberry" : "notice notice-pine" },
      icon("clock", { size: 18 }),
      h("p", {}, late ? "Changes closed on 20 December. Anything you send now goes to the workshop as a late change." : "Changes close on 20 December.")
    ),
    santaNote &&
      h("div", { class: "notice notice-pine" }, icon("star", { size: 18 }), h("p", {}, h("strong", {}, "Santa's reply will mention: "), santaNote.text)),
    duplicateWarnings(items).map((d) =>
      h(
        "div",
        { class: "notice notice-cranberry stack" },
        h("p", {}, h("strong", {}, `${d.alsoOn}'s buying the ${d.name.toLowerCase()} too. `), `Make it a family gift so ${FAMILY.child} doesn't get two.`),
        h("button", { type: "button", class: "btn btn-outline-cranberry", onclick: () => setGiver(d.id, "family") }, "Make it a family gift")
      )
    ),
    h("h2", {}, "On the list"),
    items.length
      ? h("ul", { class: "stack", style: "list-style: none; margin: 0; padding: 0" }, items.map(wishRow))
      : h("p", { class: "muted" }, "The list is empty. Add a wish below."),
    addForm,
    h(
      "div",
      { class: "card stack" },
      h("strong", {}, `From Santa: ${fair.label}`),
      h("span", { class: "small muted" }, fair.message)
    ),
    h(
      "button",
      { type: "button", class: "btn btn-primary btn-block", disabled: pending.length === 0, onclick: send },
      pending.length ? `Send ${pending.length} change${pending.length === 1 ? "" : "s"} to the North Pole` : "The North Pole is up to date"
    ),
    status,
    lastStatus.includes("workshop has") ? h("p", { class: "small", style: "text-align: center; margin: 0" }, h("a", { href: "workshop.html" }, "See them on the Workshop board")) : null
  );
  status.textContent = lastStatus;
}

render();
