[![make.fun](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95.svg)](https://make.fun/c/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![rank](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/DLiiMaGaming/lullock-20261129/rank.svg)](https://make.fun/c/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![reward](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/DLiiMaGaming/lullock-20261129/reward.svg)](https://make.fun/c/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)

# Lullock — the bedtime puzzle that dims you to sleep

A complete, original 2D bedtime puzzle built for
[make.fun's "Lullock: the bedtime puzzle that dims you to sleep" bounty](https://make.fun/c/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95).
Bounty page: [Lullock on make.fun](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)

One session is one slow rotating puzzle: eight sleepy stars ride a ring
around a drowsy moon. Turn the ring — drag it, or use the arrow keys —
until a star glows beside its nest, then tap it to tuck it in. Every
tucked star dims the room a little more and quiets the soft hum, until
all eight are asleep and the session closes on a short breathing cue:
three slow breaths, in and out, then goodnight. Each night the nests
sit a little differently, so no two nights ask for quite the same turns.

There is no score, no timer, no fail state and no fast action. The whole
point is a calm wind down for a tired adult who plays to switch off.

## How to play

Open `game/index.html` in a desktop browser (no build step, no network —
every file the game loads lives under `game/`), or serve it with:

```sh
node serve.ts   # http://localhost:8080
```

| Key / gesture | Action |
| --- | --- |
| Drag the ring | Turn it, slowly |
| `←` / `→` | Turn the ring |
| Click a glowing star / `Space` | Tuck the star into its nest |
| `M` | Mute the hum |
| `R` | Begin another quiet night (after goodnight) |

## Files

- `game/src/config.js` — palette and tuning (speeds, angles, breath timings)
- `game/src/puzzle.js` — the ring, the stars, the nests, and the dusk
- `game/src/dusk.js` — how the sky, moon and far stars dim
- `game/src/breath.js` — the closing breathing cue
- `game/src/audio.js` — the soft hum and the tuck-in chime (WebAudio, no files)
- `game/src/render.js` — all canvas drawing
- `game/src/input.js` — pointer and keyboard input
- `game/src/shots.js` — the `?shot=` presets for the screenshots
- `game/src/main.js` — the loop and the session's phases
- `main.ts` — hands the entry in: copies `game/` and `screenshots/` to
  `/output` and writes `dossier.json` with the vendored make.fun library

## License

MIT — see [LICENSE](LICENSE).
