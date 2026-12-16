import { ENTRY_OPTIONS, LEFT_OUT } from "./data.js"
import type { Doorstep } from "./types"

// One line for Santa: how to get in, pets, bedtime and what's left out.
export function summariseDoorstep(d: Doorstep) {
  const entry = ENTRY_OPTIONS.find((o) => o.id === d.entry)
  const left = LEFT_OUT.filter((o) => d.leftOut.includes(o.id)).map((o) => o.label.charAt(0).toLowerCase() + o.label.slice(1))
  const parts: string[] = []
  if (entry) parts.push(entry.label)
  if (d.pets) parts.push(d.pets)
  parts.push(`Asleep by ${d.bedtime}`)
  parts.push(left.length ? `Left out: ${left.join(", ")}` : "Nothing left out")
  if (d.notes) parts.push(d.notes)
  return parts.join(". ") + "."
}
