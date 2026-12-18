import { apiClient } from "@/api/client"
import { apiRequest } from "@/api/request"
import type { GetInAppNotificationsResponse } from "@/schemas/notification"

/** Base path — must match FastAPI router prefix. */
const NOTIFICATIONS_BASE = "/api/v1/notifications"

const DEFAULT_PAGE_SIZE = 10

/**
 * Load a page of in-app notifications for the signed-in Clerk user.
 * Response includes a global `unread_notification_count` for the bell badge.
 */
export async function getInAppNotifications(params?: {
  limit?: number
  offset?: number
}): Promise<GetInAppNotificationsResponse> {
  return apiRequest(
    () =>
      apiClient.get<GetInAppNotificationsResponse>(`${NOTIFICATIONS_BASE}/`, {
        params: {
          limit: params?.limit ?? DEFAULT_PAGE_SIZE,
          offset: params?.offset ?? 0,
        },
      }),
    "failed to get in-app notifications"
  )
}

/**
 * Marks every unread in-app notification as read (`POST /read-all`).
 * Called when the user opens the bell dropdown.
 */
export async function readAllInAppNotifications(): Promise<void> {
  await apiRequest(
    () => apiClient.post(`${NOTIFICATIONS_BASE}/read-all`),
    "failed to mark notifications as read"
  )
}

export { DEFAULT_PAGE_SIZE as NOTIFICATION_PAGE_SIZE }