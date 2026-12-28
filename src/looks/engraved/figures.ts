import type { Drawing, Move, Part, Pose } from '../../engine/core/puppet';
import type { DrawnPuppet } from '../../engine/view/figures';
import {
  benchMoves,
  bullMoods,
  bullMoves,
  HEADS,
  heroMoods,
  heroMoves,
  spins,
  treeMoods,
  treeMoves,
} from '../../show/rigs';
import { box, type Ctx, oval, part, path } from '../brush';
import { blossoms, book, chain, helmet, sash, stripes } from '../shapes/people';
import * as things from '../shapes/things';
import { clerkOnly, leafAt, penFan, type TreeLook } from '../shapes/trees';
import { hatchBrush as b, cutOut, cutOutAll, INK } from './ink';
import { MARKS, type Placed, type Prints } from './prints';

type Source = HTMLCanvasElement | HTMLImageElement;
type Drawings = Record<string, Drawing<Source>>;
type Wears = (ctx: Ctx) => void;

const nothing = part(1, 1, [0, 0], () => {});

/** What lids and lips show that a face has already. The face itself is changed for the rest. */
const PLAIN_EYES = ['open'];
const PLAIN_MOUTH = ['plain', 'smile', 'frown', 'clenched', 'full'];
const LIDS = ['shut', 'half', 'wide', 'weep'];
const JAWS = ['a', 'o', 'yawn'];

/**
 * In the other looks a face has brows, eyes, a nose and a mouth. Here a mood is a whole face, engraved by somebody who
 * knew what a feeling was supposed to look like, and only its lids and its jaw move.
 */
const withFace = (pose: Pose, gasp?: string, face?: string): Pose => {
  const { brow: _, nose: __, ...rest } = pose;
  const gasps = pose.eyes?.shows === 'wide' && pose.mouth?.shows === 'o';
  const shows = pose.mouth?.shows === 'full' ? 'stuffed' : (face ?? (gasps ? gasp : undefined));
  return shows ? { ...rest, face: { shows } } : rest;
};
const movesOf = (moves: Record<string, Move>, gasp?: string): Record<string, Move> =>
  Object.fromEntries(
    Object.entries(moves).map(([name, move]) => [
      name,
      {
        ...move,
        frames: move.frames.map(([at, pose]): [number, Pose] => [at, withFace(pose, gasp)]),
      },
    ]),
  );
const moodsOf = (
  moods: Record<string, Pose>,
  faces: Record<string, string>,
  gasp?: string,
): Record<string, Pose> =>
  Object.fromEntries(Object.entries(moods).map(([name, pose]) => [name, withFace(pose, gasp, faces[name])]));

