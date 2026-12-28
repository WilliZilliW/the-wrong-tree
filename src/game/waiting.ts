import type { Line, TalkNode, TalkOption } from '../engine/core/types';
import { ELDER, JUDGE, ROWAN, SALLOW, type Spot, type T, type Talk, type TreeFlags } from './state';

/** Mr Sallow reads the page that says nothing, and it is wet through. */
function moved(turn: T): void {
  turn.cue('weep');
  turn.say('He reads the blank side slowly, to the end. Then he starts again at the top.', {
    speaker: SALLOW,
    text: 'Such *restraint*, Mr Climb. Not one word too many.',
    mood: 'weeping-hard',
  });
  soaked(
    turn,
    'He weeps on it until it hangs down on both sides of my hand. It must weigh as much as a small dog.',
  );
}

function soaked(turn: T, last: string): void {
  turn.drop('blank');
  turn.give('note');
  turn.set({ note: 'wet', metPaper: true });
  turn.say(last);
}

/** On the way in or out through the court's own door. */
export const arriveWaiting = (turn: T): void => {
  turn.cue('enters-waiting');
  turn.vary('arrive-waiting', [
    [
      {
        speaker: ROWAN,
        text: 'You will wait here until you are ripe, sir. There is a bench. It is taken.',
        mood: 'official',
      },
    ],
    'The waiting room. Nothing has happened here since I left. They seem proud of it.',
    'The waiting room again. I am beginning to recognise the silence.',
  ]);
};

const bowedDown = (s: { flags: { bowed: boolean } }) => s.flags.bowed;

