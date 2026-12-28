import type { Move, Pose } from '../engine/core/puppet';

/**
 * How everybody moves and what their faces do. All looks share this: a look brings the drawings and says where the
 * joints are in them, and the names of the parts are the same everywhere.
 */

const loop = (ms: number, ...frames: Move['frames']): Move => ({ ms, loop: true, frames });
const once = (ms: number, ...frames: Move['frames']): Move => ({ ms, frames });
const stays = (ms: number, ...frames: Move['frames']): Move => ({ ms, stays: true, frames });

/** Parts of the hero: thigh and shin, arm and hand for both sides, body, head, eyes, brow, mouth, tail (his rope). */
const stride = (a: number, b: number): Pose => ({
  'near-thigh': { turn: -a },
  'near-shin': { turn: Math.max(a, 0) * 0.4 + (a < 0 ? 34 : 4) },
  'far-thigh': { turn: -b },
  'far-shin': { turn: Math.max(b, 0) * 0.4 + (b < 0 ? 34 : 4) },
  'near-arm': { turn: b * 0.9 },
  'near-hand': { turn: -18 },
  'far-arm': { turn: a * 0.9 },
  'far-hand': { turn: -18 },
});
const over = (pose: Pose, more: Pose): Pose => {
  const sum: Pose = { ...pose };
  for (const [id, bend] of Object.entries(more)) sum[id] = { ...sum[id], ...bend };
  return sum;
};
const running = (a: number, b: number): Pose =>
  over(stride(a * 1.9, b * 1.9), {
    body: { turn: 14, y: a > 0 ? -10 : -2 },
    'near-hand': { turn: -80 },
    'far-hand': { turn: -80 },
    head: { turn: -8 },
  });
/** On his back in the grass. */
const LYING: Pose = {
  body: { turn: -86, y: 122, x: -30 },
  'near-thigh': { turn: -84, y: 122, x: -26 },
  'far-thigh': { turn: -72, y: 122, x: -26 },
  'far-shin': { turn: 30 },
  'near-arm': { turn: 60 },
  'far-arm': { turn: -140 },
  head: { turn: 4 },
};
const BOWED: Pose = {
  body: { turn: 96 },
  head: { turn: 24 },
  'near-arm': { turn: -60 },
  'far-arm': { turn: 40 },
  'near-thigh': { turn: -6, x: -8 },
  'far-thigh': { turn: 8 },
};
/** In the branches of a lady. */
const CLINGING: Pose = {
  body: { turn: 10 },
  'near-arm': { turn: -140 },
  'near-hand': { turn: -30 },
  'far-arm': { turn: -120 },
  'far-hand': { turn: -30 },
  'near-thigh': { turn: -96 },
  'near-shin': { turn: 100 },
  'far-thigh': { turn: -70 },
  'far-shin': { turn: 90 },
};

