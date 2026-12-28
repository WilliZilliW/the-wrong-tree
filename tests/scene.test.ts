import { describe, expect, it } from 'vitest';
import { explore } from '../src/engine/core/explore';
import { newGame, perform, possibleActions, talkOptions } from '../src/engine/core/rules';
import type { Action, GameState } from '../src/engine/core/types';
import { game } from '../src/game/game';
import { bites, type TreeFlags } from '../src/game/state';

type S = GameState<TreeFlags>;
const click = (hotspot: string): Action => ({ type: 'click', hotspot });
const use = (item: string, hotspot: string): Action => ({ type: 'use', item, hotspot });
const say = (text: string) => ({ say: text });
type Step = Action | { say: string };

function play(steps: Step[], from?: S): { state: S; said: string[]; cues: string[] } {
  let state = from ?? newGame(game).state;
  const said: string[] = [];
  const cues: string[] = [];
  for (const step of steps) {
    let action: Action;
    if ('say' in step) {
      const option = talkOptions(game, state).findIndex((o) => String(o.text).startsWith(step.say));
      if (option < 0)
        throw new Error(`Cannot say ${step.say}: ${talkOptions(game, state).map((o) => o.text)}`);
      action = { type: 'choose', option };
    } else action = step;
    const result = perform(game, state, action);
    state = result.state;
    for (const e of result.effects) {
      if (e.type === 'say') said.push(`${e.line.speaker ?? '-'}: ${e.line.text}`);
      if (e.type === 'cue') cues.push(e.name);
    }
  }
  return { state, said, cues };
}

const toCourt: Step[] = [
  click('cake'),
  click('hook'),
  use('cake', 'bull'),
  use('hook', 'lady'),
  say('Climb.'),
  say('I can explain'),
];
const yawn: Step[] = [
  click('elder'),
  say('Shall I tell you how'),
  say('I fell'),
  say('Then I was a comet'),
  say('Then I fought'),
];
const cake: Step[] = [click('constable'), say('[Show'), say('[Bow until'), click('exhibit-cake')];
const note: Step[] = [{ type: 'look', item: 'diploma' }, say('[Turn'), use('blank', 'sallow')];
const ways: Record<string, [Step[], Step]> = {
  yawn: [yawn, use('yawn', 'judge')],
  cake: [cake, use('cake', 'me')],
  note: [note, use('note', 'clerk')],
};

describe('the opening scene', () => {
  it('is played from the bull to the post in every order of the three ways to be slow', () => {
    const names = Object.keys(ways);
    for (const a of names)
      for (const b of names)
        for (const c of names) {
          if (new Set([a, b, c]).size < 3) continue;
          const steps = [a, b, c].flatMap((name): Step[] => {
            const [get, spend] = ways[name] as [Step[], Step];
            return [click('exit'), ...get, click('court-door'), spend, say('[Say nothing.]')];
          });
          const { state } = play([
            ...toCourt,
            say('Climb'),
            say('One moment'),
            ...steps,
            use('letter', 'lady'),
            click('road'),
          ]);
          expect(state.flags.act).toBe('over');
          expect(state.items.sort()).toEqual(['hook', 'rope', 'satchel']);
        }
  });

  it('has no dead end and no silence, whatever the player does', () => {
    const all = explore(game, (s) => s.flags.act === 'over', { limit: 400_000 });
    expect(all.deadEnds).toEqual([]);
    expect(all.silent.map((s) => s.action)).toEqual([]);
  });

  it('never takes a quick answer', () => {
    let { state } = play(toCourt);
    for (let i = 0; i < 40; i++) {
      state = state.talk
        ? perform(game, state, { type: 'choose', option: i % 4 }).state
        : play([state.view === 'waiting' ? click('court-door') : click('judge')], state).state;
    }
    expect(state.flags.stones).toBe(0);
  });

  it('gives the cake back with one bite more every time somebody has had it', () => {
    const start = play([click('cake')]);
    expect(bites(start.state)).toBe(1);
    const after = play([use('cake', 'bull')], start.state);
    expect([bites(after.state), after.state.items.includes('cake')]).toEqual([2, true]);
    expect(bites(play(toCourt).state)).toBe(3);
  });

  it('uses two carried things on each other only if they are meant for it', () => {
    // No puzzle of the opening scene is solved in the pocket. A pair that is meant to be is added here by name.
    const meant: string[] = [];
    const { visited } = explore(game, (s) => s.flags.act === 'over', { limit: 400_000 });
    const pairs = visited.flatMap((s) =>
      possibleActions(game, s).flatMap((a) =>
        a.type === 'combine' ? [[a.item, a.on].sort().join('+')] : [],
      ),
    );
    expect([...new Set(pairs)].sort()).toEqual(meant);
  });
});
