// Small DOM helpers and the header and footer every page shares.

import { store } from "./store.js";

export const REPO_URL = "https://github.com/liamrawsthorne/north-pole-ops";

export const TOOLS = [
  { id: "wishline", name: "Wishline", href: "wishline.html", stage: "Wish", faces: "families", blurb: "Letters become wishlists. Parents mark Santa gifts and family gifts." },
  { id: "nice-notes", name: "Nice notes", href: "nice-notes.html", stage: "Check", faces: "north-pole", blurb: "Elves log kind acts. Never used to hold presents back." },
  { id: "workshop", name: "Workshop board", href: "workshop.html", stage: "Make", faces: "north-pole", blurb: "Build queue, late changes, shifts and protected breaks." },
  { id: "doorstep", name: "Doorstep notes", href: "doorstep.html", stage: "Prepare", faces: "families", blurb: "How Santa gets in, bedtime, pets and what's left out." },
  { id: "sleigh-ops", name: "Sleigh ops", href: "sleigh-ops.html", stage: "Deliver", faces: "north-pole", blurb: "Live route, sack, reindeer stamina and weather on the night." },
  { id: "boxing-day", name: "Boxing Day desk", href: "boxing-day.html", stage: "After", faces: "families", blurb: "Swaps, repairs and thank-you letters that shape next year." },
];

const SVG_NS = "http://www.w3.org/2000/svg";

// h("div", { class: "x", onclick: fn }, "text", childNode, [more, children])
export function h(tag, attrs, ...children) {
  const el = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs || {})) {
    if (value === null || value === undefined || value === false) continue;
    if (key.startsWith("on") && typeof value === "function") el.addEventListener(key.slice(2), value);
    else if (key === "dataset") Object.assign(el.dataset, value);
    else if (value === true) el.setAttribute(key, "");
    else el.setAttribute(key, String(value));
  }
  append(el, children);
  return el;
}

// Like replaceChildren, but takes arrays and skips null, undefined and false.
export function fill(el, ...children) {
  el.replaceChildren();
  append(el, children);
  return el;
}

function append(el, children) {
  for (const child of children) {
    if (child === null || child === undefined || child === false) continue;
    if (Array.isArray(child)) append(el, child);
    else el.append(child instanceof Node ? child : document.createTextNode(String(child)));
  }
}

// Inline stroke icons, drawn from simple paths.
const ICONS = {
  star: "M12 2 L14 10 L22 12 L14 14 L12 22 L10 14 L2 12 L10 10 Z",
  gift: "M3 9h18v4H3zM5 13h14v8H5zM12 9v12M12 9c-2-4-6-4-6-1s6 1 6 1zm0 0c2-4 6-4 6-1s-6 1-6 1z",
  chat: "M4 5h16v11H9l-5 4z",
  clock: "M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18zM12 7v5l3 2",
  plus: "M12 5v14M5 12h14",
  x: "M6 6l12 12M18 6L6 18",
  arrow: "M5 12h14M13 6l6 6-6 6",
  sleigh: "M2 12h14l4-6M4 12l2 4h12l3-3M8 16v2M16 16v2",
  check: "M5 12l5 5L20 7",
};

export function icon(name, { size = 20, label = null, cls = "icon" } = {}) {
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("width", size);
  svg.setAttribute("height", size);
  svg.setAttribute("class", cls);
  if (label) {
    svg.setAttribute("role", "img");
    svg.setAttribute("aria-label", label);
  } else {
    svg.setAttribute("aria-hidden", "true");
  }
  const path = document.createElementNS(SVG_NS, "path");
  path.setAttribute("d", ICONS[name]);
  svg.append(path);
  return svg;
}

export function mountChrome(activeId) {
  const header = document.getElementById("site-header");
  if (header) {
    header.replaceChildren(
      h("a", { class: "brand", href: "./" }, icon("star", { size: 20, cls: "icon brand-mark" }), h("span", {}, "North Pole Ops")),
      h(
        "nav",
        { class: "tools-nav", "aria-label": "Tools" },
        h(
          "ul",
          {},
          TOOLS.map((t) =>
            h("li", {}, h("a", { href: t.href, "aria-current": t.id === activeId ? "page" : null, dataset: { faces: t.faces } }, t.name))
          )
        )
      )
    );
  }
  const footer = document.getElementById("site-footer");
  if (footer) {
    footer.replaceChildren(
      h("p", {}, "A demo with made-up families. Anything you type stays in this browser and is never sent anywhere."),
      h(
        "div",
        { class: "footer-actions" },
        h(
          "button",
          {
            type: "button",
            class: "link-button",
            onclick: () => {
              store.reset();
              location.reload();
            },
          },
          "Reset the demo"
        ),
        h("a", { href: REPO_URL }, "Code on GitHub")
      )
    );
  }
}

// A polite status line for screen readers and sighted users alike.
export function announce(el, text) {
  el.textContent = "";
  window.setTimeout(() => {
    el.textContent = text;
  }, 30);
}

export function todayLabel(date = new Date()) {
  return date.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });
}
