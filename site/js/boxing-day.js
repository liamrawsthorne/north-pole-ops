import { FAMILY } from "./data.js";
import { store } from "./store.js";
import { h, fill, mountChrome, announce } from "./ui.js";

mountChrome("boxing-day");

const main = document.getElementById("main");
const status = h("p", { class: "status", role: "status", "aria-live": "polite" });
let lastStatus = "";

const ACTIONS = [
  { id: "good", label: "All good", chip: "chip chip-neutral" },
  { id: "swap", label: "Swap it", chip: "chip chip-cranberry", done: "Swap requested" },
  { id: "repair", label: "Needs a repair", chip: "chip chip-pine", done: "Repair booked" },
];

function say(text) {
  lastStatus = text;
  announce(status, text);
}

function setGift(id, patch) {
  store.update((s) => {
    s.boxing.gifts[id] = Object.assign({ action: "good", note: "" }, s.boxing.gifts[id], patch);
  });
}

function giftCard(item, saved) {
  const g = Object.assign({ action: "good", note: "" }, saved);
  const action = ACTIONS.find((a) => a.id === g.action) || ACTIONS[0];
  const selectId = `act-${item.id}`;
  const noteId = `note-${item.id}`;
  const note = h("input", {
    id: noteId,
    class: "input",
    type: "text",
    maxlength: "100",
    value: g.note,
    placeholder: g.action === "swap" ? "What to swap it for" : "What's wrong with it",
    onchange: (e) => {
      setGift(item.id, { note: e.target.value.trim() });
      say(`Saved the note for ${item.name.toLowerCase()}.`);
    },
  });
  return h(
    "li",
    { class: "card stack" },
    h(
      "div",
      { class: "spread", style: "align-items: flex-start" },
      h("div", { class: "stack", style: "gap: 2px" }, h("strong", { style: "font-size: 15px" }, item.name), h("span", { class: "small muted" }, item.giver === "santa" ? "From Santa" : "From family")),
      h("span", { class: action.chip }, action.done || action.label)
    ),
    h(
      "div",
      { class: "field" },
      h("label", { for: selectId, class: "small", style: "font-weight: 600" }, "What's needed"),
      h(
        "select",
        {
          id: selectId,
          class: "input",
          onchange: (e) => {
            setGift(item.id, { action: e.target.value });
            const chosen = ACTIONS.find((a) => a.id === e.target.value);
            lastStatus = `${item.name}: ${(chosen.done || chosen.label).toLowerCase()}.`;
            render();
            announce(status, lastStatus);
            document.getElementById(selectId)?.focus();
          },
        },
        ACTIONS.map((a) => h("option", { value: a.id, selected: a.id === g.action }, a.label))
      )
    ),
    g.action !== "good" && h("div", { class: "field" }, h("label", { for: noteId, class: "small", style: "font-weight: 600" }, g.action === "swap" ? "Swap it for" : "What's wrong"), note)
  );
}

function render() {
  const s = store.load();
  const gifts = s.wishlist.items.filter((i) => i.giver === "santa" || i.giver === "family");
  const letter = h("textarea", { id: "letter", class: "input", maxlength: "500", placeholder: `Dear Santa, thank you for…` }, s.boxing.letter || "");

  fill(main, 
    h(
      "div",
      { class: "page-head" },
      h("p", { class: "eyebrow" }, `Boxing Day desk · ${FAMILY.parent}'s view`),
      h("h1", { class: "title" }, "After Christmas"),
      h("p", { class: "lede" }, `${FAMILY.child}'s presents, from her Wishline list`)
    ),
    h("h2", {}, "Swaps and repairs"),
    gifts.length
      ? h("ul", { class: "stack", style: "list-style: none; margin: 0; padding: 0" }, gifts.map((g) => giftCard(g, s.boxing.gifts[g.id])))
      : h("p", { class: "muted" }, "No presents on the list yet. ", h("a", { href: "wishline.html" }, "Add some in Wishline"), "."),
    h(
      "section",
      { class: "card stack", style: "background: var(--ink); color: var(--white)", "aria-labelledby": "thanks-title" },
      h("h2", { id: "thanks-title", style: "font-family: var(--display); font-size: 22px; font-weight: 700" }, "Say thank you"),
      h("p", { style: "margin: 0; font-size: 14px; color: #d3dae2" }, `${FAMILY.child} can write to Santa. The elves pin every letter up in the workshop.`),
      h("label", { for: "letter", class: "visually-hidden" }, "Thank-you letter"),
      letter,
      h(
        "button",
        {
          type: "button",
          class: "btn",
          style: "background: var(--white); color: var(--ink); align-self: flex-start",
          onclick: () => {
            const text = letter.value.trim();
            if (!text) {
              say("Write a few words first.");
              letter.focus();
              return;
            }
            store.update((st) => {
              st.boxing.letter = text;
              st.boxing.sentAt = new Date().toISOString();
            });
            lastStatus = "Letter sent. It's pinned up in the workshop.";
            render();
            announce(status, lastStatus);
          },
        },
        s.boxing.sentAt ? "Send an updated letter" : "Send to Santa"
      )
    ),
    gifts.length > 0 &&
      h(
        "fieldset",
        {},
        h("legend", {}, `What did ${FAMILY.child} love most?`),
        h(
          "div",
          { class: "pills" },
          gifts.map((g) =>
            h(
              "label",
              { class: "pill" },
              h("input", {
                type: "radio",
                name: "loved",
                value: g.id,
                checked: s.boxing.loved === g.id,
                onchange: () => {
                  store.update((st) => {
                    st.boxing.loved = g.id;
                  });
                  say(`Noted. The elves will remember ${FAMILY.child} loved the ${g.name.toLowerCase()}.`);
                },
              }),
              g.name
            )
          )
        )
      ),
    h("p", { class: "small muted", style: "text-align: center; margin: 0" }, "Answers help shape next year's Wishline."),
    status
  );
  status.textContent = lastStatus;
}

render();
