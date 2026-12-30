import { html } from "lit";

/** Load what Home Assistant shows formatted text with; it only does so when needed. */
export async function loadMarkdown(): Promise<void> {
  if (customElements.get("ha-markdown")) return;
  const helpers = await window.loadCardHelpers?.();
  helpers?.createCardElement({ type: "markdown", content: "" });
  await customElements.whenDefined("ha-markdown");
}

/** Show formatted text; without Home Assistant's element at least as it was typed. */
export function markdown(text: string) {
  return customElements.get("ha-markdown")
    ? html`<ha-markdown breaks .content=${text}></ha-markdown>`
    : html`<p>${text}</p>`;
}

/** The text without its formatting, to be read aloud. */
export function plain(text: string): string {
  return text
    .split("\n")
    .map((line) =>
      line
        .replace(/^\s*(?:#{1,6}|>|[-*+]|\d+[.)])\s+/, "")
        .replace(/^\[[ x]\]\s+/i, "")
        .replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1")
        .replace(/(\*\*|__|~~|`)(.+?)\1/g, "$2")
        .replace(/(^|[^\w*])[*_](\S(?:.*?\S)?)[*_](?!\w)/g, "$1$2")
        .trim(),
    )
    .filter((line) => /[\p{L}\p{N}]/u.test(line))
    .map((line, index, lines) =>
      index < lines.length - 1 && !/[.!?:;,]$/.test(line) ? `${line}.` : line,
    )
    .join(" ");
}
