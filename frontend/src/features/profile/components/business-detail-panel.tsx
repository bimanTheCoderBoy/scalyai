import { Download, ExternalLink, Loader2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import type { BusinessMembership } from "@/schemas/business"
import { useSelectedBusinessDetail } from "@/features/profile/logic/use-selected-business-detail"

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
}

export function BusinessDetailPanel({
  membership,
  isActive,
  onSetActive,
  settingActive,
}: Props) {
  const detail = useSelectedBusinessDetail(membership.id)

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

  const { business, members, documents } = detail
  const documentList = documents

  return (
    <div className="flex w-full min-w-0 flex-col gap-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 flex-1">
          <h3 className="text-lg font-semibold">{business.name}</h3>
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

        <div className="shrink-0">
          {!isActive ? (
            <Button
              type="button"
              size="sm"
              disabled={settingActive}
              onClick={onSetActive}
            >
              {settingActive ? "Switching…" : "Use as active workspace"}
            </Button>
          ) : (
            <Badge variant="default">Active workspace</Badge>
          )}
        </div>
      </div>

      <Separator />

      <div>
        <h4 className="mb-2 text-sm font-medium">Members ({members.length})</h4>

        {members.length === 0 ? (
          <p className="text-sm text-muted-foreground">No members returned.</p>
        ) : (
          <ul className="divide-y rounded-md border text-sm">
            {members.map((m) => (
              <li
                key={m.id}
                className="grid grid-cols-1 items-center gap-2 px-3 py-2 sm:grid-cols-[minmax(0,1fr)_auto]"
              >
                <div className="min-w-0">
                  <p className="font-medium">{m.name}</p>
                  <p className="truncate text-xs text-muted-foreground">
                    {m.email}
                  </p>
                </div>
                <Badge variant="outline" className="w-fit capitalize sm:justify-self-end">
                  {m.role}
                </Badge>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div>
        <h4 className="mb-2 text-sm font-medium">
          Your documents ({documentList.length})
        </h4>
        <p className="mb-2 text-xs text-muted-foreground">
          PDFs you uploaded for this business.
        </p>

        {documentList.length === 0 ? (
          <p className="text-sm text-muted-foreground">No documents uploaded yet.</p>
        ) : (
          <ul className="divide-y rounded-md border text-sm">
            {documentList.map((doc) => (
              <li
                key={doc.document_id}
                className="grid grid-cols-1 items-center gap-2 px-3 py-2.5 sm:grid-cols-[minmax(0,1fr)_auto]"
              >
                <span
                  className="min-w-0 truncate font-medium"
                  title={doc.original_filename}
                >
                  {doc.original_filename}
                </span>
                <div className="flex shrink-0 flex-wrap items-center gap-3 sm:justify-self-end">
                  <a
                    href={doc.file_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-primary hover:underline"
                  >
                    View
                    <ExternalLink className="size-3.5" aria-hidden />
                  </a>
                  {/* <a
                    href={doc.file_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    download={doc.original_filename}
                    className="inline-flex items-center gap-1 text-primary hover:underline"
                  >
                    Download
                    <Download className="size-3.5" aria-hidden />
                  </a> */}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}