import { type PropertyDeclarations, html, nothing } from "lit";
import { live } from "lit/directives/live.js";
import { FIRST_ICON, GrownUpCard } from "./grown-up-card";
import { uploadReference } from "./photo";
import type { ParentView, TaskDraft } from "./view";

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
  approval: "parent",
  claim_timeout: null,
  available_from: null,
  deadline: null,
  depends_on: [],
};

export const toggled = <T>(list: T[], item: T) =>
  list.includes(item) ? list.filter((other) => other !== item) : [...list, item];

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
  V extends { currency: ParentView["currency"]; children: unknown[] },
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
    return {
      title: draft.title.trim(),
      description: draft.description?.trim() || null,
      icon: draft.icon,
      mandatory: draft.mandatory,
      points: draft.points,
      points_mode: draft.points_mode,
      max_points: draft.points_mode === "proposal" ? draft.max_points : null,
      penalty: draft.mandatory ? draft.penalty : 0,
      approval: draft.approval,
      claim_timeout: draft.claim_timeout,
      repeatable: draft.repeatable,
      photo: draft.photo,
      reference: draft.photo ? draft.reference : null,
      show_reference: draft.photo && !!draft.reference && draft.show_reference,
      available_from: draft.available_from,
      deadline: draft.deadline,
      // Without the child there is no photo.
      on_deadline: draft.deadline && !draft.photo ? draft.on_deadline : "miss",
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
      <h4>${this._t("who_decides")}</h4>
      <div class="chips two">
        ${(["fixed", "proposal"] as const).map((mode) =>
          this._choice(this._t(mode), mode === draft.points_mode, () =>
            set({ points_mode: mode }),
          ),
        )}
      </div>
      ${draft.points_mode === "fixed"
        ? this._stepper(draft.points, 0, (points) => set({ points }))
        : this._number("max_points", draft.max_points, (max_points) => set({ max_points }))}
      <div class="pair">
        ${this._time("from", draft.available_from, (available_from) =>
          set({ available_from }),
        )}
        ${this._time("until", draft.deadline, (deadline) => set({ deadline }))}
      </div>
      ${this._explain("from", "until")}
      ${draft.deadline && !draft.photo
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
      ${this._check("photo", draft.photo, (photo) => set({ photo }))}
      ${draft.photo ? this._reference(draft) : nothing}
      ${this._check("approval", draft.approval !== "none", (on) =>
        set({ approval: on ? "parent" : "none" }),
      )}
      ${draft.approval === "none"
        ? nothing
        : this._check("notify_parents", draft.approval === "parent", (on) =>
            set({ approval: on ? "parent" : "automatic" }),
          )}
      ${pool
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
    name: "max_points" | "claim_timeout",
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
