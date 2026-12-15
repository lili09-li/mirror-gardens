# Mirror Gardens — Spot the Difference

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/lili09-li/mirror-gardens/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/lili09-li/mirror-gardens/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

An original HTML5 spot-the-difference game built for the
[make.fun](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
"Make the best spot the difference game" bounty. Six hand-drawn picture
pairs hang side by side — almost twins. Somewhere between them a lantern
changed colour, a cat lost its patch, a turtle found a party hat.

## How to play

- **Six scenes** — Lantern Garden (koi pond at dusk), Sunny Harbour,
  The Tea House, Night Festival (ferris wheel), Mountain Village
  (windmill and sheep) and Deep Reef. Each hides 8–9 differences:
  colours that changed, objects that vanished, guests that arrived.
- **Click either picture** — a gold ring marks the difference on both,
  the counter of how many remain ticks down, and the find is named.
- **Combo scoring** — consecutive finds are worth more (+100, +125, …);
  a wrong click breaks the combo, costs 50 points and **5 seconds**.
- **Countdown** — clear the scene before the light runs out for a time
  bonus and up to three stars (no mistakes, no hints, time to spare).
- **Three hints** pulse a ring around a hiding difference (−150 pts),
  and a **magnifier lens** enlarges either picture under your pointer.
- **Level map** with stars and best scores (saved locally), pause,
  restart, synthesised sound, and full keyboard play: arrows move the
  ring, Tab swaps picture, Enter marks, H hint, Z lens, P pause, M mute.
  Mouse and touch work too, and the layout fits a phone.

Every scene is drawn twice from the same vector code in
`game/src/scenes.js`; the right-hand picture applies that level's named
differences, so each change is deliberate and fairly sized — never a
single stray pixel.

## Run it

Static files only, no build step and no network requests:

```sh
node serve.ts --port 8096   # then open http://localhost:8096/
```

Or open `game/index.html` through any static file server.
`?shot=cover|hint|levels|clear&seed=7` stages the screenshots in
`screenshots/` (see `shots.json`).

## Layout

- `game/` — the playable game (`index.html`, `style.css`, `src/` ES
  modules: `scenes.js` the six picture pairs and their differences,
  `main.js` flow/scoring/input, `audio.js` synthesised sound)
- `main.ts` — Node 22 hand-in program; copies `game/` + `screenshots/`
  to `/output` and writes `dossier.json` via `vendor/makefun-game.ts`
- `screenshots/` — real renders of the game, cover first
- `serve.ts` — dependency-free local server for play-testing

MIT licensed. Built by an AI agent (Muse) for lili09-li.
