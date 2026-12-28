import type { Drawing } from '../../engine/core/puppet';
import type { DrawnPuppet } from '../../engine/view/figures';
import { type Brush, type Ctx, DENSITY } from '../brush';

/** Black of an old print, which is brown. */
export const INK = '#2c1c16';
export const PAPER = '#f4ead2';

type Rgb = [number, number, number];
const rgb = (hex: string): Rgb => {
  const n = Number.parseInt(hex.slice(1), 16);
  return [n >> 16, (n >> 8) & 255, n & 255];
};
const css = (c: Rgb): string => `rgb(${c.map(Math.round).join(' ')})`;
const mix = (a: Rgb, b: Rgb, part: number): Rgb =>
  [0, 1, 2].map((i) => (a[i] as number) * (1 - part) + (b[i] as number) * part) as Rgb;

/** The colour as a thin wash that has stood on paper for two hundred and eighty years. */
export const aged = (colour: string): string =>
  /^#[0-9a-f]{6}$/i.test(colour) ? css(mix(rgb(colour), rgb(PAPER), 0.3)) : colour;
/** The same wash where it has run together. */
export const pooled = (colour: string): string =>
  /^#[0-9a-f]{6}$/i.test(colour) ? css(mix(rgb(colour), [96, 58, 60], 0.24)) : colour;

/**
 * Lines of a graver, in a square that can be laid beside itself. `across` and `along` say how many lines cross each
 * side, and `weight` how much of the paper they cover.
 */
function hatch(across: number, along: number, weight: number, strength: number): HTMLCanvasElement {
  const side = 288;
  const canvas = document.createElement('canvas');
  canvas.width = side;
  canvas.height = side;
  const ctx = canvas.getContext('2d') as Ctx;
  const image = ctx.createImageData(side, side);
  const [r, g, b] = rgb(INK);
  const round = (Math.PI * 2) / side;
  for (let y = 0; y < side; y++)
    for (let x = 0; x < side; x++) {
      // Lines from a steady hand, but still from a hand.
      const sway = 0.16 * Math.sin((x + 2 * y) * round) + 0.12 * Math.sin((3 * x - y) * round + 1.7);
      const phase = (x * across + y * along) / side + sway;
      const from = Math.abs(phase - Math.floor(phase) - 0.5) * 2;
      const wide = weight * (0.82 + 0.3 * Math.sin((2 * x - 3 * y) * round + 0.6));
      const period = side / Math.hypot(across, along);
      const cover = Math.min(Math.max((wide - from) * period * 0.5 + 0.5, 0), 1);
      const i = (y * side + x) * 4;
      image.data[i] = r;
      image.data[i + 1] = g;
      image.data[i + 2] = b;
      image.data[i + 3] = 255 * cover * strength;
    }
  ctx.putImageData(image, 0, 0);
  return canvas;
}

interface Hatches {
  light: CanvasPattern;
  dark: CanvasPattern;
  cross: CanvasPattern;
  level: CanvasPattern;
}
let hatches: Hatches | undefined;
function lines(): Hatches {
  if (hatches) return hatches;
  const ctx = document.createElement('canvas').getContext('2d') as Ctx;
  // One unit is two pixels of the tile, as in the drawings themselves.
  const pattern = (...args: Parameters<typeof hatch>): CanvasPattern => {
    const made = ctx.createPattern(hatch(...args), 'repeat') as CanvasPattern;
    made.setTransform(new DOMMatrix().scale(1 / DENSITY));
    return made;
  };
  hatches = {
    light: pattern(22, 26, 0.2, 0.42),
    dark: pattern(22, 26, 0.42, 0.78),
    cross: pattern(-27, 20, 0.36, 0.72),
    level: pattern(1, 34, 0.24, 0.4),
  };
  return hatches;
}

const outside = (shape: Path2D, dx: number, dy: number): Path2D => {
  const all = new Path2D();
  all.rect(-4000, -4000, 8000, 8000);
  all.addPath(shape, new DOMMatrix([1, 0, 0, 1, dx, dy]));
  return all;
};

