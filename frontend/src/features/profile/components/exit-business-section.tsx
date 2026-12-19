"use client"

import { useState } from "react"
import { Loader2, LogOut } from "lucide-react"
import { toast } from "sonner"

import { exitBusiness } from "@/api/business"
import { ConfirmDialog } from "@/components/confirm-dialog"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"

type ExitBusinessSectionProps = {
  businessId: number
  businessName: string
  /** Called after a successful exit so workspace membership can refresh. */
  onExited?: (businessId: number) => void
}

/**
 * Lets non-owner members leave a business after confirmation.
 * Uses the server soft-exit endpoint for invited / member roles.
 */
export function ExitBusinessSection({
  businessId,
  businessName,
  onExited,
}: ExitBusinessSectionProps) {
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [exiting, setExiting] = useState(false)

  async function handleConfirmExit() {
    setExiting(true)
    try {
      await exitBusiness(businessId)
      onExited?.(businessId)
      toast.success("You left the business")
      setConfirmOpen(false)
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to leave business"
      toast.error(message)
    } finally {
      setExiting(false)
    }
  }

  return (
    <>
      <div className="flex flex-col gap-3">
        <Separator />

        <div className="rounded-lg border border-border bg-muted/30 p-4">
          <p className="text-sm font-medium">Leave this business</p>
          <p className="mt-1 text-xs text-muted-foreground">
            You will lose access to this workspace. An owner or admin can invite
            you again later.
          </p>

          <Button
            type="button"
            size="sm"
            variant="outline"
            className="mt-3"
            disabled={exiting}
            onClick={() => setConfirmOpen(true)}
          >
            {exiting ? (
              <>
                <Loader2 className="animate-spin" data-icon="inline-start" />
                Leaving…
              </>
            ) : (
              <>
                <LogOut className="size-4 text-destructive" data-icon="inline-start" />
                Leave business
              </>
            )}
          </Button>
        </div>
      </div>

      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title="Leave this business?"
        description={
          <>
            Leave &quot;{businessName}&quot;? You can be invited again if you need
            access later.
          </>
        }
        cancelLabel="Stay"
        confirmLabel="Leave business"
        confirmVariant="destructive"
        busy={exiting}
        onConfirm={handleConfirmExit}
      />
    </>
  )
}