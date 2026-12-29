# The Wrong Tree: plan

Working title. The game, code, comments and docs are in English. Talk with the maker in Finnish.

## Quality before speed

The end result matters more than finishing quickly. Take no shortcuts, however much work there is.

- Do the whole job. Do not trim scope, simplify a puzzle or lower the art quality to finish sooner.
- If something turns out too big for one session, split it into steps and list what is left. Do not deliver a thinner version.
- Placeholders are allowed only as a step on the way. Mark each one and keep a list until it is replaced.
- Say plainly what is unfinished, untested or not good enough. Never call partial work done.
- Before calling something done, play it through in a browser, look at it critically and fix what falls short.
- If a real compromise seems necessary, ask the maker first.

## The game

- Genre: humorous point-and-click adventure
- Platform: browser game, desktop first (mouse). Touch is a bonus, not a requirement.
- Scope: a full-length adventure with one continuous story, not a short casual game. Target length is not yet decided (proposed: 5-8 hours).
- Source: Ludvig Holberg, *Nicolai Klimii iter subterraneum* (1741). Do not name the book in the title, README or store texts.
- Hook: everything we consider clever is embarrassing down there. The player learns each land's backwards logic and exploits it.
- Structure: each land is a chapter of one complete game. Items, characters and consequences carry over between chapters.

## First milestone (not the whole game): the opening scene

1. The hero flees an angry bull and climbs the nearest tree.
2. The tree is the wife of a town dignitary. He is arrested, charged with climbing a lady without an introduction. Never use the book's own charge.
3. In court, a quick answer is taken as stupidity. The player collects ways to stall: a yawn, a long pause, a pointless note.
4. He is released and, because of his fast legs, given a job as a messenger.

Done when the scene can be played start to finish in a desktop browser. Placeholder art is fine.

## Later

- As a messenger the hero visits strange lands, one per chapter.
- A land of vain monkeys, where he makes wigs fashionable.

## Decisions

- Tech: TypeScript + Phaser + Vite, with our own engine (see "The engine").
- The hero is Nicholas Climb. The name nods to the book's hero without naming him. Running joke: he introduces himself with dignity ("Climb. Nicholas Climb.") and the trees hear a threat.
- Developed in parallel with `a-hundred-years-of-night`. Both games use the same engine, which is a repository of its own (see "The engine").
- The repository is public. Commits are made as `WilliZilliW` with GitHub's hidden address, set in this repository's own git config, never with a work address or any other name, also not as a co-author in the message. The submodule `src/engine` has a git config of its own: check both in a new clone with `git config --local user.email`.
- Test versions are published on GitHub Pages, in the same way as `a-hundred-years-of-night`. Decided by the maker on 28 December 2026.

## The engine

The shared base (hotspots, inventory, dialogue, saves, hints) is the repository `adventure-engine`, here as the git submodule `src/engine`. It has its own README, CLAUDE.md, tests and versions. Read `src/engine/CLAUDE.md` before changing anything there. Nothing of this game goes into it: no story, no names, no texts, not even as an example.

1. **The engine is always pushed before the game.** Otherwise the game points at a commit that nobody else can get. `git config push.recurseSubmodules check` makes git refuse the wrong order. Set it in every new clone.
2. **The game is locked to a version.** The submodule stands on a commit with a version tag, never on whatever is newest. Now: `v0.7.0`.
3. **An update is accepted only when the tests and the play-through succeed with it.** Until then the game stays on the version it has.
4. **A new version must not break the other game.** Before a version is tagged, run the tests and the play-through of `a-hundred-years-of-night` with it too.

Taking a new version into use:

1. Read what it means for a game in `src/engine/CHANGELOG.md`.
2. `git -C src/engine fetch --tags`, then `git -C src/engine checkout` with the tag of the version.
3. Run the tests and the play-through. If something fails, go back with `git submodule update`.
4. Commit `src/engine` by itself, with the version in the message. Then push.

If `src/engine` is empty: `git submodule update --init`. Do not run `npm install` in `src/engine`: it uses the packages of the game.

## Art

