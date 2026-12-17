import { DEFAULTS } from "@/lib/data.js"
import { daysToChristmasEve, diffWishlist, fairness, lineProgress } from "@/lib/logic.js"
import { href } from "@/lib/routes"
import type { Wish } from "@/lib/types"
import { useDemo } from "@/lib/use-demo"
import { FOLIOS, Folio } from "../ui"

const COMPLAINTS = [
  ["The fairness gap", "Santa brings one child a games console and their friend a colouring book.", "I"],
  ["Duplicate gifts", "Santa and grandparents buy the same thing.", "I"],
  ["The naughty list", "It works like surveillance and turns kindness into a threat.", "II"],
  ["Late changes", "Children change their wish days before Christmas.", "III"],
  ["Elf burnout", "All the demand lands in December.", "III"],
  ["No chimney", "Many homes don't have one, and doors are locked.", "IV"],
  ["Rudolph in fog", "One reindeer guides the whole sleigh.", "V"],
  ["After the 25th", "Wrong sizes, broken toys and thank-yous arrive all at once.", "VI"],
]

const HANDOFFS = [
  ["I to III", "Changes to Santa's gifts go to the workshop's late changes. Accepting a new gift puts it in the build queue."],
  ["II to I", "When an elf ticks a note for Santa's reply, the parent sees what Santa will say."],
  ["IV to V", "How Santa gets in, pets and bedtime are waiting at the family's stop on the night."],
  ["I to VI", "The presents on the list are the ones to swap, mend or say thank you for."],
]

export function ContentsPage() {
  const [state] = useDemo()
  const days = daysToChristmasEve(new Date())
  const fair = fairness(state.wishlist.items)
  const unsent = diffWishlist((state.wishlist.sent || DEFAULTS.wishlist.items) as Wish[], state.wishlist.items).length
  const open = state.workshop.late.filter((l) => l.status === "open").length
  const progress = lineProgress(state.workshop.cards)
  const mentions = state.niceNotes.filter((n) => n.mention).length

  const status: Record<string, string> = {
    wishline: unsent ? `${unsent} unsent` : "up to date",
    "nice-notes": `${state.niceNotes.length} notes, ${mentions} for Santa`,
    workshop: `${progress.pct}% wrapped`,
    doorstep: state.doorstep ? "received" : "awaited",
    "sleigh-ops": days === 0 ? "flying tonight" : `in ${days} day${days === 1 ? "" : "s"}`,
    "boxing-day": "opens 26 Dec",
  }

  return (
    <>
      <Folio id="overview" title="Contents" sub="Six folios, one for each stage of Christmas. Each one passes work to the next." />

      <section aria-labelledby="tally-title" className="section">
        <h3 id="tally-title">The tally</h3>
        <div className="tally">
          <div>
            <span className="label">Days to Christmas Eve</span>
            <span className="figure">{days}</span>
            <span className="note">Sleighs leave at 09:30 UTC</span>
          </div>
          <div>
            <span className="label">Santa gifts for Maya</span>
            <span className="figure">{fair.count}</span>
            <span className="note">{fair.modest ? "Nice and modest" : "Worth a second look"}</span>
          </div>
          <div>
            <span className="label">Late changes</span>
            <span className="figure">{open}</span>
            <span className="note">{open ? "Waiting in the workshop" : "All decided"}</span>
          </div>
          <div>
            <span className="label">Toys wrapped</span>
            <span className="figure">{progress.pct}%</span>
            <span className="note">
              {progress.wrapped} of {progress.total}
            </span>
          </div>
        </div>
      </section>

      <div className="columns">
        <section aria-labelledby="toc-title" className="section">
          <h3 id="toc-title">In this volume</h3>
          <ol className="toc">
            {FOLIOS.map((f) => (
              <li key={f.id}>
                <a href={href(f.id)}>
                  <span className="numeral">{f.numeral}</span>
                  <span>
                    <span className="toc-title">{f.title}</span> <span className="toc-who">{f.who}</span>
                  </span>
                  <span className="leader" aria-hidden="true" />
                  <span className="toc-status">{status[f.id]}</span>
                </a>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="handoff-title" className="section">
          <h3 id="handoff-title">How work passes along</h3>
          <ul className="handoffs">
            {HANDOFFS.map(([route, what]) => (
              <li key={route}>
                <strong>Folio {route}</strong>
                <span className="small">{what}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section aria-labelledby="complaints-title" className="section">
        <h3 id="complaints-title">Complaints on file</h3>
        <div className="table-wrap">
          <table className="ledger">
            <thead>
              <tr>
                <th scope="col">No.</th>
                <th scope="col">Complaint</th>
                <th scope="col">Why it matters</th>
                <th scope="col">Answered in</th>
              </tr>
            </thead>
            <tbody>
              {COMPLAINTS.map(([what, why, folio], i) => (
                <tr key={what}>
                  <td className="no">{i + 1}</td>
                  <td style={{ whiteSpace: "nowrap" }}>{what}</td>
                  <td className="muted">{why}</td>
                  <td>
                    <span className="stamp stamp-ink">Folio {folio}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  )
}
