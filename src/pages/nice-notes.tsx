import { useState, type FormEvent } from "react"
import { InfoIcon, PlusIcon } from "lucide-react"
import { toast } from "sonner"

import { PageHeader } from "@/components/page-header"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Textarea } from "@/components/ui/textarea"
import { KIND_TAGS } from "@/lib/data.js"
import { uniqueId } from "@/lib/logic.js"
import { useDemo } from "@/lib/use-demo"

export function NiceNotesPage() {
  const [state, update] = useDemo()
  const [child, setChild] = useState("")
  const [what, setWhat] = useState("")
  const [tag, setTag] = useState<string>(KIND_TAGS[0])
  const [mention, setMention] = useState(false)
  const [error, setError] = useState<{ field: "child" | "what"; text: string } | null>(null)

  const setNoteMention = (id: string, on: boolean) => {
    update((s) => {
      const note = s.niceNotes.find((n) => n.id === id)
      if (note) note.mention = on
    })
    toast(on ? "Santa's reply will mention it" : "Taken out of Santa's reply")
  }

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const who = child.trim()
    const text = what.trim()
    if (!who) return setError({ field: "child", text: "Add the child's name first." })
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
    toast(`Logged a kind thing for ${who}`)
  }

  return (
    <>
      <PageHeader title="Nice notes" description="Kind things today · logged by Pip, kindness team" />

      <Alert>
        <InfoIcon />
        <AlertTitle>Notes celebrate kindness</AlertTitle>
        <AlertDescription>They are never used to hold presents back. No scores, no rankings, no naughty list.</AlertDescription>
      </Alert>

      <div className="grid gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader>
            <CardTitle>Today's notes</CardTitle>
            <CardDescription>Tick a note to have Santa mention it in his reply.</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Child</TableHead>
                  <TableHead>What happened</TableHead>
                  <TableHead className="hidden sm:table-cell">Kind</TableHead>
                  <TableHead className="hidden sm:table-cell">Time</TableHead>
                  <TableHead>In reply</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {state.niceNotes.map((n) => (
                  <TableRow key={n.id}>
                    <TableCell className="font-medium">{n.child}</TableCell>
                    <TableCell className="min-w-48 whitespace-normal">{n.text}</TableCell>
                    <TableCell className="hidden sm:table-cell">
                      <Badge variant="secondary">{n.tag}</Badge>
                    </TableCell>
                    <TableCell className="hidden text-muted-foreground tabular-nums sm:table-cell">{n.time}</TableCell>
                    <TableCell>
                      <Checkbox
                        checked={n.mention}
                        onCheckedChange={(v) => setNoteMention(n.id, v === true)}
                        aria-label={`Mention ${n.child.split(",")[0]}'s note in Santa's reply`}
                      />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card className="self-start">
          <CardHeader>
            <CardTitle>Log a kind thing</CardTitle>
            <CardDescription>A sentence is enough.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={submit} noValidate className="flex flex-col gap-4">
              <div className="flex flex-col gap-2">
                <Label htmlFor="child">Child</Label>
                <Input
                  id="child"
                  value={child}
                  maxLength={40}
                  autoComplete="off"
                  placeholder="First name and age, like Maya, 7"
                  aria-invalid={error?.field === "child" ? true : undefined}
                  onChange={(e) => {
                    setChild(e.target.value)
                    setError(null)
                  }}
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="what">What happened</Label>
                <Textarea
                  id="what"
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
              <div className="flex flex-col gap-2">
                <Label htmlFor="tag">Kind of kindness</Label>
                <Select value={tag} onValueChange={setTag}>
                  <SelectTrigger id="tag" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {KIND_TAGS.map((t) => (
                      <SelectItem key={t} value={t}>
                        {t}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-center gap-2">
                <Checkbox id="mention" checked={mention} onCheckedChange={(v) => setMention(v === true)} />
                <Label htmlFor="mention" className="font-normal">
                  Mention in Santa's reply
                </Label>
              </div>
              {error && (
                <p className="text-sm text-destructive" role="alert">
                  {error.text}
                </p>
              )}
              <Button type="submit">
                <PlusIcon /> Log a kind thing
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </>
  )
}
