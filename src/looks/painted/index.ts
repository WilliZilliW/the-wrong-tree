import type { Drawing } from '../../engine/core/puppet';
import type { Art } from '../../engine/play';
import type { DrawnPuppet } from '../../engine/view/figures';
import { type Picture, plainLook } from '../../engine/view/picture';
import type { TreeFlags } from '../../game/state';
import { type Ctx, washBrush } from '../brush';
import { loadImage } from '../engraved';
import { people } from '../shapes/people';
import { court, end, meadow, type Place, waiting } from '../shapes/places';
import { showInside, takeBites } from '../shapes/things';
import list from './layout.json';

const FOLDER = `${import.meta.env.BASE_URL}art/painted/`;
const PLACES: Record<string, Place> = { meadow, court, waiting, end };

interface Sheet {
  scale: number;
  parts: { names: string[]; at: [number, number]; size: [number, number] }[];
}
const SHEETS = list.sheets as unknown as Record<string, Sheet>;
const LAYERS = list.layers as unknown as Record<string, [number, number, number, number]>;

/** The tooth of the paper: light and dark specks, a little longer than they are wide, as from a pencil. */
function tooth(): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d') as Ctx;
  let seed = 7;
  const next = (): number => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  for (let i = 0; i < 2600; i++) {
    ctx.fillStyle = i % 2 ? 'rgb(255 250 235 / 26%)' : 'rgb(70 40 30 / 17%)';
    ctx.fillRect(next() * 128, next() * 128, 1 + next(), 1 + next() * 2.4);
  }
  return canvas;
}

/** A face that the game has drawn itself gets the paper of the painting under it. */
function grained(drawing: Drawing<HTMLCanvasElement>, grain: HTMLCanvasElement): Drawing<HTMLCanvasElement> {
  const { width, height } = drawing.source;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d') as Ctx;
  ctx.drawImage(drawing.source, 0, 0);
  ctx.globalCompositeOperation = 'source-atop';
  ctx.fillStyle = ctx.createPattern(grain, 'repeat') as CanvasPattern;
  ctx.fillRect(0, 0, width, height);
  return { ...drawing, source: canvas };
}

function bitten(
  whole: Drawing<HTMLCanvasElement>,
  bites: number,
  grain: HTMLCanvasElement,
): Drawing<HTMLCanvasElement> {
  const sheet = (paint: (ctx: Ctx) => void): Drawing<HTMLCanvasElement> => {
    const canvas = document.createElement('canvas');
    canvas.width = whole.source.width;
    canvas.height = whole.source.height;
    const ctx = canvas.getContext('2d') as Ctx;
    ctx.save();
    ctx.scale(whole.density ?? 1, whole.density ?? 1);
    paint(ctx);
    ctx.restore();
    return { ...whole, source: canvas };
  };
  const inside = grained(
    sheet((ctx) => showInside(ctx, washBrush, bites)),
    grain,
  );
  const cake = sheet(() => {});
  const ctx = cake.source.getContext('2d') as Ctx;
  ctx.drawImage(whole.source, 0, 0);
  ctx.save();
  ctx.scale(whole.density ?? 1, whole.density ?? 1);
  takeBites(ctx, bites);
  ctx.restore();
  ctx.drawImage(inside.source, 0, 0);
  return cake;
}

/** The drawn figures, with every part that has been painted exchanged for its painting. Faces stay drawn. */
function dressed(sheets: Record<string, HTMLImageElement>): Record<string, DrawnPuppet> {
  const everybody = people(washBrush);
  const painted = new Set(Object.values(SHEETS).flatMap(({ parts }) => parts.flatMap(({ names }) => names)));
  const grain = tooth();
  for (const [who, { parts }] of Object.entries(everybody))
    for (const part of parts)
      for (const [shows, drawing] of Object.entries(part.drawings))
        if (!painted.has(`${who}/${part.id}/${shows}`) && (drawing.source as HTMLCanvasElement).width > 0)
          part.drawings[shows] = grained(drawing as Drawing<HTMLCanvasElement>, grain);
  for (const [name, { scale, parts }] of Object.entries(SHEETS))
    for (const { names, at, size } of parts) {
      const [w, h] = [Math.round(size[0] * scale), Math.round(size[1] * scale)];
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d') as Ctx;
      ctx.drawImage(sheets[name] as HTMLImageElement, at[0], at[1], w, h, 0, 0, w, h);
      for (const full of names) {
        const [who, id, shows] = full.split('/') as [string, string, string];
        const part = everybody[who]?.parts.find((p) => p.id === id);
        const drawing = part?.drawings[shows] as Drawing<HTMLCanvasElement> | undefined;
        if (!part || !drawing) throw new Error(`No such part: ${full}`);
        part.drawings[shows] = {
          source: canvas,
          joint: [drawing.joint[0] * scale, drawing.joint[1] * scale],
          density: (drawing.density ?? 1) * scale,
        };
      }
    }
  // The bites are taken out of the painted cake, so that it is still the same one.
  for (const bites of [2, 3]) {
    const whole = everybody.cake?.parts[0]?.drawings.plain as Drawing<HTMLCanvasElement>;
    const plain = bitten(whole, bites, grain);
    const part = everybody[`cake-${bites}`]?.parts[0];
    if (part) part.drawings.plain = plain;
  }
  return everybody;
}

/** A storybook in watercolour. The drawings are the same as in the drawn look, painted over by a model. */
export function painted(): Art<TreeFlags> {
  let puppets: Record<string, DrawnPuppet> | undefined;
  const images = new Map<string, HTMLImageElement>();
  const image = (name: string): HTMLImageElement => images.get(name) as HTMLImageElement;
  const places = new Map<string, Picture>();
  return {
    look: { ...plainLook(), id: 'painted', name: 'Painted', lean: [0, 0] },
    load: async (_state, progress) => {
      if (puppets) return progress(1);
      const names = [
        ...Object.keys(SHEETS).map((name) => `sheet-${name}`),
        ...Object.keys(PLACES),
        ...Object.keys(LAYERS).map((name) => `layer-${name}`),
      ];
      let done = 0;
      await Promise.all(
        names.map(async (name) => {
          images.set(name, await loadImage(`${FOLDER}${name}.webp`));
          done += 1;
          progress((done / names.length) * 0.9);
        }),
      );
      puppets = dressed(
        Object.fromEntries(Object.keys(SHEETS).map((name) => [name, image(`sheet-${name}`)])),
      );
      progress(1);
    },
    puppets: () => puppets ?? {},
    paint: ({ view }) => {
      const name = PLACES[view] ? view : 'meadow';
      const known = places.get(name);
      if (known) return known;
      const make = PLACES[name] as Place;
      const made: Picture = {
        key: `painted-${name}`,
        passes: { picture: [(ctx) => ctx.drawImage(image(name), 0, 0, 1920, 1080)] },
        layers: make(washBrush).layers.map((layer) => {
          const [x, y, w, h] = LAYERS[`${name}-${layer.id}`] as [number, number, number, number];
          return {
            ...layer,
            key: `painted-${layer.key}`,
            paint: [(ctx: Ctx) => ctx.drawImage(image(`layer-${name}-${layer.id}`), x, y, w, h)],
          };
        }),
      };
      places.set(name, made);
      return made;
    },
  };
}
