import type { Presentation } from '../engine/play';
import type { TreeFlags } from '../game/state';
import { arts } from './arts';
import { cast, floor } from './cast';
import { cues } from './cues';
import { goals } from './goals';
import { icons } from './icons';
import { memoirs } from './memoirs';
import { loops, makers, music, sounds, steps } from './sounds';

export const presentation: Presentation<TreeFlags> = {
  title: 'The Wrong Tree',
  tagline: 'A graduate falls into a country where everything clever is embarrassing.',
  cover: { view: 'meadow' },
  warnings: ['A test version of the opening scene.'],
  startLabel: 'Fall in',
  continueLabel: 'Go on',
  arts,
  icons,
  sounds,
  loops,
  music,
  steps,
  cues,
  cast,
  floor,
  hero: 'hero',
  // Half of a joke is how it is received, so the answers cover no faces.
  answersBeside: true,
  goals,
  goalsTitle: 'What I am trying to do',
  journal: memoirs,
  journalTitle: 'Memoirs',
  hintsTitle: 'In the margin',
  hintsIntro: 'One line at a time. The last one is the answer.',
  ending: () => ({
    title: 'Here ends the opening scene',
    text: [
      'Nicholas Climb delivers the post in half the time, and has been asked not to.',
      'Lady Holm receives apologies on Thursdays. Constable Rowan is expected to be up by then.',
      'The bull has a good memory and no address. He is having his complaint delivered by hand.',
    ],
    // The signpost and the constable still have something to say.
    stays: true,
  }),
  credits: [
    {
      heading: 'Pictures',
      lines: [
        '“Engraved” is cut out of prints from the 16th to the 19th century, from the Wellcome Collection and the Getty Research Institute. They are in the public domain.',
        '“Painted” is our own drawing, painted over with FLUX.2 klein, a free model by Black Forest Labs.',
      ],
    },
    { heading: 'Sounds and music', lines: makers },
    { heading: 'Made with', lines: ['Phaser, https://phaser.io, under the MIT licence'] },
  ],
};
