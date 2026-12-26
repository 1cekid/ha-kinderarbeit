import { LitElement, type PropertyValues, html, nothing } from "lit";
import { classMap } from "lit/directives/class-map.js";
import { repeat } from "lit/directives/repeat.js";
import { styleMap } from "lit/directives/style-map.js";
import { styles } from "./child-card-styles";
import { confetti } from "./confetti";
import { loadFonts } from "./fonts";
import {
  type Hass,
  errorText,
  firstChildDevice,
  iconPath,
  showToast,
} from "./ha";
import { type Translate, translator } from "./i18n";
import { GlideController, calm } from "./motion";
import {
  playDone,
  playSmall,
  playStamp,
  speak,
  stopSpeaking,
} from "./sound";
import { type ChildView, type Entry, type Task, byDueTime, dueAt } from "./view";

interface CardConfig {
  type: string;
  device_id?: string;
  mute?: boolean;
}

/** A form to hand something in; without a task it is a request for points. */
interface Sheet {
  task?: Task;
  points: number;
}

const KID_COLORS = ["#10645f", "#24479f", "#8a3b1f", "#6a2f7d", "#7a2741", "#3d5a1e"];
const TASK_COLORS = ["#c8324a", "#2f6fd6", "#7a4fc0", "#2f8f5b", "#c9540a", "#0f7f8c"];
const STAMP_TIME = 950;
const RETRY_TIME = 5000;

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** The same text always gets the same color. */
function colorOf(text: string, colors: string[]): string {
  let hash = 0;
  for (const char of text) hash = (hash * 31 + char.codePointAt(0)!) >>> 0;
  return colors[hash % colors.length]!;
}

export class ChildCard extends LitElement {
  static override styles = styles;

  static override properties = {
    hass: { attribute: false },
    _config: { state: true },
    _view: { state: true },
    _problem: { state: true },
    _tab: { state: true },
    _selected: { state: true },
    _stamped: { state: true },
    _busy: { state: true },
    _sheet: { state: true },
    _speech: { state: true },
  };

  static getStubConfig(hass: Hass): Partial<CardConfig> {
    const device_id = firstChildDevice(hass);
    return device_id ? { device_id } : {};
  }

  static getConfigForm() {
    const t = translator(navigator.language);
    return {
      schema: [
        {
          name: "device_id",
          selector: { device: { filter: [{ integration: "kinderarbeit" }] } },
        },
        { name: "mute", selector: { boolean: {} } },
      ],
      computeLabel: (field: { name: string }) =>
        t(field.name === "mute" ? "card_mute" : "card_child"),
      computeHelper: (field: { name: string }) =>
        field.name === "device_id" ? t("card_child_help") : undefined,
    };
  }

  hass?: Hass;
  private _config?: CardConfig;
  private _view?: ChildView;
  private _problem?: string;
  private _tab: "tasks" | "today" = "tasks";
  private _selected?: string;
  /** The task that shows its stamp right now. */
  private _stamped?: string;
  private _busy = false;
  private _sheet?: Sheet;
  /** What is read aloud; it takes a moment until the voice arrives. */
  private _speech?: { id?: string; loading: boolean };

  private _t: Translate = translator("en");
  /** Views wait here until the stamp was admired. */
  private _nextView?: ChildView;
  /** Ends the current subscription, and with it everything that is still on its way. */
  private _unsubscribe?: () => void;

  constructor() {
    super();
    new GlideController(this);
  }

  setConfig(config: CardConfig): void {
    const child = this._config?.device_id;
    this._config = config;
    if (this._unsubscribe && child !== config.device_id) this._subscribe();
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
    loadFonts();
    if (this.hass && this._config) this._subscribe();
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this._unsubscribe?.();
    this._unsubscribe = undefined;
    stopSpeaking();
  }

