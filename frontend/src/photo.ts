import { LitElement, type PropertyValues, css, html, nothing } from "lit";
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
  return `/api/image/serve/${await store(hass, blob!, "child.jpg")}/${SIZE}x${SIZE}`;
}

/** Add a picture to those of Home Assistant; returns its id. */
async function store(hass: Hass, picture: Blob, name: string): Promise<string> {
  const body = new FormData();
  body.append("file", picture, name);
  const answer = await hass.fetchWithAuth("/api/image/upload", { method: "POST", body });
  if (!answer.ok) throw new Error(answer.statusText);
  return ((await answer.json()) as { id: string }).id;
}

/** Store what a task looks like when it is done; returns the media source. */
export async function uploadReference(hass: Hass, file: File): Promise<string> {
  const id = await store(hass, await shrink(file), "reference.jpg");
  return `media-source://image_upload/${id}`;
}

/** Long enough to read what is on a sheet of homework. */
const PROOF_SIZE = 1600;

/** Shrink a photo, so it is sent quickly and doesn't fill the disk. */
export async function shrink(file: Blob): Promise<Blob> {
  const photo = await createImageBitmap(file, { imageOrientation: "from-image" });
  const scale = Math.min(1, PROOF_SIZE / Math.max(photo.width, photo.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(photo.width * scale);
  canvas.height = Math.round(photo.height * scale);
  canvas.getContext("2d")!.drawImage(photo, 0, 0, canvas.width, canvas.height);
  photo.close();
  return new Promise((resolve, reject) =>
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("The photo is empty"))),
      "image/jpeg",
      0.8,
    ),
  );
}

/** Upload a photo for an action; returns the id it is handed over with. */
export async function uploadProof(hass: Hass, photo: Blob): Promise<string> {
  const body = new FormData();
  body.append("file", photo, "photo.jpg");
  const answer = await hass.fetchWithAuth("/api/file_upload", { method: "POST", body });
  if (!answer.ok) throw new Error(answer.statusText);
  return ((await answer.json()) as { file_id: string }).file_id;
}

/**
 * Shows a photo that only the family may see, or an image of a media source.
 * What is inside is shown instead if there is none.
 */
export class ProofPhoto extends LitElement {
  static override styles = css`
    :host {
      display: block;
    }
    img {
      display: block;
      width: 100%;
      height: 100%;
      object-fit: inherit;
      border-radius: inherit;
    }
    ha-icon {
      display: grid;
      place-items: center;
      height: 100%;
      min-height: 60px;
      opacity: 0.6;
    }
  `;

  static override properties = {
    path: {},
    alt: {},
    hass: { attribute: false },
    _signed: { state: true },
    _failed: { state: true },
  };

  hass?: Hass;
  path = "";
  alt = "";
  private _signed?: string;
  private _failed = false;

  protected override willUpdate(changed: PropertyValues): void {
    if (changed.has("path")) void this._sign(this.path);
  }

  /** An image can't log in, so its address has to be allowed for a while. */
  private async _sign(path: string): Promise<void> {
    this._signed = undefined;
    this._failed = false;
    try {
      const { connection } = this.hass!;
      const signed = path.startsWith("media-source://")
        ? (
            await connection.sendMessagePromise<{ url: string }>({
              type: "media_source/resolve_media",
              media_content_id: path,
            })
          ).url
        : (
            await connection.sendMessagePromise<{ path: string }>({
              type: "auth/sign_path",
              path,
              expires: 3600,
            })
          ).path;
      if (this.path === path) this._signed = signed;
    } catch {
      if (this.path === path) this._failed = true;
    }
  }

  protected override render() {
    if (this._failed) return html`<slot><ha-icon icon="mdi:image-off"></ha-icon></slot>`;
    return this._signed
      ? html`<img
          src=${this._signed}
          alt=${this.alt}
          @error=${() => {
            this._failed = true;
          }}
        />`
      : nothing;
  }
}
