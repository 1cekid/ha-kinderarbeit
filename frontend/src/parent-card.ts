import { LitElement, type PropertyValues, html, nothing } from "lit";
import { classMap } from "lit/directives/class-map.js";
import { repeat } from "lit/directives/repeat.js";
import { styleMap } from "lit/directives/style-map.js";
import {
  format,
  initial,
  isSameDay,
  kidColor,
  number,
  signed,
  timeOfDay,
  timeText,
} from "./format";
import { type Hass, errorText, showToast } from "./ha";
import { type Translate, translator } from "./i18n";
import { styles } from "./parent-card-styles";
import { subscribeView } from "./subscription";
import type { Actor, Approval, Kid, Kind, LogEntry, ParentView, Task } from "./view";

/** What the dialog is about. */
type Sheet =
  | { kind: "points"; kid: Kid; points: number; take: boolean }
  | { kind: "new"; targets: string[]; points: number; icon: string }
  | { kind: "task"; task: Task; kid?: Kid }
  | {
      kind: "reject";
      id: string;
      title: string;
      work: Kind | null;
      /** An approval is taken back, instead of never given. */
      revoke: boolean;
      /** A deleted task can't be done again. */
      canRepeat: boolean;
      /** The deadline has passed, so doing it again needs a new one. */
      late: boolean;
      /** The child gets no second try. */
      final: boolean;
    };

/** What stands out from ordinary tasks. */
const KIND_ICONS: Partial<Record<Kind, string>> = {
  mandatory: "mdi:exclamation-thick",
  pool: "mdi:pin",
  extra: "mdi:hand-heart",
};
const POOL = "pool";
const LOG_STEP = 8;
/** Things move up when something is done; don't let a second tap hit the next. */
const PAUSE = 350;
const ICONS = [
  "mdi:broom",
  "mdi:bed",
  "mdi:silverware-fork-knife",
  "mdi:dishwasher",
  "mdi:trash-can",
  "mdi:washing-machine",
  "mdi:toothbrush",
  "mdi:tshirt-crew",
  "mdi:bag-personal",
  "mdi:book-open-variant",
  "mdi:cart",
  "mdi:dog",
  "mdi:watering-can",
  "mdi:music",
];

export class ParentCard extends LitElement {
  static override styles = styles;

  static override properties = {
    hass: { attribute: false },
    _view: { state: true },
    _problem: { state: true },
    _open: { state: true },
    _shown: { state: true },
    _changed: { state: true },
    _sheet: { state: true },
  };

  static getStubConfig() {
    return {};
  }

  static getConfigForm() {
    return { schema: [] };
  }

  hass?: Hass;
  private _view?: ParentView;
  private _problem?: string;
  /** The child, or the notice board, whose tasks are shown. */
  private _open?: string;
  private _shown = LOG_STEP;
  /** Points a parent chose instead of the usual ones, by submission. */
  private _changed: Record<string, number> = {};
  private _sheet?: Sheet;

