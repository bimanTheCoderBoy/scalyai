"use client"

import { useState } from "react"
import { Loader2, Pencil, Trash2 } from "lucide-react"
import { toast } from "sonner"

import { deleteBusiness } from "@/api/business"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { BusinessMemberRow } from "@/features/profile/components/business-member-row"
import { EditBusinessSheet } from "@/features/profile/components/edit-business-sheet"
import { ExitBusinessSection } from "@/features/profile/components/exit-business-section"
import {
  canExitBusiness,
  canManageBusiness,
} from "@/features/profile/logic/business-access"
import { useSelectedBusinessDetail } from "@/features/profile/logic/use-selected-business-detail"
import { useWorkspace } from "@/features/workspace/logic/workspace-context"
import type { BusinessMembership } from "@/schemas/business"
import { BusinessDocumentRow } from "@/features/profile/components/business-document-row"
import { ConfirmDialog } from "@/components/confirm-dialog"
function formatDate(iso: string) {
  try {
    return new Intl.DateTimeFormat(undefined, {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(iso))
  } catch {
    return iso
  }
}

type Props = {
  membership: BusinessMembership
  isActive: boolean
  onSetActive: () => void
  settingActive?: boolean
  onBusinessDeleted?: (businessId: number) => void
  /** Fired when the current user leaves via exit (same workspace refresh as delete). */
  onBusinessExited?: (businessId: number) => void
}

export function BusinessDetailPanel({
  membership,
  isActive,
  onSetActive,
  settingActive,
  onBusinessDeleted,
  onBusinessExited,
}: Props) {
  const { user } = useWorkspace()
  const detail = useSelectedBusinessDetail(membership.id)
  const [editOpen, setEditOpen] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [ deleteConfirmOpen, setDeleteConfirmOpen ] = useState(false)

  const canManage = canManageBusiness(membership.role)
  const canExit = canExitBusiness(membership.role)

  if (detail.status === "loading") {
    return (
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Loader2 className="size-4 animate-spin" aria-hidden />
        Loading…
      </div>
    )
  }

  if (detail.status === "error") {
    return <p className="text-sm text-destructive">{detail.message}</p>
  }

  if (detail.status !== "ready") {
    return null
  }

  const { business, members, documents, reload } = detail

  async function handleConfirmDeleteBusiness() {
    setDeleting(true)
    try {
      await deleteBusiness(business.id)
      onBusinessDeleted?.(business.id)
      toast.success("Business deleted")
      setDeleteConfirmOpen(false)
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to delete business"
      toast.error(message)
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="flex w-full min-w-0 flex-col gap-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 flex-1">
          <h3 className="min-w-0 text-lg font-semibold [overflow-wrap:anywhere]">{business.name}</h3>
          <p className="text-sm text-muted-foreground">{business.description}</p>

          <div className="mt-2 flex flex-wrap gap-2">
            <Badge variant="secondary">{business.industry || "General"}</Badge>
            <Badge variant="outline" className="capitalize">
              {membership.role}
            </Badge>
          </div>

          <p className="mt-2 text-xs text-muted-foreground">
            Created {formatDate(business.created_at)} · Updated{" "}
            {formatDate(business.updated_at)}
          </p>
        </div>

        <div className="flex shrink-0 flex-col items-stretch gap-2 sm:min-w-[11rem] sm:items-end">
          <div className="flex flex-col gap-2 sm:items-end">
            {!isActive ? (
              <Button
                type="button"
                size="sm"
                className="w-full sm:w-auto"
                disabled={settingActive}
                onClick={onSetActive}
              >
                {settingActive ? "Switching…" : "Use as active workspace"}
              </Button>
            ) : (
              <Badge variant="default" className="w-fit sm:self-end">
                Active workspace
              </Badge>
            )}
            {canManage ? (
              <Button
                type="button"
                size="sm"
                variant="outline"
                className="w-full sm:w-auto"
                onClick={() => setEditOpen(true)}
              >
                <Pencil className="size-4" data-icon="inline-start" />
                Edit business
              </Button>
            ) : null}
          </div>
        </div>
      </div>

      <Separator />

      <div>
        <h4 className="mb-2 text-sm font-medium">Members ({members.length})</h4>
        <p className="mb-2 text-xs text-muted-foreground">
          {canManage
            ? "Owners and admins can change roles or remove other members."
            : "Team members for this business."}
        </p>

        {members.length === 0 ? (
          <p className="text-sm text-muted-foreground">No members returned.</p>
        ) : (
          <ul className="divide-y rounded-md border text-sm">
            {members.map((m) => (
              <BusinessMemberRow
                key={m.id}
                businessId={business.id}
                member={m}
                canManage={canManage}
                isCurrentUser={user?.id === m.id}
                onChanged={reload}
              />
            ))}
          </ul>
        )}

      </div>

      <div>
      <p className="mb-2 text-xs text-muted-foreground">
          PDFs you uploaded for this business.
          {canManage
            ? " Owners and admins can remove documents."
            : null}
        </p>

        {documents.length === 0 ? (
          <p className="text-sm text-muted-foreground">No documents uploaded yet.</p>
        ) : (
          <ul className="divide-y rounded-md border text-sm">
            {documents.map((doc) => (
              <BusinessDocumentRow
                key={doc.document_id}
                doc={doc}
                canDelete={canManage}
                onDeleted={reload}
              />
            ))}
          </ul>
        )}
      </div>

      {canExit ? (
        <ExitBusinessSection
          businessId={business.id}
          businessName={business.name}
          onExited={onBusinessExited}
        />
      ) : null}

      {canManage ? (
        <div className="flex flex-col gap-3">
          <Separator />

          <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-4">
            <p className="mt-1 text-xs text-muted-foreground">
              Deleting removes this business and its data for all members.
            </p>

            <Button
              type="button"
              size="sm"
              variant="destructive"
              className="mt-3"
              disabled={deleting}
              onClick={() => setDeleteConfirmOpen(true)}
            >
              {deleting ? (
                <>
                  <Loader2 className="animate-spin" data-icon="inline-start" />
                  Deleting…
                </>
              ) : (
                <>
                  <Trash2 className="size-4" data-icon="inline-start" />
                  Delete business
                </>
              )}
            </Button>
          </div>
        </div>
      ) : null}

      <EditBusinessSheet
        open={editOpen}
        onOpenChange={setEditOpen}
        business={business}
        onUpdated={reload}
      />

      <ConfirmDialog
        open={deleteConfirmOpen}
        onOpenChange={setDeleteConfirmOpen}
        title="Delete this business?"
        description={
          <>
            Delete &quot;{business.name}&quot; permanently? This cannot be undone.
          </>
        }
        cancelLabel="Cancel"
        confirmLabel="Delete business"
        confirmVariant="destructive"
        busy={deleting}
        onConfirm={handleConfirmDeleteBusiness}
      />
    </div>
  )
}