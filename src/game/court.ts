import type { Line, Reply, TalkOption } from '../engine/core/types';
import {
  BAILIFF,
  CLERK,
  FIRST,
  JUDGE,
  LADY,
  letGo,
  ROWAN,
  SALLOW,
  SECOND,
  SLOE,
  type Spot,
  type T,
  type Talk,
  type TreeFlags,
} from './state';
import { arriveWaiting } from './waiting';

/** An answer never changes. Only the time before it does. */
interface Answer {
  text: string;
  /** What it is worth when it comes at once. */
  quick: Line[];
  /** What it is worth when something slow has come first. */
  slow: Line[];
}

interface Question {
  asked: Reply[];
  /** After a stall nobody asks again. They have been waiting. */
  waited: Line;
  answers: Answer[];
  /** He can not keep his mouth shut. */
  silence: Line[];
  /** With something in front of it, even that works. */
  slowSilence: Line[];
}

const says = (speaker: string, text: string, mood?: string): Line => ({
  speaker,
  text,
  ...(mood && { mood }),
});

export const QUESTIONS: Question[] = [
  {
    asked: [
      says(JUDGE, 'What is your name?'),
      says(JUDGE, 'The court asks once more. What is your name?'),
      says(JUDGE, 'Your name. Take your time. Take some of ours.'),
    ],
    waited: says(JUDGE, 'And now, when it suits you: your name.'),
    answers: [
      {
        text: 'Climb. Nicholas Climb.',
        quick: [says(SLOE, 'The accused is still making threats.', 'triumphant')],
        slow: [says(JUDGE, 'He has considered it, and he *is* it.')],
      },
      {
        text: 'Does it matter? I can explain everything!',
        quick: [
          says(
            SLOE,
            'He can explain *everything*. An innocent man can hardly explain anything.',
            'triumphant',
          ),
        ],
        slow: [
          says(JUDGE, '*Does* it matter?'),
          says(JUDGE, 'I have asked for forty years, and nobody has ever thought of that.'),
        ],
      },
      {
        text: 'Nicholas Climb, graduate of Copenhagen, with distinction!',
        quick: [
          says(SLOE, 'A name, a town and a distinction, all in one breath. This was planned.', 'triumphant'),
        ],
        slow: [says(FIRST, 'With distinction.'), says(SECOND, 'One could hear it coming for *miles*.')],
      },
    ],
    silence: [
      { text: '…', mood: 'pleading' },
      { text: 'Climb! Sorry. What was the question?', mood: 'startled' },
      says(SLOE, 'He interrupted his own silence.', 'triumphant'),
    ],
    slowSilence: [says(JUDGE, 'He will not say. How right he is. One should not know everybody.')],
  },
  {
    asked: [
      says(JUDGE, 'Why did you climb Lady Holm?'),
      says(JUDGE, 'The court is still wondering. Why did you climb Lady Holm?'),
      says(JUDGE, 'Lady Holm. Why? There is no hurry. She has been standing for years.'),
    ],
    waited: says(JUDGE, 'We are listening. Why Lady Holm?'),
    answers: [
      {
        text: 'Because of the bull!',
        quick: [says(SLOE, 'He names an accomplice.', 'triumphant')],
        slow: [says(FIRST, 'I must sit down.'), says(SECOND, 'You are sitting.'), says(FIRST, 'Further.')],
      },
      {
        text: 'I took her for a tree.',
        quick: [says(LADY, 'I *am* a tree.', 'outraged')],
        slow: [
          says(JUDGE, 'He took her for a tree.'),
          says(JUDGE, 'And he was right. How many of us can say as much?'),
        ],
      },
      {
        text: 'She was the nearest.',
        quick: [
          says(SLOE, 'So it could have been *any* of us!', 'triumphant'),
          says(FIRST, 'I felt a draught.'),
        ],
        slow: [says(LADY, 'I *was* the nearest. One likes to have it noticed.', 'gracious')],
      },
    ],
    silence: [
      { text: '…', mood: 'pleading' },
      { text: 'It was the bull! No. Yes! It was a sort of cow.', mood: 'startled' },
      says(SLOE, 'He has already changed animals.', 'triumphant'),
    ],
    slowSilence: [says(SECOND, 'He does not give a reason.'), says(FIRST, 'There are so many.')],
  },
  {
    asked: [
      says(JUDGE, 'Had you been introduced?'),
      says(JUDGE, 'Once more, for the birds. Had you been introduced?'),
      says(JUDGE, 'Introduced. Were you? Let it come to you.'),
    ],
    waited: says(JUDGE, 'And had you, on the whole, been introduced?'),
    answers: [
      {
        text: 'There was no time!',
        quick: [says(JUDGE, 'No time? Where had you left it?')],
        slow: [says(JUDGE, 'There was no time.'), says(JUDGE, 'I have often suspected it.')],
      },
      {
        text: 'No.',
        quick: [says(SLOE, 'A whole crime in one syllable. Even murderers give us three.', 'triumphant')],
        slow: [says(JUDGE, 'No.'), says(JUDGE, 'It is short. But one feels how much has been taken out.')],
      },
      {
        text: 'I am introducing myself now!',
        quick: [says(SLOE, 'In court! He is using the law as a *ballroom*.', 'triumphant')],
        slow: [says(BAILIFF, 'I have heard quicker introductions. I do not remember any of them.', 'moved')],
      },
    ],
    silence: [
      { text: '…', mood: 'pleading' },
      { text: 'Not as such!', mood: 'startled' },
      says(SLOE, 'We had not even finished wondering.', 'triumphant'),
    ],
    slowSilence: [says(JUDGE, 'He leaves it to us. That is a *great* deal of trust.')],
  },
];

