import { useEffect, useState } from "react"

export const PAGES = [
  "overview",
  "wishline",
  "nice-notes",
  "workshop",
  "doorstep",
  "sleigh-ops",
  "boxing-day",
] as const

export type PageId = (typeof PAGES)[number]

function read(): PageId {
  const id = window.location.hash.replace(/^#\/?/, "")
  return (PAGES as readonly string[]).includes(id) ? (id as PageId) : "overview"
}

export function href(id: PageId) {
  return id === "overview" ? "#/" : `#/${id}`
}

// Hash routes, so every page works on GitHub Pages without server rewrites.
export function useRoute() {
  const [page, setPage] = useState<PageId>(read)
  useEffect(() => {
    const onChange = () => {
      setPage(read())
      window.scrollTo(0, 0)
    }
    window.addEventListener("hashchange", onChange)
    return () => window.removeEventListener("hashchange", onChange)
  }, [])
  return page
}