  private _subscribe(): void {
    this._unsubscribe?.();
    const { connection } = this.hass!;
    let active = true;
    let timer: number | undefined;
    let stop: (() => Promise<void>) | undefined;

    const start = async (): Promise<void> => {
      clearTimeout(timer);
      try {
        const end = await connection.subscribeMessage<ChildView | { child: null }>(
          (view) => active && this._receive(view),
          {
            type: "kinderarbeit/subscribe_child",
            ...(this._config!.device_id && { device_id: this._config!.device_id }),
          },
          // Home Assistant may be back before the integration is, so retry ourselves.
          { resubscribe: false },
        );
        if (active) stop = end;
        else void end().catch(() => undefined);
      } catch (err) {
        if (!active) return;
        const { code, translation_key: key } = err as {
          code?: string;
          translation_key?: string;
        };
        if (code === "unauthorized") this._problem = this._t("not_allowed");
        else if (key === "child_required") this._problem = this._t("choose_child");
        else if (key === "child_not_found") this._problem = this._t("child_gone");
        else timer = window.setTimeout(start, RETRY_TIME);
      }
    };
    const restart = () => void start();
    connection.addEventListener("ready", restart);
    this._problem = undefined;
    this._unsubscribe = () => {
      active = false;
      clearTimeout(timer);
      connection.removeEventListener("ready", restart);
      void stop?.().catch(() => undefined);
    };
    void start();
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
    // Points are worth a party, even when they come much later.
    void this.updateComplete.then(() => {
      const label = this.renderRoot.querySelector(".pts");
      if (!label) return;
      if (!calm())
        label.animate([{ scale: 1.3 }, { scale: 1 }], { duration: 400, easing: "ease-out" });
      this._throwConfetti(label);
      if (!this._config?.mute) playSmall(view.child.sound);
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
    if (changed.has("_sheet") && this._sheet) {
      const dialog = this.renderRoot.querySelector("dialog");
      if (dialog && !dialog.open) dialog.showModal();
    }
  }

  // Actions

  private async _call(service: string, data: Record<string, unknown>): Promise<boolean> {
    try {
      await this.hass!.callService("kinderarbeit", service, data, undefined, false);
      return true;
    } catch (err) {
      const text = errorText(err);
      showToast(this, text);
      // Who can't read has to hear why it didn't work.
      if (this._view?.child.view === "simple") void this._say(text);
      return false;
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
    const simple = this._view!.child.view === "simple";
    if (task.points_mode === "proposal" || (task.repeatable && !simple)) {
      this._sheet = { task, points: Math.min(3, task.max_points ?? 3) };
      return;
    }
    void this._once(() => this._stamp(task));
  }

  private async _stamp(task: Task): Promise<void> {
    this._stamped = task.id;
    if (!this._config?.mute) playStamp();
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
      if (!this._config?.mute) playDone(this._view!.child.sound);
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
      if (!this._config?.mute) playSmall(this._view!.child.sound);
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
    void this._read(task);
    void this.updateComplete.then(() =>
      this.renderRoot
        .querySelector(".big")
        ?.scrollIntoView({ block: "nearest", behavior: calm() ? "auto" : "smooth" }),
    );
  }

  private _handIn(event: SubmitEvent): void {
    event.preventDefault();
    const { task, points } = this._sheet!;
    const form = new FormData(event.target as HTMLFormElement);
    const text = String(form.get("text") ?? "").trim();
    void this._once(async () => {
      const device_id = this._view!.child.device_id;
      const ok = task
        ? await this._call("submit_task", {
            task_id: task.id,
            device_id,
            ...(text && { text }),
            ...(task.points_mode === "proposal" && { points }),
          })
        : await this._call("request_points", { device_id, text, points });
      if (!ok) return;
      if (!this._config?.mute) playDone(this._view!.child.sound);
      this._closeSheet();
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

  /** Read a task aloud; a second tap stops it. */
  private async _read(task: Task): Promise<void> {
    const again = this._speech?.id === task.id;
    if (again && this._speech!.loading) return;
    stopSpeaking();
    if (again) this._speech = undefined;
    else await this._say(this._spoken(task), task.id);
  }

  private async _say(text: string, id?: string): Promise<void> {
    const speech = this._view?.speech;
    if (!speech) return showToast(this, this._t("no_voice"));
    stopSpeaking();
    // Whatever was asked for last wins.
    let current: { id?: string; loading: boolean } = { id, loading: true };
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

  private _isLoading(task: Task): boolean {
    return this._speech?.id === task.id && this._speech.loading;
  }

  // Texts

  private _spoken(task: Task): string {
    const why = task.lock_reason ? this._why(task) : task.description;
    return [task.title, why].filter(Boolean).join(". ");
  }

  private _why(task: Task): string {
    if (task.lock_reason === "missed") return this._t("missed");
    if (task.lock_reason === "dependencies")
      return this._t("first", { titles: task.waits_for.join(", ") });
    return this._t("from", { time: this._time(task.available_from!) });
  }

  /** The time of day, with the date unless it's today. */
  private _time(value: string | Date): string {
    const date = new Date(value);
    const { language, config } = this.hass!;
    const format = (options: Intl.DateTimeFormatOptions, of = date) =>
      of.toLocaleString(language, { ...options, timeZone: config.time_zone });
    const day: Intl.DateTimeFormatOptions = { day: "numeric", month: "numeric" };
    const time = format({ hour: "numeric", minute: "2-digit" });
    return format(day) === format(day, new Date()) ? time : `${format(day)} ${time}`;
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
    const simple = child.view === "simple";
    return html`<ha-card
      class=${classMap({ simple })}
      style=${styleMap({ "--kid": child.color || colorOf(child.id, KID_COLORS) })}
    >
      <header>
        <span class="badge">
          ${child.picture
            ? html`<img src=${child.picture} alt="" />`
            : [...child.name][0]?.toUpperCase()}
        </span>
        <div class="who">
          <h2>${child.name}</h2>
          ${this._progress(view.progress)}
        </div>
        <span
          class=${classMap({ pts: true, debt: view.balance < 0 })}
          aria-label="${view.balance} ${view.currency.name}"
          >${this._amount(view.balance)}</span
        >
      </header>
      <div class="tabs" role="tablist">
        ${this._tabButton("tasks", "mdi:format-list-checks")}
        ${this._tabButton("today", "mdi:receipt-text")}
      </div>
      <div class="body" role="tabpanel" aria-label=${this._t(this._tab)}>
        ${this._tab === "today"
          ? this._today(view.today)
          : simple
            ? this._simpleTasks(view)
            : this._tasks(view)}
      </div>
      ${this._sheet ? this._dialog(this._sheet) : nothing}
    </ha-card>`;
  }

  private _amount(points: number | string) {
    return html`<span class="amount"
      >${typeof points === "number" && points < 0 ? `−${-points}` : points}<ha-icon
        .icon=${this._view!.currency.icon}
      ></ha-icon
    ></span>`;
  }

  private _progress(states: ChildView["progress"]) {
    const total = states.length;
    if (!total) return nothing;
    const done = states.filter((state) => state === "done").length;
    return html`<div
      class="holes"
      role="img"
      aria-label=${this._t("progress", { done, total })}
    >
      ${total > 12
        ? html`<b>${done}/${total}</b>`
        : states.map((state) => html`<i class=${state}></i>`)}
    </div>`;
  }

  private _tabButton(tab: "tasks" | "today", icon: string) {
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
    return task.image
      ? html`<img src=${task.image} alt="" />`
      : html`<ha-icon .icon=${task.icon ?? "mdi:clipboard-check-outline"}></ha-icon>`;
  }

  private _seal() {
    return html`<span class="seal" aria-hidden="true"
      ><ha-icon icon="mdi:check-bold"></ha-icon>${this._t("done")}</span
    >`;
  }

  private _color(task: Task) {
    return styleMap({ "--task": colorOf(task.icon ?? task.title, TASK_COLORS) });
  }

  private _split(view: ChildView): { open: Task[]; locked: Task[] } {
    const tasks = [...view.tasks].sort(byDueTime);
    return {
      open: tasks.filter((task) => !task.lock_reason),
      locked: tasks.filter((task) => task.lock_reason),
    };
  }

  private _allDone(view: ChildView) {
    return html`<div class="none">
      <ha-icon .icon=${view.progress.includes("done") ? "mdi:party-popper" : "mdi:sofa"}></ha-icon>
      ${this._t("all_done")}
    </div>`;
  }

  private _tasks(view: ChildView) {
    const { open, locked } = this._split(view);
    return html`
      ${open.length
        ? repeat(open, (task) => task.id, (task) => this._ticket(task))
        : this._allDone(view)}
      ${view.pool.length
        ? html`<section class="board">
            <h3>${this._t("board")}</h3>
            <div>${repeat(view.pool, (task) => task.id, (task) => this._note(task))}</div>
          </section>`
        : nothing}
      ${locked.length
        ? html`<h3>${this._t("locked")}</h3>
            ${repeat(locked, (task) => task.id, (task) => this._lockedTicket(task))}`
        : nothing}
      ${this._addButton()}
    `;
  }

  private _addButton() {
    return html`<button
      class="add"
      @click=${() => {
        this._sheet = { points: 3 };
      }}
    >
      <ha-icon icon="mdi:plus-thick"></ha-icon>${this._t("add")}
    </button>`;
  }

  /** A task as a tile: mostly a picture, with a short text below. */
  private _tile(task: Task, type: "pin" | "off" | "", tap: () => void) {
    const points = task.points && !type.includes("off");
    return html`<button
      class="tile ${type}"
      data-id=${task.id}
      style=${type ? nothing : this._color(task)}
      @click=${tap}
    >
      ${this._icon(task)}
      <span class="name">${task.title}</span>
      ${points ? this._amount(task.points) : nothing}
      ${type === "off"
        ? html`<span class="why"
            ><ha-icon .icon=${this._lockIcon(task)}></ha-icon>${this._why(task)}</span
          >`
        : nothing}
      ${this._isLoading(task) ? html`<span class="ring"></span>` : nothing}
    </button>`;
  }

  private _ticket(task: Task) {
    const proposal = task.points_mode === "proposal";
    const due = dueAt(task);
    const facts = [
      due && this._t("until", { time: this._time(due) }),
      proposal && this._t("you_propose"),
    ].filter(Boolean);
    return html`<div data-id=${task.id}>
      <button
        class=${classMap({ ticket: true, go: this._stamped === task.id })}
        style=${this._color(task)}
        @click=${() => this._finish(task)}
      >
        <span class="icon">${this._icon(task)}</span>
        <span class="text">
          <b>${task.title}</b>
          ${task.rejected
            ? html`<small class="again"
                >${this._t("again")}${task.rejection_reason
                  ? `: ${task.rejection_reason}`
                  : ""}</small
              >`
            : task.description
              ? html`<small class="how">${task.description}</small>`
              : nothing}
          ${task.mandatory || facts.length
            ? html`<small
                >${task.mandatory ? html`<em>${this._t("must")}</em>` : nothing}
                ${facts.join(" · ")}</small
              >`
            : nothing}
        </span>
        <span class="stub">
          ${proposal
            ? this._amount("?")
            : task.points
              ? this._amount(task.points)
              : html`<ha-icon icon="mdi:check-bold"></ha-icon>`}
        </span>
        ${this._seal()}
      </button>
      ${task.from_pool
        ? html`<button class="back" @click=${() => this._giveBack(task)}>
            <ha-icon icon="mdi:undo-variant"></ha-icon>${this._t("give_back")}
          </button>`
        : nothing}
    </div>`;
  }

  private _lockedTicket(task: Task) {
    const missed = task.lock_reason === "missed";
    return html`<div
      class=${classMap({ ticket: true, off: true, missed })}
      data-id=${task.id}
    >
      <span class="icon">${this._icon(task)}</span>
      <span class="text">
        <b>${task.title}</b>
        <small
          ><ha-icon .icon=${this._lockIcon(task)}></ha-icon><span>${this._why(task)}</span></small
        >
      </span>
    </div>`;
  }

  private _lockIcon(task: Task): string {
    if (task.lock_reason === "missed") return "mdi:close-thick";
    return task.lock_reason === "dependencies" ? "mdi:lock" : "mdi:clock-outline";
  }

  private _note(task: Task) {
    return html`<div class="note" data-id=${task.id}>
      ${this._icon(task)}
      <b>${task.title}</b>
      <small
        >${[
          task.claim_timeout &&
            this._t("time_left", { time: this._duration(task.claim_timeout) }),
          task.deadline && this._t("until", { time: this._time(task.deadline) }),
        ]
          .filter(Boolean)
          .join(" · ")}</small
      >
      <button ?disabled=${!!task.lock_reason} @click=${() => this._take(task)}>
        ${task.lock_reason
          ? this._why(task)
          : html`${this._t("take")}${task.points ? this._amount(task.points) : nothing}`}
      </button>
    </div>`;
  }

  private _simpleTasks(view: ChildView) {
    const { open, locked } = this._split(view);
    const main = open.find((task) => task.id === this._selected) ?? open[0];
    return html`
      ${main ? this._bigTicket(main) : this._allDone(view)}
      <div class="grid">
        ${repeat(
          open.filter((task) => task !== main),
          (task) => task.id,
          (task) => this._tile(task, "", () => this._select(task)),
        )}
        ${repeat(
          view.pool.filter((task) => !task.lock_reason),
          (task) => task.id,
          (task) =>
            this._tile(task, "pin", () => {
              void this._read(task);
              this._take(task);
            }),
        )}
        ${repeat(
          locked,
          (task) => task.id,
          (task) => this._tile(task, "off", () => void this._read(task)),
        )}
      </div>
      ${this._addButton()}
    `;
  }

  private _bigTicket(task: Task) {
    return html`<div
      class=${classMap({ big: true, go: this._stamped === task.id })}
      style=${this._color(task)}
    >
      <button
        class=${classMap({
          picture: true,
          speaking: this._speech?.id === task.id && !this._speech.loading,
        })}
        aria-busy=${this._isLoading(task)}
        aria-label=${this._t("read_aloud", { title: task.title })}
        @click=${() => this._read(task)}
      >
        ${this._icon(task)}
        <span class="say"
          ><ha-icon icon="mdi:volume-high"></ha-icon>${this._isLoading(task)
            ? html`<span class="ring"></span>`
            : nothing}</span
        >
      </button>
      ${task.from_pool
        ? html`<button
            class="undo"
            aria-label=${this._t("give_back")}
            @click=${() => this._giveBack(task)}
          >
            <ha-icon icon="mdi:undo-variant"></ha-icon>
          </button>`
        : nothing}
      <h3>${task.title}</h3>
      ${task.points && task.points_mode === "fixed" ? this._amount(task.points) : nothing}
      <hr />
      <button class="press" @click=${() => this._finish(task)}>
        <ha-icon icon="mdi:stamper"></ha-icon>${this._t("done")}
      </button>
      ${this._seal()}
    </div>`;
  }

  private _today({ total, entries }: ChildView["today"]) {
    if (!entries.length)
      return html`<div class="none">
        <ha-icon icon="mdi:weather-sunset-up"></ha-icon>${this._t("nothing_yet")}
      </div>`;
    return html`<div class="receipt">
      <h3>${this._t("today")}</h3>
      ${repeat(entries, (entry) => entry.id, (entry) => this._line(entry))}
      <div class="sum"><span>${this._t("total")}</span>${this._amount(this._signed(total))}</div>
    </div>`;
  }

  private _signed(points: number): string {
    return points < 0 ? `−${-points}` : points > 0 ? `+${points}` : "0";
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
      rejected: "mdi:thumb-down",
    }[entry.type];
    const status = {
      task: undefined,
      request: undefined,
      manual: entry.title ? this._t(bonus) : undefined,
      penalty: this._t("missed"),
      missed: this._t("missed"),
      reversal: this._t("taken_back"),
      waiting: this._t("waiting"),
      rejected: this._t("rejected"),
    }[entry.type];
    const quiet = entry.type === "waiting" || !entry.points;
    return html`<div
      class=${classMap({
        line: true,
        quiet: entry.type === "waiting",
        minus: entry.points < 0,
      })}
    >
      <time>${this._time(entry.at)}</time>
      <ha-icon .icon=${entry.icon ?? icon}></ha-icon>
      <span>
        ${entry.title ?? this._t(bonus)}
        ${status || entry.note
          ? html`<small>${[status, entry.note].filter(Boolean).join(": ")}</small>`
          : nothing}
      </span>
      <b
        >${entry.points
          ? quiet
            ? `(${entry.points})`
            : this._signed(entry.points)
          : html`<ha-icon
              .icon=${entry.type === "task" ? "mdi:check-bold" : icon}
            ></ha-icon>`}</b
      >
    </div>`;
  }

  private _dialog({ task, points }: Sheet) {
    const title = task?.title ?? this._t("what_did_you_do");
    const proposal = !task || task.points_mode === "proposal";
    // A tap beside it doesn't close it: too easy to lose what was typed.
    return html`<dialog
      aria-label=${title}
      @close=${() => {
        this._sheet = undefined;
      }}
    >
      <form @submit=${this._handIn}>
        <div class="top">
          <h3>${title}</h3>
          <button type="button" aria-label=${this._t("close")} @click=${this._closeSheet}>
            <ha-icon icon="mdi:close-thick"></ha-icon>
          </button>
        </div>
        <textarea
          name="text"
          rows="2"
          maxlength="500"
          ?required=${!task}
          aria-label=${this._t("details")}
          placeholder=${this._t(task ? "example_task" : "example_request")}
        ></textarea>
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
        <button class="press" ?disabled=${this._busy}>
          ${this._t("hand_in")}
        </button>
      </form>
    </dialog>`;
  }
}
