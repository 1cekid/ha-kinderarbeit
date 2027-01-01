import { html, nothing } from "lit";
import { live } from "lit/directives/live.js";
import { repeat } from "lit/directives/repeat.js";
import { confetti } from "./confetti";
import { KID_COLORS, kidColor, number, signed, timeText } from "./format";
import { errorText, iconPath, showToast } from "./ha";
import { uploadFace } from "./photo";
import { playDone } from "./sound";
import type { ChildDraft, Sheet, SheetOf } from "./sheet";
import { NEW_TASK, TaskFormCard, allTags, toggled } from "./task-form";
import type { Booking, Child, ParentView, Settings, TaskDraft } from "./view";

const SOUNDS = [
  "cannon",
  "fanfare",
  "level_up",
  "cash_register",
  "applause",
  "magic",
  "chime",
  "none",
] as const;
const CONFETTI = ["paper", "stars", "currency", "fireworks", "balloons", "none"] as const;
const NO_ICON = "mdi:clipboard-check-outline";
const FIRST_REWARD = "mdi:gift";
/** What every script gets with a purchase. */
const PURCHASE = new Set([
  "child",
  "device_id",
  "price",
  "purchase_id",
  "quantity",
  "reward",
  "reward_id",
]);

const NOTICES = ["new_task", "unlocked", "reminder", "missed", "feedback", "pool"] as const;
const NEW_CHILD: ChildDraft = {
  name: "",
  color: null,
  icon: null,
  picture: null,
  person: null,
  sound: "cannon",
  confetti: "paper",
  notify: null,
  notices: [...NOTICES],
};
const LETTERS: Record<string, string> = { ä: "ae", ö: "oe", ü: "ue", ß: "ss" };

/** A key for automations that nothing else has yet, like `zaehne_putzen`. */
function newKey(name: string, others: { key: string }[]): string {
  const slug =
    name
      .toLowerCase()
      .replace(/[äöüß]/g, (letter) => LETTERS[letter]!)
      .normalize("NFD")
      .replace(/[^a-z0-9\s_-]/g, "")
      .trim()
      .replace(/[\s_-]+/g, "_")
      .replace(/^_|_$/g, "") || "x";
  let key = slug;
  for (let i = 2; others.some((other) => other.key === key); i++) key = `${slug}_${i}`;
  return key;
}

const shortTime = (time: string | null) => time?.slice(0, 5) ?? "";

/** The part of the parents' card that sets everything up. */
export abstract class SetupCard extends TaskFormCard<ParentView, Sheet> {
  static override properties = {
    ...TaskFormCard.properties,
    _uploading: { state: true },
  };

  private _uploading = false;

  /** Start a task with what a template says. */
  protected abstract _useTemplate(key: string, draft: TaskDraft): void;

  // Actions

  private _deleteLater(
    title: string,
    warning: string,
    action: string,
    data: Record<string, unknown>,
  ): void {
    this._sheet = { kind: "delete", title, warning, action, data };
  }

  private async _showLedger(child: Child): Promise<void> {
    this._sheet = { kind: "ledger", child };
    const result = await this._call<{ balance: number; entries: Booking[] }>(
      "get_ledger",
      { device_id: child.device_id, limit: 200 },
      true,
    );
    // It may have been closed in the meantime.
    if (result?.response && this._sheet?.kind === "ledger")
      this._sheet = { kind: "ledger", child, ...result.response };
  }

  protected _editChild(child?: Child): void {
    this._sheet = { kind: "child", child, draft: child ?? NEW_CHILD };
  }

  /** The settings aren't part of the view, because they are rarely needed. */
  protected _openSettings(): void {
    void this._once(async () => {
      try {
        const { settings, users, notify_targets: targets } =
          await this.hass!.connection.sendMessagePromise<{
            settings: Settings;
            users: { id: string; name: string }[];
            notify_targets: string[];
          }>({ type: "kinderarbeit/get_settings" });
        this._sheet = { kind: "settings", draft: settings, users, targets };
      } catch (err) {
        showToast(this, errorText(err));
      }
    });
  }

  private _saveSettings(settings: Settings): void {
    void this._once(async () => {
      this._failure = undefined;
      try {
        await this.hass!.connection.sendMessagePromise({
          type: "kinderarbeit/save_settings",
          settings,
        });
        this._close();
      } catch (err) {
        this._failure = errorText(err);
      }
    });
  }