export function engravedPeople(prints: Prints): Record<string, DrawnPuppet> {
  /** Faces, and for every one of them the lids and the jaws that fit it. */
  const facial = (
    from: string,
    names: string[],
    first: string,
    parent: string,
    at: [number, number],
    look: Placed,
    front = 6,
    /** Faces that are too large for this head as they are. */
    sizes: Record<string, number> = {},
  ): Part<Source>[] => {
    const all = [...new Set([first, ...names])];
    const fitted = (face: string): Placed => ({ ...look, size: (look.size ?? 1) * (sizes[face] ?? 1) });
    const set = (part: string, plain: string[], moving: string[]): Drawings =>
      Object.fromEntries(
        all.flatMap((face): [string, Drawing<Source>][] => [
          ...plain.map((name): [string, Drawing<Source>] => [`${face}/${name}`, nothing]),
          ...moving.map((name): [string, Drawing<Source>] => [
            `${face}/${name}`,
            prints.drawing(`${from}/${face}/${part}-${name}`, fitted(face)),
          ]),
        ]),
      );
    return [
      {
        id: 'face',
        parent,
        at,
        front,
        shows: first,
        drawings: Object.fromEntries(
          all.map((face) => [face, prints.drawing(`${from}/${face}/plain`, fitted(face))]),
        ),
      },
      {
        id: 'mouth',
        of: 'face',
        parent,
        at,
        front: front + 0.1,
        shows: 'plain',
        drawings: set('mouth', PLAIN_MOUTH, JAWS),
      },
      {
        id: 'eyes',
        of: 'face',
        parent,
        at,
        front: front + 0.2,
        shows: 'open',
        drawings: set('eyes', PLAIN_EYES, LIDS),
      },
    ];
  };

  /** Several prints, or prints and drawing, glued together and cut out as one piece. */
  const collage = (w: number, h: number, joint: [number, number], paint: (ctx: Ctx) => void, rim?: number) =>
    cutOut(part(w, h, joint, paint), rim);
  const single = (name: string, look: Placed, rim?: number) => cutOut(prints.drawing(name, look), rim);

  interface Tree {
    crown: string;
    leaf: string;
    bark: string;
    skin: string;
    face: string;
    feels: Record<string, string>;
    gasp?: string;
    wide?: number;
    crownSize?: number;
    crownAt?: number;
    /** Things that are glued on the trunk, in the same box as in the drawn look. */
    wears?: Wears;
    /** Things on the crown. The joint of the crown is at 0, 0. */
    adorns?: Wears;
    twig?: string;
  }

  const trunkOf = (t: Tree) =>
    collage(240, 290, [120, 232], (ctx) => {
      const { wide = 1 } = t;
      prints.stick(ctx, 'trunk', 120, 232, { tint: t.bark, wide });
      if (t.wears) {
        ctx.save();
        ctx.translate(120 - 75, 232 - 246);
        t.wears(ctx);
        ctx.restore();
      }
    });
  const crownOf = (t: Tree) =>
    collage(400, 400, [200, 260], (ctx) => {
      prints.stick(ctx, `crown/${t.crown}`, 200, 260, { tint: t.leaf, size: t.crownSize ?? 1 });
      ctx.translate(200, 260);
      t.adorns?.(ctx);
    });

  const tree = (t: Tree): DrawnPuppet => {
    const { wide = 1 } = t;
    const arm = single('arm', { tint: t.bark, wide: 1.25 });
    const twig = (flip: boolean) => single('twig', { tint: t.twig ?? t.leaf, flip, size: 0.9 }, 2);
    const parts: Part<Source>[] = [
      {
        id: 'far-root',
        at: [31 * wide, -34],
        front: 0,
        drawings: { plain: single('root-right', { tint: t.bark, wide }) },
      },
      {
        id: 'near-root',
        at: [-29 * wide, -34],
        front: 1,
        drawings: { plain: single('root-left', { tint: t.bark, wide }) },
      },
      { id: 'trunk', at: [0, -36], front: 2, drawings: { plain: trunkOf(t) } },
      {
        id: 'crown',
        parent: 'trunk',
        at: [0, t.crownAt ?? (t.crown === 'oak' ? -160 : -170)],
        front: 4,
        drawings: { plain: crownOf(t) },
      },
      { id: 'far-hand', parent: 'far-arm', at: [0, 64], front: 5.1, drawings: { plain: twig(false) } },
      { id: 'far-arm', parent: 'trunk', at: [48 * wide, -112], front: 5, drawings: { plain: arm } },
      { id: 'near-hand', parent: 'near-arm', at: [0, 64], front: 5.1, drawings: { plain: twig(true) } },
      { id: 'near-arm', parent: 'trunk', at: [-46 * wide, -112], front: 5, drawings: { plain: arm } },
      ...facial('face', [...Object.values(t.feels), t.gasp ?? t.face], t.face, 'trunk', [2, -128], {
        tint: t.skin,
      }),
    ];
    return {
      tall: 370,
      stride: 120,
      parts,
      moves: movesOf(treeMoves, t.gasp ?? t.face),
      moods: moodsOf(treeMoods, t.feels, t.gasp ?? t.face),
      talk: { part: 'mouth', shows: ['a', 'plain', 'o', 'a'] },
      blink: { eyes: { shows: 'shut' } },
    };
  };

  const fleece: Wears = (ctx) => prints.stick(ctx, 'fleece', 75, 156, { size: 1.08, tint: '#f6efdc' });
  const nest: Wears = (ctx) => {
    prints.stick(ctx, 'nest', 34, -128, { tint: '#c69a62', size: 0.92, turn: -4 });
    for (const [x, y, turn] of [
      [16, -146, -20],
      [34, -150, 6],
      [52, -145, 24],
    ] as const) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate((turn * Math.PI) / 180);
      b.shape(ctx, oval(0, 0, 9, 13), x === 34 ? '#cfe0e6' : '#f3f0e4', { shade: 5, line: 4 });
      ctx.restore();
    }
  };
  const over =
    (wears: (ctx: Ctx, brush: typeof b) => void, x = 0, y = 0): Wears =>
    (ctx) => {
      ctx.save();
      ctx.translate(x, y);
      wears(ctx, b);
      ctx.restore();
    };
  const flowers = blossoms('#fff6c8', '#e0a63e', [
    [-86, -60],
    [-52, -112],
    [70, -92],
    [92, -40],
    [-70, -26],
    [8, -100],
    [64, -52],
  ]);

  const CASTING: Record<string, Tree> = {
    lady: {
      crown: 'holm',
      leaf: '#9cc04a',
      bark: '#c9a883',
      skin: '#f3d3a8',
      face: 'calm',
      feels: {
        outraged: 'hate',
        frosty: 'sad',
        gracious: 'calm',
        shocked: 'astonished',
        grave: 'sad',
        moved: 'ache',
        alarmed: 'pain',
        thrilled: 'laugh',
        triumphant: 'laugh',
        open: 'laugh',
      },
      gasp: 'astonished',
      adorns: (ctx) => {
        flowers(ctx, b);
        nest(ctx);
      },
    },
    bailiff: {
      crown: 'oak',
      leaf: '#5f9444',
      bark: '#94795e',
      skin: '#e3bd8e',
      face: 'scorn',
      feels: {
        alarmed: 'horror',
        shocked: 'horror',
        stunned: 'horror',
        outraged: 'horror',
        pained: 'horror',
      },
      gasp: 'horror',
      wide: 1.14,
      wears: over(chain, 0, 26),
    },
    sloe: {
      crown: 'sloe',
      leaf: '#7d6a94',
      bark: '#6e5a68',
      skin: '#dcc0ae',
      face: 'hate',
      feels: {
        official: 'keen',
        triumphant: 'laugh',
        thrilled: 'laugh',
        stunned: 'despair',
        shocked: 'despair',
        alarmed: 'pain',
        open: 'keen',
        bored: 'ache',
      },
      gasp: 'despair',
      wide: 0.86,
      wears: fleece,
    },
    sallow: {
      crown: 'willow',
      leaf: '#bccb72',
      bark: '#b8b08c',
      skin: '#ecdfb4',
      face: 'sad',
      feels: {
        weeping: 'ache',
        'weeping-hard': 'weep',
        moved: 'ache',
        dry: 'astonished',
        thrilled: 'astonished',
        alarmed: 'pain',
        shocked: 'astonished',
        open: 'calm',
      },
      gasp: 'astonished',
      wide: 0.9,
      wears: fleece,
      crownAt: -178,
    },
    rowan: {
      crown: 'rowan',
      leaf: '#86b354',
      bark: '#b08c70',
      skin: '#f0cba4',
      face: 'keen',
      feels: {
        alarmed: 'pain',
        shocked: 'astonished',
        thrilled: 'laugh',
        reverent: 'sad',
        open: 'laugh',
        stunned: 'astonished',
        bored: 'ache',
        outraged: 'pity',
      },
      gasp: 'astonished',
      wide: 0.88,
      wears: over(sash, 0, 14),
      adorns: over(helmet, -130, -196),
    },
    elder: {
      crown: 'elder',
      leaf: '#a4bd7c',
      bark: '#a09c7c',
      skin: '#e6d8ae',
      face: 'horror',
      feels: {
        thrilled: 'laugh',
        open: 'scorn',
        asleep: 'scorn',
        moved: 'scorn',
        shocked: 'despair',
        dry: 'scorn',
      },
      gasp: 'despair',
      wide: 1.04,
      wears: over(book, 0, 18),
    },
    first: {
      crown: 'beech',
      leaf: '#8eae48',
      bark: '#a5835c',
      skin: '#ecc696',
      face: 'laugh',
      feels: { shocked: 'astonished', alarmed: 'pain', bored: 'ache', grave: 'pity', official: 'pity' },
      gasp: 'astonished',
    },
    second: {
      crown: 'fir',
      leaf: '#46806a',
      bark: '#8a705c',
      skin: '#e2c09c',
      face: 'weep',
      feels: { thrilled: 'laugh', shocked: 'despair', grave: 'pity', official: 'pity', open: 'laugh' },
      gasp: 'despair',
    },
    beech: {
      crown: 'copper',
      leaf: '#c9774a',
      bark: '#b6aca4',
      skin: '#eadcca',
      face: 'ache',
      feels: { shocked: 'astonished', asleep: 'sad' },
      gasp: 'astonished',
    },
    birch: {
      crown: 'birch',
      leaf: '#c8d272',
      bark: '#f6f0e2',
      skin: '#fbf0dc',
      face: 'sad',
      feels: { shocked: 'astonished' },
      gasp: 'astonished',
      wide: 0.86,
      wears: over(stripes, 0, 34),
    },
    oak: { crown: 'oak', leaf: '#7da34c', bark: '#94795a', skin: '#e0bc92', face: 'horror', feels: {} },
    fir: { crown: 'fir', leaf: '#4a8a66', bark: '#80664e', skin: '#dab890', face: 'pity', feels: {} },
    clerk: {
      crown: 'yew',
      leaf: '#4a805c',
      bark: '#94695a',
      skin: '#e6c0a2',
      face: 'pity',
      feels: {
        shocked: 'despair',
        dry: 'astonished',
        alarmed: 'pain',
        thrilled: 'laugh',
        stunned: 'despair',
      },
      gasp: 'despair',
    },
    judge: {
      crown: 'palm',
      leaf: '#86bf62',
      bark: '#dcbc88',
      skin: '#fbe0b0',
      face: 'calm',
      feels: { open: 'laugh', thrilled: 'laugh', grave: 'sad', shocked: 'astonished', outraged: 'hate' },
      gasp: 'astonished',
    },
  };
  const people = Object.fromEntries(
    Object.entries(CASTING)
      .filter(([name]) => name !== 'judge' && name !== 'clerk')
      .map(([name, t]) => [name, tree(t)]),
  );

  const clerk = (): DrawnPuppet => {
    const t = CASTING.clerk as Tree;
    const base = tree(t);
    const pens: TreeLook = {
      bark: t.bark,
      face: t.skin,
      leaf: t.leaf,
      leafDark: '#1c3f2c',
      crown: 'cone',
    };
    const fan = cutOutAll({ tall: 0, parts: penFan(b, pens), moves: {} }).parts;
    return {
      ...base,
      parts: [...base.parts.filter((p) => !/arm|hand/.test(p.id)), ...fan],
      moves: movesOf(clerkOnly, t.gasp),
    };
  };

  const judge = (veiled: boolean): DrawnPuppet => {
    const t = CASTING.judge as Tree;
    const old = things.judge(
      b,
      { bark: t.bark, face: t.skin, leaf: t.leaf, leafDark: t.leaf, crown: 'tuft' },
      veiled,
    );
    const kept = old.parts.filter((p) => p.id === 'blanket');
    return {
      ...old,
      tall: 300,
      parts: [
        {
          id: 'fronds',
          parent: 'trunk',
          at: [0, -190],
          front: 2.5,
          drawings: {
            plain: collage(420, 320, [210, 220], (ctx) =>
              prints.stick(ctx, 'crown/palm', 210, 220, { tint: t.leaf }),
            ),
          },
        },
        {
          id: 'trunk',
          at: [0, 0],
          front: 2,
          drawings: {
            plain: collage(240, 270, [120, 250], (ctx) => {
              prints.stick(ctx, 'palm-trunk', 120, 254, { tint: t.bark, wide: 1.75, tall: 0.86 });
              ctx.translate(10, 20);
              b.shape(
                ctx,
                path(
                  'M42 134 C70 150 90 156 110 168 C130 156 150 150 178 134 C204 150 212 190 214 232 L6 232 C8 190 16 150 42 134Z',
                ),
                '#a8323a',
                { shade: 16 },
              );
              // Ermine, as far as the budget went.
              b.shape(
                ctx,
                path(
                  'M42 134 C70 150 90 156 110 168 C130 156 150 150 178 134 L190 150 C166 170 140 184 124 232 L96 232 C80 184 54 170 30 150Z',
                ),
                '#f8f1df',
                { shade: 8 },
              );
              for (const [x, y] of [
                [58, 156],
                [84, 172],
                [100, 198],
                [162, 156],
                [138, 172],
                [118, 206],
              ] as const)
                b.shape(ctx, path(`M${x} ${y} l3 9 l-6 0Z`), INK, { shade: 0, line: 2 });
            }),
          },
        },
        ...facial('face', [...Object.values(t.feels), 'astonished'], t.face, 'trunk', [2, -146], {
          tint: t.skin,
        }),
        ...cutOutAll({ tall: 0, parts: kept, moves: {} }).parts,
      ],
      moves: movesOf(old.moves, t.gasp),
      moods: moodsOf(old.moods ?? {}, t.feels, t.gasp),
    };
  };

  /** Ten assessors. The same seven prints will do, as nobody looks at them for long. */
  const bench = (): DrawnPuppet => {
    const sitting = ['oak', 'fir', 'beech', 'birch', 'rowan', 'elder', 'lady', 'first', 'sallow', 'clerk'];
    const faces = ['horror', 'pity', 'ache', 'sad', 'keen', 'scorn', 'calm', 'weep', 'pain', 'hate'];
    const size = 0.56;
    const parts = Array.from({ length: HEADS }, (_, n): Part<Source>[] => {
      const t = CASTING[sitting[n] as string] as Tree;
      const face = faces[n] as string;
      const back = n < 5;
      const [x, y] = back ? [-196 + n * 94, -200] : [-150 + (n - 5) * 94, -98];
      const flip = n % 3 === 1;
      const looks: Placed = { tint: t.skin, size, flip };
      return [
        {
          id: `head-${n}`,
          at: [x, y + 70],
          front: back ? n : 20 + n * 2,
          drawings: {
            plain: collage(200, 220, [100, 190], (ctx) => {
              prints.stick(ctx, 'trunk', 100, 204, { tint: t.bark, size: 0.62 });
              const low = t.crown === 'willow' ? 100 : 122;
              prints.stick(ctx, `crown/${t.crown}`, 100, low, { tint: t.leaf, size: 0.46 });
              prints.stick(ctx, `face/${face}/plain`, 100, 146, looks);
            }),
          },
        },
        {
          id: `face-${n}`,
          parent: `head-${n}`,
          at: [0, -44],
          front: back ? n + 0.5 : 21 + n * 2,
          drawings: {
            plain: nothing,
            ...Object.fromEntries(
              (
                [
                  ['o', 'wide', 'o'],
                  ['yawn', 'shut', 'yawn'],
                ] as const
              ).map(([name, eyes, mouth]) => [
                name,
                part(110, 130, [55, 50], (ctx) => {
                  prints.stick(ctx, `face/${face}/eyes-${eyes}`, 55, 50, looks);
                  prints.stick(ctx, `face/${face}/mouth-${mouth}`, 55, 50, looks);
                }),
              ]),
            ),
          },
        },
      ];
    }).flat();
    return { tall: 280, parts, moves: benchMoves };
  };

  const bull = (): DrawnPuppet => {
    const hide = '#c98a5e';
    const dark = '#a56c4a';
    const eye = (name: string) => prints.drawing(name, { tint: '#f6dcc0', size: 0.9 });
    const shut = part(60, 40, [30, 20], (ctx) => {
      b.shape(ctx, oval(30, 20, 12, 8), dark, { shade: 4, line: 0 });
      b.line(ctx, path('M17 20 C22 28 38 28 43 20'), 4);
    });
    return {
      tall: 300,
      stride: 230,
      moves: bullMoves,
      moods: bullMoods,
      blink: { eyes: { shows: 'shut' } },
      parts: [
        {
          id: 'leg-2',
          at: [-116, -141],
          front: 0,
          drawings: { plain: single('bull-leg-hind-far', { tint: dark }) },
        },
        {
          id: 'leg-4',
          at: [65, -141],
          front: 0,
          drawings: { plain: single('bull-leg-front-far', { tint: dark }) },
        },
        {
          id: 'tail',
          parent: 'body',
          at: [-182, -72],
          front: 1,
          drawings: { plain: single('bull-tail', { tint: dark, wide: 1.3 }) },
        },
        {
          id: 'leg-1',
          at: [100, -141],
          front: 2,
          drawings: { plain: single('bull-leg-front', { tint: hide }) },
        },
        {
          id: 'leg-3',
          at: [-160, -141],
          front: 2,
          drawings: { plain: single('bull-leg-hind', { tint: hide }) },
        },
        { id: 'body', at: [0, -150], front: 3, drawings: { plain: single('bull-body', { tint: hide }) } },
        {
          id: 'jaw',
          parent: 'head',
          at: [16, 23],
          front: 4,
          drawings: { plain: single('bull-jaw', { tint: '#e2b48e' }, 1.6) },
        },
        {
          id: 'head',
          parent: 'body',
          at: [172, -56],
          front: 5,
          drawings: {
            plain: collage(300, 300, [110, 170], (ctx) => {
              prints.stick(ctx, 'bull-head', 110, 170, { tint: hide, size: 1.14 });
              const ring = path('M197 178 C190 198 214 204 214 184');
              b.line(ctx, ring, 9);
              b.line(ctx, ring, 3.5, '#e0b84e');
            }),
          },
        },
        {
          id: 'eyes',
          parent: 'head',
          at: [48, -17],
          front: 6,
          drawings: { open: nothing, wide: eye('bull-eye-wide'), cross: eye('bull-eye-cross'), shut },
        },
      ],
    };
  };

  const hero = (dress: 'tied' | 'free' | 'post'): DrawnPuppet => {
    const skin = '#f6d2ae';
    const hands = { near: single('hero/fore', {}, 2), far: single('hero/fore', { tint: '#dcd4d8' }, 2) };
    const arms = { near: single('hero/upper', {}, 2), far: single('hero/upper', { tint: '#dcd4d8' }, 2) };
    const thigh = single('hero/thigh', {}, 2);
    const shin = single('hero/shin', {}, 2);
    const body = collage(200, 220, [100, 160], (ctx) => {
      if (dress !== 'tied') {
        // The rope after the bull has let go. They take it for a tail.
        const tail = path('M74 130 C52 132 44 154 50 176 C54 190 44 196 38 192');
        b.line(ctx, tail, 12);
        b.line(ctx, tail, 5.5, '#c79a5c');
      }
      prints.stick(ctx, 'hero/body', 100, 160);
      b.shape(ctx, path('M66 118 C84 130 112 130 130 118 L131 130 C112 142 84 142 66 131Z'), '#d8ab6a', {
        shade: 4,
        line: 4,
      });
      b.line(
        ctx,
        path('M74 123 L80 134 M86 126 L92 137 M98 127 L104 138 M110 126 L116 136 M121 122 L126 132'),
        3,
      );
      if (dress === 'post') {
        b.shape(ctx, path('M70 72 L82 64 L134 134 L124 144Z'), '#a5683c', { shade: 4, line: 4 });
        b.shape(ctx, box(46, 118, 52, 44, 8), '#a5683c', { shade: 9 });
        b.shape(ctx, path('M46 124 C58 146 84 146 98 124 L98 118 L46 118Z'), '#c98a52', {
          shade: 6,
          line: 4,
        });
      }
    });
    const head = collage(220, 260, [96, 210], (ctx) => {
      prints.stick(ctx, 'hero/head', 96, 210);
      if (dress === 'post') {
        prints.stick(ctx, 'hat', 104, 118, { tint: '#d8464a', size: 0.98, turn: -4 });
        b.shape(ctx, oval(124, 98, 9, 9), '#f0c84e', { shade: 4, line: 3.5 });
        b.shape(ctx, leafAt(124, 98, 20, 0.36), '#4e7f3a', { shade: 0, line: 2 });
      }
    });
    const [x, y] = MARKS.heroFace;
    const faces = {
      proud: 'calm',
      smug: 'laugh',
      startled: 'astonished',
      offended: 'hate',
      pleading: 'pain',
      sleepy: 'ache',
    };
    return {
      tall: 360,
      stride: 230,
      moves: movesOf(heroMoves, 'astonished'),
      moods: moodsOf(heroMoods, faces),
      talk: { part: 'mouth', shows: ['a', 'plain', 'o', 'a', 'plain'] },
      blink: { eyes: { shows: 'shut' } },
      parts: [
        { id: 'far-thigh', at: [10, -152], front: 0, drawings: { plain: thigh } },
        { id: 'far-shin', parent: 'far-thigh', at: [0, 64], front: -1, drawings: { plain: shin } },
        { id: 'far-arm', parent: 'body', at: [16, -84], front: -2, drawings: { plain: arms.far } },
        { id: 'far-hand', parent: 'far-arm', at: [0, 47], front: -3, drawings: { plain: hands.far } },
        { id: 'near-shin', parent: 'near-thigh', at: [0, 64], front: 1, drawings: { plain: shin } },
        { id: 'near-thigh', at: [-10, -152], front: 2, drawings: { plain: thigh } },
        { id: 'body', at: [0, -140], front: 3, drawings: { plain: body } },
        { id: 'head', parent: 'body', at: [2, -84], front: 2.5, drawings: { plain: head } },
        ...facial(
          'hero-face',
          [...Object.values(faces), 'stuffed'],
          'keen',
          'head',
          [x, y],
          { tint: skin },
          5,
          { laugh: 0.86 },
        ),
        { id: 'near-arm', parent: 'body', at: [-20, -88], front: 9, drawings: { plain: arms.near } },
        { id: 'near-hand', parent: 'near-arm', at: [0, 47], front: 8, drawings: { plain: hands.near } },
      ],
    };
  };

  const simple = (puppet: DrawnPuppet): DrawnPuppet => cutOutAll(puppet, /^(stones|leaf)$/);
  const eagle = collage(340, 260, [170, 200], (ctx) => {
    prints.stick(ctx, 'eagle', 170, 200, { tint: '#c69a68' });
    for (const name of ['eagle-beak', 'eagle-feet']) prints.stick(ctx, name, 170, 200, { tint: '#eab64a' });
  });
  const made: Record<string, DrawnPuppet> = {
    ...people,
    'hero-tied': hero('tied'),
    hero: hero('free'),
    'hero-post': hero('post'),
    clerk: clerk(),
    judge: judge(true),
    'judge-open': judge(false),
    bench: bench(),
    bull: bull(),
    cake: simple(things.cake(b)),
    'cake-2': simple(things.cake(b, 2)),
    'cake-3': simple(things.cake(b, 3)),
    eagle: {
      tall: 150,
      moves: spins,
      parts: [{ id: 'all', at: [0, 0], drawings: { plain: eagle } }],
    },
    hook: simple(things.boatHook(b, 'standing')),
    'hook-lying': simple(things.boatHook(b, 'lying')),
    rope: things.rope(b),
    scales: simple(things.scales(b)),
    page: simple(things.pageOnScales(b)),
    letter: simple(things.letter(b)),
  };
  prints.forget();
  return made;
}
