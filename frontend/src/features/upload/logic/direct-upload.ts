import type { UploadSlotCredentials } from "@/schemas/fileUpload"

/**
 * True when the client must POST the file to `upload_url` with signed fields
 * (Cloudinary), not to our API multipart slot endpoint.
 */
export function isDirectStorageUpload(slot: UploadSlotCredentials): boolean {
  return Object.keys(slot.upload_fields ?? {}).length > 0
}

/**
 * Uploads one file to the URL and fields returned by init session (e.g. Cloudinary).
 * Uses `fetch` so Clerk headers are not sent to a third-party host.
 */
export async function uploadFileToDirectStorage(
  slot: UploadSlotCredentials,
  file: File
): Promise<void> {
  if (file.size !== slot.expected_size_bytes) {
    throw new Error(
      "File size changed since upload session started; re-select the file and try again."
    )
  }

  const formData = new FormData()
  for (const [key, value] of Object.entries(slot.upload_fields ?? {})) {
    formData.append(key, value)
  }
  // Cloudinary expects the binary field name `file` for raw/image/video uploads.
  formData.append("file", file, slot.original_filename)

  const response = await fetch(slot.upload_url, {
    method: slot.http_method || "POST",
    body: formData,
  })

  if (!response.ok) {
    const detail = await response.text().catch(() => "")
    throw new Error(
      `Direct storage upload failed (${response.status})${detail ? `: ${detail.slice(0, 200)}` : ""}`
    )
  }
}