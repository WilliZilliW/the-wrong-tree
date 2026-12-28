import type { Art } from '../engine/play';
import type { DrawnPuppet } from '../engine/view/figures';
import { plainLook } from '../engine/view/picture';
import type { TreeFlags } from '../game/state';
import { inkBrush } from './brush';
import { people } from './shapes/people';
import { court, end, meadow, type Place, picture, waiting } from './shapes/places';

const PLACES: Record<string, Place> = { meadow, court, waiting, road: meadow, end };

/** Drawn animation: clear outlines, flat colours and one shadow. Everything is drawn by code. */
export function drawn(): Art<TreeFlags> {
  let puppets: Record<string, DrawnPuppet> | undefined;
  const places = new Map<string, ReturnType<Place>>();
  return {
    look: { ...plainLook(), id: 'drawn', name: 'Drawn', lean: [16, 6] },
    load: async (_state, progress) => {
      puppets ??= people(inkBrush);
      progress(1);
    },
    puppets: () => puppets ?? {},
    paint: ({ view }) => {
      const make = PLACES[view] ?? meadow;
      const place = places.get(view) ?? make(inkBrush);
      places.set(view, place);
      return picture(`drawn-${make === meadow ? 'meadow' : view}`, place);
    },
  };
}
