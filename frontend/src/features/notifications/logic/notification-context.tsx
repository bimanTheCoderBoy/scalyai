import * as React from "react"
import { useAuth } from "@clerk/react"
import { toast } from "sonner"

import {
  getInAppNotifications,
  NOTIFICATION_PAGE_SIZE,
  readAllInAppNotifications,
} from "@/api/notifications"
import type { InAppNotification } from "@/schemas/notification"
import {
  sortNotificationsNewestFirst,
  formatNotificationTime,
  upsertNotification,
  mergeNotificationPages,
  unreadCountDeltaAfterUpsert,
} from "@/features/notifications/logic/notification-utils"
import { useNotificationStream } from "@/features/notifications/logic/use-notification-stream"

export type NotificationContextValue = {
  status: "idle" | "loading" | "ready" | "error"
  error: string | null
  notifications: InAppNotification[]
  /** Global unread count from API; drives the bell badge. */
  unreadCount: number
  hasMore: boolean
  isLoadingMore: boolean
  /** Re-fetch the first page (resets pagination). */
  refresh: () => Promise<void>
  /** Append the next page of notifications. */
  loadMore: () => Promise<void>
  /** POST /read-all and clear badge when the dropdown opens. */
  markAllAsRead: () => Promise<void>
}

const NotificationContext =
  React.createContext<NotificationContextValue | null>(null)

export function NotificationProvider({
  children,
}: {
  children: React.ReactNode
}) {
  const { isLoaded, isSignedIn } = useAuth()
  const [status, setStatus] = React.useState<NotificationContextValue["status"]>(
    "idle"
  )
  const [error, setError] = React.useState<string | null>(null)
  const [notifications, setNotifications] = React.useState<InAppNotification[]>(
    []
  )
  const [unreadCount, setUnreadCount] = React.useState(0)
  const [hasMore, setHasMore] = React.useState(false)
  const [isLoadingMore, setIsLoadingMore] = React.useState(false)

  const notificationsRef = React.useRef(notifications)
  notificationsRef.current = notifications

  const refresh = React.useCallback(async () => {
    setStatus((prev) => (prev === "ready" ? "ready" : "loading"))
    setError(null)
    try {
      const data = await getInAppNotifications({
        limit: NOTIFICATION_PAGE_SIZE,
        offset: 0,
      })
      setNotifications(sortNotificationsNewestFirst(data.notifications))
      setUnreadCount(data.unread_notification_count)
      setHasMore(data.notifications.length === NOTIFICATION_PAGE_SIZE)
      setStatus("ready")
    } catch (e) {
      const message =
        e instanceof Error ? e.message : "Failed to load notifications"
      setError(message)
      setStatus("error")
    }
  }, [])

  const loadMore = React.useCallback(async () => {
    if (isLoadingMore || !hasMore) return
    setIsLoadingMore(true)
    try {
      const offset = notifications.length
      const data = await getInAppNotifications({
        limit: NOTIFICATION_PAGE_SIZE,
        offset,
      })
      setNotifications((prev) =>
        mergeNotificationPages(prev, data.notifications)
      )
      setUnreadCount(data.unread_notification_count)
      setHasMore(data.notifications.length === NOTIFICATION_PAGE_SIZE)
    } catch (e) {
      const message =
        e instanceof Error ? e.message : "Failed to load more notifications"
      toast.error(message)
    } finally {
      setIsLoadingMore(false)
    }
  }, [hasMore, isLoadingMore, notifications.length])

  const markAllAsRead = React.useCallback(async () => {
    if (unreadCount === 0) return
    const previousUnread = unreadCount
    setUnreadCount(0)
    setNotifications((prev) =>
      prev.map((n) => (n.is_read ? n : { ...n, is_read: true }))
    )
    try {
      await readAllInAppNotifications()
    } catch (e) {
      const message =
        e instanceof Error ? e.message : "Failed to mark notifications as read"
      toast.error(message)
      setUnreadCount(previousUnread)
      void refresh()
    }
  }, [unreadCount, refresh])

  React.useEffect(() => {
    if (!isLoaded || !isSignedIn) {
      setNotifications([])
      setUnreadCount(0)
      setHasMore(false)
      setStatus("idle")
      setError(null)
      return
    }
    void refresh()
  }, [isLoaded, isSignedIn, refresh])

  const handleRealtime = React.useCallback((incoming: InAppNotification) => {
    const prev = notificationsRef.current
    const delta = unreadCountDeltaAfterUpsert(prev, incoming)
    if (delta !== 0) {
      setUnreadCount((c) => Math.max(0, c + delta))
    }
    setNotifications(upsertNotification(prev, incoming))
    toast(incoming.message, {
      description: formatNotificationTime(incoming.created_at),
    })
  }, [])

  const handleStreamError = React.useCallback(
    (err: Error) => {
      console.warn("[notifications] stream error:", err.message)
      void refresh()
    },
    [refresh]
  )

  useNotificationStream({
    enabled: isLoaded && isSignedIn,
    onNotification: handleRealtime,
    onError: handleStreamError,
  })

  const value = React.useMemo<NotificationContextValue>(
    () => ({
      status,
      error,
      notifications,
      unreadCount,
      hasMore,
      isLoadingMore,
      refresh,
      loadMore,
      markAllAsRead,
    }),
    [
      status,
      error,
      notifications,
      unreadCount,
      hasMore,
      isLoadingMore,
      refresh,
      loadMore,
      markAllAsRead,
    ]
  )

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  )
}

export function useNotifications(): NotificationContextValue {
  const ctx = React.useContext(NotificationContext)
  if (!ctx) {
    throw new Error("useNotifications must be used within NotificationProvider")
  }
  return ctx
}