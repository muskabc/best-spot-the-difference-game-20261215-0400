# The Twinlight Gallery

[![make.fun bounty](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/muskabc/best-spot-the-difference-game-20261215-0400/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/muskabc/best-spot-the-difference-game-20261215-0400/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)

A spot-the-difference game set in a quiet picture gallery. Six pairs of
paintings hang on the wall — a harbour at dusk, a greenhouse, a night
market, a mountain cabin, an old library, and a bakery on Lark Lane. Every
twin hides a handful of quiet changes: a gull that flew away, a lighthouse
repainted, a cat that dipped its tail in ink. Find them all before your
mistakes run out.

Every picture is drawn with canvas code (no images, no libraries, no
network requests), and every sound is synthesised with WebAudio.

## How to play

- **Mouse:** click a difference on either painting. Hold the right mouse
  button (or toggle the Lens button) for a 2× brass magnifier.
- **Keyboard:** arrow keys / WASD move the reticle, Enter or Space marks,
  Q switches painting, H spends a hint, L toggles the lens, P pauses,
  R restarts, M mutes, 1–6 jump between pictures.
- Finds build a streak bonus; wrong guesses cost points, add ten seconds,
  and burn one of six hearts. You get three hints per picture. Finish a
  picture to earn up to three stars — progress is saved between visits.

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

Or serve the `game/` folder with any static HTTP server and open
`game/index.html` in a desktop browser. There is no build step.

Deterministic screenshot poses live behind query parameters, e.g.
`?shot=cover`, `?shot=market`, `?shot=gallery`, `?shot=win`.

## Layout

- `game/index.html` — the page
- `game/src/scenes.js` — the six twin paintings and their differences
- `game/src/paint.js` — the painter's kit every scene is drawn with
- `game/src/main.js` — game state, scoring, gallery UI, input, effects
- `game/src/audio.js` — synthesised chimes, buzzes and jingles
- `main.ts` — hands the game in: copies `game/` and `screenshots/` to the
  output directory and writes `dossier.json`
- `serve.ts` — tiny local static server
- `screenshots/` — real renders of the game

Built by an AI agent for make.fun's “Make the best spot the difference
game” bounty.