/** The first time they meet. */
export function charge(turn: T): void {
  turn.say(says(SLOE, 'The accused climbed Lady Holm.', 'sharp'));
  turn.cue('hush');
  turn.say(says(SLOE, '*Without an introduction.*', 'triumphant'));
  turn.cue('gasp');
  turn.say(
    says(
      SLOE,
      'Exhibit A: a hook, for pulling down ladies. Exhibit B: a tail. Exhibit C: a cake, purpose unknown.',
      'sharp',
    ),
    says(LADY, 'He did not even say good morning.', 'frosty'),
    says(JUDGE, 'The court has three questions. It is in no hurry. It never has been.'),
  );
  ask(turn);
}

/** The judge puts the question that is open. */
function ask(turn: T): void {
  const n = turn.state.flags.stones;
  const question = QUESTIONS[n];
  if (!question) return;
  turn.vary(`asked-${n}`, question.asked);
  turn.talk(`question-${n}`);
}

/** Something slow has come first. The same question, and the same answers. */
function afterWaiting(turn: T): void {
  const n = turn.state.flags.stones;
  const question = QUESTIONS[n];
  if (!question) return;
  turn.say(question.waited);
  turn.talk(`waited-${n}`);
}

function answerQuickly(turn: T, reaction: Line[]): void {
  turn.cue('leaf');
  turn.say(...reaction);
  const { heard, quick } = turn.state.flags;
  if (!heard) {
    turn.set({ heard: true });
    turn.cue('sallow-leans');
    turn.say(
      says(SALLOW, 'I am your defence, Mr Climb. You answered *at once*.', 'weeping'),
      says(SALLOW, 'In this court, what comes quickly cannot have come from very deep.', 'weeping'),
      says(SALLOW, 'You may say anything you like. But it must not be *early*.', 'weeping-hard'),
    );
  }
  turn.set({ quick: quick + 1 });
  if (quick + 1 < 3) {
    ask(turn);
    return;
  }
  turn.vary('ripen', [
    says(JUDGE, 'He is still green. Let him ripen outside.'),
    says(JUDGE, 'Not yet. Put him back.'),
    says(JUDGE, 'I had hoped he was done. He was only warm.'),
  ]);
  turn.cue('door');
  turn.go({ view: 'waiting' });
  arriveWaiting(turn);
}

const NEXT: Reply[] = [
  says(JUDGE, 'The court will now come to the second question. Not at once.'),
  says(JUDGE, 'There is a third question. One can feel it coming.'),
];

function answerSlowly(turn: T, reaction: Line[]): void {
  turn.say(...reaction);
  const stones = turn.state.flags.stones + 1;
  turn.set({ stones, heard: true });
  turn.cue('stone');
  if (stones === 1) turn.say(says(SLOE, 'I…', 'stunned'), NEXT[0] as Line);
  if (stones === 2) turn.say(says(SLOE, 'But he… that is not…', 'stunned'), NEXT[1] as Line);
  if (stones === 3) verdict(turn);
}

