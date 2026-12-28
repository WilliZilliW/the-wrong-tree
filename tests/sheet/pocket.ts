import { items } from '../../src/game/items';
import { START, type State } from '../../src/game/state';
import { icons } from '../../src/show/icons';

/** Everything that can be in the pocket, in every state that is seen in it. Open it with `npm run dev`, /tests/sheet/pocket.html. */
const state = (flags: Partial<State['flags']>): State =>
  ({ view: 'waiting', items: [], flags: { ...START, ...flags } }) as unknown as State;

function row(title: string, cells: [string, State][]): void {
  const line = document.createElement('div');
  line.append(title);
  for (const [id, now] of cells) {
    const icon = icons[id];
    const name = items[id]?.name;
    const img = document.createElement('img');
    img.src = typeof icon === 'function' ? icon(now) : (icon ?? '');
    img.title = typeof name === 'function' ? name(now) : (name ?? '');
    img.style.cssText =
      'width:150px;height:150px;margin:6px;border:2px solid #776;border-radius:12px;vertical-align:middle;background:#1c1411';
    line.append(img);
  }
  document.body.append(line);
}

row(
  'plain ',
  Object.keys(icons).map((id) => [id, state({})]),
);
row('bites ', [
  ['cake', state({})],
  ['cake', state({ insulted: true })],
  ['cake', state({ insulted: true, act: 'trial' })],
]);
