import { ArrowRightIcon, CoffeeIcon } from "lucide-react"
import { toast } from "sonner"

import { PageHeader } from "@/components/page-header"
import { StatCard } from "@/components/stat-card"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { CUTOFF, SHIFTS } from "@/lib/data.js"
import { STAGES, daysToChristmasEve, isPastCutoff, lineProgress, nextStage, uniqueId } from "@/lib/logic.js"
import type { LateChange, Stage, WorkshopCard } from "@/lib/types"
import { useDemo } from "@/lib/use-demo"

const WORDS = {
  fits: { yes: "Accept", no: "Keep as it was", yesDone: "Accepted", noDone: "Kept as it was" },
  wontFit: { yes: "Ask another team", no: "Santa writes back", yesDone: "Asked another team", noDone: "Santa writes back" },
}

const stageName = (id: string) => STAGES.find((s) => s.id === id)?.name ?? id

export function WorkshopPage() {
  const [state, update] = useDemo()
  const now = new Date()
  const days = daysToChristmasEve(now)
  const progress = lineProgress(state.workshop.cards)
  const open = state.workshop.late.filter((l) => l.status === "open")
  const decided = state.workshop.late.filter((l) => l.status !== "open")
  const elves = SHIFTS.reduce((sum, s) => sum + s.elves, 0)

  const move = (card: WorkshopCard) => {
    const next = nextStage(card.stage)
    if (!next) return
    update((s) => {
      const c = s.workshop.cards.find((x) => x.id === card.id)
      if (c) c.stage = next as Stage
    })
    toast(`${card.toy} moved to ${stageName(next)}`)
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
    toast(`${item.who}: ${(yes ? words.yesDone : words.noDone).toLowerCase()}`, {
      description: added ? `${item.build} added to the build queue.` : undefined,
    })
  }

  const lateRow = (item: LateChange, i: number) => {
    const words = item.fits ? WORDS.fits : WORDS.wontFit
    return (
      <li key={item.id} className={`flex flex-col gap-2 ${i > 0 ? "border-t pt-4" : ""}`}>
        <p className="text-sm">
          <span className="font-medium">{item.who}:</span> {item.change}
        </p>
        <p className="text-xs text-muted-foreground">{item.detail}</p>
        {item.status === "open" ? (
          <div className="flex flex-wrap gap-2">
            <Button size="sm" onClick={() => decide(item, true)}>
              {words.yes}
            </Button>
            <Button size="sm" variant="outline" onClick={() => decide(item, false)}>
              {words.no}
            </Button>
          </div>
        ) : (
          <Badge variant={item.status === "yes" ? "secondary" : "outline"}>{item.decided}</Badge>
        )}
      </li>
    )
  }

  return (
    <>
      <PageHeader
        title="Workshop board"
        description={`Wooden toys line · shift lead Juniper · ${now.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })}`}
      >
        <Badge variant="outline">{isPastCutoff(now, CUTOFF) ? "Wish changes closed 20 December" : "Wish changes close 20 December"}</Badge>
      </PageHeader>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Wrapped so far" value={`${progress.pct}%`} footer={`${progress.wrapped} of ${progress.total} toys`}>
          <Progress value={progress.pct} aria-label="Toys wrapped" className="w-full" />
        </StatCard>
        <StatCard label="Days to Christmas Eve" value={days} footer={days === 0 ? "Sleighs leave tonight" : "Sacks packed by route"} />
        <StatCard
          label="Late changes to decide"
          value={open.length}
          badge={<Badge variant={open.length ? "destructive" : "secondary"}>{open.length ? "Waiting" : "Clear"}</Badge>}
          footer="From Wishline and the post room"
        />
        <StatCard label="Elves on shift today" value={elves} footer="Across three shifts" />
      </div>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="@container">
          <div className="grid items-start gap-4 @lg:grid-cols-2 @3xl:grid-cols-4">
          {STAGES.map((stage) => {
            const cards = state.workshop.cards.filter((c) => c.stage === stage.id)
            return (
              <Card key={stage.id} size="sm" className="bg-muted/40">
                <CardHeader>
                  <CardTitle>{stage.name}</CardTitle>
                  <CardAction>
                    <Badge variant="secondary">{cards.length}</Badge>
                  </CardAction>
                </CardHeader>
                <CardContent>
                  {cards.length === 0 && <p className="text-sm text-muted-foreground">Nothing here.</p>}
                  <ul className="flex flex-col gap-2">
                    {cards.map((card) => {
                      const next = nextStage(card.stage)
                      return (
                        <li key={card.id} className="flex flex-col gap-2 rounded-lg border bg-card p-3">
                          <div>
                            <p className="text-sm font-medium">{card.toy}</p>
                            <p className="text-xs text-muted-foreground">
                              {card.qty} · {card.where}
                            </p>
                          </div>
                          {next && (
                            <Button
                              size="xs"
                              variant="outline"
                              className="self-start"
                              onClick={() => move(card)}
                              aria-label={`Move ${card.toy} (${card.where}) to ${stageName(next)}`}
                            >
                              Move on <ArrowRightIcon />
                            </Button>
                          )}
                        </li>
                      )
                    })}
                  </ul>
                </CardContent>
              </Card>
            )
          })}
          </div>
        </div>

        <div className="flex flex-col gap-4">
          <Card>
            <CardHeader>
              <CardTitle>Late changes</CardTitle>
              <CardDescription>Changes after the plan was set.</CardDescription>
              <CardAction>
                <Badge variant={open.length ? "destructive" : "secondary"}>{open.length ? `${open.length} to decide` : "All decided"}</Badge>
              </CardAction>
            </CardHeader>
            <CardContent>
              {open.length === 0 ? (
                <p className="text-sm text-muted-foreground">Nothing waiting. Changes sent from Wishline land here.</p>
              ) : (
                <ul className="flex flex-col gap-4">{open.map(lateRow)}</ul>
              )}
              {decided.length > 0 && (
                <details className="text-sm">
                  <summary className="cursor-pointer py-2 text-muted-foreground">Decided ({decided.length})</summary>
                  <ul className="mt-2 flex flex-col gap-4">{decided.map(lateRow)}</ul>
                </details>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Today's shifts</CardTitle>
            </CardHeader>
            <CardContent className="gap-4">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Shift</TableHead>
                    <TableHead>Hours</TableHead>
                    <TableHead className="text-right">Elves</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {SHIFTS.map((s) => (
                    <TableRow key={s.name}>
                      <TableCell className="font-medium">{s.name}</TableCell>
                      <TableCell className="tabular-nums text-muted-foreground">{s.hours.replace(" to ", "–")}</TableCell>
                      <TableCell className="text-right tabular-nums">{s.elves}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              <Alert>
                <CoffeeIcon />
                <AlertTitle>Protected breaks</AlertTitle>
                <AlertDescription>Cocoa at 10:30 and 18:30. Nobody works through them.</AlertDescription>
              </Alert>
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  )
}
