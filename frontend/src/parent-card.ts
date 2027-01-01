import { html, nothing } from "lit";
import { classMap } from "lit/directives/class-map.js";
import { live } from "lit/directives/live.js";
import { repeat } from "lit/directives/repeat.js";
import { styleMap } from "lit/directives/style-map.js";
import { amount, dayText, isSameDay, kidColor, number, signed, timeOfDay, timeText } from "./format";
import { showToast } from "./ha";
import { markdown } from "./markdown";
import { styles } from "./parent-card-styles";
import { progressMarks, progressStyles, progressText } from "./progress";
import { setupStyles } from "./setup-card-styles";
import { SetupCard } from "./setup-card";
import type { Sheet, SheetOf } from "./sheet";
import { NEW_TASK, toggled } from "./task-form";
import type {
  Actor,
  Approval,
  Kid,
  LogEntry,
  ParentView,
  Purchase,
  Task,
  TaskDraft,
} from "./view";

/** What the card shows; the first page is what matters every day. */
type Page = "home" | "templates" | "rewards";

const POOL = "pool";
const NO_ICON = "mdi:clipboard-check-outline";
const LOG_STEP = 8;
export class ParentCard extends SetupCard {
  static override styles = [styles, setupStyles, progressStyles];

  static override properties = {
    ...SetupCard.properties,
    _page: { state: true },
    _open: { state: true },
    _logOpen: { state: true },
    _shown: { state: true },
    _changed: { state: true },
    _comments: { state: true },
  };

  constructor() {
    super(["_page", "_open", "_logOpen", "_shown", "_changed", "_comments", "_looking"]);
  }

  protected readonly _command = "kinderarbeit/subscribe_parent";
  private _page: Page = "home";
  /** Where the first page was left. */
  private _left = 0;
  /** The child, or the notice board, whose tasks are shown. */
  private _open?: string;
  private _logOpen = false;
  private _shown = LOG_STEP;
  /** Points a parent chose instead of the usual ones, by submission. */
  private _changed: Record<string, number> = {};
  /** What a parent wants to say with an approval, by submission. */
  private _comments: Record<string, string> = {};

  // Actions

