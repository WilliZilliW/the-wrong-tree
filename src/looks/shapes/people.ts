import type { DrawnPuppet } from '../../engine/view/figures';
import { type Brush, box, type Ctx, oval, path } from '../brush';
import { type HeroColours, hero } from './hero';
import * as things from './things';
import { clerk, leafAt, type TreeLook, tree } from './trees';

/** What each of them wears. The trunk is drawn in a box of its own, with the middle at 75 and the neck at 20. */
export const sheepskin = (ctx: Ctx, b: Brush): void => {
  b.shape(
    ctx,
    path(
      'M28 128 C16 124 14 138 24 142 C10 146 14 162 26 160 C16 170 26 182 36 174 C36 188 54 188 56 176 C62 188 80 190 84 176 C90 188 108 184 108 172 C120 180 130 168 122 158 C136 158 138 142 126 140 C136 134 132 122 120 126 C96 142 54 142 28 128Z',
    ),
    '#f1e9d8',
    { shade: 9 },
  );
  b.line(
    ctx,
    path('M44 150 c4 -6 10 -4 10 2 M68 158 c4 -6 10 -4 10 2 M94 150 c4 -6 10 -4 10 2 M56 168 c4 -5 8 -4 8 2'),
    2.5,
  );
};
export const chain = (ctx: Ctx, b: Brush): void => {
  b.line(ctx, path('M34 122 C46 168 102 168 116 122'), 12);
  b.line(ctx, path('M34 122 C46 168 102 168 116 122'), 6, '#e6bb4e');
  b.shape(ctx, oval(75, 164, 15, 15), '#e6bb4e', { shade: 5, line: 4 });
  b.shape(ctx, leafAt(75, 163, 0, 0.55), '#3f6b3a', { shade: 0, line: 2.5 });
};
export const sash = (ctx: Ctx, b: Brush): void => {
  b.shape(ctx, path('M36 112 L52 104 L120 214 L104 226Z'), '#b23a3a', { shade: 6, line: 4 });
  b.shape(ctx, path('M94 192 L112 184 L118 204 L108 216Z'), '#e6bb4e', { shade: 4, line: 3.5 });
};
export const book = (ctx: Ctx, b: Brush): void => {
  b.shape(
    ctx,
    path(
      'M20 168 C40 156 66 160 76 172 C88 160 114 156 132 168 L132 208 C112 198 88 202 76 212 C64 202 40 198 20 208Z',
    ),
    '#f4ead0',
    { shade: 7 },
  );
  b.line(ctx, path('M76 174 L76 210 M34 176 L64 178 M34 186 L64 188 M90 178 L120 176 M90 188 L120 186'), 2.5);
};
const nest = (ctx: Ctx, b: Brush): void => {
  b.shape(ctx, path('M92 34 C88 10 176 0 184 24 C188 44 170 52 146 54 C118 56 96 52 92 34Z'), '#8a6238', {
    shade: 8,
  });
  b.line(ctx, path('M88 30 L112 24 M104 46 L140 38 M150 48 L186 34 M130 20 L170 26 M96 40 L120 34'), 3);
  b.shape(ctx, path('M120 22 C120 4 146 2 148 20Z'), '#f3f0e4', { shade: 4, line: 3.5 });
  b.shape(ctx, path('M146 18 C150 0 170 4 168 18Z'), '#cfe0e6', { shade: 4, line: 3.5 });
};
export const blossoms =
  (colour: string, middle: string, places: [number, number][]) =>
  (ctx: Ctx, b: Brush): void => {
    for (const [x, y] of places) {
      b.shape(ctx, oval(x, y, 8, 8), colour, { shade: 2, line: 2.5 });
      b.shape(ctx, oval(x, y, 3, 3), middle, { shade: 0, line: 0 });
    }
  };
export const helmet = (ctx: Ctx, b: Brush): void => {
  berries(ctx, b);
  b.shape(ctx, path('M88 66 C88 28 172 28 172 66 C160 74 100 74 88 66Z'), '#39466e', { shade: 9 });
  b.shape(ctx, path('M80 64 C104 74 156 74 180 64 L182 74 C154 84 106 84 78 74Z'), '#2c3656', {
    shade: 3,
    line: 4,
  });
  b.shape(ctx, oval(130, 50, 10, 11), '#e6bb4e', { shade: 4, line: 3.5 });
};
const berries = (ctx: Ctx, b: Brush): void => {
  for (const [x, y] of [
    [78, 112],
    [90, 120],
    [70, 124],
    [176, 108],
    [188, 118],
    [172, 122],
    [120, 100],
    [132, 94],
    [128, 108],
  ] as const)
    b.shape(ctx, oval(x, y, 7, 7), '#d8402f', { shade: 3, line: 3 });
};
export const stripes = (ctx: Ctx, b: Brush): void => {
  for (const [x, y, w] of [
    [38, 132, 26],
    [84, 126, 24],
    [60, 158, 30],
    [36, 184, 28],
    [92, 176, 24],
    [66, 206, 32],
    [30, 220, 22],
  ] as const)
    b.shape(ctx, box(x, y, w, 7, 3), b.ink, { shade: 0, line: 0 });
};

