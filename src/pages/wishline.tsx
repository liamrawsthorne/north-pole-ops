import { useState, type FormEvent } from "react"
import { MessageSquareIcon, PlusIcon, SendIcon, TriangleAlertIcon, XIcon } from "lucide-react"
import { toast } from "sonner"

import { PageHeader } from "@/components/page-header"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { CUTOFF, DEFAULTS, FAMILY } from "@/lib/data.js"
import { diffWishlist, duplicateWarnings, fairness, isPastCutoff, slugify, uniqueId } from "@/lib/logic.js"
import { clone } from "@/lib/store.js"
import { href } from "@/lib/routes"
import type { Giver, Wish } from "@/lib/types"
import { useDemo } from "@/lib/use-demo"

function formatWhen(iso: string) {
  return new Date(iso).toLocaleString("en-GB", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" })
}

export function WishlinePage() {
  const [state, update] = useDemo()
  const [draft, setDraft] = useState("")
  const [error, setError] = useState("")

  const items = state.wishlist.items
  const now = new Date()
  const late = isPastCutoff(now, CUTOFF)
  const fair = fairness(items)
  const pending = diffWishlist((state.wishlist.sent || DEFAULTS.wishlist.items) as Wish[], items)
  const dupes = duplicateWarnings(items) as Wish[]
  const santaNote = state.niceNotes.find((n) => n.mention && n.child.startsWith(FAMILY.child))

  const setGiver = (id: string, giver: Giver) =>
    update((s) => {
      const item = s.wishlist.items.find((i) => i.id === id)
      if (item) item.giver = giver
    })

  const remove = (item: Wish) => {
    update((s) => {
      s.wishlist.items = s.wishlist.items.filter((i) => i.id !== item.id)
    })
    toast(`Removed ${item.name}`)
  }

  const add = (e: FormEvent) => {
    e.preventDefault()
    const name = draft.trim()
    if (!name) {
      setError("Type a wish first.")
      return
    }
    const date = new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long" })
    update((s) => {
      const id = uniqueId(slugify(name), s.wishlist.items.map((i) => i.id))
      s.wishlist.items.push({ id, name, source: `Added ${date}`, giver: "santa" })
    })
    setDraft("")
    toast(`Added ${name}`)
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
    toast(`Sent ${count} change${count === 1 ? "" : "s"} to the North Pole`, {
      description: workshop ? `The workshop has ${workshop} to look at.` : "Nothing changes for the workshop.",
      action: workshop ? { label: "Open", onClick: () => (window.location.hash = href("workshop")) } : undefined,
    })
  }

  return (
    <>
      <PageHeader
        title={`${FAMILY.child}'s list`}
        description={`Wishline · ${FAMILY.parent}'s view · ${state.wishlist.sentAt ? `last sent ${formatWhen(state.wishlist.sentAt)}` : "letter received 14 October"}`}
      >
        <Badge variant={late ? "destructive" : "outline"}>{late ? "Past the 20 December cut-off" : "Changes close 20 December"}</Badge>
      </PageHeader>

      {dupes.map((d) => (
        <Alert key={d.id}>
          <TriangleAlertIcon />
          <AlertTitle>{d.alsoOn} is buying the {d.name.toLowerCase()} too</AlertTitle>
          <AlertDescription className="flex flex-col items-start gap-3">
            Make it a family gift so {FAMILY.child} doesn't get two.
            <Button size="sm" variant="outline" onClick={() => setGiver(d.id, "family")}>
              Make it a family gift
            </Button>
          </AlertDescription>
        </Alert>
      ))}

      <div className="grid gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader>
            <CardTitle>On the list</CardTitle>
            <CardDescription>Choose who gives each present. Santa's gifts are best kept small.</CardDescription>
          </CardHeader>
          <CardContent className="gap-4">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Wish</TableHead>
                  <TableHead>Given by</TableHead>
                  <TableHead className="w-10">
                    <span className="sr-only">Remove</span>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {items.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={3} className="text-muted-foreground">
                      The list is empty. Add a wish below.
                    </TableCell>
                  </TableRow>
                )}
                {items.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell className="whitespace-normal">
                      <div className="font-medium">{item.name}</div>
                      <div className="text-xs text-muted-foreground">{item.giver === "reply" ? item.note || "Santa will write back about this one" : item.source}</div>
                    </TableCell>
                    <TableCell>
                      {item.giver === "reply" ? (
                        <Badge variant="outline">
                          <MessageSquareIcon /> Santa writes back
                        </Badge>
                      ) : (
                        <ToggleGroup
                          type="single"
                          variant="outline"
                          size="sm"
                          spacing={0}
                          value={item.giver}
                          onValueChange={(v) => v && setGiver(item.id, v as Giver)}
                          aria-label={`Who gives ${item.name}`}
                        >
                          <ToggleGroupItem value="santa" className="px-3 data-[state=on]:bg-primary data-[state=on]:text-primary-foreground">
                            Santa
                          </ToggleGroupItem>
                          <ToggleGroupItem value="family" className="px-3 data-[state=on]:bg-primary data-[state=on]:text-primary-foreground">
                            Family
                          </ToggleGroupItem>
                        </ToggleGroup>
                      )}
                    </TableCell>
                    <TableCell>
                      <Button variant="ghost" size="icon-sm" aria-label={`Remove ${item.name}`} onClick={() => remove(item)}>
                        <XIcon />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            <form onSubmit={add} noValidate className="flex flex-col gap-2">
              <Label htmlFor="new-wish" className="sr-only">
                Add a wish
              </Label>
              <div className="flex gap-2">
                <Input
                  id="new-wish"
                  value={draft}
                  maxLength={60}
                  autoComplete="off"
                  placeholder="Something new on the list"
                  aria-invalid={error ? true : undefined}
                  aria-describedby={error ? "new-wish-error" : undefined}
                  onChange={(e) => {
                    setDraft(e.target.value)
                    setError("")
                  }}
                />
                <Button type="submit" variant="outline">
                  <PlusIcon /> Add
                </Button>
              </div>
              {error && (
                <p id="new-wish-error" className="text-sm text-destructive">
                  {error}
                </p>
              )}
            </form>
          </CardContent>
        </Card>

        <div className="flex flex-col gap-4">
          <Card>
            <CardHeader>
              <CardDescription>From Santa</CardDescription>
              <CardTitle className="text-2xl font-semibold tabular-nums">{fair.label}</CardTitle>
              <CardAction>
                <Badge variant={fair.modest ? "secondary" : "destructive"}>{fair.modest ? "Modest" : "Worth a look"}</Badge>
              </CardAction>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">{fair.message}</p>
            </CardContent>
          </Card>

          {santaNote && (
            <Card>
              <CardHeader>
                <CardTitle>Santa's reply will mention</CardTitle>
                <CardDescription>Picked by the elves in Nice notes.</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm">{santaNote.text}</p>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader>
              <CardTitle>Send to the North Pole</CardTitle>
              <CardDescription>
                {pending.length ? `${pending.length} change${pending.length === 1 ? "" : "s"} since the last send.` : "The North Pole has the latest list."}
              </CardDescription>
            </CardHeader>
            {pending.length > 0 && (
              <CardContent>
                <ul className="flex list-disc flex-col gap-1 pl-4 text-sm text-muted-foreground">
                  {pending.map((c) => (
                    <li key={c.id + c.text}>{c.text}</li>
                  ))}
                </ul>
              </CardContent>
            )}
            <CardFooter>
              <Button className="w-full" disabled={pending.length === 0} onClick={send}>
                <SendIcon /> {pending.length ? "Send changes" : "Up to date"}
              </Button>
            </CardFooter>
          </Card>
        </div>
      </div>
    </>
  )
}
