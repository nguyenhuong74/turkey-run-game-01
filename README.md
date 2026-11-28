# Gobble Run — A Thanksgiving Escape

[![make.fun](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/nguyenhuong74/turkey-run-game-01/rank.svg)](https://make.fun/bounty/turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/nguyenhuong74/turkey-run-game-01/reward.svg)](https://make.fun/bounty/turkey-run-game-01)

Thanksgiving is coming — and you are the main course. **Gobble Run** is a
2D canvas escape game: a turkey flees the farmyard, outruns the farmer,
leaps the oven, slides under the carving knife, grabs the corn and tries to
reach the woods 1200m away.

## How to play

Serve `game/` with any static server and open `game/index.html` in desktop
Chrome. No build step, no network request, no libraries — plain canvas and
the standard library only.

- **SPACE / click** — jump
- **DOWN** — slide under the dangling carving knife
- **R** — restart after being caught or escaping
- **M** — mute

The farmer chases from the left: every stumble lets him close in, every
corn you grab pushes him back. Lose all 3 hearts, or let him reach you,
and you are caught. Survive 1200m through the farmyard, the barn lane and
the kitchen, and you escape.

## Files

- `game/index.html` + `game/src/*.js` — the game (config, RNG, audio,
  input, turkey, farmer, hazards, world, rendering, main loop)
- `screenshots/` — renders of the game's own code in headless Chrome
- `main.ts` — copies `game/` and `screenshots/` to `/output` and writes
  `dossier.json` with the vendored make.fun library
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged

## Built with make.fun

This entry was built for the [turkey escape game bounty](https://make.fun/bounty/turkey-run-game-01)
on make.fun. My referral link: https://make.fun/?ref=6nfavmbn
