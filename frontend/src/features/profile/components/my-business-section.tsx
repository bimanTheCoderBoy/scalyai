import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { Plus } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"

import { BusinessDetailPanel } from "@/features/profile/components/business-detail-panel"
import { BusinessSummaryCard } from "@/features/profile/components/business-summary-card"
import { CreateBusinessSheet } from "@/features/workspace/components/create-business-sheet"
import { APP_ROUTES } from "@/features/layout/logic/app-routes"
import { useWorkspace } from "@/features/workspace/logic/workspace-context"

export function ProfileMyBusinessSection() {
  const {
    status,
    memberships,
    activeBusinessId,
    setActiveBusinessId,
    unregisterDeletedBusiness,
    refresh,
  } = useWorkspace()
  const [selectedId, setSelectedId] = useState<number | null>(null)
  const [createOpen, setCreateOpen] = useState(false)
  const [switching, setSwitching] = useState(false)

  useEffect(() => {
    if (selectedId == null && activeBusinessId != null) {
      setSelectedId(activeBusinessId)
    }
  }, [activeBusinessId, selectedId])

  useEffect(() => {
    if (memberships.length === 0) {
      setSelectedId(null)
      return
    }
    const stillValid =
      selectedId != null && memberships.some((m) => m.id === selectedId)
    if (!stillValid) {
      const fallback =
        activeBusinessId != null &&
        memberships.some((m) => m.id === activeBusinessId)
          ? activeBusinessId
          : memberships[0].id
      setSelectedId(fallback)
    }
  }, [memberships, selectedId, activeBusinessId])

  const selected = memberships.find((m) => m.id === selectedId) ?? null

  async function handleSetActive() {
    if (selectedId == null) return
    setSwitching(true)
    try {
      await setActiveBusinessId(selectedId)
    } finally {
      setSwitching(false)
    }
  }

  function handleBusinessDeleted(businessId: number) {
    unregisterDeletedBusiness(businessId)
    void refresh()
  }

  if (status === "idle" || status === "loading") {
    return <Skeleton className="h-48 w-full" />
  }

  return (
    <section className="flex flex-col gap-6 pb-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <h2 className="text-lg font-semibold tracking-tight">My business</h2>
          <p className="text-sm text-muted-foreground">
            All businesses you belong to. Select one to manage members and
            documents.{" "}
            <Link
              to={`${APP_ROUTES.profile}/invitations`}
              className="text-primary underline-offset-4 hover:underline"
            >
              View invitations
            </Link>
          </p>
        </div>
        <Button
          type="button"
          size="sm"
          variant="outline"
          className="shrink-0 self-start sm:self-center"
          onClick={() => setCreateOpen(true)}
        >
          <Plus className="size-4" aria-hidden />
          Create business
        </Button>
      </div>

      {memberships.length === 0 ? (
        <div className="rounded-lg border border-dashed bg-muted/20 px-4 py-10 text-center">
          <p className="text-sm text-muted-foreground">
            No businesses yet. Create one to get started.
          </p>
          <Button
            type="button"
            size="sm"
            className="mt-4"
            onClick={() => setCreateOpen(true)}
          >
            <Plus className="size-4" aria-hidden />
            Create business
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,0.42fr)_minmax(0,0.58fr)] lg:gap-8">
          <div className="flex min-w-0 flex-col gap-3">
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Your businesses ({memberships.length})
            </p>
            <ul className="flex min-w-0 flex-col gap-3" aria-label="Business list">
              {memberships.map((m) => (
                <li key={m.id} className="min-w-0">
                  <BusinessSummaryCard
                    membership={m}
                    selected={m.id === selectedId}
                    isActive={m.id === activeBusinessId}
                    onSelect={() => setSelectedId(m.id)}
                  />
                </li>
              ))}
            </ul>
          </div>

          <div className="flex min-w-0 flex-col gap-3">
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Details
            </p>
            <div className="min-h-[16rem] rounded-lg border bg-card p-4 shadow-sm lg:sticky lg:top-4">
              {selected ? (
                <BusinessDetailPanel
                  membership={selected}
                  isActive={selected.id === activeBusinessId}
                  onSetActive={() => void handleSetActive()}
                  settingActive={switching}
                  onBusinessDeleted={handleBusinessDeleted}
                />
              ) : (
                <p className="text-sm text-muted-foreground">
                  Select a business from the list.
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      <CreateBusinessSheet
        open={createOpen}
        onOpenChange={setCreateOpen}
        navigateToGetStarted={false}
      />
    </section>
  )
}