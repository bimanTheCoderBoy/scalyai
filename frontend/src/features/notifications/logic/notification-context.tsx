import * as React from "react"
import { useAuth } from "@clerk/react"
import { toast } from "sonner"

import { getInAppNotifications } from "@/api/notifications"
import type { InAppNotification } from "@/schemas/notification"
import {
  sortNotificationsNewestFirst,
  formatNotificationTime,
  upsertNotification,
} from "@/features/notifications/logic/notification-utils"
import { useNotificationStream } from "@/features/notifications/logic/use-notification-stream"

export type NotificationContextValue = {
  status: "idle" | "loading" | "ready" | "error"
  error: string | null
  notifications: InAppNotification[]
  /** Re-fetch list from REST (e.g. after stream error). */
  refresh: () => Promise<void>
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

  const refresh = React.useCallback(async () => {
    setStatus((prev) => (prev === "ready" ? "ready" : "loading"))
    setError(null)
    try {
      const list = await getInAppNotifications()
      setNotifications(sortNotificationsNewestFirst(list))
      setStatus("ready")
    } catch (e) {
      const message =
        e instanceof Error ? e.message : "Failed to load notifications"
      setError(message)
      setStatus("error")
    }
  }, [])

  // Initial REST load when user is signed in
  React.useEffect(() => {
    if (!isLoaded || !isSignedIn) {
      setNotifications([])
      setStatus("idle")
      setError(null)
      return
    }
    void refresh()
  }, [isLoaded, isSignedIn, refresh])

  const handleRealtime = React.useCallback((incoming: InAppNotification) => {
    setNotifications((prev) => upsertNotification(prev, incoming))
    // Optional toast — uses existing Sonner setup in main.tsx
    toast(incoming.message, { description: formatNotificationTime(incoming.created_at) })
  }, [])

  const handleStreamError = React.useCallback(
    (err: Error) => {
      // Stream dropped (network/redis); list may still be stale — refresh once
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
      refresh,
    }),
    [status, error, notifications, refresh]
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