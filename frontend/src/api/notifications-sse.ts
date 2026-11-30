/** Axios does not handle SSE well; this uses fetch and parses data: lines. */

import { FASTAPI_URL } from "@/constants";
import type { InAppNotification } from "@/schemas/notification";

const STREAM_BASE = "/api/v1/notifications/stream/inApp" // inApp is the only channel for now

export type NotificationSSEHandlers = {
    onNotification: (notification: InAppNotification) => void
    onError: (error: Error) => void
}

function parseSSEDataLine(line: string): string | null {
    if (!line.startsWith("data:")) return null
    return line.slice(5).trim()
}

/**
 * Opens an authenticated SSE connection to the notification stream.
 * Returns `abort()` - call on sign-out or unmount.
 *
 * Why fetch: EventSource cannot send `Authorization` headers; Clerk JWT is required.
 */

export function connectInAppNotificationStream(
    getAccessToken: () => Promise<string | null>,
    handlers: NotificationSSEHandlers
): { abort: () => void } {

    const controller = new AbortController()
    let closed = false

    const run = async () => {
        try {
            const token = await getAccessToken()
            if (!token) {
                throw new Error("No access token available for notification stream")
            }

            const response = await fetch(`${FASTAPI_URL}${STREAM_BASE}`, {
                method: "GET",
                headers: {
                    Authorization: `Bearer ${token}`,
                    Accpet: "test/event-stream",
                },
                signal: controller.signal,
            })

            if (!response.ok) {
                const text = await response.text().catch(() => "")
                throw new Error(
                    text || `Notification stream failed: (${response.status})`
                )
        }

        const body = response.body
        if (!body) {
            throw new Error("Notification stream body is empty")
        }

        const reader = body.getReader()
        const decoder = new TextDecoder()
        let buffer = ""

        while (!closed) {
            const { done, value } = await reader.read() //read the bytes

            if (done) break

            buffer += decoder.decode(value, { stream: true }) //decode the bytes to text

            // SSE events are separated by blank lines

            let boundary = buffer.indexOf("\n\n")
            while (boundary ! == -1) {
                const rawEvent = buffer.slice(0, boundary)
                buffer = buffer.slice(boundary + 2)

                const dataLines = rawEvent
                .split("\n")
                .map((l) => parseSSEDataLine(l))
                .filter((l): l is string => l != null && l.length > 0)
            
                if (dataLines.length > 0) {
                    const payload = dataLines.join("\n")
                    try {
                        const notification = JSON.parse(payload) as InAppNotification
                        handlers.onNotification(notification) //pass it to react
                    } catch (error) {
                        handlers.onError(new Error(`Failed to parse notification: ${error}`))
                    }
                }

                boundary = buffer.indexOf("\n\n")
            }
        } 
    }catch (error) {

        if (controller.signal.aborted) return
        const err = 
        error instanceof Error ? error: new Error("Notification stream error")
        handlers.onError?.(err)
    }
}

    void run()

    return {
        abort: () => {
            closed = true
            controller.abort()
        },
    }
}