import { useState } from "react"

import { FAMILY } from "@/lib/data.js"
import { href } from "@/lib/routes"
import type { GiftAftercare } from "@/lib/types"
import { useDemo } from "@/lib/use-demo"
import { Folio, useReceipt } from "../ui"

const ACTIONS: { id: GiftAftercare["action"]; label: string; stamp: string; cls: string }[] = [
  { id: "good", label: "All good", stamp: "All good", cls: "stamp stamp-faint" },
  { id: "swap", label: "Swap it", stamp: "Swap", cls: "stamp" },
  { id: "repair", label: "Needs mending", stamp: "To mend", cls: "stamp stamp-green" },
]

export function BoxingDayFolio() {
  const [state, update] = useDemo()
  const [receipt, note] = useReceipt()
  const [letter, setLetter] = useState(state.boxing.letter || "")
  const [letterError, setLetterError] = useState("")
  const gifts = state.wishlist.items.filter((i) => i.giver === "santa" || i.giver === "family")

  const setGift = (id: string, patch: Partial<GiftAftercare>) =>
    update((s) => {
      s.boxing.gifts[id] = { ...(s.boxing.gifts[id] ?? { action: "good", note: "" }), ...patch }
    })

  return (
    <>
      <Folio id="boxing-day" title="Returns and thanks" sub={`${FAMILY.child}'s presents, as written on her Wishline. Kept by ${FAMILY.parent}.`}>
        <span className="stamp stamp-ink">Opens 26 December</span>
      </Folio>

      {receipt}

      <div className="columns">
        <section aria-labelledby="returns-title" className="section">
          <h3 id="returns-title">Swaps and mending</h3>
          {gifts.length === 0 ? (
            <p className="muted">
              No presents written down yet. <a href={href("wishline")}>Add some on the Wishline</a>.
            </p>
          ) : (
            <div className="table-wrap">
              <table className="ledger">
                <thead>
                  <tr>
                    <th scope="col">Present</th>
                    <th scope="col">What's needed</th>
                    <th scope="col">Details</th>
                  </tr>
                </thead>
                <tbody>
                  {gifts.map((g) => {
                    const after = state.boxing.gifts[g.id] ?? { action: "good", note: "" }
                    const action = ACTIONS.find((a) => a.id === after.action) ?? ACTIONS[0]
                    return (
                      <tr key={g.id}>
                        <td>
                          <div className="hand" style={{ fontSize: 24 }}>
                            {g.name}
                          </div>
                          <div className="type small muted">{g.giver === "santa" ? "From Santa" : "From family"}</div>
                        </td>
                        <td>
                          <div style={{ display: "flex", flexDirection: "column", gap: 8, alignItems: "flex-start" }}>
                            <select
                              className="line-select"
                              style={{ minWidth: 170 }}
                              value={after.action}
                              aria-label={`What's needed for ${g.name}`}
                              onChange={(e) => {
                                const v = e.target.value as GiftAftercare["action"]
                                setGift(g.id, { action: v })
                                note(`${g.name}: ${ACTIONS.find((a) => a.id === v)!.label.toLowerCase()}.`)
                              }}
                            >
                              {ACTIONS.map((a) => (
                                <option key={a.id} value={a.id}>
                                  {a.label}
                                </option>
                              ))}
                            </select>
                            <span className={action.cls}>{action.stamp}</span>
                          </div>
                        </td>
                        <td style={{ minWidth: 180 }}>
                          {after.action !== "good" ? (
                            <input
                              className="line-input"
                              defaultValue={after.note}
                              maxLength={100}
                              placeholder={after.action === "swap" ? "Swap it for…" : "What's broken?"}
                              aria-label={after.action === "swap" ? `Swap ${g.name} for` : `What's broken on ${g.name}`}
                              onBlur={(e) => {
                                const v = e.target.value.trim()
                                if (v !== after.note) setGift(g.id, { note: v })
                              }}
                            />
                          ) : (
                            <span className="muted small">Nothing to do</span>
                          )}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <aside className="section" aria-label="Thanks">
          <div className="field">
            <label htmlFor="letter">{FAMILY.child}'s thank-you letter</label>
            <textarea
              id="letter"
              className="ruled"
              value={letter}
              maxLength={500}
              placeholder="Dear Santa, thank you for…"
              aria-invalid={letterError ? true : undefined}
              onChange={(e) => {
                setLetter(e.target.value)
                setLetterError("")
              }}
            />
            {letterError && (
              <p className="error" role="alert">
                {letterError}
              </p>
            )}
          </div>
          <button
            type="button"
            className="btn btn-red"
            style={{ alignSelf: "flex-start" }}
            onClick={() => {
              const text = letter.trim()
              if (!text) return setLetterError("Write a few words first.")
              update((s) => {
                s.boxing.letter = text
                s.boxing.sentAt = new Date().toISOString()
              })
              note("Letter posted. The elves have pinned it up in the workshop.")
            }}
          >
            {state.boxing.sentAt ? "Post the new letter" : "Post it to Santa"}
          </button>

          {gifts.length > 0 && (
            <fieldset style={{ marginTop: 12 }}>
              <legend className="legend">What did {FAMILY.child} love most?</legend>
              {gifts.map((g) => (
                <label key={g.id} className="tick">
                  <input
                    type="radio"
                    name="loved"
                    value={g.id}
                    checked={state.boxing.loved === g.id}
                    onChange={() => {
                      update((s) => {
                        s.boxing.loved = g.id
                      })
                      note(`Noted for next year: ${FAMILY.child} loved the ${g.name.toLowerCase()}.`)
                    }}
                  />
                  {g.name}
                </label>
              ))}
              <p className="small muted" style={{ marginTop: 6 }}>
                Answers help shape next year's Wishline.
              </p>
            </fieldset>
          )}
        </aside>
      </div>
    </>
  )
}
