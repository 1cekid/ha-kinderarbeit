import { type PropertyDeclarations, html, nothing } from "lit";
import { live } from "lit/directives/live.js";
import { FIRST_ICON, GrownUpCard } from "./grown-up-card";
import { amount } from "./format";
import { statusBar, uploadReference } from "./photo";
import type { ActionField } from "./ha";
import type { Template, ParentView, Script, TaskDraft } from "./view";

export const NEW_TASK: TaskDraft = {
  title: "",
  description: null,
  icon: FIRST_ICON,
  mandatory: false,
  points: 1,
  points_mode: "fixed",
  max_points: null,
  penalty: 0,
  on_deadline: "miss",
  photo: false,
  photo_hint: null,
  reference: null,
  show_reference: false,
  info: false,
  approval: "parent",
  script: null,
  script_data: {},
  max_rejections: 2,
  after_approval: false,
  pool_time: null,
  claim_timeout: null,
  available_from: null,
  deadline: null,
  depends_on: [],
};

/** All tags in use, in alphabetical order. */
export const allTags = (templates: Template[]) =>
  [...new Set(templates.flatMap(({ tags }) => tags))].sort((a, b) => a.localeCompare(b));

const hasTag = ({ tags }: Template, tag: string) => (tag ? tags.includes(tag) : !tags.length);

export const toggled = <T>(list: T[], item: T) =>
  list.includes(item) ? list.filter((other) => other !== item) : [...list, item];

/** What every script gets with something that was handed in. */
const SUBMISSION = new Set(["submission"]);

/** What is missing has to be seen. The event doesn't bubble. */
const OPEN = {
  handleEvent: (event: Event) => {
    (event.currentTarget as HTMLDetailsElement).open = true;
  },
  capture: true,
};

/** Leave out what is empty. */
function filled(data: Record<string, unknown>): Record<string, unknown> {
  return Object.fromEntries(
    Object.entries(data).filter(([, value]) => value != null && value !== ""),
  );
}

/** A script, and what it is started with. */
type Start = Pick<TaskDraft, "script" | "script_data">;

interface Surroundings {
  /** More that belongs to the title. */
  head?: unknown;
  /** What may have to be done first. */
  after: { key: string; title: string }[];
  /** It goes to the notice board; a template may be used for that, too. */
  board: "yes" | "no" | "maybe";
}

/** A card that edits tasks: templates, or the tasks themselves. */
export abstract class TaskFormCard<
  V extends { currency: ParentView["currency"]; children: unknown[]; scripts: Script[] },
  S extends { kind: string },
