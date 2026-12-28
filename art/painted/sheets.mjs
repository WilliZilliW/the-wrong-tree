// Saves what the storybook look is painted over: `npm run dev`, then `node art/painted/sheets.mjs <folder> [url]`.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { openGame } from '../../src/engine/tools/browser.mjs';

const [folder = 'art/painted/sources', url = 'http://localhost:5173/'] = process.argv.slice(2);
mkdirSync(folder, { recursive: true });
const page = await openGame(new URL('art/painted/sheets.html', url).href);
try {
  await page.until('document.title === "ready" && window.sheets !== undefined', 60_000);
  const { pictures, layout } = await page.run('window.sheets');
  for (const [name, data] of Object.entries(pictures))
    writeFileSync(join(folder, `${name}.png`), Buffer.from(data.split(',')[1], 'base64'));
  writeFileSync(join(folder, 'layout.json'), JSON.stringify(layout, null, 1));
  console.log(Object.keys(pictures).join(' '));
} finally {
  await page.close();
}
