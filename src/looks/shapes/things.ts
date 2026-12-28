import type { Drawing, Part } from '../../engine/core/puppet';
import type { DrawnPuppet } from '../../engine/view/figures';
import {
  benchMoves,
  bullMoods,
  bullMoves,
  HEADS,
  judgeMoves,
  ropeMoves,
  scalesMoods,
  scalesMoves,
  spins,
  treeMoods,
} from '../../show/rigs';
import { type Brush, box, type Ctx, oval, part, path } from '../brush';
import { BITES, CAKE, COLOURS } from './cake';
import { faceParts, leafAt, type TreeLook } from './trees';

type Source = HTMLCanvasElement | HTMLImageElement;

const one = (drawing: Drawing<Source>, tall: number, moves = spins): DrawnPuppet => ({
  tall,
  parts: [{ id: 'all', at: [0, 0], drawings: { plain: drawing } }],
  moves,
});

export function bull(b: Brush, hide: string, dark: string, horn: string): DrawnPuppet {
  const leg = (colour: string) =>
    part(64, 150, [32, 16], (ctx) => {
      b.shape(
        ctx,
        path('M12 6 C10 40 18 66 20 88 L18 116 L44 116 C42 90 50 50 52 6 C42 -2 20 -2 12 6Z'),
        colour,
        { shade: 9 },
      );
      b.shape(ctx, path('M16 112 L46 112 L50 138 L12 138Z'), '#3a2a26', { shade: 4 });
    });
  const parts: Part<Source>[] = [
    { id: 'leg-2', at: [-96, -138], front: 0, drawings: { plain: leg(dark) } },
    { id: 'leg-4', at: [92, -138], front: 0, drawings: { plain: leg(dark) } },
    {
      id: 'tail',
      parent: 'body',
      at: [-158, -56],
      front: 1,
      drawings: {
        plain: part(70, 150, [46, 12], (ctx) => {
          b.line(ctx, path('M46 12 C20 30 24 70 26 104'), 13);
          b.line(ctx, path('M46 12 C20 30 24 70 26 104'), 6, hide);
          b.shape(ctx, path('M26 96 C10 108 10 130 24 142 C40 132 42 110 26 96Z'), '#3a2a26', { shade: 4 });
        }),
      },
    },
    {
      id: 'body',
      at: [0, -150],
      front: 2,
      drawings: {
        plain: part(372, 220, [186, 120], (ctx) => {
          b.shape(
            ctx,
            path(
              'M20 78 C24 44 70 40 120 46 C170 40 210 10 262 14 C316 20 356 60 354 104 C352 146 326 172 290 178 C230 190 110 188 62 176 C26 164 14 120 20 78Z',
            ),
            hide,
            { shade: 26, line: 6 },
          );
          b.line(ctx, path('M262 60 C284 84 286 116 270 146 M70 88 C58 110 62 138 76 154'), 4);
          b.line(ctx, path('M226 28 C236 40 250 44 262 42 M210 40 C222 54 240 60 256 58'), 4, dark);
        }),
      },
    },
    { id: 'leg-1', at: [116, -132], front: 3, drawings: { plain: leg(hide) } },
    { id: 'leg-3', at: [-118, -132], front: 3, drawings: { plain: leg(hide) } },
    {
      id: 'jaw',
      parent: 'head',
      at: [16, 56],
      front: 4,
      drawings: {
        plain: part(110, 62, [40, 14], (ctx) =>
          b.shape(ctx, path('M14 10 C14 40 34 54 62 52 C86 50 98 34 94 14Z'), '#d8b79c', { shade: 7 }),
        ),
      },
    },
    {
      id: 'head',
      parent: 'body',
      at: [150, -48],
      front: 5,
      drawings: {
        plain: part(230, 230, [70, 80], (ctx) => {
          ctx.translate(0, 10);
          b.shape(ctx, path('M58 50 C36 26 22 24 12 34 C20 56 36 70 58 70Z'), dark, { shade: 5 });
          b.shape(ctx, path('M60 44 C44 30 40 4 58 2 C56 20 72 28 90 34Z'), horn, { shade: 6 });
          b.shape(ctx, path('M126 36 C150 32 164 12 154 -2 C176 10 172 48 138 58Z'), horn, { shade: 6 });
          b.shape(
            ctx,
            path(
              'M52 48 C66 24 124 22 142 48 C154 76 152 108 156 128 C162 150 148 164 122 164 C92 166 76 156 76 136 C68 110 44 82 52 48Z',
            ),
            hide,
            { shade: 14, line: 6 },
          );
          b.shape(
            ctx,
            path('M78 126 C96 114 138 114 156 126 C166 146 156 168 122 168 C90 168 70 150 78 126Z'),
            '#e6c6aa',
            { shade: 9 },
          );
          ctx.fillStyle = b.ink;
          ctx.fill(oval(104, 138, 7, 5, -20));
          ctx.fill(oval(138, 137, 7, 5, 20));
          // Curls on the forehead.
          b.shape(
            ctx,
            path(
              'M70 42 C62 20 84 14 92 26 C100 10 122 16 120 32 C134 28 138 46 124 52 C104 62 82 58 70 42Z',
            ),
            dark,
            { shade: 5, line: 4 },
          );
          // The ring.
          b.line(ctx, path('M112 146 C108 164 134 166 130 146'), 9);
          b.line(ctx, path('M112 146 C108 164 134 166 130 146'), 4, '#e0b84e');
        }),
      },
    },
    {
      id: 'eyes',
      parent: 'head',
      at: [32, 10],
      front: 6,
      drawings: Object.fromEntries(
        (['open', 'wide', 'cross', 'shut'] as const).map((how) => [
          how,
          part(90, 50, [45, 25], (ctx) => {
            for (const x of [26, 64]) {
              if (how === 'shut') {
                b.line(ctx, path(`M${x - 10} 25 C${x - 5} 32 ${x + 5} 32 ${x + 10} 25`), 4);
                continue;
              }
              b.shape(
                ctx,
                oval(x, 25, 10, how === 'wide' ? 14 : 10),
                how === 'cross' ? '#ffd9c0' : '#fff8e8',
                { shade: 0, line: 3 },
              );
              ctx.fillStyle = b.ink;
              ctx.fill(oval(x + 1, 27, 5, 6));
            }
            if (how === 'open') {
              // Heavy lids, no larger than the eyes.
              ctx.fillStyle = hide;
              ctx.fill(path('M13 22 C13 8 39 8 39 22Z M51 22 C51 8 77 8 77 22Z'));
              b.line(ctx, path('M14 22 L38 22 M52 22 L76 22'), 4);
            }
            if (how === 'cross') b.line(ctx, path('M8 8 L38 21 M82 8 L52 21'), 7);
          }),
        ]),
      ),
    },
  ];
  return {
    tall: 300,
    stride: 230,
    parts,
    moves: bullMoves,
    moods: bullMoods,
    blink: { eyes: { shows: 'shut' } },
  };
}

