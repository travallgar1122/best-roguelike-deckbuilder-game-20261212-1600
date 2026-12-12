# EMBERFALL DECK — The Ashen Spire

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/travallgar1122/best-roguelike-deckbuilder-game-20261212-1600/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/travallgar1122/best-roguelike-deckbuilder-game-20261212-1600/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

An original roguelike deckbuilder for the make.fun bounty
[best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600).

Climb nine branching floors of the Ashen Spire. Every room is a choice —
battle, elite, rest, shop, event, or the boss waiting at the top. In combat
you spend 3 Energy a turn from a hand of five cards while each enemy wears
its next move above its head, so every turn is a small planning puzzle:
block the Crater Fist, race the venom, brand the brute Vulnerable before the
Magma Cleave lands. HP, gold and your deck persist between floors; victories
offer one of three new cards, elites drop relics, rests heal or upgrade, and
the Cinder Market sells cards, relics and card removal.

21 original cards (attacks, skills, powers), 7 enemy types plus The Ashen
Warden, 8 relics, status effects (Vulnerable, Weak, Poison, Strength,
Thorns), exhaust, reshuffling discard piles, seeded runs (`?seed=`), and
synthesised WebAudio. No libraries, fonts, images or network requests —
everything is vanilla JS, CSS and canvas-free DOM art.

## Controls

| Input | Action |
| --- | --- |
| Click a glowing room | Travel there |
| Click a card | Play it (then click a target if asked) |
| 1–9 | Play the card in that hand slot |
| E | End turn |
| Esc | Cancel targeting / close overlay |
| M | Mute |

## Run it locally

Requires Node.js 22.18 or later.

```sh
node serve.ts            # then open http://localhost:8080/?seed=1
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # build the dossier
```

Screenshot states are built in: `?shot=start|play|end&seed=1` (see
`shots.json`).

## Layout

- `game/src/config.js` — run tuning and node metadata
- `game/src/random.js` — seeded mulberry32 RNG
- `game/src/cards.js` — the 21-card pool, starter deck, rewards, prices
- `game/src/enemies.js` — enemy intent scripts and relics
- `game/src/map.js` — branching nine-floor spire generation
- `game/src/combat.js` — energy, piles, block, statuses, intents
- `game/src/render.js` — every screen as HTML
- `game/src/audio.js` — WebAudio synth and ambient drone
- `game/src/shots.js` — deterministic screenshot autopilot states
- `game/src/main.js` — run state, node routing, input
- `main.ts` — copies `game/` + `screenshots/` out and writes `dossier.json`

MIT licensed; see `LICENSE`.
