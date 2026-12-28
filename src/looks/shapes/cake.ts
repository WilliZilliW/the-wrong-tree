/**
 * The cake, and what has been taken out of it. The same lines make the one that stands in the scene and the one in the
 * pocket, so that a bite is in the same place in both. SVG path language, on a sheet of 124 × 92.
 */
export const CAKE = {
  side: 'M10 40 C10 24 112 24 114 40 L112 72 C100 86 24 86 12 72Z',
  // His own bite is at the back, on the right.
  top: 'M10 40 C8 18 38 12 62 12 C74 12 78 16 80 22 C84 28 92 26 96 32 C104 34 112 34 114 40 C106 54 18 54 10 40Z',
  raisins: [
    [34, 28],
    [54, 36],
    [66, 24],
    [30, 62],
    [56, 70],
    [86, 62],
    [100, 56],
  ],
} as const;

export const COLOURS = {
  side: '#a98f72',
  top: '#c9b08e',
  inside: '#e6d0a6',
  corner: '#cdb488',
  raisin: '#5b3a34',
} as const;

interface Bite {
  /** Taken away from the cake, with everything that is on it. */
  gone: string;
  /** What comes to light, from the back to the front. */
  inside: { d: string; colour: string }[];
  crumbs: readonly (readonly [number, number])[];
}

/** Everybody but himself, in the order in which they tasted it. */
export const BITES: readonly Bite[] = [
  // The bull, who does nothing by halves.
  {
    gone: 'M38 -4 L38 15 C49 18 53 27 45 30 C57 32 58 43 49 46 C54 49 53 52 50 53 C43 58 52 66 45 70 C51 76 47 82 45 96 L-10 96 L-10 -4Z',
    inside: [
      {
        d: 'M38 15 C49 18 53 27 45 30 C57 32 58 43 49 46 C54 49 53 52 50 53 C43 58 52 66 45 70 C51 76 47 80 45 83 C34 81 27 75 31 68 C23 64 22 55 31 50 C23 46 24 37 34 33 C27 27 29 19 38 15Z',
        colour: COLOURS.inside,
      },
    ],
    crumbs: [
      [40, 41],
      [39, 60],
      [37, 25],
    ],
  },
  // The expert, with a knife and a ruler.
  {
    gone: 'M88 47 L97 38 L130 38 L130 58 L111 58 L88 62Z',
    inside: [
      { d: 'M88 62 L97 53 L113 51 L112 57 C107 60 98 62 88 62Z', colour: COLOURS.corner },
      { d: 'M97 38 L114 38 L113 52 L97 53Z', colour: COLOURS.inside },
      { d: 'M88 47 L97 38 L97 53 L88 62Z', colour: COLOURS.corner },
    ],
    crumbs: [[105, 45]],
  },
];
