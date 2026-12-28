import type { Art } from '../engine/play';
import type { TreeFlags } from '../game/state';
import { drawn } from '../looks/drawn';

/** The looks of the style test, in the order of the button. */
export const arts: Art<TreeFlags>[] = [drawn()];
