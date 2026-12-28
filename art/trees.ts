import { type Body, eachBone } from '../src/engine/core/body';
import { type Act, type ActMove, type Feeling, type PersonShape, person } from '../src/engine/core/person';
import { type DrawBone, dressed, plain } from '../src/engine/view/plain';

/**
 * The people of the country as models for the painter. A trunk is the gown, the face is in the bark, the crown is the hair.
 * So they walk, bow, nod and point like anybody else. Whatever has to be the same in every picture is drawn here.
 */
const INK = '#26202a';
type P = [x: number, y: number];
type Kind = 'round' | 'broad' | 'palm' | 'cone' | 'thorny' | 'weeping' | 'feathery' | 'thin';
interface Tree {
  shape?: PersonShape;
  feels: Record<string, Feeling>;
  bark: string;
  dark: string;
  leaf: string;
  light: string;
  crown: Kind;
  /** What only this one wears. It is drawn on the trunk or on the head, after everything else. */
  wears?: (pen: Pen, part: 'body' | 'skirt' | 'head', view: 'side' | 'front' | 'back') => void;
  /** What it wears reaches down to the roots. */
  long?: boolean;
  /** Marks in the bark. */
  marks?: 'rings' | 'birch' | 'smooth';
}

/** Draws in parts of the box, so that a point is where it is on everybody. */
function pen(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const trace = (points: P[], round: boolean) => {
    const at = points.map(([x, y]): P => [x * w, y * h]);
    ctx.beginPath();
    if (!round) {
      at.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
      return;
    }
    const middle = (a: P, b: P): P => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    ctx.moveTo(...middle(at.at(-1) as P, at[0] as P));
    at.forEach((one, i) => ctx.quadraticCurveTo(...one, ...middle(one, at[(i + 1) % at.length] as P)));
  };
  const ink = (thick: number) => {
    if (!thick) return;
    ctx.strokeStyle = INK;
    ctx.lineWidth = thick;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.stroke();
  };
  return {
    w,
    h,
    patch(colour: string, points: P[], thick = 1.6, round = false) {
      ctx.fillStyle = colour;
      trace(points, round);
      ctx.closePath();
      ctx.fill();
      ink(thick);
    },
    /** A part that goes on in the next one: only these lines round it are inked, and `inside` can not get out of it. */
    form(colour: string, points: P[], lines: P[][], inside?: () => void) {
      ctx.fillStyle = colour;
      trace(points, false);
      ctx.closePath();
      ctx.fill();
      ctx.save();
      ctx.clip();
      inside?.();
      ctx.restore();
      for (const one of lines) {
        trace(one, false);
        ink(2.2);
      }
    },
    line(thick: number, ...points: P[]) {
      trace(points, false);
      ink(thick);
    },
    oval(colour: string, x: number, y: number, rx: number, ry: number, thick = 1.6, turn = 0) {
      ctx.fillStyle = colour;
      ctx.beginPath();
      ctx.ellipse(x * w, y * h, rx * h, ry * h, turn, 0, 7);
      ctx.fill();
      ink(thick);
    },
  };
}
type Pen = ReturnType<typeof pen>;

/** Half a circle, so that two parts stay one when somebody bends between them. `up` is 1 for the upper half. */
const half = (p: Pen, x: number, y: number, r: number, up: 1 | -1): P[] =>
  Array.from({ length: 13 }, (_, i) => {
    const turn = (Math.PI * i) / 12;
    return [x - up * Math.cos(turn) * r, y - (up * Math.sin(turn) * r * p.w) / p.h];
  });

/** Always the same numbers, so that a crown is the same in every position. */
function numbers(seed: number): () => number {
  let n = seed;
  return () => {
    n = (n * 16807) % 2147483647;
    return n / 2147483647;
  };
}

/** Leaves in clumps round a middle: the dark ones first, the light ones last and to the left, where the light is. */
function clumps(p: Pen, tree: Tree, spots: [x: number, y: number, r: number][], thick = 1.8): void {
  for (const [x, y, r] of spots) p.oval(tree.leaf, x, y, r, r * 0.86, thick);
  for (const [x, y, r] of spots) p.oval(tree.leaf, x, y, r * 0.93, r * 0.78, 0);
  for (const [x, y, r] of spots) p.oval(tree.light, x - r * 0.3, y - r * 0.32, r * 0.42, r * 0.3, 0);
}

