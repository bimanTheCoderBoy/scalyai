
import { NavLink, Outlet } from "react-router-dom"

import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { usePendingReceivedCount } from "@/features/invitations/logic/use-pending-received-count"
import type { SectionNavItem } from "@/features/profile/logic/my-business-sections"
import { cn } from "@/lib/utils"

type SectionShellProps = {
  /** Route targets and labels rendered in the left column. */
  sections: readonly SectionNavItem[]
  /** Accessible name for the section nav (e.g. "My Business sections"). */
  navAriaLabel: string
}

/**
 * Two-column layout: fixed section links on the left, scrollable child route on the right.
 * Uses shadcn ScrollArea for custom scrollbar styling.
 */
export function SectionShell({
  sections,
  navAriaLabel,
}: SectionShellProps) {
  const showPendingBadge = sections.some((s) => s.showPendingBadge)
  const { count: pendingReceivedCount } =
    usePendingReceivedCount(showPendingBadge)

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-hidden md:flex-row md:gap-0">
      <aside className="w-full shrink-0 md:w-50 md:pr-4 md:-ml-0.5">
        <nav
          className="flex flex-col gap-1 md:sticky md:top-0"
          aria-label={navAriaLabel}
        >
          {sections.map((section) => {
            const badge =
              section.showPendingBadge && pendingReceivedCount > 0
                ? pendingReceivedCount
                : null

            return (
              <NavLink
                key={section.id}
                to={section.to}
                end={section.end}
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

      <div
        className="hidden w-px shrink-0 bg-border md:block"
        aria-hidden="true"
      />

      <ScrollArea className="min-h-0 min-w-0 flex-1 overscroll-contain md:pl-2 md:pr-1">
        <Outlet />
      </ScrollArea>
    </div>
  )
}
