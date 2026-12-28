import type { Line } from '../engine/core/types';
import { charge } from './court';
import { BAILIFF, LADY, letGo, ROWAN, type Spot, type T, type Talk, tied } from './state';

/** He sets off, and the rope brings him back. */
function tug(turn: T, ...lines: (string | Line)[][]): void {
  turn.cue('tug');
  turn.vary('tug', lines);
}

const TUGS: (string | Line)[][] = [
  [
    { text: 'I run. The rope goes tight, and I am back where I started, lying down.', mood: 'startled' },
    'The other end is under a bull.',
  ],
  ['The rope again. It has all of the bull’s weight and some of his attention.'],
  ['I get exactly as far as the rope does. It is not an ambitious rope.'],
];

export const opening = (turn: T): void => {
  turn.cue('asleep');
  turn.tell(
    'Nicholas Climb, graduate of Copenhagen, went down a hole near Bergen to see how far it went.',
    'It went on for some time.',
  );
  turn.cue('wake');
  turn.say(
    { text: 'I dreamed that our parish clerk was singing.', mood: 'sleepy' },
    { text: 'It was not the clerk.', mood: 'startled' },
  );
  turn.cue('cake-lands');
};

/** The climb, and the end of the meadow. */
function climb(turn: T): void {
  turn.cue('climb');
  letGo(turn, 'hook');
  letGo(turn, 'cake');
  turn.say({ text: 'Up! A graduate always finds a way out of a—', mood: 'smug' });
  turn.cue('tree-wakes');
  turn.tell('The tree opens her eyes.');
  turn.say({ speaker: LADY, text: 'Sir.', mood: 'outraged', others: { hero: 'startled' } });
  turn.set({ hook: 'exhibit', cake: 'exhibit' });
  turn.talk('arrest');
}

export const meadow: Spot[] = [
  {
    id: 'sun',
    view: 'meadow',
    area: { x: 860, y: 140, w: 200, h: 190 },
    label: 'Sun',
    kind: 'look',
    click: (turn) =>
      turn.vary('sun', [
        'The sun is small here and hangs in the middle of everything, like a lamp in a parlour. One wonders who trims it.',
        'It is inside the Earth. So am I. We do not discuss it.',
      ]),
  },
  {
    id: 'land',
    view: 'meadow',
    area: { x: 1460, y: 90, w: 240, h: 230 },
    label: 'Land overhead',
    kind: 'look',
    click: (turn) =>
      turn.vary('land', [
        'The land goes up at the edges and carries on overhead. There are fields up there. Somebody’s cabbages are pointing at me.',
        'If I fell through the ground, what is keeping the cabbages? I was not taught this. I was taught Latin.',
      ]),
  },
  {
    id: 'road',
    view: 'meadow',
    area: { x: 1640, y: 540, w: 280, h: 210 },
    label: 'Road to town',
    kind: 'go',
    click: (turn) => {
      if (tied(turn.state)) return tug(turn, ...TUGS);
      turn.cue('cut-off');
      turn.vary('road', [
        'I run for the road. So does the bull. He knows it better than I do.',
        'A long, straight road, and a bull is at his best on a long, straight road. I need something to climb.',
      ]);
    },
  },
  {
    id: 'trees',
    view: 'meadow',
    area: { x: 1330, y: 330, w: 280, h: 330 },
    label: 'Other trees',
    kind: 'look',
    click: (turn) => {
      turn.cue('trees-step-back');
      turn.vary('trees', [
        'Two more trees. I could have sworn that they were nearer.',
        'They were nearer a moment ago. I must be more tired than I thought.',
        'When I look at them, they look at something else. I must be *very* tired.',
        'I shall not climb a tree that moves away. One has one’s pride.',
      ]);
    },
  },
  {
    id: 'lady',
    view: 'meadow',
    area: { x: 1040, y: 340, w: 240, h: 460 },
    stand: { x: 1030, y: 880, face: 'right' },
    label: 'Nearest tree',
    kind: 'go',
    click: (turn) => {
      if (tied(turn.state)) return tug(turn, ...TUGS);
      turn.cue('jump');
      turn.vary('lady', [
        'It is a small tree, hardly taller than I am. But all its branches point straight up, and I cannot reach a single one.',
        'I have jumped twice. I shall not describe the jumps.',
        'There is a bird’s nest on top, worn a little to one side. The branches begin just above my fingertips.',
      ]);
    },
    use: {
      hook: (turn) => {
        if (!tied(turn.state)) return climb(turn);
        turn.cue('tug');
        turn.say('Hook the branch, pull it down, climb. An excellent plan, and a bull is standing on it.');
      },
      rope: (turn) => {
        if (tied(turn.state)) return tug(turn, ...TUGS);
        turn.say('I throw the rope over a branch. It is tied to me, so I go with it. We both miss.');
      },
    },
  },
  {
    id: 'bull',
    view: 'meadow',
    on: 'bull',
    area: { x: -230, y: -330, w: 460, h: 350 },
    stand: { x: 720, y: 890, face: 'left' },
    label: 'Bull',
    kind: 'act',
    click: (turn) =>
      turn.state.flags.insulted
        ? turn.vary('bull-insulted', [
            'He is no longer only mildly interested.',
            'He has taken the cake personally.',
            'He is choosing a run-up. He is being thorough about it.',
          ])
        : turn.vary('bull', [
            'A bull. He is standing on my rope, and he looks at me the way my landlady did.',
            'He has stopped chewing. I preferred him chewing.',
            'I tried the firm voice. He has a firmer one.',
          ]),
    use: {
      cake: (turn) => {
        if (turn.state.flags.insulted)
          return turn.say('He has had the cake. That is the whole trouble between us.');
        letGo(turn, 'cake');
        turn.cue('bull-eats');
        turn.say(
          'He takes a bite. His jaws close, and stay closed. I know the feeling.',
          'He steps back. He has forgotten the rope. He has forgotten everything but the cake.',
        );
        turn.set({ insulted: true });
        turn.cue('cake-returned');
        turn.give('cake');
        turn.say({
          text: 'And he gives it back. I have never been given anything back so firmly.',
          mood: 'offended',
        });
      },
    },
  },
  {
    id: 'rope-end',
    view: 'meadow',
    when: tied,
    area: { x: 400, y: 790, w: 160, h: 130 },
    label: 'My rope',
    kind: 'act',
    click: (turn) => {
      turn.cue('pull');
      turn.vary('rope-end', [
        'I pull. He looks at the rope, then at me, and puts his weight on it.',
        'The knot will not come undone. Four men of Bergen tied it, and they were paid by the knot.',
        'A knife? At home, on the table. What could anybody want with a knife in a hole?',
      ]);
    },
  },
  {
    id: 'cake',
    view: 'meadow',
    when: (s) => s.flags.cake === 'grass',
    area: { x: 720, y: 880, w: 130, h: 100 },
    stand: { x: 690, y: 890, face: 'right' },
    label: 'Cake',
    kind: 'take',
    click: (turn) => {
      turn.cue('reach-cake');
      turn.set({ cake: 'carried' });
      turn.give('cake');
      turn.say(
        'My cake. It left me on the way down and arrived a little later.',
        'One bite is missing. I stand by the decision to stop there.',
      );
    },
  },
  {
    id: 'hook',
    view: 'meadow',
    when: (s) => s.flags.hook === 'eagle',
    area: { x: 860, y: 640, w: 120, h: 130 },
    stand: { x: 760, y: 860, face: 'right' },
    label: 'Boat-hook',
    kind: 'take',
    click: (turn) => {
      turn.cue('reach-hook');
      turn.set({ hook: 'carried' });
      turn.give('hook');
      turn.say(
        'My boat-hook. On the way down I let go of my hat, my lantern and several opinions, but never of this.',
      );
    },
  },
  {
    id: 'eagle',
    view: 'meadow',
    area: { x: 790, y: 775, w: 220, h: 100 },
    stand: { x: 730, y: 860, face: 'right' },
    label: 'Eagle',
    kind: 'look',
    click: (turn) =>
      turn.vary('eagle', [
        'It broke my fall. I regret to say that this was mutual.',
        'We met on the way down. It took me for prey, and I took it for a mattress.',
        'It attacked me in mid-air and lost. I shall be telling it in that order.',
      ]),
  },
  {
    id: 'me',
    view: 'meadow',
    on: 'hero',
    area: { x: -70, y: -350, w: 140, h: 350 },
    label: 'Myself',
    kind: 'look',
    click: (turn) =>
      tied(turn.state)
        ? turn.vary('me-tied', [
            'Nicholas Climb, graduate of Copenhagen. Nothing is broken, apart from the eagle.',
            'There is a rope round my waist. It was meant to bring me home.',
          ])
        : turn.vary('me-free', [
            'Free as a bird. Not that bird.',
            'I have subdued a bull with pastry. That goes into the memoirs.',
          ]),
    use: {
      cake: (turn) => turn.say('One bite was enough. My jaws were stuck together until my lantern went out.'),
    },
  },
];

