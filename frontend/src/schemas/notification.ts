/**
 * Mirrors server `NotificationType` and `NotificationChannel` enums.
 * Keep values identical to `server/.../domain/entity.py`.
 */
export type NotificationType =
  | "invitation"
  | "invitation_accepted"
  | "invitation_rejected"
  | "invitation_cancelled"

export type NotificationChannel = "inApp" | "email"

/** GET /api/v1/notifications/ item — `NotificationResponseSchema`. */
export type InAppNotification = {
  id: number
  user_id: number
  title: string
  message: string
  type: NotificationType
  extra_data: Record<string, unknown> | null
  /** Server sets `false` on create and SSE; `true` after POST /read-all or per-row read. */
  is_read: boolean
  created_at: string
  updated_at: string
}

/** Paginated GET body — `GetNotificationsResponseDTO`. */
export type GetInAppNotificationsResponse = {
  notifications: InAppNotification[]
  /** Total unread for the user (not limited to the current page). */
  unread_notification_count: number
}