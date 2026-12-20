import { apiClient } from "@/api/client"
import { apiRequest } from "@/api/request"
import { getApiErrorMessage } from "@/api/errors"
import { FASTAPI_URL } from "@/constants"
import type {
  BusinessDetails,
  BusinessMember,
  BusinessMemberPatchPayload,
  BusinessPatchPayload,
  CreateBusinessPayload,
} from "@/schemas/business"

import axios from "axios"
import type { BusinessDocument } from "@/schemas/fileUpload"

const BUSINESS_BASE = "/api/v1/business"

export async function createBusiness(
  payload: CreateBusinessPayload
): Promise<BusinessDetails> {
  return apiRequest(
    () => apiClient.post<BusinessDetails>(`${BUSINESS_BASE}/`, payload),
    "Failed to create business"
  )
}

export async function getBusinessById(businessId: number): Promise<BusinessDetails> {
  return apiRequest(
    () => apiClient.get<BusinessDetails>(`${BUSINESS_BASE}/${businessId}`),
    "Failed to load business"
  )
}

export async function patchBusiness(
  businessId: number,
  payload: BusinessPatchPayload
): Promise<BusinessDetails> {
  return apiRequest(
    () =>
      apiClient.patch<BusinessDetails>(`${BUSINESS_BASE}/${businessId}`, payload),
    "Failed to update business"
  )
}

export async function deleteBusiness(businessId: number): Promise<BusinessDetails> {
  return apiRequest(
    () => apiClient.delete<BusinessDetails>(`${BUSINESS_BASE}/${businessId}`),
    "Failed to delete business"
  )
}

export async function getBusinessMembers(
  businessId: number
): Promise<BusinessMember[]> {
  return apiRequest(
    () =>
      apiClient.get<BusinessMember[]>(`${BUSINESS_BASE}/${businessId}/members`),
    "Failed to load team members"
  )
}

export async function patchBusinessMember(
  businessId: number,
  memberId: number,
  payload: BusinessMemberPatchPayload
): Promise<BusinessMember> {
  return apiRequest(
    () =>
      apiClient.patch<BusinessMember>(
        `${BUSINESS_BASE}/${businessId}/members/${memberId}`,
        payload
      ),
    "Failed to update team member"
  )
}

export async function deleteBusinessMember(
  businessId: number,
  memberId: number
): Promise<BusinessMember> {
  return apiRequest(
    () =>
      apiClient.delete<BusinessMember>(
        `${BUSINESS_BASE}/${businessId}/members/${memberId}`
      ),
    "Failed to remove team member"
  )
}

/** Current user leaves a business they were invited to (soft exit). */
export async function exitBusiness(businessId: number): Promise<BusinessMember> {
  return apiRequest(
    () =>
      apiClient.post<BusinessMember>(
        `${BUSINESS_BASE}/${businessId}/members/exit`
      ),
    "Failed to leave business"
  )
}


export async function getBusinessDocumentsForUser(
  businessId: number
): Promise<BusinessDocument[]> {
  try {
    const response = await apiClient.get<BusinessDocument[]>(
      `${BUSINESS_BASE}/documents/business/${businessId}`
    )
    const data = response.data
    return Array.isArray(data) ? data : []
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 404) {
      return []
    }
    throw new Error(getApiErrorMessage(error, "Failed to load document"))
  }
}

/**
 * URL to open the PDF in the browser.
 * Prefer server `file_url` (local or Cloudinary); fall back to /files/ for legacy rows.
 */
export function getBusinessDocumentViewUrl(doc: BusinessDocument): string {
  if (doc.file_url?.trim()) {
    return doc.file_url
  }

  const base = FASTAPI_URL.replace(/\/$/, "")
  const objectKey = doc.storage_public_id?.trim()
  if (!objectKey) {
    throw new Error("Document has no view URL")
  }

  const objectPath = objectKey
    .split("/")
    .map((segment) => encodeURIComponent(segment))
    .join("/")
  return `${base}/files/${objectPath}`
}

export async function deleteBusinessDocument(
  documentId: number
): Promise<BusinessDocument> {
  return apiRequest(
    () => apiClient.delete<BusinessDocument>(`${BUSINESS_BASE}/documents/${documentId}`),
    "Failed to delete document"
  )
}