[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/imart2/emberfall-resonance/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/imart2/emberfall-resonance/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

# Emberfall Resonance — Heat, Resonance, and a burning spire

A complete, original roguelike deckbuilder for the make.fun bounty
["Make the best roguelike deckbuilder game"](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
(best-roguelike-deckbuilder-game-20261212-1600). It runs offline in a desktop
browser from static files, with no network request, no library and no build step.

## The idea: Heat & Resonance

Every card belongs to a school — **🔥 Ember**, **❄ Frost** or **◆ Stone** — and
playing it heats that school by 1 on a meter that is always on screen — and Heat carries between fights, so Resonance is a plan built across rooms. Fill a
meter to 5 and it **RESONATES**:

- **Ember Resonance** burns *all* enemies for 12.
- **Frost Resonance** freezes every enemy intent for a turn.
- **Stone Resonance** raises an 18-Block wall and heals you.

So drafting is a real decision: build one school deep and resonate every
fight, or splash all three and detonate twice. At 4/5 a school is **primed**:
a banner names the payoff ("ONE CARD TO RESONANCE: BURNS ALL ENEMIES!"), the
meter pulses, and every card that would detonate it rises out of your hand
wearing a ⚡ RESONATES! ribbon — the twist is readable at a glance, and the
map screen shows all three meters and their payoffs between fights. The **12-floor branching map**
(fights, elites, shops, rests, events, a treasure cache, the Spire Warden on
floor 12) stays visible in the left rail even mid-combat, enemy **intents**
are big readable badges, and your **hand, energy orb, draw/discard piles**
anchor the bottom of the screen.

## How to play

Open `game/index.html` in desktop Chrome (or run `node serve.ts` and open
http://localhost:8080). Click **Begin the climb**, then a glowing map room.

- **Mouse:** click a card to play it, click an enemy to target it, click map
  rooms to climb, click potions to drink them.
- **Keyboard:** 1–9 play cards, Space ends the turn, M toggles sound.
- 30 cards, 8 relics, 4 potions, 9 enemy types, elites, a shop with card
  removal, rest sites, random events, and a boss with a five-move pattern.
  Runs are seeded (`?seed=...`) and every run drafts a different deck.

## What is in the game

- `game/index.html` — page shell: map rail, HUD, Heat bar, arena, hand.
- `game/style.css` — the deep-night spire look; cards glow by school.
- `game/src/cards.js` — 30 cards in three Heat schools, relics, potions.
- `game/src/enemies.js` — 9 enemies with telegraphed intents, encounter tables.
- `game/src/map.js` — seeded RNG and the 12-floor branching spire map.
- `game/src/combat.js` — combat rules and the Heat/Resonance system.
- `game/src/render.js` — DOM rendering of map, HUD, Heat, arena, hand, panels.
- `game/src/sprites.js` — hand-drawn SVG fighters: the Emberwalker and all
  nine foes, original vector art (no emoji), plus the full-spire map arena.
- `game/src/audio.js` — WebAudio-synthesised sound, no audio files.
- `game/src/main.js` — run state machine: rooms, rewards, shop, rest, events, boss.

## Hand-in

`main.ts` copies `game/` and `screenshots/` to `/output` and writes
`/output/dossier.json` with `buildDossier` from `vendor/makefun-game.ts`
(the kit's copy, unchanged). `LICENSE` is MIT.

Local check: `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`
