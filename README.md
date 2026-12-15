# Twin Pictures — Spot the Difference

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/ululnuta72/twin-pictures/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/ululnuta72/twin-pictures/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

Twin Pictures is a spot-the-difference hunt across four hand-painted picture-book
scenes — a fishing harbour at dawn, a lantern-lit night market, a snowy alpine
village and a desert oasis at golden hour. Each scene is drawn twice, side by
side, with a handful of sneaky changes hiding in the right-hand picture: a sail
changes colour, a barrel vanishes, the cat raises its tail, the snowman swaps
hats. Click a difference in either picture and it is ringed in gold on both,
named in the message bar, and ticked off the counter — "3 of 8 found, 5
differences to go". Wrong guesses cost five seconds, hints shimmer over a
quadrant without giving the spot away, and streaks of quick finds pay bonus
points with a rising chime. Finish all four scenes (8, 9, 10 and 10 differences
against a shrinking clock), then Remix mode shuffles subsets of every scene
forever, a little faster each round.

## Screenshots

![Harbor Dawn mid-hunt — three differences ringed, five still hiding](screenshots/1-harbor.jpg)
![Night Market — moon, cat, fruit and sign already found](screenshots/2-market.jpg)
![Alpine Village — a hint shimmering over the string lights](screenshots/3-alpine.jpg)
![The scene picker](screenshots/4-menu.jpg)

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080. No build step, no network: static files,
canvas painting and synthesised audio, playable offline in desktop Chrome.

- Click a difference in either picture to ring it on both
- Arrow keys / WASD steer the crosshair, Tab switches picture, Enter marks
- H: hint (three per scene) · P: pause · M: mute · R: restart · Esc: menu
- Keys 1–4 on the menu jump straight into a scene

## Layout

- `game/index.html` — the page and canvas
- `game/src/paint.js` — shared canvas primitives (clouds, lanterns, cats…)
- `game/src/scenes.js` — the four scene painters and their hidden differences
- `game/src/audio.js` — synthesised chimes, thuds and fanfares
- `game/src/main.js` — game state, input, HUD, counter, hints and Remix mode
- `main.ts` — hand-in program that copies `game/` and `screenshots/` and writes `dossier.json`
- `screenshots/` — browser renders from the game's `?shot=` scenes in `shots.json`

Licensed under the MIT License.
