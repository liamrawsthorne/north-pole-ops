import { useEffect, useMemo, useState } from "react"
import { CloudFogIcon, CloudSnowIcon, PauseIcon, PlayIcon, RadioIcon, SunIcon, WindIcon } from "lucide-react"

import { PageHeader } from "@/components/page-header"
import { StatCard } from "@/components/stat-card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Slider } from "@/components/ui/slider"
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
import { cn } from "@/lib/utils"

const MINUTE = 60000
const OVER: Record<string, string> = { "0": "the UK", "1": "Europe", "2": "Greece and Finland", "-1": "the Azores", "-4": "Atlantic Canada", "-12": "Baker Island" }
const WEATHER_ICON = { Fog: CloudFogIcon, Snow: CloudSnowIcon, Wind: WindIcon, Clear: SunIcon } as Record<string, typeof SunIcon>

const shortOffset = (o: number) => (o === 0 ? "0" : o > 0 ? `+${o}` : `\u2212${Math.abs(o)}`)

export function SleighOpsPage() {
  const [state] = useDemo()
  const night = useMemo(() => nightFor(Date.now()), [])
  const total = Math.round((night.end - night.start) / MINUTE)
  const [mode, setMode] = useState<"live" | "preview">(() => (santaAt(Date.now()).phase === "during" ? "live" : "preview"))
  const [minutes, setMinutes] = useState(14 * 60 + 11) // 23:41 UTC, just before the UK
  const [playing, setPlaying] = useState(false)
  const [, setTick] = useState(0)

  // Live mode follows the clock.
  useEffect(() => {
    if (mode !== "live") return
    const id = window.setInterval(() => setTick((t) => t + 1), 20000)
    return () => window.clearInterval(id)
  }, [mode])

  // Play runs through the night six minutes at a time.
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

  let headline = ""
  if (s.phase === "before") headline = `Santa leaves in ${formatDuration(night.start - t)}`
  else if (s.phase === "after") headline = "Every stop delivered"
  else headline = `Santa is over ${OVER[String(s.offset)] || zone!.regions.split(",")[0]}`

  let liveNote = ""
  if (realPhase === "during") liveNote = mode === "live" ? "Following the real clock. Drag to look ahead or back." : "You're previewing the night."
  else if (realPhase === "before") liveNote = `Goes live at ${formatUTC(night.start)} on 24 December, in ${formatDuration(night.start - Date.now())}.`
  else liveNote = "That's this year's night done. Drag to replay it."

  const startPlaying = () => {
    if (mode === "live") setMinutes(sliderValue)
    else if (minutes >= total) setMinutes(0)
    setMode("preview")
    setPlaying(true)
  }

  const fogPlace = fog ? near.find((w) => w.fog && w.zone === s.offset)?.place : null
  let deerNote = `${herd.leader} is leading. Rudolph saves his nose for the next fog.`
  if (s.phase === "before") deerNote = "All nine are rested and ready."
  else if (s.phase === "after") deerNote = "Resting in the stables until next year."
  else if (fog && herd.rudolphLow) deerNote = `Fog over the ${fogPlace}. Rudolph is tired, so Comet is leading.`
  else if (fog) deerNote = `Rudolph is leading through fog over the ${fogPlace}. Comet takes over if he drops below 50%.`

  return (
    <>
      <PageHeader title={headline} description={`Sleigh ops · Christmas Eve, 24 December ${night.year}`}>
        <Badge variant={mode === "live" ? "destructive" : "secondary"}>
          <RadioIcon /> {mode === "live" ? "Live" : "Preview"}
        </Badge>
        <span className="font-mono text-sm tabular-nums">{formatUTC(t)}</span>
      </PageHeader>

      <Card size="sm">
        <CardContent className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
          <label htmlFor="when" className="shrink-0 text-sm font-medium">
            Preview the night
          </label>
          <Slider
            id="when"
            min={0}
            max={total}
            step={1}
            value={[sliderValue]}
            onValueChange={([v]) => {
              setPlaying(false)
              setMode("preview")
              setMinutes(v)
            }}
            aria-label="Time on Christmas Eve"
            aria-valuetext={`${formatUTC(t)}${zone ? `, ${zoneLabel(zone.offset)}` : ""}`}
            className="flex-1"
          />
          <div className="flex shrink-0 gap-2">
            <Button variant="outline" size="sm" onClick={() => (playing ? setPlaying(false) : startPlaying())}>
              {playing ? <PauseIcon /> : <PlayIcon />} {playing ? "Pause" : "Play the night"}
            </Button>
            {realPhase === "during" && mode === "preview" && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setPlaying(false)
                  setMode("live")
                }}
              >
                Back to live
              </Button>
            )}
          </div>
        </CardContent>
        <CardContent>
          <p className="text-xs text-muted-foreground">{liveNote}</p>
        </CardContent>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Current zone"
          value={s.phase === "during" ? zoneLabel(s.offset!) : s.phase === "before" ? "Not yet" : "Home"}
          footer={s.phase === "during" ? zone!.regions : s.phase === "before" ? "First stop: Kiribati, UTC+14" : "Back at the North Pole"}
        />
        <StatCard
          label="Homes done in this zone"
          value={`${s.phase === "after" ? 100 : Math.round(s.zoneFraction * 100)}%`}
          footer={s.phase === "during" ? "On schedule" : s.phase === "before" ? "Waiting for midnight" : "Every zone"}
        />
        <StatCard label="Sack left" value={`${sack.left}%`} badge={<Badge variant="outline">Sack {sack.sack} of {sack.of}</Badge>}>
          <Progress value={sack.left} aria-label="Sack left" className="w-full" />
        </StatCard>
        <StatCard label="Mince pies eaten" value={mincePiesAt(s).toLocaleString("en-GB")} footer="A made-up count" />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>The night moves west</CardTitle>
          <CardDescription>Santa reaches each time zone at its local midnight.</CardDescription>
          <CardAction className="hidden sm:block">
            <div className="flex gap-4 text-xs text-muted-foreground" aria-hidden="true">
              <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-sm bg-primary" />Delivered</span>
              <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-sm bg-chart-2 ring-2 ring-primary" />Now</span>
              <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-sm bg-muted ring-1 ring-border" />To come</span>
            </div>
          </CardAction>
        </CardHeader>
        <CardContent>
          <p className="sr-only">
            {s.phase === "during"
              ? `${delivered} time zones delivered. Now in ${zoneLabel(s.offset!)}, ${zone!.regions}. ${zones.length - delivered - 1} still to come.`
              : s.phase === "before"
                ? "No time zones delivered yet."
                : "All 27 time zones delivered."}
          </p>
          <div className="overflow-x-auto pb-1" aria-hidden="true">
            <div className="flex min-w-[880px] items-end gap-1">
              {zones.map((z) => (
                <div key={z.offset} className="flex min-w-0 flex-1 flex-col items-center gap-1.5" title={`${zoneLabel(z.offset)}: ${z.regions}`}>
                  <div
                    className={cn(
                      "h-16 w-full rounded-sm",
                      z.status === "delivered" && "bg-primary",
                      z.status === "now" && "bg-chart-2 ring-2 ring-primary ring-offset-2 ring-offset-card",
                      z.status === "upcoming" && "bg-muted ring-1 ring-border ring-inset"
                    )}
                  />
                  <span className={cn("font-mono text-[11px] tabular-nums text-muted-foreground", z.status === "now" && "font-semibold text-foreground")}>
                    {shortOffset(z.offset)}
                  </span>
                  <span className="h-4 text-[11px] whitespace-nowrap text-muted-foreground">{z.label || ""}</span>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Reindeer stamina</CardTitle>
            <CardAction>
              <Badge variant="secondary">{herd.leader} leading</Badge>
            </CardAction>
          </CardHeader>
          <CardContent className="gap-4">
            <ul className="flex flex-col gap-2.5">
              {herd.herd.map((r) => (
                <li key={r.name} className="grid grid-cols-[72px_1fr_40px] items-center gap-3 text-sm">
                  <span className={cn(r.name === herd.leader && s.phase === "during" && "font-medium")}>{r.name}</span>
                  <Progress value={r.stamina} aria-label={`${r.name} stamina`} className={cn(r.stamina < 50 && "[&>[data-slot=progress-indicator]]:bg-destructive")} />
                  <span className="text-right font-mono text-xs tabular-nums text-muted-foreground">{r.stamina}%</span>
                </li>
              ))}
            </ul>
            <Alert variant={fog ? "destructive" : "default"}>
              <AlertDescription>{deerNote}</AlertDescription>
            </Alert>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Weather on the route</CardTitle>
            <CardDescription>This zone and the next three west.</CardDescription>
          </CardHeader>
          <CardContent>
            {near.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                {s.phase === "before" ? "Forecasts start on Christmas Eve morning." : s.phase === "after" ? "No more flying this year." : "Clear skies on the next stretch."}
              </p>
            ) : (
              <ul className="flex flex-col gap-4">
                {near.map((w) => {
                  const Icon = WEATHER_ICON[w.kind] ?? SunIcon
                  return (
                    <li key={w.place} className="flex gap-3">
                      <Icon className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                      <div className="flex flex-col gap-0.5">
                        <span className="flex items-center gap-2 text-sm font-medium">
                          {w.kind} · {w.place}
                          {w.fog && w.zone === s.offset && <Badge variant="destructive">Now</Badge>}
                        </span>
                        <span className="text-sm text-muted-foreground">
                          {zoneLabel(w.zone)}. {w.effect}
                        </span>
                      </div>
                    </li>
                  )
                })}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Next stops</CardTitle>
            <CardDescription>Notes come from Doorstep notes.</CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="flex flex-col gap-2">
              <li className="rounded-lg border border-primary/40 bg-muted/40 p-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-medium">{FAMILY.street}</span>
                  <Badge variant={homeWhen === "now" ? "default" : "outline"}>{homeWhen}</Badge>
                </div>
                <p className="mt-1 text-sm text-muted-foreground">
                  {state.doorstep ? (
                    summariseDoorstep(state.doorstep)
                  ) : (
                    <>
                      No doorstep notes yet.{" "}
                      <a href={href("doorstep")} className="text-foreground underline underline-offset-4">
                        Add them
                      </a>{" "}
                      so Santa knows how to get in.
                    </>
                  )}
                </p>
              </li>
              {NEARBY_STOPS.map((stop, i) => (
                <li key={stop.street} className="rounded-lg border p-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-medium">{stop.street}</span>
                    <span className="text-xs text-muted-foreground">{i === 0 ? "1 min later" : "2 min later"}</span>
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">{stop.note}</p>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>
    </>
  )
}

