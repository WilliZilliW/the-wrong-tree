import type { Cue, Stage } from '../engine/play';
import { type TreeFlags, tied } from '../game/state';
import { AWAY, BULL, CAKE, DOCK, HELD, PAN, UP } from './cast';

type S = Stage<TreeFlags>;

const falls = (t: number): number => t * t;
const soft = (t: number): number => t * t * (3 - 2 * t);
const HAND = { x: 80, y: -196 };

/** Where his hand is when he holds something out. */
function hand(stage: S): { x: number; y: number } {
  const at = stage.figures.placeOf('hero') ?? { ...HELD, scale: 1, faces: 'right' };
  const side = at.faces === 'left' ? -1 : 1;
  return { x: at.x + HAND.x * side * at.scale, y: at.y + HAND.y * at.scale };
}

/** The mouth of the bull, which is where he keeps his opinions. */
function muzzle(stage: S): { x: number; y: number } {
  const at = stage.figures.placeOf('bull') ?? { x: BULL[0], y: 880, scale: 1 };
  return { x: at.x + 214 * at.scale, y: at.y - 96 * at.scale };
}

const hide = (stage: S, id: string) => stage.figures.place(id, AWAY);

/** He goes as far as the rope lets him, does something there and comes back. */
async function onTheRope(stage: S, x: number, how: 'cake' | 'hook'): Promise<void> {
  const ms = how === 'cake' ? 420 : 520;
  stage.figures.play('rope', `to-${how}`);
  await stage.glide('hero', { x, y: HELD.y }, { ms, move: 'walk', pace: soft });
}

async function takes(stage: S, x: number, how: 'cake' | 'hook'): Promise<void> {
  const held = tied(stage.state);
  if (held) await onTheRope(stage, x, how);
  stage.figures.play('hero', 'reach');
  await stage.wait(310);
  hide(stage, how);
  await stage.wait(310);
  if (!held) return;
  stage.figures.play('rope', `from-${how}`);
  await stage.glide('hero', HELD, { ms: how === 'cake' ? 420 : 520, move: 'walk', pace: soft });
  stage.figures.face('hero', HELD.x + 100);
}

const bullTo =
  (x: number): Cue<TreeFlags> =>
  (stage) =>
    stage.glide('bull', { x, y: 880 }, { ms: 520, move: 'walk', faces: 'right' });

/** Somebody has said something, and everybody feels it in the wood. */
async function gasp(stage: S): Promise<void> {
  for (const id of ['bench', 'first', 'second', 'lady', 'bailiff', 'sallow']) stage.figures.play(id, 'gasp');
  stage.figures.play('clerk', 'drops');
  await stage.wait(950);
}

/** A page on the scales. What happens then depends on the page. */
async function weigh(stage: S): Promise<void> {
  const { figures } = stage;
  await stage.move('hero', 'give');
  figures.place('page', { x: 1240, y: 500 });
  await stage.glide('page', { x: PAN.x, y: PAN.y - 130 }, { ms: 420, rise: 30, pace: soft });
}