function crown(p: Pen, tree: Tree, view: 'side' | 'front' | 'back', behind: boolean): void {
  // From the side the hair is further back, so that the face is free.
  const x = view === 'side' ? 0.4 : 0.5;
  const low = view === 'back' ? 0.24 : 0.1;
  switch (tree.crown) {
    case 'round':
      if (behind) return;
      return clumps(p, tree, [
        [x - 0.5, -0.1, 0.36], [x + 0.5, -0.12, 0.34], [x - 0.56, -0.46, 0.4], [x + 0.56, -0.46, 0.4],
        [x - 0.24, -0.86, 0.42], [x + 0.28, -0.84, 0.4], [x - 0.26, -0.3, 0.4], [x + 0.26, -0.3, 0.4], [x, -0.4, 0.5], [x, low - 0.16, 0.26], [x - 0.2, low - 0.1, 0.24], [x + 0.18, low - 0.12, 0.24],
      ]);
    case 'broad':
      if (behind) return;
      return clumps(p, tree, [
        [x - 0.86, -0.04, 0.36], [x + 0.86, -0.06, 0.36], [x - 0.98, -0.4, 0.38], [x + 0.98, -0.4, 0.38],
        [x - 0.6, -0.68, 0.42], [x + 0.6, -0.68, 0.42], [x, -0.82, 0.44], [x - 0.42, -0.34, 0.44], [x + 0.42, -0.34, 0.44], [x, -0.36, 0.52], [x - 0.36, low - 0.16, 0.28], [x + 0.36, low - 0.16, 0.28],
      ]);
    case 'thin':
      if (behind) return;
      return clumps(p, tree, [
        [x - 0.46, -0.02, 0.24], [x + 0.46, -0.04, 0.22], [x - 0.36, -0.36, 0.28], [x + 0.38, -0.36, 0.26], [x, -0.52, 0.3], [x, low - 0.2, 0.26],
      ]);
    case 'feathery': {
      if (behind) return;
      const spots: [number, number, number][] = [];
      for (let i = 0; i < 13; i++) {
        const turn = Math.PI * (1.04 + (0.92 * i) / 12);
        spots.push([x + Math.cos(turn) * 0.62, -0.14 + Math.sin(turn) * 0.7, 0.2]);
      }
      clumps(p, tree, [...spots, [x - 0.28, -0.3, 0.32], [x + 0.28, -0.3, 0.32], [x, -0.44, 0.36], [x, low - 0.16, 0.28]]);
      for (const [bx, by] of [[-0.5, -0.1], [0.5, -0.12], [-0.3, -0.56], [0.36, -0.5]] as P[])
        for (const [dx, dy] of [[0, 0], [0.09, 0.02], [0.045, 0.07], [-0.05, 0.06]] as P[]) p.oval('#d4382c', x + bx + dx, by + dy, 0.045, 0.045, 1);
      return;
    }
    case 'cone': {
      if (behind) return;
      for (let i = 0; i < 5; i++) {
        const [y, half] = [0.14 - i * 0.3, 0.74 - i * 0.13];
        const teeth: P[] = [];
        for (let n = 0; n <= 10; n++) teeth.push([x - half + (2 * half * n) / 10, y + (n % 2 ? -0.09 : 0.03)]);
        p.patch(i % 2 ? tree.light : tree.leaf, [[x, y - 0.5], ...teeth.reverse()], 1.6);
      }
      return;
    }
    case 'thorny': {
      if (behind) return;
      const next = numbers(77);
      const star: P[] = [];
      for (let i = 0; i < 36; i++) {
        const turn = Math.PI * (0.94 + (1.12 * i) / 35);
        const far = i % 2 ? 0.62 : 0.86 + next() * 0.3;
        star.push([x + Math.cos(turn) * far * 0.78, -0.1 + Math.sin(turn) * far]);
      }
      p.patch(tree.leaf, [...star, [x + 0.3, low], [x, low - 0.12], [x - 0.3, low]], 1.8);
      for (let i = 0; i < 12; i++) {
        const [sx, sy] = [x - 0.42 + next() * 0.84, -0.68 + next() * 0.6];
        p.patch(tree.light, [[sx, sy], [sx + 0.13, sy - 0.05], [sx + 0.05, sy + 0.08]], 0);
      }
      return;
    }
    case 'weeping': {
      const strands = behind ? [-0.62, -0.44, 0.44, 0.62] : view === 'back' ? [-0.4, -0.2, 0, 0.2, 0.4] : view === 'side' ? [-0.4, -0.22] : [-0.5, 0.5];
      for (const [i, at] of strands.entries()) {
        const long = behind ? 1.5 : view === 'back' ? 1.16 + 0.12 * (i % 2) : 0.98;
        p.patch(i % 2 ? tree.light : tree.leaf, [[x + at - 0.12, -0.44], [x + at + 0.12, -0.44], [x + at * 1.12 + 0.13, 0.4], [x + at * 1.16 + 0.03, long], [x + at * 1.16 - 0.05, long], [x + at * 1.12 - 0.13, 0.4]], 1.5, true);
      }
      if (!behind) clumps(p, tree, [[x - 0.42, -0.34, 0.32], [x + 0.42, -0.34, 0.3], [x, -0.56, 0.42], [x, low - 0.2, 0.28]]);
      return;
    }
    case 'palm': {
      // Every leaf goes up, bends over and hangs down, and has a comb of long points below its rib.
      const fronds: [number, number, number][] = behind
        ? [[-1.3, -0.1, 0.5], [1.3, -0.12, 0.5], [-0.5, -1.02, 0.4], [0.56, -1, 0.4]]
        : [[-1.12, -0.52, 0.44], [1.14, -0.5, 0.44], [-0.84, 0.0, 0.34], [view === 'side' ? 0.86 : 0.84, -0.02, 0.34], [0.08, -1.12, 0.44]];
      for (const [i, [dx, dy, drop]] of fronds.entries()) {
        const at = (t: number): P => [
          2 * t * (1 - t) * dx * 0.62 + t * t * dx + x,
          (1 - t) ** 2 * 0.02 + 2 * t * (1 - t) * (dy - 0.4) + t * t * (dy + drop * 0.4),
        ];
        const rib = Array.from({ length: 11 }, (_, n) => at(n / 10));
        const comb: P[] = [];
        for (let n = 10; n > 0; n--) {
          const [ax, ay] = at((n - 0.2) / 10);
          const [bx, by] = at((n - 0.75) / 10);
          const long = drop * Math.sin(Math.PI * Math.min(1, n / 10 + 0.14)) + 0.08;
          comb.push([ax + Math.sign(dx) * 0.05, ay + long], [bx, by + long * 0.34]);
        }
        p.patch(i % 2 ? tree.light : tree.leaf, [...rib, ...comb], 1.5);
        p.line(2, ...rib);
      }
      if (!behind) p.oval(tree.bark, x, 0.02, 0.3, 0.14, 1.8);
      return;
    }
  }
}

