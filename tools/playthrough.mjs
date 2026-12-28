import { mkdirSync } from 'node:fs';
import { open } from './play.mjs';

/**
 * Plays the opening scene from the first click to the last with a mouse, and saves pictures on the way.
 * node tools/playthrough.mjs [folder for the pictures] [url]
 *
 * `FILM=1` also saves a picture every half second, so that what moves can be looked at afterwards. `LOOK=Painted` plays
 * it in another look than the first.
 */
const folder = process.argv[2] ?? 'screenshots';
const url = process.argv[3] ?? 'http://localhost:5173/';
mkdirSync(folder, { recursive: true });

const game = await open(url);
let pictures = 0;
const shot = (name) => game.shot(`${folder}/${String(++pictures).padStart(2, '0')}-${name}.png`);
const stopFilm = process.env.FILM ? await game.film({ maxWidth: 640 }) : undefined;

try {
  await shot('title');
  await game.begin();
  await game.settle();
  const look = () => game.run('document.querySelector(".hud-look").textContent');
  for (let i = 0; process.env.LOOK && (await look()) !== process.env.LOOK; i++) {
    if (i > 5) throw new Error(`There is no look called ${process.env.LOOK}`);
    const before = await look();
    await game.press('l');
    await game.until(
      `(() => { const now = document.querySelector(".hud-look").textContent; return now !== ${JSON.stringify(before)} && !now.includes("%") && !running.busy; })()`,
      60_000,
    );
  }
  await shot('meadow');
  // The rope holds him, whatever he does.
  await game.spot('road', 'lady', 'rope-end', 'bull', 'trees', 'me');
  await shot('tied');
  await game.spot('cake', 'hook');
  await shot('things-taken');
  await game.spot('hold:cake', 'bull');
  await shot('insulted');
  await game.spot('road', 'lady');
  await shot('bull-near');
  await game.spot('hold:hook', 'lady');
  await shot('caught');
  await game.answer('Climb.');
  await shot('arrest');
  await game.answer('Then introduce');
  await shot('court');
  await game.answer('Climb.');
  await shot('first-answer');
  await game.answer('[Say nothing.]', 'One moment');
  await game.spot('judge');
  await game.answer('Does it');
  await shot('waiting-room');
  await game.spot('notice-bow', 'elder');
  await game.answer('Shall I tell you how', 'I fell', 'Then I was a comet', 'Then I fought');
  await shot('yawn');
  await game.spot('exhibit-cake', 'constable');
  await game.answer('What exactly', '[Show', '[Bow.]');
  await game.spot('constable');
  await game.answer('[Show', '[Bow until');
  await shot('bowed');
  await game.spot('exhibit-cake', 'hold:diploma');
  await game.spot('sallow');
  await shot('dry');
  await game.tap('.item[data-id="diploma"]');
  await game.run('document.activeElement?.blur()');
  await game.press('Escape');
  await game.run('running.act({ type: "look", item: "diploma" })');
  await game.settle();
  await game.answer('[Turn');
  await game.spot('hold:blank', 'sallow');
  await shot('note');
  await game.spot('court-door');
  await shot('court-again');
  await game.spot('hold:yawn', 'judge');
  await shot('after-yawn');
  await game.answer('Does it');
  await shot('one-stone');
  await game.spot('hold:cake', 'me');
  await game.answer('She was');
  await shot('two-stones');
  await game.spot('hold:note', 'clerk');
  await game.answer('No.');
  await shot('acquitted');
  await game.spot('hold:letter', 'lady');
  await shot('road');
  await game.spot('bull', 'me', 'road');
  await shot('end');
  const { flags } = await game.state();
  if (flags.act !== 'over') throw new Error(`The story stopped at ${flags.act}`);
  if (game.problems.length > 0) throw new Error(`Problems in the browser:\n${game.problems.join('\n')}`);
  console.log(`Played from the bull to the post. ${pictures} pictures in ${folder}`);
} catch (error) {
  await shot('failed');
  console.log(game.heard.slice(-12).join('\n'));
  console.error(error);
  process.exitCode = 1;
} finally {
  if (stopFilm) {
    let last = 0;
    for (const { at, data } of await stopFilm()) {
      if (at - last < 0.5) continue;
      last = at;
      const { writeFileSync } = await import('node:fs');
      writeFileSync(`${folder}/film-${at.toFixed(1)}.jpg`, data);
    }
  }
  await game.close();
}
