import { useState, type FormEvent } from "react"

import { KIND_TAGS } from "@/lib/data.js"
import { uniqueId } from "@/lib/logic.js"
import { useDemo } from "@/lib/use-demo"
import { Folio, useReceipt } from "../ui"

export function NiceNotesFolio() {
  const [state, update] = useDemo()
  const [receipt, note] = useReceipt()
  const [child, setChild] = useState("")
  const [what, setWhat] = useState("")
  const [tag, setTag] = useState<string>(KIND_TAGS[0])
  const [mention, setMention] = useState(false)
  const [error, setError] = useState<{ field: "child" | "what"; text: string } | null>(null)

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const who = child.trim()
    const text = what.trim()
    if (!who) return setError({ field: "child", text: "Write the child's name first." })
    if (!text) return setError({ field: "what", text: "Say what they did." })
    const time = new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })
    update((s) => {
      const id = uniqueId(`n${s.niceNotes.length + 1}`, s.niceNotes.map((n) => n.id))
      s.niceNotes.unshift({ id, child: who, time, text, tag, mention })
    })
    setChild("")
    setWhat("")
    setMention(false)
    setError(null)
    note(`Written in the kindness book for ${who}.`)
  }

  return (
    <>
      <Folio id="nice-notes" title="The kindness book" sub="Kept today by Pip, of the kindness team.">
        <span className="stamp stamp-green">No naughty list</span>
      </Folio>

      <div className="slip">
        <span className="slip-title">The rule of this book</span>
        <p>Notes celebrate kindness. They are never used to hold presents back. No scores, no rankings.</p>
      </div>

      {receipt}

      <div className="columns">
        <section aria-labelledby="today-title" className="section">
          <h3 id="today-title">Written today</h3>
          <div className="table-wrap">
            <table className="ledger">
              <thead>
                <tr>
                  <th scope="col">Time</th>
                  <th scope="col">Child</th>
                  <th scope="col">What happened</th>
                  <th scope="col">For Santa's reply</th>
                </tr>
              </thead>
              <tbody>
                {state.niceNotes.map((n) => (
                  <tr key={n.id}>
                    <td className="type small muted">{n.time}</td>
                    <td style={{ whiteSpace: "nowrap" }}>{n.child}</td>
                    <td>
                      <div className="hand" style={{ fontSize: 23 }}>
                        {n.text}
                      </div>
                      <span className="stamp stamp-ink" style={{ marginTop: 6, fontSize: 11 }}>
                        {n.tag}
                      </span>
                    </td>
                    <td>
                      <label className="tick">
                        <input
                          type="checkbox"
                          checked={n.mention}
                          onChange={(e) => {
                            const on = e.target.checked
                            update((s) => {
                              const x = s.niceNotes.find((y) => y.id === n.id)
                              if (x) x.mention = on
                            })
                            note(on ? `Santa will mention ${n.child.split(",")[0]}'s kindness.` : "Taken out of Santa's reply.")
                          }}
                        />
                        <span className="sr-only">Mention {n.child.split(",")[0]}'s note in Santa's reply</span>
                        <span aria-hidden="true" className="type small">
                          {n.mention ? "Yes" : "No"}
                        </span>
                      </label>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section aria-labelledby="write-title" className="section">
          <h3 id="write-title">Write a kind thing</h3>
          <form onSubmit={submit} noValidate className="form">
            <div className="field">
              <label htmlFor="child">Child</label>
              <input
                id="child"
                className="line-input"
                value={child}
                maxLength={40}
                autoComplete="off"
                placeholder="Name and age, like Maya, 7"
                aria-invalid={error?.field === "child" ? true : undefined}
                onChange={(e) => {
                  setChild(e.target.value)
                  setError(null)
                }}
              />
            </div>
            <div className="field">
              <label htmlFor="what">What happened</label>
              <textarea
                id="what"
                className="ruled"
                value={what}
                maxLength={200}
                placeholder="What did they do?"
                aria-invalid={error?.field === "what" ? true : undefined}
                onChange={(e) => {
                  setWhat(e.target.value)
                  setError(null)
                }}
              />
            </div>
            <div className="field">
              <label htmlFor="tag">Kind of kindness</label>
              <select id="tag" className="line-select" value={tag} onChange={(e) => setTag(e.target.value)}>
                {KIND_TAGS.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </div>
            <label className="tick">
              <input type="checkbox" checked={mention} onChange={(e) => setMention(e.target.checked)} />
              Mention it in Santa's reply
            </label>
            {error && (
              <p className="error" role="alert">
                {error.text}
              </p>
            )}
            <button type="submit" className="btn btn-green" style={{ alignSelf: "flex-start" }}>
              Write it in the book
            </button>
          </form>
        </section>
      </div>
    </>
  )
}
