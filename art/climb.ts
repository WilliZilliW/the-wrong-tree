import { type Body, eachBone } from '../src/engine/core/body';
import { type Act, type ActMove, type Feeling, person } from '../src/engine/core/person';
import { type DrawBone, dressed, plain } from '../src/engine/view/plain';

/**
 * Nicholas Climb, simple, but with everything that must be the same in every picture: whatever is not drawn here, a painter
 * invents anew each time. Thin legs, a proud chest and a chin that arrives first.
 */
const INK = '#26202a';
const COAT = '#345690';
const LIGHT = '#78adb4';
const DEEP = '#223a66';
const BRASS = '#d9b45a';
const BUFF = '#d29a2e';
const LINEN = '#fbf6ea';
const BREECHES = '#c8923e';
const STOCKING = '#f3ecdc';
const SHOE = '#512a1e';
const SKIN = '#f3c9a2';
const HAIR = '#7d4a2a';
const ROPE = '#c79a5c';
const STRAP = '#8e5a30';
const CAP = '#a8323a';

export type Dress = 'free' | 'post';
type P = [x: number, y: number];

const plainly = plain({ skin: SKIN, coat: COAT, legs: BREECHES, hair: HAIR, feet: SHOE });

/** Room under the hips for the skirts of the coat, and round whatever something sticks out of: the nose, a cap, a bag. */
const longer = (body: Body): Body =>
  eachBone(body, (bone) => {
    if (bone.id === 'head') return { ...bone, room: 16 };
    if (bone.id !== 'body') return bone;
    return { ...bone, room: 16, box: { ...bone.box, h: bone.box.h + body.tall * 0.13 } };
  });

