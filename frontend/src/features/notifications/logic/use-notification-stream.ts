import { useAuth } from "@clerk/react"
import { useEffect, useRef } from "react"

import { connectInAppNotificationStream } from "@/api/notifications-sse"
import type { InAppNotification } from "@/schemas/notification"


type Options = {
    enabled: boolean
    onNotification: (notification: InAppNotification) => void
    onError?: (error: Error) => void
}

/**
 * Maintains one SSE connection while `enabled` is true (signed-in user in app shell).
 * Reconnects when `getToken` identity changes.
 */

export function useNotificationStream({
    enabled,
    onNotification,
    onError,
}: Options) {
    const { getToken } = useAuth()

    const onNotificationRef = useRef(onNotification)
    const onErrorRef = useRef(onError)

    onNotificationRef.current = onNotification
    onErrorRef.current = onError

    useEffect(() => {
        if (!enabled) return

        const connection = connectInAppNotificationStream(
            () => getToken({ template: "dev" }),
            {
                onNotification: (n) => onNotificationRef.current(n),
                onError: (e) => onErrorRef.current?.(e),
            }
        )

        return () => {
            connection.abort()
        }
    }, [enabled, getToken])
}