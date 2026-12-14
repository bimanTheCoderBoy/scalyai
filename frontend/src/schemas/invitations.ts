import type { BusinessUserRole } from "@/schemas/business"

/** Mirrors `BusinessInviteStatus` in `server/.../invitation/domain/entity.py`. */
export type BusinessInviteStatus =
  | "pending"
  | "accepted"
  | "rejected"
  | "cancelled"

/** POST `/send` body — `BusinessInviteRequestSchema`. */
export type BusinessInviteRequest = {
  business_id: number
  to_user_email: string
  role: BusinessUserRole
}

/** POST `/send`, `/accept`, `/reject`, `/cancel` — `BusinessInviteResponseSchema`. */
export type BusinessInviteResponse = {
  id: number
  business_id: number
  from_user_id: number
  to_user_id: number
  role: BusinessUserRole
  status: BusinessInviteStatus
  created_at: string
  updated_at: string
}

/** GET `/received` item — `BusinessInviteReceivedResponseSchema`. */
export type BusinessInviteReceived = {
  id: number
  business_id: number
  from_user_id: number
  status: BusinessInviteStatus
  business_name: string
  from_user_name: string
  role: BusinessUserRole
  created_at: string
  updated_at: string
}

/** GET `/send` item — `BusinessInviteSentResponseSchema`. */
export type BusinessInviteSent = {
  id: number
  business_id: number
  to_user_id: number
  status: BusinessInviteStatus
  business_name: string
  to_user_name: string
  role: BusinessUserRole
  created_at: string
  updated_at: string
}

/** Roles offered when inviting someone (owners are not assignable via invite). */
export const INVITABLE_ROLES = ["admin", "member"] as const satisfies readonly BusinessUserRole[]