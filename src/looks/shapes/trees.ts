import type { Drawing, Part } from '../../engine/core/puppet';
import type { DrawnPuppet } from '../../engine/view/figures';
import { clerkMoves, PENS, treeMoods, treeMoves } from '../../show/rigs';
import { type Brush, type Ctx, dice, oval, part, path } from '../brush';

type Source = HTMLCanvasElement | HTMLImageElement;

export type Crown = 'round' | 'broad' | 'spiky' | 'weeping' | 'tuft' | 'cone' | 'light' | 'copper';

export interface TreeLook {
  bark: string;
  /** The face is a lighter place in the bark. */
  face: string;
  leaf: string;
  leafDark: string;
  crown: Crown;
  /** 1 is ordinary. */
  wide?: number;
  tall?: number;
  /** Bark that falls like a gown. */
  gown?: boolean;
  /** What is worn: painted on the trunk, in the units of the trunk (the middle is 75, the top is 20). */
  wears?: (ctx: Ctx, b: Brush) => void;
  /** Painted on the crown, over the leaves. */
  adorns?: (ctx: Ctx, b: Brush) => void;
  /** Hair under the nose. */
  moustache?: string;
  beard?: string;
  brow?: string;
  lashes?: boolean;
  nose?: 'long' | 'button' | 'knot';
  seed?: number;
}

/** Leaves as a heap of bumps, with a few drawn inside it. */
function heap(
  ctx: Ctx,
  b: Brush,
  colour: string,
  dark: string,
  bumps: [number, number, number][],
  seed: number,
): void {
  const all = new Path2D();
  for (const [x, y, r] of bumps) all.addPath(oval(x, y, r, r * 0.92));
  ctx.save();
  ctx.lineWidth = 10;
  ctx.strokeStyle = b.ink;
  ctx.stroke(all);
  ctx.restore();
  for (const [x, y, r] of bumps)
    b.shape(ctx, oval(x, y, r, r * 0.92), colour, { line: 0, shade: r * 0.3, depth: 0.16 });
  const roll = dice(seed);
  for (const [x, y, r] of bumps)
    for (let i = 0; i < 3; i++) {
      const [lx, ly] = [x + roll(-0.6, 0.5) * r, y + roll(-0.6, 0.5) * r];
      b.line(ctx, path(`M${lx - 8} ${ly} C${lx - 5} ${ly - 7} ${lx + 5} ${ly - 7} ${lx + 8} ${ly}`), 3, dark);
    }
}