  private async _go(page: Page): Promise<void> {
    if (this._page === "home") this._left = window.scrollY;
    this._page = page;
    await this.updateComplete;
    if (page === "home") window.scrollTo(0, this._left);
    else if (this.getBoundingClientRect().top < 0) this.scrollIntoView();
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
          ...(this._comments[id]?.trim() && { reason: this._comments[id].trim() }),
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
    }: Pick<SheetOf<"reject">, "work" | "canRepeat" | "revoke"> & {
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

  /** The open tasks every one of these children has, by template or id. */
  private _shared(targets: string[]): { key: string; title: string }[] {
    const [first, ...others] = this._view!.children.filter((kid) =>
      targets.includes(kid.device_id),
    ).map((kid) => new Map(
        kid.tasks
          .filter((task) => task.lock_reason !== "missed")
          .map((task) => [task.template ?? task.id, task.title]),
      ));
    return [...(first ?? [])]
      .filter(([key]) => others.every((tasks) => tasks.has(key)))
      .map(([key, title]) => ({ key, title }));
  }

  private _create(sheet: SheetOf<"new">): void {
    const { targets, template, draft, notify } = sheet;
    if (!targets.length) {
      this._failure = this._t("choose_target");
      return;
    }
    if (!this._ready(draft)) return;
    const pool = targets.includes(POOL);
    const after = pool ? [] : this._shared(targets).map(({ key }) => key);
    // A task from an earlier day is only found by its id.
    const tasks =
      targets.length === 1
        ? this._view!.children.find((kid) => kid.device_id === targets[0])?.tasks
        : undefined;
    void this._once(async () => {
      const result = await this._call<{ created: Task[] }>(
        "create_task",
        {
          ...this._taskData({
            ...draft,
            info: draft.info && !pool,
            // Each has times of its own.
            ...(pool
              ? { available_from: null, deadline: null }
              : { pool_time: null, claim_timeout: null }),
            depends_on: draft.depends_on
              .filter((key) => after.includes(key))
              .map((key) => tasks?.find((task) => task.template === key)?.id ?? key),
          }),
          // Made by hand, so what is still open stays as it is.
          ...(template && { template, update_existing: false }),
          notify,
          ...(pool ? { pool } : { device_id: targets }),
        },
        true,
      );
      if (!result?.response) return;
      this._close();
      showToast(this, this._t("created", { titles: draft.title }));
    });
  }

  protected _submitSheet(event: SubmitEvent): void {
    event.preventDefault();
    const sheet = this._sheet!;
    if (this._submitSetup(sheet)) return;
    const form = new FormData(event.target as HTMLFormElement);
    const value = (name: string) => String(form.get(name) ?? "").trim();
    const optional = (name: string, as = name) => value(name) && { [as]: value(name) };
    if (sheet.kind === "points")
      this._finish("add_points", {
        device_id: sheet.kid.device_id,
        points: sheet.take ? -sheet.points : sheet.points,
        reason: value("reason"),
      });
    else if (sheet.kind === "reject")
      this._finish("reject_submission", {
        submission_id: sheet.id,
        ...optional("reason"),
        ...optional("deadline", "new_deadline"),
        ...(sheet.final && { final: true }),
      });
    else if (sheet.kind === "photo") this._close();
    else if (sheet.kind === "refund")
      this._finish("refund_purchase", { purchase_id: sheet.id, ...optional("reason") });
    else if (sheet.kind === "new") this._create(sheet);
    else if (sheet.kind === "task")
      this._finish("update_task", {
        task_id: sheet.task.id,
        deadline: value("deadline"),
      });
  }

  // Rendering

  protected _content(view: ParentView) {
    if (this._page === "home") return this._home(view);
    return html`<header>
        <button aria-label=${this._t("back")} @click=${() => this._go("home")}>
          <ha-icon icon="mdi:arrow-left"></ha-icon>
        </button>
        <h2>${this._t(this._page)}</h2>
      </header>
      <section>
        ${this._page === "templates" ? this._templates(view) : this._rewards(view)}
      </section>`;
  }

  private _home(view: ParentView) {
    // An automation decides on the others, unless it is stuck.
    const asked = view.approvals.filter((approval) => approval.asked);
    const waiting = asked.length + view.purchases.length;
    return html`<header>
        <ha-icon icon="mdi:shield-account"></ha-icon>
        <h2>${this._t("parents")}</h2>
        ${waiting ? html`<span class="count">${waiting}</span>` : nothing}
        <button aria-label=${this._t("settings")} @click=${this._openSettings}>
          <ha-icon icon="mdi:cog"></ha-icon>
        </button>
      </header>
      <section class="urgent">
        ${waiting
          ? nothing
          : html`<p class="calm">
              <ha-icon icon="mdi:check-circle"></ha-icon>${this._t("nothing_to_do")}
            </p>`}
        ${repeat(asked, ({ id }) => id, (approval) => this._approval(approval))}
        ${asked.length > 1
          ? html`<button class="wide" @click=${() => this._approve(asked)}>
              <ha-icon icon="mdi:check-all"></ha-icon>${this._t("approve_all", {
                n: asked.length,
              })}
            </button>`
          : nothing}
        ${repeat(view.purchases, ({ id }) => id, (purchase) => this._purchase(purchase))}
        ${repeat(
          view.approvals.filter((approval) => !approval.asked),
          ({ id }) => id,
          (approval) => this._approval(approval),
        )}
      </section>
      <section>
        <h3>${this._t("children")}</h3>
        ${view.children.length
          ? repeat(view.children, ({ id }) => id, (kid) => this._kid(kid))
          : html`<p>${this._t("no_children_yet")}</p>`}
        ${this._add(this._t("add_child"), () => this._editChild())}
        ${view.children.length
          ? html`${this._board(view.pool)}
              <button class="solid" @click=${this._newTask}>
                <ha-icon icon="mdi:playlist-plus"></ha-icon>${this._t("new_task")}
              </button>`
          : nothing}
        <div class="pair">
          <button class="wide" @click=${() => this._go("templates")}>
            <ha-icon icon="mdi:content-copy"></ha-icon>${this._t("templates")}
          </button>
          <button class="wide" @click=${() => this._go("rewards")}>
            <ha-icon icon="mdi:storefront"></ha-icon>${this._t("rewards")}
          </button>
        </div>
      </section>
      <section>
        <button
          class="fold"
          aria-expanded=${this._logOpen}
          @click=${() => {
            this._logOpen = !this._logOpen;
            this._shown = LOG_STEP;
          }}
        >
          <h3>${this._t("log")}</h3>
          <ha-icon class="chevron" icon="mdi:chevron-down"></ha-icon>
        </button>
        ${!this._logOpen
          ? nothing
          : view.log.length
            ? this._log(view.log)
            : html`<p>${this._t("nothing_yet")}</p>`}
      </section>
`;
  }

  private _kidOf(id: string): Kid | undefined {
    return this._view!.children.find((kid) => kid.id === id);
  }

  private _tint(kid?: Kid) {
    return kid ? styleMap({ "--kid": kidColor(kid) }) : nothing;
  }

  private _approval(approval: Approval) {
    const { id, title, text, photo, points, proposed, automatic, at } = approval;
    const kid = this._kidOf(approval.child_id);
    const now = this._changed[id] ?? points;
    const comment = this._comments[id];
    const say = (text?: string) => {
      const { [id]: _, ...others } = this._comments;
      this._comments = text === undefined ? others : { ...others, [id]: text };
    };
    const facts = [
      kid?.name,
      timeText(this.hass!, at),
      automatic && this._t("by_deadline"),
      approval.rejections > 0 && this._t("refused_before", { n: approval.rejections }),
      points !== null &&
        (proposed
          ? this._t("suggested", { n: points })
          : now !== points && this._t("original_points", { n: points })),
    ].filter(Boolean);
    return html`<article style=${this._tint(kid)}>
      ${this._face(kid)}
      <div class="what">
        <b>${title}</b>
        <small>${this._tag(approval.kind)}${facts.join(" · ")}</small>
        ${approval.asked
          ? nothing
          : html`<small
              ><span class="tag robot"
                ><ha-icon icon="mdi:timer-sand"></ha-icon>${this._t("waits_automation")}</span
              ></small
            >`}
        ${text ? html`<q>${text}</q>` : nothing}
        ${approval.doubt
          ? html`<p class="doubt"
              ><ha-icon icon="mdi:robot"></ha-icon><span>${approval.doubt}</span></p
            >`
          : nothing}
      </div>
      <button
        class="say"
        aria-label="${this._t("comment")}: ${title}"
        aria-expanded=${comment !== undefined}
        @click=${() => {
          say(comment === undefined ? "" : undefined);
          if (comment === undefined)
            void this.updateComplete.then(() =>
              this.renderRoot.querySelector<HTMLElement>(`[id="comment-${id}"]`)?.focus(),
            );
        }}
      >
        <ha-icon icon="mdi:comment-text-outline"></ha-icon>
      </button>
      ${photo
        ? html`<button
            class="proof"
            aria-label=${this._t("photo_of", { title })}
            @click=${() => this._showPhoto(title, photo)}
          >
            <kinderarbeit-photo .hass=${this.hass} .path=${photo}></kinderarbeit-photo>
          </button>`
        : nothing}
      ${comment === undefined
        ? nothing
        : html`<input
            class="comment"
            id="comment-${id}"
            maxlength="200"
            aria-label=${this._t("comment")}
            placeholder=${this._t("comment")}
            .value=${live(comment)}
            @input=${(event: Event) => say((event.target as HTMLInputElement).value)}
          />`}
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

  private _showPhoto(title: string, path: string): void {
    this._sheet = { kind: "photo", title, path };
  }

  private _purchase({ id, child_id, title, icon, price, status, failed, at }: Purchase) {
    const kid = this._kidOf(child_id);
    const pending = status === "pending";
    const decide = (action: string) =>
      void this._once(() => this._call(action, { purchase_id: id }));
    const refund = this._t(pending ? "reject" : "refund");
    return html`<article style=${this._tint(kid)}>
      ${this._face(kid)}
      <div class="what">
        <b>${title}</b>
        <small
          ><span class="tag"
            ><ha-icon .icon=${icon ?? "mdi:shopping"}></ha-icon>${this._t("shop")}</span
          >${[kid?.name, timeText(this.hass!, at)].filter(Boolean).join(" · ")}</small
        >
        <small
          >${this._t(
            failed ? "script_failed" : pending ? "wants_to_buy" : "bought_this",
          )}</small
        >
      </div>
      ${this._amount(price)}
      <div class="decide">
        <button
          class="no"
          title=${refund}
          aria-label="${refund}: ${title}"
          @click=${() => {
            this._sheet = { kind: "refund", id, title, price, kid, pending };
          }}
        >
          <ha-icon .icon=${pending ? "mdi:close-thick" : "mdi:undo-variant"}></ha-icon>
        </button>
        <button
          class="yes"
          aria-label="${this._t(pending ? "approve" : "redeemed")}: ${title}"
          @click=${() => decide(pending ? "approve_purchase" : "redeem_purchase")}
        >
          <ha-icon icon="mdi:check-bold"></ha-icon>${this._t(pending ? "approve" : "redeemed")}
        </button>
      </div>
    </article>`;
  }

  private _toggle(id: string): void {
    this._open = this._open === id ? undefined : id;
  }

  private _kid(kid: Kid) {
    const open = this._open === kid.id;
    return html`<div class="kid" style=${styleMap({ "--kid": kidColor(kid) })}>
      <div class="row colored">
        ${this._face(kid)}
        <span class="what">
          <span class="name"
            ><b>${kid.name}</b
            ><button
              class="edit"
              aria-label=${this._t("edit_child", { name: kid.name })}
              @click=${() => this._editChild(kid)}
            >
              <ha-icon icon="mdi:pencil"></ha-icon></button
          ></span>
          <small>${progressText(this._t, kid.progress) || this._t("no_tasks")}</small>
          ${progressMarks(this._t, kid.progress)}
        </span>
        <span class=${classMap({ balance: true, debt: kid.balance < 0 })}
          >${this._amount(number(kid.balance))}</span
        >
        <button
          class="open"
          aria-label=${kid.name}
          aria-expanded=${open}
          @click=${() => this._toggle(kid.id)}
        >
          <ha-icon class="chevron" icon="mdi:chevron-down"></ha-icon>
        </button>
      </div>
      ${open ? this._tasks(kid.tasks, kid) : nothing}
      <div class="controls">
        <button
          @click=${() => {
            this._sheet = { kind: "points", kid, points: 1, take: false };
          }}
        >
          <ha-icon icon="mdi:plus-minus-variant"></ha-icon>${this._view!.currency.name}
        </button>
      </div>
    </div>`;
  }

  protected _useTemplate(template: string, draft: TaskDraft): void {
    this._newTask();
    this._sheet = { ...(this._sheet as SheetOf<"new">), template, draft };
  }

  private _newTask(): void {
    const { children } = this._view!;
    this._sheet = {
      kind: "new",
      // With only one child there is little to choose.
      targets: children.length === 1 ? [children[0]!.device_id] : [],
      draft: NEW_TASK,
      notify: true,
    };
  }

  private _board(pool: Task[]) {
    const open = this._open === POOL;
    return html`<div class="kid board">
      <button
        class="row colored"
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
          ${this._icon(task.icon ?? NO_ICON, task.title)}
          <span class="what">
            <span>${task.title}</span>
            ${this._facts(task, kid)}
          </span>
          ${task.points
            ? this._amount(task.points_mode === "proposal" ? `${task.points}?` : task.points)
            : nothing}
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
      task.pool_until && !kid && this._t("until", { time: time(task.pool_until) }),
    ].filter(Boolean);
    // On the notice board itself everything is from there.
    const tag = task.kind === "pool" && !kid ? nothing : this._tag(task.kind);
    const goal = task.info
      ? html`<span class="tag"
          ><ha-icon icon="mdi:bullseye-arrow"></ha-icon>${this._t("info")}</span
        >`
      : nothing;
    return facts.length || goal !== nothing || tag !== nothing
      ? html`<small>${tag}${goal}${facts.join(" · ")}</small>`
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
        : html`<h4>${dayText(hass, this._t, entry.at)}</h4>`}${this._line(entry)}`,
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

  private _line(entry: LogEntry) {
    const kid = this._kidOf(entry.child_id);
    const bonus = this._t(entry.points < 0 ? "deduction" : "bonus");
    const outcome =
      entry.again === null ? undefined : this._t(entry.again ? "given_back" : "refused");
    const praise = entry.note ? this._t("feedback") : undefined;
    const status = {
      task: praise,
      request: praise,
      manual: entry.title ? bonus : undefined,
      penalty: this._t("missed"),
      missed: this._t("missed"),
      reversal: [this._t("taken_back"), outcome].filter(Boolean).join(", "),
      rejected: outcome ?? this._t("rejected"),
      purchase: this._t("purchase"),
      refund: this._t("refunded"),
    }[entry.type];
    const type = {
      task: "mdi:check-bold",
      request: "mdi:check-bold",
      manual: entry.points < 0 ? "mdi:minus-thick" : "mdi:gift",
      penalty: "mdi:clock-alert",
      missed: "mdi:clock-alert",
      reversal: "mdi:undo-variant",
      rejected: entry.again ? "mdi:replay" : "mdi:close-thick",
      purchase: "mdi:shopping",
      refund: "mdi:undo-variant",
    }[entry.type];
    const { purchase_id: bought, title } = entry;
    const good = entry.type === "purchase" || ["task", "request", "manual"].includes(entry.type) && entry.points >= 0;
    const tone = good ? "good" : entry.again ? "back" : "bad";
    const details = [status, entry.note].filter(Boolean).join(": ");
    return html`<div class="line" style=${this._tint(kid)}>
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
      ${entry.points
        ? html`<span class=${classMap({ minus: entry.points < 0 })}
            >${this._amount(signed(entry.points))}</span
          >`
        : nothing}
      ${entry.photo
        ? html`<button
            class="undo"
            aria-label=${this._t("photo_of", { title: title ?? "" })}
            title=${this._t("photo_of", { title: title ?? "" })}
            @click=${() => this._showPhoto(title ?? "", entry.photo!)}
          >
            <ha-icon icon="mdi:image"></ha-icon>
          </button>`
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
      ${bought && entry.status !== "refunded"
        ? html`<button
            class="undo"
            aria-label="${this._t("refund")}: ${title}"
            title=${this._t("refund")}
            @click=${() => {
              this._sheet = {
                kind: "refund",
                id: bought,
                title: title ?? "",
                price: -entry.points,
                kid,
                pending: entry.status === "pending",
              };
            }}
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

  protected _form(sheet: Sheet): [string, unknown] {
    return this._setupForm(sheet) ?? this._workForm(sheet);
  }

  private _workForm(sheet: Sheet): [string, unknown] {
    switch (sheet.kind) {
      case "points":
        return this._pointsForm(sheet);
      case "new":
        return this._newForm(sheet);
      case "task":
        return this._taskForm(sheet);
      case "photo":
        return [
          sheet.title,
          html`<kinderarbeit-photo
            class="full"
            .hass=${this.hass}
            .path=${sheet.path}
            .alt=${this._t("photo_of", { title: sheet.title })}
          ></kinderarbeit-photo>`,
        ];
      case "refund":
        return this._refundForm(sheet);
      default:
        return this._rejectForm(sheet as SheetOf<"reject">);
    }
  }

  private _pointsForm(sheet: SheetOf<"points">): [string, unknown] {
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
          >${this._t("why")}
          <input
            name="reason"
            maxlength="200"
            required
            pattern=".*\\S.*"
            placeholder=${this._t("example_reason")}
          />
        </label>
        <button class="solid">
          ${this._t("book")}
          ${this._amount(signed(sheet.take ? -sheet.points : sheet.points))}
        </button>`,
    ];
  }

