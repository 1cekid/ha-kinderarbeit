import { LitElement, type PropertyValues, css, html, nothing } from "lit";
import type { Hass } from "./ha";

/** What the pictures of children are shown in at most, on any screen. */
const SIZE = 512;

/** A photo to send, and as an address to show it. */
export interface Picture {
  blob: Blob;
  url: string;
}

/**
 * Not with `toBlob`, which waits for the browser to be idle. While the camera
 * is in front of the page, that can take until something is tapped again.
 */
function jpeg(canvas: HTMLCanvasElement, quality: number): Picture {
  const url = canvas.toDataURL("image/jpeg", quality);
  const [type, data] = url.split(",");
  if (!type?.includes("jpeg") || !data) throw new Error("The photo is empty");
  const bytes = Uint8Array.from(atob(data), (char) => char.charCodeAt(0));
  return { blob: new Blob([bytes], { type: "image/jpeg" }), url };
}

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
  const { blob } = jpeg(canvas, 0.85);
  return `/api/image/serve/${await store(hass, blob, "child.jpg")}/${SIZE}x${SIZE}`;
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
  const id = await store(hass, (await shrink(file)).blob, "reference.jpg");
  return `media-source://image_upload/${id}`;
}

/** Long enough to read what is on a sheet of homework. */
const PROOF_SIZE = 1600;

/** Shrink a photo, so it is sent quickly and doesn't fill the disk. */
export async function shrink(file: Blob): Promise<Picture> {
  const photo = await createImageBitmap(file, { imageOrientation: "from-image" });
  const scale = Math.min(1, PROOF_SIZE / Math.max(photo.width, photo.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(photo.width * scale);
  canvas.height = Math.round(photo.height * scale);
  canvas.getContext("2d")!.drawImage(photo, 0, 0, canvas.width, canvas.height);
  photo.close();
  return jpeg(canvas, 0.8);
}

/** Upload a photo for an action; returns the id it is handed over with. */
export async function uploadProof(
  hass: Hass,
  photo: Blob,
  progress: (done: number) => void,
): Promise<string> {
  const { auth } = hass;
  if (auth.expired) await auth.refreshAccessToken();
  const body = new FormData();
  body.append("file", photo, "photo.jpg");
  return new Promise((resolve, reject) => {
    // Unlike `fetch`, it tells how far it is.
    const request = new XMLHttpRequest();
    request.open("POST", "/api/file_upload");
    request.setRequestHeader("Authorization", `Bearer ${auth.accessToken}`);
    request.responseType = "json";
    request.upload.onprogress = ({ loaded, total }) => progress(total ? loaded / total : 0);
    request.onload = () => {
      const id = (request.response as { file_id?: string } | null)?.file_id;
      if (request.status === 200 && id) resolve(id);
      else reject(new Error(request.statusText || String(request.status)));
    };
    request.onerror = () => reject(new Error("The connection was lost"));
    request.send(body);
  });
}

/** Shows that something is on its way, and how far, if that is known. */
export function statusBar(label: string, done?: number) {
  const percent = done === undefined ? undefined : Math.round(done * 100);
  return html`<div class="status">
    <span>${label}</span>
    <div
      class="bar ${percent === undefined ? "endless" : ""}"
      role="progressbar"
      aria-label=${label}
      aria-valuenow=${percent ?? nothing}
    >
      <i style="width: ${percent ?? 35}%"></i>
    </div>
  </div>`;
}

export const statusStyles = css`
  .status {
    display: grid;
    flex: 1;
    gap: 6px;
    font-size: 15px;
    font-weight: 600;
    text-align: center;
  }
  .bar {
    overflow: hidden;
    height: 10px;
    border-radius: 5px;
    background: #8884;
  }
  .bar i {
    display: block;
    height: 100%;
    border-radius: inherit;
    background: var(--bar);
    transition: width 0.2s;
  }
  .endless i {
    animation: pass 1.1s ease-in-out infinite alternate;
  }
  @keyframes pass {
    to {
      translate: 186%;
    }
  }
`;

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
