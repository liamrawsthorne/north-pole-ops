import { useEffect } from "react"
import { ThemeProvider } from "next-themes"

import { AppSidebar } from "@/components/app-sidebar"
import { SiteHeader } from "@/components/site-header"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"
import { Toaster } from "@/components/ui/sonner"
import { TooltipProvider } from "@/components/ui/tooltip"
import { useRoute, type PageId } from "@/lib/routes"
import { titleFor } from "@/lib/tools"
import { BoxingDayPage } from "@/pages/boxing-day"
import { DoorstepPage } from "@/pages/doorstep"
import { NiceNotesPage } from "@/pages/nice-notes"
import { OverviewPage } from "@/pages/overview"
import { SleighOpsPage } from "@/pages/sleigh-ops"
import { WishlinePage } from "@/pages/wishline"
import { WorkshopPage } from "@/pages/workshop"

function Page({ page }: { page: PageId }) {
  switch (page) {
    case "wishline":
      return <WishlinePage />
    case "nice-notes":
      return <NiceNotesPage />
    case "workshop":
      return <WorkshopPage />
    case "doorstep":
      return <DoorstepPage />
    case "sleigh-ops":
      return <SleighOpsPage />
    case "boxing-day":
      return <BoxingDayPage />
    default:
      return <OverviewPage />
  }
}

export default function App() {
  const page = useRoute()

  useEffect(() => {
    document.title = page === "overview" ? "North Pole Ops" : `${titleFor(page)} · North Pole Ops`
  }, [page])

  return (
    <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false} disableTransitionOnChange>
      <TooltipProvider>
        <SidebarProvider>
          <a
            href="#main"
            onClick={(e) => {
              e.preventDefault()
              document.getElementById("main")?.focus()
            }}
            className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:bg-background focus:px-3 focus:py-2 focus:ring-2 focus:ring-ring"
          >
            Skip to content
          </a>
          <AppSidebar page={page} />
          <SidebarInset>
            <SiteHeader page={page} />
            <main id="main" tabIndex={-1} className="flex flex-1 flex-col gap-4 p-4 outline-none lg:gap-6 lg:p-6">
              <Page page={page} />
            </main>
            <footer className="px-4 pb-6 text-xs text-muted-foreground lg:px-6">
              A demo with made-up families. Anything you type stays in this browser and is never sent anywhere.
            </footer>
          </SidebarInset>
        </SidebarProvider>
        <Toaster position="bottom-right" />
      </TooltipProvider>
    </ThemeProvider>
  )
}
