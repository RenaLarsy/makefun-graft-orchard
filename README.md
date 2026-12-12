# GRAFT — The Clockwork Orchard

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/RenaLarsy/makefun-graft-orchard/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/RenaLarsy/makefun-graft-orchard/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)


A roguelike deckbuilder about fruit. You are the keeper of a clockwork orchard.
Climb **12 branching rows** — pest fights, elites, a market cart, hearths and
strange groves — and face **Old Man Winterroot**, the first frost wearing a tree.

Built for the make.fun "best roguelike deckbuilder game" bounty. Plain static
files, no build step, no network, no assets: every picture is inline SVG drawn
in code and every sound is a WebAudio oscillator.

## Play

```sh
node serve.ts        # then open http://localhost:8080
```

Or serve `game/` with any static file server. Add `?seed=anything` for a
custom orchard; the title screen also offers a daily seed.

## The two signature mechanics

- **RIPEN / ROT** — cards you hold overnight ripen at dawn: +2 damage/Block per
  golden pip, up to 3. Hold a fourth dawn and the card **rots** in your hand:
  discarded, you take 2 damage and gain Blight. Every hand is a timing puzzle.
- **GRAFT** — play a Graft card, then pick two hand cards: they fuse into one
  named **hybrid** (Seedling Strike + Thorn Hedge → *Applethorn*) with merged
  effects. Hybrids stay in your deck after the fight, so your deck literally
  grows new fruit.

## Combat

- ☀ **Sunlight** is your energy (3 per dawn); draw 5 cards a turn.
- Pests show their **intent** before they act: ⚔ attack, 🛡 harden, ☠ blight,
  ❄ frost (steals tomorrow's Sunlight), ➕ summon, ⬆ buff. Plan around it.
- Statuses: 🌳 Rooted (block that persists), 🌵 Thorn (reflect), 🌸 Bloom
  (+damage), ☠ Blight (damage each dawn), ✂ Pruned (+50% damage taken),
  ▼ Weak (−25% damage dealt).
- 34 cards across Strike / Guard / Bloom / Graft, 9 pest kinds plus an elite
  (the Hollow Scarecrow) and the boss, 12 relic tools, card rewards (choose
  1 of 3), a shop (buy/prune), rest (heal or upgrade), and grove events.

## Controls

Mouse everywhere. Keys: **1–9** play/select a card, **E**/Space end turn,
**D** deck viewer, **H** help, **M** mute, **Esc** cancel.

## Layout

- `game/index.html`, `game/style.css` — page shell and the orchard look
- `game/src/` — one job per file: `rng`, `cards`, `enemies`, `relics`, `map`,
  `state`, `combat` (turn engine), `flow` (rewards/shop/rest/events),
  `render`, `art` (SVG), `fx`, `audio`, `input`, `shots`, `main`
- `main.ts` — hand-in: copies `game/` + `screenshots/` and writes the dossier
- `screenshots/` — cover (mid-battle), map, reward, boss
