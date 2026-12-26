import { calm } from "./motion";
import type { ChildView } from "./view";

type Kind = ChildView["child"]["confetti"];

/** One flying piece. Speeds are pixels per step, a step is 1/60 s. */
interface Piece {
  x: number;
  y: number;
  dx: number;
  dy: number;
  color: string;
  /** Steps until it's gone. */
  life: number;
  /** Steps until it appears. */
  delay?: number;
  gravity?: number;
  /** How much of the speed is left after a step. */
  drag?: number;
  turn?: number;
  spin?: number;
  /** Drawn from a 24x24 icon; else a snippet of paper, or a spark. */
  shape?: Path2D | "spark";
  size?: number;
}

const COLORS = ["#f7c325", "#ff7b6e", "#f7f1e3", "#5b95f5", "#4fbf80"];
const GOLD = ["#f7c325", "#ffe07a", "#ffffff"];
const STAR =
  "M12,17.27L18.18,21L16.54,13.97L22,9.24L14.81,8.62L12,2L9.19,8.62L2,9.24L7.45,13.97L5.82,21L12,17.27Z";
const BALLOON =
  "M13.16,12.74L14,14H12.5C12.35,16.71 12,19.41 11.5,22.08L10.5,21.92C11,19.3 11.34,16.66 11.5,14H10L10.84,12.74C8.64,11.79 7,8.36 7,6A5,5 0 0,1 12,1A5,5 0 0,1 17,6C17,8.36 15.36,11.79 13.16,12.74Z";

const between = (min: number, max: number) => min + Math.random() * (max - min);
const pick = (from: string[], index: number) => from[index % from.length]!;
const pieces = (count: number, make: (index: number) => Piece) =>
  Array.from({ length: count }, (_, index) => make(index));

/** Thrown up from one point. */
const thrown = (x: number, y: number) => ({
  x,
  y,
  dx: between(-7.5, 7.5),
  dy: between(-19, -3),
  gravity: 0.5,
  life: 95,
  turn: between(0, 6),
  spin: 0.14,
});

function icons(x: number, y: number, count: number, path: string, colors: string[]) {
  const shape = new Path2D(path);
  return pieces(count, (index) => ({
    ...thrown(x, y),
    shape,
    size: between(0.8, 1.8),
    color: pick(colors, index),
  }));
}

function fireworks(): Piece[] {
  return [0, 1, 2, 3].flatMap((burst) => {
    const x = innerWidth * between(0.15, 0.85);
    const y = innerHeight * between(0.12, 0.5);
    return pieces(44, (index) => {
      const angle = (index / 44) * 2 * Math.PI;
      const speed = between(3, 7);
      return {
        x,
        y,
        dx: Math.cos(angle) * speed,
        dy: Math.sin(angle) * speed,
        gravity: 0.06,
        drag: 0.96,
        life: 62,
        delay: burst * 13,
        shape: "spark" as const,
        color: pick(COLORS, burst),
      };
    });
  });
}

function balloons(): Piece[] {
  const shape = new Path2D(BALLOON);
  return pieces(16, (index) => ({
    x: innerWidth * Math.random(),
    y: innerHeight + between(40, 260),
    dx: between(-0.6, 0.6),
    dy: between(-10, -6),
    life: 190,
    shape,
    size: between(2.2, 3.6),
    color: pick(COLORS, index),
  }));
}

function create(kind: Kind, x: number, y: number, currency?: string): Piece[] {
  switch (kind) {
    case "none":
      return [];
    case "stars":
      return icons(x, y, 45, STAR, GOLD);
    case "currency":
      return icons(x, y, 30, currency ?? STAR, GOLD.slice(0, 1));
    case "fireworks":
      return fireworks();
    case "balloons":
      return balloons();
    default:
      return pieces(90, (index) => ({ ...thrown(x, y), color: pick(COLORS, index) }));
  }
}

function paint(draw: CanvasRenderingContext2D, piece: Piece): void {
  const { shape, size = 1 } = piece;
  draw.save();
  draw.translate(piece.x, piece.y);
  draw.rotate(piece.turn ?? 0);
  draw.globalAlpha = Math.min(1, piece.life / 25);
  draw.fillStyle = piece.color;
  if (shape === "spark") {
    draw.beginPath();
    draw.arc(0, 0, 3.4, 0, 2 * Math.PI);
    draw.fill();
  } else if (shape) {
    draw.scale(size, size);
    draw.translate(-12, -12);
    draw.fill(shape);
  } else draw.fillRect(-6, -3.5, 12, 7);
  draw.restore();
}

/** Let confetti fly from an element, above everything else. */
export function confetti(kind: Kind, from: Element, currency?: string): void {
  if (calm()) return;
  const box = from.getBoundingClientRect();
  let flying = create(
    kind,
    box.x + box.width / 2,
    box.y + box.height / 2,
    currency,
  );
  if (!flying.length) return;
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
  let last: number | undefined;
  const frame = (time: number) => {
    // Independent of the refresh rate.
    const step = Math.min((time - (last ?? time)) / 16.7, 3);
    last = time;
    draw.clearRect(0, 0, canvas.width, canvas.height);
    for (const piece of flying) {
      if (piece.delay && piece.delay > 0) {
        piece.delay -= step;
        continue;
      }
      const drag = (piece.drag ?? 1) ** step;
      piece.life -= step;
      piece.dx *= drag;
      piece.dy = piece.dy * drag + (piece.gravity ?? 0) * step;
      piece.x += piece.dx * step;
      piece.y += piece.dy * step;
      piece.turn = (piece.turn ?? 0) + (piece.spin ?? 0) * step;
      if (piece.life > 0) paint(draw, piece);
    }
    flying = flying.filter((piece) => piece.life > 0);
    if (flying.length) requestAnimationFrame(frame);
    else canvas.remove();
  };
  requestAnimationFrame(frame);
}
