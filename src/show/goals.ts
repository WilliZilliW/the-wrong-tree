import type { Goal } from '../engine/play';
import type { State } from '../game/state';

/** What he is trying to do. Written the way he would put it to a friend, and never as a hint. */
export function goals({ flags, view }: State): Goal[] {
  const { act, heard, stones } = flags;
  const list: Goal[] = [
    { text: 'Get away from the bull', done: act !== 'meadow' || flags.hook === 'exhibit' },
  ];
  if (act === 'meadow') return list;
  list.push({
    text: heard ? 'Answer three questions, but not at once' : 'Explain myself to the court',
    done: act !== 'trial',
    steps: heard
      ? [
          { text: 'My name', done: stones > 0 },
          { text: 'Why I climbed Lady Holm', done: stones > 1 },
          { text: 'Whether we had been introduced', done: stones > 2 },
        ].slice(0, stones + 1)
      : [],
  });
  if (act !== 'trial')
    list.push({ text: 'Be introduced to Lady Holm before Thursday', done: act !== 'acquitted' });
  if (act === 'hired' || act === 'over')
    list.push({ text: 'Get the post out of town', done: act === 'over' || view === 'end' });
  return list;
}
