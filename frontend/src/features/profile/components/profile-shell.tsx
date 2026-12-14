// features/profile/components/profile-shell.tsx
import { NavLink, Outlet } from "react-router-dom"

import { Badge } from "@/components/ui/badge"
import { usePendingReceivedCount } from "@/features/invitations/logic/use-pending-received-count"
import { PROFILE_SECTIONS } from "@/features/profile/logic/profile-sections"
import { cn } from "@/lib/utils"

/** Profile layout: section nav stays fixed; only the active section scrolls. */
export function ProfileShell() {
  const { count: pendingReceivedCount } = usePendingReceivedCount(true)

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-hidden md:flex-row md:gap-0">
      <aside className="w-full shrink-0 md:w-50 md:pr-4 md:-ml-0.5">
        <nav
          className="flex flex-col gap-1 md:sticky md:top-0"
          aria-label="Profile sections"
        >
          {PROFILE_SECTIONS.map((section) => {
            const badge =
              "showPendingBadge" in section &&
              section.showPendingBadge &&
              pendingReceivedCount > 0
                ? pendingReceivedCount
                : null

            return (
              <NavLink
                key={section.id}
                to={section.to}
                className={({ isActive }) =>
                  cn(
                    "flex items-center justify-between gap-2 rounded-md px-1 py-2 text-sm font-medium transition-colors",
                    isActive
                      ? "bg-muted text-foreground"
                      : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                  )
                }
              >
                <span>{section.label}</span>
                {badge != null ? (
                  <Badge
                    variant="default"
                    className="h-5 min-w-5 justify-center px-1.5 text-[10px]"
                  >
                    {badge > 9 ? "9+" : badge}
                  </Badge>
                ) : null}
              </NavLink>
            )
          })}
        </nav>
      </aside>
      <div className="hidden w-px shrink-0 bg-border md:block" aria-hidden />
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain md:pl-2">
        <Outlet />
      </div>
    </div>
  )
}