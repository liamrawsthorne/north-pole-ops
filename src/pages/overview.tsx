import { ArrowRightIcon } from "lucide-react"

import { PageHeader } from "@/components/page-header"
import { StatCard } from "@/components/stat-card"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { DEFAULTS, FAMILY } from "@/lib/data.js"
import { daysToChristmasEve, diffWishlist, fairness, lineProgress } from "@/lib/logic.js"
import { href } from "@/lib/routes"
import { TOOLS } from "@/lib/tools"
import { useDemo } from "@/lib/use-demo"

const PAIN_POINTS = [
  ["The fairness gap", "Santa brings one child a games console and their friend a colouring book. Parents dread the comparison.", "Wishline"],
  ["Duplicate gifts", "Santa and grandparents buy the same thing.", "Wishline"],
  ["The naughty list", "It works like surveillance and turns kindness into a threat.", "Nice notes"],
  ["Late changes", "Children change their wish days before Christmas.", "Workshop board"],
  ["Elf burnout", "All the demand lands in December.", "Workshop board"],
  ["No chimney", "Many homes don't have one, and doors are locked.", "Doorstep notes"],
  ["Rudolph in fog", "One reindeer guides the whole sleigh.", "Sleigh ops"],
  ["Christmas after the 25th", "Wrong sizes, broken toys and thank-yous all arrive at once.", "Boxing Day desk"],
]

const HANDOFFS = [
  ["Wishline", "Workshop board", "Changes to Santa's gifts land on the late-changes list. Accepting a new gift adds it to the build queue."],
  ["Nice notes", "Wishline", "When an elf ticks \u201cMention in Santa's reply\u201d, the parent sees what Santa will say."],
  ["Doorstep notes", "Sleigh ops", "How Santa gets in, pets and bedtime show up at the family's stop on the night."],
  ["Wishline", "Boxing Day desk", "The presents on the list become the ones to swap, repair or say thank you for."],
]

export function OverviewPage() {
  const [state] = useDemo()
  const days = daysToChristmasEve(new Date())
  const fair = fairness(state.wishlist.items)
  const unsent = diffWishlist(state.wishlist.sent || DEFAULTS.wishlist.items, state.wishlist.items).length
  const open = state.workshop.late.filter((l) => l.status === "open").length
  const progress = lineProgress(state.workshop.cards)
  const mentions = state.niceNotes.filter((n) => n.mention).length

  const statusFor: Record<string, string> = {
    wishline: unsent ? `${unsent} change${unsent === 1 ? "" : "s"} not sent` : "Up to date",
    "nice-notes": `${state.niceNotes.length} notes, ${mentions} in Santa's reply`,
    workshop: `${progress.pct}% wrapped`,
    doorstep: state.doorstep ? "Sent" : "Not sent yet",
    "sleigh-ops": days === 0 ? "Live today" : `Live in ${days} day${days === 1 ? "" : "s"}`,
    "boxing-day": "Opens on 26 December",
  }

  return (
    <>
      <PageHeader title="Overview" description="A service system for running Christmas, from the first letter to Boxing Day." />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Days to Christmas Eve"
          value={days}
          footer="Sleigh ops goes live at 09:30 UTC on the 24th"
        />
        <StatCard
          label={`Santa gifts for ${FAMILY.child}`}
          value={fair.count}
          badge={<Badge variant={fair.modest ? "secondary" : "destructive"}>{fair.modest ? "Modest" : "Worth a look"}</Badge>}
          footer={<a className="underline-offset-4 hover:underline" href={href("wishline")}>Open Wishline</a>}
        />
        <StatCard
          label="Late changes to decide"
          value={open}
          badge={<Badge variant={open ? "destructive" : "secondary"}>{open ? "Waiting" : "Clear"}</Badge>}
          footer={<a className="underline-offset-4 hover:underline" href={href("workshop")}>Open the Workshop board</a>}
        />
        <StatCard label="Toys wrapped" value={`${progress.pct}%`} footer={`${progress.wrapped} of ${progress.total} on the wooden toys line`}>
          <Progress value={progress.pct} aria-label="Toys wrapped" className="w-full" />
        </StatCard>
      </div>

      <div className="grid gap-4 xl:grid-cols-5">
        <Card className="xl:col-span-3">
          <CardHeader>
            <CardTitle>The journey</CardTitle>
            <CardDescription>Six tools, one for each stage of Christmas.</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Stage</TableHead>
                  <TableHead>Tool</TableHead>
                  <TableHead className="hidden md:table-cell">Used by</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {TOOLS.map((t) => (
                  <TableRow key={t.id}>
                    <TableCell className="text-muted-foreground">{t.stage}</TableCell>
                    <TableCell>
                      <a href={href(t.id)} className="inline-flex items-center gap-2 font-medium underline-offset-4 hover:underline">
                        <t.icon className="size-4 text-muted-foreground" aria-hidden="true" />
                        {t.title}
                      </a>
                    </TableCell>
                    <TableCell className="hidden text-muted-foreground md:table-cell">{t.usedBy}</TableCell>
                    <TableCell>{statusFor[t.id]}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card className="xl:col-span-2">
          <CardHeader>
            <CardTitle>How the tools pass work along</CardTitle>
            <CardDescription>Each tool feeds the next one.</CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="flex flex-col gap-4">
              {HANDOFFS.map(([from, to, what]) => (
                <li key={from + to} className="flex flex-col gap-1">
                  <span className="flex items-center gap-1.5 text-sm font-medium">
                    {from} <ArrowRightIcon className="size-3.5 text-muted-foreground" aria-label="to" /> {to}
                  </span>
                  <span className="text-sm text-muted-foreground">{what}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Where Christmas breaks today</CardTitle>
          <CardDescription>The service problems each tool is designed to fix.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Pain point</TableHead>
                <TableHead>Why it matters</TableHead>
                <TableHead>Fixed by</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {PAIN_POINTS.map(([pain, why, tool]) => (
                <TableRow key={pain}>
                  <TableCell className="font-medium">{pain}</TableCell>
                  <TableCell className="min-w-64 whitespace-normal text-muted-foreground">{why}</TableCell>
                  <TableCell>
                    <Badge variant="outline">{tool}</Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </>
  )
}
