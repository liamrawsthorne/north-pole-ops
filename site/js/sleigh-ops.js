import { FAMILY, ENTRY_OPTIONS, LEFT_OUT, NEARBY_STOPS } from "./data.js";
import { store } from "./store.js";
import { h, fill, icon, mountChrome } from "./ui.js";
import {
  HOUR,
  ZONES,
  santaAt,
  nightFor,
  zoneStatuses,
  zoneLabel,
  weatherNear,
  fogNow,
  reindeerAt,
  sackAt,
  mincePiesAt,
  homeStop,
  formatDuration,
  formatUTC,
} from "./night.js";

mountChrome("sleigh-ops");

const MINUTE = 60000;
const main = document.getElementById("main");
const OVER = { 0: "the UK", 1: "Europe", 2: "Greece and Finland", "-4": "Atlantic Canada", "-12": "Baker Island" };

const night = nightFor(Date.now());
const NIGHT_MINUTES = Math.round((night.end - night.start) / MINUTE);
const DEFAULT_PREVIEW = Math.round((night.start + 14 * HOUR + 11 * MINUTE - night.start) / MINUTE); // 23:41 UTC

let mode = santaAt(Date.now()).phase === "during" ? "live" : "preview";
let previewMinutes = DEFAULT_PREVIEW;
let playTimer = null;

const headline = h("h1", { class: "title", id: "headline" });
const eyebrow = h("p", { class: "eyebrow" });
const pill = h("span", { class: "live-pill" });
const clock = h("span", { class: "clock" });
const slider = h("input", { id: "when", type: "range", min: "0", max: String(NIGHT_MINUTES), step: "1", value: String(previewMinutes) });
const playBtn = h("button", { type: "button", class: "btn btn-secondary" });
const liveBtn = h("button", { type: "button", class: "btn btn-secondary" }, "Back to live");
const liveNote = h("p", { class: "small", style: "margin: 0; flex-basis: 100%; color: #9fb0c4" });
const stats = h("div", { class: "stats" });
const stripSummary = h("p", { class: "visually-hidden" });
const strip = h("div", { class: "strip", "aria-hidden": "true" });
const stripScroll = h("div", { class: "strip-scroll" }, strip);
const reindeer = h("div", { class: "stack" });
const weather = h("div", { class: "stack" });
const stops = h("div", { class: "stack" });

function currentTime() {
  return mode === "live" ? Date.now() : night.start + previewMinutes * MINUTE;
}

function stat(label, value, sub, gold = false) {
  return h(
    "div",
    { class: "panel stat" },
    h("span", { class: "stat-label" }, label),
    h("span", { class: gold ? "stat-value stat-gold" : "stat-value" }, value),
    h("span", { class: "stat-label" }, sub)
  );
}

function doorstepSummary() {
  const d = store.load().doorstep;
  if (!d) return null;
  const entry = ENTRY_OPTIONS.find((o) => o.id === d.entry);
  const left = LEFT_OUT.filter((o) => d.leftOut.includes(o.id)).map((o) => o.label.charAt(0).toLowerCase() + o.label.slice(1));
  const parts = [];
  if (entry) parts.push(entry.label);
  if (d.pets) parts.push(d.pets);
  parts.push(`Asleep by ${d.bedtime}`);
  parts.push(left.length ? `Left out: ${left.join(", ")}` : "Nothing left out");
  if (d.notes) parts.push(d.notes);
  return parts.join(". ") + ".";
}

