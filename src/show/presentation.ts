import type { Presentation } from '../engine/play';
import type { TreeFlags } from '../game/state';
import { arts } from './arts';
import { cast, floor } from './cast';
import { cues } from './cues';
import { goals } from './goals';
import { icons } from './icons';
import { memoirs } from './memoirs';

export const presentation: Presentation<TreeFlags> = {
  title: 'The Wrong Tree',
  tagline: 'A graduate falls into a country where everything clever is embarrassing.',
  warnings: ['A test version of the opening scene. There are no sounds yet.'],
  startLabel: 'Fall in',
  continueLabel: 'Go on',
  arts,
  icons,
  sounds: {},
  loops: () => ({}),
  cues,
  cast,
  floor,
  hero: 'hero',
  goals,
  goalsTitle: 'What I am trying to do',
  journal: memoirs,
  journalTitle: 'Memoirs',
  hintsTitle: 'In the margin',
  hintsIntro: 'One line at a time. The last one is the answer.',
  settings: ['textSize', 'autoText', 'stillCamera', 'systemCursor'],
};
