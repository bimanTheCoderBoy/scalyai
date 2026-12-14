import { useReceivedInvitations } from "@/features/invitations/logic/use-received-invitations"
import { countPendingReceived } from "@/features/invitations/logic/invitations-utils"

/**
 * Returns how many pending invitations the signed-in user has received.
 * Used for the profile Invitations nav badge and optional bell emphasis.
 *
 * @param enabled - Pass false outside authenticated profile shell to avoid extra requests.
 */
export function usePendingReceivedCount(enabled = true) {
  const { items, status } = useReceivedInvitations(enabled)
  return {
    count: countPendingReceived(items),
    status,
  }
}