  private _newForm(sheet: SheetOf<"new">): [string, unknown] {
    const { children, templates } = this._view!;
    const { targets, draft } = sheet;
    const set = (change: Partial<typeof sheet>) => {
      this._failure = undefined;
      this._sheet = { ...sheet, ...change };
    };
    const kids = targets.filter((target) => target !== POOL);
    return [
      this._t("task_for"),
      html`<div class="chips" role="group" aria-label=${this._t("whom")}>
          ${children.map((kid) =>
            this._choice(
              html`${this._face(kid)}${kid.name}`,
              targets.includes(kid.device_id),
              () => set({ targets: toggled(kids, kid.device_id) }),
            ),
          )}
          ${this._choice(
            html`${this._face()}${this._t("board")}`,
            targets.includes(POOL),
            () => set({ targets: targets.includes(POOL) ? [] : [POOL] }),
          )}
        </div>
        ${templates.length
          ? html`<h4>${this._t("from_template")}</h4>
              ${this._tagFilter(templates)}
              <div class="chips scroll">
                ${this._found(templates).map(({ key, tags: _tags, ...filled }) => {
                  const chosen = key === sheet.template;
                  return this._choice(
                    html`<ha-icon .icon=${filled.icon ?? NO_ICON}></ha-icon>${filled.title}`,
                    chosen,
                    () =>
                      set(
                        chosen
                          ? { template: undefined, draft: NEW_TASK }
                          : { template: key, draft: filled },
                      ),
                  );
                })}
              </div>`
          : nothing}
        ${this._taskFields(
          draft,
          (change) => set({ draft: { ...draft, ...change } }),
          { after: this._shared(targets), board: targets.includes(POOL) ? "yes" : "no" },
        )}
        ${this._check("notify_child", sheet.notify, (notify) => set({ notify }))}
        <button class="solid">${this._t("create")}</button>`,
    ];
  }

