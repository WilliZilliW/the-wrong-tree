import { soundCredits } from '../engine/core/recordings';
import { type MadeSound, soundsOf } from '../engine/core/sound-plan';
import type { Presentation, Stage } from '../engine/play';
import type { TreeFlags } from '../game/state';
import made from './sounds.json';

type Show = Presentation<TreeFlags>;

const all = made as Record<string, MadeSound>;

/** Recordings, chosen in `art/sounds.ts`. */
export const sounds = soundsOf(all, `${import.meta.env.BASE_URL}sounds/`);
export const makers = soundCredits(all);

const OUTSIDE = ['meadow', 'road', 'end'];
/** `creak-1` and `creak-2` are both a creak. */
type Kind<N> = N extends `${infer K}-${number}` ? K : N;
type Sound = Kind<keyof typeof made>;
const kindsOf = (name: Sound) =>
  Object.keys(all).filter((one) => one === name || one.replace(/-\d+$/, '') === name);
/** How often each sound has been heard, so that the next one is always another recording of it. */
const heard = new Map<Sound, number>();
const GRASS = kindsOf('grass');
const BOARDS = kindsOf('boards');
const HOOVES = kindsOf('hoof');

/** What lies under everything. The court is heard through the door of the waiting room, and it is not in a hurry. */
export const loops: Show['loops'] = ({ view }) =>
  OUTSIDE.includes(view)
    ? { blackbird: 0.6, leaves: 0.5 }
    : view === 'waiting'
      ? { murmur: 0.35 }
      : { murmur: 0.2 };

/** Music comes where a part begins. In the meadow there is only the bull, until he has something to say. */
export const music: Show['music'] = ({ view, flags }) => {
  if (flags.act === 'meadow') return flags.insulted ? { name: 'village', gain: 0.8 } : undefined;
  if (view === 'court') return { name: 'court', gain: 0.55, goesOn: true };
  if (flags.act === 'hired' || flags.act === 'over') return { name: 'lively', gain: 0.9 };
  return undefined;
};

/** Trees do not lift their feet, so nobody hears them walk. */
export const steps: Show['steps'] = ({ view }, _, figure) => {
  if (figure === 'bull') return HOOVES;
  if (figure !== 'hero') return undefined;
  return OUTSIDE.includes(view) ? GRASS : BOARDS;
};

/** Heard where it happens: `where` is a figure, or how far to the right. `high` is how much higher than the recording. */
export function hear(
  stage: Stage<TreeFlags>,
  name: Sound,
  where: string | number = 960,
  { loud = 1, high = 1, after = 0 } = {},
): void {
  const x = typeof where === 'number' ? where : (stage.figures.placeOf(where)?.x ?? 960);
  const pan = Math.min(Math.max((x / 960 - 1) * 0.7, -1), 1);
  const kinds = kindsOf(name);
  const before = heard.get(name) ?? 0;
  heard.set(name, before + 1);
  stage.sound.play(kinds[before % kinds.length] ?? name, {
    gain: loud,
    pan,
    rate: high,
    delay: after / 1000,
  });
}
