import type { BusinessUserRole } from "@/schemas/business"

/** Matches server: owner/admin can patch business and manage members. */
export function canManageBusiness(role: BusinessUserRole): boolean {
  return role === "owner" || role === "admin"
}

/** Invited members (non-owner/admin) may leave via the exit endpoint. */
export function canExitBusiness(role: BusinessUserRole): boolean {
  return !canManageBusiness(role)
}