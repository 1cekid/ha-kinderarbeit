import { css } from "lit";

/** What the setup card needs on top of the styles of the parents' card. */
export const adminStyles = css`
  .tabs {
    display: flex;
    background: var(--band);
    color: #fff;
  }
  .tabs button {
    display: flex;
    flex: 1 1 auto;
    align-items: center;
    justify-content: center;
    gap: 6px;
    min-height: 48px;
    padding: 0 6px;
    font-weight: 600;
  }
  .tabs [aria-selected="true"] {
    border-radius: 12px 12px 0 0;
    background: var(--page);
    color: var(--main);
  }
  .tabs small {
    color: inherit;
    font-weight: 400;
  }
  /* Not those in a dialog. */
  section > .tasks {
    gap: 8px;
  }
  section button.task {
    min-height: 62px;
    padding: 8px 12px;
    border: 0;
    border-radius: 12px;
    box-shadow: var(--shadow);
  }
  section button.task:not(.colored) {
    background: var(--back);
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

  :disabled {
    opacity: 0.5;
  }
  .photo > .face {
    width: 72px;
    height: 72px;
    font-size: 32px;
  }
  .photo > .face ha-icon {
    font-size: 42px;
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