export const heroMoves: Record<string, Move> = {
  rest: loop(
    3200,
    [
      0,
      {
        'near-arm': { turn: 6 },
        'near-hand': { turn: -10 },
        'far-arm': { turn: -4 },
        'far-hand': { turn: -12 },
      },
    ],
    [
      0.5,
      {
        body: { y: -2, tall: 1.012 },
        head: { turn: 1.5 },
        'near-arm': { turn: 9 },
        'near-hand': { turn: -14 },
        'far-arm': { turn: -7 },
        'far-hand': { turn: -14 },
      },
    ],
    [
      1,
      {
        'near-arm': { turn: 6 },
        'near-hand': { turn: -10 },
        'far-arm': { turn: -4 },
        'far-hand': { turn: -12 },
      },
    ],
  ),
  walk: loop(
    720,
    [0, stride(28, -28)],
    [0.25, over(stride(2, -2), { body: { y: -7 }, 'far-shin': { turn: 42 } })],
    [0.5, stride(-28, 28)],
    [0.75, over(stride(-2, 2), { body: { y: -7 }, 'near-shin': { turn: 42 } })],
    [1, stride(28, -28)],
  ),
  run: loop(380, [0, running(28, -28)], [0.5, running(-28, 28)], [1, running(28, -28)]),
  lie: loop(2600, [0, LYING], [0.5, over(LYING, { head: { turn: 7 } })], [1, LYING]),
  rise: once(
    1100,
    [0, LYING],
    [
      0.5,
      {
        body: { turn: 34, y: 40 },
        'near-thigh': { turn: -100, y: 40 },
        'near-shin': { turn: 110 },
        'far-thigh': { turn: -60, y: 40 },
        'far-shin': { turn: 120 },
        'near-arm': { turn: -30 },
      },
    ],
    [1, {}],
  ),
  tug: once(
    900,
    [0, {}],
    [0.2, running(28, -28)],
    [0.4, running(-28, 28)],
    [
      0.5,
      over(running(28, -28), {
        body: { turn: 40, x: -8 },
        'near-arm': { turn: -110 },
        'far-arm': { turn: -120 },
      }),
    ],
    [0.72, LYING],
    [0.86, LYING],
    [1, {}],
  ),
  pull: once(
    800,
    [0, {}],
    [
      0.3,
      {
        body: { turn: -24 },
        'near-arm': { turn: -70 },
        'far-arm': { turn: -60 },
        'near-thigh': { turn: -24 },
        'far-thigh': { turn: 20 },
      },
    ],
    [
      0.7,
      {
        body: { turn: -30 },
        'near-arm': { turn: -64 },
        'far-arm': { turn: -54 },
        'near-thigh': { turn: -30 },
        'far-thigh': { turn: 24 },
      },
    ],
    [1, {}],
  ),
  reach: once(
    620,
    [0, {}],
    [
      0.5,
      {
        body: { turn: 58 },
        head: { turn: -20 },
        'near-arm': { turn: -70 },
        'far-arm': { turn: -50 },
        'near-thigh': { turn: -30 },
        'near-shin': { turn: 44 },
        'far-thigh': { turn: -10 },
        'far-shin': { turn: 34 },
      },
    ],
    [1, {}],
  ),
  jump: once(
    1000,
    [0, {}],
    [
      0.16,
      {
        body: { turn: 20, y: 20 },
        'near-thigh': { turn: -50, y: 20 },
        'near-shin': { turn: 90 },
        'far-thigh': { turn: -40, y: 20 },
        'far-shin': { turn: 84 },
        'near-arm': { turn: 40 },
      },
    ],
    [
      0.45,
      {
        body: { y: -70 },
        'near-arm': { turn: -172 },
        'far-arm': { turn: -160 },
        'near-thigh': { y: -70, turn: 14 },
        'near-shin': { turn: 30 },
        'far-thigh': { y: -70, turn: -14 },
        'far-shin': { turn: 40 },
        head: { turn: -20 },
      },
    ],
    [
      0.8,
      {
        body: { turn: 20, y: 20 },
        'near-thigh': { turn: -50, y: 20 },
        'near-shin': { turn: 90 },
        'far-thigh': { turn: -40, y: 20 },
        'far-shin': { turn: 84 },
      },
    ],
    [1, {}],
  ),
  hook: once(
    700,
    [0, {}],
    [0.5, { 'near-arm': { turn: -165 }, 'far-arm': { turn: -150 }, body: { turn: -8 }, head: { turn: -18 } }],
    [1, { 'near-arm': { turn: -120 }, 'far-arm': { turn: -110 }, body: { turn: 6 } }],
  ),
  climb: loop(
    460,
    [0, CLINGING],
    [
      0.5,
      over(CLINGING, {
        'near-arm': { turn: -170 },
        'near-thigh': { turn: -60 },
        'near-shin': { turn: 60 },
        'far-thigh': { turn: -100 },
        'far-shin': { turn: 110 },
      }),
    ],
    [1, CLINGING],
  ),
  cling: loop(2200, [0, CLINGING], [0.5, over(CLINGING, { body: { turn: 13 } })], [1, CLINGING]),
  nod: once(600, [0, {}], [0.45, { head: { turn: 22 } }], [1, {}]),
  bow: once(
    1300,
    [0, {}],
    [0.3, { body: { turn: 48 }, head: { turn: 14 }, 'near-arm': { turn: -40 }, 'far-arm': { turn: 30 } }],
    [0.65, { body: { turn: 48 }, head: { turn: 14 }, 'near-arm': { turn: -40 }, 'far-arm': { turn: 30 } }],
    [1, {}],
  ),
  'bow-deep': once(2400, [0, {}], [0.25, BOWED], [0.8, BOWED], [1, {}]),
  yawn: once(
    2100,
    [0, {}],
    [
      0.3,
      {
        head: { turn: -26, tall: 1.06 },
        mouth: { shows: 'yawn' },
        eyes: { shows: 'shut' },
        'near-arm': { turn: -128 },
        'near-hand': { turn: -96 },
        'far-arm': { turn: 30 },
      },
    ],
    [
      0.75,
      {
        head: { turn: -30, tall: 1.08 },
        mouth: { shows: 'yawn' },
        eyes: { shows: 'shut' },
        'near-arm': { turn: -134 },
        'near-hand': { turn: -100 },
        'far-arm': { turn: 36 },
      },
    ],
    [1, {}],
  ),
  /** The mouth is stuck. The rest of him goes on trying. */
  chew: loop(
    900,
    [0, { mouth: { shows: 'full' }, eyes: { shows: 'wide' } }],
    [0.3, { mouth: { shows: 'full', y: 3 }, head: { turn: 4 }, eyes: { shows: 'wide' } }],
    [0.6, { mouth: { shows: 'full', x: 3 }, head: { turn: -3 }, eyes: { shows: 'wide' } }],
    [1, { mouth: { shows: 'full' }, eyes: { shows: 'wide' } }],
  ),
  give: once(
    800,
    [0, {}],
    [0.4, { 'near-arm': { turn: -84 }, 'near-hand': { turn: -8 }, body: { turn: 8 } }],
    [0.7, { 'near-arm': { turn: -84 }, 'near-hand': { turn: -8 }, body: { turn: 8 } }],
    [1, {}],
  ),
  tip: once(
    700,
    [0, {}],
    [0.4, { 'near-arm': { turn: -150 }, 'near-hand': { turn: -70 }, head: { turn: 8 } }],
    [1, {}],
  ),
};

