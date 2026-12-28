import { ROWAN, type Spot, type T } from './state';

/** The same meadow, with a cap on. */
export const road: Spot[] = [
  {
    id: 'sun',
    view: 'road',
    area: { x: 860, y: 70, w: 200, h: 190 },
    label: 'Sun',
    kind: 'look',
    click: (turn) => turn.say('It has not moved since yesterday. A public servant to the core.'),
  },
  {
    id: 'empty-place',
    view: 'road',
    area: { x: 1040, y: 600, w: 240, h: 240 },
    stand: { x: 1000, y: 860, face: 'right' },
    label: 'Empty place',
    kind: 'look',
    click: (turn) => turn.say('A lady stood here. The grass has not got over it.'),
  },
  {
    id: 'eagle-place',
    view: 'road',
    area: { x: 790, y: 760, w: 220, h: 110 },
    stand: { x: 730, y: 870, face: 'right' },
    label: 'Flattened grass',
    kind: 'look',
    click: (turn) => turn.say('Here lay an eagle. Mr Yew has sent it a summons. In eleven copies.'),
  },
  {
    id: 'bull',
    view: 'road',
    on: 'bull',
    area: { x: -230, y: -330, w: 460, h: 350 },
    stand: { x: 720, y: 890, face: 'left' },
    label: 'Bull',
    kind: 'act',
    click: (turn) =>
      turn.vary('bull-road', [
        'He remembers the cake. One can see him remembering it.',
        'I raise my cap to him. He takes that personally as well.',
      ]),
  },
  {
    id: 'road',
    view: 'road',
    area: { x: 1640, y: 540, w: 280, h: 210 },
    label: 'The road',
    kind: 'go',
    click: chase,
  },
  {
    id: 'me',
    view: 'road',
    on: 'hero',
    area: { x: -70, y: -350, w: 140, h: 350 },
    label: 'Myself',
    kind: 'look',
    click: (turn) =>
      turn.vary('me-road', [
        'Nicholas Climb, graduate of Copenhagen, royal and imperial postal service. The cap says so. The cap is a little large.',
        'The head came along. It had no other plans.',
      ]),
  },
  {
    id: 'signpost',
    view: 'end',
    area: { x: 1330, y: 330, w: 260, h: 400 },
    label: 'Signpost',
    kind: 'look',
    click: (turn) =>
      turn.vary('signpost', [
        '“To the Other Lands. Those in a hurry are asked to begin earlier.”',
        'I am not running away. I am delivering, and the bull has asked to come along.',
        'This is as far as the story goes for now. The post goes on.',
      ]),
  },
  {
    id: 'rowan',
    view: 'end',
    area: { x: 170, y: 440, w: 200, h: 380 },
    label: 'Constable Rowan',
    kind: 'act',
    click: (turn) =>
      turn.vary('rowan-end', [
        { speaker: ROWAN, text: 'He went that way, sir. And then that way. And then that way again.' },
        {
          speaker: ROWAN,
          text: 'We shall miss him, sir. We have started already. One should not leave it to the last minute.',
          mood: 'official',
        },
      ]),
  },
];

function chase(turn: T): void {
  turn.cue('chase');
  turn.set({ act: 'over' });
  turn.go({ view: 'end' });
  turn.cue('running');
  turn.say(
    {
      speaker: ROWAN,
      text: 'Hold the post, sir! No, on second thoughts, *do not* hold it!',
      mood: 'alarmed',
    },
    {
      text: 'They said that my head was too quick. They had not seen it try to keep up with my legs.',
      mood: 'proud',
    },
  );
  turn.cue('away');
  turn.tell('Here ends the opening scene.');
}
