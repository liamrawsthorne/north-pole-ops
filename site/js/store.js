// Demo state, kept only in this browser's localStorage. If storage is blocked
// (private browsing in some browsers), it falls back to memory for this visit.

import { DEFAULTS } from "./data.js";

const KEY = "north-pole-ops-demo-v1";

function memoryStorage() {
  const m = new Map();
  return {
    getItem: (k) => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => m.set(k, String(v)),
    removeItem: (k) => m.delete(k),
  };
}

function pickStorage() {
  try {
    const s = globalThis.localStorage;
    const probe = "__npo_probe__";
    s.setItem(probe, "1");
    s.removeItem(probe);
    return s;
  } catch (e) {
    return memoryStorage();
  }
}

export function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

export function createStore(storage = pickStorage()) {
  function load() {
    let saved = null;
    try {
      saved = JSON.parse(storage.getItem(KEY) || "null");
    } catch (e) {
      saved = null;
    }
    const state = clone(DEFAULTS);
    if (saved && typeof saved === "object") {
      for (const key of Object.keys(DEFAULTS)) {
        if (key in saved) state[key] = saved[key];
      }
    }
    return state;
  }

  function save(state) {
    try {
      storage.setItem(KEY, JSON.stringify(state));
    } catch (e) {
      // Storage full or blocked: the change lasts until the page closes.
    }
  }

  function update(fn) {
    const state = load();
    fn(state);
    save(state);
    return state;
  }

  function reset() {
    try {
      storage.removeItem(KEY);
    } catch (e) {
      // Nothing to remove.
    }
  }

  return { load, save, update, reset };
}

export const store = createStore();
