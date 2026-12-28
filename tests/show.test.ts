import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { explore } from '../src/engine/core/explore';
import { perform, possibleActions } from '../src/engine/core/rules';
import type { Line } from '../src/engine/core/types';
import { hardToHit } from '../src/engine/view/targets';
import { game } from '../src/game/game';
import { cast } from '../src/show/cast';
import { cues } from '../src/show/cues';
import { icons } from '../src/show/icons';
import { heroMoods, treeMoods } from '../src/show/rigs';

const all = explore(game, (s) => s.flags.act === 'over', { limit: 400_000 });

/** Every line in every state, with the state in which it is said. */
const lines = all.visited.flatMap((state) =>
  possibleActions(game, state).flatMap((action) => {
    let shown = state;
    const said: { line: Line; ids: Map<string, string> }[] = [];
    for (const effect of perform(game, state, action).effects) {
      if (effect.type === 'show') shown = effect.state;
      if (effect.type === 'say' && !effect.line.apart)
        said.push({ line: effect.line, ids: new Map(cast(shown).map((c) => [c.name ?? c.id, c.id])) });
    }
    return said;
  }),
);

const files = (folder: string): string[] =>
  readdirSync(folder, { withFileTypes: true }).flatMap((f) =>
    f.isDirectory() ? files(join(folder, f.name)) : [join(folder, f.name)],
  );

describe('what is seen', () => {
  it('has a show for every cue, and none that is never played', () => {
    expect([...all.cues].sort()).toEqual(Object.keys(cues).sort());
  });

  it('has a face for every feeling', () => {
    const missing = lines.flatMap(({ line }) => {
      const { mood, speaker, others = {} } = line;
      const known = speaker === undefined ? heroMoods : treeMoods;
      return [
        ...(mood && !known[mood] ? [`${speaker ?? 'hero'}: ${mood}`] : []),
        ...Object.entries(others)
          .filter(([id, m]) => !(id === 'hero' ? heroMoods : treeMoods)[m])
          .map(([id, m]) => `${id}: ${m}`),
      ];
    });
    expect([...new Set(missing)]).toEqual([]);
  });

  it('has somebody in the picture for everybody who speaks', () => {
    const absent = lines.flatMap(({ line, ids }) =>
      line.speaker !== undefined && !ids.has(line.speaker) ? [line.speaker] : [],
    );
    // This one is only heard.
    expect([...new Set(absent)]).toEqual(['A voice in the crowd']);
  });

  it('has a picture for everything he can carry', () => {
    expect(Object.keys(icons).sort()).toEqual(Object.keys(game.items).sort());
  });

  it('has hotspots that can be hit', () => {
    expect(hardToHit(game, all.visited)).toEqual([]);
  });

  it('keeps every line short enough to be read', () => {
    const long = lines.map(({ line }) => line.text).filter((t) => t.length > 140);
    expect([...new Set(long)]).toEqual([]);
  });
});

describe('what stays apart', () => {
  it('leaves the engine without a word of this game', () => {
    const words = /climb, nicholas|nicholas climb|lady holm|areca|wrong tree/i;
    const found = files('src/engine').filter(
      (f) =>
        /\.(ts|css|md|mjs)$/.test(f) && !f.includes('node_modules') && words.test(readFileSync(f, 'utf8')),
    );
    expect(found).toEqual([]);
  });

  it('never names the book', () => {
    const shipped = ['index.html', 'README.md', ...files('src').filter((f) => !f.startsWith('src/engine'))];
    const found = shipped.filter((f) => /holberg|klimi|niels klim|subterran/i.test(readFileSync(f, 'utf8')));
    expect(found).toEqual([]);
  });
});
