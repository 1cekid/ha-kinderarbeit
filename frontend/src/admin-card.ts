import { html, nothing } from "lit";
import { styleMap } from "lit/directives/style-map.js";
import { live } from "lit/directives/live.js";
import { repeat } from "lit/directives/repeat.js";
import { adminStyles } from "./admin-card-styles";
import { confetti } from "./confetti";
import { KID_COLORS, kidColor, number, signed, timeText } from "./format";
import { iconPath } from "./ha";
import { styles } from "./parent-card-styles";
import { uploadFace } from "./photo";
import { playDone } from "./sound";
import { NEW_TASK, TaskFormCard, allTags, toggled } from "./task-form";
import type { AdminView, Booking, Child, Group, Reward, TaskDraft, Template } from "./view";

type Draft = Pick<
  Child,
  | "name"
  | "color"
  | "icon"
  | "picture"
  | "person"
  | "sound"
  | "confetti"
  | "notify"
  | "notices"
>;

/** What the dialog is about. Drafts hold what isn't typed into a field. */
type Sheet =
  | { kind: "child"; child?: Child; draft: Draft }
  | { kind: "template"; template?: Template; draft: TaskDraft; tags: string[]; /** What is typed for a new one. */ tag: string }
  | { kind: "group"; group?: Group; draft: string[] }
  | {
      kind: "reward";
      reward?: Reward;
      draft: Omit<Reward, "id">;
    }
  | { kind: "ledger"; child: Child; balance?: number; entries?: Booking[] }
  | {
      kind: "delete";
      title: string;
      warning: string;
      action: string;
      data: Record<string, unknown>;
    };