  private _t: Translate = translator("en");
  private _busy = false;
  private _unsubscribe?: () => void;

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
    if (this.hass) this._subscribe();
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this._unsubscribe?.();
    this._unsubscribe = undefined;
  }

  private _subscribe(): void {
    this._unsubscribe?.();
    this._problem = undefined;
    this._unsubscribe = subscribeView<ParentView | { children: null }>(
      this.hass!,
      { type: "kinderarbeit/subscribe_parent" },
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
      const dialog = this.renderRoot.querySelector("dialog");
      if (dialog && !dialog.open) dialog.showModal();
    }
  }

  // Actions

  /** Call an action; returns its response, or undefined if it failed. */
  private async _call<T = unknown>(
    action: string,
    data: Record<string, unknown>,
    respond = false,
  ): Promise<{ response?: T } | undefined> {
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
      showToast(this, errorText(err));
      return undefined;
    }
  }

  private async _once(action: () => Promise<unknown>): Promise<void> {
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
  private _finish(action: string, data: Record<string, unknown>): void {
    void this._once(async () => {
      if (await this._call(action, data)) this._close();
    });
  }

  private _close(): void {
    this.renderRoot.querySelector("dialog")?.close();
  }

  private _approve(approvals: Approval[]): void {
    void this._once(async () => {
      for (const { id, points } of approvals) {
        const changed = this._changed[id];
        if (changed === undefined && points === null) {
          showToast(this, this._t("points_missing"));
          continue;
        }
        await this._call("approve_submission", {
          submission_id: id,
          ...(changed !== undefined && { points: changed }),
        });
      }
    });
  }

  private _reject(
    id: string,
    title: string,
    {
      work,
      deadline,
      canRepeat,
      revoke,
    }: Pick<Sheet & { kind: "reject" }, "work" | "canRepeat" | "revoke"> & {
      deadline: string | null;
    },
  ): void {
    const late = !!deadline && Date.parse(deadline) <= Date.now();
    this._sheet = {
      kind: "reject",
      id,
      title,
      work,
      revoke,
      canRepeat,
      late,
      final: false,
    };
  }

  private _tickOff(task: Task): void {
    void this._once(async () => {
      const done = await this._call<{ id: string; status: string }>(
        "submit_task",
        {
          task_id: task.id,
          ...(task.points_mode === "proposal" && { points: task.points }),
        },
        true,
      );
      if (!done?.response) return;
      if (done.response.status === "pending")
        await this._call("approve_submission", { submission_id: done.response.id });
      this._close();
    });
  }

  private _delete(task: Task): void {
    void this._once(async () => {
      if (!(await this._call("delete_task", { task_id: task.id }))) return;
      this._close();
      showToast(this, this._t("deleted", { title: task.title }));
    });
  }

  private _create(action: string, data: Record<string, unknown>): void {
    const { targets } = this._sheet as Sheet & { kind: "new" };
    const pool = targets.includes(POOL);
    const view = this._view!;
    void this._once(async () => {
      const result = await this._call<{
        created: Task[];
        skipped: { template: string; reason: string }[];
      }>(action, { ...data, ...(pool ? { pool } : { device_id: targets }) }, true);
      if (!result?.response) return;
      const { created, skipped } = result.response;
      const unique = (texts: string[]) => [...new Set(texts)];
      const texts = unique(
        skipped.map(({ template, reason }) =>
          this._t(reason === "exists" ? "exists" : "too_late", {
            title: view.templates.find(({ key }) => key === template)?.title ?? template,
          }),
        ),
      );
      if (created.length)
        texts.unshift(
          this._t("created", {
            titles: unique(created.map(({ title }) => title)).join(", "),
          }),
        );
      this._close();
      showToast(this, texts.join(" "));
    });
  }

  private _submitSheet(event: SubmitEvent): void {
    event.preventDefault();
    const sheet = this._sheet!;
    const form = new FormData(event.target as HTMLFormElement);
    const value = (name: string) => String(form.get(name) ?? "").trim();
    const optional = (name: string, as = name) => value(name) && { [as]: value(name) };
    if (sheet.kind === "points")
      this._finish("add_points", {
        device_id: sheet.kid.device_id,
        points: sheet.take ? -sheet.points : sheet.points,
        ...optional("reason"),
      });
    else if (sheet.kind === "reject")
      this._finish("reject_submission", {
        submission_id: sheet.id,
        ...optional("reason"),
        ...optional("deadline", "new_deadline"),
        ...(sheet.final && { final: true }),
      });
    else if (sheet.kind === "new")
      this._create("create_task", {
        title: value("title"),
        icon: sheet.icon,
        points: sheet.points,
        mandatory: form.has("mandatory"),
        ...optional("deadline"),
      });
    else
      this._finish("update_task", {
        task_id: sheet.task.id,
        deadline: value("deadline"),
      });
  }

  // Rendering

  protected override render() {
    if (!this.hass) return nothing;
    const view = this._view;
    if (!view || this._problem)
      return html`<ha-card class="empty">${this._problem ?? this._t("loading")}</ha-card>`;
    const waiting = view.approvals.length;
    return html`<ha-card>
      <header>
        <ha-icon icon="mdi:shield-account"></ha-icon>
        <h2>${this._t("parents")}</h2>
        ${waiting ? html`<span class="count">${waiting}</span>` : nothing}
      </header>
      <section class="urgent">
        ${waiting
          ? nothing
          : html`<p class="calm">
              <ha-icon icon="mdi:check-circle"></ha-icon>${this._t("nothing_to_do")}
            </p>`}
        ${repeat(view.approvals, ({ id }) => id, (approval) => this._approval(approval))}
        ${view.approvals.length > 1
          ? html`<button class="wide" @click=${() => this._approve(view.approvals)}>
              <ha-icon icon="mdi:check-all"></ha-icon>${this._t("approve_all", {
                n: view.approvals.length,
              })}
            </button>`
          : nothing}
      </section>
      <section>
        <h3>${this._t("children")}</h3>
        ${view.children.length
          ? repeat(view.children, ({ id }) => id, (kid) => this._kid(kid))
          : html`<p>${this._t("no_children")}</p>`}
        ${view.children.length ? this._board(view.pool) : nothing}
      </section>
      <section>
        <h3>${this._t("log")}</h3>
        ${view.log.length ? this._log(view.log) : html`<p>${this._t("nothing_yet")}</p>`}
      </section>
      ${this._sheet ? this._dialog(this._sheet) : nothing}
    </ha-card>`;
  }

  private _amount(text: string | number) {
    return html`<span class="amount"
      >${text}<ha-icon .icon=${this._view!.currency.icon}></ha-icon
    ></span>`;
  }

  /** Says what sort of work it is, unless it's an ordinary task. */
  private _tag(kind: Kind | null) {
    const icon = kind && KIND_ICONS[kind];
    if (!icon) return nothing;
    return html`<span class="tag ${kind}"
      ><ha-icon .icon=${icon}></ha-icon>${this._t(`kind_${kind as "extra"}`)}</span
    >`;
  }

  private _face(kid?: Pick<Kid, "id" | "color" | "picture" | "name">) {
    if (!kid)
      return html`<span class="face"><ha-icon icon="mdi:bulletin-board"></ha-icon></span>`;
    return html`<span class="face" style=${styleMap({ "--kid": kidColor(kid) })}
      >${kid.picture ? html`<img src=${kid.picture} alt="" />` : initial(kid.name)}</span
    >`;
  }

  private _kidOf(id: string): Kid | undefined {
    return this._view!.children.find((kid) => kid.id === id);
  }

  private _approval(approval: Approval) {
    const { id, title, text, points, proposed, automatic, at } = approval;
    const kid = this._kidOf(approval.child_id);
    const now = this._changed[id] ?? points;
    const facts = [
      kid?.name,
      timeText(this.hass!, at),
      automatic && this._t("by_deadline"),
      points !== null &&
        (proposed
          ? this._t("suggested", { n: points })
          : now !== points && this._t("original_points", { n: points })),
    ].filter(Boolean);
    return html`<article>
      ${this._face(kid)}
      <div class="what">
        <b>${title}</b>
        <small>${this._tag(approval.kind)}${facts.join(" · ")}</small>
        ${text ? html`<q>${text}</q>` : nothing}
      </div>
      <div class="decide">
        ${this._stepper(now ?? 0, 0, (value) => {
          this._changed = { ...this._changed, [id]: value };
        })}
        <button
          class="no"
          aria-label="${this._t("reject")}: ${title}"
          @click=${() =>
            this._reject(id, title, {
              work: approval.kind,
              deadline: approval.deadline,
              canRepeat: approval.can_repeat,
              revoke: false,
            })}
        >
          <ha-icon icon="mdi:close-thick"></ha-icon>
        </button>
        <button
          class="yes"
          aria-label="${this._t("approve")}: ${title}"
          @click=${() => this._approve([approval])}
        >
          <ha-icon icon="mdi:check-bold"></ha-icon>${this._t("approve")}
        </button>
      </div>
    </article>`;
  }

  private _stepper(points: number, min: number, set: (points: number) => void) {
    const change = (value: number) => {
      const next = Math.max(min, Math.min(9999, Math.round(value) || 0));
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
          aria-label=${this._view!.currency.name}
          .value=${String(points)}
          @change=${(event: Event) => {
            const input = event.target as HTMLInputElement;
            // Also when the points stay the same, but not what was typed.
            input.value = String(change(Number(input.value)));
          }}
        /><ha-icon .icon=${this._view!.currency.icon}></ha-icon>
      </label>
      <button type="button" aria-label=${this._t("more")} @click=${() => change(points + 1)}>
        <ha-icon icon="mdi:plus"></ha-icon>
      </button>
    </div>`;
  }

  private _toggle(id: string): void {
    this._open = this._open === id ? undefined : id;
  }

  private _kid(kid: Kid) {
    const done = kid.progress.filter((state) => state === "done").length;
    const total = kid.progress.length;
    const open = this._open === kid.id;
    return html`<div class="kid" style=${styleMap({ "--kid": kidColor(kid) })}>
      <button class="row" aria-expanded=${open} @click=${() => this._toggle(kid.id)}>
        ${this._face(kid)}
        <span class="what">
          <b>${kid.name}</b>
          <small>${total ? this._t("counts", { done, total }) : this._t("no_tasks")}</small>
          ${total
            ? html`<span class="bar"
                >${[...kid.progress]
                  .sort((a, b) => ORDER[a] - ORDER[b])
                  .map((state) => html`<i class=${state}></i>`)}</span
              >`
            : nothing}
        </span>
        <span class=${classMap({ balance: true, debt: kid.balance < 0 })}
          >${this._amount(number(kid.balance))}</span
        >
        <ha-icon class="chevron" icon="mdi:chevron-down"></ha-icon>
      </button>
      ${open ? this._tasks(kid.tasks, kid) : nothing}
      <div class="controls">
        <button
          @click=${() => {
            this._sheet = { kind: "points", kid, points: 1, take: false };
          }}
        >
          <ha-icon icon="mdi:plus-minus-variant"></ha-icon>${this._view!.currency.name}
        </button>
        <button @click=${() => this._newTask(kid.device_id)}>
          <ha-icon icon="mdi:playlist-plus"></ha-icon>${this._t("new_task")}
        </button>
      </div>
    </div>`;
  }

  private _newTask(target: string): void {
    this._sheet = { kind: "new", targets: [target], points: 1, icon: ICONS[0]! };
  }

  private _board(pool: Task[]) {
    const open = this._open === POOL;
    return html`<div class="kid board">
      <button
        class="row"
        aria-expanded=${open}
        ?disabled=${!pool.length}
        @click=${() => this._toggle(POOL)}
      >
        ${this._face()}
        <span class="what"><b>${this._t("board")}</b></span>
        <span class="balance">${pool.length}</span>
        <ha-icon class="chevron" icon="mdi:chevron-down"></ha-icon>
      </button>
      ${open ? this._tasks(pool) : nothing}
      <div class="controls">
        <button @click=${() => this._newTask(POOL)}>
          <ha-icon icon="mdi:playlist-plus"></ha-icon>${this._t("new_task")}
        </button>
      </div>
    </div>`;
  }

  private _tasks(tasks: Task[], kid?: Kid) {
    if (!tasks.length) return html`<p class="tasks">${this._t("all_done")}</p>`;
    return html`<div class="tasks">
      ${repeat(
        tasks,
        ({ id }) => id,
        (task) => html`<button
          class=${classMap({ task: true, off: !!task.lock_reason })}
          @click=${() => {
            this._sheet = { kind: "task", task, kid };
          }}
        >
          <ha-icon .icon=${task.icon ?? "mdi:clipboard-check-outline"}></ha-icon>
          <span class="what">
            <span>${task.title}</span>
            ${this._facts(task, kid)}
          </span>
          ${task.points ? this._amount(task.points) : nothing}
        </button>`,
      )}
    </div>`;
  }

  private _facts(task: Task, kid?: Kid) {
    const time = (value: string) => timeText(this.hass!, value);
    const facts = [
      task.lock_reason === "missed" && this._t("missed"),
      task.lock_reason === "dependencies" &&
        this._t("first", { titles: task.waits_for.join(", ") }),
      task.lock_reason === "not_yet_available" &&
        this._t("from", { time: time(task.available_from!) }),
      task.deadline &&
        task.lock_reason !== "missed" &&
        this._t("until", { time: time(task.deadline) }),
    ].filter(Boolean);
    // On the notice board itself everything is from there.
    const tag = task.kind === "pool" && !kid ? nothing : this._tag(task.kind);
    return facts.length || tag !== nothing
      ? html`<small>${tag}${facts.join(" · ")}</small>`
      : nothing;
  }

  private _log(log: LogEntry[]) {
    const hass = this.hass!;
    const shown = log.slice(0, this._shown);
    return html`${repeat(
      shown,
      ({ id }) => id,
      (entry, index) => html`${index && isSameDay(hass, entry.at, shown[index - 1]!.at)
        ? nothing
        : html`<h4>${this._day(entry.at)}</h4>`}${this._line(entry)}`,
    )}
    ${log.length > shown.length
      ? html`<button
          class="wide"
          @click=${() => {
            this._shown += 3 * LOG_STEP;
          }}
        >
          ${this._t("show_more")}
        </button>`
      : nothing}`;
  }

  private _day(at: string): string {
    const hass = this.hass!;
    const now = Date.now();
    if (isSameDay(hass, at, new Date(now))) return this._t("today");
    if (isSameDay(hass, at, new Date(now - 864e5))) return this._t("yesterday");
    return format(hass, at, { weekday: "long", day: "numeric", month: "long" });
  }

  private _line(entry: LogEntry) {
    const kid = this._kidOf(entry.child_id);
    const bonus = this._t(entry.points < 0 ? "deduction" : "bonus");
    const status = {
      task: undefined,
      request: undefined,
      manual: entry.title ? bonus : undefined,
      penalty: this._t("missed"),
      missed: this._t("missed"),
      reversal: this._t("taken_back"),
      waiting: this._t("waits_automation"),
      rejected: this._t("rejected"),
    }[entry.type];
    const type = {
      task: "mdi:check-bold",
      request: "mdi:check-bold",
      manual: entry.points < 0 ? "mdi:minus-thick" : "mdi:gift",
      penalty: "mdi:clock-alert",
      missed: "mdi:clock-alert",
      reversal: "mdi:undo-variant",
      waiting: "mdi:timer-sand",
      rejected: "mdi:close-thick",
    }[entry.type];
    const good = ["task", "request", "manual"].includes(entry.type) && entry.points >= 0;
    const tone = entry.type === "waiting" ? "" : good ? "good" : "bad";
    const details = [status, entry.note].filter(Boolean).join(": ");
    const booked = entry.points && entry.type !== "waiting";
    return html`<div class="line">
      <span class="type ${tone}"
        ><ha-icon .icon=${type}></ha-icon
      ></span>
      <span class="what">
        <span>${entry.title ?? bonus}</span>
        <small class="facts"
          >${this._tag(entry.kind)}<span
            >${[kid?.name, timeOfDay(this.hass!, entry.at)].filter(Boolean).join(" · ")}</span
          >${entry.actor ? this._actor(entry.actor, kid) : nothing}</small
        >
        ${details ? html`<small>${details}</small>` : nothing}
      </span>
      ${booked
        ? html`<span class=${classMap({ minus: entry.points < 0 })}
            >${this._amount(signed(entry.points))}</span
          >`
        : nothing}
      ${entry.submission_id
        ? html`<button
            class="undo"
            aria-label="${this._t("revoke")}: ${entry.title}"
            title=${this._t("revoke")}
            @click=${() =>
              this._reject(entry.submission_id!, entry.title ?? "", {
                work: entry.kind,
                deadline: entry.deadline,
                canRepeat: entry.can_repeat,
                revoke: true,
              })}
          >
            <ha-icon icon="mdi:undo-variant"></ha-icon>
          </button>`
        : nothing}
    </div>`;
  }

  /** Who was behind it. The child's own name is there already. */
  private _actor(actor: Actor, kid?: Kid) {
    const user = actor.type === "user";
    const name = actor.name ?? this._t(user ? "someone" : actor.type);
    const face = user
      ? this._face({ ...actor, name })
      : html`<ha-icon
          .icon=${actor.type === "time" ? "mdi:clock-outline" : "mdi:robot"}
        ></ha-icon>`;
    const own = user && actor.id === kid?.id;
    return html`<span class="actor" role="img" aria-label=${this._t("by", { name })}
      >${face}${own ? nothing : name}</span
    >`;
  }

  // Dialogs

  private _dialog(sheet: Sheet) {
    const [title, content] = {
      points: () => this._pointsForm(sheet as Sheet & { kind: "points" }),
      new: () => this._newForm(sheet as Sheet & { kind: "new" }),
      task: () => this._taskForm(sheet as Sheet & { kind: "task" }),
      reject: () => this._rejectForm(sheet as Sheet & { kind: "reject" }),
    }[sheet.kind]();
    return html`<dialog
      aria-label=${title}
      @close=${() => {
        this._sheet = undefined;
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
      </form>
    </dialog>`;
  }

  private _choice(label: unknown, on: boolean, tap: () => void) {
    return html`<button type="button" class="chip" aria-pressed=${on} @click=${tap}>
      ${label}
    </button>`;
  }

  private _pointsForm(sheet: Sheet & { kind: "points" }): [string, unknown] {
    const set = (change: Partial<typeof sheet>) => {
      this._sheet = { ...sheet, ...change };
    };
    return [
      this._t("points_for", {
        points: this._view!.currency.name,
        name: sheet.kid.name,
      }),
      html`<div class="chips two">
          ${this._choice(this._t("give"), !sheet.take, () => set({ take: false }))}
          ${this._choice(this._t("take_away"), sheet.take, () => set({ take: true }))}
        </div>
        ${this._stepper(sheet.points, 1, (points) => set({ points }))}
        <div class="chips">
          ${[1, 5, 10, 20].map((points) =>
            this._choice(points, points === sheet.points, () => set({ points })),
          )}
        </div>
        <label
          >${this._t("reason")}
          <input name="reason" maxlength="200" placeholder=${this._t("example_reason")} />
        </label>
        <button class="solid">
          ${this._t("book")}
          ${this._amount(signed(sheet.take ? -sheet.points : sheet.points))}
        </button>`,
    ];
  }

  private _newForm(sheet: Sheet & { kind: "new" }): [string, unknown] {
    const { children, templates, groups } = this._view!;
    const set = (change: Partial<typeof sheet>) => {
      this._sheet = { ...sheet, ...change };
    };
    const toggle = (id: string) => {
      const kids = sheet.targets.filter((target) => target !== POOL);
      const rest = kids.filter((target) => target !== id);
      if (rest.length === kids.length) rest.push(id);
      // Somebody always has to do it.
      if (rest.length) set({ targets: rest });
    };
    return [
      this._t("task_for"),
      html`<div class="chips" role="group" aria-label=${this._t("whom")}>
          ${children.map((kid) =>
            this._choice(
              html`${this._face(kid)}${kid.name}`,
              sheet.targets.includes(kid.device_id),
              () => toggle(kid.device_id),
            ),
          )}
          ${this._choice(
            html`${this._face()}${this._t("board")}`,
            sheet.targets.includes(POOL),
            () => set({ targets: [POOL] }),
          )}
        </div>
        ${templates.length
          ? html`<h4>${this._t("from_template")}</h4>
              <div class="chips scroll">
                ${groups.map(
                  ({ key, name }) => html`<button
                    type="button"
                    class="chip"
                    @click=${() => this._create("create_group_tasks", { group: key })}
                  >
                    <ha-icon icon="mdi:playlist-star"></ha-icon>${name}
                  </button>`,
                )}
                ${templates.map(
                  ({ key, title, icon }) => html`<button
                    type="button"
                    class="chip"
                    @click=${() => this._create("create_task", { template: key })}
                  >
                    <ha-icon .icon=${icon ?? "mdi:clipboard-check-outline"}></ha-icon>${title}
                  </button>`,
                )}
              </div>
              <h4>${this._t("own_task")}</h4>`
          : nothing}
        <label
          >${this._t("title")}
          <input name="title" maxlength="100" required pattern=".*\\S.*" />
        </label>
        <div class="icons" role="group" aria-label=${this._t("icon")}>
          ${ICONS.map(
            (icon) => html`<button
              type="button"
              aria-label=${icon.slice(4).replaceAll("-", " ")}
              aria-pressed=${icon === sheet.icon}
              @click=${() => set({ icon })}
            >
              <ha-icon .icon=${icon}></ha-icon>
            </button>`,
          )}
        </div>
        <div class="pair">
          ${this._stepper(sheet.points, 0, (points) => set({ points }))}
          <label>${this._t("by_time")}<input type="time" name="deadline" /></label>
        </div>
        <label class="check"
          ><input type="checkbox" name="mandatory" />${this._t("must_be_done")}</label
        >
        <button class="solid">${this._t("create")}</button>`,
    ];
  }

  private _taskForm({ task, kid }: Sheet & { kind: "task" }): [string, unknown] {
    const missed = task.lock_reason === "missed";
    const others = this._view!.children.filter((other) => other.id !== kid?.id);
    const assign = (target: Record<string, unknown>) =>
      this._finish("assign_task", { task_id: task.id, ...target });
    return [
      task.title,
      html`${task.description ? html`<p>${task.description}</p>` : nothing}
        ${this._facts(task, kid)}
        ${missed
          ? html`<label
                >${this._t("again_until")}<input type="time" name="deadline" required
              /></label>
              <button class="solid">${this._t("reopen")}</button>`
          : html`${kid && !task.lock_reason
                ? html`<button
                    type="button"
                    class="solid"
                    @click=${() => this._tickOff(task)}
                  >
                    <ha-icon icon="mdi:check-bold"></ha-icon>${this._t("tick_off")}
                  </button>`
                : nothing}
              <h4>${this._t("assign")}</h4>
              <div class="chips">
                ${others.map(
                  (other) => html`<button
                    type="button"
                    class="chip"
                    @click=${() => assign({ device_id: other.device_id })}
                  >
                    ${this._face(other)}${other.name}
                  </button>`,
                )}
                ${kid && !task.repeatable
                  ? html`<button
                      type="button"
                      class="chip"
                      @click=${() => assign({ pool: true })}
                    >
                      ${this._face()}${this._t("board")}
                    </button>`
                  : nothing}
              </div>`}
        <button type="button" class="wide danger" @click=${() => this._delete(task)}>
          <ha-icon icon="mdi:delete"></ha-icon>${this._t("delete")}
        </button>`,
    ];
  }

  private _rejectForm(sheet: Sheet & { kind: "reject" }): [string, unknown] {
    const suggest = (text: string) =>
      html`<button
        type="button"
        class="chip"
        @click=${() => {
          this.renderRoot.querySelector<HTMLInputElement>("[name=reason]")!.value = text;
        }}
      >
        ${text}
      </button>`;
    const extra = sheet.work === "extra";
    const again = sheet.canRepeat && !sheet.final;
    const set = (final: boolean) => {
      this._sheet = { ...sheet, final };
    };
    const reasons = extra
      ? again
        ? (["say_more", "too_many"] as const)
        : (["goes_without_saying", "not_agreed"] as const)
      : again
        ? (["not_good", "do_again"] as const)
        : (["not_done", "too_long"] as const);
    const action = again ? "give_back_to_child" : sheet.revoke ? "revoke" : "reject";
    return [
      this._t(again ? "reject_title" : "reject_final_title", { title: sheet.title }),
      html`${sheet.canRepeat
          ? html`<div class="chips two">
              ${this._choice(this._t(extra ? "rework" : "back_to_child"), again, () => set(false))}
              ${this._choice(this._t("no_second_try"), !again, () => set(true))}
            </div>`
          : nothing}
        <label
          >${this._t(again ? (extra ? "rework_why" : "reject_why") : "reason")}<input name="reason" maxlength="200" />
        </label>
        <div class="chips">
          ${reasons.map((reason) => suggest(this._t(reason)))}
        </div>
        ${again && !extra
          ? html`<label
              >${this._t(sheet.late ? "deadline_needed" : "again_until")}
              <input type="time" name="deadline" ?required=${sheet.late} />
            </label>`
          : nothing}
        ${sheet.canRepeat && !again && !extra
          ? html`<small>${this._t("final_hint")}</small>`
          : nothing}
        <button class=${again ? "solid" : "solid danger"}>${this._t(action)}</button>`,
    ];
  }
}

const ORDER = { done: 0, missed: 1, open: 2 };
