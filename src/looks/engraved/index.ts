import type { Art } from '../../engine/play';
import type { DrawnPuppet } from '../../engine/view/figures';
import { plainLook } from '../../engine/view/picture';
import type { TreeFlags } from '../../game/state';
import { court, type Place, picture, waiting } from '../shapes/places';
import { engravedPeople } from './figures';
import { hatchBrush } from './ink';
import { engravedEnd, engravedMeadow } from './places';
import { Prints, SHEETS } from './prints';

const FOLDER = `${import.meta.env.BASE_URL}art/engraved/`;

export const loadImage = async (address: string): Promise<HTMLImageElement> => {
  const image = new Image();
  image.src = address;
  await image.decode();
  return image;
};

/** Paper puppets cut out of prints of the sixteenth, seventeenth and eighteenth centuries, in front of a landscape of 1741. */
export function engraved(): Art<TreeFlags> {
  let puppets: Record<string, DrawnPuppet> | undefined;
  let places: Record<string, ReturnType<Place>> | undefined;
  return {
    look: { ...plainLook(), id: 'engraved', name: 'Engraved', lean: [16, 6] },
    load: async (_state, progress) => {
      if (puppets) return progress(1);
      const names = [...Array.from({ length: SHEETS }, (_, i) => `figures-${i}`), 'hollow', 'ground'];
      let done = 0;
      const images = await Promise.all(
        names.map(async (name) => {
          const image = await loadImage(`${FOLDER}${name}.webp`);
          done += 1;
          progress((done / names.length) * 0.8);
          return image;
        }),
      );
      const [land, ground] = images.splice(SHEETS) as [HTMLImageElement, HTMLImageElement];
      const prints = new Prints(images);
      puppets = engravedPeople(prints);
      const meadow = engravedMeadow(land, ground, prints)(hatchBrush);
      places = {
        meadow,
        road: meadow,
        court: court(hatchBrush),
        waiting: waiting(hatchBrush),
        end: engravedEnd(land, ground, prints)(hatchBrush),
      };
      progress(1);
    },
    puppets: () => puppets ?? {},
    paint: ({ view }) => {
      const place = places?.[view] ?? places?.meadow;
      if (!place) return { key: 'engraved-nothing', passes: { picture: [] } };
      return picture(`engraved-${view === 'road' ? 'meadow' : view}`, place);
    },
  };
}