const drawIn =
  (tree: Tree): DrawBone =>
  (ctx, bone, shows, view) => {
    const p = pen(ctx, bone.box.w, bone.box.h);
    const { bark, dark, leaf, light } = tree;
    const [side] = bone.id.split('-');
    const far = side === 'far' && view === 'side';
    const cracks = (...lines: P[][]) => {
      if (tree.marks === 'rings') for (let i = 1; i < 7; i++) p.line(1.3, [0.12, i / 7], [0.5, i / 7 + 0.03], [0.88, i / 7]);
      else if (tree.marks === 'birch') for (const [[x, y]] of lines as [P][]) p.patch('#3b3530', [[x, y], [x + 0.2, y + 0.015], [x + 0.18, y + 0.05], [x + 0.02, y + 0.035]], 0);
      else if (tree.marks !== 'smooth') for (const one of lines) p.line(1.3, ...one);
    };
    // The trunk is as wide in the head as in the body, or the head would be a box on a post.
    const { wide = 0.3, heads = 3.2 } = tree.shape ?? {};
    const across = (wide * 1.1 * heads) / 1.15 / 2;
    if (bone.id === 'skirt') {
      // The foot of the trunk goes out into roots.
      const top = view === 'side' ? 0.31 : 0.35;
      const right: P[] = [[0.5 + top, 0.1], [0.5 + top + 0.02, 0.45], [0.92, 0.8], [1.05, 0.97], [0.82, 0.94], [0.7, 1], [0.58, 0.93], [0.44, 1], [0.34, 0.93], [0.18, 1], [0.12, 0.93], [-0.05, 0.98], [0.08, 0.8], [0.5 - top - 0.02, 0.45], [0.5 - top, 0.1]];
      const dome = half(p, 0.5, 0.16, top, 1);
      p.form(bark, [...right, ...dome], [[...right, ...dome, right[0] as P]], () => cracks([[0.36, 0.1], [0.33, 0.5], [0.24, 0.82]], [[0.55, 0.3], [0.56, 0.62], [0.62, 0.86]], [[0.68, 0.1], [0.71, 0.5]]));
      if (tree.long) tree.wears?.(p, 'skirt', view);
      return;
    }
    if (/foot$/.test(bone.id)) {
      if (view !== 'side') return p.patch(dark, [[0.1, 0.3], [0.9, 0.3], [1, 0.95], [0.5, 1], [0, 0.95]], 1.8);
      return p.patch(far ? dark : bark, [[0.05, 0.3], [0.5, 0.24], [0.8, 0.5], [1.08, 0.94], [0.7, 0.92], [0.52, 1], [0.3, 0.9], [0.06, 0.98]], 1.8);
    }
    if (bone.id === 'body') {
      const e = view === 'side' ? 0.05 : -0.02;
      const [one, other]: [P[], P[]] = [[[1 + e, -0.03], [1 + e + 0.03, 0.34], [1 + e, 0.66], [1 + e, 1.02]], [[-e, 1.02], [-e, 0.66], [-e - 0.03, 0.34], [-e, -0.03]]];
      p.form(bark, [...one, ...half(p, 0.5, 0.88, 0.5 + e, -1), ...other], [one.slice(0, 3), other.slice(1)], () => cracks([[0.2, 0.22], [0.17, 0.6], [0.21, 0.96]], [[0.5, 0.42], [0.53, 0.8]], [[0.8, 0.18], [0.78, 0.5]], [[0.66, 0.7], [0.7, 1]]));
      tree.wears?.(p, 'body', view);
      return;
    }
    if (/-(fore)?arm$/.test(bone.id)) {
      const upper = !bone.id.includes('fore');
      p.patch(far ? dark : bark, upper ? [[0.16, 0], [0.84, 0], [0.76, 0.5], [0.8, 1], [0.24, 1], [0.26, 0.5]] : [[0.14, 0], [0.86, 0], [0.7, 0.5], [0.74, 1], [0.28, 1], [0.3, 0.5]], 1.8);
      if (!upper) {
        // One small twig with two leaves on every lower arm.
        p.line(2.4, [0.3, 0.42], [-0.3, 0.26]);
        p.oval(leaf, -0.5, 0.2, 0.17, 0.09, 1.4, 0.5);
        p.oval(light, -0.3, 0.38, 0.14, 0.08, 1.4, -0.4);
      }
      return;
    }
    if (/hand$/.test(bone.id)) {
      const colour = far ? dark : bark;
      const fingers: P[] = shows === 'fist' ? [[0.3, 0.62], [0.5, 0.68], [0.7, 0.6]] : shows === 'point' ? [[0.34, 0.6], [0.5, 1.2], [0.7, 0.56]] : [[0.12, 0.86], [0.38, 1.06], [0.62, 1.04], [0.88, 0.82]];
      p.oval(colour, 0.5, 0.34, 0.24, 0.27, 1.8);
      for (const [x, y] of fingers) {
        p.patch(colour, [[0.5 + (x - 0.5) * 0.5 - 0.09, 0.4], [0.5 + (x - 0.5) * 0.5 + 0.09, 0.4], [x + 0.05, y], [x - 0.05, y]], 1.5);
        if (shows !== 'fist') p.oval(light, x, y + 0.08, 0.07, 0.12, 1.2);
      }
      return;
    }
    if (bone.id !== 'head') return plainly(ctx, bone, shows, view);

    crown(p, tree, view, true);
    // The top of the trunk is the head, as wide as the rest of it, and from the side the brow and the chin stand out.
    const [l, r] = [0.5 - across - (view === 'side' ? 0.03 : 0), 0.5 + across - (view === 'side' ? 0.03 : 0)];
    const face: P[] = view === 'side'
      ? [[l, 1.08], [l - 0.01, 0.5], [l + 0.04, 0], [r - 0.07, 0], [r + 0.04, 0.32], [r - 0.02, 0.46], [r + 0.02, 0.64], [r - 0.03, 0.76], [r + 0.08, 0.88], [r + 0.03, 1], [r, 1.08]]
      : [[l, 1.08], [l - 0.01, 0.5], [l + 0.04, 0], [r - 0.04, 0], [r + 0.01, 0.5], [r, 1.08]];
    p.form(bark, face, [face], () => {
      if (tree.marks === 'rings') for (const y of [0.18, 0.92]) p.line(1.3, [l, y], [0.5, y + 0.03], [r, y]);
      else if (view === 'side') cracks([[l + 0.14, 0.3], [l + 0.12, 0.62], [l + 0.16, 0.96]], [[l + 0.28, 0.8], [l + 0.3, 1.04]]);
      else if (view === 'front') cracks([[l + 0.1, 0.34], [l + 0.09, 0.7], [l + 0.14, 0.96]], [[r - 0.1, 0.3], [r - 0.08, 0.66], [r - 0.13, 0.92]]);
      else cracks([[l + 0.2, 0.5], [l + 0.18, 0.9]], [[0.5, 0.56], [0.52, 0.96]], [[r - 0.2, 0.5], [r - 0.22, 0.86]]);
    });
    if (view === 'side') {
      // The nose is the stump of a branch, with one ring in its end.
      p.patch(bark, [[r - 0.08, 0.46], [r + 0.27, 0.54], [r + 0.3, 0.68], [r - 0.08, 0.7]], 1.8);
      p.oval(dark, r + 0.285, 0.61, 0.036, 0.07, 1.4, -0.12);
    } else if (view === 'front') {
      p.patch(bark, [[0.42, 0.46], [0.58, 0.46], [0.6, 0.66], [0.4, 0.66]], 1.6);
      p.oval(dark, 0.5, 0.665, 0.09, 0.055, 1.4);
    }
    crown(p, tree, view, false);
    tree.wears?.(p, 'head', view);
  };

