import {
  DoorOpenIcon,
  GiftIcon,
  HammerIcon,
  HeartIcon,
  LayoutDashboardIcon,
  NavigationIcon,
  PackageOpenIcon,
  type LucideIcon,
} from "lucide-react"
import type { PageId } from "./routes"

export interface Tool {
  id: PageId
  title: string
  icon: LucideIcon
  stage: string
  usedBy: string
  group: "families" | "north-pole"
  description: string
}

export const OVERVIEW = { id: "overview" as PageId, title: "Overview", icon: LayoutDashboardIcon }

// In journey order.
export const TOOLS: Tool[] = [
  { id: "wishline", title: "Wishline", icon: GiftIcon, stage: "Wish", usedBy: "Parents", group: "families", description: "Letters become wishlists. Parents mark Santa gifts and family gifts." },
  { id: "nice-notes", title: "Nice notes", icon: HeartIcon, stage: "Check", usedBy: "Elves", group: "north-pole", description: "Elves log kind acts. Never used to hold presents back." },
  { id: "workshop", title: "Workshop board", icon: HammerIcon, stage: "Make", usedBy: "Shift leads", group: "north-pole", description: "Build queue, late changes, shifts and protected breaks." },
  { id: "doorstep", title: "Doorstep notes", icon: DoorOpenIcon, stage: "Prepare", usedBy: "Parents", group: "families", description: "How Santa gets in, bedtime, pets and what's left out." },
  { id: "sleigh-ops", title: "Sleigh ops", icon: NavigationIcon, stage: "Deliver", usedBy: "Santa, ops desk", group: "north-pole", description: "The route, sack, reindeer stamina and weather on the night." },
  { id: "boxing-day", title: "Boxing Day desk", icon: PackageOpenIcon, stage: "After", usedBy: "Parents", group: "families", description: "Swaps, repairs and thank-you letters." },
]

export function titleFor(id: PageId) {
  return id === "overview" ? OVERVIEW.title : TOOLS.find((t) => t.id === id)?.title ?? ""
}

export const REPO_URL = "https://github.com/liamrawsthorne/north-pole-ops"
