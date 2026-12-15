/**
 * Mirrors server `NotificationType` and `NotificationChannel` enums.
 * Keep values identical to `server/.../domain/entity.py`.
 */
export type NotificationType = 
    |"invitation"
    | "invitation_accepted"
    | "invitation_rejected"
    | "invitation_cancelled"

export type NotificationChannel = "inApp" | "email"

/** GET /api/v1/notifications/ item — `NotificationResponseSchema`. */
export type InAppNotification = {
    id: number
    user_id: number
    message: string
    type: NotificationType
    extra_data: Record<string, unknown> | null
    created_at: string
    updated_at: string
}