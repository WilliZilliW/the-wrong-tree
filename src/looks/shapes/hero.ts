import type { Part } from '../../engine/core/puppet';
import type { DrawnPuppet } from '../../engine/view/figures';
import { heroMoods, heroMoves } from '../../show/rigs';
import { type Brush, box, type Ctx, oval, part, path } from '../brush';

type Source = HTMLCanvasElement | HTMLImageElement;

export interface HeroColours {
  coat: string;
  lining: string;
  breeches: string;
  stocking: string;
  shoe: string;
  skin: string;
  hair: string;
  linen: string;
  blush: string;
  cap: string;
  strap: string;
}

/** Thin legs, a proud chest and a chin that arrives first. */
export function hero(b: Brush, c: HeroColours, dress: 'tied' | 'free' | 'post'): DrawnPuppet {
  const thigh = part(60, 104, [30, 16], (ctx) =>
    b.shape(
      ctx,
      path('M12 8 C10 34 13 62 17 84 C22 92 38 92 43 84 C47 60 51 34 48 8 C38 2 22 2 12 8Z'),
      c.breeches,
      { shade: 8 },
    ),
  );
  const shin = part(92, 106, [30, 14], (ctx) => {
    b.shape(
      ctx,
      path('M20 8 C17 30 15 44 20 66 L23 86 L38 86 C41 62 46 40 41 8 C36 2 25 2 20 8Z'),
      c.stocking,
      { shade: 7 },
    );
    b.shape(
      ctx,
      path('M17 82 C15 92 15 98 18 100 L66 100 C74 98 72 90 62 88 C52 86 45 84 40 78 L22 78Z'),
      c.shoe,
      { shade: 5 },
    );
    b.shape(ctx, box(41, 80, 12, 10, 2), '#d9b45a', { line: 3, shade: 0 });
  });
  const upperArm = (far: boolean) =>
    part(56, 88, [28, 16], (ctx) =>
      b.shape(
        ctx,
        path('M10 12 C8 34 10 54 14 74 C20 82 37 82 42 74 C47 54 49 32 46 12 C38 2 18 2 10 12Z'),
        c.coat,
        { shade: far ? 16 : 8 },
      ),
    );
  const hand = (far: boolean) =>
    part(60, 96, [28, 12], (ctx) => {
      b.shape(
        ctx,
        path('M17 58 C12 70 16 86 26 88 C38 90 45 80 41 68 C47 66 49 60 44 57 L38 54 L20 54Z'),
        c.skin,
        { shade: 5 },
      );
      b.line(ctx, path('M26 86 L25 74 M33 87 L33 74'), 2.5);
      b.shape(ctx, path('M12 54 L46 54 L44 64 L14 64Z'), c.linen, { shade: 4, line: 4 });
      b.shape(ctx, path('M13 8 C11 24 10 40 9 56 L49 56 C48 38 47 24 43 8 C36 2 20 2 13 8Z'), c.coat, {
        shade: far ? 14 : 8,
      });
    });
  const body = part(132, 158, [62, 126], (ctx) => {
    if (dress !== 'tied') tail(ctx, b);
    // The skirts of the coat, and the coat over them.
    b.shape(
      ctx,
      path('M34 108 C26 126 20 138 16 146 L52 152 L64 134 L78 152 L106 144 C102 130 96 118 92 106Z'),
      c.coat,
      { shade: 10 },
    );
    b.shape(
      ctx,
      path(
        'M40 20 C26 28 22 56 24 84 C25 100 30 114 36 122 L94 120 C102 100 104 76 101 52 C98 32 90 22 82 18 C68 10 52 12 40 20Z',
      ),
      c.coat,
      { shade: 12 },
    );
    b.line(ctx, path('M84 30 C92 56 90 92 84 118'), 3);
    for (const y of [48, 66, 84, 102]) b.shape(ctx, oval(91, y, 4, 4), '#d9b45a', { line: 2.5, shade: 0 });
    // The rope, tied by men who were paid by the knot.
    b.shape(ctx, path('M26 102 C44 112 80 112 100 100 L100 112 C80 124 44 124 28 114Z'), '#c79a5c', {
      shade: 4,
      line: 4,
    });
    b.line(ctx, path('M36 108 L42 118 M50 112 L56 121 M64 112 L70 121 M78 110 L84 118'), 2.5);
    if (dress === 'post') {
      b.shape(ctx, path('M36 22 L48 14 L98 92 L88 102Z'), c.strap, { shade: 4, line: 4 });
      b.shape(ctx, box(8, 74, 50, 44, 8), c.strap, { shade: 8 });
      b.shape(ctx, path('M8 80 C20 100 46 100 58 80 L58 74 L8 74Z'), '#b9804a', { shade: 5, line: 4 });
    }
    // A collar with two ends.
    b.shape(ctx, path('M44 18 C54 8 76 8 86 18 L92 36 L76 40 L70 28 L60 42 L40 34Z'), c.linen, {
      shade: 5,
      line: 4,
    });
  });
  const head = part(130, 132, [56, 112], (ctx) => {
    // Hair behind, then the face, then the hair over it.
    b.shape(ctx, path('M30 32 C8 48 6 84 14 104 C20 114 34 112 42 104 L52 60Z'), c.hair, { shade: 8 });
    b.shape(
      ctx,
      path(
        'M34 36 C34 14 88 10 92 36 C94 46 93 52 93 56 C102 62 108 70 107 75 C106 79 98 79 94 79 C95 88 94 94 91 100 C82 112 62 112 50 104 C38 94 32 66 34 36Z',
      ),
      c.skin,
      { shade: 8 },
    );
    const { blush } = c;
    ctx.fillStyle = blush;
    ctx.fill(oval(72, 80, 10, 6));
    ctx.fill(oval(103, 74, 5, 4));
    b.shape(ctx, path('M46 66 C38 62 34 70 38 78 C41 84 48 84 50 78Z'), c.skin, { shade: 3, line: 4 });
    b.shape(
      ctx,
      path(
        'M26 40 C22 12 58 0 84 12 C96 18 98 30 94 38 C80 26 66 34 54 36 C50 46 48 56 47 66 C40 60 34 64 34 74 C26 66 26 52 26 40Z',
      ),
      c.hair,
      { shade: 8 },
    );
    b.line(ctx, path('M40 24 C50 16 64 14 76 18 M34 40 C36 32 42 28 50 26 M20 72 C20 84 22 94 26 100'), 3);
    if (dress === 'post') cap(ctx, b, c);
  });
  const eye = (paint: (ctx: Ctx) => void) => part(64, 36, [32, 18], paint);
  const white = (ctx: Ctx, tall: number, x: number) => {
    b.shape(ctx, oval(22, 18, 8, tall), '#fffaf0', { shade: 0, line: 3 });
    b.shape(ctx, oval(46, 18, 7, tall), '#fffaf0', { shade: 0, line: 3 });
    ctx.fillStyle = b.ink;
    ctx.fill(oval(24 + x, 19, 3.6, 4.6));
    ctx.fill(oval(47 + x, 19, 3.4, 4.6));
  };
  const lid = (ctx: Ctx) => {
    ctx.save();
    ctx.clip(path('M8 0 L60 0 L60 17 L8 17Z'));
    ctx.fillStyle = c.skin;
    ctx.fill(oval(22, 18, 10, 11));
    ctx.fill(oval(46, 18, 8, 11));
    ctx.restore();
    b.line(ctx, path('M13 17 L31 17 M38 17 L53 17'), 4);
  };
  const mouth = (paint: (ctx: Ctx) => void) => part(60, 50, [30, 20], paint);
  const parts: Part<Source>[] = [
    { id: 'far-thigh', at: [12, -152], drawings: { plain: thigh } },
    { id: 'far-shin', parent: 'far-thigh', at: [0, 66], front: -1, drawings: { plain: shin } },
    { id: 'far-arm', parent: 'body', at: [20, -92], front: -2, drawings: { plain: upperArm(true) } },
    { id: 'far-hand', parent: 'far-arm', at: [0, 56], front: -3, drawings: { plain: hand(true) } },
    { id: 'near-shin', parent: 'near-thigh', at: [0, 66], front: 1, drawings: { plain: shin } },
    { id: 'near-thigh', at: [-10, -152], front: 2, drawings: { plain: thigh } },
    { id: 'body', at: [0, -140], front: 3, drawings: { plain: body } },
    { id: 'head', parent: 'body', at: [4, -104], front: 4, drawings: { plain: head } },
    {
      id: 'eyes',
      parent: 'head',
      at: [19, -56],
      front: 5,
      drawings: {
        open: eye((ctx) => white(ctx, 9, 0)),
        wide: eye((ctx) => white(ctx, 13, 1)),
        half: eye((ctx) => {
          white(ctx, 9, 0);
          lid(ctx);
        }),
        shut: eye((ctx) => b.line(ctx, path('M13 18 C18 23 26 23 31 18 M38 18 C43 23 50 23 54 18'), 4)),
      },
    },
    {
      id: 'brow',
      parent: 'head',
      at: [17, -73],
      front: 6,
      drawings: {
        plain: part(64, 20, [32, 10], (ctx) =>
          b.line(ctx, path('M12 11 C18 6 26 6 31 10 M38 9 C43 5 50 6 55 11'), 5, c.hair),
        ),
      },
    },
    {
      id: 'mouth',
      parent: 'head',
      at: [21, -20],
      front: 7,
      drawings: {
        plain: mouth((ctx) => b.line(ctx, path('M20 20 C26 23 34 22 40 19'), 4)),
        smile: mouth((ctx) => b.line(ctx, path('M16 16 C22 28 36 28 43 13 M41 11 C44 12 46 14 46 16'), 4)),
        frown: mouth((ctx) => b.line(ctx, path('M18 25 C24 16 34 16 41 23'), 4)),
        clenched: mouth((ctx) => {
          b.shape(ctx, box(16, 13, 28, 13, 6), '#fffaf0', { shade: 0, line: 3.5 });
          b.line(ctx, path('M17 19.500 L43 19.500 M24 14 L24 26 M30 14 L30 26 M36 14 L36 26'), 2);
        }),
        o: mouth((ctx) => b.shape(ctx, oval(31, 21, 7, 9), '#6d1f22', { shade: 0, line: 3.5 })),
        a: mouth((ctx) =>
          b.shape(ctx, path('M17 15 C24 18 34 18 42 14 C42 28 36 33 29 32 C22 31 18 24 17 15Z'), '#6d1f22', {
            shade: 0,
            line: 3.5,
          }),
        ),
        yawn: mouth((ctx) => {
          b.shape(ctx, oval(30, 24, 13, 19), '#6d1f22', { shade: 0, line: 4 });
          ctx.fillStyle = '#c9676a';
          ctx.fill(oval(30, 36, 8, 5));
        }),
        full: mouth((ctx) => {
          b.shape(
            ctx,
            path('M4 14 C2 30 14 36 24 30 C32 36 48 34 50 22 C50 12 44 8 38 10 C28 6 6 4 4 14Z'),
            c.skin,
            { shade: 5, line: 4 },
          );
          b.line(ctx, path('M17 21 C22 18 32 24 40 19'), 4);
        }),
      },
    },
    { id: 'near-arm', parent: 'body', at: [-12, -92], front: 9, drawings: { plain: upperArm(false) } },
    { id: 'near-hand', parent: 'near-arm', at: [0, 56], front: 8, drawings: { plain: hand(false) } },
  ];
  return {
    tall: 350,
    stride: 230,
    parts,
    moves: heroMoves,
    moods: heroMoods,
    talk: { part: 'mouth', shows: ['a', 'plain', 'o', 'a', 'smile'] },
    blink: { eyes: { shows: 'shut' } },
  };
}

/** The rope after the bull has let go. They take it for a tail. */
function tail(ctx: Ctx, b: Brush): void {
  b.line(ctx, path('M30 110 C12 112 4 128 6 146'), 11);
  b.line(ctx, path('M30 110 C12 112 4 128 6 146'), 6, '#c79a5c');
}

function cap(ctx: Ctx, b: Brush, c: HeroColours): void {
  b.shape(ctx, path('M20 34 C18 6 50 -2 78 6 C98 12 102 26 98 34 C74 24 44 26 20 34Z'), c.cap, { shade: 9 });
  b.shape(ctx, path('M66 27 C86 24 112 30 120 40 C104 44 84 42 68 36Z'), c.strap, { shade: 4, line: 4 });
  b.shape(ctx, oval(82, 17, 8, 7), '#e8c65a', { line: 3, shade: 3 });
}
