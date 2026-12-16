import { useState } from "react"
import { SendIcon } from "lucide-react"
import { toast } from "sonner"

import { PageHeader } from "@/components/page-header"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Textarea } from "@/components/ui/textarea"
import { FAMILY } from "@/lib/data.js"
import { href } from "@/lib/routes"
import type { GiftAftercare } from "@/lib/types"
import { useDemo } from "@/lib/use-demo"

const ACTIONS: { id: GiftAftercare["action"]; label: string; status: string; variant: "outline" | "secondary" | "destructive" }[] = [
  { id: "good", label: "All good", status: "All good", variant: "outline" },
  { id: "swap", label: "Swap it", status: "Swap requested", variant: "destructive" },
  { id: "repair", label: "Needs a repair", status: "Repair booked", variant: "secondary" },
]

export function BoxingDayPage() {
  const [state, update] = useDemo()
  const [letter, setLetter] = useState(state.boxing.letter || "")
  const [letterError, setLetterError] = useState("")
  const gifts = state.wishlist.items.filter((i) => i.giver === "santa" || i.giver === "family")

  const setGift = (id: string, patch: Partial<GiftAftercare>) =>
    update((s) => {
      s.boxing.gifts[id] = { ...(s.boxing.gifts[id] ?? { action: "good", note: "" }), ...patch }
    })

  const sendLetter = () => {
    const text = letter.trim()
    if (!text) {
      setLetterError("Write a few words first.")
      return
    }
    update((s) => {
      s.boxing.letter = text
      s.boxing.sentAt = new Date().toISOString()
    })
    toast("Letter sent", { description: "The elves have pinned it up in the workshop." })
  }

  return (
    <>
      <PageHeader title="Boxing Day desk" description={`${FAMILY.child}'s presents, from her Wishline list · ${FAMILY.parent}'s view`} />

      <div className="grid gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader>
            <CardTitle>Swaps and repairs</CardTitle>
            <CardDescription>Anything the wrong size or broken goes back to the workshop.</CardDescription>
          </CardHeader>
          <CardContent>
            {gifts.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No presents on the list yet.{" "}
                <a className="text-foreground underline underline-offset-4" href={href("wishline")}>
                  Add some in Wishline
                </a>
                .
              </p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Present</TableHead>
                    <TableHead>What's needed</TableHead>
                    <TableHead>Details</TableHead>
                    <TableHead className="text-right">Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {gifts.map((g) => {
                    const after: GiftAftercare = state.boxing.gifts[g.id] ?? { action: "good", note: "" }
                    const action = ACTIONS.find((a) => a.id === after.action) ?? ACTIONS[0]
                    return (
                      <TableRow key={g.id}>
                        <TableCell className="whitespace-normal">
                          <div className="font-medium">{g.name}</div>
                          <div className="text-xs text-muted-foreground">{g.giver === "santa" ? "From Santa" : "From family"}</div>
                        </TableCell>
                        <TableCell>
                          <Select
                            value={after.action}
                            onValueChange={(v) => {
                              setGift(g.id, { action: v as GiftAftercare["action"] })
                              toast(`${g.name}: ${ACTIONS.find((a) => a.id === v)!.status.toLowerCase()}`)
                            }}
                          >
                            <SelectTrigger className="w-40" aria-label={`What's needed for ${g.name}`}>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {ACTIONS.map((a) => (
                                <SelectItem key={a.id} value={a.id}>
                                  {a.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </TableCell>
                        <TableCell className="min-w-48">
                          {after.action !== "good" && (
                            <Input
                              defaultValue={after.note}
                              maxLength={100}
                              placeholder={after.action === "swap" ? "What to swap it for" : "What's wrong with it"}
                              aria-label={after.action === "swap" ? `Swap ${g.name} for` : `What's wrong with ${g.name}`}
                              onBlur={(e) => {
                                if (e.target.value.trim() !== after.note) setGift(g.id, { note: e.target.value.trim() })
                              }}
                            />
                          )}
                        </TableCell>
                        <TableCell className="text-right">
                          <Badge variant={action.variant}>{action.status}</Badge>
                        </TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        <div className="flex flex-col gap-4">
          <Card>
            <CardHeader>
              <CardTitle>Say thank you</CardTitle>
              <CardDescription>{FAMILY.child} can write to Santa. The elves pin every letter up in the workshop.</CardDescription>
            </CardHeader>
            <CardContent className="gap-2">
              <Label htmlFor="letter" className="sr-only">
                Thank-you letter
              </Label>
              <Textarea
                id="letter"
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
                <p className="text-sm text-destructive" role="alert">
                  {letterError}
                </p>
              )}
            </CardContent>
            <CardFooter>
              <Button onClick={sendLetter}>
                <SendIcon /> {state.boxing.sentAt ? "Send an updated letter" : "Send to Santa"}
              </Button>
            </CardFooter>
          </Card>

          {gifts.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>What did {FAMILY.child} love most?</CardTitle>
                <CardDescription>Answers help shape next year's Wishline.</CardDescription>
              </CardHeader>
              <CardContent>
                <RadioGroup
                  value={state.boxing.loved ?? ""}
                  onValueChange={(v) => {
                    update((s) => {
                      s.boxing.loved = v
                    })
                    toast(`Noted: ${FAMILY.child} loved the ${gifts.find((g) => g.id === v)?.name.toLowerCase()}`)
                  }}
                  aria-label={`What ${FAMILY.child} loved most`}
                >
                  {gifts.map((g) => (
                    <div key={g.id} className="flex items-center gap-2">
                      <RadioGroupItem value={g.id} id={`loved-${g.id}`} />
                      <Label htmlFor={`loved-${g.id}`} className="font-normal">
                        {g.name}
                      </Label>
                    </div>
                  ))}
                </RadioGroup>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </>
  )
}
