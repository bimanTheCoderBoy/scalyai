"use client"

import { useState } from "react"

import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { CancelInvitationDialog } from "@/features/invitations/components/cancel-invitation-dialog"
import { InvitationStatusBadge } from "@/features/invitations/components/invitation-status-badge"
import {
  formatSentAgo,
  invitationInitials,
} from "@/features/invitations/logic/invitations-utils"
import type { BusinessInviteSent } from "@/schemas/invitations"

type Props = {
  invitation: BusinessInviteSent
  businessName: string
  onChanged?: () => void | Promise<void>
}

/** Pending outbound invite row with cancel action (owner/admin business detail). */
export function PendingInvitationRow({
  invitation,
  businessName,
  onChanged,
}: Props) {
  const [cancelOpen, setCancelOpen] = useState(false)

  return (
    <>
      <li className="grid grid-cols-1 items-center gap-3 px-3 py-2.5 sm:grid-cols-[minmax(0,1fr)_auto]">
        <div className="flex min-w-0 items-center gap-3">
          <Avatar size="sm">
            <AvatarFallback>
              {invitationInitials(invitation.to_user_name)}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <p className="truncate font-medium">{invitation.to_user_name}</p>
            <p className="text-xs text-muted-foreground">
              Sent {formatSentAgo(invitation.created_at)}
            </p>
            <Badge variant="outline" className="mt-1 capitalize">
              {invitation.role}
            </Badge>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:justify-end">
          <InvitationStatusBadge status={invitation.status} />
          <Button
            type="button"
            variant="link"
            className="h-auto px-0 text-destructive"
            onClick={() => setCancelOpen(true)}
          >
            Cancel invite
          </Button>
        </div>
      </li>

      <CancelInvitationDialog
        open={cancelOpen}
        onOpenChange={setCancelOpen}
        invitation={invitation}
        businessName={businessName}
        onCancelled={onChanged}
      />
    </>
  )
}