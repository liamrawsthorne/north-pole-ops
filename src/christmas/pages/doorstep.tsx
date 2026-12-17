import { useState, type FormEvent } from "react"

import { BEDTIMES, ENTRY_OPTIONS, FAMILY, LEFT_OUT } from "@/lib/data.js"
import { summariseDoorstep } from "@/lib/doorstep-summary"
import { href } from "@/lib/routes"
import type { Doorstep } from "@/lib/types"
import { useDemo } from "@/lib/use-demo"
import { Folio, useReceipt } from "../ui"

const STARTER: Doorstep = {
  entry: "magic-key",
  pets: "Biscuit, a nervous spaniel, in the kitchen",
  bedtime: "8:30pm",
  leftOut: ["mince-pie", "carrot"],
  notes: "",
  sentAt: null,
}

export function DoorstepFolio() {
  const [state, update] = useDemo()
  const [receipt, note] = useReceipt()
  const [form, setForm] = useState<Doorstep>({ ...STARTER, ...(state.doorstep || {}) })
  const set = (patch: Partial<Doorstep>) => setForm((f) => ({ ...f, ...patch }))

  const submit = (e: FormEvent) => {
    e.preventDefault()
    update((s) => {
      s.doorstep = { ...form, pets: form.pets.trim(), notes: form.notes.trim(), sentAt: new Date().toISOString() }
    })
    note("Filed with Sleigh ops. Santa will read it at your stop.")
  }

  return (
    <>
      <Folio id="doorstep" title="Instructions for Santa" sub={`Form D-24, for ${FAMILY.street}. Please return by 23 December.`}>
        {state.doorstep?.sentAt ? <span className="stamp stamp-green">Received</span> : <span className="stamp stamp-faint">Not yet received</span>}
      </Folio>

      {receipt}

      <div className="columns">
        <form onSubmit={submit} className="form" aria-label="Doorstep instructions">
          <fieldset>
            <legend className="legend">1. How does Santa get in?</legend>
            {ENTRY_OPTIONS.map((o) => (
              <label key={o.id} className="tick">
                <input type="radio" name="entry" value={o.id} checked={form.entry === o.id} onChange={() => set({ entry: o.id })} />
                {o.label}
              </label>
            ))}
          </fieldset>

          <div className="field">
            <label htmlFor="pets">2. Pets in the house</label>
            <input id="pets" className="line-input" value={form.pets} maxLength={80} autoComplete="off" onChange={(e) => set({ pets: e.target.value })} />
          </div>

          <div className="field">
            <label htmlFor="bedtime">3. Children asleep by</label>
            <select id="bedtime" className="line-select" value={form.bedtime} onChange={(e) => set({ bedtime: e.target.value })}>
              {BEDTIMES.map((b) => (
                <option key={b}>{b}</option>
              ))}
            </select>
          </div>

          <fieldset>
            <legend className="legend">4. Left out for Santa</legend>
            <div className="ticks">
              {LEFT_OUT.map((o) => (
                <label key={o.id} className="tick">
                  <input
                    type="checkbox"
                    checked={form.leftOut.includes(o.id)}
                    onChange={(e) => set({ leftOut: e.target.checked ? [...form.leftOut, o.id] : form.leftOut.filter((x) => x !== o.id) })}
                  />
                  {o.label}
                </label>
              ))}
            </div>
          </fieldset>

          <div className="field">
            <label htmlFor="notes">5. Anything else Santa should know</label>
            <textarea
              id="notes"
              className="ruled"
              style={{ minHeight: 100 }}
              value={form.notes}
              maxLength={200}
              placeholder="Like a creaky stair…"
              onChange={(e) => set({ notes: e.target.value })}
            />
          </div>

          <div className="btn-row" style={{ alignItems: "center" }}>
            <button type="submit" className="btn btn-red">
              {state.doorstep ? "File the changes" : "File with Sleigh ops"}
            </button>
            {state.doorstep && (
              <a href={href("sleigh-ops")} className="type small">
                See it in the flight log
              </a>
            )}
          </div>
        </form>

        <aside className="section" aria-label="What Santa will read">
          <div className="index-card">
            <div className="card-head">{FAMILY.street} · for Santa</div>
            <p>{summariseDoorstep(form)}</p>
          </div>
          <p className="small muted">Only Santa and the Sleigh ops desk read these cards.</p>
        </aside>
      </div>
    </>
  )
}