/** Takes the bites out of a cake that has been drawn, or painted. The first one is his own and is there already. */
export function takeBites(ctx: Ctx, bites: number): void {
  ctx.save();
  ctx.globalCompositeOperation = 'destination-out';
  ctx.fillStyle = '#000';
  for (const { gone } of BITES.slice(0, bites - 1)) ctx.fill(path(gone));
  ctx.restore();
}

/** What is seen where somebody has bitten. */
export function showInside(ctx: Ctx, b: Brush, bites: number): void {
  for (const { inside, crumbs } of BITES.slice(0, bites - 1)) {
    for (const { d, colour } of inside) b.shape(ctx, path(d), colour, { line: 4, shade: 5 });
    for (const [x, y] of crumbs) b.shape(ctx, oval(x, y, 3.4, 2.8), COLOURS.raisin, { line: 0, shade: 0 });
  }
}

export function cake(b: Brush, bites = 1): DrawnPuppet {
  return one(
    part(124, 92, [62, 84], (ctx) => {
      b.shape(ctx, path(CAKE.side), COLOURS.side, { shade: 9 });
      b.shape(ctx, path(CAKE.top), COLOURS.top, { shade: 6 });
      for (const [x, y] of CAKE.raisins)
        b.shape(ctx, oval(x, y, 5, 4), COLOURS.raisin, { line: 0, shade: 0 });
      takeBites(ctx, bites);
      showInside(ctx, b, bites);
    }),
    80,
  );
}