function crownOf(ctx: Ctx, b: Brush, t: TreeLook): void {
  const { leaf, leafDark: dark, crown, seed = 3 } = t;
  // The joint is at 130, 170, and the head of the trunk comes up to about 150.
  if (crown === 'round')
    heap(
      ctx,
      b,
      leaf,
      dark,
      [
        [62, 128, 34],
        [198, 128, 34],
        [84, 84, 38],
        [178, 82, 38],
        [130, 62, 42],
        [130, 110, 46],
        [96, 134, 30],
        [166, 134, 30],
      ],
      seed,
    );
  else if (crown === 'broad')
    heap(
      ctx,
      b,
      leaf,
      dark,
      [
        [40, 124, 32],
        [220, 124, 32],
        [70, 92, 40],
        [190, 92, 40],
        [130, 76, 46],
        [104, 120, 38],
        [158, 120, 38],
      ],
      seed,
    );
  else if (crown === 'light' || crown === 'copper')
    heap(
      ctx,
      b,
      leaf,
      dark,
      [
        [80, 128, 28],
        [182, 128, 28],
        [92, 92, 32],
        [170, 90, 32],
        [132, 58, 36],
        [130, 104, 40],
      ],
      seed,
    );
  else if (crown === 'cone')
    b.shape(
      ctx,
      path(
        'M130 8 C150 30 146 40 164 52 C158 58 172 74 186 86 C176 92 192 116 206 134 C186 146 160 140 130 148 C100 140 74 146 54 134 C68 116 84 92 74 86 C88 74 102 58 96 52 C114 40 110 30 130 8Z',
      ),
      leaf,
      { shade: 16 },
    );
  else if (crown === 'spiky') {
    const roll = dice(seed);
    const spikes: string[] = [];
    for (let i = 0; i <= 15; i++) {
      const turn = Math.PI * (1.06 + (i / 15) * -1.12);
      const [far, near] = [roll(92, 122), 54];
      const next = turn - (Math.PI * 1.12) / 30;
      spikes.push(`${i ? 'L' : 'M'}${130 + Math.cos(turn) * far} ${128 - Math.sin(turn) * far}`);
      spikes.push(`L${130 + Math.cos(next) * near} ${128 - Math.sin(next) * near}`);
    }
    b.shape(ctx, path(`${spikes.join(' ')} Z`), leaf, { shade: 12 });
    for (const [x, y] of [
      [92, 84],
      [150, 60],
      [176, 100],
      [118, 104],
      [128, 40],
      [70, 116],
    ] as const)
      b.shape(ctx, oval(x, y, 9, 9), '#5a6fae', { line: 3, shade: 3 });
  } else if (crown === 'tuft') {
    heap(
      ctx,
      b,
      leaf,
      dark,
      [
        [82, 126, 30],
        [180, 126, 30],
        [108, 96, 34],
        [156, 94, 34],
        [132, 118, 34],
      ],
      seed,
    );
  } else {
    // A willow lets everything hang.
    const roll = dice(seed);
    b.shape(ctx, path('M40 150 C30 70 90 26 130 26 C176 26 232 70 220 150 C170 120 90 120 40 150Z'), leaf, {
      shade: 14,
    });
    for (let i = 0; i < 15; i++) {
      const x = 32 + i * 14;
      const long = Math.abs(i - 7) > 2 ? roll(196, 250) : roll(110, 126);
      b.shape(
        ctx,
        path(
          `M${x - 6} ${118 - Math.abs(i - 7)} C${x - 12} ${long - 50} ${x - 6} ${long - 14} ${x} ${long} C${x + 7} ${long - 14} ${x + 10} ${long - 50} ${x + 7} ${118 - Math.abs(i - 7)}Z`,
        ),
        i % 2 ? leaf : dark,
        { shade: 4, line: 3.5 },
      );
    }
  }
  t.adorns?.(ctx, b);
}

