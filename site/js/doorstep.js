import { FAMILY, ENTRY_OPTIONS, LEFT_OUT, BEDTIMES } from "./data.js";
import { store } from "./store.js";
import { h, fill, mountChrome, announce } from "./ui.js";

mountChrome("doorstep");

const main = document.getElementById("main");
const status = h("p", { class: "status", role: "status", "aria-live": "polite" });
let lastStatus = "";

const STARTER = {
  entry: "magic-key",
  pets: "Biscuit, a nervous spaniel, in the kitchen",
  bedtime: "8:30pm",
  leftOut: ["mince-pie", "carrot"],
  notes: "",
  sentAt: null,
};

function render() {
  const s = store.load();
  const d = Object.assign({}, STARTER, s.doorstep || {});

  const entries = ENTRY_OPTIONS.map((o) =>
    h("label", { class: "choice" }, h("input", { type: "radio", name: "entry", value: o.id, checked: d.entry === o.id }), o.label)
  );
  const pets = h("input", { id: "pets", class: "input", type: "text", maxlength: "80", value: d.pets, autocomplete: "off" });
  const bedtime = h("select", { id: "bedtime", class: "input" }, BEDTIMES.map((b) => h("option", { selected: b === d.bedtime }, b)));
  const snacks = LEFT_OUT.map((o) =>
    h("label", { class: "pill" }, h("input", { type: "checkbox", name: "left-out", value: o.id, checked: d.leftOut.includes(o.id) }), o.label)
  );
  const notes = h("textarea", { id: "notes", class: "input", maxlength: "200", placeholder: "Anything else, like a creaky stair" }, d.notes);

  const form = h(
    "form",
    {
      class: "stack",
      style: "gap: 18px",
      onsubmit: (e) => {
        e.preventDefault();
        const data = new FormData(e.target);
        const now = new Date();
        store.update((st) => {
          st.doorstep = {
            entry: data.get("entry") || STARTER.entry,
            pets: pets.value.trim(),
            bedtime: bedtime.value,
            leftOut: data.getAll("left-out"),
            notes: notes.value.trim(),
            sentAt: now.toISOString(),
          };
        });
        lastStatus = "Sent to Sleigh ops. Santa will see it at your stop.";
        render();
        announce(status, lastStatus);
      },
    },
    h("fieldset", { class: "stack", style: "gap: 8px" }, h("legend", {}, "How does Santa get in?"), entries),
    h("div", { class: "field" }, h("label", { for: "pets" }, "Pets in the house"), pets),
    h("div", { class: "field" }, h("label", { for: "bedtime" }, "Kids asleep by"), bedtime),
    h("fieldset", {}, h("legend", {}, "Left out for Santa"), h("div", { class: "pills" }, snacks)),
    h("div", { class: "field" }, h("label", { for: "notes" }, "Anything else Santa should know"), notes),
    h("p", { class: "small muted", style: "text-align: center; margin: 0" }, "Only Santa and the Sleigh ops desk see these notes."),
    h("button", { type: "submit", class: "btn btn-primary btn-block" }, d.sentAt ? "Update Sleigh ops" : "Send to Sleigh ops")
  );

  fill(main, 
    h(
      "div",
      { class: "page-head" },
      h("p", { class: "eyebrow" }, `Doorstep notes · ${FAMILY.street}`),
      h("h1", { class: "title" }, "Help Santa get in"),
      h(
        "p",
        { class: "lede" },
        d.sentAt
          ? `Sent ${new Date(d.sentAt).toLocaleString("en-GB", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" })} · you can change it until Christmas Eve`
          : "For Christmas Eve · please send by 23 December"
      )
    ),
    form,
    status,
    d.sentAt ? h("p", { class: "small", style: "text-align: center; margin: 0" }, h("a", { href: "sleigh-ops.html" }, "See your stop in Sleigh ops")) : null
  );
  status.textContent = lastStatus;
}

render();