- Goal: graphics are a main selling point. High-quality, detailed scenes with one consistent style.
- Decided by the maker on 29 December 2026: **in the view from the side the whole figure, and not only the face, is turned 30 to 45 degrees towards the player**, at the same angle in every position, also in walking. The chest, both shoulders and both eyes are seen, the farther eye is narrower, nose and mouth lie inside the face, and only the nearer ear is seen. Views from the front and from behind stay as they are. Nothing is painted from an older drawing. One figure at a time is drawn again, and the maker approves the drawing before it is painted. A figure does things with the same hand whichever way it looks: the right one, unless it is left-handed.
- Decided by the maker on 29 December 2026: **nothing is turned over.** Every figure that is painted gets pictures of its own for looking to the left: every position and every face. So the pocket stays on its hip and everybody does things with the same hand. In the engine that is `bothWays` (`src/engine/docs/art.md`). A figure gets it when it is drawn again, and until all its pictures to the left are there it is turned over as before.
- Every scene is built in layers so it can have depth, light and ambient movement.
- Art loads per chapter so the browser game still starts fast.
- Art is made with AI, without new subscriptions or paid APIs. Use free tools only.
- Style test first: make the opening scene in several styles and compare them in the browser: 18th-century engraving (front-runner), painted storybook, drawn animation with clear outlines.
- Engraving style: cut-out collage of public-domain engravings, coloured and animated like paper puppets. The humour comes from stiff, dignified figures behaving absurdly. Check and record the licence of every source image.
- The best style reference is the set of 1845 plates in `docs/source/illustrations-1845/`: img02, img15, img18, img24, img27 and img32.
- What the test must answer: is it funny in motion, do faces show emotion, and do hotspots stand out from the dense line work?
- After the choice, write a style guide with reference images and fixed prompts so characters and rooms stay consistent.
- Make one finished-quality scene before producing the rest. It sets the bar for style and workload.

## Role models

These guide humour and gameplay, not the look. The art style is decided by the style test.

Main models:

- *Monkey Island 1-2* and *Simon the Sorcerer*: an overconfident hero nobody takes seriously, dry dialogue, funny replies to almost every action, item puzzles.

Modern models:

- *Return to Monkey Island* (2022): clear goals, a to-do list, a built-in hint system and simple mouse controls. Our benchmark for approachability.
- *The Procession to Calvary* (2020): deadpan absurdity with dignified old figures. We must stand apart from it with our own world, tree people and a longer continuous story.
- *Lost in Play* (2022): expressive animation and visual jokes that work without words.

Also useful:

- *Day of the Tentacle*: silly but consistent puzzle logic.
- *Discworld*: satire of a whole society. Also a warning about puzzles that are too obscure.

What this means in practice:

- Almost every object, and every item used on a place or a person, has its own funny response. Carried items are different: see the design principles.
- Dialogue choices are jokes in themselves, and the player can try them all without being punished.
- The player cannot die or get stuck.
- The current goal is always visible, and hints go from a nudge to the full answer.
- Text can be skipped, and double-clicking an exit moves there quickly.
- Learn from these games, but never copy their characters, jokes, puzzles, names or art.

## Design principles

The rules for puzzles, structure, interface, texts, hints and access are in `src/engine/docs/game-design.md`. Read them before designing or building anything, and refer to them by number. On top of them, in this game:

- A wrong solution always earns a joke, never just "that doesn't work".
- Two carried items can be used on each other only when they are meant to be combined. A click on any other item takes that one in the hand, without a joke. Decided by the maker on 28 December 2026.
- What a text says has happened to a thing is seen in its picture, in the scene and in the inventory.
- Puzzle logic is odd but consistent: the clue is always visible before the solution.
- No pixel hunting: hotspots are generous and their name shows beside the cursor on hover, without a frame. One key shows them all with frames.

## Rights

- Use the original work or a translation that is certainly in the public domain. Newer translations have their own rights.
- Write all game text from scratch.
- The complete source text is in `docs/source/`. Read `docs/research.md` before designing scenes, puzzles or art, and check details against the text.
- `docs/` is background material. Never ship it with the game.

## Open questions

- Final art style (chosen after the style test)
- Whether games based on the book already exist (none found in a quick search)
- Whether the title is already used by another game
- Where to publish the finished game (e.g. itch.io). Until then the test versions are on GitHub Pages.
