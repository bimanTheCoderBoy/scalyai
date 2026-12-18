import { Loader2 } from "lucide-react"
import { Link } from "react-router-dom"

import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { APP_ROUTES } from "@/features/layout/logic/app-routes"
import { useReceivedInvitations } from "@/features/invitations/logic/use-received-invitations"
import { NotificationItem } from "@/features/notifications/components/notification-item"
import { useNotifications } from "@/features/notifications/logic"

/** Bell dropdown: paginated list, Radix scroll area, and link to invitations. */
export function NotificationList() {
  const {
    status,
    error,
    notifications,
    refresh,
    hasMore,
    loadMore,
    isLoadingMore,
  } = useNotifications()
  const received = useReceivedInvitations()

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
    <>
      <ScrollArea className="max-h-80">
        <ul>
          {notifications.map((n) => (
            <NotificationItem
              key={n.id}
              notification={n}
              receivedInvitations={received.items}
              onRefreshReceived={received.refresh}
              onActionComplete={refresh}
            />
          ))}
        </ul>
      </ScrollArea>

      {hasMore ? (
        <div className="border-t px-3 py-2">
          <Button
            variant="ghost"
            size="sm"
            className="h-8 w-full text-xs"
            disabled={isLoadingMore}
            onClick={() => void loadMore()}
          >
            {isLoadingMore ? (
              <>
                <Loader2 className="mr-2 size-3.5 animate-spin" aria-hidden />
                Loading…
              </>
            ) : (
              "Load more"
            )}
          </Button>
        </div>
      ) : null}

      {/* <div className="border-t px-3 py-2">
        <Link
          to={`${APP_ROUTES.profile}/invitations`}
          className="text-xs font-medium text-primary underline-offset-4 hover:underline"
        >
          View all invitations
        </Link>
      </div> */}
    </>
  )
}