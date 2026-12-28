import type { Drawing } from '../../engine/core/puppet';
import type { Art } from '../../engine/play';
import type { DrawnPuppet } from '../../engine/view/figures';
import { type Picture, plainLook } from '../../engine/view/picture';
import type { TreeFlags } from '../../game/state';
import { type Ctx, washBrush } from '../brush';
import { loadImage } from '../engraved';
import { people } from '../shapes/people';
import { court, end, meadow, type Place, waiting } from '../shapes/places';
import list from './layout.json';

const FOLDER = `${import.meta.env.BASE_URL}art/painted/`;
const PLACES: Record<string, Place> = { meadow, court, waiting, end };

interface Sheet {
  scale: number;
  parts: { names: string[]; at: [number, number]; size: [number, number] }[];
}
const SHEETS = list.sheets as unknown as Record<string, Sheet>;
const LAYERS = list.layers as unknown as Record<string, [number, number, number, number]>;

/** The drawn figures, with every part that has been painted exchanged for its painting. Faces stay drawn. */
function dressed(sheets: Record<string, HTMLImageElement>): Record<string, DrawnPuppet> {
  const everybody = people(washBrush);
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
