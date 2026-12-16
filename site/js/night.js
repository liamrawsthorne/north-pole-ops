// Christmas Eve as Sleigh ops models it. Santa reaches each time zone at its local
// midnight, so the night runs west from UTC+14 to UTC-12: 27 one-hour slots, from
// 09:30 UTC on 24 December to 12:30 UTC on 25 December. Everything else here
// (stamina, weather, mince pies) is made up for the demo, but follows the clock.

export const HOUR = 3600000;
const MINUTE = 60000;

// Standard time in December, so southern-hemisphere places are on summer time.
export const ZONES = [
  { offset: 14, regions: "Kiribati (Line Islands)" },
  { offset: 13, regions: "New Zealand, Tonga, Samoa", label: "New Zealand" },
  { offset: 12, regions: "Fiji, Marshall Islands" },
  { offset: 11, regions: "Sydney, Melbourne, Solomon Islands", label: "Sydney" },
  { offset: 10, regions: "Brisbane, Guam" },
  { offset: 9, regions: "Japan, South Korea", label: "Japan" },
  { offset: 8, regions: "China, Singapore, Perth" },
  { offset: 7, regions: "Thailand, Vietnam, Jakarta" },
  { offset: 6, regions: "Bangladesh, Kazakhstan" },
  { offset: 5, regions: "Pakistan, Uzbekistan" },
  { offset: 4, regions: "Dubai, Mauritius" },
  { offset: 3, regions: "Moscow, Istanbul, Nairobi", label: "Moscow" },
  { offset: 2, regions: "Greece, Finland, Egypt" },
  { offset: 1, regions: "Most of Europe" },
  { offset: 0, regions: "UK, Ireland, Portugal", label: "UK" },
  { offset: -1, regions: "Azores, Cape Verde" },
  { offset: -2, regions: "South Georgia" },
  { offset: -3, regions: "Brazil, Argentina, Chile" },
  { offset: -4, regions: "Atlantic Canada, Puerto Rico" },
  { offset: -5, regions: "New York, Toronto, Lima", label: "New York" },
  { offset: -6, regions: "Chicago, Mexico City" },
  { offset: -7, regions: "Denver, Phoenix" },
  { offset: -8, regions: "Los Angeles, Vancouver", label: "Los Angeles" },
  { offset: -9, regions: "Alaska" },
  { offset: -10, regions: "Hawaii", label: "Hawaii" },
  { offset: -11, regions: "American Samoa, Niue" },
  { offset: -12, regions: "Baker Island (nobody lives there)" },
];

export const REINDEER = [
  { name: "Rudolph", drain: 0.36 },
  { name: "Dasher", drain: 0.4 },
  { name: "Dancer", drain: 0.44 },
  { name: "Prancer", drain: 0.37 },
  { name: "Vixen", drain: 0.47 },
  { name: "Comet", drain: 0.41 },
  { name: "Cupid", drain: 0.39 },
  { name: "Donner", drain: 0.48 },
  { name: "Blitzen", drain: 0.43 },
];

export const WEATHER = [
  { zone: 9, kind: "Snow", place: "Hokkaido", effect: "Heavy snow, so rooftops are slippy." },
  { zone: 1, kind: "Wind", place: "Bay of Biscay", effect: "Route moved south of the storm." },
  { zone: 0, kind: "Fog", place: "Pennines", effect: "Rudolph leading. Stops slowed by about a minute.", fog: true },
  { zone: -1, kind: "Clear", place: "North Atlantic", effect: "Good crossing to Newfoundland." },
  { zone: -5, kind: "Fog", place: "Great Lakes", effect: "Rudolph leading again.", fog: true },
  { zone: -7, kind: "Snow", place: "Rocky Mountains", effect: "Fresh snow, so landings are soft." },
];

// The demo family's stop: UK time zone, 12 minutes after midnight.
export const HOME_ZONE = 0;
export const HOME_MINUTES_AFTER_MIDNIGHT = 12;

const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));

// UTC time of local midnight on Christmas Eve night for a zone.
export function midnightUTC(year, offset) {
  return Date.UTC(year, 11, 25) - offset * HOUR;
}

