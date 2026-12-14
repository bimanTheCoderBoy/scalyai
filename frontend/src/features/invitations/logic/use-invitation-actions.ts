import { useCallback, useState } from "react"
import { toast } from "sonner"

import {
  acceptInvitation,
  cancelInvitation,
  rejectInvitation,
  sendInvitation,
} from "@/api/invitations"
import { mapInviteEmailError } from "@/features/invitations/logic/invitations-utils"
import { useWorkspace } from "@/features/workspace/logic/workspace-context"
import type { BusinessInviteRequest } from "@/schemas/invitations"

type Options = {
  /** Called after a successful mutation (refresh invitation lists, notifications, etc.). */
  onSuccess?: () => void | Promise<void>
}

/**
 * Wraps invitation POST endpoints with loading state, toasts, and workspace refresh on accept.
 *
 * @param options.onSuccess - Optional callback run after each successful action.
 */
export function useInvitationActions(options: Options = {}) {
  const { refresh: refreshWorkspace, setActiveBusinessId } = useWorkspace()
  const [busy, setBusy] = useState(false)

  const after = useCallback(async () => {
    await options.onSuccess?.()
  }, [options])

  /**
   * Sends an invite (`POST /send`).
   *
   * @param payload - `BusinessInviteRequest` matching backend DTO.
   * @param businessName - Used only for success toast context.
   */
  const send = useCallback(
    async (payload: BusinessInviteRequest, businessName: string) => {
      setBusy(true)
      try {
        await sendInvitation(payload)
        toast.success(`Invite sent to ${payload.to_user_email}`, {
          description: businessName,
        })
        await after()
      } catch (e) {
        const raw = e instanceof Error ? e.message : "Failed to send invite"
        toast.error(mapInviteEmailError(raw))
        throw e
      } finally {
        setBusy(false)
      }
    },
    [after]
  )

  /**
   * Cancels a pending invite (`POST /cancel/{id}`) as the sender.
   *
   * @param invitationId - Invitation primary key.
   * @param inviteeName - Display name for toast copy.
   */
  const cancel = useCallback(
    async (invitationId: number, inviteeName: string) => {
      setBusy(true)
      try {
        await cancelInvitation(invitationId)
        toast.success("Invitation cancelled", {
          description: inviteeName,
        })
        await after()
      } catch (e) {
        toast.error(e instanceof Error ? e.message : "Failed to cancel")
        throw e
      } finally {
        setBusy(false)
      }
    },
    [after]
  )

  /**
   * Accepts an invite, adds membership on the server, then refreshes workspace.
   *
   * @param invitationId - Invitation primary key.
   * @param businessName - For toast copy.
   * @param businessId - Switched to as active workspace after accept.
   */
  const accept = useCallback(
    async (invitationId: number, businessName: string, businessId: number) => {
      setBusy(true)
      try {
        await acceptInvitation(invitationId)
        await refreshWorkspace()
        await setActiveBusinessId(businessId)
        toast.success(`You joined ${businessName}`)
        await after()
      } catch (e) {
        toast.error(e instanceof Error ? e.message : "Failed to accept")
        throw e
      } finally {
        setBusy(false)
      }
    },
    [after, refreshWorkspace, setActiveBusinessId]
  )

  /**
   * Rejects a pending invite (`POST /reject/{id}`) as the recipient.
   *
   * @param invitationId - Invitation primary key.
   */
  const reject = useCallback(
    async (invitationId: number) => {
      setBusy(true)
      try {
        await rejectInvitation(invitationId)
        toast.success("Invitation rejected")
        await after()
      } catch (e) {
        toast.error(e instanceof Error ? e.message : "Failed to reject")
        throw e
      } finally {
        setBusy(false)
      }
    },
    [after]
  )

  return { busy, send, cancel, accept, reject }
}