/** A person with roots. */
export function tree(b: Brush, t: TreeLook): DrawnPuppet {
  const { wide = 1, tall = 1, bark, face } = t;
  const w = (x: number) => 75 + (x - 75) * wide;
  const root = (side: 1 | -1) =>
    part(110, 60, [55, 22], (ctx) => {
      ctx.translate(55, 0);
      ctx.scale(side, 1);
      b.shape(
        ctx,
        path(
          'M-24 4 C-26 22 -34 38 -44 46 C-36 50 -24 46 -16 40 C-14 48 -8 52 0 50 C4 46 6 42 8 38 C18 48 34 52 46 48 C36 38 26 22 22 4Z',
        ),
        bark,
        { shade: 7 },
      );
      b.line(ctx, path('M-6 14 C-8 24 -12 32 -16 40 M8 14 C8 24 8 32 8 38'), 3);
    });
  const trunk = part(150, 262, [75, 232], (ctx) => {
    ctx.translate(0, 232 * (1 - tall));
    ctx.scale(1, tall);
    const outline = t.gown
      ? `M${w(44)} 30 C${w(38)} 70 ${w(42)} 110 ${w(34)} 150 C${w(26)} 190 ${w(8)} 220 ${w(2)} 246 C${w(18)} 256 ${w(28)} 246 ${w(38)} 252 C${w(50)} 258 ${w(60)} 248 ${w(74)} 254 C${w(88)} 260 ${w(100)} 248 ${w(112)} 252 C${w(124)} 256 ${w(136)} 250 ${w(148)} 244 C${w(138)} 216 ${w(124)} 190 ${w(116)} 150 C${w(108)} 110 ${w(112)} 70 ${w(106)} 30 C${w(92)} 14 ${w(58)} 14 ${w(44)} 30Z`
      : `M${w(40)} 30 C${w(32)} 70 ${w(38)} 120 ${w(32)} 170 C${w(30)} 200 ${w(24)} 226 ${w(18)} 242 C${w(36)} 252 ${w(56)} 244 ${w(76)} 250 C${w(96)} 244 ${w(116)} 252 ${w(132)} 242 C${w(126)} 226 ${w(120)} 200 ${w(118)} 170 C${w(112)} 120 ${w(118)} 70 ${w(110)} 30 C${w(94)} 14 ${w(56)} 14 ${w(40)} 30Z`;
    b.shape(ctx, path(outline), bark, { shade: 14 });
    // Folds, as in a heavy cloth.
    b.line(
      ctx,
      path(
        t.gown
          ? `M${w(52)} 140 C${w(46)} 180 ${w(38)} 220 ${w(32)} 244 M${w(74)} 150 C${w(74)} 190 ${w(70)} 224 ${w(68)} 246 M${w(98)} 144 C${w(104)} 184 ${w(110)} 220 ${w(116)} 244`
          : `M${w(48)} 146 C${w(50)} 176 ${w(44)} 206 ${w(42)} 230 M${w(70)} 158 C${w(66)} 190 ${w(70)} 214 ${w(66)} 238 M${w(100)} 142 C${w(96)} 172 ${w(104)} 206 ${w(106)} 234`,
      ),
      3,
    );
    b.shape(
      ctx,
      path(
        `M${w(46)} 46 C${w(44)} 22 ${w(106)} 22 ${w(104)} 46 C${w(108)} 78 ${w(102)} 110 ${w(75)} 118 C${w(48)} 110 ${w(42)} 78 ${w(46)} 46Z`,
      ),
      face,
      { shade: 6, line: 3 },
    );
    t.wears?.(ctx, b);
  });
  const crown = part(260, 262, [130, 170], (ctx) => crownOf(ctx, b, t));
  const twigs = (side: 1 | -1): Drawing<Source> =>
    part(110, 110, [55, 16], (ctx) => {
      ctx.translate(55, 0);
      ctx.scale(side, 1);
      b.line(ctx, path('M0 14 L-4 50 M-2 34 L-20 56 M-3 44 L14 62'), 13);
      b.line(ctx, path('M0 14 L-4 50 M-2 34 L-20 56 M-3 44 L14 62'), 6, bark);
      for (const [x, y, turn] of [
        [-26, 60, 30],
        [-34, 46, 70],
        [-10, 72, 10],
        [2, 80, -14],
        [20, 70, -50],
        [-18, 76, 24],
      ] as const)
        b.shape(ctx, leafAt(x, y, turn), turn % 20 ? t.leaf : t.leafDark, { shade: 3, line: 3.5 });
    });
  const arm = part(60, 100, [30, 14], (ctx) =>
    b.shape(
      ctx,
      path('M18 8 C14 34 20 58 22 80 C26 88 36 88 39 80 C40 56 46 32 42 8 C36 0 24 0 18 8Z'),
      bark,
      { shade: 6 },
    ),
  );
  const parts: Part<Source>[] = [
    { id: 'far-root', at: [22 * wide, -34], drawings: { plain: root(1) } },
    { id: 'near-root', at: [-22 * wide, -34], drawings: { plain: root(-1) } },
    { id: 'far-hand', parent: 'far-arm', at: [0, 64], front: 5, drawings: { plain: twigs(-1) } },
    { id: 'far-arm', parent: 'trunk', at: [40 * wide, -124 * tall], front: 5, drawings: { plain: arm } },
    { id: 'near-hand', parent: 'near-arm', at: [0, 64], front: 5, drawings: { plain: twigs(1) } },
    { id: 'near-arm', parent: 'trunk', at: [-40 * wide, -124 * tall], front: 5, drawings: { plain: arm } },
    { id: 'trunk', at: [0, -22], front: 2, drawings: { plain: trunk } },
    {
      id: 'crown',
      parent: 'trunk',
      at: [0, -192 * tall + (t.crown === 'tuft' ? 6 : 15)],
      front: t.crown === 'weeping' ? 3 : 4,
      drawings: { plain: crown },
    },
    ...faceParts(b, t, [0, -155 * tall]),
  ];
  return {
    tall: 350,
    stride: 120,
    parts,
    moves: treeMoves,
    moods: treeMoods,
    talk: { part: 'mouth', shows: ['a', 'plain', 'o', 'a'] },
    blink: { eyes: { shows: 'shut' } },
  };
}

export const leafAt = (x: number, y: number, turn: number, size = 1): Path2D => {
  const p = new Path2D();
  p.addPath(
    path('M0 -14 C10 -6 10 8 0 16 C-10 8 -10 -6 0 -14Z'),
    new DOMMatrix().translate(x, y).rotate(turn).scale(size),
  );
  return p;
};

