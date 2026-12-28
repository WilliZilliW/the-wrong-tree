import type { Floor } from '../engine/core/walk';
import type { Cast } from '../engine/view/figures';
import {
  BAILIFF,
  bites,
  CLERK,
  ELDER,
  FIRST,
  JUDGE,
  LADY,
  ROWAN,
  SALLOW,
  SECOND,
  SLOE,
  type State,
  tied,
} from '../game/state';

/** Who stands where in every place. The rooms are drawn to fit this, in every look. */

/** Somewhere above the picture, for things that are only seen while something is done with them. */
export const AWAY = { x: 960, y: -500 };
/** Where he stands while the bull has his rope. */
export const HELD = { x: 630, y: 880 };
export const CAKE = { x: 785, y: 965 };
/** In the branches of a lady. */
export const UP = { x: 1044, y: 736 };
/** The bull while he only eats grass, and then nearer every time that something is done. */
export const BULL = [230, 280, 330, 380] as const;
export const SCALES = { x: 1428, y: 545 };
/** The left pan of the scales. */
export const PAN = { x: 1336, y: 474 };
export const DOCK = { x: 440, y: 885 };

const box = (x0: number, y0: number, x1: number, y1: number): [number, number][] => [
  [x0, y0],
  [x1, y0],
  [x1, y1],
  [x0, y1],
];

export function floor(state: State): Floor | undefined {
  const { view, flags } = state;
  if (view === 'meadow' && (tied(state) || flags.hook === 'exhibit')) return undefined;
  if (view === 'meadow' || view === 'road')
    return {
      area: box(690, 830, 1640, 960),
      ...(view === 'meadow' && { blocks: [box(800, 830, 1000, 878)] }),
      far: { y: 830, scale: 0.97 },
      near: { y: 960, scale: 1.05 },
    };
  if (view === 'court')
    return {
      area: box(300, 790, 1700, 930),
      blocks: [box(300, 895, 582, 921)],
      far: { y: 790, scale: 0.94 },
      near: { y: 930, scale: 1.02 },
    };
  if (view === 'waiting')
    return {
      area: box(420, 800, 1840, 940),
      blocks: [box(1008, 800, 1276, 894), box(1300, 800, 1735, 846)],
      far: { y: 800, scale: 0.94 },
      near: { y: 940, scale: 1.03 },
    };
  return undefined;
}

/** With the bites that have been taken by now. */
const cakeNow = (state: State): string => ['cake', 'cake-2', 'cake-3'][bites(state) - 1] as string;

export function cast(state: State): Cast[] {
  const { view } = state;
  if (view === 'meadow') return meadow(state);
  if (view === 'court') return court(state);
  if (view === 'waiting') return waiting(state);
  if (view === 'road')
    return [
      { id: 'hero', puppet: 'hero-post', x: 860, y: 900 },
      { id: 'bull', x: 300, y: 890, scale: 0.95, move: 'paw', mood: 'cross' },
    ];
  // They run past, and nobody has caught them since.
  return [
    { id: 'rowan', name: ROWAN, x: 270, y: 820, scale: 1 },
    { id: 'hero', puppet: 'hero-post', x: -400, y: 900, scale: 1.02, foot: 900 },
    { id: 'bull', x: -900, y: 910, scale: 0.95, mood: 'cross', foot: 910 },
  ];
}

