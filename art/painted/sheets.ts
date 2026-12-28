import type { Ctx } from '../../src/looks/brush';
import { washBrush } from '../../src/looks/brush';
import { people } from '../../src/looks/shapes/people';
import { court, end, meadow, waiting } from '../../src/looks/shapes/places';

/**
 * What the storybook look is painted over. The places come with everything that stands in them, and the figures as
 * sheets of loose parts. `sheets.mjs` saves them, a model paints them, and `cut.py` cuts the parts out again.
 */
const W = 1344;
const H = 752;
const GAP = 16;
export const PAPER = '#e9e2d0';
const SHEETS: Record<string, string[]> = {
  one: ['lady', 'bailiff', 'sloe'],
  two: ['sallow', 'rowan', 'elder'],
  three: ['first', 'second', 'beech'],
  four: ['birch', 'clerk', 'judge'],
  five: ['oak', 'fir', 'judge-open'],
  hero: ['hero', 'hero-post', 'hero-tied'],
  bull: ['bull', 'eagle', 'cake', 'hook', 'page', 'letter'],
  bench: ['bench', 'scales'],
};
/** Too small to be painted by anybody but the game itself. */
const FACE = /^(eyes|brow|nose|mouth|face-\d+|stones|leaf|pen-\d+)$/;

interface Piece {
  names: string[];
  canvas: HTMLCanvasElement;
}

const everybody = people(washBrush);
function pieces(names: string[]): Piece[] {
  const found = new Map<string, Piece>();
  for (const name of names)
    for (const part of everybody[name]?.parts ?? []) {
      if (FACE.test(part.id)) continue;
      for (const [shows, { source }] of Object.entries(part.drawings)) {
        const canvas = source as HTMLCanvasElement;
        if (canvas.width < 20) continue;
        const url = canvas.toDataURL();
        const known = found.get(url) ?? { names: [], canvas };
        known.names.push(`${name}/${part.id}/${shows}`);
        found.set(url, known);
      }
    }
  return [...found.values()].sort((a, b) => b.canvas.height - a.canvas.height);
}

/** Rows, as large as they fit. */
function lay(all: Piece[]): { scale: number; at: [number, number][] } {
  for (let scale = 1.1; scale > 0.1; scale -= 0.01) {
    const at: [number, number][] = [];
    let [x, y, row] = [GAP, GAP, 0];
    for (const { canvas } of all) {
      const [w, h] = [canvas.width * scale, canvas.height * scale];
      if (x + w + GAP > W) [x, y, row] = [GAP, y + row + GAP, 0];
      at.push([Math.round(x), Math.round(y)]);
      x += w + GAP;
      row = Math.max(row, h);
    }
    if (y + row + GAP <= H) return { scale, at };
  }
  throw new Error('Does not fit');
}

const save = (paint: (ctx: Ctx) => void, w = W, h = H): string => {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  paint(canvas.getContext('2d') as Ctx);
  return canvas.toDataURL('image/png');
};

const pictures: Record<string, string> = {};
const layout: Record<string, unknown> = {};
for (const [name, names] of Object.entries(SHEETS)) {
  const all = pieces(names);
  const { scale, at } = lay(all);
  const draw = (ctx: Ctx) => {
    ctx.imageSmoothingQuality = 'high';
    for (const [i, { canvas }] of all.entries()) {
      const [x, y] = at[i] as [number, number];
      ctx.drawImage(canvas, x, y, canvas.width * scale, canvas.height * scale);
    }
  };
  pictures[`sheet-${name}`] = save((ctx) => {
    ctx.fillStyle = PAPER;
    ctx.fillRect(0, 0, W, H);
    draw(ctx);
  });
  pictures[`mask-${name}`] = save(draw);
  layout[name] = {
    scale,
    parts: all.map(({ names, canvas }, i) => ({ names, at: at[i], size: [canvas.width, canvas.height] })),
  };
}
for (const [name, make] of Object.entries({ meadow, court, waiting, end })) {
  const { back, layers } = make(washBrush);
  const layer = (ctx: Ctx, only?: string) => {
    ctx.scale(W / 1920, H / 1080);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    if (!only) back(ctx);
    for (const { id, paint } of layers)
      if (!only || only === id)
        for (const one of paint) {
          ctx.save();
          one(ctx);
          ctx.restore();
        }
  };
  // Tufts of grass stay out of the picture at the back: figures walk behind them, and they are painted by themselves.
  pictures[`place-${name}`] = save((ctx) => layer(ctx));
  for (const { id } of layers)
    pictures[`layer-${name}-${id}`] = save((ctx) => layer(ctx, id));
}
Object.assign(window, { sheets: { pictures, layout } });
document.title = 'ready';
