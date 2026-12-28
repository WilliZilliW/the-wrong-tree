import assert from 'node:assert/strict';
import { mkdirSync } from 'node:fs';
import { open, TRIAL } from './play.mjs';

/**
 * What only a real browser can show, apart from the play-through.
 * node tools/checks.mjs [folder for the pictures] [url]
 *
 * `CHECKS=keyboard,save` runs only those with one of the words in their name, `AT_ONCE=2` only two at a time.
 */
const folder = process.argv[2] ?? 'screenshots';
const url = process.argv[3] ?? 'http://localhost:5173/';
mkdirSync(folder, { recursive: true });
/** The names on the button, in the order in which they come. */
const LOOKS = ['Engraved', 'Painted', 'Drawn'];

const targetSizes = (game) =>
  game.run(`[...document.querySelectorAll('.hotspots [data-id], .hud-button:not([hidden]), .item')].map((e) => {
    const b = e.getBoundingClientRect(); return [e.dataset.id ?? e.className, Math.min(b.width, b.height)]; })`);
const inWindow = (game, selector) =>
  game.run(`[...document.querySelectorAll(${JSON.stringify(selector)})].every((e) => {
    const b = e.getBoundingClientRect(); return b.width === 0 || (b.left >= 0 && b.top >= 0 && b.right <= innerWidth && b.bottom <= innerHeight); })`);

/** Moves the focus with the keyboard until it is on something with this name. */
async function reach(game, name) {
  for (let i = 0; i < 60; i++) {
    const label = await game.run(
      'document.activeElement?.getAttribute("aria-label") ?? document.activeElement?.textContent ?? ""',
    );
    if (label.replace('✓', '').trim().toLowerCase().startsWith(name.toLowerCase())) return;
    await game.press('Tab');
  }
  throw new Error(`Tab never reached ${name}`);
}
/** Goes to each of these in turn and presses Enter, and moves the text on with Enter too. The mouse is never used. */
async function enter(game, ...names) {
  for (const name of names) {
    game.heard.push(`> ${name}`);
    await reach(game, name);
    // Answers that have just come do not listen yet.
    await game.sleep(400);
    await game.press('Enter');
    for (let i = 0; ; i++) {
      await game.sleep(150);
      if (!(await game.run('running.busy'))) break;
      if (i > 400) throw new Error(`Still busy after ${name}`);
      await game.press('Enter');
    }
  }
}
const looks = (game) => game.run('document.querySelector(".hud-look")?.textContent');