export const heroMoods: Record<string, Pose> = {
  proud: { mouth: { shows: 'smile' }, brow: { y: -4 }, head: { turn: -7 } },
  smug: { mouth: { shows: 'smile' }, eyes: { shows: 'half' }, brow: { y: -3 }, head: { turn: -5 } },
  startled: { mouth: { shows: 'o' }, eyes: { shows: 'wide' }, brow: { y: -9 }, head: { turn: -3 } },
  offended: { mouth: { shows: 'frown' }, brow: { y: 3, turn: 9 }, head: { turn: -9 } },
  pleading: { mouth: { shows: 'frown' }, eyes: { shows: 'wide' }, brow: { y: -5, turn: -12 } },
  sleepy: { eyes: { shows: 'half' }, mouth: { shows: 'clenched' }, brow: { y: -2, turn: -4 } },
};

/** Parts of a tree: two roots, trunk, crown, an arm and a hand on both sides, eyes, brow, mouth. */
const shuffle = (lift: number): Pose => ({
  'near-root': { y: Math.min(lift, 0), turn: lift * 0.6 },
  'far-root': { y: Math.min(-lift, 0), turn: lift * 0.6 },
  trunk: { turn: lift * 0.28, y: -Math.abs(lift) * 0.2 },
  crown: { turn: -lift * 0.35 },
  'near-arm': { turn: lift * 1.1 },
  'far-arm': { turn: lift * 1.1 },
});
const RAISED: Pose = {
  'near-arm': { turn: 166, tall: 1.45 },
  'near-hand': { turn: 10, y: 30 },
  'far-arm': { turn: -166, tall: 1.45 },
  'far-hand': { turn: -10, y: 30 },
  eyes: { shows: 'shut' },
  mouth: { shows: 'plain' },
};
const DOWN: Pose = {
  trunk: { turn: 82, y: -22 },
  'near-arm': { turn: -70 },
  'far-arm': { turn: 30 },
  crown: { turn: 12 },
};
const YAWN: Pose = {
  trunk: { turn: -7, tall: 1.05 },
  mouth: { shows: 'yawn' },
  eyes: { shows: 'shut' },
  crown: { turn: -6 },
  'near-arm': { turn: 60 },
  'far-arm': { turn: -60 },
};

