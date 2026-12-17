import { useEffect, useMemo, useRef, useState } from "react"

import { FAMILY, NEARBY_STOPS } from "@/lib/data.js"
import { summariseDoorstep } from "@/lib/doorstep-summary"
import {
  ZONES,
  fogNow,
  formatDuration,
  formatUTC,
  homeStop,
  mincePiesAt,
  nightFor,
  reindeerAt,
  sackAt,
  santaAt,
  weatherNear,
  zoneLabel,
  zoneStatuses,
} from "@/lib/night.js"
import { href } from "@/lib/routes"
import { useDemo } from "@/lib/use-demo"
import { Folio, Star, Tick } from "../ui"

const MINUTE = 60000
const OVER: Record<string, string> = { "0": "the UK", "1": "Europe", "2": "Greece and Finland", "-1": "the Azores", "-4": "Atlantic Canada", "-12": "Baker Island" }
const shortOffset = (o: number) => (o === 0 ? "0" : o > 0 ? `+${o}` : `\u2212${Math.abs(o)}`)

export function SleighOpsFolio() {
  const [state] = useDemo()
  const night = useMemo(() => nightFor(Date.now()), [])
  const total = Math.round((night.end - night.start) / MINUTE)
  const [mode, setMode] = useState<"live" | "preview">(() => (santaAt(Date.now()).phase === "during" ? "live" : "preview"))
  const [minutes, setMinutes] = useState(14 * 60 + 11)
  const [playing, setPlaying] = useState(false)
  const [, setTick] = useState(0)
  const stripRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (mode !== "live") return
    const id = window.setInterval(() => setTick((t) => t + 1), 20000)
    return () => window.clearInterval(id)
  }, [mode])

  useEffect(() => {
    if (!playing) return
    const id = window.setInterval(() => {
      setMinutes((m) => {
        const next = Math.min(total, m + 6)
        if (next >= total) setPlaying(false)
        return next
      })
    }, 120)
    return () => window.clearInterval(id)
  }, [playing, total])

  const t = mode === "live" ? Date.now() : night.start + minutes * MINUTE
  const s = santaAt(t)
  const realPhase = santaAt(Date.now()).phase
  const zone = s.offset !== null ? ZONES.find((z) => z.offset === s.offset) : undefined
  const zones = zoneStatuses(s)
  const herd = reindeerAt(s)
  const fog = fogNow(s)
  const near = weatherNear(s)
  const sack = sackAt(s)
  const sliderValue = Math.round((Math.min(Math.max(t, night.start), night.end) - night.start) / MINUTE)
  const home = homeStop(s).arrives
  const homeWhen = t < home - 5 * MINUTE ? `in ${formatDuration(home - t)}` : t <= home + 5 * MINUTE ? "now" : `delivered ${formatUTC(home)}`
  const delivered = zones.filter((z) => z.status === "delivered").length

  // On narrow screens the strip scrolls: keep Santa's zone in view.
  useEffect(() => {
    const box = stripRef.current
    const now = box?.querySelector<HTMLElement>('[data-status="now"]')
    if (box && now && box.scrollWidth > box.clientWidth) {
      box.scrollLeft = now.offsetLeft - box.clientWidth / 2 + now.offsetWidth / 2
    }
  }, [s.offset])

  let headline = ""
  if (s.phase === "before") headline = `Santa leaves in ${formatDuration(night.start - t)}`
  else if (s.phase === "after") headline = "Every stop delivered"
  else headline = `Santa is over ${OVER[String(s.offset)] || zone!.regions.split(",")[0]}`

  let liveNote = ""
  if (realPhase === "during") liveNote = mode === "live" ? "Following the real clock." : "You're looking at another time tonight."
  else if (realPhase === "before") liveNote = `The log goes live at ${formatUTC(night.start)} on 24 December, in ${formatDuration(night.start - Date.now())}. Until then, read ahead.`
  else liveNote = "This year's night is done. Read it back."

  const fogPlace = fog ? near.find((w) => w.fog && w.zone === s.offset)?.place : null
  let deerNote = `${herd.leader} is leading. Rudolph saves his nose for the next fog.`
  if (s.phase === "before") deerNote = "All nine rested, fed and ready."
  else if (s.phase === "after") deerNote = "Back in the stables until next year."
  else if (fog && herd.rudolphLow) deerNote = `Fog over the ${fogPlace}. Rudolph is tired, so Comet leads.`
  else if (fog) deerNote = `Rudolph is leading through fog over the ${fogPlace}. Comet takes over below 50%.`

  return (
    <>
      <Folio id="sleigh-ops" title={headline} sub={`The flight log for Christmas Eve, 24 December ${night.year}.`}>
        <span className={mode === "live" ? "stamp" : "stamp stamp-ink"}>{mode === "live" ? "Live" : "Reading ahead"}</span>
        <span className="type" style={{ fontSize: 20, fontWeight: 700 }}>
          {formatUTC(t)}
        </span>
      </Folio>

      <div className="scrub">
        <label htmlFor="when" className="legend">
          Turn the hours
        </label>
        <input
          id="when"
          type="range"
          min={0}
          max={total}
          step={1}
          value={sliderValue}
          aria-valuetext={`${formatUTC(t)}${zone ? `, ${zoneLabel(zone.offset)}` : ""}`}
          onChange={(e) => {
            setPlaying(false)
            setMode("preview")
            setMinutes(Number(e.target.value))
          }}
        />
        <div className="btn-row">
          <button
            type="button"
            className="btn"
            onClick={() => {
              if (playing) return setPlaying(false)
              if (mode === "live") setMinutes(sliderValue)
              else if (minutes >= total) setMinutes(0)
              setMode("preview")
              setPlaying(true)
            }}
          >
            {playing ? "Pause" : "Play the night"}
          </button>
          {realPhase === "during" && mode === "preview" && (
            <button
              type="button"
              className="btn"
              onClick={() => {
                setPlaying(false)
                setMode("live")
              }}
            >
              Back to live
            </button>
          )}
        </div>
        <p className="small muted" style={{ flexBasis: "100%" }}>
          {liveNote}
        </p>
      </div>

      <div className="tally">
        <div>
          <span className="label">Current zone</span>
          <span className="figure">{s.phase === "during" ? zoneLabel(s.offset!) : s.phase === "before" ? "—" : "Home"}</span>
          <span className="note">{s.phase === "during" ? zone!.regions : s.phase === "before" ? "First stop: Kiribati" : "Back at the North Pole"}</span>
        </div>
        <div>
          <span className="label">Homes done here</span>
          <span className="figure">{s.phase === "after" ? 100 : Math.round(s.zoneFraction * 100)}%</span>
          <span className="note">{s.phase === "during" ? "On schedule" : s.phase === "before" ? "Waiting for midnight" : "Every zone"}</span>
        </div>
        <div>
          <span className="label">Sack left</span>
          <span className="figure">{sack.left}%</span>
          <span className="note">
            Sack {sack.sack} of {sack.of}
          </span>
        </div>
        <div>
          <span className="label">Mince pies eaten</span>
          <span className="figure">{mincePiesAt(s).toLocaleString("en-GB")}</span>
          <span className="note">By the elves' reckoning</span>
        </div>
      </div>

      <section aria-labelledby="zones-title" className="section">
        <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: 12, alignItems: "baseline" }}>
          <h3 id="zones-title" style={{ margin: 0 }}>
            The night moves west
          </h3>
          <div className="key" aria-hidden="true">
            <span>
              <i style={{ background: "var(--holly-wash)", border: "1.5px solid var(--holly)" }} />
              Delivered
            </span>
            <span>
              <i style={{ background: "var(--berry)" }} />
              Santa now
            </span>
            <span>
              <i style={{ background: "var(--paper-3)", border: "1.5px dashed var(--rule)" }} />
              To come
            </span>
          </div>
        </div>
        <p className="sr-only">
          {s.phase === "during"
            ? `${delivered} time zones delivered. Now in ${zoneLabel(s.offset!)}, ${zone!.regions}. ${zones.length - delivered - 1} still to come.`
            : s.phase === "before"
              ? "No time zones delivered yet."
              : "All 27 time zones delivered."}
        </p>
        <div className="zones-wrap" aria-hidden="true" ref={stripRef}>
          <div className="zones">
            {zones.map((z) => (
              <div key={z.offset} className="zone" data-status={z.status} title={`${zoneLabel(z.offset)}: ${z.regions}`}>
                <div className="zone-stamp">{z.status === "delivered" ? <Tick /> : z.status === "now" ? <Star /> : null}</div>
                <span className="zone-offset">{shortOffset(z.offset)}</span>
                <span className="zone-place">{z.label || ""}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="columns columns-even">
        <section aria-labelledby="deer-title" className="section">
          <h3 id="deer-title">Reindeer stamina</h3>
          <table className="ledger">
            <tbody>
              {herd.herd.map((r) => (
                <tr key={r.name} className="deer-row">
                  <td>
                    {r.name}
                    {r.name === herd.leader && s.phase === "during" && <span className="sr-only"> (leading)</span>}
                    {r.name === herd.leader && s.phase === "during" && (
                      <span aria-hidden="true" style={{ color: "var(--gold)", marginLeft: 6 }}>
                        <Star size={14} />
                      </span>
                    )}
                  </td>
                  <td>
                    <div className={r.stamina < 50 ? "hatch low" : "hatch"} role="img" aria-label={`${r.name}: ${r.stamina}%`}>
                      <span style={{ width: `${r.stamina}%` }} />
                    </div>
                  </td>
                  <td className="num">{r.stamina}%</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="slip">
            <span className="slip-title">{fog ? "Fog warning" : "Who's leading"}</span>
            <p className="small">{deerNote}</p>
          </div>
        </section>

        <section aria-labelledby="weather-title" className="section">
          <h3 id="weather-title">Weather on the route</h3>
          {near.length === 0 ? (
            <p className="muted">
              {s.phase === "before" ? "The forecast is read on Christmas Eve morning." : s.phase === "after" ? "No more flying this year." : "Clear skies on the next stretch."}
            </p>
          ) : (
            <ul className="weather-list">
              {near.map((w) => (
                <li key={w.place}>
                  <span style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <span className="weather-kind" style={{ color: w.fog ? "var(--berry)" : "var(--ink)" }}>
                      {w.kind}
                    </span>
                    <span>{w.place}</span>
                    {w.fog && w.zone === s.offset && <span className="stamp">Now</span>}
                  </span>
                  <span className="small muted">
                    {zoneLabel(w.zone)}. {w.effect}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section aria-labelledby="stops-title" className="section">
          <h3 id="stops-title">Next stops</h3>
          <ul className="stops">
            <li className="stop stop-home">
              <div className="stop-head">
                <span className="stop-name">{FAMILY.street}</span>
                <span className="type small" style={{ color: "var(--berry)", fontWeight: 700 }}>
                  {homeWhen}
                </span>
              </div>
              <p className="type small">
                {state.doorstep ? (
                  summariseDoorstep(state.doorstep)
                ) : (
                  <>
                    No instructions on file. <a href={href("doorstep")}>Fill in Form D-24</a> so Santa knows how to get in.
                  </>
                )}
              </p>
            </li>
            {NEARBY_STOPS.map((stop, i) => (
              <li key={stop.street} className="stop">
                <div className="stop-head">
                  <span className="stop-name">{stop.street}</span>
                  <span className="type small muted">{i === 0 ? "1 min later" : "2 min later"}</span>
                </div>
                <p className="small">{stop.note}</p>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  )
}