  private _taskForm(sheet: SheetOf<"task">): [string, unknown] {
    const { task, kid, notify = true } = sheet;
    const missed = task.lock_reason === "missed";
    const others = this._view!.children.filter((other) => other.id !== kid?.id);
    const assign = (target: Record<string, unknown>) =>
      this._finish("assign_task", { task_id: task.id, notify, ...target });
    return [
      task.title,
      html`${task.description ? markdown(task.description) : nothing}
        ${this._facts(task, kid)}
        ${missed
          ? html`<label
                >${this._t("again_until")}<input type="time" name="deadline" required
              /></label>
              <button class="solid">${this._t("reopen")}</button>`
          : html`${kid && !task.lock_reason && !task.info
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
                ${kid
                  ? html`<button
                      type="button"
                      class="chip"
                      @click=${() => assign({ pool: true })}
                    >
                      ${this._face()}${this._t("board")}
                    </button>`
                  : nothing}
              </div>
              ${this._check("notify_child", notify, (on) => {
                this._sheet = { ...sheet, notify: on };
              })}`}
        <button type="button" class="wide danger" @click=${() => this._delete(task)}>
          <ha-icon icon="mdi:delete"></ha-icon>${this._t("delete")}
        </button>`,
    ];
  }

  private _refundForm(sheet: SheetOf<"refund">): [string, unknown] {
    const { title, price, kid, pending } = sheet;
    return [
      this._t(pending ? "reject_final_title" : "refund_title", { title }),
      html`<p>
          ${this._t("refund_hint", {
            name: kid?.name ?? "",
            n: amount(price, this._view!.currency),
          })}
        </p>
        <label>${this._t("reason")}<input name="reason" maxlength="200" /></label>
        <button class="solid danger">${this._t(pending ? "reject" : "refund")}</button>`,
    ];
  }

  private _rejectForm(sheet: SheetOf<"reject">): [string, unknown] {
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