/** Eyes, brow, nose, mouth, and what grows round them. `at` is the middle of the face from the joint of the trunk. */
export function faceParts(
  b: Brush,
  t: TreeLook,
  at: [number, number],
  parent = 'trunk',
  front = 6,
): Part<Source>[] {
  const eye = (paint: (ctx: Ctx) => void) => part(90, 46, [45, 23], paint);
  const balls = (ctx: Ctx, tall: number) => {
    for (const x of [28, 62]) {
      b.shape(ctx, oval(x, 23, 10, tall), '#fff8e8', { shade: 0, line: 3 });
      ctx.fillStyle = b.ink;
      ctx.fill(oval(x + 1, 24, 4.4, 5.4));
      if (t.lashes)
        b.line(
          ctx,
          path(
            `M${x - 11} ${23 - tall * 0.5} l-5 -5 M${x - 7} ${23 - tall * 0.8} l-3 -6 M${x + 11} ${23 - tall * 0.5} l5 -5`,
          ),
          2.5,
        );
    }
  };
  const mouth = (paint: (ctx: Ctx) => void) => part(76, 62, [38, 22], paint);
  const red = '#6d1f22';
  const under = (ctx: Ctx) => {
    if (t.beard)
      b.shape(ctx, path('M6 14 C2 40 22 60 38 60 C54 60 74 40 70 14 C58 26 18 26 6 14Z'), t.beard, {
        shade: 6,
        line: 3.5,
      });
  };
  const over = (ctx: Ctx) => {
    if (t.moustache)
      b.shape(
        ctx,
        path('M38 8 C28 2 10 6 4 20 C16 22 28 20 38 14 C48 20 60 22 72 20 C66 6 48 2 38 8Z'),
        t.moustache,
        { shade: 3, line: 3.5 },
      );
  };
  const lips = (paint: (ctx: Ctx) => void) =>
    mouth((ctx) => {
      under(ctx);
      paint(ctx);
      over(ctx);
    });
  const nose = {
    long: 'M10 4 C8 20 2 30 6 36 C12 42 26 40 26 32 C26 26 22 18 20 4',
    button: 'M8 20 C4 30 10 36 16 36 C24 36 28 28 22 20',
    knot: 'M12 8 C4 14 2 32 10 36 C20 40 30 34 28 24 C26 14 20 8 18 8',
  }[t.nose ?? 'long'];
  return [
    {
      id: 'mouth',
      parent,
      at: [at[0], at[1] + 30],
      front,
      drawings: {
        plain: lips((ctx) => b.line(ctx, path('M24 23 C32 26 44 26 52 23'), 4)),
        smile: lips((ctx) => b.line(ctx, path('M20 18 C28 32 48 32 56 18'), 4)),
        frown: lips((ctx) => b.line(ctx, path('M22 30 C30 18 46 18 54 30'), 4)),
        o: lips((ctx) => b.shape(ctx, oval(38, 25, 9, 11), red, { shade: 0, line: 3.5 })),
        a: lips((ctx) =>
          b.shape(ctx, path('M22 18 C32 22 44 22 54 18 C54 34 46 38 38 38 C30 38 22 34 22 18Z'), red, {
            shade: 0,
            line: 3.5,
          }),
        ),
        yawn: lips((ctx) => {
          b.shape(ctx, oval(38, 32, 16, 24), red, { shade: 0, line: 4 });
          ctx.fillStyle = '#c9676a';
          ctx.fill(oval(38, 47, 10, 6));
        }),
      },
    },
    {
      id: 'nose',
      parent,
      at: [at[0], at[1] + 12],
      front,
      drawings: {
        plain: part(34, 46, [16, 20], (ctx) => {
          b.shape(ctx, path(nose), t.face, { shade: 4, line: 0 });
          b.line(ctx, path(nose), 3.5);
        }),
      },
    },
    {
      id: 'eyes',
      parent,
      at: [at[0], at[1]],
      front,
      drawings: {
        open: eye((ctx) => balls(ctx, 9)),
        wide: eye((ctx) => balls(ctx, 14)),
        half: eye((ctx) => {
          balls(ctx, 9);
          ctx.save();
          ctx.clip(path('M10 0 L80 0 L80 22 L10 22Z'));
          ctx.fillStyle = t.face;
          for (const x of [28, 62]) ctx.fill(oval(x, 23, 12, 11));
          ctx.restore();
          b.line(ctx, path('M16 22 L40 22 M50 22 L74 22'), 4);
        }),
        shut: eye((ctx) => b.line(ctx, path('M17 22 C22 29 34 29 39 22 M51 22 C56 29 68 29 73 22'), 4)),
        weep: part(90, 110, [45, 23], (ctx) => {
          balls(ctx, 10);
          for (const [x, y] of [
            [20, 40],
            [70, 46],
            [24, 66],
            [66, 74],
          ] as const)
            b.shape(
              ctx,
              path(
                `M${x} ${y} C${x + 9} ${y + 14} ${x + 8} ${y + 24} ${x} ${y + 24} C${x - 8} ${y + 24} ${x - 9} ${y + 14} ${x} ${y}Z`,
              ),
              '#9fd4e8',
              { shade: 3, line: 3 },
            );
        }),
      },
    },
    {
      id: 'brow',
      parent,
      at: [at[0], at[1] - 20],
      front,
      drawings: {
        plain: part(90, 28, [45, 14], (ctx) =>
          b.line(
            ctx,
            path('M16 17 C22 9 34 8 40 13 M50 13 C56 8 68 9 74 17'),
            t.brow ? 8 : 5,
            t.brow ?? b.ink,
          ),
        ),
      },
    },
  ];
}

