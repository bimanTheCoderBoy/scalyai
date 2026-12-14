import { useCallback, useEffect, useState } from "react"

import { getSentInvitations } from "@/api/invitations"
import type { BusinessInviteSent } from "@/schemas/invitations"

type LoadStatus = "idle" | "loading" | "ready" | "error"

/**
 * Loads and refreshes invitations sent by the current user (`GET /api/v1/invitations/send`).
 *
 * @param enabled - When false, skips fetch (e.g. non-managers viewing business detail).
 */
export function useSentInvitations(enabled = true) {
  const [status, setStatus] = useState<LoadStatus>("idle")
  const [error, setError] = useState<string | null>(null)
  const [items, setItems] = useState<BusinessInviteSent[]>([])

  const refresh = useCallback(async () => {
    if (!enabled) return
    setStatus((s) => (s === "ready" ? "ready" : "loading"))
    setError(null)
    try {
      const list = await getSentInvitations()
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