export const LOOKS = {
  lady: {
    bark: '#b99a7c',
    face: '#e3cba9',
    leaf: '#a8c95a',
    leafDark: '#6f9a3a',
    crown: 'round',
    gown: true,
    lashes: true,
    nose: 'button',
    seed: 11,
    adorns: (ctx, b) => {
      blossoms('#fff3b0', '#e0a63e', [
        [66, 112],
        [92, 74],
        [180, 70],
        [204, 122],
        [160, 104],
        [112, 128],
        [140, 82],
      ])(ctx, b);
      nest(ctx, b);
    },
  },
  bailiff: {
    bark: '#7d6a58',
    face: '#c9ad8a',
    leaf: '#3f6b3a',
    leafDark: '#274a29',
    crown: 'broad',
    wide: 1.18,
    moustache: '#8c8f72',
    wears: chain,
    brow: '#6d7058',
    nose: 'knot',
    seed: 5,
  },
  sloe: {
    bark: '#4d3f4c',
    face: '#c2a999',
    leaf: '#5a4a5e',
    leafDark: '#3a2f42',
    crown: 'spiky',
    wide: 0.84,
    tall: 1.03,
    wears: sheepskin,
    nose: 'long',
    seed: 8,
  },
  sallow: {
    bark: '#a7a184',
    face: '#d9d0ac',
    leaf: '#b9c77a',
    leafDark: '#92a558',
    crown: 'weeping',
    wide: 0.92,
    wears: sheepskin,
    nose: 'long',
    seed: 4,
  },
  rowan: {
    bark: '#9a7d68',
    face: '#dcbf9d',
    leaf: '#6fa04c',
    leafDark: '#4c7a35',
    crown: 'light',
    wide: 0.86,
    wears: sash,
    adorns: helmet,
    nose: 'button',
    seed: 21,
  },
  elder: {
    bark: '#8b8a6c',
    face: '#cfc39c',
    leaf: '#8fae6a',
    leafDark: '#6b8a4c',
    crown: 'tuft',
    wide: 1.05,
    tall: 0.92,
    beard: '#a9b98a',
    brow: '#a9b98a',
    wears: book,
    nose: 'knot',
    seed: 9,
    adorns: blossoms('#fffbe8', '#e8d889', [
      [92, 90],
      [170, 88],
      [132, 104],
      [74, 124],
      [190, 122],
    ]),
  },
  first: {
    bark: '#8a6a48',
    face: '#d3b189',
    leaf: '#7b9a3c',
    leafDark: '#597428',
    crown: 'broad',
    moustache: '#c9b27a',
    nose: 'knot',
    seed: 31,
  },
  second: {
    bark: '#6f5a4a',
    face: '#cbaa88',
    leaf: '#2f6152',
    leafDark: '#1f463b',
    crown: 'cone',
    nose: 'long',
    seed: 32,
  },
  beech: {
    bark: '#a39c98',
    face: '#d8cbbd',
    leaf: '#b8683a',
    leafDark: '#8c4826',
    crown: 'copper',
    nose: 'long',
    seed: 14,
  },
  birch: {
    bark: '#efe9dc',
    face: '#f4ebd8',
    leaf: '#c3d06a',
    leafDark: '#97a848',
    crown: 'light',
    wide: 0.88,
    wears: stripes,
    nose: 'button',
    seed: 15,
  },
  oak: {
    bark: '#80664c',
    face: '#c9a883',
    leaf: '#5f8a3e',
    leafDark: '#446a2a',
    crown: 'broad',
    nose: 'knot',
    seed: 41,
  },
  fir: {
    bark: '#6d5442',
    face: '#c4a380',
    leaf: '#2f6a4c',
    leafDark: '#1f4d36',
    crown: 'cone',
    nose: 'long',
    seed: 42,
  },
  clerk: {
    bark: '#7a5346',
    face: '#cfa98c',
    leaf: '#2c5a40',
    leafDark: '#1c3f2c',
    crown: 'cone',
    nose: 'long',
    seed: 51,
    brow: '#8b8f86',
  },
  judge: {
    bark: '#c9ab7c',
    face: '#ecd2a4',
    leaf: '#6fae5a',
    leafDark: '#4a8a42',
    crown: 'tuft',
    lashes: true,
    nose: 'button',
    seed: 61,
  },
} satisfies Record<string, TreeLook>;

export const HERO: HeroColours = {
  coat: '#3f5f96',
  lining: '#d9c9a8',
  breeches: '#c8923e',
  stocking: '#f3ecdc',
  shoe: '#3a2622',
  skin: '#f3c9a2',
  hair: '#7d4a2a',
  linen: '#fbf6ea',
  blush: 'rgb(222 90 70 / 38%)',
  cap: '#a8323a',
  strap: '#8e5a30',
};

/** Everybody, drawn with one brush. */
export function people(b: Brush): Record<string, DrawnPuppet> {
  const names = Object.entries(LOOKS as Record<string, TreeLook>).filter(
    ([name]) => name !== 'clerk' && name !== 'judge',
  );
  return {
    ...Object.fromEntries(names.map(([name, look]) => [name, tree(b, look)])),
    'hero-tied': hero(b, HERO, 'tied'),
    hero: hero(b, HERO, 'free'),
    'hero-post': hero(b, HERO, 'post'),
    clerk: clerk(b, LOOKS.clerk),
    judge: things.judge(b, LOOKS.judge, true),
    'judge-open': things.judge(b, LOOKS.judge, false),
    bench: things.bench(b, [
      LOOKS.oak,
      LOOKS.fir,
      LOOKS.beech,
      LOOKS.birch,
      LOOKS.rowan,
      LOOKS.elder,
      LOOKS.lady,
    ]),
    bull: things.bull(b, '#a0583a', '#7a3e28', '#efe3c4'),
    cake: things.cake(b),
    'cake-2': things.cake(b, 2),
    'cake-3': things.cake(b, 3),
    eagle: things.eagle(b),
    hook: things.boatHook(b, 'standing'),
    'hook-lying': things.boatHook(b, 'lying'),
    rope: things.rope(b),
    scales: things.scales(b),
    page: things.pageOnScales(b),
    letter: things.letter(b),
  };
}
