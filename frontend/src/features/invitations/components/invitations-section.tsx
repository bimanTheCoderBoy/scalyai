"use client"

import { useState } from "react"
import { Loader2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { BusinessPendingInvitations } from "@/features/invitations/components/business-pending-invitations"
import { ReceivedInvitationRow } from "@/features/invitations/components/received-invitation-row"
import { SentInvitationRow } from "@/features/invitations/components/sent-invitation-row"
import { partitionInvitations } from "@/features/invitations/logic/invitations-utils"
import { useReceivedInvitations } from "@/features/invitations/logic/use-received-invitations"
import { useSentInvitations } from "@/features/invitations/logic/use-sent-invitations"
import { canManageBusiness } from "@/features/profile/logic/business-access"
import { useWorkspace } from "@/features/workspace/logic/workspace-context"

type Tab = "received" | "sent"

/**
 * Profile Invitations page: invite members for the active workspace, received/sent tabs, and history.
 */
export function ProfileInvitationsSection() {
  const [tab, setTab] = useState<Tab>("received")
  const received = useReceivedInvitations()
  const sent = useSentInvitations()
  const { activeBusinessId, activeBusiness, memberships } = useWorkspace()

  const activeMembership =
    activeBusinessId != null
      ? memberships.find((m) => m.id === activeBusinessId)
      : undefined
  const canManage =
    activeMembership != null && canManageBusiness(activeMembership.role)

  const activeSource = tab === "received" ? received : sent
  const receivedPartitions = partitionInvitations(received.items)
  const sentPartitions = partitionInvitations(sent.items)

  function refreshActive() {
    return tab === "received" ? received.refresh() : sent.refresh()
  }

  return (
    <section className="flex flex-col gap-6 pb-4">
      <div>
        <h2 className="text-lg font-semibold tracking-tight">Invitations</h2>
        <p className="text-sm text-muted-foreground">
          Accept or reject invites to join a business, or review invitations you
          sent.
        </p>
      </div>

      {activeBusiness != null && canManage ? (
        <BusinessPendingInvitations
          businessId={activeBusiness.id}
          businessName={activeBusiness.name}
          canManage={canManage}
        />
      ) : null}

      <div
        className="flex flex-wrap gap-2"
        role="tablist"
        aria-label="Invitation direction"
      >
        <Button
          type="button"
          size="sm"
          variant={tab === "received" ? "default" : "outline"}
          role="tab"
          aria-selected={tab === "received"}
          onClick={() => setTab("received")}
        >
          Received
        </Button>
        <Button
          type="button"
          size="sm"
          variant={tab === "sent" ? "default" : "outline"}
          role="tab"
          aria-selected={tab === "sent"}
          onClick={() => setTab("sent")}
        >
          Sent
        </Button>
      </div>

      {activeSource.status === "loading" || activeSource.status === "idle" ? (
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="size-4 animate-spin" aria-hidden />
          Loading…
        </div>
      ) : null}

      {activeSource.status === "error" ? (
        <div className="flex flex-col items-start gap-2">
          <p className="text-sm text-destructive">{activeSource.error}</p>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => void refreshActive()}
          >
            Retry
          </Button>
        </div>
      ) : null}

      {activeSource.status === "ready" && activeSource.items.length === 0 ? (
        <div className="rounded-lg border border-dashed bg-muted/20 px-4 py-10 text-center">
          <p className="text-sm font-medium">No invitations yet</p>
          <p className="mt-1 text-sm text-muted-foreground">
            When someone invites you to a business, it shows up here.
          </p>
        </div>
      ) : null}

      {activeSource.status === "ready" &&
      (tab === "received"
        ? receivedPartitions.active.length
        : sentPartitions.active.length) > 0 ? (
        <div>
          <p className="mb-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
            Active invitations
          </p>
          <ul className="rounded-md border text-sm">
            {tab === "received"
              ? receivedPartitions.active.map((inv) => (
                  <ReceivedInvitationRow
                    key={inv.id}
                    invitation={inv}
                    onChanged={() => void received.refresh()}
                  />
                ))
              : sentPartitions.active.map((inv) => (
                  <SentInvitationRow key={inv.id} invitation={inv} />
                ))}
          </ul>
        </div>
      ) : null}

      {activeSource.status === "ready" &&
      (tab === "received"
        ? receivedPartitions.history.length
        : sentPartitions.history.length) > 0 ? (
        <div>
          <p className="mb-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
            Earlier
          </p>
          <ul className="rounded-md border text-sm">
            {tab === "received"
              ? receivedPartitions.history.map((inv) => (
                  <ReceivedInvitationRow
                    key={inv.id}
                    invitation={inv}
                    onChanged={() => void received.refresh()}
                  />
                ))
              : sentPartitions.history.map((inv) => (
                  <SentInvitationRow key={inv.id} invitation={inv} />
                ))}
          </ul>
        </div>
      ) : null}
    </section>
  )
}