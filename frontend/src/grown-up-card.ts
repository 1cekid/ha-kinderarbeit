import {
  type CSSResultGroup,
  LitElement,
  type PropertyDeclarations,
  type PropertyValues,
  type TemplateResult,
  html,
  nothing,
} from "lit";
import { live } from "lit/directives/live.js";
import { styleMap } from "lit/directives/style-map.js";
import { KeepController } from "./keep";
import { loadMarkdown } from "./markdown";
import { colorOf, initial, kidColor } from "./format";
import { type Hass, failureText, holdPage, loadInputs, showToast } from "./ha";
import { type Translate, translator } from "./i18n";
import { styles } from "./parent-card-styles";
import { subscribeView } from "./subscription";
import { type ChildView, type Kind, type ParentView, TASK_COLORS } from "./view";

/** What stands out from ordinary tasks. */
const KIND_ICONS: Partial<Record<Kind, string>> = {
  mandatory: "mdi:exclamation-thick",
  pool: "mdi:pin",
  extra: "mdi:hand-heart",
};
/** Things move up when something is done; don't let a second tap hit the next. */
const PAUSE = 350;
/** What a new task shows until another icon is picked. */
export const FIRST_ICON = "mdi:broom";

/** What a form explains on request. */
type Topic =
  | "mandatory"
  | "from"
  | "until"
  | "photo"
  | "reference"
  | "show_reference"
  | "who_approves"
  | "check_script"
  | "info"
  | "after"
  | "board_times"
  | "photo_hint"
  | "notify_child"
  | "reward_approval"
  | "max_quantity"
  | "parents_missed"
  | "parents_pool"
  | "script";
type Face = Pick<ChildView["child"], "id" | "color" | "picture" | "name"> & {
  icon?: string | null;
};

/** What the cards for parents have in common; `S` is what their dialog is about. */
export abstract class GrownUpCard<
  V extends { currency: ParentView["currency"]; children: unknown[] },
  S extends { kind: string },