/** Asleep with every branch up, as trees do. */
const UP: Act = { near: [186, 4], far: [172, 4], head: -2 };
const DOWN: Act = { lean: 78, head: 14, near: [96, 74], far: [84, 80], shift: -0.1 };
const YAWNS: Act = { lean: -9, head: -14, near: [58, 96], far: [44, 100] };
const still = (ms: number, act: Act, other: Act = act): ActMove => ({
  ms,
  loop: true,
  frames: [
    [0, act],
    [0.5, other],
    [1, act],
  ],
});
/** Goes there, stays a while and comes back. */
const shows = (ms: number, act: Act, from = 0.35, to = 0.72): ActMove => ({
  ms,
  frames: [
    [0, {}],
    [from, act],
    [to, act],
    [1, {}],
  ],
});
/** What the people of the country do, besides standing, walking and talking. The game knows these by the same names. */
const ACTS: Record<string, ActMove> = {
  sleep: still(4600, UP, { ...UP, head: 0, near: [189, 2], far: [175, 2] }),
  hooked: {
    ms: 520,
    stays: true,
    frames: [
      [0, UP],
      [1, { ...UP, near: [96, 10], lean: 5 }],
    ],
  },
  carries: still(2400, { near: [100, 40], far: [92, 46], lean: -4, head: -5 }),
  gasp: shows(1000, { lean: -7, head: -6, near: [48, 110], far: [40, 116] }, 0.18, 0.7),
  nod: shows(900, { lean: 14, head: 16 }, 0.4, 0.6),
  bow: shows(1500, { lean: 48, head: 14, near: [46, 60], far: [-20, 10] }),
  'goes-down': {
    ms: 1200,
    stays: true,
    frames: [
      [0, {}],
      [1, DOWN],
    ],
  },
  bowed: still(5200, DOWN),
  tremble: still(420, DOWN, { ...DOWN, lean: 76, near: [93, 78] }),
  bowing: still(6400, { lean: 42, head: 12, near: [44, 62], far: [-18, 10] }),
  curtsy: shows(1500, { drop: 0.16, lean: 10, head: 12, near: [36, 14], far: [-40, 14] }),
  yawn: shows(1500, YAWNS, 0.3, 0.7),
  'long-yawn': shows(3400, YAWNS, 0.25, 0.8),
  droop: shows(900, { lean: 10, head: 20, near: [12, 8], far: [8, 8] }, 0.5, 0.8),
  doze: still(5200, { lean: 9, head: 18, near: [14, 40], far: [10, 44] }),
  weep: shows(1900, { lean: 14, head: 18, near: [70, 118], far: [62, 122] }, 0.2, 0.7),
  lean: shows(1500, { lean: 18, head: 6, near: [62, 112] }, 0.3, 0.8),
  point: shows(1100, { near: [88, 6], nearHand: 'point', lean: 4 }, 0.3, 0.7),
  slap: {
    ms: 560,
    frames: [
      [0, {}],
      [0.35, { near: [130, 50], lean: -8 }],
      [0.55, { near: [84, 8], lean: 12 }],
      [1, {}],
    ],
  },
  wave: {
    ms: 1400,
    frames: [
      [0, {}],
      [0.2, { near: [120, 24] }],
      [0.35, { near: [120, 74] }],
      [0.5, { near: [120, 24] }],
      [0.65, { near: [120, 74] }],
      [0.8, { near: [120, 24] }],
      [1, {}],
    ],
  },
};