export const waiting: Spot[] = [
  {
    id: 'gentlemen',
    view: 'waiting',
    area: { x: 40, y: 400, w: 330, h: 400 },
    stand: { x: 430, y: 850, face: 'left' },
    label: 'Two gentlemen in the doorway',
    kind: 'look',
    click: (turn) =>
      turn.vary('gentlemen', [
        'They have been bowing since Tuesday. Neither wishes to be the one who stopped being polite.',
        [
          { speaker: 'Mr Beech', text: 'After you, sir.' },
          { speaker: 'Mr Birch', text: 'I would not dream of it.' },
          'They have both been dreaming of it since Tuesday.',
        ],
        'The way out is behind them. One would have to interrupt.',
      ]),
  },
  {
    id: 'notice-hurry',
    view: 'waiting',
    area: { x: 440, y: 190, w: 150, h: 190 },
    stand: { x: 520, y: 800 },
    label: 'Notice',
    kind: 'look',
    click: (turn) =>
      turn.say('“Persons in a hurry are asked to wait in the other room. There is no other room.”'),
  },
  {
    id: 'notice-bow',
    view: 'waiting',
    area: { x: 610, y: 190, w: 150, h: 190 },
    stand: { x: 680, y: 800 },
    label: 'Notice about bowing',
    kind: 'look',
    click: (turn) =>
      turn.say(
        '“A bow is answered with a deeper bow. Whoever rises first is no gentleman.”',
        'Underneath, in another hand: “The management has been down since spring.”',
      ),
  },
  {
    id: 'notice-lost',
    view: 'waiting',
    area: { x: 780, y: 190, w: 150, h: 190 },
    stand: { x: 850, y: 800 },
    label: 'Small notice',
    kind: 'look',
    click: (turn) => turn.say('“Lost: one afternoon. The finder may keep it.”'),
  },
  {
    id: 'clock',
    view: 'waiting',
    area: { x: 1000, y: 150, w: 170, h: 230 },
    label: 'Clock',
    kind: 'look',
    click: (turn) =>
      turn.vary('clock', [
        'It has stopped, out of consideration.',
        'It has one hand, and that one is pointing at a chair.',
      ]),
  },
  {
    id: 'elder',
    view: 'waiting',
    area: { x: 640, y: 430, w: 230, h: 330 },
    stand: { x: 930, y: 840, face: 'left' },
    label: 'Old gentleman on the bench',
    kind: 'act',
    click: (turn) => {
      turn.set({ metElder: true });
      if (turn.state.flags.yawn === 'none') return turn.talk('elder');
      turn.vary('elder-asleep', [
        'He is fast asleep. I have bored a man with my life. It is not a common gift.',
        'Volume four has slipped to the floor. He never reached the part where the stone is looked at.',
      ]);
    },
  },
  {
    id: 'sallow',
    view: 'waiting',
    area: { x: 1040, y: 440, w: 190, h: 350 },
    stand: { x: 970, y: 880, face: 'right' },
    label: 'Mr Sallow, my defence',
    kind: 'act',
    click: (turn) => turn.talk('sallow'),
    use: {
      blank: moved,
      diploma: (turn) => {
        turn.set({ metPaper: true });
        turn.cue('dries');
        turn.say(
          { speaker: SALLOW, text: '“*Summa cum*…”', mood: 'dry' },
          'His tears stop at once. Nothing dries a lawyer like Latin.',
        );
      },
    },
  },
  {
    id: 'puddle',
    view: 'waiting',
    area: { x: 1010, y: 800, w: 260, h: 90 },
    stand: { x: 960, y: 900, face: 'right' },
    label: 'Puddle',
    kind: 'look',
    click: (turn) =>
      turn.vary('puddle', ['Mr Sallow stands in it. He calls it his archive.', 'It is mostly precedents.']),
    use: {
      blank: (turn) => {
        turn.cue('dip');
        turn.say({ speaker: SALLOW, text: 'Do. It is what they are there for.', mood: 'weeping' });
        soaked(turn, 'Years of grief go straight into the paper. It must weigh as much as a small dog.');
      },
      diploma: (turn) => {
        turn.set({ metPaper: true });
        turn.say(
          'With the writing downwards the ink would run, and the Latin has suffered enough. The other side has nothing to lose.',
        );
      },
    },
  },
  {
    id: 'constable',
    view: 'waiting',
    when: (s) => !bowedDown(s),
    area: { x: 1290, y: 430, w: 170, h: 370 },
    stand: { x: 1640, y: 910, face: 'left' },
    label: 'Constable Rowan',
    kind: 'act',
    click: (turn) => turn.talk('constable'),
  },
  {
    id: 'constable-down',
    view: 'waiting',
    when: bowedDown,
    area: { x: 1330, y: 740, w: 330, h: 100 },
    stand: { x: 1250, y: 910, face: 'right' },
    label: 'Constable Rowan, from above',
    kind: 'look',
    click: (turn) =>
      turn.vary('constable-down', [
        'He will be down there until Thursday. I hope that somebody tells his mother how well he is doing.',
        [{ speaker: ROWAN, text: 'Do not mind me, sir.' }, 'I do not. It is going splendidly.'],
      ]),
  },
  {
    id: 'exhibit-hook',
    view: 'waiting',
    area: { x: 1470, y: 560, w: 110, h: 170 },
    stand: { x: 1500, y: 880 },
    label: 'Exhibit A',
    kind: 'look',
    click: (turn) => {
      turn.set({ metTable: true });
      if (bowedDown(turn.state))
        return turn.say(
          'I leave it. A man who walks into a courtroom with a hook has already answered all three questions.',
        );
      turn.vary('exhibit-hook', [
        '“Exhibit A. A hook, for pulling down ladies.” I should have put it differently.',
        [{ speaker: ROWAN, text: 'Branches behind the trunk, sir, if you please.', mood: 'official' }],
      ]);
    },
  },
  {
    id: 'exhibit-cake',
    view: 'waiting',
    when: (s) => s.flags.cake === 'exhibit',
    area: { x: 1590, y: 600, w: 120, h: 130 },
    stand: { x: 1590, y: 880 },
    label: 'Exhibit C',
    kind: 'take',
    click: (turn) => {
      turn.set({ metTable: true });
      if (bowedDown(turn.state)) {
        turn.cue('reach');
        turn.set({ cake: 'carried' });
        turn.give('cake');
        return turn.say({ text: 'Exhibit C is back in private hands.', mood: 'smug' });
      }
      turn.vary('exhibit-cake', [
        [
          '“Exhibit C. Three experts have examined it. One of them tasted it. He has not said a word since.”',
          'I reach for it.',
          { speaker: ROWAN, text: 'That is evidence, sir. So are you.', mood: 'alarmed' },
        ],
        [
          {
            speaker: ROWAN,
            text: 'I see everything that happens on this table, sir. I can see it from here.',
            mood: 'official',
          },
        ],
      ]);
    },
  },
  {
    id: 'court-door',
    view: 'waiting',
    area: { x: 1730, y: 300, w: 170, h: 480 },
    stand: { x: 1760, y: 830, face: 'right' },
    label: 'Courtroom',
    kind: 'go',
    click: (turn) => {
      turn.cue('door');
      turn.set({ quick: 0 });
      turn.go({ view: 'court' });
      turn.cue('enters-court');
      turn.vary('enter-court', [
        [
          { speaker: JUDGE, text: 'Is he ripe?' },
          { speaker: SALLOW, text: 'He is turning, my lady.', mood: 'weeping' },
        ],
        [{ speaker: JUDGE, text: 'Is that the same one? He has been quick about being slow.' }],
        [{ speaker: JUDGE, text: 'Let him stand until he has stopped arriving.' }],
      ]);
    },
  },
  {
    id: 'me',
    view: 'waiting',
    on: 'hero',
    area: { x: -70, y: -350, w: 140, h: 350 },
    label: 'Myself',
    kind: 'look',
    click: (turn) =>
      turn.vary('me-waiting', [
        'Still green, they say. I have been called many things, but never fruit.',
        'I look like a man with an excellent answer. That appears to be the trouble.',
      ]),
    use: {
      cake: (turn) => turn.say('Not here. A silence like that ought to have an audience.'),
      yawn: (turn) => turn.say('I already have it. I am holding it behind my teeth.'),
    },
  },
];

