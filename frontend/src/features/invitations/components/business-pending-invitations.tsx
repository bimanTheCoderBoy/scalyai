"use client"

import { useState } from "react"
import { Loader2, UserPlus } from "lucide-react"

import { Button } from "@/components/ui/button"
import { InviteMemberDialog } from "@/features/invitations/components/invite-member-dialog"
import { PendingInvitationRow } from "@/features/invitations/components/pending-invitation-row"
import {
  filterSentForBusiness,
  isPending,
} from "@/features/invitations/logic/invitations-utils"
import { useSentInvitations } from "@/features/invitations/logic/use-sent-invitations"

type Props = {
  businessId: number
  businessName: string
  /** Owners/admins only — mirrors `canManageBusiness`. */
  canManage: boolean
}

/**
 * Invite control and pending outbound list for one business in the profile detail panel.
 */
export function BusinessPendingInvitations({
  businessId,
  businessName,
  canManage,
}: Props) {
  const { status, error, items, refresh } = useSentInvitations(canManage)
  const [inviteOpen, setInviteOpen] = useState(false)

  if (!canManage) return null

  const pending = filterSentForBusiness(items, businessId).filter((i) =>
    isPending(i.status)
  )

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
          Pending invitations
          {pending.length > 0 ? ` (${pending.length})` : ""}
        </p>
        <Button type="button" size="sm" onClick={() => setInviteOpen(true)}>
          <UserPlus className="size-4" data-icon="inline-start" />
          Invite member
        </Button>
      </div>

      {status === "loading" ? (
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="size-4 animate-spin" aria-hidden />
          Loading invitations…
        </div>
      ) : null}

      {error ? (
        <p className="text-sm text-destructive">{error}</p>
      ) : null}

      {pending.length > 0 ? (
        <ul className="divide-y rounded-md border text-sm">
          {pending.map((inv) => (
            <PendingInvitationRow
              key={inv.id}
              invitation={inv}
              businessName={businessName}
              onChanged={refresh}
            />
          ))}
        </ul>
      ) : status === "ready" ? (
        <p className="text-sm text-muted-foreground">No pending invitations.</p>
      ) : null}

      <InviteMemberDialog
        open={inviteOpen}
        onOpenChange={setInviteOpen}
        businessId={businessId}
        businessName={businessName}
        onSent={refresh}
      />
    </div>
  )
}