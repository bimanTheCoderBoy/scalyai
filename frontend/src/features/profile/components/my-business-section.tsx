import { useEffect, useState } from "react"
import { Plus } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"

import { BusinessDetailPanel } from "@/features/profile/components/business-detail-panel"
import { BusinessSummaryCard } from "@/features/profile/components/business-summary-card"
import { CreateBusinessSheet } from "@/features/workspace/components/create-business-sheet"
import { useWorkspace } from "@/features/workspace/logic/workspace-context"

export function ProfileMyBusinessSection() {
  const { status, memberships, activeBusinessId, setActiveBusinessId } =
    useWorkspace()
  const [selectedId, setSelectedId] = useState<number | null>(null)
  const [createOpen, setCreateOpen] = useState(false)
  const [switching, setSwitching] = useState(false)

  useEffect(() => {
    if (selectedId == null && activeBusinessId != null) {
      setSelectedId(activeBusinessId)
    }
  }, [activeBusinessId, selectedId])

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

  if (status === "idle" || status === "loading") {
    return <Skeleton className="h-48 w-full" />
  }

  return (
    <div className="flex flex-col gap-6 pb-2">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <h2 className="text-lg font-semibold">My business</h2>
          <p className="text-sm text-muted-foreground">
            All businesses you belong to. Select to see more.
          </p>
        </div>
        <Button
          type="button"
          size="sm"
          variant="outline"
          className="shrink-0"
          onClick={() => setCreateOpen(true)}
        >
          <Plus className="size-4" />
          Create business
        </Button>
      </div>

      {memberships.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          No businesses yet. Create one to get started.
        </p>
      ) : (
        <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[0.9fr_1.1fr] lg:gap-6">
          <ul className="flex min-w-0 flex-col gap-3">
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

          <div className="min-w-0 rounded-lg border bg-card p-4 lg:sticky lg:top-0">
            {selected ? (
              <BusinessDetailPanel
                membership={selected}
                isActive={selected.id === activeBusinessId}
                onSetActive={() => void handleSetActive()}
                settingActive={switching}
              />
            ) : (
              <p className="text-sm text-muted-foreground">Select a business card.</p>
            )}
          </div>
        </div>
      )}

      <CreateBusinessSheet
        open={createOpen}
        onOpenChange={setCreateOpen}
        navigateToGetStarted={false}
      />
    </div>
  )
}