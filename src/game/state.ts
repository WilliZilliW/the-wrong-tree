import type { GameState, HotspotDef, TalkDef, Turn } from '../engine/core/types';

/** Facts about the world. Every rule of the game depends on these and on what he carries. */
export type TreeFlags = {
  /** How far the story has come. */
  act: 'meadow' | 'trial' | 'acquitted' | 'hired' | 'over';
  /** The bull has tasted the cake. He has let go of the rope and has a grievance. */
  insulted: boolean;
  /** How close the bull has come since then. He moves when the player does something, never by a clock. */
  anger: number;
  hook: 'eagle' | 'carried' | 'exhibit' | 'returned';
  cake: 'grass' | 'carried' | 'exhibit' | 'eaten';
  /** Mr Sallow has whispered what was wrong with the first answer. */
  heard: boolean;
  /** Quick answers since he came in. The third one sends him out. */
  quick: number;
  /** Questions that are closed, and stones on the scales. */
  stones: number;
  yawn: 'none' | 'caught' | 'used';
  note: 'none' | 'wet' | 'filed';
  /** Constable Rowan is down, and will not rise before Thursday. */
  bowed: boolean;
  /** For the hints: which of the ways to be slow he has come across. */
  metElder: boolean;
  metTable: boolean;
  metPaper: boolean;
};

export type State = Readonly<GameState<TreeFlags>>;
export type T = Turn<TreeFlags>;
export type Spot = HotspotDef<TreeFlags>;
export type Talk = TalkDef<TreeFlags>;

export const START: TreeFlags = {
  act: 'meadow',
  insulted: false,
  anger: 0,
  hook: 'eagle',
  cake: 'grass',
  heard: false,
  quick: 0,
  stones: 0,
  yawn: 'none',
  note: 'none',
  bowed: false,
  metElder: false,
  metTable: false,
  metPaper: false,
};

/** The bull stands on the rope, and he cannot get away. */
export const tied = ({ flags }: State): boolean => flags.act === 'meadow' && !flags.insulted;

/** How many have bitten into the cake: he, then the bull, and then the expert who examined it for the court. */
export const bites = ({ flags }: State): 1 | 2 | 3 => (!flags.insulted ? 1 : flags.act === 'meadow' ? 2 : 3);

/** Names as they stand before the lines. */
export const LADY = 'Lady Holm';
export const BAILIFF = 'Bailiff Holm';
export const JUDGE = 'Justice Areca';
export const CLERK = 'Mr Yew';
export const SLOE = 'Mr Sloe';
export const SALLOW = 'Mr Sallow';
export const ROWAN = 'Constable Rowan';
export const ELDER = 'Old Elder';
export const FIRST = 'First assessor';
export const SECOND = 'Second assessor';
