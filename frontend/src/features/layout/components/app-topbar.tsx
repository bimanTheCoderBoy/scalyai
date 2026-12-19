import { useLocation } from "react-router-dom"

import { Separator } from "@/components/ui/separator"
import { useSidebar, SidebarTrigger } from "@/components/ui/sidebar"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { getNavItemForPath } from "@/features/layout/logic"
import { UserProfile } from "@/features/layout/components/user-profile"
import { NotificationBell } from "@/features/notifications/components"
import { BusinessSwitcher } from "@/features/workspace/components"

export function AppTopbar() {
  const { pathname } = useLocation()
  const { state, isMobile, openMobile } = useSidebar()

  const sidebarOpen = isMobile ? openMobile : state === "expanded"
  const sidebarTooltip = sidebarOpen ? "Close sidebar" : "Open sidebar"

  const navItem = getNavItemForPath(pathname)
  const title = navItem?.title ?? "ScalyAI"
  const description = navItem?.description

  return (
    <header className="flex h-14 shrink-0 items-center gap-2 border-b border-border/60 bg-background/80 px-4 backdrop-blur-sm">
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <SidebarTrigger
              className="-ml-1"
              aria-label={sidebarTooltip}
            />
          </TooltipTrigger>
          <TooltipContent side="bottom">{sidebarTooltip}</TooltipContent>
        </Tooltip>
      </TooltipProvider>
      <Separator orientation="vertical" className="mr-2 hidden h-4 sm:block" />

      <div className="flex min-w-0 flex-1 flex-col">
        <h1 className="truncate text-sm font-semibold leading-tight">{title}</h1>
        {description ? (
          <p className="hidden truncate text-xs text-muted-foreground sm:block">
            {description}
          </p>
        ) : null}
      </div>

      {/* Notification Component */}
      <NotificationBell />

      {/* Business list component */}
      <BusinessSwitcher />

      {/* User Profile Component */}
      {/* <UserProfile /> */}
    </header>
  )
}