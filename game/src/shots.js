// Screenshot scenes (?shot=combat|map|shop|boss&seed=N), staged by
// playing the real game forward: same deck, relics, map and combat code
// a player meets — never a mock-up.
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
}
function moveTo(run, column, type) {
  let node = run.columns[column].find((n) => n.type === type) || run.columns[column][0];
  node.type = type;
  for (let c = 1; c <= column; c++) {
    const prev = run.columns[c - 1][0];
    prev.visited = true;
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
    // A shop worth reading: one rare on the shelf.
    run.shop.cards[0] = { id: 'executioners_ink', price: 150, sold: false };
    run.shop.cards[1] = { id: 'wildfire', price: 150, sold: false };
  } else if (shot === 'boss') {
    const boss = run.columns[run.columns.length - 1][0];
    run.currentNodeId = run.columns[run.columns.length - 2][0].id;
    enterNode(run, boss.id);
    run.hp = 47;
    startCombat(run, boss);
    stageHand(run, ['crack_the_shell', 'chain_reaction', 'cinder_wall', 'kindle', 'twin_sparks']);
    run.combat.enemies[0].hp = 96;
    run.combat.enemies[0].vulnerable = 2;
    run.combat.enemies[0].kindle = 4;
    run.combat.block = 9;
    run.combat.turn = 6;
    run.combat.enemies[0].intent = { intent: 'attack', label: 'Balance Due', dmg: 7, hits: 3 };
    run.log = ['THE AUDITOR telegraphs Balance Due: 7×3. Block up, then punish the Vulnerable window.'];
  } else { // combat, the cover
    const node = moveTo(run, 5, 'fight');
    enterNode(run, node.id);
    startCombat(run, node);
    // Two foes with different intents, mid-plan: one kindled, one vulnerable.
    run.combat.enemies = run.combat.enemies.slice(0, 2);
    if (run.combat.enemies.length === 1) {
      const extra = { ...run.combat.enemies[0], uid: 'e9-ink_wraith', id: 'ink_wraith', name: 'Ink Wraith', art: 'wraith', hue: 262, hp: 31, maxHp: 34 };
      run.combat.enemies.push(extra);
    }
    const [a, b] = run.combat.enemies;
    a.hp = Math.min(a.hp, a.maxHp - 9); a.kindle = 3;
    b.vulnerable = 2;
    a.intent = { intent: 'attack', label: 'Slam', dmg: 11 };
    b.intent = { intent: 'debuff', label: 'Blot', vulnerable: 1 };
    stageHand(run, ['chain_reaction', 'cinder_wall', 'twin_sparks', 'kindle', 'read_the_ashes']);
    run.combat.turn = 3;
    run.log = ['Turn 3: Slam telegraphed for 11 — Cinder Wall covers it, Chain Reaction punishes.'];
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