function update() {
  const t = currentTime();
  const state = santaAt(t);
  const realPhase = santaAt(Date.now()).phase;
  const zone = state.offset !== null ? ZONES.find((z) => z.offset === state.offset) : null;

  eyebrow.textContent = `Sleigh ops · Christmas Eve, 24 December ${night.year}`;
  if (state.phase === "before") headline.textContent = `Santa leaves in ${formatDuration(night.start - t)}`;
  else if (state.phase === "after") headline.textContent = "Every stop delivered";
  else headline.textContent = `Santa is over ${OVER[state.offset] || zone.regions.split(",")[0]}`;

  pill.className = mode === "live" ? "live-pill" : "live-pill preview";
  pill.replaceChildren(h("span", { class: "live-dot" }), mode === "live" ? "Live" : "Preview");
  clock.textContent = formatUTC(t);

  // Controls
  slider.value = String(Math.round((Math.min(Math.max(t, night.start), night.end) - night.start) / MINUTE));
  slider.setAttribute("aria-valuetext", `${formatUTC(t)}, ${zone ? zoneLabel(zone.offset) : state.phase === "before" ? "before the night" : "after the night"}`);
  playBtn.replaceChildren(playTimer ? "Pause" : "Play the night");
  liveBtn.hidden = !(realPhase === "during" && mode === "preview");
  if (realPhase === "during") liveNote.textContent = mode === "live" ? "Following the real clock. Drag the slider to look ahead or back." : "You're previewing. Go back to live to follow the real clock.";
  else if (realPhase === "before") liveNote.textContent = `Goes live at ${formatUTC(night.start)} on 24 December, in ${formatDuration(night.start - Date.now())}. Until then, drag to preview the night.`;
  else liveNote.textContent = "That's this year's night done. Drag to replay it.";

  // Stats
  const sack = sackAt(state);
  stats.replaceChildren(
    state.phase === "during"
      ? stat("Current zone", zoneLabel(state.offset), zone.regions)
      : stat("Current zone", state.phase === "before" ? "Not yet" : "Home", state.phase === "before" ? "First stop: Kiribati, UTC+14" : "Back at the North Pole"),
    stat(
      "Homes done in this zone",
      `${state.phase === "after" ? 100 : Math.round(state.zoneFraction * 100)}%`,
      state.phase === "during" ? "On schedule" : state.phase === "before" ? "Waiting for midnight" : "Every zone"
    ),
    stat("Sack left", `${sack.left}%`, `Sack ${sack.sack} of ${sack.of}`),
    stat("Mince pies eaten", mincePiesAt(state).toLocaleString("en-GB"), "A made-up count", true)
  );

  // Time-zone strip
  const zones = zoneStatuses(state);
  const delivered = zones.filter((z) => z.status === "delivered").length;
  stripSummary.textContent =
    state.phase === "during"
      ? `${delivered} time zones delivered. Now in ${zoneLabel(state.offset)}, ${zone.regions}. ${zones.length - delivered - 1} still to come.`
      : state.phase === "before"
        ? "No time zones delivered yet."
        : "All 27 time zones delivered.";
  strip.replaceChildren(
    ...zones.map((z) =>
      h(
        "div",
        { class: "zone", dataset: { status: z.status }, title: `${zoneLabel(z.offset)}: ${z.regions}` },
        h("div", { class: "zone-sleigh" }, z.status === "now" ? icon("sleigh", { size: 22 }) : null),
        h("div", { class: "zone-bar" }),
        h("span", { class: "zone-offset" }, z.offset === 0 ? "0" : z.offset > 0 ? `+${z.offset}` : `\u2212${Math.abs(z.offset)}`),
        h("span", { class: "zone-place" }, z.label || "")
      )
    )
  );

  // On narrow screens the strip scrolls: keep Santa's zone in view.
  const nowZone = strip.querySelector('[data-status="now"]');
  if (nowZone && stripScroll.scrollWidth > stripScroll.clientWidth) {
    stripScroll.scrollLeft = nowZone.offsetLeft - stripScroll.clientWidth / 2 + nowZone.offsetWidth / 2;
  }

  // Reindeer
  const herd = reindeerAt(state);
  const fog = fogNow(state);
  const fogPlace = fog ? weatherNear(state).find((w) => w.fog && w.zone === state.offset).place : null;
  let note;
  if (state.phase === "before") note = h("p", { class: "calm-night" }, "All nine are rested and ready.");
  else if (state.phase === "after") note = h("p", { class: "calm-night" }, "Resting in the stables until next year.");
  else if (fog && herd.rudolphLow) note = h("p", { class: "alert-night" }, h("strong", {}, `Fog over the ${fogPlace}. `), "Rudolph is tired, so Comet is leading.");
  else if (fog) note = h("p", { class: "alert-night" }, h("strong", {}, `Rudolph is leading through fog over the ${fogPlace}. `), "Comet takes over if he drops below 50%.");
  else note = h("p", { class: "calm-night" }, `${herd.leader} is leading. Rudolph saves his nose for the next fog.`);
  reindeer.replaceChildren(
    ...herd.herd.map((r) =>
      h(
        "div",
        { class: "deer", dataset: { low: String(r.stamina < 50), lead: String(fog && r.name === herd.leader) } },
        h("span", { class: "deer-name" }, r.name),
        h("div", { class: "deer-bar", role: "img", "aria-label": `${r.name}: ${r.stamina}% stamina` }, h("span", { style: `width: ${r.stamina}%` })),
        h("span", { class: "deer-pct", "aria-hidden": "true" }, `${r.stamina}%`)
      )
    ),
    note
  );

  // Weather
  const near = weatherNear(state);
  weather.replaceChildren(
    ...(near.length
      ? near.map((w) =>
          h(
            "div",
            { class: "weather", dataset: { fog: String(!!w.fog) } },
            h("span", { class: "weather-title" }, `${w.kind} · ${w.place}`),
            h("span", { class: "weather-effect" }, `${zoneLabel(w.zone)}. ${w.effect}`)
          )
        )
      : [
          h(
            "p",
            { class: "calm-night" },
            state.phase === "before" ? "Forecasts start on Christmas Eve morning." : state.phase === "after" ? "No more flying this year." : "Clear skies on the next stretch."
          ),
        ])
  );

  // Stops
  const home = homeStop(state).arrives;
  let homeWhen;
  if (t < home - 5 * MINUTE) homeWhen = `in ${formatDuration(home - t)}`;
  else if (t <= home + 5 * MINUTE) homeWhen = "now";
  else homeWhen = `delivered at ${formatUTC(home)}`;
  const summary = doorstepSummary();
  stops.replaceChildren(
    h(
      "div",
      { class: "stop stop-home" },
      h("span", { class: "stop-title" }, `${FAMILY.street} · ${homeWhen}`),
      summary
        ? h("span", { class: "stop-note" }, summary)
        : h("span", { class: "stop-note" }, "No doorstep notes yet. ", h("a", { href: "doorstep.html" }, "Add them"), " so Santa knows how to get in.")
    ),
    ...NEARBY_STOPS.map((stop, i) =>
      h(
        "div",
        { class: "stop" },
        h("span", { class: "stop-title" }, `${stop.street} · ${i === 0 ? "a minute later" : "two minutes later"}`),
        h("span", { class: "stop-note" }, stop.note)
      )
    )
  );
}

