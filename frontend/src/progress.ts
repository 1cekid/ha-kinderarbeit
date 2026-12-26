import { css, html, nothing } from "lit";
import type { Translate } from "./i18n";

type State = "done" | "missed" | "open";

/** What counts today: duties, and what a child does because it wants to. */
export interface Progress {
  mandatory: State[];
  optional: State[];
}

/** More than this wouldn't fit beside the points. */
const MOST = 8;

export const doneOf = (states: State[]) =>
  states.filter((state) => state === "done").length;

/** The progress in words, like "Must: 2 of 3 · By choice: 1 of 2". */
export function progressText(t: Translate, { mandatory, optional }: Progress): string {
  const part = (key: "duties" | "voluntary", states: State[]) =>
    states.length && t(key, { done: doneOf(states), total: states.length });
  return [part("duties", mandatory), part("voluntary", optional)]
    .filter(Boolean)
    .join(" · ");
}

/** A circle for each duty and a star for everything else, filled when done. */
export function progressMarks(t: Translate, progress: Progress) {
  const { mandatory, optional } = progress;
  if (!mandatory.length && !optional.length) return nothing;
  const circle = (state: State) => html`<i class=${state}></i>`;
  const star = (state: State) =>
    html`<ha-icon
      class=${state}
      icon=${state === "done" ? "mdi:star" : "mdi:star-outline"}
    ></ha-icon>`;
  const group = (states: State[], mark: typeof circle) =>
    !states.length
      ? nothing
      : html`<span
          >${states.length > MOST
            ? html`${mark("done")}<b>${doneOf(states)}/${states.length}</b>`
            : states.map(mark)}</span
        >`;
  return html`<span class="marks" role="img" aria-label=${progressText(t, progress)}
    >${group(mandatory, circle)}${group(optional, star)}</span
  >`;
}

export const progressStyles = css`
  .marks {
    --mdc-icon-size: 21px;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 4px 14px;
    margin-top: 6px;
  }
  .marks span {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 5px;
  }
  .marks i {
    box-sizing: border-box;
    width: 16px;
    height: 16px;
    border: 2px solid var(--mark-open);
    border-radius: 50%;
  }
  .marks ha-icon {
    width: 21px;
    height: 21px;
    margin-inline: -1px;
    color: var(--mark-open);
    font-size: 21px;
  }
  .marks i.done {
    border-color: var(--mark-done);
    background: var(--mark-done);
  }
  .marks ha-icon.done {
    color: var(--mark-done);
  }
  .marks .missed {
    border-color: var(--mark-missed, var(--mark-open));
    border-style: dotted;
  }
`;
