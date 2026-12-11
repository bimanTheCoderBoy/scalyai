
import { Badge } from "@/components/ui/badge"
import type { InAppNotification } from "@/schemas/notification"
import { formatNotificationTime } from "@/features/notifications/logic/notification-utils"

type Props = {
  notification: InAppNotification
}

export function NotificationItem({ notification }: Props) {
  return (
    <li className="flex flex-col gap-1 border-b border-border/50 px-3 py-3 last:border-0 min-w-0">
      <div className="flex items-start justify-between gap-2 min-w-0">
        <p className="text-sm font-medium leading-snug min-w-0 flex-1 break-words whitespace-normal">
          {notification.message}
        </p>

        <Badge variant="secondary" className="shrink-0 text-[10px] uppercase">
          {notification.type}
        </Badge>
      </div>

      {/* <p className="text-xs text-muted-foreground leading-relaxed break-words whitespace-normal">
        {notification.message}
      </p> */}

      <time
        className="text-[10px] text-muted-foreground/80"
        dateTime={notification.created_at}
      >
        {formatNotificationTime(notification.created_at)}
      </time>
    </li>
  )
}
