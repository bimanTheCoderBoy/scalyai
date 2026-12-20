"use client"

import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { InvitationStatusBadge } from "@/features/invitations/components/invitation-status-badge"
import {
  formatSentAgo,
  invitationInitials,
} from "@/features/invitations/logic/invitations-utils"
import type { BusinessInviteSent } from "@/schemas/invitations"

type Props = {
  invitation: BusinessInviteSent
}

/** Read-only row for invitations the current user sent (Invitations → Sent tab). */
export function SentInvitationRow({ invitation }: Props) {
  return (
    <li className="grid grid-cols-1 gap-3 border-b px-3 py-3 last:border-0 sm:grid-cols-[minmax(0,1fr)_auto]">
      <div className="flex min-w-0 items-start gap-3">
        <Avatar size="sm">
          <AvatarFallback>
            {invitationInitials(invitation.to_user_name)}
          </AvatarFallback>
        </Avatar>
        <div className="min-w-0">
          <p className="font-medium">{invitation.business_name}</p>
          <p className="text-sm text-muted-foreground">
            To {invitation.to_user_name}
          </p>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Sent {formatSentAgo(invitation.created_at)}
          </p>
          <Badge variant="outline" className="mt-2 capitalize">
            {invitation.role}
          </Badge>
        </div>
      </div>
      <div className="flex items-start sm:justify-end sm:pr-0.5">
        <InvitationStatusBadge status={invitation.status} />
      </div>
    </li>
  )
}