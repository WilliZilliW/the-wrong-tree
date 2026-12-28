import type { ItemDef } from '../engine/core/types';
import { bites, isRoped, type Knot, type State, type Talk, type TreeFlags, tied } from './state';

/** What the rope holds is called so, and looks so. */
const roped =
  (item: string, name: string) =>
  (state: State): string =>
    isRoped(state, item) ? `roped ${name}` : name;

const ON_THE_ROPE: Record<Exclude<Knot, 'none'>, string> = {
  cake: 'One end is tied round me, and the other round a cake. We are all in the same boat.',
  hook: 'One end is tied round me, and the other round a hook. All that is missing is a fish with patience.',
  page: 'One end is tied round me, and the other round my education. I have never held on to it so firmly.',
  satchel: 'One end is tied round me, and the other round the post. If I run, it will have to come along.',
};

export const items: Record<string, ItemDef<TreeFlags>> = {
  diploma: {
    name: roped('diploma', 'diploma'),
    look: (turn) => turn.talk('diploma'),
  },
  blank: {
    name: roped('blank', 'diploma, blank side up'),
    look: (turn) => turn.talk('blank'),
  },
  rope: {
    name: 'rope',
    look: (turn) =>
      tied(turn.state)
        ? turn.vary('rope-tied', [
            'One end is tied round me. The other end is under a bull.',
            'Four men of Bergen tied the knot, and they were paid by the knot.',
          ])
        : turn.state.flags.knot !== 'none'
          ? turn.say(ON_THE_ROPE[turn.state.flags.knot])
          : turn.vary('rope-free', [
              'It is still tied round me. They take it for a tail, and I have stopped correcting them.',
              'It was to bring me home. It has come along instead.',
            ]),
  },
  cake: {
    name: roped('cake', 'cake'),
    look: (turn) => {
      const by = bites(turn.state);
      if (by === 2)
        return turn.vary('cake-bull', [
          'Two bites are missing now. Mine is the one with the manners.',
          'It has survived the Earth, a graduate and a bull. It looks less shaken than two of us.',
        ]);
      if (by === 3)
        return turn.vary('cake-expert', [
          'Three bites now. Mine, the bull’s, and a very small one with straight edges. That was the expert.',
          'Three of us have tasted it. None of us said much afterwards.',
        ]);
      turn.vary('cake', [
        'Dense, grey and home-made. I took one bite at the edge of the hole, and could not open my mouth until my lantern went out.',
        'It has fallen through the Earth without losing a crumb.',
      ]);
    },
  },
  hook: {
    name: roped('hook', 'boat-hook'),
    look: (turn) =>
      turn.vary('hook', [
        'A long pole with a hook at the end, for pulling things nearer that would rather not come.',
        'It was meant for boats. I have not met one yet, but the day is young.',
      ]),
  },
  yawn: {
    name: 'yawn',
    look: (turn) =>
      turn.vary('yawn', [
        { text: 'A large one, hardly used. My teeth are only just closed on it.', mood: 'sleepy' },
        { text: 'It belongs in front of an audience. A dignified one.', mood: 'sleepy' },
      ]),
  },
  note: {
    name: roped('note', 'weighty note'),
    look: (turn) =>
      turn.say('It says nothing at all, and it needs both hands. I have never written anything better.'),
  },
  letter: {
    name: 'letter of introduction',
    look: (turn) =>
      turn.say('“To Lady Holm. This is Mr Climb.” It is due on Thursday. The address is ten steps away.'),
  },
  satchel: {
    name: roped('satchel', 'satchel'),
    look: (turn) =>
      turn.vary('satchel', [
        'Eleven letters, all of them the same. The top one is for a country that I have not insulted yet.',
        'It is stamped “Without haste”. Somebody has crossed that out.',
      ]),
  },
};

/** Two sides of a page. */
export const papers: Record<string, Talk> = {
  diploma: {
    start: 'front',
    nodes: {
      front: {
        lines: [{ text: 'My diploma from Copenhagen. One side is Latin.' }],
        options: [
          {
            text: '[Read it.]',
            run: (turn) =>
              turn.say({
                text: '“*Nicolaus*, swift of mind and swifter of tongue.” I have always been proud of that line.',
                mood: 'proud',
              }),
            next: 'again',
          },
          {
            text: '[Turn it over.]',
            run: (turn) => {
              turn.drop('diploma');
              turn.give('blank');
              turn.say('The other side is blank. It is the side I had most to do with.');
            },
          },
          { text: '[Put it away.]', run: (turn) => turn.say('Next to my heart. It is stiff there now.') },
        ],
      },
    },
  },
  blank: {
    start: 'back',
    nodes: {
      back: {
        lines: [{ text: 'The back of my diploma. Not a word on it.' }],
        options: [
          {
            text: '[Turn it over.]',
            run: (turn) => {
              turn.drop('blank');
              turn.give('diploma');
              turn.say('Latin again. One feels the draught of learning.');
            },
          },
          { text: '[Keep it like this.]', run: (turn) => turn.say('It gives nothing away.') },
        ],
      },
    },
  },
};
const front = papers.diploma?.nodes.front;
if (papers.diploma && front) papers.diploma.nodes.again = { lines: [], options: front.options };
