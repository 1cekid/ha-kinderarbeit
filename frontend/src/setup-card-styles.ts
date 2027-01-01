import { css } from "lit";

/** What setting up needs on top of the other styles. */
export const setupStyles = css`
  .list {
    gap: 8px;
  }
  .list > .task {
    min-height: 62px;
    padding: 8px 12px;
    border: 0;
    border-radius: 12px;
    background: var(--back);
    box-shadow: var(--shadow);
  }
  .task .minus .amount ha-icon {
    color: inherit;
  }
  form :disabled {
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
