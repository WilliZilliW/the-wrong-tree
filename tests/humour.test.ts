import { describe, expect, it } from 'vitest';
import { explore } from '../src/engine/core/explore';
import { hotspotsFor, perform } from '../src/engine/core/rules';
import { game } from '../src/game/game';
import { answerFor, answerForBoth } from '../src/game/replies';

const all = explore(game, (s) => s.flags.act === 'over', { limit: 400_000 });
const free = all.visited.filter((s) => !s.talk);

describe('jokes', () => {
  it('has an answer of its own for every thing on every other thing', () => {
    const missing = free.flatMap((state) =>
      hotspotsFor(game, state).flatMap((spot) =>
        state.items
          .filter((item) => !spot.use?.[item] && answerFor(state, item, spot.id) === undefined)
          .map((item) => `${state.view}: ${item} on ${spot.id}`),
      ),
    );
    expect([...new Set(missing)]).toEqual([]);
  });

  it('has an answer for every two things that he can carry at once', () => {
    const missing = free.flatMap(({ items }) =>
      items.flatMap((a) => items.filter((b) => a < b && !answerForBoth(a, b)).map((b) => `${a}+${b}`)),
    );
    expect([...new Set(missing)]).toEqual([]);
  });

  it('never tells the same joke in two places', () => {
    const told = new Map<string, Set<string>>();
    for (const state of free)
      for (const spot of hotspotsFor(game, state))
        for (const item of state.items) {
          if (spot.use?.[item]) continue;
          const [first] = perform(game, state, { type: 'use', item, hotspot: spot.id }).effects.flatMap(
            (e) => (e.type === 'say' ? [e.line.text] : []),
          );
          const where = `${state.view}/${spot.id}/${item}`;
          told.set(first ?? '', (told.get(first ?? '') ?? new Set()).add(where));
        }
    expect([...told].filter(([, places]) => places.size > 1).map(([text]) => text)).toEqual([]);
  });

  it('never says that something does not work', () => {
    const banned = /(does not|doesn.t|did not|cannot|can.t|won.t) work|that is no use|nothing happens/i;
    expect([...all.spoken].filter((t) => banned.test(t))).toEqual([]);
  });
});
