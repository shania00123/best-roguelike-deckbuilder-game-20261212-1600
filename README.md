# Emberledger

[![make.fun bounty](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/c/best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/shania00123/best-roguelike-deckbuilder-game-20261212-1600/rank.svg)](https://make.fun/c/best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/shania00123/best-roguelike-deckbuilder-game-20261212-1600/reward.svg)](https://make.fun/c/best-roguelike-deckbuilder-game-20261212-1600)
Bounty: https://make.fun/c/best-roguelike-deckbuilder-game-20261212-1600

An original roguelike deckbuilder about an ember accountant settling debts in the Ashen Vault. Build a deck from 26 cards that combo (Kindle burn, Vulnerable windows, Chain Reaction counting your attacks), read every enemy's telegraphed intent before it lands, and choose your road on a branching parchment map of fights, elites, shops, rests and treasure rooms — every path ends at THE AUDITOR. The whole vault is painted in code: arched glowing windows, pillars, banners and candles behind hand-drawn SVG portraits (hooded accountant with ledger and quill, cracked Bell Golem, ink-dripping Wraith, THE AUDITOR with scales and DUE stamp), a painted art panel and rarity frame on every card, a relic rail that names every relic you own, potion flasks in the status strip, and floating damage over every hit. It runs offline from static files with no network request.

## Play

Open `game/index.html` in a desktop browser and begin the run.

- **Cards** — click a card, then click its target (single-enemy cards ask; self/AoE cards fire at once), or press **1–9** for the hand left to right. **E / Enter** ends the turn.
- **Energy** — 3 per turn, shown in the glowing orb; unspent energy is lost, so plan the whole hand.
- **Intents** — every enemy shows its next move as icon + number + label (⚔ 11 Slam, ▼ DEBUFF Blot, ⚔ 7×3 Balance Due). Block the big ones, punish the buffs.
- **Map** — 9 rooms deep, branching, every node labelled with its reward: elites pay relics and potions, shops sell cards/relics/potions and **remove cards to thin your deck**, rests heal 30% or upgrade a card forever, treasure holds gold, a relic and a potion.
- **Relics & potions** — owned relics sit in a rail beside the fight (icon, name and rule); up to 3 potion flasks (heal, energy, ash bomb) ride in the status strip — click to drink.
- **Chain meter** — the status strip counts Attacks played this turn, so Chain Reaction's bonus is never a guess; draw, discard and exhaust piles are all on the table.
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
- `game/src/state.js` — run state, potions, shop/reward/treasure construction, deck counts
- `game/src/combat.js` — energy, hand, block, statuses, intent execution, rewards
- `game/src/art.js` — all art drawn in code: vault-hall and parchment scenes, 11 character portraits, 26 card art panels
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