const TABS = ["children", "templates", "groups", "rewards"] as const;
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
const NEW_CHILD: Draft = {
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

export class AdminCard extends TaskFormCard<AdminView, Sheet> {
  static override styles = [styles, adminStyles];

  static override properties = {
    ...TaskFormCard.properties,
    _tab: { state: true },
    _uploading: { state: true },
  };

  constructor() {
    super(["_tab", "_looking"]);
  }

  protected readonly _command = "kinderarbeit/subscribe_admin";
  private _tab: (typeof TABS)[number] = "children";
  private _uploading = false;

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

  private async _upload(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file || this._uploading) return;
    const { child } = this._sheet as Sheet & { kind: "child" };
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

  protected _submitSheet(event: SubmitEvent): void {
    event.preventDefault();
    const sheet = this._sheet!;
    const form = new FormData(event.target as HTMLFormElement);
    const value = (name: string) => String(form.get(name) ?? "").trim();
    const { templates, groups } = this._view!;
    if (sheet.kind === "child") {
      if (this._uploading) return;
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
      if (!this._ready(draft)) return;
      this._finish("save_template", {
        template: template?.key ?? newKey(draft.title, templates),
        ...this._taskData(draft),
        // Whoever typed one and forgot to add it wants it, too.
        tags: this._withTag(sheet.tags, sheet.tag),
      });
    } else if (sheet.kind === "group") {
      if (!sheet.draft.length) {
        this._failure = this._t("choose_one");
        return;
      }
      const name = value("name");
      this._finish("save_group", {
        group: sheet.group?.key ?? newKey(name, groups),
        name,
        templates: sheet.draft,
      });
    } else if (sheet.kind === "reward") {
      const { reward, draft } = sheet;
      if (!this._complete(draft, PURCHASE)) return;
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
    } else if (sheet.kind === "delete") this._finish(sheet.action, sheet.data);
  }

  // Rendering

  protected _content(view: AdminView) {
    return html`<header>
        <ha-icon icon="mdi:cog"></ha-icon>
        <h2>${this._t("setup")}</h2>
      </header>
      <div class="tabs" role="tablist">
        ${TABS.map(
          (tab) => html`<button
            role="tab"
            aria-selected=${tab === this._tab}
            @click=${() => {
              this._tab = tab;
            }}
          >
            ${this._t(tab)}<small>${view[tab].length}</small>
          </button>`,
        )}
      </div>
      <section role="tabpanel" aria-label=${this._t(this._tab)}>
        ${this._tab === "children"
          ? this._children(view)
          : this._tab === "templates"
            ? this._templates(view)
            : this._tab === "groups"
              ? this._groups(view)
              : this._rewards(view)}
      </section>`;
  }

  private _add(label: string, tap: () => void) {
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
    kid?: Child,
  ) {
    return html`<button
      class=${kid ? "task colored" : "task"}
      style=${kid ? styleMap({ "--kid": kidColor(kid) }) : nothing}
      @click=${tap}
    >
      ${start}<span class="what"><span>${title}</span>${facts}</span>${end}<ha-icon
        class="chevron"
        icon="mdi:chevron-right"
      ></ha-icon>
    </button>`;
  }

  private _children({ children, persons }: AdminView) {
    return html`${children.length
      ? html`<div class="tasks">
          ${repeat(children, ({ id }) => id, (child) => {
            const person = persons.find(({ entity_id: id }) => id === child.person);
            return this._row(
              this._face(child),
              child.name,
              html`<small
                >${person
                  ? this._t("linked", { name: person.name })
                  : this._t("not_linked")}</small
              >`,
              this._amount(number(child.balance)),
              () => {
                this._sheet = { kind: "child", child, draft: child };
              },
              child,
            );
          })}
        </div>`
      : html`<p>${this._t("no_children_yet")}</p>`}
    ${this._add(this._t("add_child"), () => {
      this._sheet = { kind: "child", draft: NEW_CHILD };
    })}
    ${this.hass!.user?.is_admin
      ? html`<a href="/config/integrations/integration/kinderarbeit">
          <ha-icon icon="mdi:tune"></ha-icon>${this._t("family_settings")}
        </a>`
      : nothing}`;
  }

  private _templates({ templates }: AdminView) {
    return html`${this._tagFilter(templates)}
    ${templates.length
      ? html`<div class="tasks">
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
      : html`<p>${this._t("no_templates")}</p>`}
    ${this._add(this._t("add_template"), () => {
      // It should show up where it was added.
      const tags = this._looking.length === 1 ? this._looking.filter(Boolean) : [];
      this._sheet = { kind: "template", draft: NEW_TASK, tags, tag: "" };
    })}`;
  }

  private _groups({ groups, templates }: AdminView) {
    const titles = new Map(templates.map(({ key, title }) => [key, title]));
    return html`${groups.length
      ? html`<div class="tasks">
          ${repeat(groups, ({ key }) => key, (group) =>
            this._row(
              this._icon("mdi:playlist-star", group.name),
              group.name,
              html`<small
                >${group.templates.map((key) => titles.get(key) ?? key).join(", ")}</small
              >`,
              nothing,
              () => {
                this._sheet = { kind: "group", group, draft: group.templates };
              },
            ),
          )}
        </div>`
      : html`<p>${this._t(templates.length ? "no_groups" : "group_needs_templates")}</p>`}
    ${templates.length
      ? this._add(this._t("add_group"), () => {
          this._sheet = { kind: "group", draft: [] };
        })
      : nothing}`;
  }

  private _rewards({ rewards, children }: AdminView) {
    return html`${rewards.length
      ? html`<div class="tasks">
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
      : html`<p>${this._t("no_rewards")}</p>`}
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

  protected _form(sheet: Sheet): [string, unknown] {
    switch (sheet.kind) {
      case "child":
        return this._childForm(sheet);
      case "template":
        return this._templateForm(sheet);
      case "group":
        return this._groupForm(sheet);
      case "reward":
        return this._rewardForm(sheet);
      case "ledger":
        return this._ledger(sheet);
      default:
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

  private _childForm(sheet: Sheet & { kind: "child" }): [string, unknown] {
    const { child, draft } = sheet;
    const { children, persons, currency, notify_targets: targets } = this._view!;
    const set = (change: Partial<Draft>) => {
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

  private _ledger(sheet: Sheet & { kind: "ledger" }): [string, unknown] {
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

  private _tagFields(sheet: Sheet & { kind: "template" }) {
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

  private _templateForm(sheet: Sheet & { kind: "template" }): [string, unknown] {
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
          ? this._deleteButton(() =>
              this._deleteLater(template.title, this._t("delete_template"), "delete_template", {
                template: template.key,
              }),
            )
          : nothing}`,
    ];
  }

  private _rewardForm(sheet: Sheet & { kind: "reward" }): [string, unknown] {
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

  private _groupForm(sheet: Sheet & { kind: "group" }): [string, unknown] {
    const { group, draft } = sheet;
    return [
      group?.name ?? this._t("add_group"),
      html`<label
          >${this._t("name")}
          <input
            name="name"
            maxlength="100"
            required
            pattern=".*\\S.*"
            value=${group?.name ?? ""}
          />
        </label>
        <h4>${this._t("contains")}</h4>
        <div class="chips">
          ${this._view!.templates.map(({ key, title, icon }) =>
            this._choice(
              html`<ha-icon .icon=${icon ?? NO_ICON}></ha-icon>${title}`,
              draft.includes(key),
              () => {
                this._sheet = { ...sheet, draft: toggled(draft, key) };
              },
            ),
          )}
        </div>
        <button class="solid">${this._t("save")}</button>
        ${this._keyHint(group?.key)}
        ${group
          ? this._deleteButton(() =>
              this._deleteLater(group.name, this._t("delete_group"), "delete_group", {
                group: group.key,
              }),
            )
          : nothing}`,
    ];
  }
}
