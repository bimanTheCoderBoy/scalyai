import {
  useCallback,
  useContext,
  useState,
  useEffect,
  useMemo,
  createContext,
  type ReactNode,
} from "react"
import { useAuth } from "@clerk/react"

import type { BusinessDetails } from "@/schemas/business"
import {
  bootstrapWorkspace,
  switchActiveBusiness,
} from "@/features/workspace/logic/use-workspace-bootstrap"
import { clearStoredActiveBusinessId, writeStoredActiveBusinessId } from "@/features/workspace/logic/workspace-storage"
import type { WorkspaceContextValue } from "@/features/workspace/logic/workspace-types"

const WorkspaceContext = createContext<WorkspaceContextValue | null>(null)

function WorkspaceProvider({ children }: { children: ReactNode }) {
  const { isLoaded, isSignedIn } = useAuth()
  const [state, setState] = useState<
    Omit<
      WorkspaceContextValue,
      | "setActiveBusinessId"
      | "registerCreatedBusiness"
      | "applyBusinessDetails"
      | "refresh"
      | "unregisterDeletedBusiness"
    >
  >({
    status: "idle",
    error: null,
    user: null,
    memberships: [],
    activeBusinessId: null,
    activeBusiness: null,
  })

  const refresh = useCallback(async () => {
    setState((prev) => ({ ...prev, status: "loading", error: null }))
    const result = await bootstrapWorkspace()
    setState((prev) => {
      const next = { ...prev, ...result }
      if (
        result.status === "ready" &&
        result.activeBusinessId == null &&
        prev.activeBusinessId != null
      ) {
        next.activeBusinessId = prev.activeBusinessId
        if (result.activeBusiness == null) {
          next.activeBusiness = prev.activeBusiness
        }
      }
      if (
        result.status === "ready" &&
        result.memberships.length === 0 &&
        prev.memberships.length > 0
      ) {
        next.memberships = prev.memberships
      }
      return next
    })
  }, [])

  const applyBusinessDetails = useCallback((business: BusinessDetails) => {
    setState((prev) => ({
      ...prev,
      activeBusiness:
        prev.activeBusinessId === business.id ? business : prev.activeBusiness,
      memberships: prev.memberships.map((m) =>
        m.id === business.id
          ? {
              ...m,
              name: business.name,
              description: business.description,
              industry: business.industry,
            }
          : m
      ),
    }))
  }, [])

  const registerCreatedBusiness = useCallback((business: BusinessDetails) => {
    writeStoredActiveBusinessId(business.id)
    setState((prev) => {
      const hasMember = prev.memberships.some((m) => m.id === business.id)
      const memberships = hasMember
        ? prev.memberships.map((m) =>
            m.id === business.id
              ? {
                  ...m,
                  name: business.name,
                  description: business.description,
                  industry: business.industry,
                }
              : m
          )
        : [
            ...prev.memberships,
            {
              id: business.id,
              name: business.name,
              description: business.description,
              industry: business.industry,
              permissions: {},
              role: "owner" as const,
            },
          ]
      return {
        ...prev,
        status: "ready",
        error: null,
        memberships,
        activeBusinessId: business.id,
        activeBusiness: business,
      }
    })
  }, [])

  const unregisterDeletedBusiness = useCallback((businessId: number) => {
    setState((prev) => {
      const memberships = prev.memberships.filter((m) => m.id !== businessId)
      const wasActive = prev.activeBusinessId === businessId
      let activeBusinessId = prev.activeBusinessId
      let activeBusiness = prev.activeBusiness
      if (wasActive) {
        activeBusinessId = memberships[0]?.id ?? null
        activeBusiness = null
        if (activeBusinessId != null) {
          writeStoredActiveBusinessId(activeBusinessId)
        } else {
          clearStoredActiveBusinessId()
        }
      }
      return {
        ...prev,
        memberships,
        activeBusinessId,
        activeBusiness: wasActive ? activeBusiness : prev.activeBusiness,
      }
    })
  }, [])

  const setActiveBusinessId = useCallback(async (businessId: number) => {
    setState((prev) => ({ ...prev, status: "loading", error: null }))
    try {
      const next = await switchActiveBusiness(businessId)
      setState((prev) => ({
        ...prev,
        status: "ready",
        error: null,
        ...next,
      }))
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to switch business"
      setState((prev) => ({
        ...prev,
        status: "error",
        error: message,
      }))
    }
  }, [])

  useEffect(() => {
    if (!isLoaded || !isSignedIn) {
      setState({
        status: "idle",
        error: null,
        user: null,
        memberships: [],
        activeBusinessId: null,
        activeBusiness: null,
      })
      return
    }
    void refresh()
  }, [isLoaded, isSignedIn, refresh])

  const value = useMemo<WorkspaceContextValue>(
    () => ({
      ...state,
      setActiveBusinessId,
      registerCreatedBusiness,
      applyBusinessDetails,
      refresh,
      unregisterDeletedBusiness,
    }),
    [
      state,
      setActiveBusinessId,
      registerCreatedBusiness,
      applyBusinessDetails,
      refresh,
      unregisterDeletedBusiness,
    ]
  )

  return (
    <WorkspaceContext.Provider value={value}>
      {children}
    </WorkspaceContext.Provider>
  )
}

function useWorkspace() {
  const ctx = useContext(WorkspaceContext)
  if (!ctx) {
    throw new Error("useWorkspace must be used within WorkspaceProvider")
  }
  return ctx
}

export { WorkspaceProvider, useWorkspace }
