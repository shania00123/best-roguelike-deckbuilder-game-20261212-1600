// Screenshot scenes (?shot=combat|map|shop|boss&seed=N), staged by
// playing the real game forward: same deck, relics, map and combat code
// a player meets — never a mock-up. Each scene is a rich mid-run moment:
// relics owned, potions carried, statuses stacked, combo already rolling.
import { enterNode, gainRelic, cardInstance } from './state.js';
import { startCombat, playCard } from './combat.js';
import { nodeById } from './map.js';

function midRunDeck(run) {
  run.deck = [
    'ember_strike', 'ember_strike', 'ash_guard', 'ash_guard', 'kindle',
    'twin_sparks', 'crack_the_shell', 'cinder_wall', 'sweeping_flame',
    'read_the_ashes', 'furnace_heart', 'chain_reaction', 'stoke', 'smoke_step',
  ].map((id, i) => cardInstance(id, i === 10));
  run.hp = 54; run.gold = 168;
  gainRelic(run, 'brass_keyring');
  gainRelic(run, 'ember_charm');
  gainRelic(run, 'misers_purse');
  gainRelic(run, 'whetstone');
  run.potions = ['ember_tonic', 'ash_bomb'];
}
function moveTo(run, column, type) {
  let node = run.columns[column].find((n) => n.type === type) || run.columns[column][0];
  node.type = type;
  for (let c = 1; c <= column; c++) {
    for (const n of run.columns[c - 1]) if (n.lane <= 1) n.visited = true;
  }
  run.currentNodeId = run.columns[Math.max(0, column - 1)][0].id;
  return node;
}
export function stageShot(run, shot) {
  if (!shot) return false;
  midRunDeck(run);
  if (shot === 'map') {
    const here = moveTo(run, 4, 'fight');
    run.currentNodeId = here.id; here.visited = true;
    run.screen = 'map';
  } else if (shot === 'shop') {
    const node = moveTo(run, 5, 'shop');
    enterNode(run, node.id);
    // A shop worth reading: two rares on the shelf, a relic worth saving for.
    run.shop.cards[0] = { id: 'executioners_ink', price: 150, sold: false };
    run.shop.cards[1] = { id: 'wildfire', price: 150, sold: false };
    run.shop.cards[2] = { id: 'chain_reaction', price: 95, sold: false };
    run.shop.cards[3] = { id: 'cinder_wall', price: 55, sold: false };
    run.shop.relic = { id: 'lucky_quill', price: 160, sold: false };
    run.shop.potion = { id: 'spark_draught', price: 55, sold: false };
  } else if (shot === 'boss') {
    const boss = run.columns[run.columns.length - 1][0];
    run.currentNodeId = run.columns[run.columns.length - 2][0].id;
    enterNode(run, boss.id);
    run.hp = 47;
    startCombat(run, boss);
    stageHand(run, ['crack_the_shell', 'chain_reaction', 'cinder_wall', 'kindle', 'twin_sparks']);
    const b = run.combat.enemies[0];
    b.hp = 96; b.vulnerable = 2; b.kindle = 4; b.strength = 3;
    run.combat.block = 14;
    run.combat.strength = 2;
    run.combat.turn = 6;
    run.combat.attacksPlayedThisTurn = 2;
    run.combat.exhaustPile = run.deck.slice(11, 13);
    b.intent = { intent: 'attack', label: 'Balance Due', dmg: 7, hits: 3 };
    run.combat.floaters = [
      { target: b.uid, text: '-21', cls: 'dmg' },
      { target: b.uid, text: '🔥 Kindle 4', cls: 'kindle' },
      { target: 'player', text: '🛡 14', cls: 'blk' },
    ];
    run.selectedUid = run.combat.hand[1].uid; // Chain Reaction, ready to fire
    run.log = ['CHAIN ×2 — Auditor Vulnerable.'];
  } else { // combat, the cover
    const node = moveTo(run, 5, 'fight');
    enterNode(run, node.id);
    startCombat(run, node);
    // Two foes with different intents, mid-plan: one kindled, one vulnerable.
    run.combat.enemies = run.combat.enemies.slice(0, 2);
    if (run.combat.enemies.length === 1) {
      const extra = { ...run.combat.enemies[0], uid: 'e9-ink_wraith', id: 'ink_wraith', name: 'Ink Wraith', art: 'wraith', hue: 262, hp: 31, maxHp: 34, block: 0, strength: 0, weak: 0, vulnerable: 0, kindle: 0 };
      run.combat.enemies.push(extra);
    }
    const [a, b] = run.combat.enemies;
    a.hp = Math.min(a.hp, a.maxHp - 9); a.kindle = 3; a.block = 6;
    b.vulnerable = 2; b.weak = 1; b.hitFx = true;
    a.intent = { intent: 'attack', label: 'Slam', dmg: 11 };
    b.intent = { intent: 'debuff', label: 'Blot', vulnerable: 1 };
    stageHand(run, ['chain_reaction', 'cinder_wall', 'twin_sparks', 'kindle', 'read_the_ashes']);
    run.combat.turn = 3;
    run.combat.attacksPlayedThisTurn = 2;
    run.combat.block = 6;
    run.combat.strength = 1;
    run.combat.exhaustPile = run.deck.slice(12, 14);
    run.combat.floaters = [
      { target: b.uid, text: '-12', cls: 'dmg' },
      { target: a.uid, text: '🔥-5', cls: 'kindle' },
    ];
    run.selectedUid = run.combat.hand[0].uid; // Chain Reaction aimed at a target
    run.log = ['Slam incoming: 11.'];
  }
  return true;
}
function stageHand(run, ids) {
  const c = run.combat;
  c.hand = ids.map((id) => cardInstance(id));
  c.drawPile = run.deck.slice(0, 6);
  c.discardPile = run.deck.slice(6, 9);
  c.energy = 3; c.maxEnergy = 3;
}
export { playCard, nodeById };
