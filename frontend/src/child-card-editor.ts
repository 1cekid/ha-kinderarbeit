import { LitElement, html, nothing } from "lit";
import { type Hass, childDevices } from "./ha";
import { translator } from "./i18n";

/** What can be chosen when the card of a child is put on a dashboard. */
export interface ChildCardConfig {
  type: string;
  device_id?: string;
  /** Pictures instead of texts, for children who can't read yet. */
  view?: "normal" | "simple";
  mute?: boolean;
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
      {
        name: "view",
        selector: {
          select: {
            mode: "list",
            options: (["normal", "simple"] as const).map((view) => ({
              value: view,
              label: t(`view_${view}`),
            })),
          },
        },
      },
      { name: "mute", selector: { boolean: {} } },
    ];
    const labels: Record<string, string> = {
      device_id: t("card_child"),
      view: t("card_view"),
      mute: t("card_mute"),
    };
    return html`<ha-form
      .hass=${this.hass}
      .data=${{ view: "normal", ...this._config }}
      .schema=${schema}
      .computeLabel=${(field: { name: string }) => labels[field.name]}
      .computeHelper=${(field: { name: string }) =>
        field.name === "device_id" ? t("card_child_help") : undefined}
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
