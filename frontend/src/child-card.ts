import { leftUntil } from "./countdown";
import { LitElement, type PropertyValues, html, nothing } from "lit";
import { classMap } from "lit/directives/class-map.js";
import { repeat } from "lit/directives/repeat.js";
import { styleMap } from "lit/directives/style-map.js";
import type { ChildCardConfig } from "./child-card-editor";
import { type Picture, shrink, statusBar, statusStyles, uploadProof } from "./photo";
import { doneOf, progressMarks, progressStyles } from "./progress";
import { styles } from "./child-card-styles";
import { confetti } from "./confetti";
import { loadFonts } from "./fonts";
import { amount, colorOf, dayText, initial, kidColor, number, signed, timeOfDay, timeText } from "./format";
import {
  type Hass,
  errorText,
  failureText,
  childDevices,
  holdPage,
  iconPath,
  showToast,
} from "./ha";
import { type Translate, translator } from "./i18n";
import { loadMarkdown, markdown, plain } from "./markdown";
import { KeepController } from "./keep";
import { GlideController, calm } from "./motion";
import {
  playDone,
  playSmall,
  playStamp,
  speak,
  stopSpeaking,
} from "./sound";
import { subscribeView } from "./subscription";
import {
  type ChildView,
  type Entry,
  type Offer,
  type PurchaseStatus,
  type Task,
  TASK_COLORS,
  byDueTime,
} from "./view";

/** A form to hand something in; without a task it is a request for points. */
interface Sheet {
  task?: Task;
  points: number;
  proof?: Picture;
  /** A photo was taken, but can't be shown yet. */
  preparing?: boolean;
}

/** The open shop: everything, one reward to decide on, or what was just bought. */
interface Shop {
  offer?: Offer;
  quantity?: number;
  bought?: PurchaseStatus;
}

/** What sort of task it is. */
type Sort = Pick<Task, "mandatory" | "info" | "from_pool">;

/** Texts that would take too much space on the card. */
interface About {
  id: string;
  title: string;
  sort?: Sort;
  parts: { head: string; text: string; loud?: boolean; formatted?: boolean }[];
}

/** Longer notes are only shown on request. */
const SHORT = 60;
const STAMP_TIME = 950;
const GIFT = "mdi:gift";