export const treeMoves: Record<string, Move> = {
  rest: loop(
    4200,
    [0, { 'near-arm': { turn: 12 }, 'far-arm': { turn: -12 } }],
    [
      0.5,
      { crown: { turn: 1.6 }, trunk: { tall: 1.008 }, 'near-arm': { turn: 17 }, 'far-arm': { turn: -17 } },
    ],
    [1, { 'near-arm': { turn: 12 }, 'far-arm': { turn: -12 } }],
  ),
  walk: loop(760, [0, shuffle(14)], [0.5, shuffle(-14)], [1, shuffle(14)]),
  sleep: loop(
    4600,
    [0, RAISED],
    [
      0.5,
      over(RAISED, {
        crown: { turn: 2, tall: 1.02 },
        'near-arm': { turn: 169 },
        'far-arm': { turn: -169 },
        trunk: { tall: 1.012 },
      }),
    ],
    [1, RAISED],
  ),
  /** The hook has one of the raised branches. */
  hooked: stays(
    520,
    [0, RAISED],
    [1, over(RAISED, { 'near-arm': { turn: 96 }, 'near-hand': { turn: -20 }, trunk: { turn: -4 } })],
  ),
  carries: loop(
    2400,
    [0, { 'near-arm': { turn: 100 }, 'far-arm': { turn: -40 }, trunk: { turn: -3 } }],
    [0.5, { 'near-arm': { turn: 104 }, 'far-arm': { turn: -44 }, trunk: { turn: -4 } }],
    [1, { 'near-arm': { turn: 100 }, 'far-arm': { turn: -40 }, trunk: { turn: -3 } }],
  ),
  shake: once(
    700,
    [0, {}],
    [0.2, { trunk: { turn: 8 }, crown: { turn: 12 } }],
    [0.45, { trunk: { turn: -8 }, crown: { turn: -12 } }],
    [0.7, { trunk: { turn: 5 }, crown: { turn: 8 } }],
    [1, {}],
  ),
  slap: once(
    560,
    [0, {}],
    [0.35, { 'near-arm': { turn: 150 }, trunk: { turn: 6 } }],
    [0.55, { 'near-arm': { turn: 56 }, trunk: { turn: -10 } }],
    [1, {}],
  ),
  gasp: once(
    1000,
    [0, {}],
    [
      0.18,
      {
        trunk: { tall: 1.06 },
        crown: { tall: 1.1, wide: 1.06 },
        eyes: { shows: 'wide' },
        mouth: { shows: 'o' },
        'near-arm': { turn: 46 },
        'far-arm': { turn: -46 },
      },
    ],
    [
      0.7,
      {
        trunk: { tall: 1.05 },
        crown: { tall: 1.06, wide: 1.04 },
        eyes: { shows: 'wide' },
        mouth: { shows: 'o' },
        'near-arm': { turn: 42 },
        'far-arm': { turn: -42 },
      },
    ],
    [1, {}],
  ),
  nod: once(
    900,
    [0, {}],
    [0.4, { trunk: { turn: 26 }, 'near-arm': { turn: -14 } }],
    [0.6, { trunk: { turn: 26 }, 'near-arm': { turn: -14 } }],
    [1, {}],
  ),
  bow: once(
    1500,
    [0, {}],
    [0.35, { trunk: { turn: 54 }, 'near-arm': { turn: -40 }, 'far-arm': { turn: 20 } }],
    [0.75, { trunk: { turn: 54 }, 'near-arm': { turn: -40 }, 'far-arm': { turn: 20 } }],
    [1, {}],
  ),
  'goes-down': stays(1200, [0, {}], [1, DOWN]),
  bowed: loop(
    5200,
    [0, DOWN],
    [0.5, over(DOWN, { trunk: { turn: 84, y: -22 }, crown: { turn: 14 } })],
    [1, DOWN],
  ),
  /** They have been at it since Tuesday. */
  bowing: loop(
    6400,
    [0, { trunk: { turn: 40 }, 'near-arm': { turn: -30 }, 'far-arm': { turn: 14 }, eyes: { shows: 'shut' } }],
    [
      0.5,
      { trunk: { turn: 42 }, 'near-arm': { turn: -34 }, 'far-arm': { turn: 16 }, eyes: { shows: 'half' } },
    ],
    [1, { trunk: { turn: 40 }, 'near-arm': { turn: -30 }, 'far-arm': { turn: 14 }, eyes: { shows: 'shut' } }],
  ),
  wave: once(
    1400,
    [0, {}],
    [0.2, { 'far-arm': { turn: -150 } }],
    [0.35, { 'far-arm': { turn: -120 } }],
    [0.5, { 'far-arm': { turn: -155 } }],
    [0.65, { 'far-arm': { turn: -120 } }],
    [0.8, { 'far-arm': { turn: -150 } }],
    [1, {}],
  ),
  curtsy: once(
    1500,
    [0, {}],
    [
      0.4,
      {
        trunk: { turn: 12, y: 16, tall: 0.92 },
        'near-arm': { turn: 50 },
        'far-arm': { turn: -50 },
        crown: { turn: 10 },
      },
    ],
    [
      0.7,
      {
        trunk: { turn: 12, y: 16, tall: 0.92 },
        'near-arm': { turn: 50 },
        'far-arm': { turn: -50 },
        crown: { turn: 10 },
      },
    ],
    [1, {}],
  ),
  yawn: once(1500, [0, {}], [0.3, YAWN], [0.7, YAWN], [1, {}]),
  'long-yawn': once(
    3400,
    [0, {}],
    [0.25, YAWN],
    [0.5, over(YAWN, { trunk: { turn: -11, tall: 1.09 } })],
    [0.8, over(YAWN, { trunk: { turn: -11, tall: 1.09 } })],
    [1, {}],
  ),
  droop: once(
    900,
    [0, {}],
    [0.5, { trunk: { turn: 9, tall: 0.97 }, crown: { turn: 10 }, eyes: { shows: 'shut' } }],
    [1, { trunk: { turn: 4 }, crown: { turn: 4 } }],
  ),
  doze: loop(
    5200,
    [0, { trunk: { turn: 9 }, crown: { turn: 8 }, eyes: { shows: 'shut' } }],
    [0.5, { trunk: { turn: 12, tall: 1.015 }, crown: { turn: 11 }, eyes: { shows: 'shut' } }],
    [1, { trunk: { turn: 9 }, crown: { turn: 8 }, eyes: { shows: 'shut' } }],
  ),
  weep: once(
    1900,
    [0, {}],
    [0.2, { trunk: { turn: 14 }, crown: { turn: 10 }, 'near-arm': { turn: -80 }, 'far-arm': { turn: 60 } }],
    [0.45, { trunk: { turn: 18 }, crown: { turn: 14 }, 'near-arm': { turn: -80 }, 'far-arm': { turn: 60 } }],
    [0.7, { trunk: { turn: 14 }, crown: { turn: 10 }, 'near-arm': { turn: -80 }, 'far-arm': { turn: 60 } }],
    [1, {}],
  ),
  lean: once(
    1500,
    [0, {}],
    [0.3, { trunk: { turn: 16 }, 'near-arm': { turn: -60 } }],
    [0.8, { trunk: { turn: 16 }, 'near-arm': { turn: -60 } }],
    [1, {}],
  ),
  point: once(
    1100,
    [0, {}],
    [0.3, { 'far-arm': { turn: -88 }, trunk: { turn: -5 } }],
    [0.7, { 'far-arm': { turn: -92 }, trunk: { turn: -5 } }],
    [1, {}],
  ),
  tremble: loop(
    420,
    [
      0,
      {
        trunk: { turn: 80.6, y: -22 },
        'near-arm': { turn: -70 },
        'far-arm': { turn: 30 },
        crown: { turn: 12 },
      },
    ],
    [
      0.5,
      {
        trunk: { turn: 81.6, y: -22 },
        'near-arm': { turn: -68 },
        'far-arm': { turn: 31 },
        crown: { turn: 13 },
      },
    ],
    [
      1,
      {
        trunk: { turn: 80.6, y: -22 },
        'near-arm': { turn: -70 },
        'far-arm': { turn: 30 },
        crown: { turn: 12 },
      },
    ],
  ),
};

