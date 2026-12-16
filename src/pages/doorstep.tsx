import { useState, type FormEvent } from "react"
import { SendIcon } from "lucide-react"
import { toast } from "sonner"

import { PageHeader } from "@/components/page-header"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { BEDTIMES, ENTRY_OPTIONS, FAMILY, LEFT_OUT } from "@/lib/data.js"
import { summariseDoorstep } from "@/lib/doorstep-summary"
import { href } from "@/lib/routes"
import type { Doorstep } from "@/lib/types"
import { useDemo } from "@/lib/use-demo"

const STARTER: Doorstep = {
  entry: "magic-key",
  pets: "Biscuit, a nervous spaniel, in the kitchen",
  bedtime: "8:30pm",
  leftOut: ["mince-pie", "carrot"],
  notes: "",
  sentAt: null,
}

export function DoorstepPage() {
  const [state, update] = useDemo()
  const saved = { ...STARTER, ...(state.doorstep || {}) }
  const [form, setForm] = useState<Doorstep>(saved)
  const set = (patch: Partial<Doorstep>) => setForm((f) => ({ ...f, ...patch }))

  const submit = (e: FormEvent) => {
    e.preventDefault()
    update((s) => {
      s.doorstep = { ...form, pets: form.pets.trim(), notes: form.notes.trim(), sentAt: new Date().toISOString() }
    })
    toast("Sent to Sleigh ops", {
      description: "Santa will see it at your stop.",
      action: { label: "Open", onClick: () => (window.location.hash = href("sleigh-ops")) },
    })
  }

  return (
    <>
      <PageHeader title="Doorstep notes" description={`${FAMILY.street} · for Christmas Eve`}>
        <Badge variant={state.doorstep ? "secondary" : "outline"}>
          {state.doorstep?.sentAt
            ? `Sent ${new Date(state.doorstep.sentAt).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}`
            : "Please send by 23 December"}
        </Badge>
      </PageHeader>

      <div className="grid gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <form onSubmit={submit} className="flex flex-col gap-6">
            <CardHeader>
              <CardTitle>Help Santa get in</CardTitle>
              <CardDescription>Only Santa and the Sleigh ops desk see these notes.</CardDescription>
            </CardHeader>
            <CardContent className="gap-6">
              <fieldset className="flex flex-col gap-3">
                <legend className="mb-3 text-sm font-medium">How does Santa get in?</legend>
                <RadioGroup value={form.entry} onValueChange={(v) => set({ entry: v })} className="grid gap-2 sm:grid-cols-3">
                  {ENTRY_OPTIONS.map((o) => (
                    <Label
                      key={o.id}
                      htmlFor={`entry-${o.id}`}
                      className="flex cursor-pointer items-center gap-3 rounded-lg border p-3 font-normal has-data-[state=checked]:border-primary has-data-[state=checked]:bg-muted/50"
                    >
                      <RadioGroupItem value={o.id} id={`entry-${o.id}`} />
                      {o.label}
                    </Label>
                  ))}
                </RadioGroup>
              </fieldset>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="flex flex-col gap-2">
                  <Label htmlFor="pets">Pets in the house</Label>
                  <Input id="pets" value={form.pets} maxLength={80} autoComplete="off" onChange={(e) => set({ pets: e.target.value })} />
                </div>
                <div className="flex flex-col gap-2">
                  <Label htmlFor="bedtime">Kids asleep by</Label>
                  <Select value={form.bedtime} onValueChange={(v) => set({ bedtime: v })}>
                    <SelectTrigger id="bedtime" className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {BEDTIMES.map((b) => (
                        <SelectItem key={b} value={b}>
                          {b}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <fieldset className="flex flex-col">
                <legend className="mb-3 text-sm font-medium">Left out for Santa</legend>
                <div className="grid gap-3 sm:grid-cols-2">
                  {LEFT_OUT.map((o) => (
                    <div key={o.id} className="flex items-center gap-2">
                      <Checkbox
                        id={`left-${o.id}`}
                        checked={form.leftOut.includes(o.id)}
                        onCheckedChange={(v) =>
                          set({ leftOut: v === true ? [...form.leftOut, o.id] : form.leftOut.filter((x) => x !== o.id) })
                        }
                      />
                      <Label htmlFor={`left-${o.id}`} className="font-normal">
                        {o.label}
                      </Label>
                    </div>
                  ))}
                </div>
              </fieldset>

              <div className="flex flex-col gap-2">
                <Label htmlFor="notes">Anything else Santa should know</Label>
                <Textarea id="notes" value={form.notes} maxLength={200} placeholder="Like a creaky stair" onChange={(e) => set({ notes: e.target.value })} />
              </div>
            </CardContent>
            <CardFooter>
              <Button type="submit">
                <SendIcon /> {state.doorstep ? "Update Sleigh ops" : "Send to Sleigh ops"}
              </Button>
            </CardFooter>
          </form>
        </Card>

        <Card className="self-start">
          <CardHeader>
            <CardTitle>What Santa will see</CardTitle>
            <CardDescription>At the {FAMILY.street} stop in Sleigh ops.</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm">{summariseDoorstep(form)}</p>
          </CardContent>
        </Card>
      </div>
    </>
  )
}
