"use client"

import { Loader2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { useInvitationActions } from "@/features/invitations/logic/use-invitation-actions"
import { findPendingReceivedMatch } from "@/features/invitations/logic/invitations-utils"
import type { BusinessInviteReceived } from "@/schemas/invitations"
import type { InAppNotification } from "@/schemas/notification"

type Props = {
  notification: InAppNotification
  /** Preloaded received list from the parent (one fetch per dropdown). */
  receivedInvitations: BusinessInviteReceived[]
  onRefreshReceived: () => void | Promise<void>
  onActionComplete?: () => void | Promise<void>
}

/**
 * Accept/reject controls for `type === "invitation"` notifications in the bell dropdown.
 */
export function NotificationInvitationActions({
  notification,
  receivedInvitations,
  onRefreshReceived,
  onActionComplete,
}: Props) {
  const { busy, accept, reject } = useInvitationActions({
    onSuccess: async () => {
      await onRefreshReceived()
      await onActionComplete?.()
    },
  })

  const match = findPendingReceivedMatch(
    receivedInvitations,
    notification.extra_data
  )

  if (!match) return null

  return (
    <div className="mt-2 flex flex-wrap gap-2">
      <Button
        type="button"
        size="sm"
        className="h-7 text-xs"
        disabled={busy}
        onClick={() =>
          void accept(match.id, match.business_name, match.business_id)
        }
      >
        {busy ? <Loader2 className="size-3 animate-spin" aria-hidden /> : "Accept"}
      </Button>
      <Button
        type="button"
        size="sm"
        variant="outline"
        className="h-7 text-xs"
        disabled={busy}
        onClick={() => void reject(match.id)}
      >
        Reject
      </Button>
    </div>
  )
}