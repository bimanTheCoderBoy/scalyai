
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

export function NotificationBell() {
  const { notifications } = useNotifications()
  const count = notifications.length

  return (
    <TooltipProvider>
      <Tooltip>
        <DropdownMenu>
          <TooltipTrigger asChild>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="relative size-9"
                aria-label={`Notifications${count ? `, ${count} items` : ""}`}
              >
                <Bell className="size-4" />

                {count > 0 ? (
                  <span className="absolute right-1 top-1 flex size-4 items-center justify-center rounded-full bg-primary text-[9px] font-medium text-primary-foreground">
                    {count > 9 ? "9+" : count}
                  </span>
                ) : null}
              </Button>
            </DropdownMenuTrigger>
          </TooltipTrigger>

          <TooltipContent side="bottom">
            Notifications
            {count > 0 ? ` (${count})` : ""}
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
