import { useEffect } from "react"

import { href, useRoute, type PageId } from "@/lib/routes"
import { resetDemo } from "@/lib/use-demo"
import { BoxingDayFolio } from "./pages/boxing-day"
import { ContentsPage } from "./pages/contents"
import { DoorstepFolio } from "./pages/doorstep"
import { NiceNotesFolio } from "./pages/nice-notes"
import { SleighOpsFolio } from "./pages/sleigh-ops"
import { WishlineFolio } from "./pages/wishline"
import { WorkshopFolio } from "./pages/workshop"
import { FOLIOS, HollySprig, Postmark, folioFor } from "./ui"

const REPO_URL = "https://github.com/liamrawsthorne/north-pole-ops"

function Folio({ page }: { page: PageId }) {
  switch (page) {
    case "wishline":
      return <WishlineFolio />
    case "nice-notes":
      return <NiceNotesFolio />
    case "workshop":
      return <WorkshopFolio />
    case "doorstep":
      return <DoorstepFolio />
    case "sleigh-ops":
      return <SleighOpsFolio />
    case "boxing-day":
      return <BoxingDayFolio />
    default:
      return <ContentsPage />
  }
}

export function LedgerApp() {
  const page = useRoute()

  useEffect(() => {
    const f = folioFor(page)
    document.title = f ? `${f.title} · The North Pole Ledger` : "The North Pole Ledger"
  }, [page])

  return (
    <div className="desk">
      <a
        className="skip"
        href="#main"
        onClick={(e) => {
          e.preventDefault()
          document.getElementById("main")?.focus()
        }}
      >
        Skip to the page
      </a>
      <div className="book">
        <div className="ribbon" aria-hidden="true" />
        <header className="masthead">
          <div>
            <p className="masthead-kicker">Kept by the elves · Volume {new Date().getFullYear()}</p>
            <h1>
              The North Pole Ledger <HollySprig />
            </h1>
            <p className="masthead-lede">The records of the Christmas service, from the first letter to Boxing Day.</p>
          </div>
          <div className="masthead-side">
            <Postmark />
            <a className="other-version" href={`../${page === "overview" ? "#/" : `#/${page}`}`}>
              Dashboard version
            </a>
          </div>
        </header>
        <nav className="tabs" aria-label="Folios">
          <ul>
            <li>
              <a href={href("overview")} aria-current={page === "overview" ? "page" : undefined}>
                Contents
              </a>
            </li>
            {FOLIOS.map((f) => (
              <li key={f.id}>
                <a href={href(f.id)} aria-current={page === f.id ? "page" : undefined}>
                  <span className="numeral">{f.numeral}</span> {f.title}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <main id="main" className="page" tabIndex={-1}>
          <Folio page={page} />
        </main>
        <footer className="colophon">
          <p>The families here are made up. Anything you write stays in this browser.</p>
          <div className="btn-row">
            <button type="button" className="text-button" onClick={() => resetDemo()}>
              Start the ledger afresh
            </button>
            <a className="text-button" href={REPO_URL}>
              Code on GitHub
            </a>
          </div>
        </footer>
      </div>
    </div>
  )
}
