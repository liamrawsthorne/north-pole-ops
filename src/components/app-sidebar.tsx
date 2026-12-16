import * as React from "react"
import { ExternalLinkIcon, RotateCcwIcon, SnowflakeIcon } from "lucide-react"
import { toast } from "sonner"

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar"
import { href, type PageId } from "@/lib/routes"
import { OVERVIEW, REPO_URL, TOOLS, type Tool } from "@/lib/tools"
import { resetDemo } from "@/lib/use-demo"

export function AppSidebar({ page, ...props }: { page: PageId } & React.ComponentProps<typeof Sidebar>) {
  const { setOpenMobile } = useSidebar()
  const close = () => setOpenMobile(false)

  const item = (t: Pick<Tool, "id" | "title" | "icon">) => (
    <SidebarMenuItem key={t.id}>
      <SidebarMenuButton asChild isActive={page === t.id} tooltip={t.title}>
        <a href={href(t.id)} onClick={close} aria-current={page === t.id ? "page" : undefined}>
          <t.icon />
          <span>{t.title}</span>
        </a>
      </SidebarMenuButton>
    </SidebarMenuItem>
  )

  return (
    <Sidebar collapsible="offcanvas" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" asChild>
              <a href={href("overview")} onClick={close}>
                <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
                  <SnowflakeIcon className="size-4" />
                </div>
                <div className="grid flex-1 text-left text-sm leading-tight">
                  <span className="truncate font-semibold">North Pole Ops</span>
                  <span className="truncate text-xs text-muted-foreground">Christmas service desk</span>
                </div>
              </a>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>{item(OVERVIEW)}</SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
        <SidebarGroup>
          <SidebarGroupLabel>For families</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>{TOOLS.filter((t) => t.group === "families").map(item)}</SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
        <SidebarGroup>
          <SidebarGroupLabel>At the North Pole</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>{TOOLS.filter((t) => t.group === "north-pole").map(item)}</SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              onClick={() => {
                resetDemo()
                toast("Demo reset", { description: "The sample families are back." })
              }}
            >
              <RotateCcwIcon />
              <span>Reset the demo</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton asChild>
              <a href={REPO_URL} target="_blank" rel="noreferrer">
                <ExternalLinkIcon />
                <span>Code on GitHub</span>
              </a>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  )
}
