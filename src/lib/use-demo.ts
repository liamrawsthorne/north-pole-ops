import { useCallback, useSyncExternalStore } from "react"
import { store } from "./store.js"
import type { DemoState } from "./types"

// One shared copy of the demo state for every page, kept in this browser.
const listeners = new Set<() => void>()
let snapshot = store.load() as DemoState

function emit() {
  snapshot = store.load() as DemoState
  listeners.forEach((l) => l())
}

if (typeof window !== "undefined") {
  window.addEventListener("storage", emit)
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function useDemo() {
  const state = useSyncExternalStore(subscribe, () => snapshot)
  const update = useCallback((fn: (s: DemoState) => void) => {
    store.update(fn)
    emit()
  }, [])
  return [state, update] as const
}

export function resetDemo() {
  store.reset()
  emit()
}
