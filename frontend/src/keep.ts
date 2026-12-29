import type { LitElement, ReactiveController } from "lit";

/** How long a new card may take the place of one that is gone. */
const HEIR_TIME = 10 * 60_000;

type Card = LitElement & { renderRoot: ParentNode };

/** Cards that Home Assistant took off the page, by what they showed and where. */
const gone = new Map<string, { keeper: KeepController; at: number }>();

/**
 * Keeps what somebody was doing.
 *
 * Home Assistant takes the page apart when it was in the background for a while,
 * and builds all cards anew when the connection was lost.
 */
export class KeepController implements ReactiveController {
  private _page = "";
  private _scroll = 0;
  private _dialogScroll = 0;
  private _wasOpen = false;
  /** The card that took the place of this one. */
  private _heir?: Card;
  /** What it got, by property. */
  private _given = new Map<string, unknown>();

  /** Of all properties, `closing` are those of an open dialog. */
  constructor(
    private _host: Card,
    private _key: () => string,
    private _keep: readonly string[],
    private _closing: readonly string[],
  ) {
    _host.addController(this);
  }

  hostConnected(): void {
    const before = this._page;
    this._page = location.pathname;
    this._heir = undefined;
    window.addEventListener("scroll", this._scrolled, { passive: true });
    const key = this._place();
    const last = gone.get(key);
    gone.delete(key);
    if (before) {
      if (this._wasOpen || this._scroll) this._resume();
    } else if (last && Date.now() - last.at < HEIR_TIME) this._inherit(last.keeper);
  }

  hostDisconnected(): void {
    window.removeEventListener("scroll", this._scrolled);
    const dialog = this._dialog();
    this._wasOpen = !!dialog?.open;
    if (location.pathname === this._page) {
      gone.set(this._place(), { keeper: this, at: Date.now() });
      return;
    }
    // Who went to another page is done here.
    this._scroll = this._dialogScroll = 0;
    this._wasOpen = false;
    for (const name of this._closing) this._set(this._host, name, undefined);
  }

  hostUpdated(): void {
    const dialog = this._dialog();
    if (!dialog) this._dialogScroll = 0;
    else if (!dialog.onscroll)
      dialog.onscroll = () => {
        if (this._host.isConnected) this._dialogScroll = dialog.scrollTop;
      };
    // What was still going on, like a photo being taken, goes on in the new card.
    if (this._heir && !this._host.isConnected)
      for (const [name, given] of this._given) {
        const value = this._get(name);
        if (value === given) continue;
        this._given.set(name, value);
        this._set(this._heir, name, value);
      }
  }

  private _place(): string {
    return `${this._page} ${this._host.localName} ${this._key()}`;
  }

  private _dialog(): HTMLDialogElement | null {
    return this._host.renderRoot?.querySelector("dialog") ?? null;
  }

  private _fields(): (HTMLInputElement | HTMLTextAreaElement)[] {
    return [
      ...(this._dialog()?.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>(
        'textarea[name], input[name]:not([type="checkbox"], [type="radio"], [type="file"])',
      ) ?? []),
    ];
  }

  private _get(name: string): unknown {
    return (this._host as unknown as Record<string, unknown>)[name];
  }

  private _set(card: Card, name: string, value: unknown): void {
    (card as unknown as Record<string, unknown>)[name] = value;
  }

  private _scrolled = (): void => {
    this._scroll = window.scrollY;
  };

  private _inherit(old: KeepController): void {
    for (const name of [...this._keep, ...this._closing])
      this._set(this._host, name, old._get(name));
    old._heir = this._host;
    old._given = new Map(this._closing.map((name) => [name, old._get(name)]));
    this._scroll = old._scroll;
    const top = old._dialogScroll;
    // Some fields are only read when they are sent.
    const texts = new Map(old._fields().map(({ name, value }) => [name, value]));
    const parts = [...(old._dialog()?.querySelectorAll("details") ?? [])].map(
      ({ open }) => open,
    );
    void this._host.updateComplete.then(() => {
      const dialog = this._dialog();
      dialog?.querySelectorAll("details").forEach((part, index) => {
        part.open = !!parts[index];
      });
      for (const field of this._fields()) field.value = texts.get(field.name) ?? field.value;
      if (dialog) dialog.scrollTop = top;
      this._scrollBack();
    });
  }

  /** The same card is back on the page. */
  private _resume(): void {
    const dialog = this._dialog();
    if (this._wasOpen && dialog && !dialog.matches(":modal")) {
      const top = this._dialogScroll;
      // Closing it would also forget what is in it.
      dialog.removeAttribute("open");
      // So the card opens it again, as it did the first time.
      this._set(this._host, "_opened", undefined);
      for (const name of this._closing) this._host.requestUpdate(name, undefined);
      void this._host.updateComplete.then(() => {
        dialog.scrollTop = top;
      });
    }
    this._scrollBack();
  }

  /** Other cards may need a moment until the page is long enough. */
  private _scrollBack(): void {
    const target = this._scroll;
    if (!target) return;
    let tries = 60;
    const stop = new AbortController();
    for (const name of ["pointerdown", "wheel", "keydown"])
      window.addEventListener(name, () => stop.abort(), {
        passive: true,
        signal: stop.signal,
      });
    const step = (): void => {
      if (stop.signal.aborted || !this._host.isConnected) return;
      if (Math.abs(window.scrollY - target) > 1 && tries-- > 0) {
        window.scrollTo(0, target);
        requestAnimationFrame(step);
      } else stop.abort();
    };
    step();
  }
}
