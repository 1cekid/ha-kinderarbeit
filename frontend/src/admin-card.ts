import { html, nothing } from "lit";
import { repeat } from "lit/directives/repeat.js";
import { adminStyles } from "./admin-card-styles";
import { confetti } from "./confetti";
import { KID_COLORS, kidColor, number, signed, timeText } from "./format";
import { GrownUpCard, ICONS } from "./grown-up-card";
import { iconPath } from "./ha";
import { styles } from "./parent-card-styles";
import { uploadFace } from "./photo";
import { playDone } from "./sound";
import type { AdminView, Booking, Child, Group, Template } from "./view";

type Look = Pick<Child, "color" | "picture" | "person" | "view" | "sound" | "confetti">;

/** What the dialog is about. Drafts hold what isn't typed into a field. */
type Sheet =
  | { kind: "child"; child?: Child; draft: Look }
  | { kind: "template"; template?: Template; draft: Template }
  | { kind: "group"; group?: Group; draft: string[] }
  | { kind: "ledger"; child: Child; balance?: number; entries?: Booking[] }
  | {
      kind: "delete";
      title: string;
      warning: string;
      action: string;
      data: Record<string, unknown>;
    };

const TABS = ["children", "templates", "groups"] as const;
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
const NEW_LOOK: Look = {
  color: null,
  picture: null,
  person: null,
  view: "normal",
  sound: "cannon",
  confetti: "paper",
};
const NEW_TEMPLATE: Template = {
  key: "",
  title: "",
  description: null,
  icon: ICONS[0]!,
  image: null,
  mandatory: false,
  points: 1,
  points_mode: "fixed",
  max_points: null,
  penalty: 0,
  on_deadline: "miss",
  repeatable: false,
  approval: "parent",
  approval_timeout: null,
  claim_timeout: null,
  available_from: null,
  deadline: null,
  depends_on: [],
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

const toggled = (list: string[], item: string) =>
  list.includes(item) ? list.filter((other) => other !== item) : [...list, item];

const shortTime = (time: string | null) => time?.slice(0, 5) ?? "";

export class AdminCard extends GrownUpCard<AdminView, Sheet> {
  static override styles = [styles, adminStyles];

  static override properties = {
    _tab: { state: true },
    _uploading: { state: true },
  };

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
        this._sheet = { ...sheet, draft: { ...sheet.draft, picture } };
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
      const { person, color, picture, view, sound, confetti } = draft;
      this._finish("save_child", {
        color,
        picture,
        view,
        sound,
        confetti,
        ...(child && { device_id: child.device_id }),
        name: value("name"),
        // A person that was deleted since then would be refused.
        ...(person !== (child?.person ?? null) && { person }),
      });
    } else if (sheet.kind === "template") {
      const { template, draft } = sheet;
      const title = value("title");
      const seconds = (name: string) => Number(value(name)) * 60 || null;
      const proposal = draft.points_mode === "proposal";
      const saved: Partial<Template> = {
        title,
        icon: draft.icon,
        description: value("description") || null,
        image: value("image") || null,
        mandatory: draft.mandatory,
        points: draft.points,
        points_mode: draft.points_mode,
        max_points: (proposal && Number(value("max_points"))) || null,
        penalty: draft.mandatory ? draft.penalty : 0,
        approval: draft.approval,
        // Hidden fields keep what they had.
        approval_timeout:
          draft.approval === "automatic" ? seconds("approval_timeout") : null,
        claim_timeout: seconds("claim_timeout"),
        repeatable: form.has("repeatable"),
        available_from: value("available_from") || null,
        deadline: draft.deadline,
        on_deadline: draft.deadline ? draft.on_deadline : "miss",
        depends_on: draft.depends_on,
      };
      this._finish("save_template", {
        template: template?.key ?? newKey(title, templates),
        // An action replaces the template, so what is missing is empty.
        ...Object.fromEntries(Object.entries(saved).filter(([, item]) => item !== null)),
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
            : this._groups(view)}
      </section>`;
  }

  private _add(label: string, tap: () => void) {
    return html`<button class="wide" @click=${tap}>
      <ha-icon icon="mdi:plus"></ha-icon>${label}
    </button>`;
  }

  private _row(start: unknown, title: string, facts: unknown, end: unknown, tap: () => void) {
    return html`<button class="task" @click=${tap}>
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
            );
          })}
        </div>`
      : html`<p>${this._t("no_children_yet")}</p>`}
    ${this._add(this._t("add_child"), () => {
      this._sheet = { kind: "child", draft: NEW_LOOK };
    })}
    ${this.hass!.user?.is_admin
      ? html`<a href="/config/integrations/integration/kinderarbeit">
          <ha-icon icon="mdi:tune"></ha-icon>${this._t("family_settings")}
        </a>`
      : nothing}`;
  }

  private _templates({ templates }: AdminView) {
    return html`${templates.length
      ? html`<div class="tasks">
          ${repeat(templates, ({ key }) => key, (template) => {
            const { icon, title, mandatory, points, points_mode: mode } = template;
            const facts = [
              template.available_from &&
                this._t("from", { time: shortTime(template.available_from) }),
              template.deadline && this._t("until", { time: shortTime(template.deadline) }),
              mode === "proposal" && this._t("proposal"),
            ].filter(Boolean);
            return this._row(
              html`<ha-icon .icon=${icon ?? NO_ICON}></ha-icon>`,
              title,
              mandatory || facts.length
                ? html`<small
                    >${this._tag(mandatory ? "mandatory" : null)}${facts.join(" · ")}</small
                  >`
                : nothing,
              mode === "fixed" && points ? this._amount(points) : nothing,
              () => {
                this._sheet = { kind: "template", template, draft: template };
              },
            );
          })}
        </div>`
      : html`<p>${this._t("no_templates")}</p>`}
    ${this._add(this._t("add_template"), () => {
      this._sheet = { kind: "template", draft: NEW_TEMPLATE };
    })}`;
  }

  private _groups({ groups, templates }: AdminView) {
    const titles = new Map(templates.map(({ key, title }) => [key, title]));
    return html`${groups.length
      ? html`<div class="tasks">
          ${repeat(groups, ({ key }) => key, (group) =>
            this._row(
              html`<ha-icon icon="mdi:playlist-star"></ha-icon>`,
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

  // Dialogs

  protected _form(sheet: Sheet): [string, unknown] {
    switch (sheet.kind) {
      case "child":
        return this._childForm(sheet);
      case "template":
        return this._templateForm(sheet);
      case "group":
        return this._groupForm(sheet);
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
    const { children, persons, currency } = this._view!;
    const set = (change: Partial<Look>) => {
      this._sheet = { ...sheet, draft: { ...draft, ...change } };
    };
    const person = persons.find(({ entity_id: id }) => id === draft.person);
    const taken = children.filter(({ id }) => id !== child?.id).map((other) => other.person);
    const color = child ? kidColor({ id: child.id, color: draft.color }) : draft.color;
    return [
      child?.name ?? this._t("add_child"),
      html`<label
          >${this._t("name")}
          <input
            name="name"
            maxlength="50"
            required
            pattern=".*\\S.*"
            value=${child?.name ?? ""}
          />
        </label>
        <label
          >${this._t("person")}
          <select
            @change=${(event: Event) =>
              set({ person: (event.target as HTMLSelectElement).value || null })}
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
        <h4>${this._t("picture")}</h4>
        <div class="photo" aria-busy=${this._uploading}>
          ${this._face({ id: child?.id ?? "", name: child?.name ?? "?", color, picture: draft.picture })}
          <div class="chips">
            <label class="chip"
              ><input type="file" accept="image/*" @change=${this._upload} /><ha-icon
                icon="mdi:camera"
              ></ha-icon
              >${this._t("choose_photo")}</label
            >
            ${person?.picture && person.picture !== draft.picture
              ? this._option(this._t("from_person"), () => set({ picture: person.picture }))
              : nothing}
            ${draft.picture
              ? this._option(this._t("remove"), () => set({ picture: null }))
              : nothing}
          </div>
        </div>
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
        <h4>${this._t("look")}</h4>
        <div class="chips two">
          ${(["normal", "simple"] as const).map((view) =>
            this._choice(this._t(`view_${view}`), view === draft.view, () => set({ view })),
          )}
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

  private _templateForm(sheet: Sheet & { kind: "template" }): [string, unknown] {
    const { template, draft } = sheet;
    const set = (change: Partial<Template>) => {
      this._sheet = { ...sheet, draft: { ...draft, ...change } };
    };
    const others = this._view!.templates.filter(({ key }) => key !== template?.key);
    const minutes = (seconds?: number | null) => (seconds ? String(seconds / 60) : "");
    return [
      template?.title ?? this._t("add_template"),
      html`<label
          >${this._t("title")}
          <input
            name="title"
            maxlength="100"
            required
            pattern=".*\\S.*"
            value=${template?.title ?? ""}
          />
        </label>
        <div class="icons" role="group" aria-label=${this._t("icon")}>
          ${ICONS.map(
            (icon) => html`<button
              type="button"
              aria-label=${icon.slice(4).replaceAll("-", " ")}
              aria-pressed=${icon === draft.icon}
              @click=${() => set({ icon })}
            >
              <ha-icon .icon=${icon}></ha-icon>
            </button>`,
          )}
        </div>
        <label
          >${this._t("own_icon")}
          <span class="own-icon"
            ><ha-icon .icon=${draft.icon ?? NO_ICON}></ha-icon
            ><input
              placeholder="mdi:rocket"
              pattern="[a-z0-9\\-]+:[a-z0-9\\-]+"
              autocapitalize="none"
              autocomplete="off"
              spellcheck="false"
              .value=${draft.icon && !ICONS.includes(draft.icon) ? draft.icon : ""}
              @change=${(event: Event) => {
                const input = event.target as HTMLInputElement;
                if (input.validity.valid) set({ icon: input.value || null });
              }}
          /></span>
        </label>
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
          : this._number("max_points", "max_points", template?.max_points?.toString())}
        <div class="pair">
          <label
            >${this._t("from_time")}<input
              type="time"
              name="available_from"
              value=${shortTime(draft.available_from)}
          /></label>
          <label
            >${this._t("until_time")}<input
              type="time"
              value=${shortTime(template?.deadline ?? null)}
              @input=${(event: Event) =>
                set({ deadline: (event.target as HTMLInputElement).value || null })}
          /></label>
        </div>
        <label class="check"
          ><input
            type="checkbox"
            .checked=${draft.mandatory}
            @change=${(event: Event) =>
              set({ mandatory: (event.target as HTMLInputElement).checked })}
          />${this._t("must_be_done")}</label
        >
        ${draft.mandatory
          ? html`<h4>${this._t("penalty")}</h4>
              ${this._stepper(draft.penalty, 0, (penalty) => set({ penalty }))}`
          : nothing}
        <h4>${this._t("approval")}</h4>
        <div class="chips">
          ${(["parent", "automatic", "none"] as const).map((approval) =>
            this._choice(this._t(`approval_${approval}`), approval === draft.approval, () =>
              set({ approval }),
            ),
          )}
        </div>
        ${draft.approval === "automatic"
          ? this._number(
              "approval_timeout",
              "approval_timeout",
              minutes(template?.approval_timeout),
              "default_value",
            )
          : nothing}
        <details>
          <summary>${this._t("more_settings")}</summary>
          <div>
            <label
              >${this._t("description")}
              <input name="description" value=${template?.description ?? ""} />
            </label>
            ${others.length
              ? html`<h4>${this._t("after")}</h4>
                  <div class="chips scroll">
                    ${others.map(({ key, title }) =>
                      this._choice(title, draft.depends_on.includes(key), () =>
                        set({ depends_on: toggled(draft.depends_on, key) }),
                      ),
                    )}
                  </div>`
              : nothing}
            ${draft.deadline
              ? html`<h4>${this._t("on_deadline")}</h4>
                  <div class="chips">
                    ${(["miss", "submit", "approve"] as const).map((end) =>
                      this._choice(this._t(`deadline_${end}`), end === draft.on_deadline, () =>
                        set({ on_deadline: end }),
                      ),
                    )}
                  </div>`
              : nothing}
            <label class="check"
              ><input
                type="checkbox"
                name="repeatable"
                ?checked=${template?.repeatable ?? false}
              />${this._t("repeatable")}</label
            >
            ${this._number(
              "claim_timeout",
              "claim_timeout",
              minutes(template?.claim_timeout),
              "no_limit",
            )}
            <label
              >${this._t("image")}
              <input
                name="image"
                placeholder="/local/…"
                autocapitalize="none"
                value=${template?.image ?? ""}
              />
            </label>
          </div>
        </details>
        <button class="solid">${this._t("save")}</button>
        ${this._keyHint(template?.key)}
        ${template
          ? this._deleteButton(() =>
              this._deleteLater(template.title, this._t("delete_template"), "delete_template", {
                template: template.key,
              }),
            )
          : nothing}`,
    ];
  }

  private _number(
    name: string,
    label: "max_points" | "approval_timeout" | "claim_timeout",
    value = "",
    empty?: "default_value" | "no_limit",
  ) {
    return html`<label
      >${this._t(label)}
      <input
        class="number"
        type="number"
        inputmode="numeric"
        min="1"
        step="any"
        name=${name}
        placeholder=${empty ? this._t(empty) : ""}
        value=${value}
      />
    </label>`;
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
