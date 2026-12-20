import { APP_ROUTES } from "@/features/layout/logic/app-routes"
import type { InAppNotification, NotificationType } from "@/schemas/notification"

const INVITATION_NOTIFICATION_TYPES = new Set<NotificationType>([
  "invitation",
  "invitation_accepted",
  "invitation_rejected",
  "invitation_cancelled",
])

/**
 * Whether the notification type is invitation-related (rows link to My Business → Invitations).
 *
 * @param type - Server `NotificationType` on the in-app notification.
 */
export function isInvitationNotification(type: NotificationType): boolean {
  return INVITATION_NOTIFICATION_TYPES.has(type)
}

/** Client route for the invitations section (`/my-business/invites`). */
export function notificationInvitesPath(): string {
  return `${APP_ROUTES.myBusiness}/invites`
}

/** Newest first — API orders by `created_at DESC`; keep sort for SSE merges. */
export function sortNotificationsNewestFirst(
  items: InAppNotification[]
): InAppNotification[] {
  return [...items].sort(
    (a, b) =>
      new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  )
}

/** Merge list fetch + SSE: same `id` updates in place; new ids prepend. */
export function upsertNotification(
  current: InAppNotification[],
  incoming: InAppNotification
): InAppNotification[] {
  const idx = current.findIndex((n) => n.id === incoming.id)
  if (idx === -1) {
    return sortNotificationsNewestFirst([incoming, ...current])
  }
  const next = [...current]
  next[idx] = incoming
  return sortNotificationsNewestFirst(next)
}

/**
 * Appends the next REST page without duplicate ids (e.g. after "Load more").
 */
export function mergeNotificationPages(
  current: InAppNotification[],
  page: InAppNotification[]
): InAppNotification[] {
  const seen = new Set(current.map((n) => n.id))
  const appended = page.filter((n) => !seen.has(n.id))
  return sortNotificationsNewestFirst([...current, ...appended])
}

/** How `unread_notification_count` should change after one SSE payload. */
export function unreadCountDeltaAfterUpsert(
  current: InAppNotification[],
  incoming: InAppNotification
): number {
  const existing = current.find((n) => n.id === incoming.id)
  if (!existing) {
    return incoming.is_read ? 0 : 1
  }
  if (existing.is_read && !incoming.is_read) return 1
  if (!existing.is_read && incoming.is_read) return -1
  return 0
}

export function formatNotificationTime(iso: string): string {
  try {
    return new Intl.DateTimeFormat(undefined, {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(iso))
  } catch {
    return iso
  }
}