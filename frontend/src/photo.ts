import type { Hass } from "./ha";

/** What the pictures of children are shown in at most, on any screen. */
const SIZE = 512;

/** Cut the middle out of a photo and store it in Home Assistant. */
export async function uploadFace(hass: Hass, file: File): Promise<string> {
  const photo = await createImageBitmap(file, { imageOrientation: "from-image" });
  const side = Math.min(photo.width, photo.height);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const draw = canvas.getContext("2d")!;
  // A picture with a transparent background would get a black one.
  draw.fillStyle = "#fff";
  draw.fillRect(0, 0, SIZE, SIZE);
  draw.drawImage(
    photo,
    (photo.width - side) / 2,
    (photo.height - side) / 2,
    side,
    side,
    0,
    0,
    SIZE,
    SIZE,
  );
  photo.close();
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, "image/jpeg", 0.85),
  );
  const body = new FormData();
  body.append("file", blob!, "child.jpg");
  const answer = await hass.fetchWithAuth("/api/image/upload", { method: "POST", body });
  if (!answer.ok) throw new Error(answer.statusText);
  const { id } = (await answer.json()) as { id: string };
  return `/api/image/serve/${id}/${SIZE}x${SIZE}`;
}
