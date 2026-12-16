export type Giver = "santa" | "family" | "reply"

export interface Wish {
  id: string
  name: string
  source: string
  giver: Giver
  alsoOn?: string
  note?: string
}

export interface NiceNote {
  id: string
  child: string
  time: string
  text: string
  tag: string
  mention: boolean
}

export type Stage = "queued" | "build" | "check" | "wrapped"

export interface WorkshopCard {
  id: string
  toy: string
  qty: number
  where: string
  stage: Stage
}

export interface LateChange {
  id: string
  who: string
  change: string
  detail: string
  fits: boolean
  status: "open" | "yes" | "no"
  decided?: string
  build?: string | null
}

export interface Doorstep {
  entry: string
  pets: string
  bedtime: string
  leftOut: string[]
  notes: string
  sentAt: string | null
}

export interface GiftAftercare {
  action: "good" | "swap" | "repair"
  note: string
}

export interface DemoState {
  wishlist: { items: Wish[]; sent: Wish[] | null; sentAt: string | null }
  niceNotes: NiceNote[]
  workshop: { cards: WorkshopCard[]; late: LateChange[] }
  doorstep: Doorstep | null
  boxing: {
    gifts: Record<string, GiftAftercare>
    loved: string | null
    letter: string
    sentAt: string | null
  }
}
