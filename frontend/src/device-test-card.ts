import { LitElement, css, html, nothing } from "lit";
import type { Hass } from "./ha";
import { deleteUpload, shrinkPhoto, uploadPhoto } from "./photo";
import { playSuccess, speak } from "./sound";

type Result = { ok: boolean; text: string };

/**
 * Throwaway card for phase 0: finds out what a device's app can do.
 * Remove it once the results are in.
 */
export class DeviceTestCard extends LitElement {
  static override properties = {
    hass: { attribute: false },
    _results: { state: true },
    _preview: { state: true },
  };

  hass?: Hass;
  private _results: Record<string, Result> = {};
  private _preview?: string;

  setConfig(): void {}

  getCardSize(): number {
    return 6;
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    if (this._preview) URL.revokeObjectURL(this._preview);
    this._preview = undefined;
  }

  protected override render() {
    if (!this.hass) return nothing;
    const engine = this._engine();
    return html`<ha-card>
      <h2>Kinderarbeit – Gerätetest</h2>
      <p>Bitte alle Knöpfe antippen und danach einen Screenshot machen.</p>

      <button @click=${this._sound}>1. Sound abspielen</button>
      ${this._result("sound")}

      <button @click=${this._speech} ?disabled=${!engine}>2. Vorlesen</button>
      ${engine
        ? this._result("speech")
        : html`<p class="bad">Keine Sprachausgabe (TTS) in HA eingerichtet.</p>`}

      <label class="button">
        3. Foto aufnehmen
        <input
          type="file"
          accept="image/*"
          capture="environment"
          @change=${this._photo}
        />
      </label>
      <label class="button">
        4. Foto aus Galerie
        <input type="file" accept="image/*" @change=${this._photo} />
      </label>
      ${this._result("photo")}
      ${this._preview
        ? html`<img src=${this._preview} alt="Vorschau des Fotos" />`
        : nothing}

      <p class="info">
        Sprachausgabe im Browser:
        ${"speechSynthesis" in window ? "vorhanden" : "fehlt"}<br />
        Bewegung reduzieren:
        ${matchMedia("(prefers-reduced-motion: reduce)").matches ? "ja" : "nein"}<br />
        Admin-Benutzer: ${this.hass.user?.is_admin ? "ja" : "nein"}<br />
        ${navigator.userAgent}
      </p>
    </ha-card>`;
  }

  private _engine(): string | undefined {
    return Object.keys(this.hass!.states).find((id) => id.startsWith("tts."));
  }

  private _result(key: string) {
    const result = this._results[key];
    if (!result) return nothing;
    return html`<p role="status" class=${result.ok ? "good" : "bad"}>
      ${result.ok ? "✅" : "❌"} ${result.text}
    </p>`;
  }

  private async _run(key: string, test: () => Promise<string>): Promise<void> {
    let result: Result;
    try {
      result = { ok: true, text: await test() };
    } catch (err) {
      result = { ok: false, text: err instanceof Error ? err.message : String(err) };
    }
    this._results = { ...this._results, [key]: result };
  }

  private _sound(): void {
    void this._run("sound", async () => {
      await playSuccess();
      return "Abgespielt. War etwas zu hören?";
    });
  }

  private _speech(): void {
    void this._run("speech", async () => {
      await speak(this.hass!, this._engine()!, "Hallo! Zeit zum Zähneputzen.");
      return "Abgespielt. War etwas zu hören?";
    });
  }

  private _photo(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    void this._run("photo", async () => {
      const photo = await shrinkPhoto(file);
      // Only a test: the upload is removed again right away.
      await deleteUpload(this.hass!, await uploadPhoto(this.hass!, photo));
      if (this._preview) URL.revokeObjectURL(this._preview);
      this._preview = URL.createObjectURL(photo);
      const kb = (size: number) => `${Math.round(size / 1024)} KB`;
      return `Hochgeladen (${kb(file.size)} → ${kb(photo.size)}) und wieder gelöscht.`;
    }).finally(() => {
      input.value = "";
    });
  }

  static override styles = css`
    ha-card {
      padding: 16px;
    }
    h2 {
      margin: 0 0 8px;
    }
    button,
    .button {
      display: block;
      box-sizing: border-box;
      width: 100%;
      margin: 12px 0 4px;
      padding: 14px;
      border: 0;
      border-radius: 16px;
      background: var(--primary-color);
      color: var(--text-primary-color);
      font: inherit;
      font-weight: 600;
      text-align: center;
      cursor: pointer;
    }
    button:disabled {
      opacity: 0.5;
      cursor: default;
    }
    button:focus-visible,
    .button:focus-within {
      outline: 3px solid var(--primary-text-color);
      outline-offset: 2px;
    }
    input {
      position: absolute;
      opacity: 0;
      width: 1px;
      height: 1px;
    }
    img {
      max-width: 100%;
      max-height: 240px;
      border-radius: 16px;
    }
    .bad {
      color: var(--error-color);
    }
    .info {
      color: var(--secondary-text-color);
      font-size: 0.85em;
      overflow-wrap: anywhere;
    }
  `;
}
