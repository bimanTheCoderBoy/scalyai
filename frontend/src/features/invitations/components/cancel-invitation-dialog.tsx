"use client"

import { Loader2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { CenteredOverlayDialog } from "@/features/invitations/components/centered-overlay-dialog"
import { useInvitationActions } from "@/features/invitations/logic/use-invitation-actions"
import type { BusinessInviteSent } from "@/schemas/invitations"

type Props = {
  open: boolean
  onOpenChange: (open: boolean) => void
  invitation: BusinessInviteSent | null
  businessName: string
  onCancelled?: () => void | Promise<void>
}

/**
 * Confirms cancellation of a pending invite sent by the current user.
 */
export function CancelInvitationDialog({
  open,
  onOpenChange,
  invitation,
  businessName,
  onCancelled,
}: Props) {
  const { busy, cancel } = useInvitationActions({ onSuccess: onCancelled })

  if (!invitation) return null

  const inviteeName = invitation.to_user_name

  async function handleCancel() {
    await cancel(invitation!.id, inviteeName)
    onOpenChange(false)
  }

  return (
    <CenteredOverlayDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Cancel this invitation?"
      description={`${inviteeName} will no longer be able to join ${businessName}. You can invite them again later.`}
      footer={
        <>
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={busy}
          >
            Keep invite
          </Button>
          <Button
            type="button"
            variant="destructive"
            disabled={busy}
            onClick={() => void handleCancel()}
          >
            {busy ? (
              <>
                <Loader2 className="animate-spin" data-icon="inline-start" />
                Cancelling…
              </>
            ) : (
              "Cancel invite"
            )}
          </Button>
        </>
      }
    />
  )
}