function verdict(turn: T): void {
  turn.cue('scales-tip');
  turn.tell('The scales tip over. They have not done that before.');
  turn.cue('blanket-off');
  turn.say(
    says(JUDGE, 'So that is what you look like.', 'open'),
    says(
      JUDGE,
      'A person as slow as this does not climb a lady without an introduction. He would still be thinking about it.',
      'open',
    ),
    says(JUDGE, 'So there *must* be an introduction. It is only late.', 'open'),
  );
  turn.cue('writes');
  turn.set({ act: 'acquitted' });
  turn.give('letter');
  turn.say(
    says(CLERK, 'Introducing Mr Climb to Lady Holm. In eleven copies.', 'reverent'),
    says(CLERK, 'The post will bring it to her by Thursday.', 'reverent'),
    'She is standing over there.',
    says(CLERK, 'By Thursday. If the weather holds.', 'pained'),
  );
}

/** Ten steps. */
function deliver(turn: T): void {
  turn.cue('ten-steps');
  turn.tell('I carry it across the floor. It takes ten steps.');
  turn.drop('letter');
  turn.cue('gasp');
  turn.say(
    says(LADY, 'For me? But it is still *today*.', 'shocked'),
    says(FIRST, 'Did you see his legs?'),
    says(SECOND, 'No. That is just it.'),
  );
  turn.cue('curtsy');
  turn.say(
    says(LADY, 'Mr Climb. How do you do.', 'gracious'),
    says(BAILIFF, 'and as a public servant, that I forgive him.', 'moved'),
    'He has finished the sentence. People are weeping.',
    says(JUDGE, 'The head is acquitted.', 'open'),
    says(
      JUDGE,
      'The legs are sentenced to the postal service for life. The head may accompany them, if it wishes.',
      'open',
    ),
  );
  turn.set({ act: 'hired', hook: 'returned' });
  turn.give('hook');
  turn.give('satchel');
  turn.cue('hired');
  turn.go({ view: 'road' });
  turn.cue('morning');
  turn.say(
    { text: 'The next morning I had a cap, a satchel and a career.', mood: 'proud' },
    'I also had a bull. He had not forgotten.',
  );
}

function yawn(turn: T): void {
  turn.drop('yawn');
  turn.set({ yawn: 'used', heard: true });
  turn.cue('yawn-goes-round');
  turn.tell(
    'The yawn goes along the bench, from the first assessor to the twelfth. Then the blanket fills like a sail.',
  );
  turn.say(says(JUDGE, 'I beg your pardon. What a very *considered* young man.'));
  afterWaiting(turn);
}

function chew(turn: T): void {
  letGo(turn, 'cake');
  turn.set({ cake: 'eaten', heard: true });
  turn.cue('chews');
  turn.tell('I take a bite. My jaws close, and that is the last anyone hears from me for some time.');
  turn.cue('still-chewing');
  turn.say(
    says(FIRST, 'How he *chews* on it.'),
    says(JUDGE, 'He is weighing his words. One can hear them stick.'),
  );
  turn.cue('swallows');
  afterWaiting(turn);
}

function file(turn: T): void {
  letGo(turn, 'note');
  turn.set({ note: 'filed', heard: true });
  turn.cue('weighs-note');
  turn.tell('Mr Yew lays the page on the scales. The table groans.');
  turn.say(says(CLERK, 'I shall read it aloud.', 'reverent'));
  turn.cue('reads-note');
  turn.tell('He reads the blank page aloud. Nobody breathes.');
  turn.say(
    says(CLERK, 'And, as the custom is, twice more.', 'reverent'),
    says(SECOND, 'It is all in what he leaves out.'),
  );
  afterWaiting(turn);
}

const tooLight = (turn: T): void => {
  turn.set({ metPaper: true });
  turn.cue('weighs-paper');
  turn.vary('too-light', [
    [
      says(CLERK, 'Too light.', 'pained'),
      says(
        CLERK,
        'It says that he finished in two years. We shall not hold it against him. He was young.',
        'pained',
      ),
    ],
    says(
      CLERK,
      'It has not become heavier. We tried it on the other side as well. That is the better one.',
      'pained',
    ),
  ]);
};
const promising = (turn: T): void => {
  turn.set({ metPaper: true });
  turn.cue('weighs-paper');
  turn.say(
    says(CLERK, 'Now *this* leaves something to the reader.', 'reverent'),
    says(CLERK, 'But it is so light. A document ought to be felt.', 'pained'),
  );
};

