# Emberledger

[![make.fun bounty](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/c/best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/shania00123/best-roguelike-deckbuilder-game-20261212-1600/rank.svg)](https://make.fun/c/best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/shania00123/best-roguelike-deckbuilder-game-20261212-1600/reward.svg)](https://make.fun/c/best-roguelike-deckbuilder-game-20261212-1600)
Bounty: https://make.fun/c/best-roguelike-deckbuilder-game-20261212-1600

An original roguelike deckbuilder about an ember accountant settling debts in the Ashen Vault. Build a deck from 26 cards that combo (Kindle burn, Vulnerable windows, Chain Reaction counting your attacks), read every enemy's telegraphed intent before it lands, and choose your road on a branching map of fights, elites, shops, rests and treasure rooms — every path ends at THE AUDITOR. It runs offline from static files with no network request.

## Play

Open `game/index.html` in a desktop browser and begin the run.

- **Cards** — click a card, then click its target (single-enemy cards ask; self/AoE cards fire at once), or press **1–9** for the hand left to right. **E / Enter** ends the turn.
- **Energy** — 3 per turn, shown in the glowing orb; unspent energy is lost, so plan the whole hand.
- **Intents** — every enemy shows its next move as icon + number + label (⚔ 11 Slam, ▼ DEBUFF Blot, ⚔ 7×3 Balance Due). Block the big ones, punish the buffs.
- **Map** — 9 rooms deep, branching: elites pay relics, shops sell cards/relics and **remove cards to thin your deck**, rests heal 30% or upgrade a card forever, treasure holds gold and relics.
- **Deck (D)** and **Map (M)** overlays any time; **N** mutes the synthesised WebAudio sounds.
- Win by settling THE AUDITOR; lose and the run summary still shows rooms, fights, damage, gold, deck and relics. Every seed (`?seed=123`) stages a different road.

Status effects: Block absorbs damage, Weak cuts attacks by 25%, Vulnerable adds 50% damage taken, Kindle burns each turn, Strength/Dexterity scale your cards, and 10 relics bend the rules of every fight.

## Files

- `game/index.html` + `game/style.css` — page, cards, intents, map and screens
- `game/src/config.js` — run shape, map size, prices, icons
- `game/src/random.js` — seeded generator, so a screenshot seed always stages the same run
- `game/src/cards.js` — the 26-card pool, upgrades, reward and shop pricing
- `game/src/enemies.js` — 9 enemies with telegraphed intent move cycles, encounters by depth
- `game/src/relics.js` — 10 run-long relics
- `game/src/map.js` — branching room map: fights, elite, shop, rest, treasure, boss
- `game/src/state.js` — run state, shop/reward/treasure construction, deck counts
- `game/src/combat.js` — energy, hand, block, statuses, intent execution, rewards
- `game/src/render.js` — every screen: combat, map, reward, shop, rest, treasure, summary
- `game/src/input.js` — keyboard and mouse
- `game/src/audio.js` — all sounds synthesised with WebAudio
- `game/src/shots.js` — screenshot scenes staged by playing the real game forward
- `game/src/main.js` — boot, screen actions, stage scaling
- `main.ts` — copies `game/` and `screenshots/` to the output directory and writes `dossier.json`
- `vendor/` — make.fun game dossier library copy
- `screenshots/` — browser renders of the game; the first by name is the cover
- `LICENSE` — MIT license

## Originality

Name, cards, enemies, map, art drawn in code and sounds generated in code are original to this entry.