/** Several of something, written like the integration does. */
const times = (quantity: number, title: string) =>
  quantity > 1 ? `${quantity} × ${title}` : title;

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export class ChildCard extends LitElement {
  static override styles = [styles, progressStyles, statusStyles];

  static override properties = {
    hass: { attribute: false },
    _config: { state: true },
    _view: { state: true },
    _problem: { state: true },
    _tab: { state: true },
    _allDays: { state: true },
    _selected: { state: true },
    _stamped: { state: true },
    _busy: { state: true },
    _sheet: { state: true },
    _shop: { state: true },
    _about: { state: true },
    _failure: { state: true },
    _sent: { state: true },
    _speech: { state: true },
  };

  static getStubConfig(hass: Hass): Partial<ChildCardConfig> {
    const device_id = childDevices(hass)[0]?.id;
    return device_id ? { device_id } : {};
  }

  static getConfigElement(): HTMLElement {
    return document.createElement("kinderarbeit-child-card-editor");
  }

  hass?: Hass;
  private _config?: ChildCardConfig;
  private _view?: ChildView;
  private _problem?: string;
  private _tab: "tasks" | "lately" = "tasks";
  private _allDays = false;
  private _selected?: string;
  /** The task that shows its stamp right now. */
  private _stamped?: string;
  private _busy = false;
  private _sheet?: Sheet;
  private _shop?: Shop;
  private _about?: About;
  /** What went wrong in the open dialog. */
  private _failure?: string;
  /** How much of the photo has been sent. */
  private _sent?: number;
  /** What is read aloud; it takes a moment until the voice arrives. */
  private _speech?: { id: string; loading: boolean };

  private _t: Translate = translator("en");
  /** Views wait here until the stamp was admired. */
  private _nextView?: ChildView;
  /** Ends the current subscription, and with it everything that is still on its way. */
  private _unsubscribe?: () => void;
  private _releasePage?: () => void;
  /** Runs until the next thing can be handed in again. */
  private _coolTimer?: ReturnType<typeof setTimeout>;
  /** The dialog that was opened last. */
  private _opened?: HTMLDialogElement;

  constructor() {
    super();
    new GlideController(this);
    new KeepController(
      this,
      () => JSON.stringify(this._config),
      ["_view", "_tab", "_allDays", "_selected"],
      ["_sheet", "_shop", "_about"],
    );
  }

  setConfig(config: ChildCardConfig): void {
    const before = this._config;
    this._config = config;
    if (
      this._unsubscribe &&
      (before?.device_id !== config.device_id || before?.tts_engine !== config.tts_engine)
    )
      this._subscribe();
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
    void loadMarkdown().catch(() => undefined);
    loadFonts();
    if (this.hass && this._config) this._subscribe();
    document.addEventListener("visibilitychange", this._refresh);
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    document.removeEventListener("visibilitychange", this._refresh);
    this._releasePage?.();
    clearTimeout(this._coolTimer);
    this._unsubscribe?.();
    this._unsubscribe = undefined;
    stopSpeaking();
  }

  /** Behind the camera, the page may have missed to draw something. */
  private _refresh = (): void => {
    if (!document.hidden) requestAnimationFrame(() => this.requestUpdate());
  };

  private _subscribe(): void {
    this._unsubscribe?.();
    this._problem = undefined;
    const { device_id, tts_engine } = this._config!;
    this._unsubscribe = subscribeView<ChildView | { child: null }>(
      this.hass!,
      {
        type: "kinderarbeit/subscribe_child",
        ...(device_id && { device_id }),
        ...(tts_engine && { tts_engine }),
      },
      (view) => this._receive(view),
      (problem) => {
        this._problem = this._t(problem);
      },
    );
  }

  private _receive(view: ChildView | { child: null }): void {
    if (!view.child) {
      this._view = this._nextView = undefined;
      this._problem = this._t("child_gone");
      return;
    }
    this._problem = undefined;
    if (this._stamped) this._nextView = view;
    else this._show(view);
  }

  private _show(view: ChildView): void {
    const before = this._view;
    this._view = view;
    if (before?.child.id !== view.child.id || view.balance <= before.balance) return;
    // Getting points back is no success.
    if (view.log[0]?.entries[0]?.type === "refund") return;
    // Points are worth a party, even when they come much later.
    void this.updateComplete.then(() => {
      const label = this.renderRoot.querySelector(".pts");
      if (!label) return;
      if (!calm())
        label.animate([{ scale: 1.3 }, { scale: 1 }], { duration: 400, easing: "ease-out" });
      this._throwConfetti(label);
      playSmall(view.child.sound);
    });
  }

  private _throwConfetti(from: Element): void {
    const icon = this.renderRoot.querySelector(".pts ha-icon");
    confetti(this._view!.child.confetti, from, icon ? iconPath(icon) : undefined);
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
    if (this.hass && this._config && !this._unsubscribe && this.isConnected)
      this._subscribe();
    if (this._sheet || this._shop || this._about) {
      const dialog = this.renderRoot.querySelector("dialog");
      // Once closed it stays closed, although it is still there for a moment.
      if (dialog && dialog !== this._opened) {
        this._opened = dialog;
        dialog.showModal();
        this._releasePage = holdPage();
      }
    } else this._opened = undefined;
    this._wakeUp();
  }

  // Waiting between two tries

  /** When something can be handed in again; undefined if that is now. */
  private _coolUntil(since: string | null, deadline: string | null = null): string | undefined {
    const minutes = Number(this._config?.cooldown);
    if (!since || !(minutes > 0)) return;
    const start = Date.parse(since);
    let end = start + minutes * 60_000;
    // There has to be enough time left to do it.
    if (deadline) end = Math.min(end, (start + Date.parse(deadline)) / 2);
    return end > Date.now() ? new Date(end).toISOString() : undefined;
  }

  private _taskWaits(task: Task): string | undefined {
    if (task.rejected && !task.lock_reason && !task.info)
      return this._coolUntil(task.rejected_at, task.deadline);
  }

  private _extraWaits(): string | undefined {
    return this._coolUntil(this._view!.last_extra);
  }

  /** Render once more as soon as the first waiting time is over. */
  private _wakeUp(): void {
    clearTimeout(this._coolTimer);
    if (!this._view || !this.isConnected) return;
    const ends = [this._extraWaits(), ...this._view.tasks.map((task) => this._taskWaits(task))]
      .filter((end) => end !== undefined)
      .map((end) => Date.parse(end));
    if (ends.length)
      this._coolTimer = setTimeout(
        () => this.requestUpdate(),
        Math.min(...ends) - Date.now() + 20,
      );
  }

  /** The waiting time, to be read aloud. */
  private _waitText(until: string): string {
    const n = Math.ceil((Date.parse(until) - Date.now()) / 60_000);
    return n > 1 ? this._t("wait_minutes", { n }) : this._t("wait_minute");
  }

  private _waitTag(until: string) {
    return html`<kinderarbeit-countdown
      calm
      .until=${until}
      title=${this._waitText(until)}
    ></kinderarbeit-countdown>`;
  }

  // Actions

  /** Call an action; returns its response, or undefined if it failed. */
  private async _call<T = unknown>(
    service: string,
    data: Record<string, unknown>,
    respond = false,
  ): Promise<{ response?: T } | undefined> {
    this._failure = undefined;
    try {
      const result = await this.hass!.callService(
        "kinderarbeit",
        service,
        data,
        undefined,
        false,
        respond,
      );
      return (result ?? {}) as { response?: T };
    } catch (err) {
      const failure = await failureText(this.hass!, err);
      // A message at the bottom of the screen would be behind the dialog.
      if (this._sheet || this._shop) this._failure = failure;
      else showToast(this, failure);
      return undefined;
    }
  }

  /** Run one action at a time, so a double tap doesn't do things twice. */
  private async _once(action: () => Promise<unknown>): Promise<void> {
    if (this._busy) return;
    this._busy = true;
    try {
      await action();
    } finally {
      this._busy = false;
    }
  }

  private _finish(task: Task): void {
    if (task.points_mode === "proposal" || task.photo) {
      this._sheet = { task, points: Math.min(task.points || 3, task.max_points ?? 9999) };
      return;
    }
    void this._once(() => this._stamp(task));
  }

  private async _stamp(task: Task): Promise<void> {
    this._stamped = task.id;
    playStamp();
    const enough = wait(STAMP_TIME);
    const [ok] = await Promise.all([
      this._call("submit_task", {
        task_id: task.id,
        device_id: this._view!.child.device_id,
      }),
      wait(150),
    ]);
    if (ok) {
      const seal = this.renderRoot.querySelector(".go .seal");
      if (seal) this._throwConfetti(seal);
      playDone(this._view!.child.sound);
      await enough;
    }
    this._stamped = undefined;
    const next = this._nextView;
    this._nextView = undefined;
    if (next) this._show(next);
  }

  private _take(task: Task): void {
    void this._once(async () => {
      const data = { task_id: task.id, device_id: this._view!.child.device_id };
      if (!(await this._call("claim_task", data))) return;
      this._selected = task.id;
      playSmall(this._view!.child.sound);
    });
  }

  private _giveBack(task: Task): void {
    void this._once(() =>
      this._call("release_task", {
        task_id: task.id,
        device_id: this._view!.child.device_id,
      }),
    );
  }

  private _select(task: Task): void {
    this._selected = task.id;
    void this.updateComplete.then(() =>
      this.renderRoot
        .querySelector(".big")
        ?.scrollIntoView({ block: "nearest", behavior: calm() ? "auto" : "smooth" }),
    );
  }

  private _handIn(event: SubmitEvent): void {
    event.preventDefault();
    const { task, points, proof } = this._sheet!;
    const form = new FormData(event.target as HTMLFormElement);
    const text = String(form.get("text") ?? "").trim();
    const press = (event.target as Element).querySelector(".press");
    void this._once(async () => {
      const device_id = this._view!.child.device_id;
      this._failure = undefined;
      let photo: string | undefined;
      try {
        if (proof) {
          this._sent = 0;
          photo = await uploadProof(this.hass!, proof.blob, (done) => {
            this._sent = done;
          });
        }
      } catch (err) {
        console.warn("Kinderarbeit:", errorText(err));
        this._failure = this._t("photo_unsent");
        this._sent = undefined;
        return;
      }
      const ok = task
        ? await this._call("submit_task", {
            task_id: task.id,
            device_id,
            ...(text && { text }),
            ...(photo && { photo }),
            ...(task.points_mode === "proposal" && { points }),
          })
        : await this._call("request_points", {
            device_id,
            // Who can't write yet lets the photo speak.
            text: text || this._t("see_photo"),
            points,
            ...(photo && { photo }),
          });
      this._sent = undefined;
      if (!ok) return;
      if (task && press) this._throwConfetti(press);
      playDone(this._view!.child.sound);
      this._closeSheet();
    });
  }

  private async _photograph(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    // So the same photo can be chosen again.
    input.value = "";
    if (!file || !this._sheet || this._sheet.preparing) return;
    const { task } = this._sheet;
    // The dialog may have been closed, or opened for something else.
    const update = (change: Partial<Sheet>) => {
      if (this._sheet?.preparing && this._sheet.task === task)
        this._sheet = { ...this._sheet, preparing: false, ...change };
    };
    this._failure = undefined;
    this._sheet = { ...this._sheet, preparing: true };
    try {
      update({ proof: await shrink(file) });
    } catch (err) {
      console.warn("Kinderarbeit:", errorText(err));
      if (this._sheet?.preparing) this._failure = this._t("photo_failed");
      update({});
    }
  }

  private _buy(offer: Offer, quantity: number): void {
    void this._once(async () => {
      const result = await this._call<{ status: PurchaseStatus }>(
        "buy_reward",
        { reward_id: offer.id, device_id: this._view!.child.device_id, quantity },
        true,
      );
      if (!result?.response || !this._shop) return;
      this._shop = { offer, quantity, bought: result.response.status };
      playDone(this._view!.child.sound);
      await this.updateComplete;
      const picture = this.renderRoot.querySelector("dialog .picture");
      if (picture) this._throwConfetti(picture);
    });
  }

  private _closeSheet(): void {
    this.renderRoot.querySelector("dialog")?.close();
  }

  /**
   * Keep the keyboard open when plus or minus is tapped. Otherwise the dialog
   * slides down, and the next tap misses the button.
   */
  private _keepFocus(event: Event): void {
    if ((event.target as Element).closest("button")) event.preventDefault();
  }

  private _setPoints(points: number): void {
    const { task } = this._sheet!;
    const max = task?.max_points ?? 9999;
    this._sheet = {
      ...this._sheet!,
      points: Math.max(1, Math.min(max, Math.round(points) || 1)),
    };
  }

  /** Read something aloud; a second tap stops it. */
  private async _read(id: string, text: string): Promise<void> {
    const again = this._speech?.id === id;
    if (again && this._speech!.loading) return;
    stopSpeaking();
    this._speech = undefined;
    if (again) return;
    const speech = this._view?.speech;
    if (!speech) return showToast(this, this._t("no_voice"));
    // Whatever was asked for last wins.
    let current: { id: string; loading: boolean } = { id, loading: true };
    this._speech = current;
    try {
      await speak(this.hass!, speech, text, () => {
        if (this._speech !== current) return false;
        this._speech = current = { id, loading: false };
        return true;
      });
    } catch (err) {
      if (this._speech !== current) return;
      console.warn("Kinderarbeit:", errorText(err));
      showToast(this, this._t("voice_failed"));
    } finally {
      if (this._speech === current) this._speech = undefined;
    }
  }

  // Texts

  private _spoken(task: Task): string {
    const waits = this._taskWaits(task);
    return [
      task.title,
      // On the notice board itself that is clear.
      ...this._sorts({ ...task, from_pool: task.from_pool && !this._view!.pool.includes(task) }),
      task.judged && !task.lock_reason && this._t("parents_judge"),
      task.lock_reason
        ? this._why(task)
        : undefined,
      task.rejected ? this._again(task) : plain(task.description ?? ""),
      waits && this._waitText(waits),
      !task.lock_reason && !task.judged && (this._hurry(task) ?? this._due(task)),
      !task.lock_reason && task.photo && this._t("with_photo"),
      !task.lock_reason &&
        task.points_mode === "fixed" &&
        task.points &&
        amount(task.points, this._view!.currency),
    ]
      .filter(Boolean)
      .join(". ");
  }

  private _sorts({ mandatory, info, from_pool }: Sort): string[] {
    return [
      mandatory && this._t("must"),
      info && this._t("info"),
      from_pool && this._t("board"),
    ].filter((text) => !!text) as string[];
  }

  private _again(task: Task): string {
    return [task.lock_reason !== "missed" && this._t("again"), task.rejection_reason].filter(Boolean).join(": ");
  }

  /** What to say when there is little time left. */
  private _hurry(task: Task): string | undefined {
    const until = task.deadline ?? task.pool_until;
    const left = until && !task.info ? leftUntil(until) : undefined;
    if (left === undefined) return;
    const n = Math.floor(left / 60_000);
    return n > 1 ? this._t("minutes_left", { n }) : this._t("minute_left");
  }

  private _due(task: Task): string | undefined {
    const due = task.deadline;
    if (due) return this._t("until", { time: this._time(due) });
  }

  private _why(task: Task): string {
    if (task.lock_reason === "missed") return this._t("missed");
    if (task.lock_reason === "dependencies")
      return this._t("first", { titles: task.waits_for.join(", ") });
    return this._t("from", { time: this._time(task.available_from!) });
  }

  private _time(value: string | Date): string {
    return timeText(this.hass!, value);
  }

  private _duration(seconds: number): string {
    return seconds >= 3600
      ? this._t("hours", { n: Math.round(seconds / 360) / 10 })
      : this._t("minutes", { n: Math.round(seconds / 60) });
  }

  // Rendering

  protected override render() {
    if (!this.hass) return nothing;
    const view = this._view;
    if (!view || this._problem)
      return html`<ha-card class="empty">${this._problem ?? this._t("loading")}</ha-card>`;
    const { child } = view;
    return html`<ha-card
      style=${styleMap({ "--kid": kidColor(child) })}
    >
      <header>
        <span class="badge">
          ${child.picture
            ? html`<img src=${child.picture} alt="" />`
            : child.icon
              ? html`<ha-icon .icon=${child.icon}></ha-icon>`
              : initial(child.name)}
        </span>
        <div class="who">
          <h2>${child.name}</h2>
          ${progressMarks(this._t, view.progress)}
        </div>
        ${this._points(view)}
      </header>
      <div class="tabs" role="tablist">
        ${this._tabButton("tasks", "mdi:format-list-checks")}
        ${this._tabButton("lately", "mdi:receipt-text")}
      </div>
      <div class="body" role="tabpanel" aria-label=${this._t(this._tab)}>
        ${this._tab === "lately"
          ? this._log(view.log)
          : this._tasks(view)}
      </div>
      ${this._shop
        ? this._shopDialog(view, this._shop)
        : this._sheet
          ? this._dialog(this._sheet)
          : this._about
            ? this._aboutDialog(this._about)
            : nothing}
    </ha-card>`;
  }

  /** The points, which are also the way into the shop. */
  private _points(view: ChildView) {
    const label = amount(view.balance, view.currency);
    const look = classMap({ pts: true, debt: view.balance < 0 });
    if (!view.rewards.length && !view.purchases.length)
      return html`<span class=${look} aria-label=${label}>${this._amount(view.balance)}</span>`;
    return html`<button
      class=${look}
      aria-label="${label}, ${this._t("shop")}"
      @click=${() => {
        this._shop = {};
      }}
    >
      ${this._amount(view.balance)}
      <span class="to-shop"><ha-icon icon="mdi:shopping"></ha-icon>${this._t("shop")}</span>
    </button>`;
  }

  private _amount(points: number | string) {
    return html`<span class="amount"
      >${typeof points === "number" ? number(points) : points}<ha-icon
        .icon=${this._view!.currency.icon}
      ></ha-icon
    ></span>`;
  }

  private _tabButton(tab: "tasks" | "lately", icon: string) {
    return html`<button
      role="tab"
      aria-selected=${this._tab === tab}
      @click=${() => {
        this._tab = tab;
      }}
    >
      <ha-icon .icon=${icon}></ha-icon>${this._t(tab)}
    </button>`;
  }

  private _icon(task: Task) {
    return html`<ha-icon .icon=${task.icon ?? "mdi:clipboard-check-outline"}></ha-icon>`;
  }

  private _seal() {
    return html`<span class="seal" aria-hidden="true"
      ><ha-icon icon="mdi:check-bold"></ha-icon>${this._t("done")}</span
    >`;
  }

  private _color(task: Task) {
    return styleMap({ "--task": colorOf(task.icon ?? task.title, TASK_COLORS) });
  }

  private _split(view: ChildView): { goals: Task[]; open: Task[]; locked: Task[] } {
    const tasks = [...view.tasks].sort(byDueTime);
    const now = tasks.filter((task) => !task.lock_reason);
    return {
      goals: now.filter((task) => task.info),
      open: now.filter((task) => !task.info),
      locked: tasks.filter((task) => task.lock_reason),
    };
  }

  private _allDone(view: ChildView) {
    return html`<div class="none">
      <ha-icon .icon=${Object.values(view.progress).some(doneOf) ? "mdi:party-popper" : "mdi:sofa"}></ha-icon>
      ${this._t("all_done")}${this._sayText("all_done")}
    </div>`;
  }

  private _tasks(view: ChildView) {
    const { goals, open, locked } = this._split(view);
    const big = this._config?.big_icons
      ? ([...open, ...locked].find((task) => task.id === this._selected) ?? open[0])
      : undefined;
    return html`
      ${goals.length ? this._goals(goals) : nothing}
      ${big ? this._bigTicket(big) : nothing}
      ${open.length ? this._list(open, big) : this._allDone(view)}
      ${view.pool.length
        ? html`<section class="board">
            <h3>${this._t("board")}</h3>
            <div>${repeat(view.pool, (task) => task.id, (task) => this._note(task))}</div>
          </section>`
        : nothing}
      ${locked.some((task) => task !== big)
        ? html`<h3>${this._t("locked")}</h3>
            ${this._list(locked, big)}`
        : nothing}
      ${this._addButton()}
    `;
  }

  /** What to keep in mind; it can't be ticked off, so it doesn't look like it. */
  private _goals(goals: Task[]) {
    return html`<section class="goals">
      <h3>
        <ha-icon icon="mdi:bullseye-arrow"></ha-icon>${this._t(goals.length > 1 ? "goals" : "info")}
      </h3>
      ${repeat(
        goals,
        ({ id }) => id,
        (task) => html`<div class="goal" data-id=${task.id} style=${this._color(task)}>
          <span class="icon">${this._icon(task)}</span>
          <span class="text"><b>${task.title}</b>${this._details(task)}</span>
          ${this._worth(task)} ${this._sayTask(task)}
        </div>`,
      )}
    </section>`;
  }

  /** Tasks as rows, or as pictures below the big one. */
  private _list(tasks: Task[], big?: Task) {
    if (!this._config?.big_icons)
      return repeat(tasks, (task) => task.id, (task) => this._ticket(task));
    const others = tasks.filter((task) => task !== big);
    return others.length
      ? html`<div class="grid">
          ${repeat(others, (task) => task.id, (task) => this._tile(task))}
        </div>`
      : nothing;
  }

  /** The button that reads something aloud, if the card has a voice. */
  private _sayButton(id: string, title: string, text: string) {
    if (!this._config?.tts_engine) return nothing;
    const current = this._speech?.id === id ? this._speech : undefined;
    const loading = !!current?.loading;
    return html`<button
      class=${classMap({ say: true, speaking: !!current && !loading })}
      aria-busy=${loading}
      aria-label=${this._t("read_aloud", { title })}
      @click=${() => this._read(id, text.replaceAll(" × ", ` ${this._t("times")} `))}
    >
      <ha-icon icon="mdi:volume-high"></ha-icon>
      ${loading ? html`<span class="ring"></span>` : nothing}
    </button>`;
  }

  private _sayTask(task: Task) {
    return this._sayButton(task.id, task.title, this._spoken(task));
  }

  private _worth(task: Task) {
    if (task.lock_reason) return nothing;
    if (task.points_mode === "proposal") return this._amount(task.points ? `${number(task.points)}?` : "?");
    return task.points ? this._amount(task.points) : nothing;
  }

  /** What there is to know about a task besides its title. */
  private _details(task: Task) {
    if (task.lock_reason)
      return html`<small
          ><ha-icon .icon=${this._lockIcon(task)}></ha-icon><span>${this._why(task)}</span></small
        >${this._sortLine(task)}${this._aboutTask(task)}`;
    const facts = [
      task.judged ? this._t("parents_judge") : this._due(task),
      task.points_mode === "proposal" && this._t("you_propose"),
      task.photo && this._t("with_photo"),
    ].filter(Boolean);
    const waits = this._taskWaits(task);
    return html`${task.rejected && !task.rejection_reason
      ? html`<small class="again">${this._t("again")}</small>`
      : nothing}
    ${this._aboutTask(task)}
    ${waits ? this._waitTag(waits) : nothing}
    ${task.judged ? nothing : this._countdown(task.deadline)}
    ${this._sortLine(
      // Goals have a heading that says it.
      { ...task, info: false },
      facts.join(" · "),
    )}`;
  }

  /** Says what sort of task it is, and what else is given. */
  private _sortLine({ mandatory, info, from_pool }: Sort, more = "") {
    const tag = (icon: string, text: string) =>
      html`<span class="tag"><ha-icon .icon=${icon}></ha-icon>${text}</span>`;
    return mandatory || info || from_pool || more
      ? html`<small class="sort"
          >${mandatory ? html`<em>${this._t("must")}</em>` : nothing}
          ${info ? tag("mdi:bullseye-arrow", this._t("info")) : nothing}
          ${from_pool ? tag("mdi:pin", this._t("board")) : nothing} ${more}</small
        >`
      : nothing;
  }

  /** Opens what there is to read about a task; what has to be improved stands out. */
  private _aboutTask(task: Task) {
    const { id, title, description, rejection_reason: reason } = task;
    const missed = task.lock_reason === "missed";
    const parts = [
      reason && { head: this._t(missed ? "why_not" : "why_again"), text: reason, loud: true },
      description && { head: this._t("what_to_do"), text: description, formatted: true },
    ].filter((part) => !!part);
    const label = this._t(!reason ? "more_info" : missed ? "about_why" : "again");
    return this._aboutButton(label, { id, title, sort: task, parts });
  }

  private _aboutButton(label: string, about: About) {
    if (!about.parts.length) return nothing;
    const loud = about.parts.some((part) => part.loud);
    return html`<button
      class=${classMap({ about: true, loud })}
      aria-label="${label}: ${about.title}"
      @click=${() => {
        this._about = about;
      }}
    >
      <ha-icon .icon=${loud ? "mdi:message-alert" : "mdi:information-outline"}></ha-icon
      >${label}<ha-icon icon="mdi:chevron-right"></ha-icon>
    </button>`;
  }

  private _aboutDialog({ id, title, sort, parts }: About) {
    const spoken = [title, ...(sort ? this._sorts(sort) : []), ...parts.map(({ head, text, formatted }) => `${head}: ${(formatted ? plain(text) : text).trim().replace(/\.$/, "")}`)].join(". ");
    return html`<dialog aria-label=${title} @close=${this._closed}>
      <div class="shop">
        ${this._dialogTop(title, this._sayButton(`about-${id}`, title, spoken))}
        ${sort ? this._sortLine(sort) : nothing}
        ${parts.map(
          ({ head, text, loud, formatted }) => html`<section class=${classMap({ part: true, loud: !!loud })}>
            <h4>
              ${loud ? html`<ha-icon icon="mdi:message-alert"></ha-icon>` : nothing}${head}
            </h4>
            ${formatted ? markdown(text) : html`<p>${text}</p>`}
          </section>`,
        )}
        <button class="press" @click=${this._closeSheet}>${this._t("got_it")}</button>
      </div>
    </dialog>`;
  }

  /** Shows itself when it is time to hurry. */
  private _countdown(until: string | null) {
    return until
      ? html`<kinderarbeit-countdown .until=${until}></kinderarbeit-countdown>`
      : nothing;
  }

  private _backButton(task: Task) {
    return task.from_pool && !task.lock_reason
      ? html`<button class="back" @click=${() => this._giveBack(task)}>
          <ha-icon icon="mdi:undo-variant"></ha-icon>${this._t("give_back")}
        </button>`
      : nothing;
  }

  /** Reads what the card itself says. */
  private _sayText(key: "all_done" | "nothing_yet" | "empty_shop") {
    return this._sayButton(key, this._t(key), this._t(key));
  }

  private _addButton() {
    const waits = this._extraWaits();
    const text = [this._t("add"), waits && this._waitText(waits)].filter(Boolean).join(". ");
    return html`<div class="add">
      <button
        ?disabled=${!!waits}
        @click=${() => {
          this._sheet = { points: 3 };
        }}
      >
        <ha-icon icon="mdi:plus-thick"></ha-icon>${this._t("add")}
        ${waits ? this._waitTag(waits) : nothing}
      </button>
      ${this._sayButton("add", this._t("add"), text)}
    </div>`;
  }

  /** A task as a tile: mostly a picture, with a short text below. */
  private _tile(task: Task) {
    const locked = !!task.lock_reason;
    const waits = this._taskWaits(task);
    return html`<button
      class=${classMap({ tile: true, off: locked, waits: !!waits })}
      data-id=${task.id}
      style=${locked ? nothing : this._color(task)}
      @click=${() => this._select(task)}
    >
      ${task.rejected && !locked
        ? html`<span class="flag" role="img" aria-label=${this._t("again")}
            ><ha-icon icon="mdi:message-alert"></ha-icon
          ></span>`
        : nothing}
      ${this._icon(task)}
      <span class="name">${task.title}</span>
      ${this._sortLine(task)} ${this._worth(task)}
      ${waits ? this._waitTag(waits) : nothing}
      ${locked ? nothing : this._countdown(task.deadline)}
      ${locked
        ? html`<span class="why"
            ><ha-icon .icon=${this._lockIcon(task)}></ha-icon>${this._why(task)}</span
          >`
        : nothing}
    </button>`;
  }

  private _ticket(task: Task) {
    const locked = !!task.lock_reason;
    const waits = !!this._taskWaits(task);
    const worth = this._worth(task);
    return html`<div data-id=${task.id}>
      <div
        class=${classMap({
          ticket: true,
          off: locked,
          waits,
          missed: task.lock_reason === "missed",
          go: this._stamped === task.id,
        })}
        style=${locked ? nothing : this._color(task)}
      >
        <span class="icon">${this._icon(task)}</span>
        <span class="text">
          <b>${task.title}</b>
          ${this._details(task)}
        </span>
        ${locked
          ? nothing
          : html`<span class="stub">
                ${worth === nothing
                  ? html`<ha-icon
                      .icon=${task.photo ? "mdi:camera" : "mdi:check-bold"}
                    ></ha-icon>`
                  : worth}
              </span>
              <button
                    class="all"
                    ?disabled=${waits}
                    aria-label="${this._t("done")}: ${task.title}"
                    @click=${() => this._finish(task)}
                  ></button>`}
        ${this._sayTask(task)} ${this._seal()}
      </div>
      ${this._backButton(task)}
    </div>`;
  }

  private _lockIcon(task: Task): string {
    if (task.lock_reason === "missed") return "mdi:close-thick";
    return task.lock_reason === "dependencies" ? "mdi:lock" : "mdi:clock-outline";
  }

  private _note(task: Task) {
    return html`<div class="note" data-id=${task.id}>
      ${this._sayTask(task)}
      ${this._icon(task)}
      <b>${task.title}</b>
      <small
        >${[
          task.claim_timeout &&
            this._t("time_left", { time: this._duration(task.claim_timeout) }),
          task.pool_until && this._t("until", { time: this._time(task.pool_until) }),
        ]
          .filter(Boolean)
          .join(" · ")}</small
      >
      ${this._countdown(task.pool_until)} ${this._aboutTask(task)}
      <button
        class="take"
        ?disabled=${!!task.lock_reason}
        @click=${() => this._take(task)}>
        ${task.lock_reason
          ? this._why(task)
          : html`${this._t("take")}${this._worth(task)}`}
      </button>
    </div>`;
  }

  private _bigTicket(task: Task) {
    const locked = !!task.lock_reason;
    return html`<div>
      <div
        class=${classMap({ big: true, off: locked, go: this._stamped === task.id })}
        style=${this._color(task)}
      >
        <div class="picture">
          ${task.reference
            ? html`<kinderarbeit-photo
                .hass=${this.hass}
                .path=${task.reference}
                .alt=${this._t("should_look")}
                >${this._icon(task)}</kinderarbeit-photo
              >`
            : this._icon(task)}
          ${this._sayTask(task)}
        </div>
        <h3>${task.title}</h3>
        ${locked
          ? html`<div class="text">${this._sortLine(task)}${this._aboutTask(task)}</div>`
          : html`<div class="text">${this._details(task)}</div>`}
        ${this._worth(task)}
        <hr />
        ${locked
          ? html`<p class="locked">
              <ha-icon .icon=${this._lockIcon(task)}></ha-icon>${this._why(task)}
            </p>`
              : html`<button
              class="press"
              ?disabled=${!!this._taskWaits(task)}
              @click=${() => this._finish(task)}
            >
              <ha-icon .icon=${task.photo ? "mdi:camera" : "mdi:stamper"}></ha-icon
              >${this._t("done")}
            </button>`}
        ${this._seal()}
      </div>
      ${this._backButton(task)}
    </div>`;
  }

  private _log(log: ChildView["log"]) {
    if (!log.length)
      return html`<div class="none">
        <ha-icon icon="mdi:weather-sunset-up"></ha-icon>${this._t("nothing_yet")}
        ${this._sayText("nothing_yet")}
      </div>`;
    const days = this._allDays ? log : log.slice(0, 2);
    return html`${repeat(
      days,
      ({ entries }) => dayText(this.hass!, this._t, entries[0]!.at),
      ({ entries, total }) => html`<div class="receipt">
        <h3>${dayText(this.hass!, this._t, entries[0]!.at)}</h3>
        ${repeat(entries, (entry) => entry.id, (entry) => this._line(entry))}
        <div class="sum"><span>${this._t("total")}</span>${this._amount(signed(total))}</div>
      </div>`,
    )}
    ${days.length < log.length
      ? html`<button
          class="back"
          @click=${() => {
            this._allDays = true;
          }}
        >
          <ha-icon icon="mdi:chevron-down"></ha-icon>${this._t("show_more")}
        </button>`
      : nothing}`;
  }

  private _line(entry: Entry) {
    const bonus = entry.points < 0 ? "deduction" : "bonus";
    const icon = {
      task: "mdi:check-bold",
      request: "mdi:hand-heart",
      manual: entry.points < 0 ? "mdi:minus-thick" : "mdi:gift",
      penalty: "mdi:close-thick",
      missed: "mdi:close-thick",
      reversal: "mdi:undo-variant",
      waiting: "mdi:timer-sand",
      rejected: entry.again ? "mdi:replay" : "mdi:thumb-down",
      purchase: "mdi:shopping",
      refund: "mdi:undo-variant",
    }[entry.type];
    const praise = entry.note ? this._t("feedback") : undefined;
    const status = {
      task: praise,
      request: praise,
      manual: entry.title ? this._t(bonus) : undefined,
      penalty: this._t("missed"),
      missed: this._t("missed"),
      reversal: entry.again
        ? `${this._t("taken_back")}, ${this._t("try_again")}`
        : this._t("taken_back"),
      waiting: this._t("waiting"),
      rejected: this._t(entry.again ? "try_again" : "rejected"),
      purchase: entry.status === "pending" || entry.status === "open"
        ? this._purchaseStatus(entry.status)
        : this._t("purchase"),
      refund: this._t("refunded"),
    }[entry.type];
    const quiet = entry.type === "waiting" || !entry.points;
    const title = entry.title ?? this._t(bonus);
    const note = [status, entry.note].filter(Boolean).join(": ");
    const long = entry.note && entry.note.length > SHORT ? entry.note : undefined;
    // The button says it already.
    const short = !long ? note : status === praise ? undefined : status;
    // While it waits, the text is what the child wrote.
    const answer = !!long && entry.type !== "waiting";
    const parts = [
      long && { head: status ?? this._t("feedback"), text: long, loud: answer },
      entry.description && { head: this._t("what_to_do"), text: entry.description, formatted: true },
    ].filter((part) => !!part);
    const worth =
      entry.points &&
      amount(entry.points, this._view!.currency, quiet ? number : signed);
    return html`<div
      class=${classMap({
        line: true,
        quiet: entry.type === "waiting",
        // What was bought is no punishment.
        minus: entry.points < 0 && entry.type !== "purchase",
      })}
    >
      <time>${timeOfDay(this.hass!, entry.at)}</time>
      <ha-icon .icon=${entry.icon ?? icon}></ha-icon>
      <span>
        ${title} ${short ? html`<small>${short}</small>` : nothing}
        <span class="foot">
          ${this._sortLine(entry)}
          ${this._aboutButton(this._t(answer ? "feedback" : "more_info"), { id: entry.id, title, sort: entry, parts })}
        </span>
      </span>
      <b
        >${entry.points
          ? quiet
            ? `(${entry.points})`
            : signed(entry.points)
          : html`<ha-icon
              .icon=${entry.type === "task" ? "mdi:check-bold" : icon}
            ></ha-icon>`}</b
      >
      ${this._sayButton(entry.id, title, [title, ...this._sorts(entry), note, worth].filter(Boolean).join(". "))}
    </div>`;
  }

  private _dialogTop(title: string, extra: unknown = nothing) {
    return html`<div class="top">
      <h3>${title}</h3>
      ${extra}
      <button type="button" aria-label=${this._t("close")} @click=${this._closeSheet}>
        <ha-icon icon="mdi:close-thick"></ha-icon>
      </button>
    </div>`;
  }

  private _purchaseStatus(status: PurchaseStatus): string {
    return this._t(status === "pending" ? "waiting" : "to_redeem");
  }

  private _closed(): void {
    this._releasePage?.();
    this._sheet = this._shop = this._about = this._failure = undefined;
  }

  private _problemLine() {
    return this._failure
      ? html`<p class="failure" role="alert">${this._failure}</p>`
      : nothing;
  }

  private _shopDialog(view: ChildView, { offer, quantity = 1, bought }: Shop) {
    return html`<dialog aria-label=${this._t("shop")} @close=${this._closed}>
      <div class="shop">
        ${bought
          ? this._bought(offer!, quantity, bought)
          : offer
            ? this._checkout(view, offer, quantity)
            : this._shelf(view)}
        ${this._problemLine()}
      </div>
    </dialog>`;
  }

  private _shelf(view: ChildView) {
    return html`${this._dialogTop(this._t("shop"), this._amount(view.balance))}
      ${view.rewards.length
        ? html`<div class="shelf">
            ${repeat(view.rewards, ({ id }) => id, (offer) => this._offer(view, offer))}
          </div>`
        : html`<p class="empty-shop">${this._t("empty_shop")}${this._sayText("empty_shop")}</p>`}
      ${view.purchases.length
        ? html`<h3>${this._t("your_purchases")}</h3>
            ${repeat(
              view.purchases,
              ({ id }) => id,
              ({ id, title, icon, status }) => html`<div class="bought">
                <ha-icon .icon=${icon ?? GIFT}></ha-icon>
                <span><b>${title}</b><small>${this._purchaseStatus(status)}</small></span>
                ${this._sayButton(id, title, `${title}. ${this._purchaseStatus(status)}`)}
              </div>`,
            )}`
        : nothing}`;
  }

  private _offer(view: ChildView, offer: Offer) {
    const { id, title, description, icon, price } = offer;
    const missing = price - view.balance;
    const spoken = [
      title,
      description,
      amount(price, view.currency),
      missing > 0 && this._t("missing_points", { n: amount(missing, view.currency) }),
    ];
    return html`<div
      class=${classMap({ offer: true, off: missing > 0 })}
      style=${styleMap({ "--task": colorOf(icon ?? title, TASK_COLORS) })}
    >
      <div class="picture">
        <ha-icon .icon=${icon ?? GIFT}></ha-icon>
        ${this._sayButton(id, title, spoken.filter(Boolean).join(". "))}
      </div>
      <b>${title}</b>
      ${description ? html`<small>${description}</small>` : nothing}
      ${missing > 0
        ? html`<span class="saved" role="img" aria-label=${this._t("missing_points", { n: amount(missing, view.currency) })}
            ><i style=${styleMap({ width: `${(100 * Math.max(0, view.balance)) / price}%` })}></i
            ><span>${this._t("missing_points", { n: missing })}</span></span
          >`
        : nothing}
      <button
        class="take"
        ?disabled=${missing > 0}
        aria-label="${this._t("buy_for", { title })}: ${amount(price, view.currency)}"
        @click=${() => {
          this._failure = undefined;
          this._shop = { offer };
        }}
      >
        ${missing > 0 ? html`<ha-icon icon="mdi:lock"></ha-icon>` : nothing}
        ${this._amount(price)}
      </button>
    </div>`;
  }

  /** Asks once more, since points are easily gone with a wrong tap. */
  private _checkout(view: ChildView, offer: Offer, quantity: number) {
    const { id, title, icon, approval, max_quantity: max } = offer;
    const price = offer.price * quantity;
    const rest = view.balance - price;
    // Points can also be taken away while the child is thinking.
    const left =
      rest < 0
        ? this._t("missing_points", { n: amount(-rest, view.currency) })
        : this._t("left_after", { n: amount(rest, view.currency) });
    const agree = approval && this._t("parents_agree");
    return html`${this._dialogTop(title)}
      <div
        class="picture"
        style=${styleMap({ "--task": colorOf(icon ?? title, TASK_COLORS) })}
      >
        <ha-icon .icon=${icon ?? GIFT}></ha-icon>
        ${this._sayButton(
          id,
          title,
          [times(quantity, title), amount(price, view.currency), left, agree].filter(Boolean).join(". "),
        )}
      </div>
      ${max > 1 ? this._quantity(offer, quantity, max, view.balance) : nothing}
      <p>${left}${agree ? html`<br />${agree}` : nothing}</p>
      <button
        class="press"
        ?disabled=${this._busy || rest < 0}
        @click=${() => this._buy(offer, quantity)}
      >
        ${this._t("buy")} ${this._amount(price)}
      </button>
      <button
        class="back"
        @click=${() => {
          this._failure = undefined;
          this._shop = {};
        }}
      >
        <ha-icon icon="mdi:arrow-left"></ha-icon>${this._t("back")}
      </button>`;
  }

  /** How many to buy, but no more than there are points for. */
  private _quantity(offer: Offer, quantity: number, max: number, balance: number) {
    const button = (n: number, label: "less" | "more", icon: string) => html`<button
      type="button"
      aria-label=${this._t(label)}
      ?disabled=${n < 1 || (n > quantity && (n > max || n * offer.price > balance))}
      @click=${() => {
        this._failure = undefined;
        this._shop = { offer, quantity: n };
      }}
    >
      <ha-icon .icon=${icon}></ha-icon>
    </button>`;
    return html`<div class="steps">
      ${button(quantity - 1, "less", "mdi:minus-thick")}
      <span class="amount" role="status" aria-label=${this._t("how_many", { n: quantity })}
        >${quantity} ×</span
      >
      ${button(quantity + 1, "more", "mdi:plus-thick")}
    </div>`;
  }

  private _bought(offer: Offer, quantity: number, status: PurchaseStatus) {
    const { id, icon } = offer;
    const title = times(quantity, offer.title);
    const text = this._t(`bought_${status as "done" | "open" | "pending"}`);
    return html`${this._dialogTop(title)}
      <div
        class="picture"
        style=${styleMap({ "--task": colorOf(icon ?? offer.title, TASK_COLORS) })}
      >
        <ha-icon .icon=${icon ?? GIFT}></ha-icon>
        ${this._sayButton(id, title, `${title}. ${text}`)}
      </div>
      <p>${text}</p>
      <button class="press" @click=${this._closeSheet}>${this._t("great")}</button>`;
  }

  /** The way to the camera, which then shows what it took. */
  private _camera({ proof, preparing }: Sheet) {
    return html`<label class=${classMap({ camera: true, taken: !!proof })}>
      <input
        type="file"
        accept="image/*"
        capture="environment"
        ?disabled=${this._busy || preparing}
        @change=${this._photograph}
      />
      ${proof ? html`<img src=${proof.url} alt="" decoding="sync" />` : nothing}
      ${preparing
        ? statusBar(this._t("photo_preparing"))
        : this._sent !== undefined
          ? statusBar(
              this._t("photo_sending", { n: Math.round(this._sent * 100) }),
              this._sent,
            )
          : html`<span
              ><ha-icon .icon=${proof ? "mdi:camera-retake" : "mdi:camera"}></ha-icon
              >${this._t(proof ? "retake_photo" : "take_photo")}</span
            >`}
    </label>`;
  }

  private _dialog(sheet: Sheet) {
    const { task, points, proof, preparing } = sheet;
    const title = task?.title ?? this._t("what_did_you_do");
    const proposal = !task || task.points_mode === "proposal";
    // Something may have been handed in on another device in the meantime.
    const waits = task ? this._taskWaits(task) : this._extraWaits();
    // A tap beside it doesn't close it: too easy to lose what was typed.
    return html`<dialog
      aria-label=${title}
      @close=${this._closed}
    >
      <form @submit=${this._handIn}>
        ${this._dialogTop(title)}
        ${task?.reference
          ? html`<figure>
              <figcaption>${this._t("should_look")}</figcaption>
              <kinderarbeit-photo
                .hass=${this.hass}
                .path=${task.reference}
                .alt=${this._t("should_look")}
              ></kinderarbeit-photo>
            </figure>`
          : nothing}
        ${task?.photo && task.photo_hint
          ? html`<div class="hint">
              <p>${task.photo_hint}</p>
              ${this._sayButton(`hint-${task.id}`, title, task.photo_hint)}
            </div>`
          : nothing}
        ${!task || task.photo || task.kind === "extra" ? this._camera(sheet) : nothing}
        ${proposal
          ? html`<textarea
              name="text"
              rows="2"
              maxlength="500"
              ?required=${!task && !proof}
              aria-label=${this._t("details")}
              placeholder=${this._t(task ? "example_task" : "example_request")}
            ></textarea>`
          : nothing}
        ${proposal
          ? html`<div class="steps" @mousedown=${this._keepFocus}>
              <button
                type="button"
                aria-label=${this._t("less")}
                @click=${() => this._setPoints(points - 1)}
              >
                <ha-icon icon="mdi:minus-thick"></ha-icon>
              </button>
              <label class="amount">
                <input
                  type="number"
                  inputmode="numeric"
                  min="1"
                  max=${task?.max_points ?? nothing}
                  aria-label=${this._view!.currency.name}
                  .value=${String(points)}
                  @change=${(event: Event) =>
                    this._setPoints(Number((event.target as HTMLInputElement).value))}
                /><ha-icon .icon=${this._view!.currency.icon}></ha-icon>
              </label>
              <button
                type="button"
                aria-label=${this._t("more")}
                @click=${() => this._setPoints(points + 1)}
              >
                <ha-icon icon="mdi:plus-thick"></ha-icon>
              </button>
            </div>`
          : nothing}
        <button class="press" ?disabled=${this._busy || preparing || !!waits || (task?.photo && !proof)}>
          ${this._t("hand_in")} ${waits ? this._waitTag(waits) : nothing}
        </button>
        ${this._problemLine()}
      </form>
    </dialog>`;
  }
}