const drawIn =
  (dress: Dress): DrawBone =>
  (ctx, bone, shows, view) => {
    const { w, h } = bone.box;
    const far = bone.id.startsWith('far-') && view === 'side';
    const trace = (points: P[], round: boolean) => {
      ctx.beginPath();
      const at = points.map(([x, y]): P => [x * w, y * h]);
      if (!round) {
        at.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
        return;
      }
      const middle = (a: P, b: P): P => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      const n = at.length;
      ctx.moveTo(...middle(at[n - 1] as P, at[0] as P));
      at.forEach((one, i) => ctx.quadraticCurveTo(...one, ...middle(one, at[(i + 1) % n] as P)));
    };
    const line = (thick: number, ...points: P[]) => {
      ctx.strokeStyle = INK;
      ctx.lineWidth = thick;
      ctx.lineCap = ctx.lineJoin = 'round';
      trace(points, false);
      ctx.stroke();
    };
    /** Soft corners with `round`, for cloth and hair. */
    const patch = (colour: string, points: P[], thick = 1.6, round = false) => {
      ctx.fillStyle = colour;
      trace(points, round);
      ctx.closePath();
      ctx.fill();
      if (!thick) return;
      ctx.strokeStyle = INK;
      ctx.lineWidth = thick;
      ctx.lineJoin = 'round';
      ctx.stroke();
    };
    const button = (x: number, y: number, r = 3) => {
      ctx.fillStyle = BRASS;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(x * w, y * h, r, 0, 7);
      ctx.fill();
      ctx.stroke();
    };
    const oval = (colour: string, x: number, y: number, rx: number, ry: number, thick = 1.6) => {
      ctx.fillStyle = colour;
      ctx.strokeStyle = INK;
      ctx.lineWidth = thick;
      ctx.beginPath();
      ctx.ellipse(x * w, y * h, rx * w, ry * h, 0, 0, 7);
      ctx.fill();
      if (thick) ctx.stroke();
    };
    /** The end of the rope is still round him, tied by men who were paid by the knot. */
    const rope = (y: number, knot?: number) => {
      patch(ROPE, [[0.06, y], [0.5, y + 0.035], [0.95, y], [0.95, y + 0.045], [0.5, y + 0.08], [0.06, y + 0.045]], 1.5);
      for (let i = 0; i < 7; i++) line(1.1, [0.13 + i * 0.12, y + 0.008], [0.18 + i * 0.12, y + 0.07]);
      if (knot === undefined) return;
      oval(ROPE, knot, y + 0.045, 0.085, 0.045);
      patch(ROPE, [[knot - 0.03, y + 0.07], [knot + 0.04, y + 0.07], [knot + 0.06, y + 0.2], [knot - 0.02, y + 0.21]], 1.3);
      line(1.1, [knot - 0.05, y + 0.03], [knot + 0.05, y + 0.06]);
    };

    if (bone.id === 'body') {
      if (view === 'side') {
        // The tail of the coat, the back and the proud chest.
        patch(COAT, [[0.26, 0.03], [0.5, 0], [0.74, 0.03], [0.95, 0.16], [1, 0.32], [0.9, 0.56], [0.94, 0.78], [1, 0.97], [0.62, 0.99], [0.3, 0.99], [-0.02, 0.95], [0.12, 0.72], [0.17, 0.5], [0.1, 0.28], [0.14, 0.1]], 2, true);
        // A buff waistcoat where the coat stands open.
        patch(BUFF, [[0.8, 0.12], [0.95, 0.2], [0.97, 0.33], [0.88, 0.53], [0.87, 0.62], [0.78, 0.6], [0.76, 0.4]], 1.4);
        line(1.6, [0.77, 0.12], [0.73, 0.38], [0.76, 0.6], [0.84, 0.97]);
        for (const y of [0.24, 0.33, 0.42, 0.51]) button(0.67, y, 2.8);
        // The cravat.
        patch(LINEN, [[0.46, 0], [0.78, 0], [0.92, 0.1], [0.93, 0.2], [0.84, 0.25], [0.76, 0.14], [0.52, 0.06]], 1.4);
        line(1.1, [0.8, 0.08], [0.88, 0.2]);
        // The pocket, with a flap and three buttons.
        patch(LIGHT, [[0.42, 0.72], [0.74, 0.72], [0.75, 0.8], [0.58, 0.83], [0.41, 0.8]], 1.5);
        for (const x of [0.48, 0.58, 0.68]) button(x, 0.77, 2.2);
        line(1.3, [0.22, 0.66], [0.18, 0.95]);
        rope(0.56, 0.8);
        if (dress === 'post') {
          patch(STRAP, [[0.4, 0.01], [0.52, 0], [0.2, 0.6], [0.08, 0.6]], 1.6);
          patch(STRAP, [[-0.12, 0.58], [0.34, 0.58], [0.34, 0.86], [-0.12, 0.86]], 2);
          patch('#a96c3c', [[-0.14, 0.57], [0.36, 0.57], [0.34, 0.7], [0.11, 0.77], [-0.12, 0.7]], 1.8);
          button(0.11, 0.735, 3);
        }
        return;
      }
      patch(COAT, [[0.1, 0.04], [0.34, 0], [0.66, 0], [0.9, 0.04], [1, 0.18], [0.9, 0.5], [0.93, 0.75], [1, 0.97], [0.5, 0.99], [0, 0.97], [0.07, 0.75], [0.1, 0.5], [0, 0.18]], 2, true);
      if (view === 'back') {
        patch(LIGHT, [[0.3, 0], [0.7, 0], [0.74, 0.07], [0.5, 0.09], [0.26, 0.07]], 1.4);
        line(1.5, [0.5, 0.09], [0.5, 0.98]);
        for (const x of [0.36, 0.64]) {
          line(1.3, [x, 0.6], [x + (x < 0.5 ? -0.05 : 0.05), 0.96]);
          button(x, 0.655, 2.8);
        }
        rope(0.54);
        // The bag hangs on his right hip, which is on the right only from behind.
        if (dress === 'post') {
          patch(STRAP, [[0.3, 0.01], [0.18, 0.03], [0.84, 0.6], [0.95, 0.58]], 1.6);
          patch(STRAP, [[0.82, 0.58], [1.1, 0.58], [1.08, 0.86], [0.84, 0.86]], 2);
        }
        return;
      }
      patch(BUFF, [[0.36, 0.05], [0.64, 0.05], [0.62, 0.4], [0.66, 0.66], [0.5, 0.7], [0.34, 0.66], [0.38, 0.4]], 1.4);
      line(1.2, [0.5, 0.2], [0.5, 0.69]);
      for (const y of [0.28, 0.36, 0.44, 0.52]) oval(BRASS, 0.5, y, 0.022, 0.012, 1.1);
      line(1.6, [0.36, 0.05], [0.38, 0.4], [0.33, 0.97]);
      line(1.6, [0.64, 0.05], [0.62, 0.4], [0.67, 0.97]);
      for (const y of [0.24, 0.33, 0.42, 0.51]) button(0.3, y, 2.8);
      patch(LINEN, [[0.36, 0], [0.64, 0], [0.6, 0.12], [0.57, 0.24], [0.5, 0.26], [0.43, 0.24], [0.4, 0.12]], 1.4);
      line(1.1, [0.5, 0.1], [0.48, 0.23]);
      for (const x of [0.09, 0.69]) {
        patch(LIGHT, [[x, 0.72], [x + 0.22, 0.72], [x + 0.225, 0.8], [x + 0.11, 0.83], [x - 0.005, 0.8]], 1.5);
        for (const more of [0.045, 0.11, 0.175]) button(x + more, 0.77, 2);
      }
      rope(0.56, 0.56);
      if (dress === 'post') {
        patch(STRAP, [[0.82, 0.02], [0.7, 0], [0.04, 0.58], [0.15, 0.6]], 1.6);
        patch(STRAP, [[-0.1, 0.58], [0.2, 0.58], [0.18, 0.86], [-0.08, 0.86]], 2);
        patch('#a96c3c', [[-0.11, 0.57], [0.21, 0.57], [0.19, 0.69], [0.05, 0.74], [-0.1, 0.69]], 1.8);
        button(0.05, 0.71, 2.6);
      }
      return;
    }
    if (/shin$/.test(bone.id)) {
      // The breeches end under the knee. Below are white stockings.
      patch(far ? '#ddd5c4' : STOCKING, [[0.12, 0.06], [0.88, 0.06], [0.94, 0.3], [0.86, 0.55], [0.76, 0.95], [0.26, 0.95], [0.2, 0.55], [0.08, 0.28]], 1.8, true);
      patch(far ? '#a8762c' : BREECHES, [[0.02, 0], [0.98, 0], [0.97, 0.2], [0.03, 0.2]], 1.6);
      patch(far ? DEEP : COAT, [[0.03, 0.17], [0.97, 0.17], [0.96, 0.25], [0.04, 0.25]], 1.2);
      return;
    }
    if (view !== 'side' && /^(near|far)-arm$/.test(bone.id)) {
      // The shoulder slopes down from the neck, and does not stand up beside it like a ball.
      const out = bone.id.startsWith('near-') ? (x: number) => x : (x: number) => 1 - x;
      const sleeve: P[] = [[0.98, 0.075], [0.5, 0.085], [0.16, 0.17], [0.02, 0.32], [0.04, 1], [0.96, 1]];
      patch('#3a588c', sleeve.map(([x, y]): P => [out(x), y]), 1.6);
      return;
    }
    plainly(ctx, bone, shows, view);
    if (/forearm$/.test(bone.id)) {
      // A wide cuff that is turned back, with three buttons, and the linen under it.
      patch(LINEN, [[0.14, 0.9], [0.86, 0.9], [0.92, 1], [0.08, 1]], 1.2);
      patch(far ? DEEP : LIGHT, [[-0.02, 0.56], [1.02, 0.56], [1.04, 0.92], [-0.04, 0.92]], 2);
      const outer = view === 'side' ? 0.3 : bone.id.startsWith('far-') ? 0.8 : 0.2;
      if (!far) for (const y of [0.64, 0.74, 0.84]) button(outer, y, 2.4);
    }
    if (/foot$/.test(bone.id)) {
      if (view === 'side') {
        ctx.fillStyle = '#241815';
        ctx.fillRect(0, h * 0.88, w, h * 0.12);
        patch(BRASS, [[0.44, 0.02], [0.62, 0.12], [0.58, 0.44], [0.4, 0.34]], 1.4);
      } else patch(BRASS, [[0.32, 0.16], [0.68, 0.16], [0.68, 0.44], [0.32, 0.44]], 1.4);
    }
    if (bone.id !== 'head') return;
    if (view === 'side') {
      // A long chin, an ear, and hair that is tied with a black ribbon at the neck.
      patch(SKIN, [[0.5, 0.72], [0.9, 0.7], [1.02, 0.84], [1.02, 1], [0.84, 1.06], [0.66, 1.02], [0.48, 0.9]], 0, true);
      patch(SKIN, [[0.86, 0.4], [0.98, 0.5], [1.16, 0.6], [1.17, 0.68], [0.96, 0.7], [0.84, 0.66]], 0, true);
      line(1.4, [0.97, 0.69], [1.12, 0.685]);
      line(1.3, [0.88, 1], [0.94, 0.94]);
      patch(HAIR, [[0.14, 0.7], [0.24, 0.66], [0.2, 0.86], [0.1, 1.1], [-0.02, 1.16], [0.02, 0.9]], 1.6, true);
      patch('#1d1a20', [[0.02, 0.74], [0.2, 0.7], [0.24, 0.8], [0.06, 0.86]], 1.4);
      oval('#e8b48c', 0.36, 0.58, 0.07, 0.1, 1.4);
    }
    if (view === 'front') {
      // The same long chin with its cleft, the same nose seen along its whole length, and both ears.
      patch(SKIN, [[0.3, 0.76], [0.7, 0.76], [0.68, 1.02], [0.58, 1.12], [0.42, 1.12], [0.32, 1.02]], 0, true);
      line(1.3, [0.5, 1.03], [0.5, 1.09]);
      line(1.2, [0.4, 1.1], [0.5, 1.115], [0.6, 1.1]);
      for (const x of [0.06, 0.94]) oval('#e8b48c', x, 0.56, 0.05, 0.1, 1.4);
      patch('#efbd93', [[0.46, 0.44], [0.54, 0.44], [0.58, 0.62], [0.56, 0.7], [0.5, 0.725], [0.44, 0.7], [0.42, 0.62]], 0, true);
      line(1.4, [0.455, 0.5], [0.425, 0.66], [0.46, 0.7], [0.5, 0.715], [0.54, 0.7], [0.575, 0.66]);
    }
    if (view === 'back') {
      for (const x of [0.07, 0.93]) oval('#e8b48c', x, 0.56, 0.045, 0.1, 1.4);
      patch(HAIR, [[0.42, 0.8], [0.58, 0.8], [0.56, 1.12], [0.44, 1.12]], 1.6, true);
      patch('#1d1a20', [[0.3, 0.8], [0.5, 0.85], [0.7, 0.8], [0.7, 0.92], [0.5, 0.88], [0.3, 0.92]], 1.4);
    }
    if (dress !== 'post') return;
    // The cap of the post, with a brass horn on it.
    patch(CAP, [[0.08, 0.24], [0.12, 0.02], [0.5, -0.08], [0.88, 0.02], [0.92, 0.24]], 2, true);
    if (view === 'side') patch('#2a1d1c', [[0.7, 0.2], [1.06, 0.28], [1.04, 0.34], [0.7, 0.28]], 1.4);
    patch('#7f2229', [[0.08, 0.2], [0.92, 0.2], [0.92, 0.29], [0.08, 0.29]], 1.4);
    if (view !== 'back') oval(BRASS, view === 'side' ? 0.68 : 0.5, 0.14, 0.07, 0.06, 1.4);
  };

