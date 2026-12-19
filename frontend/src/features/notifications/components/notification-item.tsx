import { cn } from "cn"
import { ChevronRight } from "lucide-react"
import { Link } from "react-router-dom"

import { Badge } from "@/components/ui/badge"
import {
  formatNotificationTime,
  isInvitationNotification,
  notificationInvitesPath,
} from "@/features/notifications/logic/notification-utils"
import type { BusinessInviteReceived } from "@/schemas/invitations"
import type { InAppNotification } from "@/schemas/notification"

type Props = {
  notification: InAppNotification
  receivedInvitations: BusinessInviteReceived[]
  onRefreshReceived: () => void | Promise<void>
  onActionComplete?: () => void | Promise<void>
}

/** Single in-app notification row; invitation types link to My Business → Invitations. */
export function NotificationItem({
  notification,
}: Props) {
  const isUnread = !notification.is_read
  const linkToInvites = isInvitationNotification(notification.type)

  const body = (
    <>
      <div className="flex min-w-0 items-start justify-between gap-2">
        <p className="min-w-0 flex-1 text-sm font-medium leading-snug break-words whitespace-normal">
          {notification.message}
        </p>

        <div className="flex shrink-0 items-center gap-1">
          <Badge variant="secondary" className="text-[10px] uppercase">
            {notification.type.replace(/_/g, " ")}
          </Badge>
          {linkToInvites ? (
            <ChevronRight
              className="size-3.5 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
              aria-hidden
            />
          ) : null}
        </div>
      </div>

      <time
        className="text-[10px] text-muted-foreground/80"
        dateTime={notification.created_at}
      >
        {formatNotificationTime(notification.created_at)}
      </time>
    </>
  )

  return (
    <li
      className={cn(
        "border-b border-border/50 last:border-0",
        isUnread && "bg-muted/40"
      )}
    >
      {linkToInvites ? (
        <Link
          to={notificationInvitesPath()}
          title="Open invitations"
          className={cn(
            "group flex min-w-0 flex-col gap-1 px-3 py-3 text-foreground no-underline outline-none transition-colors",
            "hover:bg-muted/60 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          )}
        >
          {body}
        </Link>
      ) : (
        <div className="flex min-w-0 flex-col gap-1 px-3 py-3">{body}</div>
      )}
    </li>
  )
}