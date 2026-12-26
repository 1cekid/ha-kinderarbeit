import type { ReactiveController, ReactiveControllerHost } from "lit";

export const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Lets elements with a `data-id` glide to their new place, and new ones pop up. */
export class GlideController implements ReactiveController {
  private _before?: Map<string, DOMRect>;

  constructor(private _host: ReactiveControllerHost & { renderRoot: ParentNode }) {
    _host.addController(this);
  }

  private _elements(): HTMLElement[] {
    return [...(this._host.renderRoot?.querySelectorAll<HTMLElement>("[data-id]") ?? [])];
  }

  hostUpdate(): void {
    this._before = new Map(
      this._elements().map((el) => [el.dataset.id!, el.getBoundingClientRect()]),
    );
  }

  hostUpdated(): void {
    const before = this._before;
    if (!before?.size || calm()) return;
    for (const el of this._elements()) {
      const from = before.get(el.dataset.id!);
      if (!from) {
        el.animate(
          [
            { scale: 0.6, opacity: 0 },
            { scale: 1, opacity: 1 },
          ],
          { duration: 320, easing: "cubic-bezier(.3,1.6,.5,1)" },
        );
        continue;
      }
      const to = el.getBoundingClientRect();
      const x = from.left - to.left;
      const y = from.top - to.top;
      if (Math.abs(x) + Math.abs(y) < 1) continue;
      el.animate([{ translate: `${x}px ${y}px` }, { translate: "0 0" }], {
        duration: 420,
        easing: "cubic-bezier(.3,1.4,.5,1)",
      });
    }
  }
}
