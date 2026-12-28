import { bites, isRoped, type State } from '../game/state';
import { BITES, CAKE, COLOURS } from '../looks/shapes/cake';

/**
 * Small pictures of what he carries. The same in every look for now. What has been done to a thing is seen in its
 * picture: every bite in the cake, and what the rope is tied to.
 */
const INK = '#2a1a14';
const icon = (inside: string): string =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" stroke="${INK}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">${inside}</svg>`,
  )}`;

const page = (inside: string) => `<path d="M24 14 L70 10 L78 84 L30 90 Z" fill="#f4ead0"/>${inside}`;

/** A piece of rope along a line. */
const strand = (d: string, wide = 1): string =>
  `<g fill="none"><path d="${d}" stroke-width="${15 * wide}"/><path d="${d}" stroke="#c79a5c" stroke-width="${8 * wide}"/></g>`;
const knot = (x: number, y: number): string => `<circle cx="${x}" cy="${y}" r="7.500" fill="#c79a5c"/>`;

/** The page rolled up. */
const roll = (inside: string): string =>
  `<g transform="rotate(-24 50 50)"><path d="M12 36 L84 36 C92 36 92 64 84 64 L12 64 C4 64 4 36 12 36 Z" fill="#f4ead0"/><path d="M84 36 C76 36 76 64 84 64 M84 43 C80 43 80 57 84 57" fill="none"/>${inside}</g>`;
const ROLLED = `${strand('M43 34 C50 42 54 54 55 68', 0.9)}${strand('M52 58 C64 74 74 72 94 90', 0.9)}${knot(52, 57)}`;
const LATIN = roll(
  '<path d="M20 45 L38 45 M20 55 L38 55" fill="none"/><circle cx="28" cy="67" r="8" fill="#b0342e"/>',
);

function cake(state: State): string {
  const taken = BITES.slice(0, bites(state) - 1);
  const dots = (all: readonly (readonly [number, number])[], r: number): string =>
    `<g fill="${COLOURS.raisin}" stroke="none">${all.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g>`;
  const whole = `<path d="${CAKE.side}" fill="${COLOURS.side}"/><path d="${CAKE.top}" fill="${COLOURS.top}"/>${dots(CAKE.raisins, 5)}`;
  const mask = `<mask id="left"><rect width="124" height="100" fill="#fff" stroke="none"/>${taken.map(({ gone }) => `<path d="${gone}" fill="#000" stroke="none"/>`).join('')}</mask>`;
  const inside = taken.map(
    (bite) =>
      bite.inside.map(({ d, colour }) => `<path d="${d}" fill="${colour}"/>`).join('') +
      dots(bite.crumbs, 3.6),
  );
  return `<g transform="translate(-1 11) scale(.82)" stroke-width="5">${mask}<g mask="url(#left)">${whole}</g>${inside.join('')}</g>`;
}

const things = {
  diploma: page(
    '<path d="M36 28 L64 25 M34 42 L68 38 M36 52 L69 49 M37 62 L60 60" fill="none"/><circle cx="62" cy="74" r="8" fill="#b0342e"/>',
  ),
  blank: page('<path d="M30 90 L42 76 L44 89 Z" fill="#d9c9a0"/>'),
  hook: '<path d="M14 90 L58 34 L66 40 L22 96 Z" fill="#b98a52"/><path d="M54 40 L70 14 L78 18 L74 34 C84 40 92 30 88 20 L96 18 C102 38 86 54 70 46 L64 48 Z" fill="#8d98a6"/>',
  yawn: '<path d="M50 8 C82 8 94 34 90 56 C86 82 68 94 50 94 C32 94 14 82 10 56 C6 34 18 8 50 8 Z" fill="#f3c9a2"/><ellipse cx="50" cy="60" rx="20" ry="25" fill="#6d1f22"/><path d="M36 76 C42 66 58 66 64 76 C58 88 42 88 36 76 Z" fill="#c9676a" stroke="none"/><path d="M22 34 C28 40 34 40 38 34 M62 34 C66 40 72 40 78 34" fill="none"/>',
  note: '<path d="M10 34 C28 18 72 16 90 30 L84 60 C74 50 66 58 58 52 C46 60 36 50 26 58 C22 56 16 62 14 66 Z" fill="#e9f0ea"/><g fill="#9fd4e8"><path d="M26 66 C32 76 32 84 26 84 C20 84 20 76 26 66 Z"/><path d="M56 62 C64 76 64 86 56 86 C48 86 48 76 56 62 Z"/><path d="M80 68 C85 77 85 83 80 83 C75 83 75 77 80 68 Z"/></g>',
  letter:
    '<path d="M10 26 L90 26 L90 78 L10 78 Z" fill="#f4ead0"/><path d="M10 26 L50 56 L90 26" fill="none"/><circle cx="50" cy="58" r="9" fill="#b0342e"/>',
  satchel:
    '<path d="M24 40 C20 4 80 4 76 40" fill="none" stroke-width="11"/><path d="M24 40 C20 4 80 4 76 40" fill="none" stroke="#8e5a30" stroke-width="5"/><path d="M12 36 L88 36 L84 88 L16 88 Z" fill="#8e5a30"/><path d="M12 36 L88 36 C86 58 66 66 50 66 C34 66 14 58 12 36 Z" fill="#b9804a"/><circle cx="50" cy="62" r="7" fill="#e8c65a"/>',
};

/** Things as they look with the rope round them. */
const roped = {
  cake: (state: State): string =>
    `${cake(state)}${strand('M62 20 C68 34 68 46 64 78', 0.8)}${strand('M66 50 C76 62 82 74 98 94', 0.8)}${knot(66, 50)}`,
  diploma: (): string => `${LATIN}${ROLLED}`,
  blank: (): string => `${roll('')}${ROLLED}`,
  hook: (): string =>
    `${things.hook}${strand('M30 58 L46 70 M24 66 L40 78', 0.7)}${strand('M42 74 C56 88 70 72 96 92', 0.8)}${knot(41, 73)}`,
  note: (): string =>
    `${things.note}${strand('M50 20 C46 32 48 44 50 56', 0.8)}${strand('M49 40 C62 60 76 62 96 92', 0.8)}${knot(49, 39)}`,
  satchel: (): string =>
    `${things.satchel}${strand('M14 74 C38 82 62 82 86 74', 0.8)}${strand('M58 79 C70 90 82 86 96 96', 0.8)}${knot(57, 79)}`,
};

const COIL = 'M22 60 C10 30 50 14 66 30 C84 48 66 78 44 74 C28 70 28 48 46 44 C62 42 64 58 54 60';

/** What is at the end of it, small. The page is there as it looks at the moment. */
function atTheEnd(state: State): string | undefined {
  const { knot: held } = state.flags;
  if (held === 'none') return undefined;
  if (held === 'cake') return cake(state);
  if (held !== 'page') return things[held];
  return state.items.includes('note') ? things.note : state.items.includes('blank') ? roll('') : LATIN;
}

function rope(state: State): string {
  const thing = atTheEnd(state);
  if (thing === undefined) return `${strand(COIL)}${strand('M22 60 C24 74 18 82 12 88')}`;
  return `<g transform="translate(-6 -10) scale(.84)">${strand(COIL)}</g>${strand(`M12 40 C10 66 22 84 ${state.flags.knot === 'hook' ? 68 : 58} 74`, 0.84)}<g transform="translate(46 44) scale(.54)" stroke-width="6">${thing}</g>`;
}

const either =
  (item: keyof typeof roped, plain: (state: State) => string) =>
  (state: State): string =>
    icon(isRoped(state, item) ? roped[item](state) : plain(state));

export const icons: Record<string, string | ((state: State) => string)> = {
  diploma: either('diploma', () => things.diploma),
  blank: either('blank', () => things.blank),
  rope: (state) => icon(rope(state)),
  cake: either('cake', cake),
  hook: either('hook', () => things.hook),
  yawn: icon(things.yawn),
  note: either('note', () => things.note),
  letter: icon(things.letter),
  satchel: either('satchel', () => things.satchel),
};