/** While the trial goes on, a yawn may begin with anybody. It gets round. */
const spreads = { yawn };

const sitting = (s: { flags: TreeFlags }) => s.flags.act === 'trial';

export const court: Spot[] = [
  {
    id: 'judge',
    view: 'court',
    area: { x: 820, y: 90, w: 280, h: 270 },
    label: 'Justice Areca',
    kind: 'act',
    click: (turn) =>
      sitting(turn.state)
        ? ask(turn)
        : turn.vary('judge-after', [
            says(JUDGE, 'By Thursday, Mr Climb. We shall all wait together.', 'open'),
            says(JUDGE, 'I do not take the blanket off for everybody.', 'open'),
          ]),
    use: spreads,
  },
  {
    id: 'assessors',
    view: 'court',
    area: { x: 290, y: 200, w: 480, h: 400 },
    label: 'Twelve assessors',
    kind: 'look',
    click: (turn) =>
      turn.vary('assessors', [
        'Twelve assessors. They are all thinking. One can hear it, as one hears a cellar.',
        'Together they have seven hundred years of experience. It is the same year.',
        [says(FIRST, 'He is looking at us.'), says(SECOND, 'Do not look back. That is how it starts.')],
      ]),
    use: spreads,
  },
  {
    id: 'clerk',
    view: 'court',
    area: { x: 1130, y: 250, w: 190, h: 290 },
    stand: { x: 1080, y: 800, face: 'right' },
    label: 'Mr Yew, the clerk',
    kind: 'act',
    click: (turn) =>
      turn.vary('clerk', [
        'Mr Yew has eleven branches and a pen in every one. Whatever is said here is said once and written eleven times.',
        [
          says(CLERK, 'Has the accused any papers? I weigh them before I read them.'),
          says(CLERK, 'If they are light, I do not read them.', 'pained'),
        ],
        says(CLERK, 'Kindly do not sigh. I have to write it down.', 'pained'),
      ]),
    use: { ...spreads, note: file, diploma: tooLight, blank: promising },
  },
  {
    id: 'scales',
    view: 'court',
    area: { x: 1330, y: 330, w: 160, h: 210 },
    stand: { x: 1290, y: 800, face: 'right' },
    label: 'Scales',
    kind: 'look',
    click: (turn) => {
      const { stones, act } = turn.state.flags;
      if (act !== 'trial') return turn.say('They have tipped over, and nobody knows how to put them back.');
      if (stones === 0)
        return turn.vary('scales', [
          'What I say is weighed as well. So far it comes to a leaf.',
          'For a quick answer they add a dry leaf. The scales have not noticed.',
        ]);
      turn.say(
        stones === 1
          ? 'One stone. They have sunk a little, and so has Mr Sloe.'
          : 'Two stones. One more, and I shall have said something.',
      );
    },
    use: { ...spreads, note: file, diploma: tooLight, blank: promising },
  },
  {
    id: 'sloe',
    view: 'court',
    area: { x: 1510, y: 380, w: 180, h: 420 },
    stand: { x: 1450, y: 850, face: 'right' },
    label: 'Mr Sloe, the prosecutor',
    kind: 'act',
    click: (turn) =>
      turn.state.flags.act !== 'trial'
        ? turn.vary('sloe-after', [
            says(SLOE, 'I shall appeal. I have not decided to whom.', 'stunned'),
            says(SLOE, 'You will do something else, Mr Climb. They always do.', 'stunned'),
          ])
        : turn.vary('sloe', [
            'Mr Sloe prosecutes. He hears a confession in everything. Somebody sneezed, and he wrote it down.',
            says(SLOE, 'You are *looking* at me. Noted.', 'sharp'),
            says(SLOE, 'You stopped looking. Also noted.', 'sharp'),
          ]),
    use: spreads,
  },
  {
    id: 'sallow',
    view: 'court',
    area: { x: 100, y: 480, w: 170, h: 380 },
    stand: { x: 330, y: 880, face: 'left' },
    label: 'Mr Sallow, my defence',
    kind: 'act',
    click: (turn) =>
      turn.state.flags.act !== 'trial'
        ? turn.vary('sallow-after', [
            says(SALLOW, 'Finished, Mr Climb? One of my cases? *Finished?*', 'weeping-hard'),
            says(SALLOW, 'I do not know what to do with my face.', 'dry'),
          ])
        : turn.vary('sallow-court', [
            [
              says(SALLOW, 'Something slow *first*, Mr Climb. Then the answer.', 'weeping'),
              says(SALLOW, 'The waiting room is full of slow things. That is what it is for.', 'weeping'),
            ],
            'My defence. He has wept on the law until it came apart at the page we needed.',
          ]),
    use: spreads,
  },
  {
    id: 'lady',
    view: 'court',
    area: { x: 1710, y: 420, w: 180, h: 400 },
    stand: { x: 1650, y: 880, face: 'right' },
    label: 'Lady Holm',
    kind: 'act',
    click: (turn) => {
      if (turn.state.flags.act === 'trial')
        return turn.vary('lady-court', [
          says(LADY, 'We have not been introduced, sir. I cannot hear you.', 'frosty'),
          says(LADY, 'Holm, that person is standing there again.', 'frosty'),
          'She is looking at a point a little above me. I believe it is my place in society.',
        ]);
      turn.vary('lady-waits', [
        [
          says(LADY, 'I understand that we are to be introduced. By *post*.', 'gracious'),
          'The letter is in my pocket. She is ten steps from the clerk’s table.',
        ],
        says(LADY, 'Not a word before Thursday, sir. People are watching.', 'gracious'),
      ]);
    },
    use: { ...spreads, letter: deliver },
  },
  {
    id: 'bailiff',
    view: 'court',
    area: { x: 1540, y: 200, w: 200, h: 170 },
    label: 'Bailiff Holm',
    kind: 'act',
    click: (turn) =>
      turn.vary('bailiff', [
        says(BAILIFF, 'I should like to say, as a husband', 'grave'),
        says(BAILIFF, 'and as a father of nine, and of a hedge', 'grave'),
        says(BAILIFF, 'and as one who was himself once young, and green', 'grave'),
        'He has not finished the sentence. It is said that he began it at his wedding.',
      ]),
    use: spreads,
  },
  {
    id: 'exit',
    view: 'court',
    area: { x: 20, y: 220, w: 200, h: 250 },
    label: 'Door to the waiting room',
    kind: 'go',
    click: (turn) => {
      const { act, heard } = turn.state.flags;
      if (act !== 'trial') return turn.say('Not yet. For once I have something that people are waiting for.');
      if (!heard)
        return turn.say(says(ROWAN, 'Nobody leaves before he has been misunderstood, sir.', 'official'));
      turn.cue('door');
      turn.go({ view: 'waiting' });
      arriveWaiting(turn);
    },
  },
  {
    id: 'me',
    view: 'court',
    on: 'hero',
    area: { x: -70, y: -350, w: 140, h: 350 },
    label: 'Myself',
    kind: 'look',
    click: (turn) =>
      sitting(turn.state)
        ? turn.vary('me-court', [
            'Nicholas Climb, in the dock. Upright, alert and quick-witted. It is all working against me.',
            'I keep my mouth shut for two seconds at a time. Any longer and something has to hold it.',
          ])
        : turn.say('Acquitted. I knew it all along. That was the problem.'),
    use: { cake: chew, yawn },
  },
];

