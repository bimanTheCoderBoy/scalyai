import { apiClient } from "@/api/client";
import { apiRequest } from "@/api/request";
import type { InAppNotification } from "@/schemas/notification";

/** base path - must match fastapi router prefix */
const NOTIFICATIONS_BASE = "/api/v1/notifications"

/**
 * Initial load of in-app notifications for the current Clerk user.
 * Auth: Bearer via `apiClient` interceptor (set in ProtectedRoute).
 */

export async function getInAppNotifications(): Promise<InAppNotification[]> {
    return apiRequest(
        () => apiClient.get<InAppNotification[]>(`${NOTIFICATIONS_BASE}/`),
        "failed to get in-app notifications"
    )
}