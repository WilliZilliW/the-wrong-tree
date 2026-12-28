import type { GameDef } from '../engine/core/types';
import { court, questions } from './court';
import { hints } from './hints';
import { items, papers } from './items';
import { arrest, meadow, opening } from './meadow';
import { combineAnything, useAnything } from './replies';
import { road } from './road';
import { START, type State, type TreeFlags } from './state';
import { constable, elder, sallow, waiting } from './waiting';

export const game: GameDef<TreeFlags> = {
  id: 'the-wrong-tree',
  version: 2,
  start: () => ({ view: 'meadow', variant: 'day', flags: { ...START }, items: ['diploma', 'rope'] }),
  opening,
  hotspots: [...meadow, ...court, ...waiting, ...road],
  items,
  talks: { arrest, elder, constable, sallow, ...papers, ...questions },
  hints,
  marksTried: true,
  // Before version 2 nothing could be tied to the rope.
  migrate: (state, from) => {
    const old = state as State | undefined;
    return from === 1 && old?.flags ? { ...old, flags: { ...old.flags, knot: 'none' } } : undefined;
  },
  useAnything: (turn, item, spot) => useAnything(turn, item, spot.id),
  combineAnything,
  after: (turn, action) => {
    const { act, insulted, anger } = turn.state.flags;
    // The bull comes closer when something is done, and never by a clock.
    if (act === 'meadow' && insulted && anger < 2 && (action.type === 'click' || action.type === 'use')) {
      turn.cue(anger === 0 ? 'bull-nearer' : 'bull-nearest');
      turn.set({ anger: anger + 1 });
    }
  },
};
