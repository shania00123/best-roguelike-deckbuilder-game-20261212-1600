// Run state: one object the whole game reads, screens named in `screen`.
// title -> map -> combat -> reward -> map ... -> summary (win or lose),
// with shop / rest / treasure rooms branching off the map.
import { PLAYER_MAX_HP, START_GOLD, CARD_REMOVE_BASE_PRICE } from './config.js';
import { STARTER_DECK, rewardPool, shopPrice } from './cards.js';
import { RELICS, unownedRelics } from './relics.js';
import { generateMap, nodeById } from './map.js';
import { makeRng } from './random.js';

// Potions: one-shot flasks, carried between rooms (max 3). Click to drink.
export const POTIONS = {
  ember_tonic: { name: 'Ember Tonic', icon: '🧪', text: 'Heal 12 HP.', heal: 12 },
  spark_draught: { name: 'Spark Draught', icon: '⚡', text: 'Gain 2 Energy this turn.', energy: 2 },
  ash_bomb: { name: 'Ash Bomb', icon: '💣', text: 'Deal 10 damage to ALL enemies.', dmgAll: 10 },
};
export function gainPotion(run) {
  if (run.potions.length >= 3) return null;
  const id = run.rng.pick(Object.keys(POTIONS));
  run.potions.push(id);
  return POTIONS[id];
}
let uid = 1;
export function cardInstance(id, upgraded = false) {
  return { uid: uid++, id, upgraded };
}
export function newRun(seed) {
  const rng = makeRng(seed);
  const columns = generateMap(rng);
  const start = columns[0][0];
  start.visited = true;
  return {
    seed, rng, screen: 'title', overlay: null,
    hp: PLAYER_MAX_HP, maxHp: PLAYER_MAX_HP, gold: START_GOLD,
    deck: STARTER_DECK.map((id) => cardInstance(id)),
    relics: [], potions: ['ember_tonic'], columns, currentNodeId: start.id,
    combat: null, reward: null, shop: null, restChoice: null, treasure: null,
    removesBought: 0, stats: { fights: 0, elites: 0, cardsPlayed: 0, damageDealt: 0, goldEarned: 0, rooms: 0 },
    log: [], selectedUid: null, message: '',
  };
}
export function currentNode(run) { return nodeById(run.columns, run.currentNodeId); }
export function hasRelic(run, id) { return run.relics.includes(id); }
export function gainRelic(run, id) {
  if (!id || hasRelic(run, id)) return null;
  run.relics.push(id);
  if (id === 'iron_heart') { run.maxHp += 12; run.hp = Math.min(run.maxHp, run.hp + 12); }
  return RELICS[id];
}
export function randomRelic(run) {
  const pool = unownedRelics(run.relics);
  return pool.length ? run.rng.pick(pool) : null;
}
export function enterNode(run, nodeId) {
  const node = nodeById(run.columns, nodeId);
  if (!node) return null;
  run.currentNodeId = nodeId;
  node.visited = true;
  run.stats.rooms++;
  run.selectedUid = null;
  if (node.type === 'shop') { run.shop = makeShop(run); run.screen = 'shop'; }
  else if (node.type === 'rest') { run.screen = 'rest'; run.restChoice = null; }
  else if (node.type === 'treasure') {
    run.treasure = { relic: randomRelic(run), gold: run.rng.int(25, 45), taken: false };
    run.screen = 'treasure';
  } else run.screen = 'combat'; // fight / elite / boss: combat.js starts it
  return node;
}
function rngPickPotion(run) { return run.rng.pick(Object.keys(POTIONS)); }
export function makeShop(run) {
  const cards = rewardPool(run.rng, 4).map((id) => ({ id, price: shopPrice(id), sold: false }));
  const relicId = randomRelic(run);
  return {
    cards,
    relic: relicId ? { id: relicId, price: 160, sold: false } : null,
    potion: { id: rngPickPotion(run), price: 55, sold: false },
    removePrice: CARD_REMOVE_BASE_PRICE + run.removesBought * 25,
    removed: false,
  };
}
export function makeReward(run, nodeType) {
  const count = hasRelic(run, 'lucky_quill') ? 4 : 3;
  return {
    cards: rewardPool(run.rng, count, nodeType === 'elite' || nodeType === 'boss'),
    relic: (nodeType === 'elite' || nodeType === 'boss') ? randomRelic(run) : null,
    potion: nodeType === 'elite' ? rngPickPotion(run) : null,
    gold: 0, nodeType,
  };
}
export function endRun(run, won) {
  run.screen = 'summary';
  run.won = won;
  run.overlay = null;
}
export function deckCounts(run) {
  const counts = {};
  for (const c of run.deck) {
    const key = c.id + (c.upgraded ? '+' : '');
    counts[key] = (counts[key] || 0) + 1;
  }
  return counts;
}