const face = (eyes: string, mouth: string, brow: Pose[string] = {}, more: Pose = {}): Pose => ({
  eyes: { shows: eyes },
  mouth: { shows: mouth },
  brow,
  ...more,
});
export const treeMoods: Record<string, Pose> = {
  asleep: face('shut', 'plain'),
  outraged: face('wide', 'frown', { y: 5, turn: 6 }, { crown: { tall: 1.05 } }),
  frosty: face('half', 'frown', { y: -4 }, { trunk: { turn: -4 } }),
  gracious: face('half', 'smile', { y: -5 }),
  shocked: face('wide', 'o', { y: -9 }),
  grave: face('open', 'frown', { y: 1 }),
  moved: face('weep', 'smile', { y: -5, turn: -8 }),
  official: face('open', 'plain', { y: -3 }),
  alarmed: face('wide', 'frown', { y: -8, turn: -6 }),
  weeping: face('weep', 'frown', { y: -4, turn: -12 }),
  'weeping-hard': face('weep', 'o', { y: -6, turn: -16 }, { crown: { tall: 1.03 } }),
  dry: face('wide', 'plain', { y: -6 }),
  bored: face('half', 'frown', { y: 2 }),
  thrilled: face('wide', 'smile', { y: -7 }),
  reverent: face('shut', 'plain', { y: -6 }),
  pained: face('half', 'frown', { y: -3, turn: -10 }),
  sharp: face('half', 'plain', { y: 4, turn: 8 }),
  triumphant: face('open', 'smile', { y: 3, turn: 10 }),
  stunned: face('wide', 'o', { y: -10 }),
  open: face('open', 'smile', { y: -4 }),
};