const plainly = plain({ skin: '#b08a62', coat: '#8a6a48', hair: '#4c3424' });
const GOLD = '#e0b13e';
const LINEN = '#f7f1e3';

const FEELS = {
  outraged: { brows: -0.9, slant: 18, mouth: 'frown', eyes: 'wide', head: -8 },
  frosty: { brows: 0.7, slant: 4, mouth: 'small', eyes: 'half', head: -12 },
  gracious: { brows: 0.8, slant: -2, mouth: 'smile', eyes: 'half', head: -4 },
  grave: { brows: -0.3, slant: 6, mouth: 'frown' },
  shocked: { brows: 1, slant: -6, mouth: 'o', eyes: 'wide', head: -6 },
  moved: { brows: 0.6, slant: -14, mouth: 'smile', eyes: 'half', head: 6 },
  open: { brows: 0.5, mouth: 'smile' },
  bored: { brows: 0.2, mouth: 'frown', eyes: 'half', head: 6 },
  thrilled: { brows: 1, slant: -4, mouth: 'grin', eyes: 'wide', head: -6 },
  pained: { brows: 0.4, slant: -16, mouth: 'frown', eyes: 'half', head: 4 },
  reverent: { brows: 1, mouth: 'small', eyes: 'shut', head: 10 },
  sharp: { brows: -0.6, slant: 14, mouth: 'small', eyes: 'half', head: 4 },
  triumphant: { brows: 0.5, slant: 12, mouth: 'grin', head: -8 },
  weeping: { brows: 0.5, slant: -16, mouth: 'frown', eyes: 'half', head: 10 },
  'weeping-hard': { brows: 0.8, slant: -20, mouth: 'a', eyes: 'shut', head: 12 },
  dry: { brows: 0.9, mouth: 'plain', eyes: 'wide' },
  official: { brows: 0.4, mouth: 'plain', head: -5 },
  alarmed: { brows: 0.9, slant: -14, mouth: 'e', eyes: 'wide', head: -4 },
} satisfies Record<string, Feeling>;
type Feels = keyof typeof FEELS;
const some = (...names: Feels[]): Record<string, Feeling> =>
  Object.fromEntries(names.map((name) => [name, FEELS[name]]));

