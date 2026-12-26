import type { ReactiveController, ReactiveControllerHost } from "lit";

export const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

const COLORS = ["#f7c325", "#e8443a", "#f7f1e3", "#2f6fd6", "#2f8f5b"];

/** Throw confetti from the middle of an element, above everything else. */
export function confetti(from: Element): void {
  if (calm()) return;
  const box = from.getBoundingClientRect();
  const canvas = document.createElement("canvas");
  canvas.width = innerWidth;
  canvas.height = innerHeight;
  canvas.style.cssText =
    "position:fixed;inset:0;width:100%;height:100%;margin:0;padding:0;border:0;background:none;pointer-events:none;z-index:9999";
  // In the top layer, so it also shows above an open dialog.
  canvas.popover = "manual";
  document.body.append(canvas);
  canvas.showPopover?.();
  const draw = canvas.getContext("2d")!;
  const pieces = Array.from({ length: 70 }, (_, index) => ({
    x: box.x + box.width / 2,
    y: box.y + box.height / 2,
    dx: (Math.random() - 0.5) * 13,
    dy: -Math.random() * 14 - 3,
    turn: Math.random() * 6,
    color: COLORS[index % COLORS.length]!,
  }));
  const duration = 1400;
  let start: number | undefined;
  let last = 0;
  const frame = (time: number) => {
    start ??= last = time;
    const age = time - start;
    if (age >= duration) return canvas.remove();
    // Independent of the refresh rate; one step is 1/60 s.
    const step = Math.min((time - last) / 16.7, 3);
    last = time;
    draw.clearRect(0, 0, canvas.width, canvas.height);
    draw.globalAlpha = Math.min(1, (duration - age) / 400);
    for (const piece of pieces) {
      piece.dy += 0.5 * step;
      piece.x += piece.dx * step;
      piece.y += piece.dy * step;
      piece.turn += 0.2 * step;
      draw.save();
      draw.translate(piece.x, piece.y);
      draw.rotate(piece.turn);
      draw.fillStyle = piece.color;
      draw.fillRect(-5, -3, 11, 7);
      draw.restore();
    }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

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
