import type { InAppNotification } from "@/schemas/notification"

/** Newest first — DB query has no ORDER BY, so sort client-side. */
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