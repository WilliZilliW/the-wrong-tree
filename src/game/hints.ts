import type { HintTopic } from '../engine/core/types';
import { type TreeFlags, tied } from './state';

/** In the margin of the memoirs, where he is honest. */
export const hints: HintTopic<TreeFlags>[] = [
  {
    id: 'rope',
    title: 'The bull is standing on my rope',
    open: (s) => s.flags.act === 'meadow',
    solved: (s) => !tied(s),
    lines: [
      'I did not hold my own against the bull. He held it for me.',
      'He will not be pulled off the rope, and the knot will not come undone. He has to want to step back.',
      'I had something with me that takes all of one’s attention once one has bitten into it. It landed just beside me.',
      'Pick up the cake and give it to the bull.',
    ],
  },
  {
    id: 'tree',
    title: 'I cannot reach the branches',
    open: (s) => s.flags.insulted,
    solved: (s) => s.flags.act !== 'meadow',
    lines: [
      'I called it a small tree. It was still taller than my arms.',
      'The branches point straight up. One of them would have to come down to me.',
      'I came down with a thing that pulls other things nearer. The eagle was still wearing it.',
      'Take the boat-hook out of the eagle and use it on the nearest tree.',
    ],
  },
  {
    id: 'court',
    title: 'The court takes me for a fool',
    open: (s) => s.flags.heard,
    solved: (s) => s.flags.stones > 0,
    lines: [
      'It was not what I said. I said it very well.',
      'They admire whatever takes a long time. They do not much mind what it is.',
      'I had to put something slow in front of the answer. The waiting room was full of slow things, and Mr Sallow had ideas about them.',
      'Get a yawn, my cake or a heavy piece of paper from the waiting room. Use it in court, and only then answer the judge.',
    ],
  },
  {
    id: 'yawn',
    title: 'The old gentleman never gets bored',
    open: (s) => s.flags.metElder,
    solved: (s) => s.flags.yawn !== 'none',
    lines: [
      'I am told that I have the opposite effect on people. Not on him.',
      'Yawns are catching. But he only yawns when he is bored, and nothing ever bores him. *Nothing* is what he likes best.',
      'He walked out of the theatre when something happened. My journey is full of things that happened.',
      'Offer to tell him how you came here, and choose the biggest event every time: the fall, the comet, the eagle.',
    ],
  },
  {
    id: 'yawn-use',
    title: 'I am holding a yawn behind my teeth',
    open: (s) => s.flags.yawn === 'caught',
    solved: (s) => s.flags.yawn === 'used',
    lines: [
      'It would have been a pity to waste it on the furniture.',
      'Mr Sallow’s colleague yawned in court, and the court rose.',
      'Go into the courtroom and use the yawn on the judge.',
    ],
  },
  {
    id: 'cake',
    title: 'My cake is lying on the constable’s table',
    open: (s) => s.flags.metTable && s.flags.act === 'trial',
    solved: (s) => s.flags.cake !== 'exhibit',
    lines: [
      'I have two seconds of silence in me. That cake has a great deal more.',
      'The constable sees everything on the table, as long as he is standing up. And he is very well brought up.',
      'The gentlemen in the doorway cannot get up again either. There is a notice about it on the wall.',
      'Talk to the constable, show him respect, and bow until your nose touches the floor. Then take the cake.',
    ],
  },
  {
    id: 'cake-use',
    title: 'I cannot keep my mouth shut',
    open: (s) => s.flags.cake === 'carried' && s.flags.act === 'trial',
    solved: (s) => s.flags.cake === 'eaten',
    lines: [
      'I tried saying nothing. It went on for almost two seconds.',
      'The bull could not open his mouth after the cake. Neither could I, that first time.',
      'Go into the courtroom and use the cake on yourself.',
    ],
  },
  {
    id: 'note',
    title: 'My papers are too light',
    open: (s) => s.flags.metPaper,
    solved: (s) => s.flags.note !== 'none',
    lines: [
      'The clerk weighs a paper before he reads it, and he likes it to leave something to the reader.',
      'My diploma has two sides. One of them has never said a word too much.',
      'Mr Sallow says that his papers always carry weight. It is the damp.',
      'Look at the diploma, turn it over, and show the blank side to Mr Sallow.',
    ],
  },
  {
    id: 'note-use',
    title: 'I am carrying a very heavy page',
    open: (s) => s.flags.note === 'wet',
    solved: (s) => s.flags.note === 'filed',
    lines: [
      'It would impress anybody who had a pair of scales.',
      'Somebody in the courtroom weighs everything he is given.',
      'Go into the courtroom and give the note to Mr Yew, the clerk.',
    ],
  },
  {
    id: 'letter',
    title: 'The introduction will arrive on Thursday',
    open: (s) => s.flags.act === 'acquitted',
    solved: (s) => s.flags.act === 'hired' || s.flags.act === 'over',
    lines: [
      'It had to go from one side of the room to the other. They were planning for bad weather.',
      'It was in my own pocket all the time.',
      'Give the letter to Lady Holm yourself.',
    ],
  },
  {
    id: 'road',
    title: 'The post has to leave town',
    open: (s) => s.flags.act === 'hired',
    solved: (s) => s.flags.act === 'over',
    lines: [
      'There was a road, and there was a bull. My legs had already chosen.',
      'The road is on the right.',
      'Click the road.',
    ],
  },
];