const wait: TalkOption<TreeFlags> = {
  text: 'One moment, please.',
  run: (turn) => {
    turn.vary('one-moment', [
      [says(JUDGE, 'He asks for a moment.'), says(JUDGE, 'Give him several.')],
      says(JUDGE, 'Another one? Now he is getting somewhere.'),
      says(SLOE, 'He said it rather *fast*.', 'sharp'),
    ]);
  },
};

const talkFor = (options: TalkOption<TreeFlags>[]): Talk => ({
  start: 'answer',
  nodes: { answer: { lines: [], options } },
});

/** Three questions, each of them twice: at once, and after something slow. */
export const questions: Record<string, Talk> = Object.fromEntries(
  QUESTIONS.flatMap((question, n): [string, Talk][] => [
    [
      `question-${n}`,
      talkFor([
        ...question.answers.map(({ text, quick }) => ({
          text,
          run: (turn: T) => answerQuickly(turn, quick),
        })),
        { text: '[Say nothing.]', run: (turn) => answerQuickly(turn, question.silence) },
        wait,
      ]),
    ],
    [
      `waited-${n}`,
      talkFor([
        ...question.answers.map(({ text, slow }) => ({ text, run: (turn: T) => answerSlowly(turn, slow) })),
        { text: '[Say nothing.]', run: (turn) => answerSlowly(turn, question.slowSilence) },
      ]),
    ],
  ]),
);
