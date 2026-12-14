import { apiClient } from "@/api/client"
import { apiRequest } from "@/api/request"
import type {
  BusinessInviteReceived,
  BusinessInviteRequest,
  BusinessInviteResponse,
  BusinessInviteSent,
} from "@/schemas/invitations"

const BASE = "/api/v1/invitations"

/** Creates a pending business invite for an existing user by email. */
export async function sendInvitation(
  payload: BusinessInviteRequest
): Promise<BusinessInviteResponse> {
  return apiRequest(
    () => apiClient.post<BusinessInviteResponse>(`${BASE}/send`, payload),
    "Failed to send invitation"
  )
}

/** Lists invitations sent by the authenticated user (all businesses). */
export async function getSentInvitations(): Promise<BusinessInviteSent[]> {
  return apiRequest(
    () => apiClient.get<BusinessInviteSent[]>(`${BASE}/send`),
    "Failed to load sent invitations"
  )
}

/** Lists invitations received by the authenticated user. */
export async function getReceivedInvitations(): Promise<BusinessInviteReceived[]> {
  return apiRequest(
    () => apiClient.get<BusinessInviteReceived[]>(`${BASE}/received`),
    "Failed to load received invitations"
  )
}

/** Accepts a pending invite and adds the user to the business on the server. */
export async function acceptInvitation(
  invitationId: number
): Promise<BusinessInviteResponse> {
  return apiRequest(
    () =>
      apiClient.post<BusinessInviteResponse>(`${BASE}/accept/${invitationId}`),
    "Failed to accept invitation"
  )
}

/** Rejects a pending invite as the recipient. */
export async function rejectInvitation(
  invitationId: number
): Promise<BusinessInviteResponse> {
  return apiRequest(
    () =>
      apiClient.post<BusinessInviteResponse>(`${BASE}/reject/${invitationId}`),
    "Failed to reject invitation"
  )
}

/** Cancels a pending invite as the sender. */
export async function cancelInvitation(
  invitationId: number
): Promise<BusinessInviteResponse> {
  return apiRequest(
    () =>
      apiClient.post<BusinessInviteResponse>(`${BASE}/cancel/${invitationId}`),
    "Failed to cancel invitation"
  )
}