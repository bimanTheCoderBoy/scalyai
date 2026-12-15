import type {
  BusinessInviteReceived,
  BusinessInviteSent,
  BusinessInviteStatus,
} from "@/schemas/invitations"
import type { BusinessUserRole } from "@/schemas/business"

/**
 * Builds two-letter avatar initials from a display name.
 *
 * @param name - Full name or single token from the API (`to_user_name`, `from_user_name`).
 * @returns Uppercase initials, or `"?"` when the name is empty.
 */
export function invitationInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return "?"
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
}

/**
 * Formats an ISO timestamp as a relative phrase (e.g. "5 minutes ago").
 *
 * @param iso - `created_at` from the invitation API.
 */
export function formatSentAgo(iso: string): string {
  const then = new Date(iso).getTime()
  const now = Date.now()
  const sec = Math.round((then - now) / 1000)
  const rtf = new Intl.RelativeTimeFormat(undefined, { numeric: "auto" })
  const abs = Math.abs(sec)
  if (abs < 60) return rtf.format(sec, "second")
  const min = Math.round(sec / 60)
  if (Math.abs(min) < 60) return rtf.format(min, "minute")
  const hr = Math.round(min / 60)
  if (Math.abs(hr) < 24) return rtf.format(hr, "hour")
  const day = Math.round(hr / 24)
  return rtf.format(day, "day")
}

/**
 * @param status - Invitation status from the API.
 * @returns Whether the invite can still be accepted, rejected, or cancelled.
 */
export function isPending(status: BusinessInviteStatus): boolean {
  return status === "pending"
}

/**
 * Restricts sent invitations to one business (GET `/send` is user-wide).
 *
 * @param items - All invitations sent by the current user.
 * @param businessId - Active business in the profile detail panel.
 */
export function filterSentForBusiness(
  items: BusinessInviteSent[],
  businessId: number
): BusinessInviteSent[] {
  return items.filter((i) => i.business_id === businessId)
}

/**
 * Splits invitations into actionable pending vs historical rows for the Invitations page.
 *
 * @param items - Received or sent invitation list.
 */
export function partitionInvitations<T extends { status: BusinessInviteStatus }>(
  items: T[]
): { active: T[]; history: T[] } {
  const active = items.filter((i) => i.status === "pending")
  const history = items.filter((i) => i.status !== "pending")
  return { active, history }
}

/**
 * Links an in-app notification to a pending received invitation when `extra_data`
 * contains `business_name` and optionally `role` (no `invitation_id` on the server yet).
 *
 * @param received - Current user's received invitations.
 * @param extra - `InAppNotification.extra_data` for type `invitation`.
 */
export function findPendingReceivedMatch(
  received: BusinessInviteReceived[],
  extra: Record<string, unknown> | null
): BusinessInviteReceived | undefined {
  if (!extra) return undefined
  const businessName = extra.business_name
  const role = extra.role
  if (typeof businessName !== "string") return undefined
  return received.find(
    (r) =>
      r.status === "pending" &&
      r.business_name === businessName &&
      (typeof role !== "string" || r.role === (role as BusinessUserRole))
  )
}

/**
 * Maps raw API errors to user-facing copy for the invite email field (Figma error state).
 *
 * @param message - Error message from `getApiErrorMessage` / thrown `Error`.
 */
export function mapInviteEmailError(message: string): string {
  const lower = message.toLowerCase()
  if (
    lower.includes("failed to create") ||
    lower.includes("attribute") ||
    lower.includes("none") ||
    lower.includes("not found")
  ) {
    return "No ScalyAI account uses this email. They need to sign up before you can invite them."
  }
  if (lower.includes("already exists") || lower.includes("pending or accepted")) {
    return message
  }
  if (lower.includes("not allowed to access")) {
    return "You must be a member of this business to send invites."
  }
  return message
}

/**
 * Counts pending invitations received by the current user (profile nav badge).
 *
 * @param items - Output of GET `/received`.
 */
export function countPendingReceived(items: BusinessInviteReceived[]): number {
  return items.filter((i) => i.status === "pending").length
}