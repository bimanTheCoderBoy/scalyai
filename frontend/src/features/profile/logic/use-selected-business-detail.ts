// features/profile/logic/use-selected-business-detail.ts
import { useEffect, useState } from "react"
import {
  getBusinessById,
  getBusinessMembers,
  getBusinessDocumentsForUser,
} from "@/api/business"
import type { BusinessDetails, BusinessMember } from "@/schemas/business"
import type { BusinessDocument } from "@/schemas/fileUpload"

export type BusinessDetailState =
  | { status: "idle" }
  | { status: "loading" }
  | {
      status: "ready"
      business: BusinessDetails
      members: BusinessMember[]
      documents: BusinessDocument[]
    }
  | { status: "error"; message: string }

export function useSelectedBusinessDetail(businessId: number | null): BusinessDetailState {
  const [state, setState] = useState<BusinessDetailState>({ status: "idle" })

  useEffect(() => {
    if (businessId == null) {
      setState({ status: "idle" })
      return
    }
    let cancelled = false
    setState({ status: "loading" })

    void (async () => {
      try {
        const [business, members, documents] = await Promise.all([
          getBusinessById(businessId),
          getBusinessMembers(businessId),
          getBusinessDocumentsForUser(businessId),
        ])
        if (!cancelled) setState({ status: "ready", business, members, documents })
      } catch (e) {
        if (!cancelled) {
          setState({
            status: "error",
            message: e instanceof Error ? e.message : "Failed to load details",
          })
        }
      }
    })()

    return () => {
      cancelled = true
    }
  }, [businessId])

  return state
}