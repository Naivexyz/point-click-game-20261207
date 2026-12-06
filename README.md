# The Last Light of Gull Rock

[![make.fun bounty](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/Naivexyz/point-click-game-20261207/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/Naivexyz/point-click-game-20261207/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard)

A complete original point and click adventure that runs offline in a desktop
browser from static files — no build step, no network.

## The game

Mara, keeper of Gull Rock lighthouse, has one night to put things right:
the great lamp is dark, its Fresnel lens is gone, and the night ferry
rounds the point at dawn. Click a glowing spot and Mara walks there and
uses it at once.

- **Three tasks:** find the brass key on its hook by the cottage door, open
  the old sea chest, relight the great lamp.
- **An NPC who remembers:** Barnacle the gull perched on the railing gives
  a different hint at every stage — where the key hangs, where the lens is
  hidden, how to mind the third step — and cheers when the light returns.
- **Puzzles from the story, not from combining everything:** the key opens
  the chest, the lens lights the lamp; the oil flask and spare wick answer
  honestly when used in the wrong place.
- **Feel:** a cursor that names what will answer back, a typewriter
  dialogue box, walking that starts the moment you click, click ripples,
  synthesized chimes, and a sweeping beam once the lamp is lit.

## Play

```sh
node serve.ts
# open http://localhost:8080
```

Click a glowing hotspot to walk there and use it. Click an inventory item
to select it, then click a hotspot to use it there. Keys `1`–`4` select
inventory, `R` restarts, `Esc` closes dialogue.

## Layout

- `game/index.html` — the page; `game/style.css` — page chrome
- `game/src/config.js` — palette, hotspot layout, dialogue script, tasks
- `game/src/state.js` — game state, inventory, flags, NPC memory
- `game/src/painter.js` — the painted dusk scene, Mara, props, inventory
- `game/src/dialogue.js` — dialogue box and typewriter reveal
- `game/src/hotspots.js` — pointer, hover cursor, walking to a hotspot
- `game/src/puzzles.js` — the three tasks and the gull's memory
- `game/src/audio.js` — synthesized WebAudio chimes, no sound files
- `game/src/main.js` — game loop and input wiring
- `game/src/shots.js` — staged frames for the screenshots
- `main.ts` — hands the game in: copies `game/` and `screenshots/` to
  `/output` and writes `dossier.json` with the vendored make.fun library
- `screenshots/` — four real renders of the game's own code

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

MIT licensed. Built for the [make.fun best point and click game bounty](https://make.fun/bounty/best-point-and-click-game-20261206-2000).
