# The Wrong Tree

A humorous point-and-click adventure for a desktop browser.

A penniless student falls into a world inside the Earth, where the trees walk, talk and consider themselves highly civilised. Then he climbs the wrong one.

Status: the opening scene can be played from start to finish. The look of the game is not decided: the button in the upper right corner, or the key L, changes between three ([what was learned from them](docs/style-test.md)). The sounds are recordings from free libraries, and nobody has chosen between them by ear yet.

## Playing it on your own computer

```
git clone --recurse-submodules https://github.com/WilliZilliW/the-wrong-tree
cd the-wrong-tree
npm install
npm run dev
```

If `src/engine` is empty, `git submodule update --init` fetches the engine.

| Command | What it does |
|---|---|
| `npm run check` | Types, style and tests. One test plays every order of actions |
| `npm run playtest` | Plays the scene in a real browser and checks what only a browser can show. Needs `npm run dev` beside it |
| `npm run sounds` | Fetches the recordings of `art/sounds.ts`, cuts them and makes them equally loud. `art/sounds.html` plays them all. Needs `ffmpeg` |
| `npm run build` | The finished game in `dist/` |
| `npm run publish-pages` | Builds it and puts it on GitHub Pages |

## What is where

- `src/game/`: the rules, the texts, the puzzles and the hints. Nothing here knows how anything looks.
- `src/show/`: who stands where, how they move and what is seen when something happens.
- `src/looks/`: the looks. Each one draws the same people and places in its own way.
- `src/engine/`: the engine, [a repository of its own](https://github.com/WilliZilliW/adventure-engine).
- `art/`: the scripts that make the pictures, and the list of the sounds.
- `docs/`: background and plans. Never shipped with the game.

See [CLAUDE.md](CLAUDE.md) for the plan and [CREDITS.md](CREDITS.md) for sources and licences.