export const TREES = {
  /** A lime in blossom, with a bird's nest for a hat. */
  lady: {
    feels: some('outraged', 'frosty', 'gracious', 'shocked'),
    shape: { wide: 0.31, heads: 3.3 },
    bark: '#b98f63', dark: '#8d6a48', leaf: '#8fae4a', light: '#c3d57c', crown: 'round',
    wears: (p, part, view) => {
      if (part === 'body') {
        // Two rows of pearls, which are the seeds of a lime.
        for (const [row, y] of [[9, 0.1], [11, 0.2]] as const)
          for (let i = 0; i < row; i++) {
            const t = i / (row - 1);
            p.oval('#f3ecd2', 0.02 + 0.96 * t, y + 0.1 * Math.sin(Math.PI * t), 0.028, 0.028, 1.1);
          }
        return;
      }
      const x = view === 'side' ? 0.4 : 0.5;
      for (const [dx, y] of [[-0.6, -0.3], [-0.36, -0.7], [0.58, -0.28], [0.34, -0.52], [0.02, -0.28], [-0.24, -0.16], [0.24, -0.86]] as P[])
        for (const [a, b] of [[0, 0], [0.07, 0.03], [0.02, 0.07]] as P[]) p.oval('#fbf2b8', x + dx + a, y + b, 0.035, 0.035, 0.9);
      p.patch('#7a5432', [[x - 0.36, -1.12], [x + 0.36, -1.12], [x + 0.26, -0.88], [x - 0.26, -0.88]], 2, true);
      for (const dx of [-0.13, 0, 0.13]) p.oval('#a9d3dc', x + dx, -1.13, 0.065, 0.09, 1.4);
      p.patch('#93683f', [[x - 0.4, -1.09], [x + 0.4, -1.09], [x + 0.34, -0.98], [x - 0.34, -0.98]], 1.8, true);
    },
  },
  /** A holm oak with the chain of his office and a beard of moss. */
  bailiff: {
    feels: some('grave', 'shocked', 'moved'),
    shape: { wide: 0.4, heads: 3.1 },
    bark: '#8b6b4d', dark: '#654c36', leaf: '#3f6b3a', light: '#6f9450', crown: 'broad',
    wears: (p, part, view) => {
      if (part === 'body') {
        if (view === 'back') return;
        const [from, to] = view === 'side' ? [0.24, 1.0] : [0.06, 0.94];
        for (let i = 0; i <= 8; i++) {
          const t = i / 8;
          p.oval(GOLD, from + (to - from) * t, 0.12 + 0.34 * Math.sin(Math.PI * t), 0.045, 0.04, 1.4);
        }
        const x = (from + to) / 2;
        p.oval(GOLD, x, 0.58, 0.11, 0.11, 1.8);
        p.patch('#7a5432', [[x - 0.05, 0.53], [x + 0.05, 0.53], [x + 0.04, 0.63], [x, 0.66], [x - 0.04, 0.63]], 1.3);
        return;
      }
      if (view === 'back') return;
      const x = view === 'side' ? 0.72 : 0.5;
      p.patch('#8a9c5c', [[x - 0.32, 0.86], [x + 0.32, 0.86], [x + 0.3, 1.12], [x + 0.14, 1.34], [x, 1.42], [x - 0.14, 1.34], [x - 0.3, 1.12]], 1.6, true);
    },
  },
  /** The judge: a palm in a red robe with white bands. */
  judge: {
    feels: some('open'),
    shape: { wide: 0.29, heads: 3.4 },
    bark: '#c2a071', dark: '#94764f', leaf: '#4f8a45', light: '#86b35c', crown: 'palm', marks: 'rings', long: true,
    wears: (p, part, view) => {
      const RED = '#9c2f35';
      if (part === 'head') return;
      if (part === 'skirt') {
        const edge: P[] = [[0.84, 0.04], [0.9, 0.5], [0.98, 0.84], [0.74, 0.88], [0.5, 0.84], [0.26, 0.88], [0.02, 0.84], [0.1, 0.5], [0.16, 0.04]];
        const dome = half(p, 0.5, 0.16, 0.35, 1);
        p.form(RED, [...edge, ...dome], [[...edge, ...dome, edge[0] as P]]);
        for (const at of [0.34, 0.52, 0.68]) p.line(1.4, [at, 0.2], [0.5 + (at - 0.5) * 1.3, 0.82]);
        return;
      }
      const [right, left]: [P[], P[]] = [[[1.04, 0], [1.12, 0.5], [1.08, 1.02]], [[-0.08, 1.02], [-0.12, 0.5], [-0.04, 0]]];
      p.form(RED, [...right, ...half(p, 0.5, 0.88, 0.58, -1), ...left], [right.slice(0, 2), [[1.04, 0], [-0.04, 0]], left.slice(1)]);
      if (view === 'back') return;
      const x = view === 'side' ? 0.68 : 0.5;
      p.patch(LINEN, [[x - 0.12, -0.02], [x + 0.12, -0.02], [x + 0.17, 0.42], [x + 0.02, 0.42], [x, 0.12], [x - 0.02, 0.42], [x - 0.17, 0.42]], 1.6);
    },
  },
  /** The clerk: a yew, dark and exact, with a quill behind the ear and ink on the sleeves. */
  clerk: {
    feels: some('pained', 'reverent'),
    shape: { wide: 0.29, heads: 3.4 },
    bark: '#93604a', dark: '#6b4434', leaf: '#2f5742', light: '#447256', crown: 'cone',
    wears: (p, part, view) => {
      if (part === 'body') {
        p.patch('#2c2c34', [[-0.07, 0.05], [1.07, 0.05], [1.07, 0.3], [0.5, 0.38], [-0.07, 0.3]], 1.8);
        if (view !== 'back') for (const at of view === 'side' ? [0.62, 0.82] : [0.4, 0.6]) p.patch(LINEN, [[at - 0.1, 0.05], [at + 0.1, 0.05], [at + 0.08, 0.27], [at - 0.08, 0.27]], 1.4);
        return;
      }
      if (view === 'back') return;
      const x = view === 'side' ? 0.16 : 0.06;
      p.patch('#f6f2e8', [[x, 0.42], [x - 0.3, -0.02], [x - 0.26, -0.26], [x - 0.12, -0.02], [x + 0.05, 0.36]], 1.5);
      p.line(1.2, [x + 0.02, 0.42], [x - 0.24, -0.18]);
    },
  },
  /** The prosecutor: a blackthorn, all points. */
  sloe: {
    feels: some('sharp', 'triumphant', 'shocked'),
    shape: { wide: 0.27, heads: 3.3 },
    bark: '#5d5560', dark: '#433d47', leaf: '#5a4a78', light: '#8b78ae', crown: 'thorny',
    wears: (p, part, view) => {
      if (part === 'body') {
        // Thorns down the side, and a white ruff.
        // They are on his back, so nobody sees them from the front.
        for (const y of [0.46, 0.66, 0.86])
          if (view === 'side') p.patch('#433d47', [[0, y - 0.03], [-0.24, y - 0.07], [0, y + 0.05]], 1.4);
          else if (view === 'back') p.patch('#433d47', [[0.44, y - 0.02], [0.5, y - 0.12], [0.56, y - 0.02], [0.5, y + 0.03]], 1.4);
        for (let i = 0; i < 9; i++) p.patch(LINEN, [[-0.14 + i * 0.14, 0.04], [0.02 + i * 0.14, 0.04], [-0.06 + i * 0.14, 0.24]], 1.3);
        return;
      }
      if (view === 'back') return;
      const x = view === 'side' ? 0.4 : 0.5;
      for (const [dx, y] of [[-0.44, -0.2], [0.4, -0.24], [0, -0.52]] as P[]) p.oval('#2f3a63', x + dx, y, 0.07, 0.07, 1.4);
    },
  },
  /** The defence: a weeping willow in a sheepskin. */
  sallow: {
    feels: some('weeping', 'weeping-hard', 'dry'),
    shape: { wide: 0.36, heads: 3.1 },
    bark: '#a48a6a', dark: '#7c674e', leaf: '#9db35e', light: '#c6d48c', crown: 'weeping',
    wears: (p, part) => {
      if (part !== 'body') return;
      const curls: P[] = [];
      for (let i = 0; i <= 10; i++) curls.push([-0.16 + i * 0.132, i % 2 ? 0.58 : 0.5]);
      p.patch('#f1ead8', [[-0.12, 0.02], [1.12, 0.02], ...curls.reverse()], 2, true);
      for (const [x, y] of [[0.16, 0.12], [0.4, 0.2], [0.64, 0.1], [0.84, 0.22], [0.26, 0.3], [0.54, 0.34], [0.76, 0.36]] as P[]) p.line(1.3, [x, y], [x + 0.05, y - 0.03], [x + 0.08, y + 0.02]);
    },
  },
  /** The constable: a young rowan with berries and a cap. */
  rowan: {
    feels: some('official', 'alarmed'),
    shape: { wide: 0.27, heads: 3.2 },
    bark: '#a98c6b', dark: '#7e6750', leaf: '#5f9447', light: '#93bb62', crown: 'feathery', marks: 'smooth',
    wears: (p, part, view) => {
      if (part === 'body') {
        // A blue sash from his left shoulder to his right hip, with one brass buckle.
        p.patch('#34527e', view === 'back' ? [[-0.03, 0.04], [0.2, 0.04], [1.04, 0.72], [1.04, 0.98]] : [[1.03, 0.04], [0.8, 0.04], [-0.04, 0.72], [-0.04, 0.98]], 1.8);
        if (view !== 'back') p.oval(GOLD, 0.62, 0.35, 0.075, 0.075, 1.6);
        return;
      }
      const x = view === 'side' ? 0.42 : 0.5;
      p.patch('#34527e', [[x - 0.34, -0.72], [x - 0.42, -0.94], [x - 0.2, -1.06], [x + 0.2, -1.06], [x + 0.42, -0.94], [x + 0.34, -0.72]], 2);
      p.patch('#22365a', [[x - 0.35, -0.78], [x + 0.35, -0.78], [x + 0.35, -0.68], [x - 0.35, -0.68]], 1.6);
      if (view === 'side') p.patch('#1c1a22', [[x + 0.3, -0.72], [x + 0.62, -0.62], [x + 0.58, -0.57], [x + 0.28, -0.66]], 1.4);
      if (view !== 'back') p.oval(GOLD, view === 'side' ? x + 0.14 : x, -0.88, 0.08, 0.08, 1.6);
    },
  },
  /** An old elder in flower, with a long white beard. */
  elder: {
    feels: some('bored', 'thrilled'),
    shape: { wide: 0.32, heads: 3.1 },
    bark: '#9a8f7c', dark: '#746b5c', leaf: '#7f9a68', light: '#b3c492', crown: 'thin',
    wears: (p, part, view) => {
      if (part !== 'head') return;
      const x = view === 'side' ? 0.4 : 0.5;
      for (const [dx, y] of [[-0.44, -0.24], [0.42, -0.26], [0, -0.7], [-0.16, -0.36], [0.2, -0.46]] as P[])
        for (const [a, b] of [[0, 0], [0.09, -0.02], [-0.09, -0.01], [0.04, 0.05], [-0.05, 0.05]] as P[]) p.oval('#fdf8e6', x + dx + a, y + b, 0.045, 0.035, 0.9);
      if (view === 'back') return;
      const at = view === 'side' ? 0.72 : 0.5;
      p.patch('#eee9db', [[at - 0.28, 0.88], [at + 0.28, 0.88], [at + 0.24, 1.3], [at + 0.1, 1.74], [at, 1.86], [at - 0.12, 1.7], [at - 0.24, 1.3]], 1.6, true);
    },
  },
  /** A copper beech, a gentleman who bows. */
  beech: { feels: {}, shape: { wide: 0.33 , heads: 3.2 }, bark: '#a99a8a', dark: '#7f7366', leaf: '#a14f3a', light: '#cf7d56', crown: 'round', marks: 'smooth' },
  /** A birch, the other gentleman who bows. */
  birch: { feels: {}, shape: { wide: 0.26, heads: 3.4 }, bark: '#cbd8e2', dark: '#a3b1bd', leaf: '#a9bf52', light: '#d5de8e', crown: 'weeping', marks: 'birch' },
} satisfies Record<string, Tree>;
export type TreeName = keyof typeof TREES;

/** The crown is far larger than the head, and the roots and the thorns stick out as well. */
const roomy = (body: Body): Body =>
  eachBone(body, (bone) => ({
    ...bone,
    room: body.tall * (bone.id === 'head' ? 0.5 : bone.id === 'body' ? 0.2 : bone.id === 'skirt' ? 0.16 : 0.09),
  }));

export const tree = (name: TreeName) => {
  const one: Tree = TREES[name];
  return dressed(roomy(person({ tall: 330, legs: 0.27, gown: true, step: 0.6, acts: ACTS, feels: one.feels, ...one.shape })), drawIn(one), 3);
};