export function nightWindow(year) {
  return {
    year,
    start: midnightUTC(year, 14) - HOUR / 2,
    end: midnightUTC(year, -12) + HOUR / 2,
  };
}

// The night that `t` belongs to: this year's until two days after it ends, then next year's.
export function nightFor(t) {
  const year = new Date(t).getUTCFullYear();
  const w = nightWindow(year);
  return t < w.end + 2 * 24 * HOUR ? w : nightWindow(year + 1);
}

export function santaAt(t) {
  const w = nightFor(t);
  const phase = t < w.start ? "before" : t >= w.end ? "after" : "during";
  const progress = clamp((t - w.start) / (w.end - w.start), 0, 1);
  let offset = null;
  let zoneFraction = 0;
  if (phase === "during") {
    offset = clamp(Math.round((midnightUTC(w.year, 0) - t) / HOUR), -12, 14);
    zoneFraction = clamp((t - (midnightUTC(w.year, offset) - HOUR / 2)) / HOUR, 0, 1);
  }
  return { phase, progress, offset, zoneFraction, window: w };
}

export function zoneStatuses(state) {
  return ZONES.map((z) => {
    let status = "upcoming";
    if (state.phase === "after") status = "delivered";
    else if (state.phase === "during") {
      status = z.offset > state.offset ? "delivered" : z.offset === state.offset ? "now" : "upcoming";
    }
    return { ...z, status };
  });
}

export function zoneLabel(offset) {
  if (offset === 0) return "UTC+0";
  return offset > 0 ? `UTC+${offset}` : `UTC\u2212${Math.abs(offset)}`;
}

export function weatherNear(state) {
  if (state.phase !== "during") return [];
  return WEATHER.filter((w) => w.zone <= state.offset && w.zone >= state.offset - 3);
}

export function fogNow(state) {
  return state.phase === "during" && WEATHER.some((w) => w.fog && w.zone === state.offset);
}

// Stamina falls through the night, comes back a little after the halfway rest
// stop, and fog costs Rudolph extra each time he leads through it.
export function reindeerAt(state) {
  const p = state.progress;
  const fogsLed = WEATHER.filter((w) => w.fog && state.phase !== "before" && (state.phase === "after" || w.zone >= (state.offset ?? 99))).length;
  const herd = REINDEER.map((r) => {
    let stamina = 100 - r.drain * p * 100 + (p > 0.5 ? 12 : 0);
    if (r.name === "Rudolph") stamina -= fogsLed * 9;
    return { name: r.name, stamina: Math.round(clamp(stamina, 5, 100)) };
  });
  const rudolph = herd.find((r) => r.name === "Rudolph");
  let leader = "Dasher";
  if (fogNow(state)) leader = rudolph.stamina >= 50 ? "Rudolph" : "Comet";
  return { herd, leader, rudolphLow: rudolph.stamina < 50 };
}

export function sackAt(state) {
  if (state.phase === "before") return { sack: 1, of: 3, left: 100 };
  if (state.phase === "after") return { sack: 3, of: 3, left: 0 };
  const scaled = state.progress * 3;
  const sack = Math.min(2, Math.floor(scaled));
  return { sack: sack + 1, of: 3, left: Math.round((1 - (scaled - sack)) * 100) };
}

// A made-up count that rises with the night.
export function mincePiesAt(state) {
  return Math.floor(state.progress * 3120000);
}

export function homeStop(state) {
  const arrives = midnightUTC(state.window.year, HOME_ZONE) + HOME_MINUTES_AFTER_MIDNIGHT * MINUTE;
  return { arrives };
}

export function formatDuration(ms) {
  const mins = Math.max(0, Math.round(ms / MINUTE));
  const days = Math.floor(mins / 1440);
  const hours = Math.floor((mins % 1440) / 60);
  const m = mins % 60;
  if (days > 0) return `${days} day${days === 1 ? "" : "s"} ${hours}h`;
  if (hours > 0) return `${hours}h ${m}m`;
  return `${m}m`;
}

export function formatUTC(t) {
  const d = new Date(t);
  const hh = String(d.getUTCHours()).padStart(2, "0");
  const mm = String(d.getUTCMinutes()).padStart(2, "0");
  return `${hh}:${mm} UTC`;
}