export const arrest: Talk = {
  start: 'up',
  nodes: {
    up: {
      lines: [{ speaker: LADY, text: 'We have not been introduced.', mood: 'outraged' }],
      options: [
        {
          text: 'Climb. Nicholas Climb.',
          run: (turn) => turn.say({ speaker: 'A voice in the crowd', text: 'He says it quite openly!' }),
          next: 'bailiff',
        },
        {
          text: 'You can talk!',
          run: (turn) =>
            turn.say({
              speaker: LADY,
              text: 'And you can climb. One of us is going to regret it.',
              mood: 'frosty',
            }),
          next: 'bailiff',
        },
        {
          text: 'Madam, there was a bull.',
          run: (turn) =>
            turn.say({
              speaker: LADY,
              text: 'There is always a bull, sir. One sends in one’s card and waits.',
              mood: 'frosty',
            }),
          next: 'bailiff',
        },
      ],
    },
    bailiff: {
      lines: [
        { speaker: BAILIFF, text: 'My dear, there is something in your branches.', mood: 'shocked' },
        { speaker: LADY, text: 'It is a stranger, Holm. A *complete* one.', mood: 'outraged' },
        {
          speaker: BAILIFF,
          text: 'Then in the name of the law, and after due consideration, I hereby…',
          mood: 'grave',
        },
        {
          speaker: ROWAN,
          text: 'He means that you are under arrest, sir. For climbing a lady without an introduction.',
          mood: 'official',
        },
      ],
      options: [
        {
          text: 'I can explain.',
          run: (turn) => {
            turn.say({
              speaker: ROWAN,
              text: 'I should be careful with that, sir. It is a very tidy court.',
              mood: 'official',
            });
            toCourt(turn);
          },
        },
        {
          text: 'Then introduce us!',
          run: (turn) => {
            turn.say({ speaker: LADY, text: '*Now* he thinks of it.', mood: 'frosty' });
            toCourt(turn);
          },
        },
        {
          text: 'I was only passing.',
          run: (turn) => {
            turn.say({ speaker: ROWAN, text: 'Upwards, sir?', mood: 'official' });
            toCourt(turn);
          },
        },
      ],
    },
  },
};

function toCourt(turn: T): void {
  turn.cue('led-away');
  turn.set({ act: 'trial' });
  turn.go({ view: 'court' });
  turn.cue('enters-court');
  charge(turn);
}
