/** The part of Home Assistant's `hass` object the cards use. */
export interface Hass {
  states: Record<string, { entity_id: string; state: string } | undefined>;
  language: string;
  user?: { name: string; is_admin: boolean };
  fetchWithAuth(path: string, init?: RequestInit): Promise<Response>;
  callApi<T>(method: string, path: string, data?: unknown): Promise<T>;
}

export interface CardInfo {
  type: string;
  name: string;
  description: string;
}

declare global {
  interface Window {
    customCards?: CardInfo[];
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
