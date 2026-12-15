import { useCallback, useEffect, useState } from "react"

import { getReceivedInvitations } from "@/api/invitations"
import type { BusinessInviteReceived } from "@/schemas/invitations"

type LoadStatus = "idle" | "loading" | "ready" | "error"

/**
 * Loads and refreshes invitations received by the current user (`GET /api/v1/invitations/received`).
 *
 * @param enabled - When false, skips fetch until enabled becomes true.
 */
export function useReceivedInvitations(enabled = true) {
  const [status, setStatus] = useState<LoadStatus>("idle")
  const [error, setError] = useState<string | null>(null)
  const [items, setItems] = useState<BusinessInviteReceived[]>([])

  const refresh = useCallback(async () => {
    if (!enabled) return
    setStatus((s) => (s === "ready" ? "ready" : "loading"))
    setError(null)
    try {
      const list = await getReceivedInvitations()
      setItems(list)
      setStatus("ready")
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load")
      setStatus("error")
    }
  }, [enabled])

  useEffect(() => {
    void refresh()
  }, [refresh])

  return { status, error, items, refresh }
}