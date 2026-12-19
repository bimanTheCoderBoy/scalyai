"use client"

import { Loader2 } from "lucide-react"

import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { InvitationStatusBadge } from "@/features/invitations/components/invitation-status-badge"
import { useInvitationActions } from "@/features/invitations/logic/use-invitation-actions"
import {
  formatSentAgo,
  invitationInitials,
  isPending,
} from "@/features/invitations/logic/invitations-utils"
import { useWorkspace } from "@/features/workspace/logic/workspace-context"
import type { BusinessInviteReceived } from "@/schemas/invitations"

type Props = {
  invitation: BusinessInviteReceived
  /** Refetch lists after accept/reject. */
  onChanged?: () => void | Promise<void>
  /** When true, shows Open workspace for accepted invites if user is a member. */
  showWorkspaceAction?: boolean
}

/**
 * Inbound invitation row with accept/reject for pending items and open workspace when accepted.
 */
export function ReceivedInvitationRow({
  invitation,
  onChanged,
  showWorkspaceAction = true,
}: Props) {
  const { busy, accept, reject } = useInvitationActions({ onSuccess: onChanged })
  const { memberships, setActiveBusinessId } = useWorkspace()

  const isMember = memberships.some((m) => m.id === invitation.business_id)
  const pending = isPending(invitation.status)

  async function handleOpenWorkspace() {
    if (!isMember) return
    await setActiveBusinessId(invitation.business_id)
  }

  return (
    <li className="grid grid-cols-1 gap-3 border-b px-3 py-3 last:border-0 sm:grid-cols-[minmax(0,1fr)_auto]">
      <div className="flex min-w-0 items-start gap-3">
        <Avatar size="sm">
          <AvatarFallback>
            {invitationInitials(invitation.from_user_name)}
          </AvatarFallback>
        </Avatar>
        <div className="min-w-0">
          <p className="font-medium">{invitation.business_name}</p>
          <p className="text-sm text-muted-foreground">
            {invitation.from_user_name} invited you as{" "}
            <span className="capitalize">{invitation.role}</span>
          </p>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {formatSentAgo(invitation.created_at)}
          </p>
          <Badge variant="secondary" className="mt-2 capitalize">
            {invitation.role}
          </Badge>
        </div>
      </div>

      <div className="flex flex-col items-stretch gap-2 sm:items-end sm:pr-0.5">
        <InvitationStatusBadge status={invitation.status} />
        {pending ? (
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              size="sm"
              disabled={busy}
              onClick={() =>
                void accept(
                  invitation.id,
                  invitation.business_name,
                  invitation.business_id
                )
              }
            >
              {busy ? (
                <Loader2 className="size-4 animate-spin" aria-hidden />
              ) : (
                "Accept"
              )}
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={busy}
              onClick={() => void reject(invitation.id)}
            >
              Reject
            </Button>
          </div>
        ) : null}
        {showWorkspaceAction &&
        invitation.status === "accepted" &&
        isMember ? (
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => void handleOpenWorkspace()}
          >
            Open workspace
          </Button>
        ) : null}
      </div>
    </li>
  )
}