export function eagle(b: Brush): DrawnPuppet {
  return one(
    part(260, 150, [130, 138], (ctx) => {
      b.shape(
        ctx,
        path('M100 100 C60 70 26 78 6 62 C10 86 20 96 34 102 C24 104 18 108 12 116 C40 126 80 128 110 120Z'),
        '#7a5638',
        { shade: 9 },
      );
      b.shape(
        ctx,
        path(
          'M160 100 C200 78 228 84 252 70 C248 92 238 102 224 108 C234 110 240 114 246 122 C218 132 180 130 150 122Z',
        ),
        '#6a4830',
        { shade: 9 },
      );
      b.shape(ctx, path('M84 112 C84 76 176 76 178 112 C176 142 86 142 84 112Z'), '#8a6442', { shade: 12 });
      b.line(ctx, path('M108 100 l8 8 l8 -8 M130 98 l8 8 l8 -8 M118 116 l8 8 l8 -8 M142 114 l8 8 l8 -8'), 3);
      // On its back, with its feet in the air.
      b.line(ctx, path('M116 84 L108 40 M108 40 L94 30 M108 40 L108 22 M108 40 L122 30'), 9);
      b.line(ctx, path('M116 84 L108 40 M108 40 L94 30 M108 40 L108 22 M108 40 L122 30'), 4, '#e0b04a');
      b.line(ctx, path('M146 84 L156 44 M156 44 L144 32 M156 44 L158 26 M156 44 L170 36'), 9);
      b.line(ctx, path('M146 84 L156 44 M156 44 L144 32 M156 44 L158 26 M156 44 L170 36'), 4, '#e0b04a');
      b.shape(ctx, path('M172 108 C172 90 206 90 210 110 C212 130 180 134 172 118Z'), '#efe6d2', {
        shade: 6,
      });
      b.shape(ctx, path('M206 104 C220 104 228 112 224 122 C216 116 210 118 204 118Z'), '#e0a63e', {
        shade: 3,
        line: 4,
      });
      b.line(ctx, path('M186 104 l10 10 M196 104 l-10 10'), 3.5);
    }),
    110,
  );
}

/** A pole with an iron hook. `lying` is how it lies on a table. */
export function boatHook(b: Brush, how: 'standing' | 'lying'): DrawnPuppet {
  const draw = (ctx: Ctx) => {
    b.shape(ctx, path('M30 40 L42 40 L44 250 L28 250Z'), '#b98a52', { shade: 4 });
    b.shape(
      ctx,
      path('M26 58 L30 24 L32 4 L40 4 L41 26 C48 34 62 30 62 14 L72 16 C74 46 50 58 44 52 L46 60Z'),
      '#8d98a6',
      { shade: 4 },
    );
  };
  if (how === 'standing') return one(part(84, 256, [36, 250], draw), 250);
  return one(
    part(150, 190, [75, 180], (ctx) => {
      ctx.translate(16, 28);
      ctx.rotate(-0.42);
      ctx.scale(0.62, 0.62);
      draw(ctx);
    }),
    150,
  );
}

/** From the bull's hoof to the waist of a man, 250 units further right and 170 higher. */
export function rope(b: Brush): DrawnPuppet {
  return one(
    part(300, 200, [20, 176], (ctx) => {
      const line = path('M18 176 C60 190 110 192 150 176 C200 156 236 96 268 40');
      b.line(ctx, line, 14);
      b.line(ctx, line, 7, '#c79a5c');
      ctx.setLineDash([3, 9]);
      b.line(ctx, line, 7, '#8a5f30');
      ctx.setLineDash([]);
    }),
    170,
    ropeMoves,
  );
}

