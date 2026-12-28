import { LitElement, css, html, nothing } from "lit";

/** From here on the time runs down for everyone to see. */
const LAST = 10 * 60_000;

/** The time left until then, if there is little enough of it to hurry. */
export function leftUntil(until: string): number | undefined {
  const left = Date.parse(until) - Date.now();
  return left <= LAST ? Math.max(0, left) : undefined;
}

/** Counts down the last minutes, and can't be seen before. */
export class Countdown extends LitElement {
  static override styles = css`
    :host {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      width: fit-content;
      padding: 2px 9px 2px 6px;
      border-radius: 99px;
      background: #c4261c;
      color: #fff;
      font-size: 15px;
      font-weight: 700;
      font-variant-numeric: tabular-nums;
    }
    :host([hidden]) {
      display: none;
    }
    ha-icon {
      --mdc-icon-size: 18px;
      display: flex;
    }
    @media (prefers-reduced-motion: no-preference) {
      :host([last]) {
        animation: hurry 1s ease-in-out infinite;
      }
    }
    @keyframes hurry {
      50% {
        scale: 1.08;
      }
    }
  `;

  static override properties = { until: {} };

  until = "";
  private _timer?: ReturnType<typeof setTimeout>;

  override connectedCallback(): void {
    super.connectedCallback();
    this.setAttribute("role", "timer");
    this.requestUpdate();
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    clearTimeout(this._timer);
  }

  protected override render() {
    clearTimeout(this._timer);
    const left = leftUntil(this.until);
    this.hidden = left === undefined;
    this.toggleAttribute("last", left !== undefined && left <= 60_000);
    if (left !== 0 && this.isConnected) {
      const wait = left === undefined ? Date.parse(this.until) - Date.now() - LAST : left % 1000;
      // A longer wait than a day would end at once in some browsers.
      this._timer = setTimeout(() => this.requestUpdate(), Math.min(wait + 5, 864e5));
    }
    if (left === undefined) return nothing;
    const seconds = Math.ceil(left / 1000);
    return html`<ha-icon icon="mdi:timer-outline"></ha-icon
      >${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
  }
}
