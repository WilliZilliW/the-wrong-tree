# The Wrong Tree: plan

Working title. The game, code, comments and docs are in English. Talk with Vili in Finnish.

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

## Art

- Goal: graphics are a main selling point. High-quality, detailed scenes with one consistent style.
- Every scene is built in layers so it can have depth, light and ambient movement.
- Art loads per chapter so the browser game still starts fast.
- Style is not yet decided. Proposed: a lush hand-painted storybook look with a hint of 18th-century engravings, warm light and expressive tree characters.
- Make one finished-quality scene before producing the rest. It sets the bar for style and workload.

## Design principles

- A wrong solution always earns a joke, never just "that doesn't work".
- Puzzle logic is odd but consistent: the clue is always visible before the solution.
- No pixel hunting: hotspots are generous and highlight on hover.

## Rights

- Use the original work or a translation that is certainly in the public domain. Newer translations have their own rights.
- Write all game text from scratch.
- Check details against the original before relying on them. This plan was written without consulting the text.

## Open questions

- Engine or tech (proposed: trial the first milestone with quest'n'click at a pinned version, fall back to TypeScript + Phaser; not yet decided)
- Final art style, and who makes the art
- Whether the engine can deliver the lighting, layers and effects the art needs (test this in the first milestone)
- The hero's name (the book's name would reveal the source)
- Whether games based on the book already exist
- Whether the title is already used by another game
- Where to publish (e.g. itch.io or GitHub Pages)