function stopPlaying() {
  if (playTimer) window.clearInterval(playTimer);
  playTimer = null;
}

slider.addEventListener("input", () => {
  stopPlaying();
  mode = "preview";
  previewMinutes = Number(slider.value);
  update();
});

playBtn.addEventListener("click", () => {
  if (playTimer) {
    stopPlaying();
    update();
    return;
  }
  if (mode === "live") {
    previewMinutes = Math.round((Math.min(Math.max(Date.now(), night.start), night.end) - night.start) / MINUTE);
  }
  mode = "preview";
  if (previewMinutes >= NIGHT_MINUTES) previewMinutes = 0;
  playTimer = window.setInterval(() => {
    previewMinutes = Math.min(NIGHT_MINUTES, previewMinutes + 6);
    if (previewMinutes >= NIGHT_MINUTES) stopPlaying();
    update();
  }, 120);
  update();
});

liveBtn.addEventListener("click", () => {
  stopPlaying();
  mode = "live";
  update();
});

fill(main, 
  h(
    "div",
    { class: "spread", style: "flex-wrap: wrap; align-items: flex-end" },
    h("div", { class: "page-head" }, eyebrow, headline),
    h("div", { class: "row" }, pill, clock)
  ),
  h(
    "div",
    { class: "panel scrubber" },
    h("label", { for: "when" }, "Preview the night"),
    slider,
    h("div", { class: "btn-row" }, playBtn, liveBtn),
    liveNote
  ),
  stats,
  h(
    "section",
    { class: "panel stack", "aria-labelledby": "strip-title", style: "gap: 14px" },
    h(
      "div",
      { class: "spread", style: "flex-wrap: wrap" },
      h("h2", { id: "strip-title", style: "font-size: 17px" }, "The night moves west"),
      h(
        "div",
        { class: "legend", "aria-hidden": "true" },
        h("span", {}, h("span", { class: "swatch", style: "background: #2f8f6a" }), "Delivered"),
        h("span", {}, h("span", { class: "swatch", style: "background: #f2c14e" }), "Now"),
        h("span", {}, h("span", { class: "swatch", style: "background: #2a3b58" }), "Still to come")
      )
    ),
    stripSummary,
    stripScroll
  ),
  h(
    "div",
    { class: "night-grid" },
    h("section", { class: "panel", "aria-labelledby": "deer-title" }, h("h2", { id: "deer-title", style: "font-size: 17px" }, "Reindeer stamina"), reindeer),
    h("section", { class: "panel", "aria-labelledby": "weather-title" }, h("h2", { id: "weather-title", style: "font-size: 17px" }, "Weather on the route"), weather),
    h(
      "section",
      { class: "panel", "aria-labelledby": "stops-title" },
      h("div", { class: "spread" }, h("h2", { id: "stops-title", style: "font-size: 17px" }, "Next stops"), h("span", { class: "small", style: "color: #9fb0c4" }, "From Doorstep notes")),
      stops
    )
  )
);

update();
window.setInterval(() => {
  if (mode === "live") update();
}, 20000);