/** Parts of the bull: four legs, body, tail, head, jaw, eyes. */
const trot = (a: number): Pose => ({
  'leg-1': { turn: a },
  'leg-2': { turn: -a },
  'leg-3': { turn: -a },
  'leg-4': { turn: a },
  body: { turn: a * 0.08, y: -Math.abs(a) * 0.12 },
  tail: { turn: 40 + a * 0.4 },
  head: { turn: 14 },
});
export const bullMoves: Record<string, Move> = {
  /** He chews. */
  rest: loop(
    1700,
    [0, {}],
    [0.25, { jaw: { turn: 9, x: -3 } }],
    [0.5, { jaw: { turn: 2, x: 4 }, tail: { turn: 9 } }],
    [0.75, { jaw: { turn: 9, x: 2 }, tail: { turn: -6 } }],
    [1, {}],
  ),
  stare: loop(4000, [0, {}], [0.5, { head: { turn: 2 }, tail: { turn: 6 } }], [1, {}]),
  bite: once(
    700,
    [0, {}],
    [0.4, { head: { turn: 20, x: 16 }, jaw: { turn: 18 } }],
    [0.6, { head: { turn: 24, x: 18 }, jaw: { turn: 0 } }],
    [1, {}],
  ),
  /** His jaws are stuck together. */
  stuck: once(
    2200,
    [0, {}],
    [0.15, { head: { turn: -8 }, eyes: { shows: 'wide' } }],
    [0.3, { head: { turn: 8 }, eyes: { shows: 'wide' } }],
    [0.45, { head: { turn: -10 }, eyes: { shows: 'wide' } }],
    [0.6, { head: { turn: 10 }, eyes: { shows: 'wide' } }],
    [0.8, { head: { turn: -4 }, eyes: { shows: 'wide' } }],
    [1, {}],
  ),
  spit: once(
    600,
    [0, {}],
    [0.35, { head: { turn: -14, x: -10 } }],
    [0.55, { head: { turn: 14, x: 18 }, jaw: { turn: 24 } }],
    [1, {}],
  ),
  paw: loop(
    1500,
    [0, { head: { turn: 16 }, eyes: { shows: 'cross' } }],
    [0.2, { head: { turn: 20 }, 'leg-1': { turn: 30 }, eyes: { shows: 'cross' } }],
    [0.4, { head: { turn: 20 }, 'leg-1': { turn: -22 }, tail: { turn: 30 }, eyes: { shows: 'cross' } }],
    [0.6, { head: { turn: 16 }, eyes: { shows: 'cross' } }],
    [1, { head: { turn: 16 }, eyes: { shows: 'cross' } }],
  ),
  walk: loop(700, [0, trot(18)], [0.5, trot(-18)], [1, trot(18)]),
  run: loop(340, [0, trot(38)], [0.5, trot(-38)], [1, trot(38)]),
};