/** On his back in the grass, with his legs apart and one arm where it happened to fall. */
const LYING: Act = { drop: 0.76, shift: -0.5, lean: -86, head: 4, near: [150, 24], far: [-24, 16], feet: [0.5, 0.3], up: [0, 0.03] };
const PULLING: Act = { lean: -24, head: 8, near: [84, 6], far: [74, 8], feet: [0.34, -0.12], drop: 0.12, shift: -0.18, nearHand: 'fist', farHand: 'fist' };
const REACHING: Act = { drop: 0.36, shift: -0.14, lean: 54, head: -26, near: [52, 6], far: [36, 14], feet: [0.18, -0.18] };
const CROUCHED: Act = { drop: 0.3, shift: -0.06, lean: 24, head: -14, near: [-34, 20], far: [-26, 20] };
/** In the branches of a lady: arms and legs round her. */
const CLINGING: Act = { drop: 0.02, lean: 8, head: -6, near: [118, 34], far: [104, 40], feet: [0.42, 0.4], up: [0.5, 0.3], nearHand: 'fist', farHand: 'fist' };
const YAWNING = { mouth: { shows: 'a' }, eyes: { shows: 'shut' } };

/** By the names that the cues of the game use for them. */
const acts: Record<string, ActMove> = {
  lie: { ms: 2600, loop: true, frames: [[0, LYING], [0.5, { ...LYING, head: 7 }], [1, LYING]] },
  rise: { ms: 1100, frames: [[0, LYING], [0.5, { drop: 0.56, shift: -0.34, lean: 18, head: -6, near: [-28, 8], far: [30, 30], feet: [0.1, 0.02] }], [1, {}]] },
  pull: { ms: 800, frames: [[0, {}], [0.3, PULLING], [0.7, { ...PULLING, lean: -30, shift: -0.24 }], [1, {}]] },
  reach: { ms: 620, frames: [[0, {}], [0.5, REACHING], [1, {}]] },
  jump: {
    ms: 1000,
    frames: [
      [0, {}],
      [0.16, CROUCHED],
      [0.45, { drop: -0.42, up: [0.36, 0.5], feet: [0.08, -0.12], near: [168, 6], far: [156, 8], head: -20 }],
      [0.8, CROUCHED],
      [1, {}],
    ],
  },
  hook: {
    ms: 700,
    frames: [
      [0, {}],
      [0.5, { near: [160, 8], far: [146, 10], lean: -8, head: -18, nearHand: 'fist', farHand: 'fist' }],
      [1, { near: [118, 10], far: [108, 12], lean: 6, nearHand: 'fist', farHand: 'fist' }],
    ],
  },
  climb: {
    ms: 460,
    loop: true,
    frames: [
      [0, CLINGING],
      [0.5, { ...CLINGING, near: [160, 10], far: [100, 50], up: [0.3, 0.52] }],
      [1, CLINGING],
    ],
  },
  cling: { ms: 2200, loop: true, frames: [[0, CLINGING], [0.5, { ...CLINGING, lean: 10 }], [1, CLINGING]] },
  nod: { ms: 600, frames: [[0, {}], [0.45, { head: 20, lean: 3 }], [1, {}]] },
  bow: {
    ms: 1300,
    frames: [
      [0, {}],
      [0.3, { lean: 48, head: 14, near: [30, 74], far: [-34, 8], feet: [0.08, -0.14] }],
      [0.65, { lean: 48, head: 14, near: [30, 74], far: [-34, 8], feet: [0.08, -0.14] }],
      [1, {}],
    ],
  },
  'bow-deep': {
    ms: 2400,
    frames: [
      [0, {}],
      [0.25, { lean: 98, head: 22, shift: -0.12, near: [74, 20], far: [-40, 6], feet: [0.1, -0.12] }],
      [0.8, { lean: 98, head: 22, shift: -0.12, near: [74, 20], far: [-40, 6], feet: [0.1, -0.12] }],
      [1, {}],
    ],
  },
  yawn: {
    ms: 2100,
    frames: [
      [0, {}],
      [0.3, { near: [64, 126, 10], far: [-26, 8], lean: -7, head: -24, and: YAWNING }],
      [0.75, { near: [68, 128, 10], far: [-34, 8], lean: -9, head: -28, and: YAWNING }],
      [1, {}],
    ],
  },
  chew: { ms: 900, loop: true, frames: [[0, {}], [0.3, { head: 4 }], [0.6, { head: -3 }], [1, {}]] },
  give: {
    ms: 800,
    frames: [
      [0, {}],
      [0.4, { near: [70, 14, -10], lean: 8, feet: [0.12, -0.1] }],
      [0.7, { near: [70, 14, -10], lean: 8, feet: [0.12, -0.1] }],
      [1, {}],
    ],
  },
  // A hand to the cap that he has, or thinks he has.
  tip: { ms: 700, frames: [[0, {}], [0.4, { near: [84, 118, 8], head: 8, lean: 3 }], [1, {}]] },
};

const feels: Record<string, Feeling> = {
  startled: { brows: 1, slant: -8, mouth: 'o', eyes: 'wide', head: -6 },
  sleepy: { brows: 0.3, slant: -4, mouth: 'plain', eyes: 'half', head: 7 },
  smug: { brows: 0.7, slant: 4, mouth: 'smile', eyes: 'half', head: -7 },
  offended: { brows: -0.4, slant: 12, mouth: 'small', eyes: 'open', head: -10 },
  pleading: { brows: 0.6, slant: -16, mouth: 'frown', eyes: 'wide', head: 4 },
};

const shape = person({ heads: 4.8, wide: 0.28, step: 1.15, acts, feels });

export const climb = (dress: Dress) => dressed(longer(shape), drawIn(dress), 4);
