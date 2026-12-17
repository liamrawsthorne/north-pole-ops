import { CUTOFF, SHIFTS } from "@/lib/data.js"
import { STAGES, daysToChristmasEve, isPastCutoff, lineProgress, nextStage, uniqueId } from "@/lib/logic.js"
import type { LateChange, Stage, WorkshopCard } from "@/lib/types"
import { useDemo } from "@/lib/use-demo"
import { Folio, useReceipt } from "../ui"

const WORDS = {
  fits: { yes: "Accept", no: "Keep as it was", yesDone: "Accepted", noDone: "Kept as it was" },
  wontFit: { yes: "Ask another team", no: "Santa writes back", yesDone: "Asked another team", noDone: "Santa writes back" },
}

const stageName = (id: string) => STAGES.find((s) => s.id === id)?.name ?? id

export function WorkshopFolio() {
  const [state, update] = useDemo()
  const [receipt, note] = useReceipt()
  const now = new Date()
  const days = daysToChristmasEve(now)
  const progress = lineProgress(state.workshop.cards)
  const open = state.workshop.late.filter((l) => l.status === "open")
  const decided = state.workshop.late.filter((l) => l.status !== "open")

  const move = (card: WorkshopCard) => {
    const next = nextStage(card.stage)
    if (!next) return
    update((s) => {
      const c = s.workshop.cards.find((x) => x.id === card.id)
      if (c) c.stage = next as Stage
    })
    note(`${card.toy} moved to ${stageName(next).toLowerCase()}.`)
  }

  const decide = (item: LateChange, yes: boolean) => {
    const words = item.fits ? WORDS.fits : WORDS.wontFit
    let added = false
    update((s) => {
      const l = s.workshop.late.find((x) => x.id === item.id)
      if (!l) return
      l.status = yes ? "yes" : "no"
      l.decided = yes ? words.yesDone : words.noDone
      if (yes && l.build) {
        const id = uniqueId(`wl-${l.id}`, s.workshop.cards.map((c) => c.id))
        s.workshop.cards.push({ id, toy: l.build, qty: 1, where: `For ${l.who.split(",")[0]}, from Wishline`, stage: "queued" })
        added = true
      }
    })
    note(`${item.who}: ${(yes ? words.yesDone : words.noDone).toLowerCase()}.${added ? ` ${item.build} added to the queue.` : ""}`)
  }

  const lateItem = (item: LateChange) => {
    const words = item.fits ? WORDS.fits : WORDS.wontFit
    return (
      <li key={item.id}>
        <p>
          <strong style={{ fontWeight: 600 }}>{item.who}:</strong> {item.change}
        </p>
        <p className="type small muted" style={{ margin: "2px 0 10px" }}>
          {item.detail}
        </p>
        {item.status === "open" ? (
          <div className="btn-row">
            <button type="button" className="btn btn-green" onClick={() => decide(item, true)}>
              {words.yes}
            </button>
            <button type="button" className="btn" onClick={() => decide(item, false)}>
              {words.no}
            </button>
          </div>
        ) : (
          <span className={item.status === "yes" ? "stamp stamp-green" : "stamp stamp-ink"}>{item.decided}</span>
        )}
      </li>
    )
  }

  return (
    <>
      <Folio
        id="workshop"
        title="The workshop day book"
        sub={`Wooden toys line, shift lead Juniper. ${now.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })}.`}
      >
        <span className="stamp stamp-ink">{isPastCutoff(now, CUTOFF) ? "Wishes closed" : "Wishes close 20 Dec"}</span>
      </Folio>

      <div className="tally">
        <div>
          <span className="label">Wrapped so far</span>
          <span className="figure">{progress.pct}%</span>
          <span className="note">
            {progress.wrapped} of {progress.total} toys
          </span>
        </div>
        <div>
          <span className="label">Days to Christmas Eve</span>
          <span className="figure">{days}</span>
          <span className="note">Sacks packed by route</span>
        </div>
        <div>
          <span className="label">Late changes</span>
          <span className="figure">{open.length}</span>
          <span className="note">{open.length ? "To decide today" : "All decided"}</span>
        </div>
        <div>
          <span className="label">Elves on shift</span>
          <span className="figure">{SHIFTS.reduce((n, s) => n + s.elves, 0)}</span>
          <span className="note">Across three shifts</span>
        </div>
      </div>

      {receipt}

      <section aria-label="Build queue" className="daybook">
        {STAGES.map((stage) => {
          const cards = state.workshop.cards.filter((c) => c.stage === stage.id)
          return (
            <section key={stage.id} aria-labelledby={`col-${stage.id}`}>
              <h3 id={`col-${stage.id}`}>
                <span>{stage.name}</span>
                <span className="muted">{cards.length}</span>
              </h3>
              {cards.length === 0 && <p className="small muted">Nothing here.</p>}
              <ul>
                {cards.map((card) => {
                  const next = nextStage(card.stage)
                  return (
                    <li key={card.id}>
                      <div className="toy">{card.toy}</div>
                      <div className="meta">
                        {card.qty} · {card.where}
                      </div>
                      {next && (
                        <button
                          type="button"
                          className="text-button"
                          onClick={() => move(card)}
                          aria-label={`Move ${card.toy} (${card.where}) to ${stageName(next)}`}
                        >
                          Move on →
                        </button>
                      )}
                    </li>
                  )
                })}
              </ul>
            </section>
          )
        })}
      </section>

      <div className="columns">
        <section aria-labelledby="late-title" className="section">
          <h3 id="late-title">Late changes received</h3>
          {open.length === 0 ? (
            <p className="muted">Nothing waiting. Changes sent from Wishline arrive here.</p>
          ) : (
            <ul className="late-list">{open.map(lateItem)}</ul>
          )}
          {decided.length > 0 && (
            <details>
              <summary className="type small" style={{ cursor: "pointer", minHeight: 44, display: "flex", alignItems: "center" }}>
                Already decided ({decided.length})
              </summary>
              <ul className="late-list" style={{ marginTop: 8 }}>
                {decided.map(lateItem)}
              </ul>
            </details>
          )}
        </section>

        <section aria-labelledby="shift-title" className="section">
          <h3 id="shift-title">Today's shifts</h3>
          <table className="ledger">
            <thead>
              <tr>
                <th scope="col">Shift</th>
                <th scope="col">Hours</th>
                <th scope="col" className="num">
                  Elves
                </th>
              </tr>
            </thead>
            <tbody>
              {SHIFTS.map((s) => (
                <tr key={s.name}>
                  <td>{s.name}</td>
                  <td className="type small">{s.hours.replace(" to ", "–")}</td>
                  <td className="num">{s.elves}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="slip">
            <span className="stamp" style={{ alignSelf: "flex-start" }}>
              Protected
            </span>
            <p>Cocoa at 10:30 and 18:30. Nobody works through them.</p>
          </div>
        </section>
      </div>
    </>
  )
}
