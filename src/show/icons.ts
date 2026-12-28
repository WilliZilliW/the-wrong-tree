import { bites, type State } from '../game/state';
import { BITES, CAKE, COLOURS } from '../looks/shapes/cake';

/**
 * Small pictures of what he carries. The same in every look for now. Every bite is seen in the picture of the cake.
 */
const INK = '#2a1a14';
const icon = (inside: string): string =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" stroke="${INK}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">${inside}</svg>`,
  )}`;

const page = (inside: string) => `<path d="M24 14 L70 10 L78 84 L30 90 Z" fill="#f4ead0"/>${inside}`;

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
  rope: '<g fill="none"><path d="M22 60 C10 30 50 14 66 30 C84 48 66 78 44 74 C28 70 28 48 46 44 C62 42 64 58 54 60" stroke-width="15"/><path d="M22 60 C10 30 50 14 66 30 C84 48 66 78 44 74 C28 70 28 48 46 44 C62 42 64 58 54 60" stroke="#c79a5c" stroke-width="8"/><path d="M22 60 C24 74 18 82 12 88" stroke-width="15"/><path d="M22 60 C24 74 18 82 12 88" stroke="#c79a5c" stroke-width="8"/></g>',
  hook: '<path d="M14 90 L58 34 L66 40 L22 96 Z" fill="#b98a52"/><path d="M54 40 L70 14 L78 18 L74 34 C84 40 92 30 88 20 L96 18 C102 38 86 54 70 46 L64 48 Z" fill="#8d98a6"/>',
  yawn: '<path d="M50 8 C82 8 94 34 90 56 C86 82 68 94 50 94 C32 94 14 82 10 56 C6 34 18 8 50 8 Z" fill="#f3c9a2"/><ellipse cx="50" cy="60" rx="20" ry="25" fill="#6d1f22"/><path d="M36 76 C42 66 58 66 64 76 C58 88 42 88 36 76 Z" fill="#c9676a" stroke="none"/><path d="M22 34 C28 40 34 40 38 34 M62 34 C66 40 72 40 78 34" fill="none"/>',
  note: '<path d="M10 34 C28 18 72 16 90 30 L84 60 C74 50 66 58 58 52 C46 60 36 50 26 58 C22 56 16 62 14 66 Z" fill="#e9f0ea"/><g fill="#9fd4e8"><path d="M26 66 C32 76 32 84 26 84 C20 84 20 76 26 66 Z"/><path d="M56 62 C64 76 64 86 56 86 C48 86 48 76 56 62 Z"/><path d="M80 68 C85 77 85 83 80 83 C75 83 75 77 80 68 Z"/></g>',
  letter:
    '<path d="M10 26 L90 26 L90 78 L10 78 Z" fill="#f4ead0"/><path d="M10 26 L50 56 L90 26" fill="none"/><circle cx="50" cy="58" r="9" fill="#b0342e"/>',
  satchel:
    '<path d="M24 40 C20 4 80 4 76 40" fill="none" stroke-width="11"/><path d="M24 40 C20 4 80 4 76 40" fill="none" stroke="#8e5a30" stroke-width="5"/><path d="M12 36 L88 36 L84 88 L16 88 Z" fill="#8e5a30"/><path d="M12 36 L88 36 C86 58 66 66 50 66 C34 66 14 58 12 36 Z" fill="#b9804a"/><circle cx="50" cy="62" r="7" fill="#e8c65a"/>',
};

export const icons: Record<string, string | ((state: State) => string)> = {
  ...Object.fromEntries(Object.entries(things).map(([id, inside]) => [id, icon(inside)])),
  cake: (state) => icon(cake(state)),
};
