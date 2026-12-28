import type { Layer } from '../../engine/view/layers';
import type { Picture } from '../../engine/view/picture';
import { type Brush, box, type Ctx, dice, oval, path } from '../brush';

type Paint = (ctx: Ctx) => void;
/** A place: the picture at the back, and what stands in front of it. */
export type Place = (b: Brush) => { back: Paint; layers: Layer[] };

const fill = (ctx: Ctx, b: Brush, shape: Path2D, colour: string | CanvasGradient) => {
  if (b.area) return b.area(ctx, shape, colour);
  ctx.fillStyle = colour;
  ctx.fill(shape);
};
const down = (ctx: Ctx, y0: number, y1: number, ...stops: string[]) => {
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  for (const [i, s] of stops.entries()) g.addColorStop(i / (stops.length - 1), s);
  return g;
};
/** `colour` is three numbers. It has to fade into itself: a see-through black would leave a dark ring. */
const glow = (ctx: Ctx, x: number, y: number, r: number, colour: string, strength: number) => {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgb(${colour} / ${strength}%)`);
  g.addColorStop(1, `rgb(${colour} / 0%)`);
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
};

const FIELDS = ['#9cc06a', '#c9cf74', '#86ad5e', '#dcc979', '#a7bf7a', '#7fa56a'];

/** Inside a world the land goes on upwards at both sides, and meets overhead. */
export function hollow(ctx: Ctx, b: Brush): void {
  fill(ctx, b, box(0, 0, 1920, 1080), down(ctx, 0, 700, '#8fbfd0', '#bfe0de', '#f3ecc8'));
  const [cx, cy] = [960, 290];
  const roll = dice(7);
  // The ring of land round the sun, paler the higher it is.
  ctx.save();
  const ring = new Path2D();
  ring.rect(0, 0, 1920, 1080);
  ring.addPath(oval(cx, cy + 60, 540, 330));
  ctx.clip(ring, 'evenodd');
  fill(ctx, b, box(0, 0, 1920, 760), '#a9c78a');
  for (let i = 0; i < 90; i++) {
    const turn = roll(0, Math.PI * 2);
    const far = 1.9 - (i / 90) * 0.85 + roll(-0.05, 0.05);
    const [x, y] = [cx + Math.cos(turn) * 560 * far, cy + 60 + Math.sin(turn) * 345 * far];
    const size = 46 * far + roll(0, 40);
    const field = oval(x, y, size * 1.5, size * 0.62, (turn * 180) / Math.PI + 90);
    fill(ctx, b, field, FIELDS[i % FIELDS.length] as string);
    ctx.save();
    ctx.clip(field);
    ctx.translate(x, y);
    ctx.rotate(turn + roll(-0.4, 0.4));
    ctx.strokeStyle = 'rgb(60 80 30 / 22%)';
    ctx.lineWidth = 4;
    for (let s = -200; s < 200; s += 18) ctx.stroke(path(`M${s} -200 L${s} 200`));
    ctx.restore();
    b.line(ctx, field, 2.5, 'rgb(70 90 50 / 55%)');
  }
  // Trees and houses that point towards the middle.
  for (let i = 0; i < 74; i++) {
    const turn = roll(0, Math.PI * 2);
    const far = roll(1.06, 1.75);
    const [x, y] = [cx + Math.cos(turn) * 545 * far, cy + 60 + Math.sin(turn) * 335 * far];
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(turn - Math.PI / 2 + Math.PI);
    ctx.scale(0.62 * far, 0.62 * far);
    if (i % 6 === 0) {
      b.shape(ctx, path('M-14 0 L-14 -20 L0 -34 L14 -20 L14 0Z'), '#f2ddc0', { shade: 3, line: 2.5 });
      b.shape(ctx, path('M-18 -18 L0 -38 L18 -18Z'), '#c8674a', { shade: 3, line: 2.5 });
    } else {
      b.shape(ctx, path('M-3 0 L-3 -12 L3 -12 L3 0Z'), '#8a6a48', { shade: 0, line: 2 });
      b.shape(ctx, oval(0, -22, 11, 13), i % 2 ? '#6f9a4a' : '#87ab55', { shade: 3, line: 2.5 });
    }
    ctx.restore();
  }
  ctx.restore();
  // Air between here and there.
  fill(
    ctx,
    b,
    box(0, 0, 1920, 640),
    down(ctx, 0, 640, 'rgb(200 228 230 / 46%)', 'rgb(225 236 214 / 34%)', 'rgb(243 236 200 / 22%)'),
  );
  glow(ctx, 960, 235, 380, '255 246 190', 90);
  for (let i = 0; i < 16; i++) {
    ctx.save();
    ctx.translate(960, 235);
    ctx.rotate((i * Math.PI) / 8);
    fill(ctx, b, path(`M-7 -76 L0 ${i % 2 ? -116 : -140} L7 -76Z`), '#f9d467');
    ctx.restore();
  }
  b.shape(ctx, oval(960, 235, 62, 62), '#fbe08a', { shade: 8, depth: 0.1 });
}

export function town(ctx: Ctx, b: Brush): void {
  for (const [x, h, w, roof] of [
    [1660, 70, 44, '#c8674a'],
    [1706, 104, 40, '#8a5a8e'],
    [1750, 60, 52, '#c8674a'],
    [1800, 130, 40, '#4e7f8e'],
    [1846, 76, 48, '#c8674a'],
    [1890, 96, 44, '#8a5a8e'],
  ] as const) {
    b.shape(ctx, box(x, 556 - h, w, h + 10), '#f1dfc2', { shade: 7, line: 3.5 });
    b.shape(
      ctx,
      path(`M${x - 7} ${558 - h} L${x + w / 2} ${500 - h * 1.15} L${x + w + 7} ${558 - h}Z`),
      roof,
      { shade: 6, line: 3.5 },
    );
    b.shape(ctx, box(x + w / 2 - 5, 576 - h, 10, 16, 5), '#6d5a78', { shade: 0, line: 2.5 });
  }
}

/** The edge of the meadow, and everything below it. */
export const TURF =
  'M-20 640 C200 560 420 600 700 584 C1000 566 1300 600 1560 566 C1700 548 1840 560 1940 566 L1940 1100 L-20 1100Z';

function turf(ctx: Ctx, b: Brush): void {
  b.shape(ctx, path(TURF), '#93bd5a', { shade: 0, line: 5 });
  fill(
    ctx,
    b,
    path('M-20 760 C300 700 700 730 1100 716 C1400 706 1700 730 1940 712 L1940 1100 L-20 1100Z'),
    '#83b04e',
  );
  fill(
    ctx,
    b,
    path('M-20 930 C400 890 900 930 1300 910 C1600 896 1800 920 1940 906 L1940 1100 L-20 1100Z'),
    '#74a144',
  );
}

/** The road, which goes out to the right, and what grows beside it. */
export function meadowRoad(ctx: Ctx, b: Brush): void {
  b.shape(
    ctx,
    path(
      'M1960 1010 C1700 960 1560 860 1640 760 C1690 690 1760 640 1780 562 L1836 562 C1826 650 1790 710 1780 776 C1770 850 1840 900 1960 920Z',
    ),
    '#e6d3a2',
    { shade: 10, line: 4 },
  );
  const roll = dice(19);
  for (let i = 0; i < 90; i++) {
    const [x, y] = [roll(0, 1640), roll(680, 1070)];
    const s = 0.5 + ((y - 640) / 440) * 0.9;
    b.line(
      ctx,
      path(
        `M${x} ${y} l${-7 * s} ${-16 * s} M${x} ${y} l${1 * s} ${-20 * s} M${x} ${y} l${9 * s} ${-15 * s}`,
      ),
      3 * s,
      '#4f7c34',
    );
  }
  for (let i = 0; i < 44; i++) {
    const [x, y] = [roll(20, 1600), roll(690, 1060)];
    const s = 0.5 + ((y - 640) / 440) * 0.8;
    b.shape(ctx, oval(x, y, 6 * s, 5 * s), ['#fff3c2', '#f0a4a0', '#ffffff', '#f4cf5a'][i % 4] as string, {
      shade: 0,
      line: 2 * s,
    });
  }
}

export const tuft = (b: Brush, id: string, x: number, foot: number, size: number, seed: number): Layer => ({
  id,
  key: id,
  foot,
  box: { x: x - 170 * size, y: foot - 100 * size, w: 340 * size, h: 120 * size },
  paint: [
    (ctx) => {
      const roll = dice(seed);
      for (let i = 0; i < 26; i++) {
        const at = x + roll(-130, 130) * size;
        const tall = roll(40, 90) * size;
        const lean = roll(-26, 26) * size;
        b.shape(
          ctx,
          path(
            `M${at - 7 * size} ${foot + 8} Q${at + lean * 0.3} ${foot - tall * 0.6} ${at + lean} ${foot - tall} Q${at + lean * 0.6 + 6 * size} ${foot - tall * 0.5} ${at + 8 * size} ${foot + 8}Z`,
          ),
          i % 3 ? '#6b9a3e' : '#8bb552',
          { shade: 3 * size, line: 2 * size },
        );
      }
    },
  ],
});

export const meadow: Place = (b) => ({
  back: (ctx) => {
    hollow(ctx, b);
    town(ctx, b);
    turf(ctx, b);
    meadowRoad(ctx, b);
  },
  layers: [tuft(b, 'tuft-left', 120, 1078, 1.5, 3), tuft(b, 'tuft-right', 1500, 1086, 1.6, 5)],
});

/** The land beside the road out of town. */
export const VERGE = 'M-20 700 C300 610 600 660 960 640 C1300 620 1600 650 1940 610 L1940 1100 L-20 1100Z';

export function roadAndSigns(ctx: Ctx, b: Brush): void {
  b.shape(ctx, path('M-20 800 C500 770 1300 790 1940 760 L1940 960 C1300 990 500 970 -20 1000Z'), '#e6d3a2', {
    shade: 12,
    line: 4,
  });
  fill(ctx, b, path('M-20 1000 C500 970 1300 990 1940 960 L1940 1100 L-20 1100Z'), '#74a144');
  // Three ways to go, and one of them is up.
  b.shape(ctx, box(1452, 350, 22, 400, 5), '#8a6038', { shade: 6 });
  for (const [y, turn, colour] of [
    [380, 4, '#f0dfb8'],
    [460, -6, '#e8d2a0'],
    [540, 3, '#f0dfb8'],
  ] as const) {
    ctx.save();
    ctx.translate(1462, y + 30);
    ctx.rotate((turn * Math.PI) / 180);
    const right = y !== 460;
    b.shape(
      ctx,
      path(right ? 'M-60 -28 L90 -28 L122 0 L90 28 L-60 28Z' : 'M60 -28 L-90 -28 L-122 0 L-90 28 L60 28Z'),
      colour,
      { shade: 6 },
    );
    b.line(ctx, path('M-36 -8 L60 -8 M-36 8 L34 8'), 5);
    ctx.restore();
  }
}

export const end: Place = (b) => ({
  back: (ctx) => {
    hollow(ctx, b);
    b.shape(ctx, path(VERGE), '#93bd5a', { shade: 0 });
    roadAndSigns(ctx, b);
  },
  layers: [tuft(b, 'tuft-a', 260, 1080, 1.6, 8), tuft(b, 'tuft-b', 1650, 1084, 1.7, 9)],
});

const planks = (ctx: Ctx, b: Brush, y: number, colour: string, dark: string) => {
  fill(ctx, b, box(0, y, 1920, 1080 - y), colour);
  for (let i = -9; i <= 9; i++) b.line(ctx, path(`M${960 + i * 118} ${y} L${960 + i * 250} 1080`), 3, dark);
  for (const [i, at] of [0.16, 0.38, 0.68].entries()) {
    const h = y + (1080 - y) * at;
    b.line(ctx, path(`M0 ${h} L1920 ${h}`), 2 + i, dark);
  }
};

function notice(
  ctx: Ctx,
  b: Brush,
  x: number,
  y: number,
  w: number,
  h: number,
  turn: number,
  lines: number,
): void {
  ctx.save();
  ctx.translate(x + w / 2, y + h / 2);
  ctx.rotate((turn * Math.PI) / 180);
  b.shape(ctx, box(-w / 2, -h / 2, w, h, 3), '#f6ecd0', { shade: 6, line: 4 });
  b.line(ctx, path(`M${-w * 0.26} ${-h * 0.32} L${w * 0.26} ${-h * 0.32}`), 8);
  for (let i = 0; i < lines; i++) {
    const at = -h * 0.14 + i * 19;
    b.line(ctx, path(`M${-w * 0.36} ${at} L${w * (i === lines - 1 ? 0.05 : 0.36)} ${at}`), 3.5, '#7a6652');
  }
  b.shape(ctx, oval(0, -h / 2 + 8, 5, 5), '#c0463a', { shade: 0, line: 2.5 });
  ctx.restore();
}

export const waiting: Place = (b) => ({
  back: (ctx) => {
    fill(ctx, b, box(0, 0, 1920, 780), down(ctx, 0, 780, '#b9b68c', '#d6cf9f'));
    // Paper on the wall with one leaf again and again. It has been counted.
    for (let x = 60; x < 1920; x += 110)
      for (let y = 40; y < 520; y += 100) {
        const at = x + ((y / 100) % 2 >= 1 ? 55 : 0);
        b.line(
          ctx,
          path(
            `M${at} ${y + 24} C${at + 14} ${y + 8} ${at + 10} ${y - 8} ${at} ${y - 18} C${at - 10} ${y - 8} ${at - 14} ${y + 8} ${at} ${y + 24} M${at} ${y + 30} L${at} ${y - 6}`,
          ),
          3,
          '#a9a576',
        );
      }
    b.shape(ctx, box(-10, 540, 1940, 220), '#7d5f45', { shade: 0 });
    for (let x = 20; x < 1920; x += 136)
      b.shape(ctx, box(x, 566, 108, 166, 4), '#8d6d50', { shade: 8, line: 4 });
    b.shape(ctx, box(-10, 526, 1940, 20), '#5f4634', { shade: 5, line: 4 });
    planks(ctx, b, 760, '#b58a5e', '#7d5a3a');
    // The way out, with the day in it.
    b.shape(ctx, path('M60 770 L60 300 C60 170 350 170 350 300 L350 770Z'), '#5f4634', { shade: 0, line: 6 });
    b.shape(ctx, path('M84 770 L84 308 C84 200 326 200 326 308 L326 770Z'), '#bfe0de', { shade: 0, line: 5 });
    ctx.save();
    ctx.clip(path('M84 770 L84 308 C84 200 326 200 326 308 L326 770Z'));
    fill(ctx, b, box(84, 200, 250, 400), down(ctx, 200, 580, '#9fcbd4', '#f3ecc8'));
    fill(ctx, b, path('M84 560 C160 520 260 540 330 520 L330 780 L84 780Z'), '#93bd5a');
    fill(ctx, b, path('M170 780 C190 660 220 600 230 530 L250 530 C260 620 270 700 300 780Z'), '#e6d3a2');
    glow(ctx, 200, 250, 150, '255 246 190', 90);
    ctx.restore();
    notice(ctx, b, 440, 190, 150, 190, -2, 6);
    notice(ctx, b, 610, 190, 150, 190, 1.5, 5);
    notice(ctx, b, 800, 210, 112, 140, -3, 3);
    // A clock that has stopped out of consideration.
    b.shape(ctx, path('M1012 380 L1012 220 C1012 130 1160 130 1160 220 L1160 380Z'), '#6d4a34', {
      shade: 10,
    });
    b.shape(ctx, oval(1086, 226, 54, 54), '#f6ecd0', { shade: 6 });
    for (let i = 0; i < 12; i++) {
      const [s, c] = [Math.sin((i * Math.PI) / 6), Math.cos((i * Math.PI) / 6)];
      b.line(ctx, path(`M${1086 + s * 42} ${226 - c * 42} L${1086 + s * 48} ${226 - c * 48}`), 4);
    }
    b.line(ctx, path('M1086 226 L1062 262'), 7);
    b.shape(ctx, box(1052, 296, 68, 72, 6), '#4c3324', { shade: 5, line: 4 });
    b.line(ctx, path('M1086 296 L1086 336'), 4, '#d9ac4c');
    b.shape(ctx, oval(1086, 344, 13, 13), '#d9ac4c', { shade: 4, line: 3.5 });
    // The door to the court.
    b.shape(ctx, box(1716, 280, 192, 500, 8), '#4c3324', { shade: 0, line: 6 });
    b.shape(ctx, box(1734, 300, 156, 478, 4), '#8e2f36', { shade: 12 });
    for (const y of [324, 480, 636])
      b.shape(ctx, box(1754, y, 116, 120, 4), '#a23c42', { shade: 8, line: 4 });
    b.shape(ctx, oval(1756, 560, 9, 9), '#e6bb4e', { shade: 3, line: 3.5 });
    // The bench. It is taken.
    b.shape(ctx, box(600, 560, 330, 26, 6), '#6d4a34', { shade: 5 });
    b.shape(ctx, box(600, 640, 330, 34, 6), '#8a6038', { shade: 8 });
    for (const x of [616, 892]) b.shape(ctx, box(x, 560, 22, 216, 4), '#6d4a34', { shade: 5 });
    // An archive.
    b.shape(
      ctx,
      path(
        'M1010 846 C1016 806 1090 800 1140 806 C1210 800 1284 820 1274 852 C1266 892 1180 896 1130 888 C1070 898 1004 886 1010 846Z',
      ),
      '#8fbccb',
      { shade: 7, line: 4 },
    );
    b.line(
      ctx,
      path('M1060 836 C1090 826 1120 826 1140 832 M1160 866 C1190 860 1214 860 1232 852'),
      4,
      '#d8eef2',
    );
  },
  layers: [
    {
      id: 'table',
      key: 'table',
      foot: 812,
      box: { x: 1440, y: 700, w: 300, h: 130 },
      paint: [
        (ctx) => {
          b.shape(ctx, box(1470, 740, 24, 78, 4), '#6d4a34', { shade: 5 });
          b.shape(ctx, box(1680, 740, 24, 78, 4), '#6d4a34', { shade: 5 });
          b.shape(ctx, path('M1452 716 L1722 716 L1730 752 L1444 752Z'), '#3f6b4a', { shade: 8 });
          b.shape(ctx, path('M1500 728 l44 0 l0 40 l-44 0Z M1610 728 l44 0 l0 40 l-44 0Z'), '#f6ecd0', {
            shade: 4,
            line: 3.5,
          });
        },
      ],
    },
  ],
});

export const court: Place = (b) => ({
  back: (ctx) => {
    fill(ctx, b, box(0, 0, 1920, 760), down(ctx, 0, 760, '#5f3a34', '#96604a'));
    // Tall windows with the hollow world outside.
    for (const x of [300, 520, 1210, 1430]) {
      const pane = path(`M${x} 330 L${x} 110 C${x} 20 ${x + 150} 20 ${x + 150} 110 L${x + 150} 330Z`);
      b.shape(ctx, pane, '#cfe6da', { shade: 0, line: 8 });
      ctx.save();
      ctx.clip(pane);
      fill(ctx, b, box(x, 20, 150, 320), down(ctx, 20, 330, '#a9d0d4', '#f6edc6'));
      fill(
        ctx,
        b,
        path(`M${x} 250 C${x + 50} 220 ${x + 100} 240 ${x + 150} 214 L${x + 150} 340 L${x} 340Z`),
        '#a9c78a',
      );
      ctx.restore();
      b.line(
        ctx,
        path(`M${x + 75} 44 L${x + 75} 330 M${x} 140 L${x + 150} 140 M${x} 235 L${x + 150} 235`),
        6,
      );
    }
    for (const x of [262, 484, 706, 1172, 1392, 1612]) {
      b.shape(ctx, box(x, 0, 26, 560), '#7a4a3a', { shade: 7, line: 4 });
      b.shape(ctx, box(x - 8, 0, 42, 26, 4), '#c08a4e', { shade: 5, line: 4 });
    }
    // Steps and a floor in squares.
    b.shape(ctx, box(-10, 560, 1940, 40), '#6b4034', { shade: 6 });
    // The door he came in by.
    b.shape(ctx, path('M28 604 L28 260 C28 210 212 210 212 260 L212 604Z'), '#4c2a24', { shade: 0, line: 6 });
    b.shape(ctx, path('M46 604 L46 268 C46 230 194 230 194 268 L194 604Z'), '#8a5a3a', { shade: 10 });
    b.line(ctx, path('M120 242 L120 604'), 4);
    b.shape(ctx, oval(106, 430, 7, 7), '#e6bb4e', { shade: 0, line: 3 });
    b.shape(ctx, oval(134, 430, 7, 7), '#e6bb4e', { shade: 0, line: 3 });
    fill(ctx, b, box(0, 600, 1920, 480), '#c9a67c');
    const roll = dice(2);
    for (let row = 0; row < 8; row++) {
      const [y0, y1] = [600 + row ** 1.55 * 24, 600 + (row + 1) ** 1.55 * 24];
      const [s0, s1] = [1 + (y0 - 600) / 420, 1 + (y1 - 600) / 420];
      for (let i = -12; i < 12; i++) {
        if ((row + i) % 2) continue;
        const shape = path(
          `M${960 + i * 110 * s0} ${y0} L${960 + (i + 1) * 110 * s0} ${y0} L${960 + (i + 1) * 110 * s1} ${y1} L${960 + i * 110 * s1} ${y1}Z`,
        );
        fill(ctx, b, shape, roll() > 0.5 ? '#a9774f' : '#b07d54');
      }
    }
    glow(ctx, 960, 760, 760, '255 226 160', 26);
    // Behind the judge: a canopy.
    b.shape(ctx, path('M770 60 C820 -20 1100 -20 1150 60 L1150 380 L770 380Z'), '#7e2a34', {
      shade: 16,
      line: 6,
    });
    b.line(
      ctx,
      path('M830 30 L820 380 M900 10 L896 380 M1020 10 L1024 380 M1090 30 L1100 380'),
      4,
      '#5c1d28',
    );
    b.shape(
      ctx,
      path(
        'M756 58 C830 96 870 58 910 78 C950 100 990 98 1020 78 C1060 58 1100 96 1164 58 L1150 28 C1080 -20 840 -20 770 28Z',
      ),
      '#c08a4e',
      { shade: 9 },
    );
  },
  layers: [
    {
      id: 'judge-bench',
      key: 'judge-bench',
      foot: 420,
      box: { x: 740, y: 320, w: 440, h: 290 },
      paint: [
        (ctx) => {
          b.shape(ctx, path('M776 356 L1144 356 L1164 604 L756 604Z'), '#7a4a30', { shade: 14, line: 6 });
          b.shape(ctx, box(754, 330, 412, 34, 6), '#9a6238', { shade: 7 });
          for (const x of [790, 916, 1042])
            b.shape(ctx, box(x, 390, 94, 180, 6), '#8a5636', { shade: 9, line: 4 });
          b.shape(ctx, path('M963 420 C990 440 990 480 963 506 C936 480 936 440 963 420Z'), '#6f9a4a', {
            shade: 7,
            line: 4,
          });
          b.line(ctx, path('M963 434 L963 524'), 4);
        },
      ],
    },
    {
      id: 'assessors-rail',
      key: 'assessors-rail',
      foot: 470,
      box: { x: 270, y: 400, w: 470, h: 200 },
      paint: [
        (ctx) => {
          b.shape(ctx, box(290, 430, 432, 160, 4), '#7a4a30', { shade: 12 });
          b.shape(ctx, box(278, 414, 456, 28, 6), '#9a6238', { shade: 6 });
          for (let x = 306; x < 700; x += 68)
            b.shape(ctx, box(x, 460, 50, 104, 6), '#8a5636', { shade: 7, line: 4 });
        },
      ],
    },
    {
      id: 'gallery',
      key: 'gallery',
      foot: 480,
      box: { x: 1520, y: 330, w: 260, h: 280 },
      paint: [
        (ctx) => {
          b.shape(ctx, path('M1548 372 L1752 372 L1736 602 L1564 602Z'), '#7a4a30', { shade: 12, line: 5 });
          b.shape(ctx, box(1534, 346, 232, 30, 6), '#9a6238', { shade: 6 });
        },
      ],
    },
    {
      id: 'clerk-table',
      key: 'clerk-table',
      foot: 610,
      box: { x: 1110, y: 520, w: 400, h: 160 },
      paint: [
        (ctx) => {
          b.shape(ctx, box(1140, 560, 26, 110, 4), '#6d4a34', { shade: 5 });
          b.shape(ctx, box(1452, 560, 26, 110, 4), '#6d4a34', { shade: 5 });
          b.shape(ctx, path('M1128 536 L1488 536 L1500 576 L1116 576Z'), '#8a5636', { shade: 9 });
          for (let i = 0; i < 5; i++)
            b.shape(
              ctx,
              path(`M${1136 + i * 6} ${532 - i * 7} l74 -4 l4 8 l-76 4Z`),
              i % 2 ? '#f6ecd0' : '#e9dcb8',
              { shade: 0, line: 2.5 },
            );
        },
      ],
    },
    {
      id: 'dock',
      key: 'dock',
      foot: 900,
      box: { x: 290, y: 760, w: 300, h: 170 },
      paint: [
        (ctx) => {
          b.shape(ctx, box(306, 786, 268, 24, 6), '#9a6238', { shade: 5 });
          for (const x of [316, 376, 436, 496, 548])
            b.shape(
              ctx,
              path(
                `M${x} 810 C${x - 8} 840 ${x - 6} 870 ${x + 2} 900 L${x + 12} 900 C${x + 20} 870 ${x + 22} 840 ${x + 14} 810Z`,
              ),
              '#8a5636',
              { shade: 4, line: 4 },
            );
          b.shape(ctx, box(306, 898, 268, 20, 4), '#7a4a30', { shade: 4 });
        },
      ],
    },
  ],
});

/** Puts a place together for the engine. */
export function picture(name: string, place: ReturnType<Place>): Picture {
  return { key: name, passes: { picture: [place.back] }, layers: place.layers };
}
