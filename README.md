# Episode One: The Glassblower of Vesper Reef

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/kerry2803/vesper-reef-deckbuilder/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/kerry2803/vesper-reef-deckbuilder/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

Maren blows glass shards into cards and climbs nine floors of branching reef
rooms to face the Vesper Leviathan. Every enemy announces its intent before
it hits — attack, guard, buff, hex or venom, with the exact number — so each
turn is a plan: spend 3 energy from a hand of five, block what you cannot
kill, and make every third card **echo** for bonus Resonance damage.

Draft 1 of 3 cards after every fight (or skip to stay lean) and build toward
Venom that ticks while you hide behind Shell block, a Barricade that never
fades, or a Resonance engine of cheap draw and energy cards that echoes
twice a turn. Elites drop relics, the tide-market sells cards and removes
starters, rest ledges heal or forge an upgrade, and the boss at floor 9 ends
the run one way or the other.

## Play

Open `game/index.html` in a desktop browser, or serve the folder. The game
is static files with no network request: DOM, ES modules and procedural
WebAudio, all under `game/`.

- **Click a card** to play it; click an enemy to target when two are up
- **Keys 1–9** play cards · **E** / Space ends the turn · **M** sound on/off
- Runs grow from a seed (`?seed=7` replays the same reef)

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # writes the entry dossier
```

## Layout

- `game/src/card-library.js` — 30 cards, three archetypes (Venom/Shell/Resonance)
- `game/src/enemy-intents.js` — 8 enemies, 2 elites, 1 boss, readable intents
- `game/src/deck-and-hand.js` — draw pile, hand, discard, exhaust
- `game/src/room-map.js` — the branching nine-floor map of rooms
- `game/src/combat-turns.js` — energy, turns, Resonance echo, run flow
- `game/src/reward-draft.js` — draft choices, 10 relics, events
- `game/src/game-renderer.js` — every screen: combat, map, draft, shop, boss
- `game/src/screenshot-scenes.js` — deterministic `?shot=` scenes
- `game/src/sound-effects.js` — procedural WebAudio, no audio files
- `game/src/seeded-random.js` — seeded runs and shuffles
- `game/src/main.js` — input, shop/rest actions, headless autotest bot
