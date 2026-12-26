import { css } from "lit";

/** What the setup card needs on top of the styles of the parents' card. */
export const adminStyles = css`
  .tabs {
    display: flex;
    border-bottom: 1px solid var(--line);
  }
  .tabs button {
    display: flex;
    flex: 1 1 auto;
    align-items: center;
    justify-content: center;
    gap: 6px;
    min-height: 48px;
    padding: 0 6px;
    color: var(--soft);
    font-weight: 600;
  }
  .tabs [aria-selected="true"] {
    box-shadow: inset 0 -3px var(--main);
    color: var(--text);
  }
  .tabs small {
    font-weight: 400;
  }
  .tasks > :first-child {
    border-top: 0;
  }
  button.task {
    min-height: 60px;
  }
  .task .minus .amount ha-icon {
    color: inherit;
  }
  a {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    min-height: 44px;
    color: var(--main);
    text-decoration: none;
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
  form label > input.number {
    width: 100%;
    height: 48px;
    padding: 0 12px;
    border: 1px solid var(--soft);
    border-radius: 10px;
    background: none;
    font-size: 16px;
  }
  :disabled {
    opacity: 0.5;
  }
  .photo {
    display: flex;
    align-items: center;
    gap: 14px;
  }
  .photo[aria-busy="true"] {
    opacity: 0.5;
  }
  .photo > .face {
    width: 72px;
    height: 72px;
    font-size: 32px;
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
  .colors {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }
  .colors > * {
    width: 44px;
    height: 44px;
    padding: 0;
    border: 0;
    border-radius: 50%;
  }
  .colors [aria-pressed="true"] {
    box-shadow:
      0 0 0 3px var(--back),
      0 0 0 6px var(--main);
  }
  .colors input {
    overflow: hidden;
    background: none;
    cursor: pointer;
  }
  .colors input::-webkit-color-swatch-wrapper {
    padding: 0;
  }
  .colors input::-webkit-color-swatch {
    border: 3px dashed var(--soft);
    border-radius: 50%;
  }
  .own-icon {
    display: flex;
    align-items: center;
    gap: 12px;
    color: var(--text);
  }
  .own-icon ha-icon {
    font-size: 28px;
  }
  .own-icon input {
    flex: 1;
    height: 48px;
    padding: 0 12px;
    border: 1px solid var(--soft);
    border-radius: 10px;
    background: none;
    font-size: 16px;
  }
  .own-icon input:invalid {
    border-color: var(--bad);
  }
  details {
    border: 1px solid var(--line);
    border-radius: 10px;
  }
  summary {
    display: flex;
    align-items: center;
    min-height: 48px;
    padding: 0 14px;
    font-weight: 600;
    cursor: pointer;
  }
  summary::after {
    width: 8px;
    height: 8px;
    margin-inline-start: auto;
    border: solid var(--soft);
    border-width: 0 2px 2px 0;
    content: "";
    rotate: 45deg;
  }
  [open] > summary::after {
    rotate: 225deg;
  }
  details > div {
    display: grid;
    gap: 14px;
    padding: 4px 14px 14px;
  }
  .key {
    text-align: center;
    user-select: text;
  }
  .total {
    display: flex;
    justify-content: space-between;
    padding: 0 4px;
  }
`;
