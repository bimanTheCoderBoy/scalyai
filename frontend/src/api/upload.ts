import { apiClient } from "@/api/client"
import { apiRequest } from "@/api/request"
import {
  isDirectStorageUpload,
  matchSlotsToFiles,
  toUploadFileDescriptors,
  uploadFileToDirectStorage,
  validatePdfFile,
} from "@/features/upload/logic"
import type {
  BusinessDocument,
  CompleteUploadSessionResponse,
  CreateUploadSessionResponse,
  TransferUploadSlotResponse,
  UploadSlotCredentials,
} from "@/schemas/fileUpload"

const UPLOAD_BASE = "/api/v1/business/documents/upload"

export type UploadBusinessDocumentsResult = CompleteUploadSessionResponse

/**
 * Starts an upload batch: reserves slots and returns per-file upload instructions.
 *
 * @param businessId - Active business the documents belong to.
 * @param files - PDF files selected in the UI.
 */
export async function createUploadSession(
  businessId: number,
  files: File[]
): Promise<CreateUploadSessionResponse> {
  if (files.length === 0) {
    throw new Error("At least one file is required")
  }

  for (const file of files) {
    const check = validatePdfFile(file)
    if (!check.ok) throw new Error(check.message)
  }

  return apiRequest(
    () =>
      apiClient.post<CreateUploadSessionResponse>(
        `${UPLOAD_BASE}/sessions`,
        {
          business_id: businessId,
          files: toUploadFileDescriptors(files),
        }
      ),
    "Failed to start upload session"
  )
}

/**
 * Marks a slot uploaded after a direct-to-storage POST (e.g. Cloudinary).
 * Sends no file body; the server verifies the object exists in storage.
 *
 * @param slotId - Slot returned from init session.
 */
export async function confirmUploadSlot(
  slotId: string
): Promise<TransferUploadSlotResponse> {
  return apiRequest(
    () =>
      apiClient.post<TransferUploadSlotResponse>(
        `${UPLOAD_BASE}/slots/${slotId}`,
        undefined
      ),
    "Failed to confirm upload"
  )
}

/**
 * Uploads one file for a session slot. Mode is inferred from the slot payload:
 * empty `upload_fields` → multipart to our API (local); otherwise direct
 * upload to `upload_url` then confirm on our API.
 *
 * @param slot - Credentials for this file from `createUploadSession`.
 * @param file - Matching local PDF.
 */
export async function transferUploadSlot(
  slot: UploadSlotCredentials,
  file: File
): Promise<TransferUploadSlotResponse> {
  const check = validatePdfFile(file)
  if (!check.ok) throw new Error(check.message)

  if (isDirectStorageUpload(slot)) {
    await uploadFileToDirectStorage(slot, file)
    return confirmUploadSlot(slot.slot_id)
  }

  const formData = new FormData()
  formData.append("file", file)

  return apiRequest(
    () =>
      apiClient.post<TransferUploadSlotResponse>(
        `${UPLOAD_BASE}/slots/${slot.slot_id}`,
        formData,
        { headers: { "Content-Type": "multipart/form-data" } }
      ),
    "Failed to upload file"
  )
}

/**
 * Finalizes the batch and returns persisted business documents.
 *
 * @param uploadId - Session id from `createUploadSession`.
 */
export async function completeUploadSession(
  uploadId: string
): Promise<CompleteUploadSessionResponse> {
  return apiRequest(
    () =>
      apiClient.post<CompleteUploadSessionResponse>(
        `${UPLOAD_BASE}/sessions/${uploadId}/complete`
      ),
    "Failed to finalize upload"
  )
}

/**
 * Full client upload protocol: init → transfer each slot → complete.
 * Works for local and Cloudinary storage without client-side storage config.
 */
export async function uploadBusinessDocuments(
  businessId: number,
  files: File[]
): Promise<UploadBusinessDocumentsResult> {
  const session = await createUploadSession(businessId, files)
  const pairs = matchSlotsToFiles(session.slots, files)

  for (const { slot, file } of pairs) {
    await transferUploadSlot(slot, file)
  }

  return completeUploadSession(session.upload_id)
}

/** Convenience for single-file flows (get-started). */
export async function uploadBusinessDocument(
  businessId: number,
  file: File
): Promise<BusinessDocument> {
  const result = await uploadBusinessDocuments(businessId, [file])
  const doc = result.documents[0]
  if (!doc?.file_url) {
    throw new Error("Upload completed but no document was returned")
  }
  return doc
}