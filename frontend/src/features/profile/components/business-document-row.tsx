"use client"

import { useState } from "react"
import { ExternalLink, Loader2, Trash2 } from "lucide-react"
import { toast } from "sonner"

import { deleteBusinessDocument, getBusinessDocumentViewUrl } from "@/api/business"
import { Button } from "@/components/ui/button"
import type { BusinessDocument } from "@/schemas/fileUpload"
import { ConfirmDialog } from "@/components/confirm-dialog"

type Props = {
  doc: BusinessDocument
  canDelete: boolean
  onDeleted: () => void
}

/** One business PDF row: view link and optional delete for owners/admins. */
export function BusinessDocumentRow({ doc, canDelete, onDeleted }: Props) {
  const [busy, setBusy] = useState(false)
  const [ deleteOpen, setDeleteOpen ] = useState(false)

  async function handleConfirmDelete() {
    setBusy(true)
    try {
      await deleteBusinessDocument(doc.document_id)
      toast.success("Document deleted")
      onDeleted()
      setDeleteOpen(false)
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to delete document"
      toast.error(message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
    <li className="grid grid-cols-1 items-center gap-2 px-3 py-2.5 sm:grid-cols-[minmax(0,1fr)_auto]">
      <span
        className="min-w-0 truncate font-medium"
        title={doc.original_filename}
      >
        {doc.original_filename}
      </span>

      <div className="flex flex-wrap items-center gap-2 sm:justify-self-end">
        <a
          href={getBusinessDocumentViewUrl(doc)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-primary hover:underline"
        >
          View
          <ExternalLink className="size-3.5" aria-hidden />
        </a>

        {canDelete ? (
          <Button
            type="button"
            size="sm"
            variant="destructive"
            disabled={busy}
            aria-label={`Delete ${doc.original_filename}`}
            onClick={() => setDeleteOpen(true)}
          >
            {busy ? (
              <Loader2 className="size-4 animate-spin" aria-hidden />
            ) : (
              <Trash2 className="size-4" aria-hidden />
            )}
          </Button>
        ) : null}
      </div>
    </li>

      <ConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="Delete this document?"
        description={
          <>
            Delete &quot;{doc.original_filename}&quot;? This cannot be undone.
          </>
        }
        confirmLabel="Delete"
        busy={busy}
        onConfirm={handleConfirmDelete}
      />
    </>
  )
}