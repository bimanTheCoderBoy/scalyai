import { Bell } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

import { NotificationList } from "@/features/notifications/components/notification-list"
import { useNotifications } from "@/features/notifications/logic"

/**
 * Top-bar bell: badge shows global unread count only.
 * Opening the menu marks all notifications read on the server.
 */
export function NotificationBell() {
  const { unreadCount, markAllAsRead } = useNotifications()

  const badgeLabel = unreadCount > 9 ? "9+" : String(unreadCount)

  return (
    <TooltipProvider>
      <Tooltip>
        <DropdownMenu
          onOpenChange={(open) => {
            if (open) void markAllAsRead()
          }}
        >
          <TooltipTrigger asChild>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="relative size-9"
                aria-label={`Notifications${
                  unreadCount ? `, ${unreadCount} unread` : ""
                }`}
              >
                <Bell className="size-4" />

                {unreadCount > 0 ? (
                  <span className="absolute right-1 top-1 flex size-4 items-center justify-center rounded-full bg-primary text-[9px] font-medium text-primary-foreground">
                    {badgeLabel}
                  </span>
                ) : null}
              </Button>
            </DropdownMenuTrigger>
          </TooltipTrigger>

          <TooltipContent side="bottom">
            Notifications
            {unreadCount > 0 ? ` (${unreadCount} unread)` : ""}
          </TooltipContent>

          <DropdownMenuContent align="end" className="w-80 p-0">
            <DropdownMenuLabel className="px-3 py-2 font-semibold">
              Notifications
            </DropdownMenuLabel>

            <DropdownMenuSeparator className="m-0" />
            <NotificationList />
          </DropdownMenuContent>
        </DropdownMenu>
      </Tooltip>
    </TooltipProvider>
  )
}