export const bullMoods: Record<string, Pose> = { cross: { eyes: { shows: 'cross' } } };

/** Things with a single part, and a few with two or three. */
export const still: Record<string, Move> = { rest: loop(1000, [0, {}]) };
export const spins: Record<string, Move> = {
  ...still,
  spin: loop(900, [0, {}], [0.5, { all: { turn: 180 } }], [1, { all: { turn: 360 } }]),
  wobble: once(500, [0, {}], [0.3, { all: { turn: -14 } }], [0.6, { all: { turn: 9 } }], [1, {}]),
};

export const ropeMoves: Record<string, Move> = {
  ...still,
  tight: once(
    900,
    [0, {}],
    [0.3, {}],
    [0.5, { all: { tall: 0.25 } }],
    [0.72, { all: { tall: 0.4 } }],
    [1, {}],
  ),
  /** He lies down on the other end of it. */
  slack: loop(1000, [0, { all: { tall: 0.22, wide: 0.86 } }]),
  'to-cake': stays(420, [0, {}], [1, { all: { wide: 1.3, tall: 0.86 } }]),
  'to-hook': stays(520, [0, {}], [1, { all: { wide: 1.52, tall: 0.8 } }]),
  'from-cake': once(420, [0, { all: { wide: 1.3, tall: 0.86 } }], [1, {}]),
  'from-hook': once(520, [0, { all: { wide: 1.52, tall: 0.8 } }], [1, {}]),
  /** As far as it goes. */
  ends: stays(460, [0, {}], [1, { all: { wide: 1.78, tall: 0.62 } }]),
  back: stays(300, [0, { all: { wide: 1.78, tall: 0.62 } }], [1, { all: { tall: 0.22, wide: 0.86 } }]),
  strain: once(800, [0, {}], [0.3, { all: { tall: 0.3 } }], [0.7, { all: { tall: 0.25 } }], [1, {}]),
};

/** The beam carries two pans that stay level. */
const tilt = (turn: number): Pose => ({ beam: { turn }, left: { turn: -turn }, right: { turn: -turn } });
export const scalesMoves: Record<string, Move> = {
  rest: loop(5000, [0, {}], [0.5, tilt(1)], [1, {}]),
  leaf: once(
    1100,
    [0, { leaf: { shows: 'leaf', y: -90, x: 20, turn: -40 } }],
    [0.5, { leaf: { shows: 'leaf', y: -40, x: -14, turn: 40 } }],
    [0.9, { leaf: { shows: 'leaf', y: 0 } }],
    [1, { leaf: { shows: 'leaf', y: 0 } }],
  ),
  thump: once(700, [0, {}], [0.3, tilt(-9)], [0.6, tilt(4)], [1, {}]),
  over: stays(900, [0, {}], [0.6, tilt(-30)], [0.8, tilt(-24)], [1, tilt(-27)]),
  tipped: loop(6000, [0, tilt(-27)], [0.5, tilt(-26)], [1, tilt(-27)]),
};
export const scalesMoods: Record<string, Pose> = {
  'stones-1': { ...tilt(-7), stones: { shows: 'one' } },
  'stones-2': { ...tilt(-14), stones: { shows: 'two' } },
  'stones-3': { stones: { shows: 'three' } },
};