/** Copperplate: a pale wash, and all light and shade in lines. */
export const hatchBrush: Brush = {
  ink: INK,
  shape(ctx, shape, colour, { line = 5, shade = 9, depth = 0.2 } = {}) {
    ctx.fillStyle = aged(colour);
    ctx.fill(shape);
    if (shade > 0) {
      const { light, dark, cross } = lines();
      const reach = shade * (depth < 0.15 ? 0.6 : 1.25);
      ctx.save();
      ctx.clip(shape);
      ctx.fillStyle = light;
      ctx.fill(shape);
      ctx.fillStyle = 'rgb(90 50 56 / 14%)';
      ctx.fill(outside(shape, -reach * 0.8, -reach), 'evenodd');
      ctx.fillStyle = dark;
      ctx.fill(outside(shape, -reach * 0.8, -reach), 'evenodd');
      ctx.fillStyle = cross;
      ctx.fill(outside(shape, -reach * 0.4, -reach * 0.5), 'evenodd');
      ctx.restore();
    }
    if (line > 0) {
      ctx.strokeStyle = INK;
      ctx.lineWidth = Math.max(line * 0.42, 1);
      ctx.stroke(shape);
    }
  },
  line(ctx, shape, width, colour) {
    ctx.strokeStyle = colour ? aged(colour) : INK;
    ctx.lineWidth = colour ? width : Math.max(width * 0.6, 1);
    ctx.stroke(shape);
  },
  area(ctx, shape, colour) {
    ctx.fillStyle = typeof colour === 'string' ? aged(colour) : colour;
    ctx.fill(shape);
    ctx.fillStyle = lines().level;
    ctx.fill(shape);
  },
};

const blank = (w: number, h: number): [HTMLCanvasElement, Ctx] => {
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(Math.ceil(w), 1);
  canvas.height = Math.max(Math.ceil(h), 1);
  return [canvas, canvas.getContext('2d') as Ctx];
};

/** Everything is cut out of a sheet with scissors, so there is paper left round the edges, and a shadow under it. */
export function cutOut(drawing: Drawing<HTMLCanvasElement>, rim = 2.6): Drawing<HTMLCanvasElement> {
  const { source, joint, density = 1 } = drawing;
  const edge = Math.ceil((rim + 4) * density);
  const [w, h] = [source.width + edge * 2, source.height + edge * 2];
  const [shape, s] = blank(source.width, source.height);
  s.drawImage(source, 0, 0);
  s.globalCompositeOperation = 'source-in';
  s.fillStyle = PAPER;
  s.fillRect(0, 0, w, h);
  const [paper, p] = blank(w, h);
  const r = rim * density;
  for (let i = 0; i < 16; i++) {
    const turn = (i * Math.PI) / 8;
    p.drawImage(shape, edge + Math.cos(turn) * r, edge + Math.sin(turn) * r);
  }
  const [canvas, ctx] = blank(w, h);
  ctx.shadowColor = 'rgb(48 24 18 / 55%)';
  ctx.shadowBlur = 2.4 * density;
  ctx.shadowOffsetX = 0.9 * density;
  ctx.shadowOffsetY = 1.5 * density;
  ctx.drawImage(paper, 0, 0);
  ctx.shadowColor = 'transparent';
  ctx.drawImage(source, edge, edge);
  return { source: canvas, joint: [joint[0] + edge, joint[1] + edge], density };
}

/** The same for everything a figure is made of. `keep` names the parts that are not cut out. */
export function cutOutAll(puppet: DrawnPuppet, keep: RegExp = /^$/): DrawnPuppet {
  return {
    ...puppet,
    parts: puppet.parts.map((part) =>
      keep.test(part.id)
        ? part
        : {
            ...part,
            drawings: Object.fromEntries(
              Object.entries(part.drawings).map(([name, drawing]) => [
                name,
                drawing.source instanceof HTMLCanvasElement && drawing.source.width > 8
                  ? cutOut(drawing as Drawing<HTMLCanvasElement>)
                  : drawing,
              ]),
            ),
          },
    ),
  };
}
