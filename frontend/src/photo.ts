import type { Hass } from "./ha";

/** Shrink a photo so its longer side is at most `maxSide`, as a JPEG. */
export async function shrinkPhoto(file: Blob, maxSide = 1600): Promise<Blob> {
  const bitmap = await createImageBitmap(file, {
    imageOrientation: "from-image",
  });
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return new Promise((resolve, reject) =>
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("toBlob failed"))),
      "image/jpeg",
      0.8,
    ),
  );
}

/** Upload to Home Assistant's temporary file store; returns the file id. */
export async function uploadPhoto(hass: Hass, photo: Blob): Promise<string> {
  const body = new FormData();
  body.append("file", photo, "photo.jpg");
  const response = await hass.fetchWithAuth("/api/file_upload", {
    method: "POST",
    body,
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return ((await response.json()) as { file_id: string }).file_id;
}

/** Remove a temporary upload again. */
export async function deleteUpload(hass: Hass, fileId: string): Promise<void> {
  const response = await hass.fetchWithAuth("/api/file_upload", {
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ file_id: fileId }),
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
}
