/**
 * Builds the game and puts it on GitHub Pages.
 *
 *     node tools/publish.mjs             builds, checks and publishes
 *     node tools/publish.mjs <folder>    only builds and checks, into <folder>/the-wrong-tree
 *
 * What is published is always a commit that GitHub has too, with a version of the engine that has been pushed. A trial
 * into a folder can be made at any time.
 *
 * Only the finished files are published, in a branch of their own that is replaced every time. The sources and the
 * documents do not go with them, and the author is GitHub's anonymous address of the account.
 */
import { execFileSync, spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const REPOSITORY = 'WilliZilliW/the-wrong-tree';
const NAME = REPOSITORY.split('/')[1];
const AUTHOR = ['WilliZilliW', '33025078+WilliZilliW@users.noreply.github.com'];
const BRANCH = 'gh-pages';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const only = process.argv[2];
const source = (...args) => execFileSync('git', args, { cwd: root, encoding: 'utf8' }).trim();
let from = '';

if (!only) {
  const branch = source('branch', '--show-current');
  const changed = source('status', '--porcelain');
  if (changed) throw new Error(`Commit these first, so that what gets published can be found again:\n${changed}`);
  const [there] = source('ls-remote', 'origin', `refs/heads/${branch}`).split('\t');
  if (!branch || there !== source('rev-parse', 'HEAD')) throw new Error(`Push ${branch || 'a branch'} first`);
  from = `${branch} ${source('rev-parse', '--short', 'HEAD')}`;
  const engine = (...args) => spawnSync('git', ['-C', 'src/engine', ...args], { cwd: root, encoding: 'utf8' }).stdout.trim();
  const version = engine('describe', '--exact-match', '--tags', '--match', 'v*', 'HEAD');
  if (!version) throw new Error('The engine in src/engine is not a version. Check out one of its tags');
  // GitHub has to have the same commit under the same tag.
  if (!engine('ls-remote', '--tags', 'origin', `${version}*`).includes(engine('rev-parse', 'HEAD')))
    throw new Error(`Push ${version} of the engine first`);
  console.log(`${from} with the engine ${version}`);
}

const build = spawnSync('npm', ['run', 'build'], { cwd: root, encoding: 'utf8' });
if (build.status !== 0) throw new Error(`Not built:\n${(build.stdout + build.stderr).slice(-3000)}`);

const work = only ? resolve(only) : mkdtempSync(join(tmpdir(), 'tree-pages-'));
const site = join(work, NAME);
if (existsSync(site)) throw new Error(`${site} is there already`);
mkdirSync(site, { recursive: true });
cpSync(join(root, 'dist'), site, { recursive: true });
// The licences of what is in the game go with it.
cpSync(join(root, 'CREDITS.md'), join(site, 'CREDITS.md'));
// Without this GitHub leaves out files that it takes for its own.
writeFileSync(join(site, '.nojekyll'), '');

const files = readdirSync(site, { recursive: true })
  .map((f) => join(site, f))
  .filter((f) => statSync(f).isFile());
/** Paths of this computer, and the names that must never be in the game. */
const PRIVATE = /\/Users\/|\/home\/|holberg|klimi|niels klim|subterran/i;
const leaks = files.filter((f) => {
  if (!/\.(html|js|css|json|txt|md|webmanifest|map)$/.test(f)) return false;
  const text = readFileSync(f, 'utf8');
  return PRIVATE.test(text) || text.includes(homedir() + '/');
});
if (leaks.length > 0) throw new Error(`Not for publishing:\n${leaks.join('\n')}`);
const size = files.reduce((sum, f) => sum + statSync(f).size, 0) / 1e6;
console.log(`${files.length} files, ${size.toFixed(1)} MB`);

if (!only) {
  const git = (...args) => execFileSync('git', args, { cwd: site, encoding: 'utf8' });
  git('init', '-q', '-b', BRANCH);
  git('config', 'user.name', AUTHOR[0]);
  git('config', 'user.email', AUTHOR[1]);
  git('add', '-A');
  git('commit', '-q', '-m', `The game as of ${from}`);
  git('push', '-q', '--force', source('remote', 'get-url', 'origin'), BRANCH);
  rmSync(work, { recursive: true, force: true });
  const [owner] = REPOSITORY.toLowerCase().split('/');
  console.log(`Published. In a minute or two at https://${owner}.github.io/${NAME}/`);
}