> extends GrownUpCard<V, S> {
  static override properties: PropertyDeclarations = {
    _looking: { state: true },
    _loading: { state: true },
  };

  /** A reference is on its way. */
  private _loading = false;
  /** Changes the draft as it is now, not as it was when an upload began. */
  private _change?: (change: Partial<TaskDraft>) => void;

  /** The tags somebody looks for; an empty one stands for templates without any. */
  protected _looking: string[] = [];

  /** The tags looked for that are still there. */
  private _wanted(templates: Template[]): string[] {
    return this._looking.filter((tag) => templates.some((template) => hasTag(template, tag)));
  }

  /** Templates with any of the tags looked for. */
  protected _found(templates: Template[]): Template[] {
    const wanted = this._wanted(templates);
    return wanted.length
      ? templates.filter((template) => wanted.some((tag) => hasTag(template, tag)))
      : templates;
  }

  /** What to look for, as soon as there are tags. */
  protected _tagFilter(templates: Template[]) {
    const tags = allTags(templates);
    if (!tags.length) return nothing;
    const wanted = this._wanted(templates);
    if (templates.some((template) => hasTag(template, ""))) tags.push("");
    return html`<div class="chips tags filter" role="group" aria-label=${this._t("filter_tags")}>
      ${tags.map((tag) =>
        this._choice(
          html`${tag || this._t("untagged")}
            <small>${templates.filter((template) => hasTag(template, tag)).length}</small>`,
          wanted.includes(tag),
          () => {
            this._looking = toggled(wanted, tag);
          },
        ),
      )}
    </div>`;
  }

  /** What an action needs to know; `null` empties a field. */
  protected _taskData(draft: TaskDraft): Record<string, unknown> {
    // What happens by itself needs nothing from the child.
    const photo = draft.photo && !draft.info;
    const proposal = draft.points_mode === "proposal" && !draft.info;
    const script = draft.approval === "automatic" ? draft.script : null;
    return {
      title: draft.title.trim(),
      description: draft.description?.trim() || null,
      icon: draft.icon,
      mandatory: draft.mandatory,
      // Nobody can start with more than is allowed.
      points:
        proposal && draft.max_points
          ? Math.min(draft.points, draft.max_points)
          : draft.points,
      points_mode: proposal ? "proposal" : "fixed",
      max_points: proposal ? draft.max_points : null,
      penalty: draft.mandatory ? draft.penalty : 0,
      info: draft.info,
      approval: draft.approval,
      script,
      script_data: script ? draft.script_data : {},
      max_rejections: draft.max_rejections,
      pool_time: draft.pool_time,
      claim_timeout: draft.claim_timeout,
      photo,
      photo_hint: (photo && draft.photo_hint?.trim()) || null,
      reference: photo ? draft.reference : null,
      show_reference: photo && !!draft.reference && draft.show_reference,
      available_from: draft.available_from,
      deadline: draft.deadline,
      // Without the child there is no photo.
      on_deadline: draft.deadline && !photo ? draft.on_deadline : "miss",
      depends_on: draft.depends_on,
      after_approval: draft.after_approval,
    };
  }

  protected _taskFields(
    draft: TaskDraft,
    set: (change: Partial<TaskDraft>) => void,
    { after, board, head = nothing }: Surroundings,
  ) {
    const pool = board === "yes";
    this._change = set;
    const typed = (event: Event) => (event.target as HTMLInputElement).value;
    // On the notice board, somebody has to do it.
    const info = draft.info && !pool;
    const { currency } = this._view!;
    const worth = (points: number) => amount(points, currency);
    const minutes = (seconds: number) => this._t("minutes", { n: Math.round(seconds / 60) });
    return html`<label
        >${this._t("title")}
        <input
          name="title"
          maxlength="100"
          required
          pattern=".*\\S.*"
          .value=${live(draft.title)}
          @input=${(event: Event) => set({ title: typed(event) })}
        />
      </label>
      <label
        >${this._t("description")}
        <textarea
          name="description"
          rows="3"
          .value=${live(draft.description ?? "")}
          @input=${(event: Event) => set({ description: typed(event) })}
        ></textarea>
        <small>${this._t("markdown_hint")}</small>
      </label>
      ${this._iconPicker(draft.icon, (icon) => set({ icon }))} ${head}
      ${this._part(
        "part_duty",
        "mdi:exclamation-thick",
        draft.mandatory
          ? [
              this._t("yes"),
              draft.penalty && this._t("or_else", { points: worth(-draft.penalty) }),
            ]
          : [this._t("no")],
        html`${this._check("mandatory", draft.mandatory, (mandatory) => set({ mandatory }))}
        ${draft.mandatory
          ? html`<h4>${this._t("penalty")}</h4>
              ${this._stepper(draft.penalty, 0, (penalty) => set({ penalty }))}`
          : nothing}`,
      )}
      ${this._part(
        "who_decides",
        currency.icon,
        info || draft.points_mode === "fixed"
          ? [draft.points ? worth(draft.points) : this._t("none")]
          : [
              this._t("proposal"),
              draft.points > 0 && this._t("starts_at", { points: worth(draft.points) }),
              draft.max_points && this._t("up_to", { points: worth(draft.max_points) }),
            ],
        html`${info
        ? nothing
        : html`<div class="chips two">
            ${(["fixed", "proposal"] as const).map((mode) =>
              this._choice(this._t(mode), mode === draft.points_mode, () =>
                set({ points_mode: mode }),
              ),
            )}
          </div>`}
      ${info || draft.points_mode === "fixed"
        ? this._stepper(draft.points, 0, (points) => set({ points }))
        : html`<h4>${this._t("start_points")}</h4>
            ${this._stepper(draft.points, 0, (points) => set({ points }))}
            <small>${this._t("start_points_hint")}</small>
            ${this._number("max_points", draft.max_points, (max_points) =>
              set({ max_points }),
            )}`}`,
      )}
      ${pool
        ? nothing
        : this._part(
            "part_times",
            "mdi:clock-outline",
            this._times(draft, info, after),
            this._whenFields(draft, set, info, after),
          )}
      ${board === "no"
        ? nothing
        : this._part(
            "board",
            "mdi:bulletin-board",
            [
              draft.pool_time && this._t("hangs", { time: minutes(draft.pool_time) }),
              draft.claim_timeout &&
                this._t("time_left", { time: minutes(draft.claim_timeout) }),
            ],
            this._boardFields(draft, set),
            this._t("no_limit"),
          )}
      ${this._part(
        "part_approval",
        "mdi:account-check",
        [
          this._t(`approval_${draft.approval}`),
          draft.approval === "automatic" &&
            this._view!.scripts.find(({ entity_id: id }) => id === draft.script)?.name,
        ],
        this._approvalFields(draft, set),
      )}
      ${info
        ? nothing
        : this._part(
            "part_photo",
            "mdi:camera",
            draft.photo
              ? [
                  this._t("needed"),
                  draft.photo_hint?.trim() && this._t("with_hint"),
                  draft.reference && this._t("with_reference"),
                ]
              : [this._t("not_needed")],
            html`${this._check("photo", draft.photo, (photo) => set({ photo }))}
            ${draft.photo
              ? html`${this._photoHint(draft, set)}${this._reference(draft)}`
              : nothing}`,
          )}`;
  }

  /** A part of the form that says in short what it holds, and opens with a tap. */
  private _part(
    title: "part_duty" | "who_decides" | "part_times" | "board" | "part_approval" | "part_photo",
    icon: string,
    summary: unknown[],
    content: unknown,
    empty = "",
  ) {
    return html`<details @invalid=${OPEN}>
      <summary>
        <ha-icon .icon=${icon}></ha-icon>
        <span class="what"
          ><b>${this._t(title)}</b
          ><small>${summary.filter(Boolean).join(" · ") || empty}</small></span
        >
        <ha-icon class="chevron" icon="mdi:chevron-down"></ha-icon>
      </summary>
      <div class="part">${content}</div>
    </details>`;
  }

  /** When it can be done, in short. */
  private _times(draft: TaskDraft, info: boolean, after: Surroundings["after"]): string[] {
    const first = after.filter(({ key }) => draft.depends_on.includes(key));
    const facts = [
      info && this._t("info"),
      draft.available_from && this._t("from", { time: draft.available_from.slice(0, 5) }),
      draft.deadline && this._t("until", { time: draft.deadline.slice(0, 5) }),
      first.length > 0 && this._t("first", { titles: first.map(({ title }) => title).join(", ") }),
    ].filter((fact) => typeof fact === "string");
    return facts.length ? facts : [this._t("any_time")];
  }

  /** When it can be done, and what comes first. */
  private _whenFields(
    draft: TaskDraft,
    set: (change: Partial<TaskDraft>) => void,
    info: boolean,
    after: Surroundings["after"],
  ) {
    const label = this._t("after");
    return html`<div class="pair">
        ${this._time("from", draft.available_from, (available_from) =>
          set({ available_from }),
        )}
        ${this._time(
          "until",
          draft.deadline,
          (deadline) => set({ deadline }),
          info ? this._t("info_time") : undefined,
        )}
      </div>
      ${this._explain("from", "until")}
      ${draft.deadline && (info || !draft.photo)
        ? html`<h4>${this._t("on_deadline")}</h4>
            <div class="chips two">
              ${(["miss", "submit"] as const).map((end) =>
                this._choice(this._t(`deadline_${end}`), end === draft.on_deadline, () =>
                  set({ on_deadline: end }),
                ),
              )}
            </div>`
        : nothing}
      ${this._check("info", draft.info, (on) =>
        set({ info: on, on_deadline: on ? "submit" : "miss" }),
      )}
      ${after.length
        ? html`<div class="head">
              <h4>${label}</h4>
              ${this._helpFor("after", label)}
            </div>
            ${this._explain("after")}
            <div class="chips scroll">
              ${after.map(({ key, title }) =>
                this._choice(title, draft.depends_on.includes(key), () =>
                  set({ depends_on: toggled(draft.depends_on, key) }),
                ),
              )}
            </div>
            ${draft.depends_on.length
              ? html`<div class="chips two">
                  ${([false, true] as const).map((approved) =>
                    this._choice(
                      this._t(approved ? "after_approved" : "after_handed_in"),
                      approved === draft.after_approval,
                      () => set({ after_approval: approved }),
                    ),
                  )}
                </div>`
              : nothing}`
        : nothing}`;
  }

  /** The notice board has times of its own. */
  private _boardFields(
    draft: TaskDraft,
    set: (change: Partial<TaskDraft>) => void,
  ) {
    const minutes = (name: "pool_time" | "claim_timeout") =>
      this._number(
        name,
        draft[name] && draft[name] / 60,
        (value) => set({ [name]: value && Math.round(value * 60) }),
        this._t("no_limit"),
      );
    return html`<div class="head">
        <small>${this._t("board_times_hint")}</small>
        ${this._helpFor("board_times", this._t("board"))}
      </div>
      ${this._explain("board_times")}
      <div class="pair">${minutes("pool_time")}${minutes("claim_timeout")}</div>`;
  }

  private _photoHint(draft: TaskDraft, set: (change: Partial<TaskDraft>) => void) {
    const label = this._t("photo_hint");
    return html`<div class="field">
        <span class="head"
          ><label for="photo_hint">${label}</label>${this._helpFor("photo_hint", label)}</span
        >
        <input
          id="photo_hint"
          placeholder=${this._t("example_photo_hint")}
          .value=${live(draft.photo_hint ?? "")}
          @input=${(event: Event) =>
            set({ photo_hint: (event.target as HTMLInputElement).value })}
        />
      </div>
      ${this._explain("photo_hint")}`;
  }

  /** Who decides whether it was done. */
  private _approvalFields(draft: TaskDraft, set: (change: Partial<TaskDraft>) => void) {
    const label = this._t("who_approves");
    return html`<div class="head">
        <h4>${label}</h4>
        ${this._helpFor("who_approves", label)}
      </div>
      ${this._explain("who_approves")}
      <div class="chips" role="group" aria-label=${label}>
        ${(["parent", "automatic", "none"] as const).map((approval) =>
          this._choice(this._t(`approval_${approval}`), approval === draft.approval, () =>
            set({ approval }),
          ),
        )}
      </div>
      ${draft.approval === "automatic"
        ? html`${this._scriptChoice(draft, SUBMISSION, "check_script", "own_automation", set)}
            ${this._number(
              "max_rejections",
              draft.max_rejections,
              (max_rejections) => set({ max_rejections }),
              this._t("no_limit"),
            )}
            <small>${this._t("max_rejections_hint")}</small>`
        : nothing}`;
  }

  /** What a script can be started with. */
  private _scriptFields(script: string | null): Record<string, ActionField> {
    const action = this._view!.scripts.find(({ entity_id: id }) => id === script)?.action;
    return (action && this.hass!.services?.script?.[action]?.fields) || {};
  }

  /** Whether a task can be saved like this. */
  protected _ready(draft: TaskDraft): boolean {
    return draft.approval !== "automatic" || this._complete(draft);
  }

  /** Whether a script has all it needs; shows what is missing. */
  protected _complete({ script, script_data: data }: Start, known = SUBMISSION): boolean {
    this._missing = Object.entries(this._scriptFields(script))
      .filter(([key, { required }]) => required && !(key in data) && !known.has(key))
      .map(([key]) => key);
    if (!this._missing.length) return true;
    void this.updateComplete.then(() => {
      const form = this.renderRoot.querySelector("ha-form");
      const part = form?.closest("details");
      if (part) part.open = true;
      form?.scrollIntoView({ block: "center" });
    });
    return false;
  }

  /** A script to choose, and what to start it with besides what is `known`. */
  protected _scriptChoice(
    { script, script_data: data }: Start,
    known: Set<string>,
    topic: "script" | "check_script",
    none: "no_script" | "own_automation",
    set: (change: Partial<Start>) => void,
  ) {
    const { scripts } = this._view!;
    // One that is gone still has to be seen.
    const choices =
      script && !scripts.some(({ entity_id: id }) => id === script)
        ? [{ entity_id: script, name: script, action: "" }, ...scripts]
        : scripts;
    const label = this._t("script");
    const fields = this._scriptFields(script);
    // Nobody can type in what was handed in.
    const names = Object.keys(fields).filter((name) => name !== "submission");
    return html`<div class="field">
        <span class="head"
          ><label for="script">${label}</label>${this._helpFor(topic, label)}</span
        >
        <select
          id="script"
          @change=${(event: Event) => {
            const chosen = (event.target as HTMLSelectElement).value || null;
            const defaults = Object.entries(this._scriptFields(chosen)).map(
              ([key, field]) => [key, field.default],
            );
            set({ script: chosen, script_data: filled(Object.fromEntries(defaults)) });
          }}
        >
          <option value="" ?selected=${!script}>${this._t(none)}</option>
          ${choices.map(
            ({ entity_id: id, name }) =>
              html`<option value=${id} ?selected=${id === script}>${name}</option>`,
          )}
        </select>
      </div>
      ${this._explain(topic)}
      ${names.length
        ? html`<ha-form
            .hass=${this.hass}
            .data=${data}
            .schema=${names.map((name) => ({
              name,
              required: !!fields[name].required && !known.has(name),
              selector: fields[name].selector ?? { text: {} },
            }))}
            .error=${Object.fromEntries(
              this._missing
                .filter((name) => !(name in data))
                .map((name) => [name, this._t("required")]),
            )}
            .computeLabel=${({ name }: { name: string }) => fields[name]?.name || name}
            .computeHelper=${({ name }: { name: string }) =>
              [fields[name]?.description, known.has(name) && this._t("filled_in")]
                .filter(Boolean)
                .join(" ")}
            @value-changed=${(event: CustomEvent<{ value: Record<string, unknown> }>) => {
              event.stopPropagation();
              set({ script_data: filled(event.detail.value) });
            }}
          ></ha-form>`
        : nothing}`;
  }

  /** What it looks like when it is done, for an AI to compare. */
  private _reference({ reference, show_reference }: TaskDraft) {
    const label = this._t("reference");
    return html`<div class="head">
        <h4>${label}</h4>
        ${this._helpFor("reference", label)}
      </div>
      ${this._explain("reference")}
      <div class="photo" aria-busy=${this._loading}>
        ${reference
          ? html`<kinderarbeit-photo
              class="reference"
              .hass=${this.hass}
              .path=${reference}
              .alt=${label}
            ></kinderarbeit-photo>`
          : nothing}
        <div class="chips">
          <label class="chip"
            ><input type="file" accept="image/*" @change=${this._loadReference} /><ha-icon
              icon="mdi:camera"
            ></ha-icon
            >${this._t("choose_photo")}</label
          >
          ${reference
            ? html`<button
                type="button"
                class="chip"
                @click=${() => this._change?.({ reference: null })}
              >
                ${this._t("remove")}
              </button>`
            : nothing}
        </div>
      </div>
      ${this._loading ? statusBar(this._t("photo_loading")) : nothing}
      ${reference
        ? this._check("show_reference", show_reference, (on) =>
            this._change?.({ show_reference: on }),
          )
        : nothing}`;
  }

  private async _loadReference(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file || this._loading) return;
    this._loading = true;
    this._failure = undefined;
    // Saving now would leave it out.
    input.setCustomValidity(this._t("still_loading"));
    try {
      const reference = await uploadReference(this.hass!, file);
      // The dialog may have been closed in the meantime.
      if (input.isConnected) this._change?.({ reference });
    } catch {
      if (input.isConnected) this._failure = this._t("photo_failed");
    } finally {
      this._loading = false;
      input.setCustomValidity("");
      // So the same photo can be chosen again.
      input.value = "";
    }
  }

  private _number(
    name: "max_points" | "pool_time" | "claim_timeout" | "max_rejections",
    value: number | null,
    set: (value: number | null) => void,
    empty = "",
  ) {
    return html`<label
      >${this._t(name)}
      <input
        class="number"
        type="number"
        inputmode="numeric"
        min="1"
        name=${name}
        placeholder=${empty}
        .value=${live(value?.toString() ?? "")}
        @input=${(event: Event) =>
          set(Number((event.target as HTMLInputElement).value) || null)}
      />
    </label>`;
  }
}