/** Eleven branches with a pen in each, spread like a fan. */
export function penFan(b: Brush, t: TreeLook): Part<Source>[] {
  const pen = (n: number) =>
    part(70, 156, [35, 142], (ctx) => {
      b.shape(ctx, path('M28 146 C30 110 24 80 32 54 L40 54 C38 82 44 110 43 146Z'), t.bark, {
        shade: 4,
        line: 4,
      });
      b.shape(ctx, leafAt(24, 84, -40, 0.9), t.leaf, { shade: 3, line: 3 });
      b.shape(ctx, leafAt(48, 66, 40, 0.9), t.leafDark, { shade: 3, line: 3 });
      b.shape(ctx, path('M34 58 C20 40 22 16 38 2 C50 18 50 40 38 58Z'), n % 2 ? '#f6f1e2' : '#e6ecf2', {
        shade: 4,
        line: 3.5,
      });
      b.line(ctx, path('M36 56 L38 16'), 2.5);
    });
  const spread = Array.from({ length: PENS }, (_, n): Part<Source> => {
    const turn = -78 + (156 * n) / (PENS - 1);
    const angle = (turn * Math.PI) / 180;
    return {
      id: `fan-${n}`,
      parent: 'trunk',
      at: [Math.sin(angle) * 34, -112 - Math.cos(angle) * 20],
      front: 1,
      drawings: { plain: part(2, 2, [1, 1], () => {}) },
    };
  });
  const fan = Array.from(
    { length: PENS },
    (_, n): Part<Source> => ({
      id: `pen-${n}`,
      parent: `fan-${n}`,
      at: [0, 0],
      front: n % 2 ? 1 : 2,
      drawings: { plain: turned(pen(n), -78 + (156 * n) / (PENS - 1)) },
    }),
  );
  return [...spread, ...fan];
}

/** He never leaves his table, so the other moves of a tree are not his. */
export const clerkOnly = Object.fromEntries(
  Object.entries(clerkMoves).filter(([name]) => ['rest', 'writes', 'drops', 'yawn'].includes(name)),
);

/** Mr Yew has eleven branches and a pen in each. He sits behind his table. */
export function clerk(b: Brush, t: TreeLook): DrawnPuppet {
  const base = tree(b, t);
  return {
    ...base,
    parts: [...base.parts.filter((p) => !/arm|hand/.test(p.id)), ...penFan(b, t)],
    moves: clerkOnly,
  };
}

/** The same drawing, turned round its joint. */
function turned(drawing: Drawing<HTMLCanvasElement>, turn: number): Drawing<HTMLCanvasElement> {
  const { source, joint, density } = drawing;
  const reach = Math.ceil(Math.hypot(source.width, source.height));
  const canvas = document.createElement('canvas');
  canvas.width = reach * 2;
  canvas.height = reach * 2;
  const ctx = canvas.getContext('2d') as Ctx;
  ctx.translate(reach, reach);
  ctx.rotate((turn * Math.PI) / 180);
  ctx.drawImage(source, -joint[0], -joint[1]);
  return { source: canvas, joint: [reach, reach], density };
}