export function scales(b: Brush): DrawnPuppet {
  const metal = '#d9ac4c';
  const pan = (paint?: (ctx: Ctx) => void) =>
    part(110, 124, [55, 8], (ctx) => {
      b.line(ctx, path('M55 6 L16 84 M55 6 L94 84 M55 6 L55 84'), 3);
      paint?.(ctx);
      b.shape(ctx, path('M8 82 L102 82 C98 112 12 112 8 82Z'), metal, { shade: 7 });
    });
  const stone = (ctx: Ctx, x: number, y: number) =>
    b.shape(
      ctx,
      path(
        `M${x - 17} ${y + 12} C${x - 20} ${y - 6} ${x - 8} ${y - 15} ${x + 4} ${y - 13} C${x + 18} ${y - 10} ${x + 20} ${y + 4} ${x + 16} ${y + 12}Z`,
      ),
      '#9a94a0',
      { shade: 6, line: 4 },
    );
  const stones = (n: number) =>
    part(110, 90, [55, 82], (ctx) => {
      if (n > 1) stone(ctx, 76, 68);
      if (n > 0) stone(ctx, 38, 68);
      if (n > 2) stone(ctx, 57, 44);
    });
  const nothing = part(2, 2, [1, 1], () => {});
  return {
    tall: 220,
    parts: [
      {
        id: 'post',
        at: [0, 0],
        drawings: {
          plain: part(110, 206, [55, 200], (ctx) => {
            b.shape(ctx, path('M48 20 L62 20 L64 176 L46 176Z'), metal, { shade: 4 });
            b.shape(ctx, path('M18 200 C22 182 40 176 55 176 C70 176 88 182 92 200Z'), metal, { shade: 6 });
            b.shape(ctx, oval(55, 14, 11, 11), metal, { shade: 4 });
          }),
        },
      },
      {
        id: 'beam',
        at: [0, -168],
        drawings: {
          plain: part(236, 40, [118, 20], (ctx) =>
            b.shape(
              ctx,
              path(
                'M8 14 C50 22 90 12 118 10 C146 12 186 22 228 14 L228 24 C186 32 146 26 118 28 C90 26 50 32 8 24Z',
              ),
              metal,
              { shade: 4 },
            ),
          ),
        },
      },
      { id: 'left', parent: 'beam', at: [-102, 0], drawings: { plain: pan() } },
      {
        id: 'stones',
        parent: 'left',
        at: [0, 78],
        front: 1.5,
        drawings: { none: nothing, one: stones(1), two: stones(2), three: stones(3) },
      },
      {
        id: 'leaf',
        parent: 'left',
        at: [4, 70],
        front: 5,
        drawings: {
          none: nothing,
          leaf: part(50, 50, [25, 30], (ctx) =>
            b.shape(ctx, leafAt(25, 25, 60, 1.1), '#c98a3a', { shade: 4, line: 3.5 }),
          ),
        },
      },
      { id: 'right', parent: 'beam', at: [102, 0], drawings: { plain: pan() } },
    ],
    moves: scalesMoves,
    moods: scalesMoods,
  };
}

