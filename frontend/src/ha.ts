/** The part of Home Assistant's `hass` object the cards use. */
export interface Hass {
  language: string;
  user?: { id: string; is_admin: boolean };
  config: { time_zone: string };
  themes?: { darkMode?: boolean };
  devices?: Record<string, Device | undefined>;
  /** All actions: by domain, then by name. */
  services?: Record<string, Record<string, { fields?: Record<string, ActionField> }>>;
  connection: Connection;
  /** Loads texts of an integration; returns what looks them up. */
  loadBackendTranslation?(
    category: string,
    integration: string,
  ): Promise<(key: string, values?: Record<string, string>) => string>;
  auth: { accessToken: string; expired: boolean; refreshAccessToken(): Promise<void> };
  fetchWithAuth(path: string, init?: RequestInit): Promise<Response>;
  callApi<T>(method: string, path: string, data?: unknown): Promise<T>;
  callService(
    domain: string,
    service: string,
    data: Record<string, unknown>,
    target?: undefined,
    notifyOnError?: boolean,
    returnResponse?: boolean,
  ): Promise<{ response?: unknown }>;
}

/** What an action can be called with. */
export interface ActionField {
  name?: string;
  description?: string;
  default?: unknown;
  required?: boolean;
  /** Says which input fits, by its type. */
  selector?: Record<string, unknown>;
}

interface Device {
  id: string;
  identifiers: [string, string][];
  primary_config_entry: string | null;
  name: string | null;
  name_by_user: string | null;
}

export interface Connection {
  subscribeMessage<T>(
    callback: (message: T) => void,
    message: { type: string; [key: string]: unknown },
    options?: { resubscribe?: boolean },
  ): Promise<() => Promise<void>>;
  sendMessagePromise<T>(message: { type: string; [key: string]: unknown }): Promise<T>;
  addEventListener(type: "ready", listener: () => void): void;
  removeEventListener(type: "ready", listener: () => void): void;
}

export interface CardInfo {
  type: string;
  name: string;
  description: string;
  preview?: boolean;
  documentationURL?: string;
}

declare global {
  interface Window {
    customCards?: CardInfo[];
    loadCardHelpers?(): Promise<{
      createCardElement(config: { type: string; content?: string }): HTMLElement;
    }>;
  }
}

/** Define a card once and list it in the dashboard's card picker. */
export function registerCard(
  info: CardInfo,
  element: CustomElementConstructor,
): void {
  if (customElements.get(info.type)) return;
  customElements.define(info.type, element);
  (window.customCards ??= []).push(info);
}

/** Return the devices that are children, not the one of the integration. */
export function childDevices(hass: Hass): Device[] {
  return Object.values(hass.devices ?? {}).filter(
    (device): device is Device =>
      !!device?.identifiers.some(
        ([domain, id]) =>
          domain === "kinderarbeit" && id !== device.primary_config_entry,
      ),
  );
}

/** Load the icon picker, which Home Assistant only does when it edits something. */
export async function loadInputs(): Promise<void> {
  if (customElements.get("ha-icon-picker") && customElements.get("ha-form")) return;
  const helpers = await window.loadCardHelpers?.();
  const card = await helpers?.createCardElement({ type: "button" });
  await (card?.constructor as { getConfigElement?(): unknown })?.getConfigElement?.();
}

/** Return the readable part of whatever a call was rejected with. */
export function errorText(err: unknown): string {
  if (err && typeof err === "object" && "message" in err) return String(err.message);
  return String(err);
}

/** Return why an action failed, in the language of the user. */
export async function failureText(hass: Hass, err: unknown): Promise<string> {
  const {
    translation_domain: domain,
    translation_key: key,
    translation_placeholders: values,
  } = (err ?? {}) as {
    translation_domain?: string;
    translation_key?: string;
    translation_placeholders?: Record<string, string>;
  };
  if (domain && key && hass.loadBackendTranslation) {
    const localize = await hass
      .loadBackendTranslation("exceptions", domain)
      .catch(() => undefined);
    const text = localize?.(`component.${domain}.exceptions.${key}.message`, values);
    if (text) return text;
  }
  return errorText(err);
}

/** Keep the page behind a dialog where it is; returns how to let it go. */
export function holdPage(): () => void {
  const { style } = document.documentElement;
  const before = style.overflow;
  style.overflow = "hidden";
  return () => {
    style.overflow = before;
  };
}

/** Show a message at the bottom of the screen, like Home Assistant does. */
export function showToast(element: HTMLElement, message: string): void {
  element.dispatchEvent(
    new CustomEvent("hass-notification", {
      detail: { message },
      bubbles: true,
      composed: true,
    }),
  );
}

/** Return the outline of an icon that is shown, to draw it somewhere else. */
export function iconPath(icon: Element): string | undefined {
  const svg = icon.shadowRoot?.querySelector("ha-svg-icon");
  return svg?.shadowRoot?.querySelector("path")?.getAttribute("d") ?? undefined;
}