/** A conversation goes on until he ends it. The second time nothing is said before the choices. */
const goesOn = (lines: Line[], options: Option[]): Record<string, TalkNode<TreeFlags>> => ({
  hello: { lines, options },
  again: { lines: [], options },
});

type Option = TalkOption<TreeFlags>;

export const elder: Talk = {
  start: 'hello',
  nodes: {
    ...goesOn(
      [{ speaker: ELDER, text: 'Mm? Sit down. Do not rush.' }],
      [
        {
          text: 'What are you waiting for?',
          run: (turn) =>
            turn.say({ speaker: ELDER, text: 'I have forgotten. It has been much better since.' }),
          next: 'again',
        },
        {
          text: 'What are you reading?',
          run: (turn) =>
            turn.say(
              {
                speaker: ELDER,
                text: '*The History of a Stone*. Volume four. The stone is still there.',
                mood: 'thrilled',
              },
              { speaker: ELDER, text: 'In volume three it rained. I skipped that.' },
            ),
          next: 'again',
        },
        {
          text: 'Shall I tell you about my studies?',
          run: (turn) =>
            turn.say(
              'Grammar, rhetoric, logic, arithmetic, geometry, music, astronomy, and then grammar once more.',
              { speaker: ELDER, text: '*Slower.*', mood: 'thrilled' },
              'He has never been so awake. This is not what usually happens.',
            ),
          next: 'again',
        },
        { text: 'Shall I tell you how I came here?', next: 'story' },
        {
          text: 'I must be going.',
          run: (turn) => turn.say({ speaker: ELDER, text: 'Must you? Nobody *must*.' }),
        },
      ],
    ),
    story: {
      lines: [
        {
          speaker: ELDER,
          text: 'Begin at the beginning. I like beginnings. Nothing has happened yet.',
          mood: 'thrilled',
        },
      ],
      options: [
        {
          text: 'There was a hole. I stood beside it for an hour.',
          run: (turn) =>
            turn.say(
              {
                speaker: ELDER,
                text: 'An *hour*. Say no more. I want to have that to look forward to.',
                mood: 'thrilled',
              },
              'He sits there with his eyes wide open. I have made his week.',
            ),
        },
        {
          text: 'I fell right through the Earth.',
          run: (turn) => {
            turn.cue('elder-droops');
            turn.say(
              { speaker: ELDER, text: 'Oh. You *fell*.', mood: 'bored' },
              'His eyelids come down a little.',
            );
          },
          next: 'story-2',
        },
        {
          text: 'My grandfather’s name was Klaus.',
          run: (turn) =>
            turn.say(
              { speaker: ELDER, text: 'Klaus.', mood: 'thrilled' },
              {
                speaker: ELDER,
                text: '*Klaus.* You must give me a day or two with Klaus.',
                mood: 'thrilled',
              },
            ),
        },
      ],
    },
    'story-2': {
      lines: [{ speaker: ELDER, text: 'And after that, I hope, you lay still.', mood: 'bored' }],
      options: [
        {
          text: 'For a long time nothing happened at all.',
          run: (turn) =>
            turn.say(
              { speaker: ELDER, text: 'Nothing! And how did it go on, the nothing?', mood: 'thrilled' },
              'Wide awake again. I shall have to begin from the beginning.',
            ),
        },
        {
          text: 'The wall of the hole was grey.',
          run: (turn) =>
            turn.say(
              {
                speaker: ELDER,
                text: 'What sort of grey? No, do not tell me. Do not *tell* me.',
                mood: 'thrilled',
              },
              'Wide awake again. I shall have to begin from the beginning.',
            ),
        },
        {
          text: 'Then I was a comet for three days. I had a tail.',
          run: (turn) => {
            turn.cue('elder-droops');
            turn.say(
              { speaker: ELDER, text: 'There is always *something* with you, is there not.', mood: 'bored' },
              'His chin is on his chest.',
            );
          },
          next: 'story-3',
        },
      ],
    },
    'story-3': {
      lines: [{ speaker: ELDER, text: 'Tell me that this was the end of it.', mood: 'bored' }],
      options: [
        {
          text: 'Then I fought an eagle in mid-air and won.',
          run: (turn) => {
            turn.say({
              speaker: ELDER,
              text: 'You fell through the Earth, became a comet and fought an eagle.',
              mood: 'bored',
            });
            turn.cue('elder-yawns');
            turn.tell('He yawns. It takes a while to get round all of him.');
            turn.say({
              speaker: ELDER,
              text: 'And then, I suppose, something *else* happened.',
              mood: 'bored',
            });
            turn.set({ yawn: 'caught' });
            turn.give('yawn');
            turn.cue('catches');
            turn.say(
              { text: 'Oh no. They are catching.', mood: 'sleepy' },
              'I have it. An enormous yawn, quite unused. I am holding it behind my teeth.',
            );
          },
        },
        {
          text: 'Then I lay in some grass.',
          run: (turn) =>
            turn.say(
              { speaker: ELDER, text: 'How long was it? The grass?', mood: 'thrilled' },
              'Wide awake again. I shall have to begin from the beginning.',
            ),
        },
        {
          text: 'That was the end of it.',
          run: (turn) =>
            turn.say(
              { speaker: ELDER, text: 'What a restful ending. I feel quite fresh.', mood: 'thrilled' },
              'So does my story. I shall have to begin from the beginning.',
            ),
        },
      ],
    },
  },
};