/** The judge sits behind her bench, so she begins at the waist. */
export function judge(b: Brush, t: TreeLook, veiled: boolean): DrawnPuppet {
  const parts: Part<Source>[] = [
    {
      id: 'fronds',
      parent: 'trunk',
      at: [0, -196],
      front: 1,
      drawings: {
        plain: part(300, 190, [150, 150], (ctx) => {
          for (const turn of [-100, -72, -44, -16, 16, 44, 72, 100]) {
            ctx.save();
            ctx.translate(150, 146);
            ctx.rotate((turn * Math.PI) / 180);
            b.shape(
              ctx,
              path(
                'M-5 0 C-20 -30 -26 -70 -10 -130 C-4 -120 -2 -110 0 -100 C2 -110 6 -120 12 -128 C26 -70 18 -30 5 0Z',
              ),
              Math.abs(turn) % 3 ? t.leaf : t.leafDark,
              { shade: 6, line: 4 },
            );
            b.line(
              ctx,
              path('M0 -6 L0 -96 M0 -40 L-12 -58 M0 -40 L12 -58 M0 -66 L-12 -84 M0 -66 L12 -84'),
              2.5,
            );
            ctx.restore();
          }
        }),
      },
    },
    {
      id: 'trunk',
      at: [0, 0],
      front: 2,
      drawings: {
        plain: part(220, 236, [110, 230], (ctx) => {
          b.shape(
            ctx,
            path(
              'M66 40 C60 100 50 130 20 160 C10 190 8 214 8 232 L212 232 C212 214 210 190 200 160 C170 130 160 100 154 40 C140 22 80 22 66 40Z',
            ),
            t.bark,
            { shade: 16 },
          );
          for (const y of [118, 142, 168])
            b.line(ctx, path(`M64 ${y} C90 ${y + 14} 130 ${y + 14} 156 ${y}`), 3);
          b.shape(
            ctx,
            path('M76 52 C74 28 146 28 144 52 C148 88 140 116 110 122 C80 116 72 88 76 52Z'),
            t.face,
            { shade: 6, line: 3 },
          );
          b.shape(
            ctx,
            path('M20 158 C50 176 90 186 110 206 C130 186 170 176 200 158 L212 232 L8 232Z'),
            '#8e2f36',
            { shade: 12 },
          );
          b.shape(ctx, path('M94 188 L110 206 L126 188 L122 232 L98 232Z'), '#f4ecd8', { shade: 4, line: 4 });
        }),
      },
    },
    ...faceParts(b, t, [0, -160]),
  ];
  if (veiled)
    parts.push({
      id: 'blanket',
      at: [0, 0],
      front: 9,
      drawings: {
        plain: part(300, 270, [150, 262], (ctx) => {
          b.shape(
            ctx,
            path(
              'M26 262 C30 200 44 120 72 70 C92 34 122 18 150 18 C182 18 210 36 230 72 C258 124 272 200 276 262 C256 252 240 268 220 258 C200 250 184 268 162 258 C140 250 122 268 100 258 C78 250 50 266 26 262Z',
            ),
            '#c25b4a',
            { shade: 26, line: 6 },
          );
          // Checks, and the folds that hang from the head.
          b.line(
            ctx,
            path(
              'M70 80 C74 140 60 200 56 256 M150 20 C152 100 150 180 156 254 M228 76 C228 140 242 200 248 256',
            ),
            9,
            '#e9c9a0',
          );
          b.line(
            ctx,
            path('M58 110 C100 128 200 128 246 112 M42 180 C100 200 210 200 262 182'),
            9,
            '#e9c9a0',
          );
          b.line(ctx, path('M96 90 C98 140 88 200 82 250 M194 74 C202 140 206 200 212 248'), 3.5);
        }),
      },
    });
  return {
    tall: 250,
    parts,
    moves: veiled
      ? judgeMoves
      : {
          rest: {
            ms: 4800,
            loop: true,
            frames: [
              [0, {}],
              [0.5, { fronds: { turn: 2 }, trunk: { tall: 1.01 } }],
              [1, {}],
            ],
          },
        },
    moods: {
      ...Object.fromEntries(Object.entries(treeMoods).map(([name, { crown: _, ...pose }]) => [name, pose])),
    },
    talk: { part: 'mouth', shows: ['a', 'plain', 'o', 'a'] },
    blink: { eyes: { shows: 'shut' } },
  };
}

