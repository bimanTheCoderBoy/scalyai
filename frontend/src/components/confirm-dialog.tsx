"use client"

import * as React from "react"
import { Loader2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"

export type ConfirmDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description?: React.ReactNode
  cancelLabel?: string
  confirmLabel?: string
  /** Maps to Button `variant` for the confirm control. */
  confirmVariant?: "default" | "destructive"
  busy?: boolean
  onConfirm: () => void | Promise<void>
}

/**
 * Accessible confirmation modal for destructive or irreversible actions.
 * Controlled via `open` / `onOpenChange`; use instead of `window.confirm`.
 */
export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  cancelLabel = "Cancel",
  confirmLabel = "Confirm",
  confirmVariant = "destructive",
  busy = false,
  onConfirm,
}: ConfirmDialogProps) {
  function handleOpenChange(next: boolean) {
    if (busy && !next) return
    onOpenChange(next)
  }

  async function handleConfirm() {
    await onConfirm()
  }

  return (
    <AlertDialog open={open} onOpenChange={handleOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          {description ? (
            <AlertDialogDescription asChild>
              <div>{description}</div>
            </AlertDialogDescription>
          ) : null}
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={busy}>{cancelLabel}</AlertDialogCancel>
          <Button
            type="button"
            variant={confirmVariant}
            disabled={busy}
            onClick={() => void handleConfirm()}
          >
            {busy ? (
              <>
                <Loader2 className="animate-spin" data-icon="inline-start" />
                {confirmLabel}…
              </>
            ) : (
              confirmLabel
            )}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}