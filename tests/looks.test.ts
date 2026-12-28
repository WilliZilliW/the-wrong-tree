import { beforeAll, describe, expect, it, vi } from 'vitest';
import { explore } from '../src/engine/core/explore';
import { missingIn } from '../src/engine/core/puppet';
import { perform, possibleActions } from '../src/engine/core/rules';
import type { DrawnPuppet } from '../src/engine/view/figures';
import { game } from '../src/game/game';
import { cast } from '../src/show/cast';

vi.mock('phaser', () => ({ default: { Scene: class {} } }));

/** Enough of a browser for a look to be put together. Nothing is drawn: this is about names, not about beauty. */
class Canvas {
  width = 0;
  height = 0;
  getContext(): unknown {
    const answers: Record<string, unknown> = {
      createImageData: (w: number, h: number) => ({ data: new Uint8ClampedArray(w * h * 4) }),
      createPattern: () => ({ setTransform() {} }),
      createLinearGradient: () => ({ addColorStop() {} }),
      createRadialGradient: () => ({ addColorStop() {} }),
    };
    return new Proxy({}, { get: (_, name) => answers[name as string] ?? (() => {}), set: () => true });
  }
}
const anything = () =>
  class {
    constructor() {
      // biome-ignore lint/correctness/noConstructorReturn: every method gives the same thing back
      return new Proxy({}, { get: (_, name, me) => (name === 'then' ? undefined : () => me) });
    }
  };
Object.assign(globalThis, {
  HTMLCanvasElement: Canvas,
  document: { createElement: () => new Canvas() },
  Path2D: anything(),
  DOMMatrix: anything(),
  Image: class {
    decode = () => Promise.resolve();
  },
});

const { arts } = await import('../src/show/arts');
const { visited } = explore(game, (s) => s.flags.act === 'over', { limit: 400_000 });

/** What the game asks for: which puppets there have to be, and what each of them has to be able to do. */
const wanted = new Map<string, { moods: Set<string>; moves: Set<string> }>();
const want = (puppet: string, mood?: string, move?: string) => {
  const one = wanted.get(puppet) ?? { moods: new Set(), moves: new Set(['rest']) };
  if (mood) one.moods.add(mood);
  if (move) one.moves.add(move);
  wanted.set(puppet, one);
};
for (const state of visited) {
  for (const c of cast(state)) want(c.puppet ?? c.id, c.mood, c.move);
  for (const action of possibleActions(game, state)) {
    let shown = state;
    for (const effect of perform(game, state, action).effects) {
      if (effect.type === 'show') shown = effect.state;
      if (effect.type !== 'say') continue;
      const here = cast(shown);
      const { speaker, mood, move, others = {} } = effect.line;
      const who = here.find((c) => (speaker === undefined ? c.id === 'hero' : c.name === speaker));
      if (who) want(who.puppet ?? who.id, mood, move);
      for (const [id, m] of Object.entries(others)) {
        const other = here.find((c) => c.id === id);
        if (other) want(other.puppet ?? id, m);
      }
    }
  }
}

describe.each(arts.map((art) => [art.look.name, art] as const))('the look "%s"', (_, art) => {
  let puppets: Record<string, DrawnPuppet> = {};
  beforeAll(async () => {
    await art.load?.({} as never, () => {});
    puppets = art.puppets?.() ?? {};
  });

  it('has everybody, with every feeling and every move', () => {
    const missing = [...wanted].flatMap(([id, { moods, moves }]) => {
      const puppet = puppets[id];
      if (!puppet) return [id];
      return [
        ...[...moods].filter((m) => !puppet.moods?.[m]).map((m) => `${id}: mood ${m}`),
        ...[...moves].filter((m) => !puppet.moves[m]).map((m) => `${id}: move ${m}`),
      ];
    });
    expect(missing).toEqual([]);
  });

  it('uses no part and no drawing that does not exist', () => {
    const wrong = Object.entries(puppets).flatMap(([id, puppet]) =>
      missingIn(puppet).map((m) => `${id}: ${m}`),
    );
    expect(wrong).toEqual([]);
  });

  it('has a picture of every place', () => {
    const english = { language: 'en', say: (text: string) => text };
    for (const view of ['meadow', 'court', 'waiting', 'road', 'end']) {
      expect(art.paint({ view } as never, undefined, english)?.passes.picture?.length, view).toBeGreaterThan(
        0,
      );
    }
  });
});