export const constable: Talk = {
  start: 'hello',
  nodes: {
    ...goesOn(
      [{ speaker: ROWAN, text: 'Can I help you, sir? In due course?', mood: 'official' }],
      [
        {
          text: 'What exactly have I done?',
          run: (turn) =>
            turn.say(
              {
                speaker: ROWAN,
                text: 'Climbed a lady without an introduction, sir. We had one in my grandfather’s time.',
              },
              { speaker: ROWAN, text: 'He climbed a hedge. He had not met *any* of them.', mood: 'alarmed' },
            ),
          next: 'again',
        },
        {
          text: 'What is all this on the table?',
          run: (turn) => {
            turn.set({ metTable: true });
            turn.say(
              { speaker: ROWAN, text: 'Exhibits, sir. A is a hook. C is a cake.', mood: 'official' },
              {
                speaker: ROWAN,
                text: 'B is the tail. It should be on the table as well, but you are wearing it.',
              },
            );
          },
          next: 'again',
        },
        {
          text: 'May I have my cake back?',
          run: (turn) => {
            turn.set({ metTable: true });
            turn.say(
              {
                speaker: ROWAN,
                text: 'Certainly, sir. There is a form. It takes nine months.',
                mood: 'official',
              },
              { speaker: ROWAN, text: 'It has to be filled in by somebody who is sorry.' },
            );
          },
          next: 'again',
        },
        {
          text: 'Who is the gentleman on the bench?',
          run: (turn) => {
            turn.set({ metElder: true });
            turn.say(
              { speaker: ROWAN, text: 'Old Elder, sir. A great lover of the theatre.' },
              {
                speaker: ROWAN,
                text: 'He walked out once, in the middle. Something had happened.',
                mood: 'alarmed',
              },
            );
          },
          next: 'again',
        },
        { text: '[Show him some respect.]', next: 'respect' },
        {
          text: 'Nothing, thank you.',
          run: (turn) => turn.say({ speaker: ROWAN, text: 'We have plenty of that, sir.', mood: 'official' }),
        },
      ],
    ),
    respect: {
      lines: [{ text: 'He straightens his cap and waits to see how much.' }],
      options: [
        {
          text: '[Nod.]',
          run: (turn) => {
            turn.cue('nod');
            turn.say(
              'He answers with a small bow, a little deeper than mine. He is up again before I have even looked at the table.',
            );
          },
        },
        {
          text: '[Bow.]',
          run: (turn) => {
            turn.cue('bow');
            turn.say(
              'He answers with a deeper bow, down to the knees. I have one finger on the table when he rises.',
              { speaker: ROWAN, text: 'Sir?', mood: 'official' },
            );
          },
        },
        {
          text: '[Bow until my nose touches the floor.]',
          run: (turn) => {
            turn.set({ metTable: true });
            turn.cue('bow-contest');
            turn.say('He has to go deeper. There is nowhere deeper to go, but he finds it.');
            turn.set({ bowed: true });
            turn.say({
              text: 'I rise first. That makes me no gentleman. It also makes me the only one who can see the table.',
              mood: 'smug',
            });
          },
        },
        {
          text: '[Better not.]',
          run: (turn) => turn.say('One should not start what one may have to finish.'),
        },
      ],
    },
  },
};

