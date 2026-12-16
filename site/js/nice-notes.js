import { KIND_TAGS } from "./data.js";
import { store } from "./store.js";
import { h, fill, icon, mountChrome, announce } from "./ui.js";
import { uniqueId } from "./logic.js";

mountChrome("nice-notes");

const main = document.getElementById("main");
const status = h("p", { class: "status", role: "status", "aria-live": "polite" });
let lastStatus = "";

function setMention(id, on) {
  store.update((s) => {
    const note = s.niceNotes.find((n) => n.id === id);
    if (note) note.mention = on;
  });
  lastStatus = on ? "Santa's reply will mention it." : "Taken out of Santa's reply.";
  announce(status, lastStatus);
}

function noteCard(note) {
  const box = h("input", {
    type: "checkbox",
    checked: note.mention,
    onchange: (e) => setMention(note.id, e.target.checked),
  });
  return h(
    "li",
    { class: "card stack" },
    h("div", { class: "spread" }, h("strong", { class: "small", style: "font-size: 14px" }, note.child), h("span", { class: "small muted" }, note.time)),
    h("p", { style: "margin: 0; font-size: 15px; line-height: 1.45" }, note.text),
    h("div", { class: "spread", style: "flex-wrap: wrap" }, h("span", { class: "chip chip-pine" }, note.tag), h("label", { class: "check" }, box, "Mention in Santa's reply"))
  );
}

function render() {
  const s = store.load();

  const child = h("input", { id: "child", class: "input", type: "text", maxlength: "40", autocomplete: "off", placeholder: "First name and age, like Maya, 7" });
  const text = h("textarea", { id: "what", class: "input", maxlength: "200", placeholder: "What did they do?" });
  const tag = h("select", { id: "tag", class: "input" }, KIND_TAGS.map((t) => h("option", {}, t)));
  const mention = h("input", { type: "checkbox", id: "mention" });
  const error = h("p", { class: "error", "aria-live": "polite" });

  const form = h(
    "form",
    {
      class: "stack",
      novalidate: true,
      onsubmit: (e) => {
        e.preventDefault();
        const who = child.value.trim();
        const what = text.value.trim();
        if (!who || !what) {
          error.textContent = !who ? "Add the child's name first." : "Say what they did.";
          (!who ? child : text).focus();
          return;
        }
        const time = new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
        store.update((st) => {
          const id = uniqueId(`n${st.niceNotes.length + 1}`, st.niceNotes.map((n) => n.id));
          st.niceNotes.unshift({ id, child: who, time, text: what, tag: tag.value, mention: mention.checked });
        });
        lastStatus = `Logged a kind thing for ${who}.`;
        render();
        announce(status, lastStatus);
      },
    },
    h("div", { class: "field" }, h("label", { for: "child" }, "Child"), child),
    h("div", { class: "field" }, h("label", { for: "what" }, "What happened"), text),
    h("div", { class: "field" }, h("label", { for: "tag" }, "Kind of kindness"), tag),
    h("label", { class: "check" }, mention, "Mention in Santa's reply"),
    error,
    h("button", { type: "submit", class: "btn btn-pine btn-block" }, icon("plus", { size: 18 }), "Log a kind thing")
  );

  fill(main, 
    h(
      "div",
      { class: "page-head" },
      h("p", { class: "eyebrow" }, "Nice notes · Pip, kindness team"),
      h("h1", { class: "title" }, "Kind things today")
    ),
    h("div", { class: "notice notice-ink" }, h("p", {}, h("strong", {}, "Notes celebrate kindness. "), "They are never used to hold presents back.")),
    h("ul", { class: "stack", style: "list-style: none; margin: 0; padding: 0" }, s.niceNotes.map(noteCard)),
    h("p", { class: "small muted", style: "text-align: center; margin: 0" }, "No scores, no rankings, no naughty list."),
    h("section", { class: "card stack", "aria-labelledby": "log-title" }, h("h2", { id: "log-title" }, "Log a kind thing"), form),
    status
  );
  status.textContent = lastStatus;
}

render();