function meadow(state: State): Cast[] {
  const { flags } = state;
  const held = tied(state);
  const caught = flags.hook === 'exhibit';
  const bull = flags.insulted ? BULL[Math.min(flags.anger + 1, 3)] : BULL[0];
  return [
    caught
      ? { id: 'hero', ...UP, scale: 1, move: 'cling', faces: 'right', foot: 801 }
      : { id: 'hero', puppet: held ? 'hero-tied' : 'hero', ...HELD, scale: held ? 1 : undefined },
    {
      id: 'bull',
      x: caught ? 640 : (bull ?? BULL[0]),
      y: 880,
      scale: 0.95,
      faces: 'right',
      ...(flags.insulted && !caught && { move: 'paw' }),
      ...(caught && { move: 'stare' }),
      ...(flags.insulted && { mood: 'cross' }),
    },
    ...(held ? [{ id: 'rope', x: 352, y: 884, scale: 1, foot: 879 }] : []),
    {
      id: 'lady',
      name: LADY,
      x: 1160,
      y: 800,
      scale: 1,
      faces: 'right' as const,
      ...(caught ? { move: 'carries', mood: 'outraged' } : { move: 'sleep', mood: 'asleep' }),
    },
    { id: 'beech', x: 1405, y: 704, scale: 0.86, mood: 'asleep' },
    { id: 'birch', x: 1545, y: 672, scale: 0.8, mood: 'asleep' },
    { id: 'eagle', x: 900, y: 872, scale: 0.92 },
    {
      id: 'hook',
      ...(flags.hook === 'eagle' ? { x: 912, y: 826, foot: 871 } : { ...AWAY, foot: 890 }),
      scale: 0.76,
    },
    { id: 'cake', puppet: cakeNow(state), ...(flags.cake === 'grass' ? CAKE : AWAY), scale: 1, foot: 965 },
    // They come running when somebody is in trouble. Running takes them a while.
    {
      id: 'bailiff',
      name: BAILIFF,
      ...(caught ? { x: 1380, y: 822 } : { x: 2150, y: 822 }),
      scale: 1,
      walks: true,
      faces: 'left',
    },
    {
      id: 'rowan',
      name: ROWAN,
      ...(caught ? { x: 1570, y: 850 } : { x: 2300, y: 850 }),
      scale: 1,
      walks: true,
      faces: 'left',
    },
  ];
}

function court({ flags }: State): Cast[] {
  const over = flags.act !== 'trial';
  return [
    { id: 'hero', puppet: flags.act === 'hired' ? 'hero-post' : 'hero', ...DOCK },
    {
      id: 'judge',
      name: JUDGE,
      puppet: over ? 'judge-open' : 'judge',
      x: 960,
      y: 372,
      scale: 1.04,
      foot: 400,
      ...(over && { mood: 'open' }),
    },
    { id: 'bench', x: 500, y: 440, scale: 1, foot: 450 },
    { id: 'first', name: FIRST, x: 560, y: 648, scale: 0.8 },
    { id: 'second', name: SECOND, x: 688, y: 654, scale: 0.8 },
    { id: 'clerk', name: CLERK, x: 1206, y: 640, scale: 1, foot: 600 },
    {
      id: 'scales',
      ...SCALES,
      scale: 0.9,
      foot: 612,
      ...(over
        ? { move: 'tipped', mood: 'stones-3' }
        : flags.stones > 0
          ? { mood: `stones-${flags.stones}` }
          : {}),
    },
    { id: 'page', ...AWAY, scale: 1, foot: 613 },
    { id: 'bailiff', name: BAILIFF, x: 1650, y: 448, scale: 0.92, foot: 470, mood: 'grave' },
    { id: 'rowan', name: ROWAN, x: 268, y: 668, scale: 0.84 },
    { id: 'sloe', name: SLOE, x: 1602, y: 802, scale: 1.12, faces: 'left', mood: over ? 'stunned' : 'sharp' },
    {
      id: 'lady',
      name: LADY,
      x: 1800,
      y: 824,
      scale: 1.12,
      faces: 'left',
      mood: over ? 'gracious' : 'frosty',
    },
    { id: 'sallow', name: SALLOW, x: 178, y: 866, scale: 1.1, mood: 'weeping' },
    { id: 'letter', ...AWAY, scale: 1, foot: 900 },
  ];
}

function waiting(state: State): Cast[] {
  const { flags } = state;
  return [
    { id: 'hero', x: 1770, y: 860, faces: 'left' },
    { id: 'beech', name: 'Mr Beech', x: 96, y: 800, scale: 0.86, move: 'bowing' },
    { id: 'birch', name: 'Mr Birch', x: 318, y: 800, scale: 0.86, move: 'bowing', faces: 'left' },
    {
      id: 'elder',
      name: ELDER,
      x: 755,
      y: 764,
      scale: 0.98,
      ...(flags.yawn === 'none' ? {} : { move: 'doze', mood: 'asleep' }),
    },
    { id: 'sallow', name: SALLOW, x: 1138, y: 852, scale: 1.08, mood: 'weeping' },
    { id: 'rowan', name: ROWAN, x: 1376, y: 806, scale: 1.02, ...(flags.bowed && { move: 'bowed' }) },
    { id: 'hook', puppet: 'hook-lying', x: 1525, y: 738, scale: 1, foot: 813 },
    {
      id: 'cake',
      puppet: cakeNow(state),
      ...(flags.cake === 'exhibit' ? { x: 1650, y: 738 } : AWAY),
      scale: 0.9,
      foot: 813,
    },
    { id: 'page', ...AWAY, scale: 1, foot: 900 },
  ];
}