export const sallow: Talk = {
  start: 'hello',
  nodes: {
    ...goesOn(
      [{ speaker: SALLOW, text: 'It is going very badly, Mr Climb. I am so moved.', mood: 'weeping' }],
      [
        {
          text: 'What did I do wrong?',
          run: (turn) =>
            turn.say(
              {
                speaker: SALLOW,
                text: 'You *answered*, Mr Climb. At once. Like a door that nobody has locked.',
                mood: 'weeping',
              },
              {
                speaker: SALLOW,
                text: 'The wise take their time. The very wise have still not replied.',
                mood: 'weeping',
              },
            ),
          next: 'again',
        },
        {
          text: 'And how does one look wise?',
          run: (turn) => {
            turn.set({ metPaper: true });
            turn.say(
              {
                speaker: SALLOW,
                text: 'Put something slow in front of your answer. A colleague of mine once yawned in the middle of a murder trial.',
                mood: 'weeping',
              },
              { speaker: SALLOW, text: 'The court *rose*.', mood: 'weeping-hard' },
              {
                speaker: SALLOW,
                text: 'And they admire a document that carries weight. Mine always do. It is the damp.',
                mood: 'weeping',
              },
            );
          },
          next: 'again',
        },
        {
          text: 'How many cases have you lost?',
          run: (turn) =>
            turn.say({
              speaker: SALLOW,
              text: 'I have never lost a case, Mr Climb. None of them is finished.',
              mood: 'weeping',
            }),
          next: 'again',
        },
        {
          text: 'What is the judge like?',
          run: (turn) =>
            turn.say(
              {
                speaker: SALLOW,
                text: 'She keeps a blanket over her head, so that nothing hurries her.',
                mood: 'weeping',
              },
              {
                speaker: SALLOW,
                text: 'Nobody knows what is under it. She may be *smiling*.',
                mood: 'weeping-hard',
              },
            ),
          next: 'again',
        },
        {
          text: 'Thank you. That helped.',
          run: (turn) =>
            turn.say({
              speaker: SALLOW,
              text: 'Nobody has ever thanked me in the middle.',
              mood: 'weeping-hard',
            }),
        },
      ],
    ),
  },
};
