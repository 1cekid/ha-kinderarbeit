import { LitElement, html, nothing } from "lit";
import { type Hass, childDevices } from "./ha";
import { translator } from "./i18n";

/** What can be chosen when the card of a child is put on a dashboard. */
export interface ChildCardConfig {
  type: string;
  device_id?: string;
  /** One big task and the others as pictures, instead of a list. */
  big_icons?: boolean;
  /** The voice that reads aloud; without one there are no buttons for it. */
  tts_engine?: string;
}

/** Offers the children by name, instead of devices. */
export class ChildCardEditor extends LitElement {
  static override properties = {
    hass: { attribute: false },
    _config: { state: true },
  };

  hass?: Hass;
  private _config?: ChildCardConfig;

  setConfig(config: ChildCardConfig): void {
    this._config = config;
  }

  protected override render() {
    if (!this.hass || !this._config) return nothing;
    const t = translator(this.hass.language);
    const schema = [
      {
        name: "device_id",
        selector: {
          select: {
            mode: "dropdown",
            options: childDevices(this.hass).map((device) => ({
              value: device.id,
              label: device.name_by_user ?? device.name ?? "?",
            })),
          },
        },
      },
      { name: "big_icons", selector: { boolean: {} } },
      { name: "tts_engine", selector: { entity: { domain: "tts" } } },
    ];
    const labels: Record<string, string> = {
      device_id: t("card_child"),
      big_icons: t("card_big_icons"),
      tts_engine: t("card_tts"),
    };
    const helpers: Record<string, string> = {
      device_id: t("card_child_help"),
      tts_engine: t("card_tts_help"),
    };
    return html`<ha-form
      .hass=${this.hass}
      .data=${this._config}
      .schema=${schema}
      .computeLabel=${(field: { name: string }) => labels[field.name]}
      .computeHelper=${(field: { name: string }) =>
        helpers[field.name]}
      @value-changed=${(event: CustomEvent<{ value: ChildCardConfig }>) => {
        event.stopPropagation();
        this.dispatchEvent(
          new CustomEvent("config-changed", {
            detail: { config: event.detail.value },
            bubbles: true,
            composed: true,
          }),
        );
      }}
    ></ha-form>`;
  }
}
