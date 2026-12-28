import { openGame } from '../src/engine/tools/browser.mjs';
import { START } from '../src/game/state.ts';

/**
 * Opens the game with real mouse events: from the title page, or in the middle of a saved game. `settings` are those
 * that the player has changed.
 */
export async function open(url, from, { settings, ...window } = {}) {
  const stored = {
    ...(settings && { 'the-wrong-tree.settings': settings }),
    ...(from && {
      'the-wrong-tree.save.auto': {
        game: 'the-wrong-tree',
        version: 1,
        savedAt: '',
        state: {
          view: 'meadow',
          variant: 'day',
          items: ['diploma', 'rope'],
          talk: null,
          counts: {},
          hints: {},
          ...from,
          flags: { ...START, ...from.flags },
        },
      },
    }),
  };
  const game = await openGame(url, { width: 1280, height: 720, ...window, stored });
  await game.until('!!document.querySelector(".title-screen .main:not(:disabled)")');
  return Object.assign(game, {
    /** Picks the answers that begin with these words. */
    async answer(...texts) {
      for (const text of texts) {
        const n = await game.run(
          `[...document.querySelectorAll('.options button')].findIndex((b) => b.textContent.startsWith(${JSON.stringify(text)}))`,
        );
        if (n < 0) throw new Error(`Nobody can say: ${text}`);
        await game.say(n);
      }
    },
  });
}

/** The middle of the trial. */
export const TRIAL = {
  view: 'court',
  flags: { act: 'trial', insulted: true, anger: 2, hook: 'exhibit', cake: 'exhibit', heard: true },
};
