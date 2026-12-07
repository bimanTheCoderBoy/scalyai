import { Loader2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { useNotifications } from "@/features/notifications/logic"
import { NotificationItem } from "@/features/notifications/components/notification-item"

export function NotificationList() {
  const { status, error, notifications, refresh } = useNotifications()

  if (status === "loading" || status === "idle") {
    return (
      <div className="flex items-center justify-center py-8 text-muted-foreground">
        <Loader2 className="size-5 animate-spin" aria-hidden />
        <span className="sr-only">Loading notifications</span>
      </div>
    )
  }

  if (status === "error") {
    return (
      <div className="flex flex-col items-center gap-2 px-3 py-6 text-center">
        <p className="text-xs text-destructive">{error}</p>
        <Button variant="outline" size="sm" onClick={() => void refresh()}>
          Retry
        </Button>
      </div>
    )
  }

  if (notifications.length === 0) {
    return (
      <p className="px-3 py-8 text-center text-xs text-muted-foreground">
        No notifications yet.
      </p>
    )
  }

  return (
    <ul className="max-h-80 overflow-y-auto">
      {notifications.map((n) => (
        <NotificationItem key={n.id} notification={n} />
      ))}
    </ul>
  )
}