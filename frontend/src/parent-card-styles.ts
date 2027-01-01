import { css } from "lit";
import { statusStyles } from "./photo";

/** In the colors of the dashboard and of the children: this is where the parents work. */
export const styles = css`
  ${statusStyles}
  :host {
    --text: var(--primary-text-color, light-dark(#1c1c1c, #e4e4e4));
    --soft: var(--secondary-text-color, light-dark(#606060, #a8a8a8));
    --line: var(--divider-color, light-dark(#e0e0e0, #3a3a3a));
    --back: var(--ha-card-background, var(--card-background-color, light-dark(#fff, #1c1c1c)));
    --fill: color-mix(in srgb, var(--main) 12%, var(--back));
    --page: color-mix(in srgb, var(--main) 11%, var(--back));
    --band: light-dark(#0b6e8f, #0d5069);
    --bar: var(--main);
    --shadow: 0 1px 3px light-dark(#0b2a3a40, #0008);
    --main: light-dark(#0b6e8f, #7cc7e0);
    --on-main: light-dark(#fff, #10222a);
    --good: light-dark(#257a3e, #84d39b);
    --bad: light-dark(#b3261e, #ff9e94);
    display: block;
  }
  * {
    box-sizing: border-box;
    min-width: 0;
  }
  ha-card {
    display: block;
    overflow: hidden;
    background: var(--page);
    color: var(--text);
    font-size: 16px;
    line-height: 1.3;
  }
  ha-card.empty {
    padding: 24px;
  }
  ha-icon {
    --mdc-icon-size: 1em;
    display: inline-flex;
    flex: none;
    font-size: 22px;
    line-height: 1;
  }
  h2,
  h3,
  h4,
  p {
    margin: 0;
  }
  button {
    padding: 0;
    border: 0;
    background: none;
    color: inherit;
    font: inherit;
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
    touch-action: manipulation;
  }
  button:focus-visible,
  textarea:focus-visible,
  input:focus-visible {
    outline: 2px solid var(--main);
    outline-offset: 2px;
  }
  small {
    display: block;
    color: var(--soft);
    font-size: 14px;
  }
  b {
    font-weight: 600;
  }
  .amount {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }
  .amount ha-icon {
    color: var(--soft);
    font-size: 17px;
  }
  .what {
    flex: 1;
    text-align: start;
    overflow-wrap: anywhere;
  }
  .face,
  .colored {
    --board: #4d5b6b;
    /* Black or white, whatever is easier to read on the color. */
    --on-kid: #fff;
    --on-kid: oklch(from var(--kid, var(--board)) clamp(0, (0.57 - l) * 1000, 1) 0 0);
  }
  .colored {
    --soft: var(--on-kid);
    --bad: var(--on-kid);
    --mark-open: var(--on-kid);
    --mark-done: var(--on-kid);
    --mark-missed: var(--on-kid);
    background: var(--kid, var(--board));
    color: var(--on-kid);
  }
  .colored .face {
    background: #fff;
    color: #1c1c1c;
  }
  .icon {
    display: grid;
    flex: none;
    place-items: center;
    width: 40px;
    height: 40px;
    border-radius: 10px;
    background: var(--task);
    color: #fff;
  }
  .off .icon {
    background: var(--fill);
    color: var(--soft);
  }
  .face {
    display: grid;
    flex: none;
    place-items: center;
    overflow: hidden;
    width: 40px;
    height: 40px;
    border-radius: 50%;
    background: var(--kid, var(--board));
    color: var(--on-kid);
    font-size: 19px;
    font-weight: 600;
  }
  .face img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  header {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 14px 16px;
    background: var(--band);
    color: #fff;
  }
  header ha-icon {
    font-size: 26px;
  }
  h2 {
    flex: 1;
    font-size: 20px;
    font-weight: 600;
  }
  header button {
    display: grid;
    flex: none;
    place-items: center;
    width: 44px;
    height: 44px;
    margin: -9px;
  }
  header button:last-child {
    margin-inline-start: 0;
  }
  header button:first-child {
    margin-inline-end: 0;
  }
  header button:focus-visible {
    outline-color: currentcolor;
  }
  .count {
    min-width: 28px;
    padding: 3px 8px;
    border-radius: 14px;
    background: #fff;
    color: #b3261e;
    font-weight: 700;
    text-align: center;
  }
  section {
    display: grid;
    gap: 10px;
    padding: 14px 16px;
  }
  section + section {
    padding-top: 4px;
  }
  h3 {
    font-size: 17px;
    font-weight: 600;
  }
  h4 {
    margin-top: 4px;
    color: var(--soft);
    font-size: 14px;
    font-weight: 600;
  }
  p {
    color: var(--soft);
  }
  .calm {
    display: flex;
    align-items: center;
    gap: 8px;
  }
  .calm ha-icon {
    color: var(--good);
  }

  article {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 10px;
    padding: 12px;
    border-inline-start: 8px solid var(--kid, var(--main));
    border-radius: 12px;
    background: color-mix(in srgb, var(--kid, var(--main)) 14%, var(--back));
    box-shadow: var(--shadow);
  }
  article .what {
    flex: 1 1 130px;
  }
  article b {
    font-size: 17px;
  }
  q {
    display: block;
    margin-top: 4px;
    font-style: italic;
  }
  .doubt {
    display: flex;
    gap: 6px;
    margin-top: 6px;
    color: var(--text);
    font-size: 15px;
  }
  .doubt ha-icon {
    font-size: 20px;
  }
  .say {
    display: grid;
    flex: none;
    align-self: start;
    place-items: center;
    width: 44px;
    height: 44px;
    color: var(--soft);
  }
  .say[aria-expanded="true"] {
    color: var(--main);
  }
  .comment {
    flex: 1 1 100%;
    box-sizing: border-box;
    min-width: 0;
    height: 48px;
    padding: 0 12px;
    border: 1px solid var(--soft);
    border-radius: 10px;
    background: var(--back);
    color: var(--text);
    font: inherit;
  }
  .decide {
    display: flex;
    flex: 1 1 260px;
    flex-wrap: wrap;
    gap: 8px;
  }
  .solid,
  .yes,
  .no,
  .wide,
  .controls button {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    min-height: 48px;
    padding: 0 14px;
    border-radius: 10px;
    font-weight: 600;
  }
  .solid {
    background: var(--main);
    color: var(--on-main);
  }
  .solid .amount ha-icon {
    color: inherit;
  }
  .yes {
    flex: 1 1 124px;
    padding: 0 10px;
    background: var(--good);
    color: light-dark(#fff, #0e2415);
  }
  .no {
    width: 48px;
    padding: 0;
    border: 1px solid var(--bad);
    color: var(--bad);
  }
  .wide {
    border: 2px solid var(--main);
    color: var(--main);
  }
  .wide.danger {
    border-color: currentcolor;
  }
  .danger {
    color: var(--bad);
  }
  .solid.danger {
    background: var(--bad);
    color: light-dark(#fff, #33100d);
  }
  button:active {
    opacity: 0.7;
  }

  .stepper {
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 10px;
    background: var(--back);
    box-shadow: inset 0 0 0 1px var(--line);
  }
  .stepper button {
    display: grid;
    flex: none;
    place-items: center;
    width: 40px;
    height: 48px;
  }
  .stepper input {
    width: 2.1em;
    height: 48px;
    padding: 0;
    border: 0;
    background: none;
    font-size: 18px;
    font-weight: 600;
    text-align: center;
    appearance: textfield;
    -moz-appearance: textfield;
  }
  .stepper input::-webkit-inner-spin-button {
    display: none;
  }

  .kid {
    display: grid;
    overflow: hidden;
    border-radius: 12px;
    background: var(--back);
    box-shadow: var(--shadow);
  }
  .row {
    position: relative;
    display: flex;
    align-items: center;
    gap: 10px;
    min-height: 64px;
    padding: 10px 12px;
  }
  /* The whole row opens, except for what is above it. */
  .row .open {
    display: grid;
  }
  .row .open::after {
    position: absolute;
    inset: 0;
    content: "";
  }
  .name {
    display: flex;
    align-items: center;
  }
  .edit {
    position: relative;
    z-index: 1;
    display: grid;
    flex: none;
    place-items: center;
    width: 44px;
    height: 44px;
    margin: -11px 0;
  }
  .edit ha-icon {
    font-size: 18px;
  }
  .row .open:focus-visible {
    outline: none;
  }
  .row .open:focus-visible::after {
    outline: 2px solid var(--on-kid);
    outline-offset: -4px;
  }
  .row:focus-visible {
    outline-color: var(--on-kid);
    outline-offset: -4px;
  }
  .kid > .tasks {
    padding: 4px 12px;
  }
  .row b {
    font-size: 17px;
  }
  .row:disabled {
    cursor: default;
  }
  .row:disabled .chevron {
    visibility: hidden;
  }
  .fold {
    display: flex;
    align-items: center;
    justify-content: space-between;
    width: 100%;
    min-height: 44px;
  }
  .chevron {
    color: var(--soft);
    transition: rotate 0.15s;
  }
  [aria-expanded="true"] .chevron {
    rotate: 180deg;
  }
  .balance {
    font-size: 19px;
    font-weight: 600;
  }
  .debt,
  .minus {
    color: var(--bad);
  }
  .proof {
    flex: 1 1 100%;
    padding: 0;
    border-radius: 10px;
  }
  .proof kinderarbeit-photo {
    height: 180px;
    border-radius: 10px;
    object-fit: cover;
  }
  .full {
    min-height: 200px;
    border-radius: 10px;
    object-fit: contain;
  }
  .controls {
    display: flex;
    gap: 8px;
    padding: 10px 12px;
  }
  .controls button {
    flex: 1;
    min-height: 44px;
    background: var(--fill);
  }
  .tasks {
    display: grid;
  }
  .task {
    display: flex;
    align-items: center;
    gap: 12px;
    min-height: 48px;
    padding: 6px 4px;
    border-top: 1px solid var(--line);
  }
  .tasks > :first-child {
    border-top: 0;
  }
  .task > ha-icon {
    color: var(--soft);
  }
  .off .what > span {
    color: var(--soft);
  }

  .line {
    display: flex;
    align-items: center;
    gap: 10px;
    min-height: 52px;
    padding: 6px 12px 6px 10px;
    border-inline-start: 6px solid var(--kid, var(--soft));
    border-radius: 10px;
    background: var(--back);
    box-shadow: var(--shadow);
  }
  .type {
    display: grid;
    flex: none;
    place-items: center;
    width: 32px;
    height: 32px;
    border-radius: 50%;
    background: var(--fill);
    color: var(--soft);
  }
  .type ha-icon {
    font-size: 18px;
  }
  .type.good {
    background: var(--good);
    color: light-dark(#fff, #0e2415);
  }
  .type.back {
    background: light-dark(#f2b632, #f0c05a);
    color: #2e1f00;
  }
  .type.bad {
    background: var(--bad);
    color: light-dark(#fff, #33100d);
  }
  .facts {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 2px 8px;
  }
  .facts .tag {
    margin: 0;
  }
  .actor {
    display: inline-flex;
    align-items: center;
    gap: 4px;
  }
  .actor .face {
    width: 20px;
    height: 20px;
    font-size: 11px;
  }
  .actor ha-icon {
    font-size: 18px;
  }
  .tag {
    --tag: light-dark(#8a5300, #f2c077);
    display: inline-flex;
    align-items: center;
    gap: 3px;
    margin-inline-end: 7px;
    padding: 1px 8px 1px 5px;
    border-radius: 10px;
    background: color-mix(in srgb, var(--tag) 14%, var(--back));
    color: var(--tag);
    font-size: 13px;
    font-weight: 600;
    vertical-align: middle;
  }
  .tag ha-icon {
    font-size: 14px;
  }
  .tag.robot {
    --tag: light-dark(#2f5f8a, #9cc7ee);
  }
  .tag.mandatory {
    --tag: var(--bad);
  }
  .tag.extra {
    --tag: light-dark(#6a3d9a, #cfaef0);
  }
  .undo {
    display: grid;
    flex: none;
    place-items: center;
    width: 44px;
    height: 44px;
    margin-inline-end: -8px;
    color: var(--soft);
  }

  dialog :is(input:not([type="checkbox"]), textarea, ha-form, ha-icon-picker) {
    user-select: text;
    -webkit-user-select: text;
  }
  dialog {
    /* Browsers let everyone select what is in a dialog. */
    cursor: default;
    user-select: none;
    -webkit-user-select: none;
    overscroll-behavior: contain;
    width: min(100%, 480px);
    max-width: none;
    max-height: 92dvh;
    margin: auto auto 0;
    padding: 0;
    border: 0;
    border-radius: 18px 18px 0 0;
    background: var(--back);
    color: var(--text);
  }
  dialog::backdrop {
    background: #0009;
  }
  @media (min-width: 600px) {
    dialog {
      margin: auto;
      border-radius: 18px;
    }
  }
  form {
    display: grid;
    gap: 14px;
    padding: 16px 16px calc(16px + env(safe-area-inset-bottom, 0px));
  }
  .failure {
    color: var(--bad);
    font-weight: 600;
  }
  .top {
    display: flex;
    align-items: center;
    gap: 12px;
  }
  .top h3 {
    flex: 1;
    font-size: 20px;
    overflow-wrap: anywhere;
  }
  .top button {
    display: grid;
    flex: none;
    place-items: center;
    width: 48px;
    height: 48px;
    margin: -8px -12px -8px 0;
  }
  form label {
    display: grid;
    gap: 5px;
    color: var(--soft);
    font-size: 14px;
  }
  form label.amount {
    display: inline-flex;
    color: inherit;
  }
  input,
  textarea {
    color: var(--text);
    font: inherit;
  }
  textarea {
    /* Grows with the text, where browsers can do that. */
    field-sizing: content;
    display: block;
    width: 100%;
    min-height: 84px;
    max-height: 320px;
    padding: 11px 12px;
    border: 1px solid var(--soft);
    border-radius: 10px;
    background: none;
    font-size: 16px;
    resize: vertical;
  }
  form label > input:not([type="checkbox"], [type="number"]) {
    width: 100%;
    height: 48px;
    padding: 0 12px;
    border: 1px solid var(--soft);
    border-radius: 10px;
    background: none;
    font-size: 16px;
  }
  form select {
    width: 100%;
    height: 48px;
    padding: 0 12px;
    border: 1px solid var(--soft);
    border-radius: 10px;
    background: var(--back);
    color: var(--text);
    font: inherit;
    font-size: 16px;
  }
  details {
    border: 1px solid var(--fill);
    border-radius: 12px;
  }
  summary {
    display: flex;
    align-items: center;
    gap: 12px;
    min-height: 56px;
    padding: 8px 12px;
    border-radius: 11px;
    background: var(--fill);
    list-style: none;
    cursor: pointer;
  }
  summary::-webkit-details-marker {
    display: none;
  }
  summary:focus-visible {
    outline: 2px solid var(--main);
    outline-offset: 2px;
  }
  summary > ha-icon:first-child {
    color: var(--main);
  }
  details[open] .chevron {
    rotate: 180deg;
  }
  .part {
    display: grid;
    gap: 14px;
    padding: 14px 12px;
  }
  .field {
    display: grid;
    gap: 5px;
  }
  form label > input.number,
  .field > input {
    width: 100%;
    height: 48px;
    padding: 0 12px;
    border: 1px solid var(--soft);
    border-radius: 10px;
    background: none;
    font-size: 16px;
  }
  .head {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  .help {
    display: grid;
    flex: none;
    place-items: center;
    width: 44px;
    height: 44px;
    margin: -10px -8px -10px 0;
    color: var(--soft);
  }
  .help ha-icon {
    font-size: 22px;
  }
  .help[aria-expanded="true"] {
    color: var(--main);
  }
  .explain {
    padding: 12px;
    border-radius: 10px;
    background: var(--fill);
    color: var(--text);
    font-size: 15px;
    line-height: 1.45;
    white-space: pre-line;
  }
  form .check {
    display: flex;
    align-items: center;
    gap: 12px;
    min-height: 44px;
    color: var(--text);
    font-size: 16px;
  }
  .check input {
    width: 22px;
    height: 22px;
    margin: 0;
    accent-color: var(--main);
  }
  .pair {
    display: grid;
    grid-template-columns: 1fr 1fr;
    align-items: end;
    gap: 12px;
  }
  .chips {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }
  .photo {
    display: flex;
    align-items: center;
    gap: 14px;
  }
  .photo[aria-busy="true"] {
    opacity: 0.5;
  }
  form label.chip {
    display: flex;
    color: var(--text);
    font-size: 16px;
    cursor: pointer;
  }
  label.chip:focus-within {
    outline: 2px solid var(--main);
  }
  form label.chip input {
    position: absolute;
    width: 1px;
    height: 1px;
    opacity: 0;
  }
  .reference {
    flex: none;
    overflow: hidden;
    width: 96px;
    height: 72px;
    border-radius: 10px;
    background: var(--soft);
    object-fit: cover;
  }
  .chips.tags {
    margin-bottom: 12px;
  }
  .chips.tags:empty {
    display: none;
  }
  .chips.tags .chip {
    gap: 6px;
    padding: 5px 12px;
    font-size: 15px;
  }
  .chips.filter .chip:not([aria-pressed="true"]) {
    background: none;
    box-shadow: inset 0 0 0 1px var(--soft);
  }
  .new-tag {
    display: flex;
    gap: 8px;
  }
  .new-tag input {
    flex: 1;
    min-width: 0;
  }
  .new-tag .chip[disabled] {
    opacity: 0.5;
  }
  .labels {
    display: flex;
    flex-wrap: wrap;
    gap: 4px;
    margin-top: 4px;
  }
  .tag.label {
    --tag: var(--soft);
    margin: 0;
    padding: 1px 8px;
  }
  .chips.scroll {
    overflow-y: auto;
    max-height: 158px;
  }
  .two .chip {
    flex: 1;
  }
  .chip {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    min-width: 48px;
    min-height: 44px;
    padding: 5px 14px;
    border-radius: 22px;
    background: var(--fill);
  }
  .chip .face {
    width: 30px;
    height: 30px;
    margin-inline-start: -8px;
    font-size: 15px;
  }
  [aria-pressed="true"] {
    background: color-mix(in srgb, var(--main) 18%, var(--back));
    box-shadow: inset 0 0 0 2px var(--main);
  }
  @media (prefers-reduced-motion: reduce) {
    * {
      transition: none !important;
    }
    .endless i {
      animation-duration: 3s;
    }
  }
`;