export const cues: Record<string, Cue<TreeFlags>> = {
  // The meadow

  asleep: async (stage) => {
    const { figures, picture } = stage;
    picture.darkness = 1;
    figures.play('hero', 'lie');
    figures.play('rope', 'slack');
    figures.mood('hero', 'sleepy');
    hide(stage, 'cake');
    await stage.wait(260);
    await picture.darken(0, stage.skipped ? 0 : 1500);
  },
  wake: async (stage) => {
    const { figures } = stage;
    // Somebody is breathing on him.
    await stage.glide('bull', { x: BULL[0] + 70, y: 880 }, { ms: 700, move: 'walk', pace: soft });
    await stage.move('bull', 'bite');
    figures.play('rope', 'rest');
    figures.play('hero', 'rest');
    await stage.move('hero', 'rise');
    figures.face('hero', 0);
    await stage.glide('bull', { x: BULL[0], y: 880 }, { ms: 600, move: 'walk', faces: 'right' });
  },
  'cake-lands': async (stage) => {
    const { figures } = stage;
    figures.face('hero', CAKE.x);
    figures.mood('hero', 'startled');
    figures.place('cake', { x: CAKE.x, y: -80 });
    await stage.glide('cake', CAKE, { ms: 620, pace: falls });
    figures.play('cake', 'wobble');
    await stage.glide('cake', CAKE, { ms: 260, rise: 34 });
    await stage.wait(260);
  },
  tug: async (stage) => {
    const { figures } = stage;
    figures.play('rope', 'ends');
    await stage.glide('hero', { x: 815, y: HELD.y }, { ms: 460, move: 'run', faces: 'right' });
    figures.play('rope', 'back');
    figures.play('hero', 'lie');
    figures.mood('hero', 'startled');
    figures.play('bull', 'stare');
    await stage.glide('hero', HELD, { ms: 300, move: 'lie', rise: 70, faces: 'right' });
    await stage.wait(650);
    figures.play('rope', 'rest');
    figures.play('bull', 'rest');
    figures.play('hero', 'rest');
    await stage.move('hero', 'rise');
  },
  pull: async (stage) => {
    stage.figures.face('hero', 0);
    stage.figures.play('rope', 'strain');
    await stage.move('hero', 'pull');
    await stage.move('bull', 'bite');
  },
  'reach-cake': (stage) => takes(stage, 712, 'cake'),
  'reach-hook': (stage) => takes(stage, 830, 'hook'),
  reach: async (stage) => {
    stage.figures.play('hero', 'reach');
    await stage.wait(310);
    if (stage.state.view === 'waiting') hide(stage, 'cake');
    await stage.wait(310);
  },
  'trees-step-back': async (stage) => {
    const { figures } = stage;
    const [beech, birch] = [figures.placeOf('beech'), figures.placeOf('birch')];
    if (!beech || !birch) return;
    figures.mood('beech', 'alarmed');
    figures.mood('birch', 'alarmed');
    await stage.wait(420);
    // They have only so far to go.
    const step = beech.x < 1440 ? 14 : 0;
    const how = { ms: 480, move: 'walk', faces: 'right' } as const;
    await Promise.all([
      stage.figures.glide('beech', { x: beech.x + step, y: beech.y - step / 3 }, how),
      stage.figures.glide('birch', { x: birch.x + step, y: birch.y - step / 3 }, how),
    ]);
    figures.mood('beech', 'asleep');
    figures.mood('birch', 'asleep');
    await stage.wait(240);
  },
  'bull-eats': async (stage) => {
    const { figures } = stage;
    figures.face('hero', 0);
    figures.play('hero', 'give');
    await stage.wait(320);
    figures.place('cake', hand(stage));
    await stage.glide('cake', muzzle(stage), { ms: 420, rise: 40 });
    await stage.move('bull', 'bite');
    hide(stage, 'cake');
    await stage.wait(300);
    figures.play('bull', 'stuck');
    await stage.glide('bull', { x: BULL[0] - 60, y: 880 }, { ms: 900, move: 'walk', faces: 'right' });
  },
  'cake-returned': async (stage) => {
    const { figures } = stage;
    figures.play('bull', 'spit');
    await stage.wait(300);
    figures.place('cake', muzzle(stage));
    const at = figures.placeOf('hero') ?? HELD;
    await stage.glide('cake', { x: at.x - 10, y: at.y - 250 }, { ms: 260 });
    figures.mood('hero', 'startled');
    figures.play('hero', 'pull');
    // It bounces off him and into his hand, where one can see what is left of it.
    await stage.glide('cake', hand(stage), { ms: 320, rise: 60 });
    figures.play('hero', 'give');
    await stage.wait(900);
    hide(stage, 'cake');
    figures.play('hero', 'rest');
  },
  'bull-nearer': bullTo(BULL[2]),
  'bull-nearest': bullTo(BULL[3]),
  'cut-off': async (stage) => {
    const { figures } = stage;
    const home = figures.placeOf('bull')?.x ?? BULL[1];
    figures.mood('hero', 'startled');
    const runs = figures.glide('hero', { x: 1420, y: 890 }, { ms: 800, move: 'run', faces: 'right' });
    await stage.glide('bull', { x: 1660, y: 880 }, { ms: 1050, move: 'run', faces: 'right' });
    await runs;
    figures.face('bull', 0);
    await stage.wait(200);
    const back = figures.glide('hero', { x: 1030, y: 890 }, { ms: 520, move: 'run', faces: 'left' });
    await stage.glide('bull', { x: home, y: 880 }, { ms: 1100, move: 'run', faces: 'left' });
    await back;
    figures.face('bull', 1900);
  },
  jump: async (stage) => {
    stage.figures.face('hero', 1160);
    await stage.move('hero', 'jump');
    await stage.move('hero', 'jump');
  },
  climb: async (stage) => {
    const { figures } = stage;
    figures.face('hero', 1160);
    figures.play('hero', 'hook');
    const at = figures.placeOf('hero') ?? HELD;
    figures.place('hook', { x: at.x + 46, y: at.y - 130 });
    await stage.wait(420);
    figures.play('lady', 'hooked');
    await stage.wait(520);
    // The bull sees his chance, and comes a moment too late.
    const charge = figures.glide('bull', { x: 640, y: 880 }, { ms: 900, move: 'run', faces: 'right' });
    figures.play('hero', 'cling');
    await stage.glide('hero', { ...UP, x: UP.x - 6 }, { ms: 820, move: 'climb', faces: 'right', pace: soft });
    hide(stage, 'hook');
    if (stage.skipped) figures.hurry('bull');
    await charge;
  },
  'tree-wakes': async (stage) => {
    const { figures } = stage;
    figures.play('lady', 'carries');
    figures.mood('lady', 'gracious');
    await stage.wait(700);
    figures.mood('lady', 'outraged');
    figures.mood('hero', 'startled');
    await stage.wait(700);
  },
  'led-away': async (stage) => {
    const { figures } = stage;
    figures.play('hero', 'rest');
    await stage.glide('hero', { x: 1070, y: 892 }, { ms: 360, move: 'jump', pace: falls });
    figures.play('lady', 'rest');
    figures.glide('bailiff', { x: 2100, y: 822 }, { ms: 1700, move: 'walk', faces: 'right' });
    figures.glide('rowan', { x: 2240, y: 850 }, { ms: 1700, move: 'walk', faces: 'right' });
    figures.glide('hero', { x: 1750, y: 896 }, { ms: 1700, move: 'walk', faces: 'right' });
    await stage.wait(1500);
  },

  // The court

  'enters-court': async (stage) => {
    const { figures } = stage;
    figures.place('hero', { x: 200, y: 700 }, 'right');
    await stage.walk('hero', DOCK, 'right');
  },
  'enters-waiting': async (stage) => {
    stage.figures.place('hero', { x: 1810, y: 808 }, 'left');
    await stage.walk('hero', { x: 1700, y: 880 }, 'left');
  },
  door: async (stage) => {
    const [to, faces] =
      stage.state.view === 'court'
        ? ([{ x: 150, y: 690 }, 'left'] as const)
        : ([{ x: 1816, y: 796 }, 'right'] as const);
    await stage.glide('hero', to, { ms: 620, move: 'walk', faces });
  },
  hush: (stage) => stage.wait(500),
  gasp,
  leaf: async (stage) => {
    await stage.move('scales', 'leaf');
  },
  'sallow-leans': async (stage) => {
    stage.figures.face('hero', 0);
    stage.figures.play('sallow', 'lean');
    await stage.wait(500);
  },
  'weighs-paper': async (stage) => {
    const { figures } = stage;
    await weigh(stage);
    await stage.glide('page', PAN, { ms: 900, pace: soft });
    figures.mood('clerk', 'pained');
    await stage.wait(800);
    hide(stage, 'page');
  },
  'weighs-note': async (stage) => {
    const { figures } = stage;
    await weigh(stage);
    await stage.glide('page', { x: PAN.x, y: PAN.y + 14 }, { ms: 200, pace: falls });
    figures.play('scales', 'thump');
    figures.play('clerk', 'drops');
    await stage.wait(1000);
  },
  'reads-note': async (stage) => {
    const { figures } = stage;
    await stage.glide('page', { x: 1226, y: 520 }, { ms: 420, rise: 20, pace: soft });
    figures.mood('clerk', 'reverent');
    await stage.wait(1100);
    await stage.move('bench', 'nod');
    hide(stage, 'page');
  },
  stone: async (stage) => {
    stage.figures.play('scales', 'thump');
    stage.figures.play('bench', 'nod');
    await stage.wait(900);
  },
  chews: async (stage) => {
    const { figures } = stage;
    figures.play('hero', 'reach');
    await stage.wait(400);
    figures.play('hero', 'chew');
    await stage.wait(700);
  },
  'still-chewing': async (stage) => {
    await stage.wait(1500);
    await stage.move('bench', 'nod');
  },
  swallows: async (stage) => {
    stage.figures.play('hero', 'rest');
    await stage.move('hero', 'nod');
  },
  'yawn-goes-round': async (stage) => {
    const { figures } = stage;
    figures.play('hero', 'yawn');
    await stage.wait(1100);
    figures.play('bench', 'yawn');
    await stage.wait(1300);
    figures.play('first', 'yawn');
    await stage.wait(350);
    figures.play('second', 'yawn');
    await stage.wait(350);
    figures.play('clerk', 'yawn');
    figures.play('sallow', 'yawn');
    await stage.wait(300);
    figures.play('sloe', 'yawn');
    figures.play('bailiff', 'yawn');
    await stage.move('judge', 'puff');
  },
  'scales-tip': async (stage) => {
    await stage.move('scales', 'over');
    await gasp(stage);
  },
  'blanket-off': async (stage) => {
    stage.figures.mood('judge', 'open');
    await stage.move('judge', 'unveil');
    await stage.wait(300);
  },
  writes: async (stage) => {
    stage.figures.play('clerk', 'writes');
    await stage.wait(1700);
    stage.figures.play('clerk', 'rest');
  },
  'ten-steps': async (stage) => {
    const { figures } = stage;
    figures.play('hero', 'give');
    await stage.wait(300);
    figures.place('letter', hand(stage));
    await stage.glide('letter', { x: 1786, y: 640 }, { ms: 380, rise: 24, pace: soft });
    await stage.wait(300);
    hide(stage, 'letter');
  },
  curtsy: async (stage) => {
    stage.figures.play('hero', 'bow');
    await stage.move('lady', 'curtsy');
  },
  hired: async (stage) => {
    stage.figures.play('bench', 'nod');
    await stage.move('hero', 'tip');
    await stage.wait(700);
  },

  // The waiting room

  nod: async (stage) => {
    stage.figures.play('hero', 'nod');
    await stage.wait(350);
    await stage.move('rowan', 'nod');
  },
  bow: async (stage) => {
    stage.figures.play('hero', 'bow');
    await stage.wait(450);
    await stage.move('rowan', 'bow');
  },
  'bow-contest': async (stage) => {
    stage.figures.play('hero', 'bow-deep');
    await stage.wait(900);
    await stage.move('rowan', 'goes-down');
    await stage.wait(700);
  },
  dries: async (stage) => {
    stage.figures.mood('sallow', 'dry');
    await stage.wait(700);
  },
  weep: async (stage) => {
    stage.figures.play('hero', 'give');
    await stage.wait(300);
    await stage.move('sallow', 'weep');
  },
  dip: async (stage) => {
    stage.figures.play('hero', 'reach');
    await stage.wait(620);
  },
  'elder-droops': async (stage) => {
    await stage.move('elder', 'droop');
  },
  'elder-yawns': async (stage) => {
    await stage.move('elder', 'long-yawn');
  },
  catches: async (stage) => {
    stage.figures.mood('hero', 'sleepy');
    await stage.move('hero', 'nod');
  },

  // The road

  morning: async (stage) => {
    await stage.move('hero', 'tip');
  },
  chase: async (stage) => {
    const { figures } = stage;
    figures.mood('hero', 'startled');
    figures.glide('hero', { x: 2100, y: 800 }, { ms: 1500, move: 'run', faces: 'right', scale: 0.9 });
    await stage.wait(300);
    await stage.glide('bull', { x: 2300, y: 820 }, { ms: 1600, move: 'run', faces: 'right' });
  },
  running: async (stage) => {
    const { figures } = stage;
    const across = async (y: number, faces: 'left' | 'right', ms: number) => {
      const [from, to] = faces === 'right' ? [-300, 2200] : [2200, -300];
      const back = faces === 'right' ? -480 : 480;
      figures.place('hero', { x: from, y }, faces);
      figures.place('bull', { x: from + back, y: y + 8 }, faces);
      figures.glide('hero', { x: to, y }, { ms, move: 'run', faces });
      await stage.glide('bull', { x: to + back, y: y + 8 }, { ms, move: 'run', faces });
    };
    await across(900, 'right', 1900);
    await stage.wait(300);
    figures.play('rowan', 'point');
    await across(850, 'left', 1900);
    await stage.wait(400);
    figures.play('rowan', 'wave');
    figures.place('hero', { x: -300, y: 900 }, 'right');
    figures.place('bull', { x: -700, y: 908 }, 'right');
    figures.glide('hero', { x: 1040, y: 900 }, { ms: 1200, move: 'run', faces: 'right' });
    await stage.glide('bull', { x: 520, y: 908 }, { ms: 1200, move: 'run', faces: 'right' });
    figures.play('bull', 'paw');
  },
  away: async (stage) => {
    const { figures } = stage;
    figures.glide('hero', { x: 2200, y: 900 }, { ms: 1100, move: 'run', faces: 'right' });
    await stage.wait(200);
    await stage.glide('bull', { x: 2300, y: 908 }, { ms: 1500, move: 'run', faces: 'right' });
    figures.play('rowan', 'wave');
  },
};