> extends LitElement {
  static override styles: CSSResultGroup = styles;

  static override properties: PropertyDeclarations = {
    hass: { attribute: false },
    _view: { state: true },
    _problem: { state: true },
    _sheet: { state: true },
    _failure: { state: true },
    _help: { state: true },
    _missing: { state: true },
  };

  static getStubConfig() {
    return {};
  }

  static getConfigForm() {
    return { schema: [] };
  }

  hass?: Hass;
  protected _view?: V;
  protected _problem?: string;
  protected _sheet?: S;
  /** Why the dialog couldn't do what it should. */
  protected _failure?: string;
  /** What is explained right now. */
  private _help?: Topic;
  /** Fields of a script that are still needed. */
  protected _missing: string[] = [];
  protected _t: Translate = translator("en");
  private _busy = false;
  private _unsubscribe?: () => void;
  private _releasePage?: () => void;
  /** The dialog that was opened last. */
  private _opened?: HTMLDialogElement;

  /** What sends the view. */
  protected abstract readonly _command: string;
  protected abstract _content(view: V): TemplateResult;
  /** The title and the content of the dialog. */
  protected abstract _form(sheet: S): [string, unknown];
  protected abstract _submitSheet(event: SubmitEvent): void;

  constructor(keep: readonly string[]) {
    super();
    // There is nothing to set up, so all cards of a kind are the same.
    new KeepController(this, () => "", ["_view", ...keep], ["_sheet"]);
  }

  setConfig(): void {
    // There is nothing to choose.
  }

  getCardSize(): number {
    return 10;
  }

  getGridOptions() {
    return { columns: 12, min_columns: 6, rows: "auto" };
  }

  // Data

  override connectedCallback(): void {
    super.connectedCallback();
    // Without them, only icons and the values of scripts are missing in the forms.
    void loadInputs().catch(() => undefined);
    void loadMarkdown().catch(() => undefined);
    if (this.hass) this._subscribe();
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this._releasePage?.();
    this._unsubscribe?.();
    this._unsubscribe = undefined;
  }

  private _subscribe(): void {
    this._unsubscribe?.();
    this._problem = undefined;
    this._unsubscribe = subscribeView<V | { children: null }>(
      this.hass!,
      { type: this._command },
      (view) => {
        this._view = view.children ? view : undefined;
        this._problem = view.children ? undefined : this._t("not_allowed");
      },
      (problem) => {
        this._problem = this._t(problem);
      },
    );
  }

  protected override shouldUpdate(changed: PropertyValues): boolean {
    if (!changed.has("hass")) return true;
    // `hass` is replaced with every state change in the house.
    const old = changed.get("hass") as Hass | undefined;
    return (
      changed.size > 1 ||
      old?.language !== this.hass?.language ||
      old?.themes?.darkMode !== this.hass?.themes?.darkMode
    );
  }

  protected override willUpdate(): void {
    if (!this.hass) return;
    this._t = translator(this.hass.language);
    this.style.colorScheme = this.hass.themes?.darkMode ? "dark" : "light";
  }

  protected override updated(changed: PropertyValues): void {
    if (this.hass && !this._unsubscribe && this.isConnected) this._subscribe();
    if (changed.has("_sheet") && this._sheet) {
      const dialog = this.renderRoot.querySelector("dialog")!;
      // Once closed it stays closed, although it is still there for a moment.
      if (dialog !== this._opened) {
        this._opened = dialog;
        dialog.showModal();
        this._releasePage = holdPage();
      }
      // Another form in the same dialog starts at its top.
      const before = changed.get("_sheet") as S | undefined;
      if (before && before.kind !== this._sheet.kind) dialog.scrollTop = 0;
    }
    if (changed.has("_failure") && this._failure)
      this.renderRoot.querySelector(".failure")?.scrollIntoView({ block: "nearest" });
  }

  // Actions

  /** Call an action; returns its response, or undefined if it failed. */
  protected async _call<T = unknown>(
    action: string,
    data: Record<string, unknown>,
    respond = false,
  ): Promise<{ response?: T } | undefined> {
    this._failure = undefined;
    try {
      const result = await this.hass!.callService(
        "kinderarbeit",
        action,
        data,
        undefined,
        false,
        respond,
      );
      return (result ?? {}) as { response?: T };
    } catch (err) {
      const failure = await failureText(this.hass!, err);
      // A message at the bottom of the screen would be behind the dialog.
      if (this._sheet) this._failure = failure;
      else showToast(this, failure);
      return undefined;
    }
  }

  protected async _once(action: () => Promise<unknown>): Promise<void> {
    if (this._busy) return;
    this._busy = true;
    try {
      await action();
      await new Promise((resolve) => setTimeout(resolve, PAUSE));
    } finally {
      this._busy = false;
    }
  }

  /** Run an action that ends the dialog when it worked. */
  protected _finish(action: string, data: Record<string, unknown>): void {
    void this._once(async () => {
      if (await this._call(action, data)) this._close();
    });
  }

  protected _close(): void {
    this.renderRoot.querySelector("dialog")?.close();
  }

  // Rendering

  protected override render() {
    if (!this.hass) return nothing;
    if (!this._view || this._problem)
      return html`<ha-card class="empty">${this._problem ?? this._t("loading")}</ha-card>`;
    return html`<ha-card>
      ${this._content(this._view)} ${this._sheet ? this._dialog(this._sheet) : nothing}
    </ha-card>`;
  }

  protected _amount(text: string | number) {
    return html`<span class="amount"
      >${text}<ha-icon .icon=${this._view!.currency.icon}></ha-icon
    ></span>`;
  }

  /** Says what sort of work it is, unless it's an ordinary task. */
  protected _tag(kind: Kind | null) {
    const icon = kind && KIND_ICONS[kind];
    if (!icon) return nothing;
    return html`<span class="tag ${kind}"
      ><ha-icon .icon=${icon}></ha-icon>${this._t(`kind_${kind as "extra"}`)}</span
    >`;
  }

  /** An icon in the color the children see it in. */
  protected _icon(icon: string, title: string) {
    return html`<span class="icon" style=${styleMap({ "--task": colorOf(icon || title, TASK_COLORS) })}
      ><ha-icon .icon=${icon}></ha-icon
    ></span>`;
  }

  protected _face(kid?: Face) {
    if (!kid)
      return html`<span class="face"><ha-icon icon="mdi:bulletin-board"></ha-icon></span>`;
    return html`<span class="face" style=${styleMap({ "--kid": kidColor(kid) })}
      >${kid.picture ? html`<img src=${kid.picture} alt="" />` : kid.icon ? html`<ha-icon .icon=${kid.icon}></ha-icon>` : initial(kid.name)}</span
    >`;
  }

  /** A number to type or step; points, unless there is another label. */
  protected _stepper(
    points: number,
    min: number,
    set: (points: number) => void,
    { max = 9999, label }: { max?: number; label?: string } = {},
  ) {
    const change = (value: number) => {
      const next = Math.max(min, Math.min(max, Math.round(value) || 0));
      set(next);
      return next;
    };
    // Keep the keyboard open, so the dialog doesn't move under the finger.
    return html`<div
      class="stepper"
      @mousedown=${(event: Event) => {
        if ((event.target as Element).closest("button")) event.preventDefault();
      }}
    >
      <button type="button" aria-label=${this._t("less")} @click=${() => change(points - 1)}>
        <ha-icon icon="mdi:minus"></ha-icon>
      </button>
      <label class="amount">
        <input
          type="number"
          inputmode="numeric"
          min=${min}
          max=${max}
          aria-label=${label ?? this._view!.currency.name}
          .value=${String(points)}
          @change=${(event: Event) => {
            const input = event.target as HTMLInputElement;
            // Also when the points stay the same, but not what was typed.
            input.value = String(change(Number(input.value)));
          }}
        />${label ? nothing : html`<ha-icon .icon=${this._view!.currency.icon}></ha-icon>`}
      </label>
      <button type="button" aria-label=${this._t("more")} @click=${() => change(points + 1)}>
        <ha-icon icon="mdi:plus"></ha-icon>
      </button>
    </div>`;
  }

  protected _choice(label: unknown, on: boolean, tap: () => void) {
    return html`<button type="button" class="chip" aria-pressed=${on} @click=${tap}>
      ${label}
    </button>`;
  }

  protected _iconPicker(value: string | null, set: (icon: string | null) => void) {
    return html`<ha-icon-picker
      .hass=${this.hass}
      .label=${this._t("icon")}
      .value=${value ?? ""}
      @value-changed=${(event: CustomEvent<{ value?: string }>) => {
        event.stopPropagation();
        set(event.detail.value || null);
      }}
    ></ha-icon-picker>`;
  }

  /** A button that shows and hides an explanation. */
  protected _helpFor(topic: Topic, label: string) {
    const open = this._help === topic;
    return html`<button
      type="button"
      class="help"
      aria-label=${this._t("help_for", { label })}
      aria-expanded=${open}
      @click=${() => {
        this._help = open ? undefined : topic;
      }}
    >
      <ha-icon icon="mdi:help-circle-outline"></ha-icon>
    </button>`;
  }

  /** The explanation, if it's about one of the topics. */
  protected _explain(...topics: Topic[]) {
    return this._help && topics.includes(this._help)
      ? html`<p class="explain" role="status">${this._t(`help_${this._help}`)}</p>`
      : nothing;
  }

  /** A time to choose, with an explanation. */
  protected _time(
    topic: "from" | "until",
    value: string | null,
    set: (value: string | null) => void,
    needed?: string,
  ) {
    const label = needed ?? this._t(`${topic}_time`);
    return html`<div class="field">
      <span class="head"
        ><label for=${topic}>${label}</label>${this._helpFor(topic, label)}</span
      >
      <input
        type="time"
        id=${topic}
        ?required=${!!needed}
        .value=${live(value?.slice(0, 5) ?? "")}
        @input=${(event: Event) =>
          set((event.target as HTMLInputElement).value || null)}
      />
    </div>`;
  }

  /** A box to tick, with an explanation. */
  protected _check(
    topic: Exclude<Topic, "from" | "until" | "script" | "after" | "board_times" | "photo_hint" | "who_approves" | "check_script">,
    on: boolean,
    set: (on: boolean) => void,
  ) {
    const label = this._t(topic);
    return html`<div class="head">
        <label class="check"
          ><input
            type="checkbox"
            .checked=${on}
            @change=${(event: Event) => set((event.target as HTMLInputElement).checked)}
          />${label}</label
        >${this._helpFor(topic, label)}
      </div>
      ${this._explain(topic)}`;
  }

  private _dialog(sheet: S) {
    const [title, content] = this._form(sheet);
    return html`<dialog
      aria-label=${title}
      @close=${() => {
        this._releasePage?.();
        this._sheet = undefined;
        this._failure = undefined;
        this._help = undefined;
        this._missing = [];
      }}
    >
      <form @submit=${this._submitSheet}>
        <div class="top">
          <h3>${title}</h3>
          <button type="button" aria-label=${this._t("close")} @click=${this._close}>
            <ha-icon icon="mdi:close"></ha-icon>
          </button>
        </div>
        ${content}
        ${this._failure
          ? html`<p class="failure" role="alert">${this._failure}</p>`
          : nothing}
      </form>
    </dialog>`;
  }

}
