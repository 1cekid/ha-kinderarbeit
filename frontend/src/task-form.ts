import { type PropertyDeclarations, html, nothing } from "lit";
import { live } from "lit/directives/live.js";
import { FIRST_ICON, GrownUpCard } from "./grown-up-card";
import { statusBar, uploadReference } from "./photo";
import type { ActionField } from "./ha";
import type { ParentView, Script, TaskDraft } from "./view";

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
  repeatable: false,
  photo: false,
  reference: null,
  show_reference: false,
  info: false,
  approval: "parent",
  script: null,
  script_data: {},
  max_rejections: 2,
  claim_timeout: null,
  available_from: null,
  deadline: null,
  depends_on: [],
};

export const toggled = <T>(list: T[], item: T) =>
  list.includes(item) ? list.filter((other) => other !== item) : [...list, item];

/** What every script gets with something that was handed in. */
const SUBMISSION = new Set([
  "submission",
  "submission_id",
  "task_id",
  "template_key",
  "title",
  "description",
  "child",
  "device_id",
  "person",
  "text",
  "photo",
  "photo_media",
  "reference",
  "points",
  "proposed_points",
  "mandatory",
  "deadline",
  "automatic",
  "attempt",
]);

/** Leave out what is empty. */
function filled(data: Record<string, unknown>): Record<string, unknown> {
  return Object.fromEntries(
    Object.entries(data).filter(([, value]) => value != null && value !== ""),
  );
}

/** A script, and what it is started with. */
type Start = Pick<TaskDraft, "script" | "script_data">;

interface Surroundings {
  /** What may have to be done first. */
  after: { key: string; title: string }[];
  /** It goes to the notice board. */
  pool: boolean;
  /** Show the time to do it once taken. */
  timeout: boolean;
}

/** A card that edits tasks: templates, or the tasks themselves. */
export abstract class TaskFormCard<
  V extends { currency: ParentView["currency"]; children: unknown[]; scripts: Script[] },
  S extends { kind: string },
> extends GrownUpCard<V, S> {
  static override properties: PropertyDeclarations = {
    _loading: { state: true },
  };

  /** A reference is on its way. */
  private _loading = false;
  /** Changes the draft as it is now, not as it was when an upload began. */
  private _change?: (change: Partial<TaskDraft>) => void;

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
      points: draft.points,
      points_mode: proposal ? "proposal" : "fixed",
      max_points: proposal ? draft.max_points : null,
      penalty: draft.mandatory ? draft.penalty : 0,
      info: draft.info,
      approval: draft.approval,
      script,
      script_data: script ? draft.script_data : {},
      max_rejections: draft.max_rejections,
      claim_timeout: draft.claim_timeout,
      repeatable: draft.repeatable && !draft.info,
      photo,
      reference: photo ? draft.reference : null,
      show_reference: photo && !!draft.reference && draft.show_reference,
      available_from: draft.available_from,
      deadline: draft.deadline,
      // Without the child there is no photo.
      on_deadline: draft.deadline && !photo && !draft.info ? draft.on_deadline : "miss",
      depends_on: draft.depends_on,
    };
  }

  protected _taskFields(
    draft: TaskDraft,
    set: (change: Partial<TaskDraft>) => void,
    { after, pool, timeout }: Surroundings,
  ) {
    this._change = set;
    const typed = (event: Event) => (event.target as HTMLInputElement).value;
    // On the notice board, somebody has to do it.
    const info = draft.info && !pool;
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
        <input
          name="description"
          .value=${live(draft.description ?? "")}
          @input=${(event: Event) => set({ description: typed(event) })}
        />
      </label>
      ${this._iconPicker(draft.icon, (icon) => set({ icon }))}
      ${pool ? nothing : this._check("info", draft.info, (on) => set({ info: on }))}
      <h4>${this._t("who_decides")}</h4>
      ${info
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
        : this._number("max_points", draft.max_points, (max_points) => set({ max_points }))}
      <div class="pair">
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
      ${draft.deadline && !draft.photo && !info
        ? html`<h4>${this._t("on_deadline")}</h4>
            <div class="chips">
              ${(["miss", "submit", "approve"] as const).map((end) =>
                this._choice(this._t(`deadline_${end}`), end === draft.on_deadline, () =>
                  set({ on_deadline: end }),
                ),
              )}
            </div>`
        : nothing}
      ${this._check("mandatory", draft.mandatory, (mandatory) => set({ mandatory }))}
      ${draft.mandatory
        ? html`<h4>${this._t("penalty")}</h4>
            ${this._stepper(draft.penalty, 0, (penalty) => set({ penalty }))}`
        : nothing}
      ${info ? nothing : this._check("photo", draft.photo, (photo) => set({ photo }))}
      ${draft.photo && !info ? this._reference(draft) : nothing}
      ${this._approvalFields(draft, set)}
      ${pool || info
        ? nothing
        : html`<label class="check"
            ><input
              type="checkbox"
              name="repeatable"
              .checked=${live(draft.repeatable)}
              @change=${(event: Event) =>
                set({ repeatable: (event.target as HTMLInputElement).checked })}
            />${this._t("repeatable")}</label
          >`}
      ${after.length && !pool
        ? html`<h4>${this._t("after")}</h4>
            <div class="chips scroll">
              ${after.map(({ key, title }) =>
                this._choice(title, draft.depends_on.includes(key), () =>
                  set({ depends_on: toggled(draft.depends_on, key) }),
                ),
              )}
            </div>`
        : nothing}
      ${timeout
        ? this._number(
            "claim_timeout",
            draft.claim_timeout && draft.claim_timeout / 60,
            (minutes) => set({ claim_timeout: minutes && Math.round(minutes * 60) }),
            this._t("no_limit"),
          )
        : nothing}`;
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
    void this.updateComplete.then(() =>
      this.renderRoot.querySelector("ha-form")?.scrollIntoView({ block: "center" }),
    );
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
    const names = Object.keys(fields);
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
    name: "max_points" | "claim_timeout" | "max_rejections",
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
