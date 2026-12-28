import type { Art } from '../engine/play';
import type { TreeFlags } from '../game/state';
import { drawn } from '../looks/drawn';
import { engraved } from '../looks/engraved';
import { painted } from '../looks/painted';

/** The looks of the style test, in the order of the button. */
export const arts: Art<TreeFlags>[] = [engraved(), painted(), drawn()];