const checks = {
  /** From the first click to the post, without a mouse. */
  'the whole scene by keyboard alone': {
    async run(game) {
      await enter(game, 'Cake', 'Boat-hook', 'cake', 'Bull', 'boat-hook', 'Nearest tree');
      await enter(game, 'Climb. Nicholas', 'Then introduce');
      assert.equal((await game.state()).view, 'court');
      await enter(game, 'Climb. Nicholas', '[Say nothing.]', 'One moment');
      await enter(game, 'Justice Areca', 'Does it');
      assert.equal((await game.state()).view, 'waiting');
      await enter(game, 'Old gentleman');
      await enter(game, 'Shall I tell you how', 'I fell', 'Then I was a comet', 'Then I fought');
      assert.ok((await game.state()).items.includes('yawn'));
      await enter(game, 'Courtroom', 'yawn', 'Justice Areca');
      assert.equal((await game.state()).view, 'court');
    },
  },
  'the trial goes on after a reload': {
    from: { ...TRIAL, items: ['rope', 'diploma'] },
    async run(game) {
      await game.spot('judge');
      const before = await game.state();
      assert.ok(before.talk);
      await game.reload();
      await game.begin();
      await game.settle();
      assert.deepEqual((await game.state()).talk, before.talk);
      assert.ok((await game.run(`document.querySelectorAll('.options button').length`)) > 2);
    },
  },
  'nothing is too small in the smallest window': {
    window: { width: 1024, height: 576 },
    from: { ...TRIAL, view: 'waiting', items: ['rope', 'yawn', 'cake', 'note'] },
    settings: { textSize: 1.5 },
    async run(game) {
      const small = (await targetSizes(game)).filter(([, size]) => size < 43.5);
      assert.deepEqual(small, []);
      await game.spot('constable');
      assert.ok(await inWindow(game, '.goal, .line, .options button, .hud-button, .item'), 'something is outside');
      await game.shot(`${folder}/check-small.png`);
    },
  },
  'the goals, the memoirs and the hints': {
    from: { ...TRIAL, items: ['rope', 'diploma'] },
    async run(game) {
      assert.ok((await game.run('document.querySelector(".goal").textContent')).length > 5);
      await game.press('j');
      await game.until('!!document.querySelector(".journal-panel")');
      await game.shot(`${folder}/check-journal.png`);
      assert.equal(await game.run('document.querySelector(".journal-panel").getAttribute("aria-label")'), 'Memoirs');
      // One line at a time, until the last one, which is the answer.
      const more = '.margin button:not(:disabled)';
      const shown = () => game.state().then(({ hints }) => Object.values(hints).reduce((a, n) => a + n, 0));
      assert.equal(await shown(), 0);
      for (let n = 1; n <= 3; n++) {
        await game.tap(more);
        await game.sleep(100);
        assert.equal(await shown(), n);
      }
      await game.shot(`${folder}/check-hints.png`);
      await game.press('Escape');
      await game.until('!document.querySelector(".journal-panel")');
    },
  },
  'the look changes with the button, in the middle of everything': {
    from: { ...TRIAL, items: ['rope', 'diploma'] },
    async run(game) {
      await game.spot('judge');
      const before = await game.state();
      const seen = [];
      while (!seen.includes(await looks(game))) {
        const name = await looks(game);
        seen.push(name);
        await game.shot(`${folder}/check-look-${name.toLowerCase()}.png`);
        await game.press('l');
        await game.until(`document.querySelector(".hud-look")?.textContent !== ${JSON.stringify(name)}`, 30_000);
        await game.until('!running.busy', 30_000);
      }
      assert.deepEqual(seen, LOOKS);
      assert.deepEqual(await game.state(), before);
    },
  },
  'what is done to his things is seen in the pocket': {
    async run(game) {
      const picture = (id) =>
        game.run(`document.querySelector('.item[data-id="${id}"] > img:not(.laid)')?.getAttribute('src') ?? ''`);
      const label = (id) => game.run(`document.querySelector('.item[data-id="${id}"]').getAttribute('aria-label')`);
      const laid = () => game.run(`document.querySelector('.item .laid')?.parentElement.dataset.id ?? ''`);
      const puppet = () => game.run(`running.show.cast(running.state).find((c) => c.id === 'cake').puppet`);
      const combine = async (item, on) => {
        await game.tap(`.item[data-id="${item}"]`);
        await game.tap(`.item[data-id="${on}"]`);
        await game.until('running.busy || document.querySelector(".line")');
      };
      await game.spot('cake', 'hook');
      const [cake, rope] = [await picture('cake'), await picture('rope')];

      // The rope holds on to something until it is let go of again.
      await combine('rope', 'cake');
      await game.settle();
      assert.deepEqual([await label('cake'), await laid()], ['roped cake', '']);
      assert.ok((await picture('cake')) !== cake && (await picture('rope')) !== rope);
      await game.sleep(1000);
      await game.shot(`${folder}/check-pocket-roped.png`);
      await combine('cake', 'rope');
      await game.settle();
      assert.deepEqual([await picture('cake'), await picture('rope')], [cake, rope]);

      // Two other things lie on each other for as long as that is what is talked about.
      await combine('diploma', 'cake');
      await game.settle();
      assert.equal(await laid(), 'cake');
      await game.sleep(600);
      await game.shot(`${folder}/check-pocket-together.png`);

      // The bull has the cake in his mouth, and then he has bitten it.
      assert.equal(await puppet(), 'cake');
      await game.tap('.item[data-id="cake"]');
      await game.tap('.hotspots [data-id="bull"]');
      await game.until('!document.querySelector(\'.item[data-id="cake"]\')');
      await game.settle();
      const bitten = await picture('cake');
      assert.ok(bitten && bitten !== cake);
      assert.equal(await puppet(), 'cake-2');
      await game.sleep(1000);
      await game.shot(`${folder}/check-pocket-bitten.png`);
    },
  },
  'nobody walks about in a still picture': {
    settings: { stillCamera: true },
    async run(game) {
      await game.spot('cake', 'hook', 'lady');
      assert.deepEqual((await game.state()).items.includes('cake'), true);
    },
  },
};

const words = process.env.CHECKS?.split(',') ?? [''];
const wanted = Object.entries(checks).filter(([name]) => words.some((w) => name.includes(w)));
const results = [];
let next = 0;
const worker = async () => {
  while (next < wanted.length) {
    const i = next++;
    const [name, check] = wanted[i];
    const game = await open(url, check.from, { ...check.window, settings: check.settings });
    try {
      await game.begin();
      await game.settle();
      await check.run(game);
      assert.deepEqual(game.problems, []);
      results[i] = `ok      ${name}`;
    } catch (error) {
      await game.shot(`${folder}/check-failed-${i}.png`).catch(() => {});
      results[i] = `FAILED  ${name}\n${error.stack ?? error}\n${game.heard.slice(-6).join('\n')}`;
      process.exitCode = 1;
    } finally {
      await game.close();
    }
  }
};
await Promise.all(Array.from({ length: Math.max(Number(process.env.AT_ONCE) || wanted.length, 1) }, worker));
console.log(results.join('\n'));
