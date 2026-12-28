import type { Drawing } from '../engine/core/puppet';

export type Ctx = CanvasRenderingContext2D;
export type Colour = string;

export interface Touch {
  /** Width of the outline. 0 leaves it out. */
  line?: number;
  /** How far the shadow reaches in from the lower right, in units. 0 leaves it out. */
  shade?: number;
  /** How dark the shadow is, 0 to 1. */
  depth?: number;
}

/**
 * How a look puts a shape on the paper. The shapes themselves are the same for every look that is drawn here, so a
 * figure is designed only once.
 */
export interface Brush {
  shape(ctx: Ctx, path: Path2D, colour: Colour, touch?: Touch): void;
  /** A stroke, for folds, hair and the like. */
  line(ctx: Ctx, path: Path2D, width: number, colour?: Colour): void;
  /** Colour of lines. */
  ink: Colour;
  /** A large surface without an outline, such as a wall or a floor. Flat colour without this. */
  area?(ctx: Ctx, path: Path2D, colour: Colour | CanvasGradient): void;
}

/** SVG path language, in stage units. */
export const path = (d: string): Path2D => new Path2D(d);

export const oval = (x: number, y: number, rx: number, ry: number, turn = 0): Path2D => {
  const p = new Path2D();
  p.ellipse(x, y, rx, ry, (turn * Math.PI) / 180, 0, Math.PI * 2);
  return p;
};

export const box = (x: number, y: number, w: number, h: number, r = 0): Path2D => {
  const p = new Path2D();
  p.roundRect(x, y, w, h, r);
  return p;
};

/** The same numbers every time, so that a picture is the same picture tomorrow. */
export function dice(seed: number): (from?: number, to?: number) => number {
  let a = seed * 2654435761;
  return (from = 0, to = 1) => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return from + (((t ^ (t >>> 14)) >>> 0) / 4294967296) * (to - from);
  };
}

/** Pixels for one unit in the drawings of figures. */
export const DENSITY = 2;

/** One drawing of one part. The joint is in units. Around everything there is room for the outline. */
export function part(
  w: number,
  h: number,
  joint: [number, number],
  paint: (ctx: Ctx) => void,
): Drawing<HTMLCanvasElement> {
  const canvas = document.createElement('canvas');
  canvas.width = Math.ceil(w * DENSITY);
  canvas.height = Math.ceil(h * DENSITY);
  const ctx = canvas.getContext('2d') as Ctx;
  ctx.scale(DENSITY, DENSITY);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  paint(ctx);
  return { source: canvas, joint: [joint[0] * DENSITY, joint[1] * DENSITY], density: DENSITY };
}

/** Everything but the shape, for shadows that follow its edge. */
function outside(shape: Path2D, dx: number, dy: number): Path2D {
  const all = new Path2D();
  all.rect(-4000, -4000, 8000, 8000);
  all.addPath(shape, new DOMMatrix([1, 0, 0, 1, dx, dy]));
  return all;
}

/** Drawn animation: flat colours, one hard shadow, a clear dark outline. */
export const inkBrush: Brush = {
  ink: '#2a1a14',
  shape(ctx, shape, colour, { line = 5, shade = 9, depth = 0.2 } = {}) {
    ctx.fillStyle = colour;
    ctx.fill(shape);
    if (shade > 0) {
      ctx.save();
      ctx.clip(shape);
      ctx.fillStyle = `rgb(38 16 48 / ${depth})`;
      ctx.fill(outside(shape, -shade * 0.8, -shade), 'evenodd');
      ctx.restore();
    }
    if (line > 0) {
      ctx.strokeStyle = this.ink;
      ctx.lineWidth = line;
      ctx.stroke(shape);
    }
  },
  line(ctx, shape, width, colour) {
    ctx.strokeStyle = colour ?? this.ink;
    ctx.lineWidth = width;
    ctx.stroke(shape);
  },
};

/** Storybook: no hard outline, a soft shadow and a little light. Also what the painted sheets are painted over. */
export const washBrush: Brush = {
  ink: '#4a3026',
  shape(ctx, shape, colour, { line = 5, shade = 9, depth = 0.2 } = {}) {
    ctx.fillStyle = colour;
    ctx.fill(shape);
    if (shade > 0) {
      ctx.save();
      ctx.clip(shape);
      for (const part of [1.5, 1, 0.55]) {
        ctx.fillStyle = `rgb(70 34 50 / ${depth * 0.42})`;
        ctx.fill(outside(shape, -shade * part * 0.8, -shade * part), 'evenodd');
      }
      ctx.fillStyle = 'rgb(255 248 220 / 16%)';
      ctx.fill(outside(shape, shade * 0.5, shade * 0.62), 'evenodd');
      ctx.restore();
    }
    if (line > 0) {
      ctx.strokeStyle = 'rgb(74 44 34 / 72%)';
      ctx.lineWidth = Math.max(line * 0.34, 1);
      ctx.stroke(shape);
    }
  },
  line(ctx, shape, width, colour) {
    ctx.strokeStyle = colour ?? 'rgb(74 44 34 / 82%)';
    ctx.lineWidth = width * (colour ? 1 : 0.72);
    ctx.stroke(shape);
  },
};