/** The judge: a blanket that breathes, and what is under it. */
export const judgeMoves: Record<string, Move> = {
  rest: loop(4800, [0, {}], [0.5, { blanket: { tall: 1.025, wide: 1.015 } }], [1, {}]),
  tilts: once(1000, [0, {}], [0.4, { blanket: { turn: 7 } }], [0.7, { blanket: { turn: 7 } }], [1, {}]),
  puff: once(
    2200,
    [0, {}],
    [0.4, { blanket: { tall: 1.28, wide: 1.2 } }],
    [0.65, { blanket: { tall: 1.3, wide: 1.22 } }],
    [1, {}],
  ),
  unveil: stays(
    1300,
    [0, {}],
    [0.3, { blanket: { y: -30, tall: 1.1 } }],
    [1, { blanket: { y: -420, x: 160, turn: 50 } }],
  ),
  yawn: once(1500, [0, {}], [0.3, { trunk: { tall: 1.04 } }], [1, {}]),
};

/** Ten heads in two rows. Whatever one does, the next does a moment later. */
export const HEADS = 10;
const wave = (ms: number, length: number, pose: (id: string) => Pose, still: Pose = {}): Move => {
  const moments = 24;
  return once(
    ms,
    ...Array.from({ length: moments + 1 }, (_, i): [number, Pose] => {
      const time = i / moments;
      const parts = Array.from({ length: HEADS }, (_, n) => {
        const from = (n / HEADS) * (1 - length);
        return time > from && time < from + length && time < 1 ? pose(`${n}`) : {};
      });
      return [time, Object.assign({}, still, ...parts)];
    }),
  );
};
export const benchMoves: Record<string, Move> = {
  rest: loop(
    5200,
    [0, {}],
    [0.3, { 'head-2': { turn: 3 }, 'head-7': { turn: -3 } }],
    [0.6, { 'head-4': { turn: -4 }, 'head-9': { turn: 3 } }],
    [1, {}],
  ),
  gasp: once(
    1000,
    [0, {}],
    ...[0.18, 0.7].map((at): [number, Pose] => [
      at,
      Object.fromEntries(
        Array.from({ length: HEADS }, (_, n) => [
          [`head-${n}`, { y: -10, tall: 1.05 }],
          [`face-${n}`, { shows: 'o' }],
        ]).flat(),
      ),
    ]),
    [1, {}],
  ),
  yawn: wave(2600, 0.34, (n) => ({
    [`head-${n}`]: { turn: -9, tall: 1.09 },
    [`face-${n}`]: { shows: 'yawn' },
  })),
  nod: wave(1300, 0.4, (n) => ({ [`head-${n}`]: { y: 8, turn: 5 } })),
};

/** Eleven branches, each of them with a pen. */
export const PENS = 11;
const pens = (turn: (n: number) => number, more: Pose = {}): Pose => ({
  ...more,
  ...Object.fromEntries(Array.from({ length: PENS }, (_, n) => [`pen-${n}`, { turn: turn(n) }])),
});
/** He has pens where the others have arms. */
const { 'near-arm': _near, 'far-arm': _far, ...ARMLESS_YAWN } = YAWN;
export const clerkMoves: Record<string, Move> = {
  ...treeMoves,
  rest: loop(
    5200,
    [0, pens(() => 0)],
    [0.5, pens((n) => (n % 2 ? 3 : -3), { crown: { turn: 1.5 } })],
    [1, pens(() => 0)],
  ),
  writes: loop(
    520,
    [0, pens((n) => (n % 2 ? 9 : -9))],
    [0.5, pens((n) => (n % 2 ? -9 : 9))],
    [1, pens((n) => (n % 2 ? 9 : -9))],
  ),
  drops: once(
    1500,
    [0, pens(() => 0)],
    [0.2, pens((n) => (n < PENS / 2 ? -46 : 46), { eyes: { shows: 'wide' } })],
    [0.75, pens((n) => (n < PENS / 2 ? -46 : 46), { eyes: { shows: 'wide' } })],
    [1, pens(() => 0)],
  ),
  yawn: once(
    1500,
    [0, pens(() => 0)],
    [0.3, pens((n) => (n < PENS / 2 ? -34 : 34), ARMLESS_YAWN)],
    [0.7, pens((n) => (n < PENS / 2 ? -34 : 34), ARMLESS_YAWN)],
    [1, pens(() => 0)],
  ),
};
