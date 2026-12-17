import { useState, type FormEvent } from "react"

import { CUTOFF, DEFAULTS, FAMILY } from "@/lib/data.js"
import { diffWishlist, duplicateWarnings, fairness, isPastCutoff, slugify, uniqueId } from "@/lib/logic.js"
import { clone } from "@/lib/store.js"
import { href } from "@/lib/routes"
import type { Giver, Wish } from "@/lib/types"
import { useDemo } from "@/lib/use-demo"
import { Folio, StampToggle, useReceipt } from "../ui"

export function WishlineFolio() {
  const [state, update] = useDemo()
  const [receipt, note] = useReceipt()
  const [draft, setDraft] = useState("")
  const [error, setError] = useState("")

  const items = state.wishlist.items
  const late = isPastCutoff(new Date(), CUTOFF)
  const fair = fairness(items)
  const pending = diffWishlist((state.wishlist.sent || DEFAULTS.wishlist.items) as Wish[], items)
  const dupes = duplicateWarnings(items) as Wish[]
  const santaNote = state.niceNotes.find((n) => n.mention && n.child.startsWith(FAMILY.child))

  const setGiver = (id: string, giver: Giver) =>
    update((s) => {
      const item = s.wishlist.items.find((i) => i.id === id)
      if (item) item.giver = giver
    })

  const add = (e: FormEvent) => {
    e.preventDefault()
    const name = draft.trim()
    if (!name) {
      setError("Write a wish on the line first.")
      return
    }
    const date = new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long" })
    update((s) => {
      const id = uniqueId(slugify(name), s.wishlist.items.map((i) => i.id))
      s.wishlist.items.push({ id, name, source: `Added ${date}`, giver: "santa" })
    })
    setDraft("")
    note(`${name} written into the list.`)
  }

  const send = () => {
    let workshop = 0
    const count = pending.length
    update((s) => {
      const changes = diffWishlist((s.wishlist.sent || DEFAULTS.wishlist.items) as Wish[], s.wishlist.items)
      const ids = s.workshop.late.map((l) => l.id)
      for (const c of changes.filter((c) => c.santa)) {
        const item = s.wishlist.items.find((i) => i.id === c.id)
        const id = uniqueId(`wl-${c.id}`, ids)
        ids.push(id)
        s.workshop.late.unshift({
          id,
          who: `${FAMILY.child}, ${FAMILY.age}`,
          change: c.text,
          detail: late ? "From Wishline, after the cut-off" : "From Wishline, before the cut-off",
          fits: true,
          status: "open",
          build: item && item.giver === "santa" ? item.name : null,
        })
        workshop++
      }
      s.wishlist.sent = clone(s.wishlist.items)
      s.wishlist.sentAt = new Date().toISOString()
    })
    note(`${count} change${count === 1 ? "" : "s"} sent. ${workshop ? `${workshop} went to the workshop.` : "Nothing for the workshop."}`)
  }

  return (
    <>
      <Folio
        id="wishline"
        title={`Wishes from ${FAMILY.child}, aged ${FAMILY.age}`}
        sub={`Kept by ${FAMILY.parent}. ${state.wishlist.sentAt ? `Last sent ${new Date(state.wishlist.sentAt).toLocaleString("en-GB", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" })}.` : "Letter received 14 October."}`}
      >
        <span className={late ? "stamp" : "stamp stamp-ink"}>{late ? "Past the cut-off" : "Closes 20 December"}</span>
      </Folio>

      {receipt}

      <div className="columns">
        <section aria-labelledby="list-title" className="section">
          <h3 id="list-title">On the list</h3>
          <div className="table-wrap">
            <table className="ledger wish-table">
              <thead>
                <tr>
                  <th scope="col" className="no">
                    No.
                  </th>
                  <th scope="col">Wish</th>
                  <th scope="col">Given by</th>
                  <th scope="col">
                    <span className="sr-only">Strike out</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {items.length === 0 && (
                  <tr>
                    <td colSpan={4} className="muted">
                      Nothing on the list yet.
                    </td>
                  </tr>
                )}
                {items.map((item, i) => (
                  <tr key={item.id}>
                    <td className="no">{i + 1}</td>
                    <td>
                      <div className="hand">{item.name}</div>
                      <div className="type small muted">{item.giver === "reply" ? item.note || "Santa will write back" : item.source}</div>
                    </td>
                    <td>
                      {item.giver === "reply" ? (
                        <span className="stamp stamp-ink">Santa writes back</span>
                      ) : (
                        <StampToggle label={`Who gives ${item.name}`} value={item.giver as "santa" | "family"} onChange={(v) => setGiver(item.id, v)} />
                      )}
                    </td>
                    <td>
                      <button
                        type="button"
                        className="text-button strike"
                        aria-label={`Strike ${item.name} off the list`}
                        onClick={() => {
                          update((s) => {
                            s.wishlist.items = s.wishlist.items.filter((x) => x.id !== item.id)
                          })
                          note(`${item.name} struck off.`)
                        }}
                      >
                        ✕
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <form onSubmit={add} noValidate className="field" style={{ marginTop: 8 }}>
            <label htmlFor="new-wish">Add a wish</label>
            <div style={{ display: "flex", gap: 12, alignItems: "flex-end" }}>
              <input
                id="new-wish"
                className="line-input hand-input"
                value={draft}
                maxLength={60}
                autoComplete="off"
                placeholder="something new…"
                aria-invalid={error ? true : undefined}
                aria-describedby={error ? "wish-error" : undefined}
                onChange={(e) => {
                  setDraft(e.target.value)
                  setError("")
                }}
              />
              <button type="submit" className="btn">
                Write it in
              </button>
            </div>
            {error && (
              <p id="wish-error" className="error">
                {error}
              </p>
            )}
          </form>
        </section>

        <aside className="section" aria-label="About this list">
          {dupes.map((d) => (
            <div className="slip" key={d.id}>
              <span className="slip-title">Note from the post room</span>
              <p>
                {d.alsoOn} is buying the {d.name.toLowerCase()} too. Make it a family gift so {FAMILY.child} doesn't get two.
              </p>
              <button type="button" className="btn" style={{ alignSelf: "flex-start" }} onClick={() => setGiver(d.id, "family")}>
                Make it a family gift
              </button>
            </div>
          ))}

          <div className="slip">
            <span className="slip-title">From Santa</span>
            <p className="type" style={{ fontSize: 30, fontWeight: 700, lineHeight: 1.1 }}>
              {fair.label}
            </p>
            <p className="small muted">{fair.message}</p>
          </div>

          {santaNote && (
            <div className="index-card">
              <div className="card-head">Santa's reply will mention</div>
              <p>{santaNote.text}</p>
            </div>
          )}

          <div className="slip">
            <span className="slip-title">Send to the North Pole</span>
            {pending.length ? (
              <ul className="small" style={{ margin: 0, paddingLeft: 18 }}>
                {pending.map((c) => (
                  <li key={c.id + c.text}>{c.text}</li>
                ))}
              </ul>
            ) : (
              <p className="small muted">The North Pole has the latest list.</p>
            )}
            <button type="button" className="btn btn-red" disabled={pending.length === 0} onClick={send}>
              {pending.length ? `Send ${pending.length} change${pending.length === 1 ? "" : "s"}` : "Up to date"}
            </button>
            {state.workshop.late.some((l) => l.status === "open" && l.id.startsWith("wl-")) && (
              <a href={href("workshop")} className="type small">
                See them in the workshop
              </a>
            )}
          </div>
        </aside>
      </div>
    </>
  )
}
