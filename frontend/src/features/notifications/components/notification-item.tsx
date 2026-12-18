import { cn } from "cn"

import { Badge } from "@/components/ui/badge"
import { NotificationInvitationActions } from "@/features/invitations/components/notification-invitation-actions"
import { formatNotificationTime } from "@/features/notifications/logic/notification-utils"
import type { BusinessInviteReceived } from "@/schemas/invitations"
import type { InAppNotification } from "@/schemas/notification"

type Props = {
  notification: InAppNotification
  receivedInvitations: BusinessInviteReceived[]
  onRefreshReceived: () => void | Promise<void>
  onActionComplete?: () => void | Promise<void>
}

/** Single in-app notification row; invitation types include accept/reject actions. */
export function NotificationItem({
  notification,
  receivedInvitations,
  onRefreshReceived,
  onActionComplete,
}: Props) {
  const isInvitation = notification.type === "invitation"
  const isUnread = !notification.is_read

  return (
    <li
      className={cn(
        "flex min-w-0 flex-col gap-1 border-b border-border/50 px-3 py-3 last:border-0",
        isUnread && "bg-muted/40"
      )}
    >
      <div className="flex min-w-0 items-start justify-between gap-2">
        <p className="min-w-0 flex-1 text-sm font-medium leading-snug break-words whitespace-normal">
          {notification.message}
        </p>

        <Badge variant="secondary" className="shrink-0 text-[10px] uppercase">
          {notification.type.replace(/_/g, " ")}
        </Badge>
      </div>

      {isInvitation ? (
        <NotificationInvitationActions
          notification={notification}
          receivedInvitations={receivedInvitations}
          onRefreshReceived={onRefreshReceived}
          onActionComplete={onActionComplete}
        />
      ) : null}

      <time
        className="text-[10px] text-muted-foreground/80"
        dateTime={notification.created_at}
      >
        {formatNotificationTime(notification.created_at)}
      </time>
    </li>
  )
}