  private async _upload(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file || this._uploading) return;
    const { child } = this._sheet as SheetOf<"child">;
    this._uploading = true;
    this._failure = undefined;
    try {
      const picture = await uploadFace(this.hass!, file);
      const sheet = this._sheet;
      if (sheet?.kind === "child" && sheet.child === child)
        this._sheet = { ...sheet, draft: { ...sheet.draft, picture, icon: null } };
    } catch {
      if (this._sheet) this._failure = this._t("photo_failed");
    } finally {
      this._uploading = false;
      // So the same photo can be chosen again.
      input.value = "";
    }
  }

  /** Save what was set up; returns false if the dialog is about something else. */
  protected _submitSetup(sheet: Sheet): boolean {
    if (sheet.kind === "child") {
      if (this._uploading) return true;
      const { child, draft } = sheet;
      const { name, person, color, icon, picture, sound, confetti, notify, notices } = draft;
      this._finish("save_child", {
        name: name.trim(),
        color,
        icon,
        picture,
        sound,
        confetti,
        notify,
        notices,
        ...(child && { device_id: child.device_id }),
        // A person that was deleted since then would be refused.
        ...(person !== (child?.person ?? null) && { person }),
      });
    } else if (sheet.kind === "template") {
      const { template, draft } = sheet;
      if (!this._ready(draft)) return true;
      this._finish("save_template", {
        template: template?.key ?? newKey(draft.title, this._view!.templates),
        ...this._taskData(draft),
        // Whoever typed one and forgot to add it wants it, too.
        tags: this._withTag(sheet.tags, sheet.tag),
      });
    } else if (sheet.kind === "reward") {
      const { reward, draft } = sheet;
      if (!this._complete(draft, PURCHASE)) return true;
      this._finish("save_reward", {
        ...(reward && { reward_id: reward.id }),
        title: draft.title.trim(),
        description: draft.description?.trim() || null,
        icon: draft.icon,
        price: draft.price,
        max_quantity: draft.max_quantity,
        script: draft.script,
        script_data: draft.script_data,
        approval: draft.approval,
        device_id: this._view!.children
          .filter(({ id }) => draft.children.includes(id))
          .map((child) => child.device_id),
      });
    } else if (sheet.kind === "settings") this._saveSettings(sheet.draft);
    else if (sheet.kind === "delete") this._finish(sheet.action, sheet.data);
    else return false;
    return true;
  }

  // Rendering

  protected _add(label: string, tap: () => void) {
    return html`<button class="wide" @click=${tap}>
      <ha-icon icon="mdi:plus"></ha-icon>${label}
    </button>`;
  }

  private _row(
    start: unknown,
    title: string,
    facts: unknown,
    end: unknown,
    tap: () => void,
  ) {
    return html`<button class="task" @click=${tap}>
      ${start}<span class="what"><span>${title}</span>${facts}</span>${end}<ha-icon
        class="chevron"
        icon="mdi:chevron-right"
      ></ha-icon>
    </button>`;
  }

  protected _templates({ templates }: ParentView) {
    return html`<p>${this._t("template_hint")}</p>
    ${this._tagFilter(templates)}
    ${templates.length
      ? html`<div class="tasks list">
          ${repeat(this._found(templates), ({ key }) => key, (template) => {
            const { icon, title, mandatory, points, points_mode: mode, tags } = template;
            const facts = [
              template.available_from &&
                this._t("from", { time: shortTime(template.available_from) }),
              template.deadline && this._t("until", { time: shortTime(template.deadline) }),
              mode === "proposal" && this._t("proposal"),
              template.info && this._t("info"),
            ].filter(Boolean);
            return this._row(
              this._icon(icon ?? NO_ICON, title),
              title,
              html`${mandatory || facts.length
                ? html`<small
                    >${this._tag(mandatory ? "mandatory" : null)}${facts.join(" · ")}</small
                  >`
                : nothing}
              ${tags.length
                ? html`<small class="labels"
                    >${tags.map((tag) => html`<span class="tag label">${tag}</span>`)}</small
                  >`
                : nothing}`,
              mode === "fixed" && points ? this._amount(points) : nothing,
              () => {
                this._sheet = { kind: "template", template, draft: template, tags: template.tags, tag: "" };
              },
            );
          })}
        </div>`
      : nothing}
    ${this._add(this._t("add_template"), () => {
      // It should show up where it was added.
      const tags = this._looking.length === 1 ? this._looking.filter(Boolean) : [];
      this._sheet = { kind: "template", draft: NEW_TASK, tags, tag: "" };
    })}`;
  }

  protected _rewards({ rewards, children }: ParentView) {
    return html`<p>${this._t("rewards_hint")}</p>
    ${rewards.length
      ? html`<div class="tasks list">
          ${repeat(rewards, ({ id }) => id, (reward) => {
            const names = children
              .filter(({ id }) => reward.children.includes(id))
              .map(({ name }) => name);
            return this._row(
              this._icon(reward.icon ?? FIRST_REWARD, reward.title),
              reward.title,
              html`<small>${names.join(", ") || this._t("paused")}</small>`,
              this._amount(number(reward.price)),
              () => {
                this._sheet = { kind: "reward", reward, draft: reward };
              },
            );
          })}
        </div>`
      : nothing}
    ${this._add(this._t("add_reward"), () => {
      this._sheet = {
        kind: "reward",
        draft: {
          title: "",
          description: null,
          icon: FIRST_REWARD,
          price: 10,
          children: children.map(({ id }) => id),
          script: null,
          script_data: {},
          max_quantity: 1,
          approval: false,
        },
      };
    })}`;
  }

  // Dialogs

  /** The title and the content of a dialog that sets something up. */
  protected _setupForm(sheet: Sheet): [string, unknown] | undefined {
    switch (sheet.kind) {
      case "child":
        return this._childForm(sheet);
      case "template":
        return this._templateForm(sheet);
      case "reward":
        return this._rewardForm(sheet);
      case "ledger":
        return this._ledger(sheet);
      case "settings":
        return this._settingsForm(sheet);
      case "delete":
        return [
          this._t("delete_title", { title: sheet.title }),
          html`<p>${sheet.warning}</p>
            <div class="pair">
              <button type="button" class="wide" @click=${this._close}>
                ${this._t("cancel")}
              </button>
              <button class="solid danger">${this._t("delete")}</button>
            </div>`,
        ];
      default:
        return undefined;
    }
  }

  private _deleteButton(tap: () => void) {
    return html`<button type="button" class="wide danger" @click=${tap}>
      <ha-icon icon="mdi:delete"></ha-icon>${this._t("delete")}
    </button>`;
  }

  private _keyHint(key?: string) {
    return key
      ? html`<small class="key">${this._t("key")}: <code>${key}</code></small>`
      : nothing;
  }

  private _childForm(sheet: SheetOf<"child">): [string, unknown] {
    const { child, draft } = sheet;
    const { children, persons, currency, notify_targets: targets } = this._view!;
    const set = (change: Partial<ChildDraft>) => {
      this._sheet = { ...sheet, draft: { ...draft, ...change } };
    };
    const person = persons.find(({ entity_id: id }) => id === draft.person);
    const choose = (id: string) => {
      const next = persons.find(({ entity_id }) => entity_id === id);
      // Take over what wasn't chosen on purpose.
      set({
        person: next?.entity_id ?? null,
        ...(next && (!draft.name.trim() || draft.name === person?.name) && { name: next.name }),
        ...(next &&
          !draft.icon &&
          (!draft.picture || draft.picture === person?.picture) && { picture: next.picture }),
      });
    };
    const taken = children.filter(({ id }) => id !== child?.id).map((other) => other.person);
    const color = child ? kidColor({ id: child.id, color: draft.color }) : draft.color;
    return [
      child?.name ?? this._t("add_child"),
      html`<label
          >${this._t("person")}
          <select
            @change=${(event: Event) => choose((event.target as HTMLSelectElement).value)}
          >
            <option value="" ?selected=${!person}>${this._t("nobody")}</option>
            ${persons
              .filter(({ entity_id: id }) => !taken.includes(id))
              .map(
                ({ entity_id: id, name }) =>
                  html`<option value=${id} ?selected=${id === draft.person}>${name}</option>`,
              )}
          </select>
          <small>${this._t("person_hint")}</small>
        </label>
        <label
          >${this._t("name")}
          <input
            maxlength="50"
            required
            pattern=".*\\S.*"
            .value=${draft.name}
            @input=${(event: Event) => set({ name: (event.target as HTMLInputElement).value })}
          />
        </label>
        <h4>${this._t("picture")}</h4>
        <div class="photo" aria-busy=${this._uploading}>
          ${this._face({ ...draft, id: child?.id ?? "", name: draft.name || "?", color })}
          <div class="chips">
            <label class="chip"
              ><input type="file" accept="image/*" @change=${this._upload} /><ha-icon
                icon="mdi:camera"
              ></ha-icon
              >${this._t("choose_photo")}</label
            >
            ${person?.picture && person.picture !== draft.picture
              ? this._option(this._t("from_person"), () =>
                  set({ picture: person.picture, icon: null }),
                )
              : nothing}
            ${draft.picture
              ? this._option(this._t("remove"), () => set({ picture: null }))
              : nothing}
          </div>
        </div>
        ${this._iconPicker(draft.icon, (icon) =>
          set(icon ? { icon, picture: null } : { icon }),
        )}
        <h4>${this._t("color")}</h4>
        <div class="colors">
          ${KID_COLORS.map(
            (each) => html`<button
              type="button"
              style="background: ${each}"
              aria-label=${each}
              aria-pressed=${each === color}
              @click=${() => set({ color: each })}
            ></button>`,
          )}
          <input
            type="color"
            aria-label=${this._t("own_color")}
            .value=${color ?? "#6b7280"}
            @change=${(event: Event) =>
              set({ color: (event.target as HTMLInputElement).value })}
          />
        </div>
        <h4>${this._t("sound")}</h4>
        <div class="chips">
          ${SOUNDS.map((sound) =>
            this._choice(this._t(`sound_${sound}`), sound === draft.sound, () => {
              playDone(sound);
              set({ sound });
            }),
          )}
        </div>
        <h4>${this._t("confetti")}</h4>
        <div class="chips confetti">
          ${CONFETTI.map((kind) =>
            this._choice(
              kind === "currency"
                ? html`<ha-icon .icon=${currency.icon}></ha-icon>${this._t("confetti_currency")}`
                : this._t(`confetti_${kind}`),
              kind === draft.confetti,
              () => {
                const box = this.renderRoot.querySelector(".confetti")!;
                const icon = box.querySelector("ha-icon")!;
                if (kind !== "none") confetti(kind, box, iconPath(icon));
                set({ confetti: kind });
              },
            ),
          )}
        </div>
        <label
          >${this._t("notify")}
          <select
            @change=${(event: Event) =>
              set({ notify: (event.target as HTMLSelectElement).value || null })}
          >
            <option value="" ?selected=${!draft.notify}>${this._t("no_notifications")}</option>
            ${[...new Set([...(child?.notify ? [child.notify] : []), ...targets])].map(
              (target) =>
                html`<option value=${target} ?selected=${target === draft.notify}>
                  ${target}
                </option>`,
            )}
          </select>
        </label>
        ${draft.notify
          ? html`<div class="chips" role="group" aria-label=${this._t("notify")}>
              ${NOTICES.map((notice) =>
                this._choice(this._t(`notice_${notice}`), draft.notices.includes(notice), () =>
                  set({ notices: toggled(draft.notices, notice) }),
                ),
              )}
            </div>`
          : nothing}
        <button class="solid" ?disabled=${this._uploading}>${this._t("save")}</button>
        ${child
          ? html`<button type="button" class="wide" @click=${() => this._showLedger(child)}>
                <ha-icon icon="mdi:format-list-bulleted"></ha-icon>${this._t("ledger")}
              </button>
              ${this._deleteButton(() =>
                this._deleteLater(
                  child.name,
                  this._t("delete_child", { name: child.name }),
                  "delete_child",
                  { device_id: child.device_id },
                ),
              )}`
          : nothing}`,
    ];
  }

  private _option(label: string, tap: () => void) {
    return html`<button type="button" class="chip" @click=${tap}>${label}</button>`;
  }

  private _ledger(sheet: SheetOf<"ledger">): [string, unknown] {
    const { child, balance, entries } = sheet;
    const currency = this._view!.currency.name;
    return [
      this._t("ledger_of", { points: currency, name: child.name }),
      entries
        ? html`<div class="total">
              <span>${this._t("balance_now")}</span>
              <span class="balance ${balance! < 0 ? "debt" : ""}"
                >${this._amount(number(balance!))}</span
              >
            </div>
            ${entries.length
              ? html`<div class="tasks">${entries.map((entry) => this._booking(entry))}</div>`
              : html`<p>${this._t("nothing_yet")}</p>`}`
        : html`<p>${this._t("loading")}</p>`,
    ];
  }

  private _booking({ points, kind, created_at: at, title, reason }: Booking) {
    const what =
      kind === "manual" && points < 0 ? this._t("deduction") : this._t(`booking_${kind}`);
    const main = title ?? reason ?? what;
    // An approved task needs no explanation.
    const notes = [timeText(this.hass!, at), main !== what && kind !== "task" && what, title && reason];
    return html`<div class="task">
      <span class="what"
        ><span>${main}</span><small>${notes.filter(Boolean).join(" · ")}</small></span
      >
      <span class=${points < 0 ? "minus" : ""}>${this._amount(signed(points))}</span>
    </div>`;
  }

  /** The tags with another one, spelled like it is elsewhere. */
  private _withTag(tags: string[], typed: string): string[] {
    const tag = typed.trim();
    if (!tag) return tags;
    const same = (other: string) => other.toLowerCase() === tag.toLowerCase();
    if (tags.some(same)) return tags;
    return [...tags, allTags(this._view!.templates).find(same) ?? tag];
  }

  private _tagFields(sheet: SheetOf<"template">) {
    const { tags, tag } = sheet;
    const known = allTags(this._view!.templates);
    const add = () => {
      this._sheet = { ...sheet, tags: this._withTag(tags, tag), tag: "" };
    };
    return html`<h4>${this._t("tags")}</h4>
      <div class="chips tags">
        ${[...known, ...tags.filter((other) => !known.includes(other))].map((other) =>
          this._choice(other, tags.includes(other), () => {
            this._sheet = { ...sheet, tags: toggled(tags, other) };
          }),
        )}
      </div>
      <div class="field new-tag">
        <input
          maxlength="40"
          enterkeyhint="done"
          aria-label=${this._t("new_tag")}
          placeholder=${this._t("new_tag")}
          .value=${live(tag)}
          @input=${(event: Event) => {
            this._sheet = { ...sheet, tag: (event.target as HTMLInputElement).value };
          }}
          @keydown=${(event: KeyboardEvent) => {
            if (event.key !== "Enter" || event.isComposing) return;
            // It would save the template.
            event.preventDefault();
            add();
          }}
        />
        <button
          type="button"
          class="chip"
          aria-label=${this._t("add_tag")}
          ?disabled=${!tag.trim()}
          @click=${add}
        >
          <ha-icon icon="mdi:plus"></ha-icon>
        </button>
      </div>`;
  }

  private _templateForm(sheet: SheetOf<"template">): [string, unknown] {
    const { template, draft } = sheet;
    const set = (change: Partial<TaskDraft>) => {
      this._sheet = { ...sheet, draft: { ...draft, ...change } };
    };
    const others = this._view!.templates.filter(({ key }) => key !== template?.key);
    return [
      template?.title ?? this._t("add_template"),
      html`${this._taskFields(draft, set, {
          after: others,
          board: "maybe",
          head: this._tagFields(sheet),
        })}
        <button class="solid">${this._t("save")}</button>
        ${this._keyHint(template?.key)}
        ${template ? html`<small>${this._t("key_update")}</small>` : nothing}
        ${template
          ? html`<button
              type="button"
              class="wide"
              @click=${() => this._useTemplate(template.key, draft)}
            >
              <ha-icon icon="mdi:playlist-plus"></ha-icon>${this._t("use_template")}
            </button>`
          : nothing}
        ${template
          ? this._deleteButton(() =>
              this._deleteLater(template.title, this._t("delete_template"), "delete_template", {
                template: template.key,
              }),
            )
          : nothing}`,
    ];
  }

  private _rewardForm(sheet: SheetOf<"reward">): [string, unknown] {
    const { reward, draft } = sheet;
    const { children } = this._view!;
    const set = (change: Partial<typeof draft>) => {
      this._sheet = { ...sheet, draft: { ...draft, ...change } };
    };
    const typed = (event: Event) => (event.target as HTMLInputElement).value;
    return [
      reward?.title ?? this._t("add_reward"),
      html`<label
          >${this._t("reward_name")}
          <input
            name="title"
            maxlength="100"
            required
            pattern=".*\\S.*"
            .value=${draft.title}
            @input=${(event: Event) => set({ title: typed(event) })}
          />
        </label>
        <label
          >${this._t("description")}
          <input
            name="description"
            .value=${draft.description ?? ""}
            @input=${(event: Event) => set({ description: typed(event) })}
          />
        </label>
        ${this._iconPicker(draft.icon, (icon) => set({ icon }))}
        <h4>${this._t("price")}</h4>
        ${this._stepper(draft.price, 1, (price) => set({ price }))}
        <div class="head">
          <h4>${this._t("max_quantity")}</h4>
          ${this._helpFor("max_quantity", this._t("max_quantity"))}
        </div>
        ${this._explain("max_quantity")}
        ${this._stepper(draft.max_quantity, 1, (n) => set({ max_quantity: n }), {
          max: 100,
          label: this._t("max_quantity"),
        })}
        <h4>${this._t("for_whom")}</h4>
        <div class="chips">
          ${children.map((child) =>
            this._choice(
              html`${this._face(child)}${child.name}`,
              draft.children.includes(child.id),
              () => set({ children: toggled(draft.children, child.id) }),
            ),
          )}
        </div>
        ${draft.children.length ? nothing : html`<small>${this._t("paused")}</small>`}
        ${this._scriptChoice(draft, PURCHASE, "script", "no_script", set)}
        ${this._check("reward_approval", draft.approval, (approval) => set({ approval }))}
        <button class="solid">${this._t("save")}</button>
        ${reward
          ? this._deleteButton(() =>
              this._deleteLater(reward.title, this._t("delete_reward"), "delete_reward", {
                reward_id: reward.id,
              }),
            )
          : nothing}`,
    ];
  }

  private _settingsForm(sheet: SheetOf<"settings">): [string, unknown] {
    const { draft, users, targets } = sheet;
    const set = (change: Partial<Settings>) => {
      this._sheet = { ...sheet, draft: { ...draft, ...change } };
    };
    const typed = (event: Event) => (event.target as HTMLInputElement).value;
    const own = this.hass!.user?.id;
    const number = (name: "pool_limit" | "reminder" | "photo_days", min: number, max: number) =>
      html`<h4>${this._t(`set_${name}`)}</h4>
        ${this._stepper(draft[name], min, (value) => set({ [name]: value }), {
          max,
          label: this._t(`set_${name}`),
        })}
        <small>${this._t(`set_${name}_hint`)}</small>`;
    return [
      this._t("settings"),
      html`<label
          >${this._t("currency_name")}
          <input
            maxlength="30"
            required
            pattern=".*\\S.*"
            .value=${draft.currency_name}
            @input=${(event: Event) => set({ currency_name: typed(event) })}
          />
        </label>
        <label
          >${this._t("currency_singular")}
          <input
            maxlength="30"
            .value=${draft.currency_singular}
            @input=${(event: Event) => set({ currency_singular: typed(event) })}
          />
          <small>${this._t("currency_singular_hint")}</small>
        </label>
        ${this._iconPicker(draft.currency_icon, (icon) =>
          set({ currency_icon: icon ?? "mdi:star" }),
        )}
        <h4>${this._t("set_parents")}</h4>
        ${users.length
          ? html`<div class="chips">
              ${users.map(({ id, name }) =>
                this._choice(name, draft.parents.includes(id), () => {
                  // Nobody locks themselves out.
                  if (id !== own) set({ parents: toggled(draft.parents, id) });
                }),
              )}
            </div>`
          : nothing}
        <small>${this._t(users.length ? "set_parents_hint" : "set_parents_none")}</small>
        <h4>${this._t("parents_notify")}</h4>
        <div class="chips scroll">
          ${[...new Set([...draft.parents_notify, ...targets])].map((target) =>
            this._choice(target, draft.parents_notify.includes(target), () =>
              set({ parents_notify: toggled(draft.parents_notify, target) }),
            ),
          )}
        </div>
        <small>${this._t("parents_notify_hint")}</small>
        ${draft.parents_notify.length
          ? html`${this._check("parents_missed", draft.parents_missed, (on) =>
              set({ parents_missed: on }),
            )}
            ${this._check("parents_pool", draft.parents_pool, (on) => set({ parents_pool: on }))}`
          : nothing}
        ${number("reminder", 0, 1440)} ${number("pool_limit", 1, 20)}
        ${number("photo_days", 1, 30)}
        <button class="solid">${this._t("save")}</button>`,
    ];
  }
}
