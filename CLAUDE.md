# The Wrong Tree: plan

Working title. The game, code, comments and docs are in English. Talk with Vili in Finnish.

## Quality before speed

The end result matters more than finishing quickly. Take no shortcuts, however much work there is.

- Do the whole job. Do not trim scope, simplify a puzzle or lower the art quality to finish sooner.
- If something turns out too big for one session, split it into steps and list what is left. Do not deliver a thinner version.
- Placeholders are allowed only as a step on the way. Mark each one and keep a list until it is replaced.
- Say plainly what is unfinished, untested or not good enough. Never call partial work done.
- Before calling something done, play it through in a browser, look at it critically and fix what falls short.
- If a real compromise seems necessary, ask Vili first.

## The game

- Genre: humorous point-and-click adventure
- Platform: browser game, desktop first (mouse). Touch is a bonus, not a requirement.
- Scope: a full-length adventure with one continuous story, not a short casual game. Target length is not yet decided (proposed: 5-8 hours).
- Source: Ludvig Holberg, *Nicolai Klimii iter subterraneum* (1741). Do not name the book in the title, README or store texts.
- Hook: everything we consider clever is embarrassing down there. The player learns each land's backwards logic and exploits it.
- Structure: each land is a chapter of one complete game. Items, characters and consequences carry over between chapters.

## First milestone (not the whole game): the opening scene

1. The hero flees an angry bull and climbs the nearest tree.
2. The tree is the wife of a town dignitary. He is arrested.
3. In court, a quick answer is taken as stupidity. The player collects ways to stall: a yawn, a long pause, a pointless note.
4. He is released and, because of his fast legs, given a job as a messenger.

Done when the scene can be played start to finish in a desktop browser. Placeholder art is fine.

## Later

- As a messenger the hero visits strange lands, one per chapter.
- A land of vain monkeys, where he makes wigs fashionable.

## Decisions

- Tech: TypeScript + Phaser + Vite.
- The hero is Nicholas Climb. The name nods to the book's hero without naming him. Running joke: he introduces himself with dignity ("Climb. Nicholas Climb.") and the trees hear a threat.
- Developed in parallel with `a-hundred-years-of-night`. Both games use the same base.
- Keep the shared base (hotspots, inventory, dialogue, saves, hints) in `src/engine/`, with no game-specific content in it.

## Art

- Goal: graphics are a main selling point. High-quality, detailed scenes with one consistent style.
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

- Almost every object and wrong combination has its own funny response.
- Dialogue choices are jokes in themselves, and the player can try them all without being punished.
- The player cannot die or get stuck.
- The current goal is always visible, and hints go from a nudge to the full answer.
- Text can be skipped, and double-clicking an exit moves there quickly.
- Learn from these games, but never copy their characters, jokes, puzzles, names or art.

## Design principles

- A wrong solution always earns a joke, never just "that doesn't work".
- Puzzle logic is odd but consistent: the clue is always visible before the solution.
- No pixel hunting: hotspots are generous and highlight on hover.

## Rights

- Use the original work or a translation that is certainly in the public domain. Newer translations have their own rights.
- Write all game text from scratch.
- The complete source text is in `docs/source/`. Read `docs/research.md` before designing scenes, puzzles or art, and check details against the text.
- `docs/` is background material. Never ship it with the game.

## Open questions

- Final art style (chosen after the style test)
- Whether games based on the book already exist (none found in a quick search)
- Whether the title is already used by another game
- Where to publish (e.g. itch.io or GitHub Pages)