/** Ten assessors behind a rail. The other two sit in front and have more to say. */
export function bench(b: Brush, looks: TreeLook[]): DrawnPuppet {
  const parts = Array.from({ length: HEADS }, (_, n): Part<Source>[] => {
    const t = looks[n % looks.length] as TreeLook;
    const back = n < 5;
    const [x, y] = back ? [-196 + n * 94, -128] : [-150 + (n - 5) * 94, -62];
    const mouth = (paint: (ctx: Ctx) => void) => part(50, 50, [25, 22], paint);
    return [
      {
        id: `head-${n}`,
        at: [x, y + 70],
        front: back ? n : 20 + n * 2,
        drawings: {
          plain: part(120, 170, [60, 150], (ctx) => {
            b.shape(ctx, path('M36 70 C32 110 28 130 24 162 L96 162 C92 130 88 110 84 70Z'), t.bark, {
              shade: 10,
            });
            const crown = n % 3;
            if (crown === 0)
              b.shape(
                ctx,
                path('M14 72 C-2 44 24 14 60 14 C96 14 122 44 106 72 C92 84 28 84 14 72Z'),
                t.leaf,
                { shade: 11 },
              );
            else if (crown === 1)
              b.shape(ctx, path('M60 2 C74 24 104 44 104 78 C84 88 36 88 16 78 C16 44 46 24 60 2Z'), t.leaf, {
                shade: 11,
              });
            else
              b.shape(
                ctx,
                path(
                  'M12 76 L4 50 L26 48 L24 20 L48 28 L60 4 L74 28 L98 18 L96 46 L118 52 L106 76 C90 86 30 86 12 76Z',
                ),
                t.leaf,
                { shade: 9 },
              );
            b.shape(
              ctx,
              path('M36 78 C36 62 84 62 84 78 C88 104 78 124 60 126 C42 124 32 104 36 78Z'),
              t.face,
              { shade: 5, line: 3 },
            );
            b.line(ctx, path('M44 78 C48 74 54 74 56 77 M64 77 C68 74 74 74 78 78'), 3.5);
            ctx.fillStyle = b.ink;
            ctx.fill(oval(50, 87, 3.4, 4));
            ctx.fill(oval(71, 87, 3.4, 4));
            b.line(ctx, path('M59 88 C55 98 58 102 64 101'), 3);
          }),
        },
      },
      {
        id: `face-${n}`,
        parent: `head-${n}`,
        at: [0, -38],
        front: back ? n + 0.5 : 21 + n * 2,
        drawings: {
          plain: mouth((ctx) => b.line(ctx, path('M16 22 C21 24 29 24 34 21'), 3.5)),
          o: mouth((ctx) => b.shape(ctx, oval(25, 23, 5, 7), '#6d1f22', { shade: 0, line: 3 })),
          yawn: mouth((ctx) => b.shape(ctx, oval(25, 26, 9, 14), '#6d1f22', { shade: 0, line: 3 })),
        },
      },
    ];
  }).flat();
  return { tall: 260, parts, moves: benchMoves };
}

/** A sign, a heap of exhibits and the like can be a figure too, when it comes and goes. */
export const pageOnScales = (b: Brush): DrawnPuppet =>
  one(
    part(90, 70, [45, 60], (ctx) => {
      b.shape(ctx, path('M8 40 C22 26 70 22 84 36 L78 58 C60 50 28 52 14 60Z'), '#e9f0ea', {
        shade: 6,
        line: 4,
      });
      b.shape(ctx, path('M30 40 C34 48 34 52 30 54 C26 52 26 48 30 40Z'), '#9fd4e8', { shade: 0, line: 2.5 });
    }),
    60,
  );

export const letter = (b: Brush): DrawnPuppet =>
  one(
    part(80, 60, [40, 52], (ctx) => {
      b.shape(ctx, box(8, 8, 64, 42, 4), '#f4ead0', { shade: 5, line: 4 });
      b.line(ctx, path('M10 10 L40 32 L70 10'), 3);
      b.shape(ctx, oval(40, 34, 7, 7), '#b0342e', { shade: 3, line: 3 });
    }),
    50,
  );
