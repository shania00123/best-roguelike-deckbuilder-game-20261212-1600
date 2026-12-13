// Combat engine: energy, hand, block, statuses (Weak / Vulnerable /
// Kindle burn / Strength / Dexterity), enemy intents executed in order.
import { BASE_ENERGY, HAND_SIZE, REWARD_GOLD } from './config.js';
import { cardDef } from './cards.js';
import { ENEMIES, encounterFor } from './enemies.js';
import { hasRelic, makeReward, gainRelic, endRun, POTIONS } from './state.js';
import { sfx } from './audio.js';

export function startCombat(run, node) {
  const ids = encounterFor(run.rng, node.type, node.column);
  const scale = 1 + Math.max(0, node.column - 3) * 0.06;
  const enemies = ids.map((id, i) => {
    const def = ENEMIES[id];
    const hp = Math.round(run.rng.int(def.hp[0], def.hp[1]) * (def.boss || def.elite ? 1 : scale));
    return {
      uid: 'e' + i + '-' + id, id, name: def.name, art: def.art, hue: def.hue,
      hp, maxHp: hp, block: 0, strength: 0, weak: 0, vulnerable: 0, kindle: 0,
      moveIndex: run.rng.int(0, def.moves.length - 1), intent: null, flash: 0,
    };
  });
  for (const e of enemies) e.intent = ENEMIES[e.id].moves[e.moveIndex];
  run.combat = {
    nodeType: node.type, column: node.column, enemies, turn: 0,
    energy: BASE_ENERGY, maxEnergy: BASE_ENERGY, block: 0,
    strength: 0, dexterity: 0, weak: 0, vulnerable: 0, retainBlock: false,
    drawPile: run.rng.shuffle(run.deck), hand: [], discardPile: [], exhaustPile: [],
    attacksPlayedThisTurn: 0, floaters: [], over: false,
  };
  if (hasRelic(run, 'brass_keyring')) run.combat.block += 6;
  if (hasRelic(run, 'whetstone')) run.combat.strength += 1;
  if (hasRelic(run, 'padded_coat')) run.combat.dexterity += 1;
  run.stats.fights++;
  if (node.type === 'elite') run.stats.elites++;
  beginPlayerTurn(run, true);
  pushLog(run, `${enemies.map((e) => e.name).join(' + ')} — read the intents, then spend your energy.`);
}
export function pushLog(run, text) {
  run.log.unshift(text);
  run.log = run.log.slice(0, 4);
}
function floater(run, target, text, cls) {
  run.combat.floaters.push({ id: Math.random().toString(36).slice(2), target, text, cls });
  run.combat.floaters = run.combat.floaters.slice(-8);
}
export function drawCards(run, n) {
  const c = run.combat;
  for (let i = 0; i < n; i++) {
    if (!c.drawPile.length) {
      if (!c.discardPile.length) return;
      c.drawPile = run.rng.shuffle(c.discardPile);
      c.discardPile = [];
      pushLog(run, 'Discard pile shuffled back into the deck.');
    }
    if (c.hand.length < 10) c.hand.push(c.drawPile.pop());
  }
}
export function beginPlayerTurn(run, first = false) {
  const c = run.combat;
  c.turn++;
  if (!first && !c.retainBlock) c.block = 0;
  c.energy = c.maxEnergy + (first && hasRelic(run, 'everlit_candle') ? 1 : 0);
  c.attacksPlayedThisTurn = 0;
  if (c.weak > 0 && !first) c.weak--;
  if (c.vulnerable > 0 && !first) c.vulnerable--;
  drawCards(run, HAND_SIZE + (first && hasRelic(run, 'deep_pockets') ? 1 : 0));
}
export function playable(run, instance) {
  return run.combat && !run.combat.over && cardDef(instance).cost <= run.combat.energy;
}
function damageEnemy(run, enemy, raw, sourceName) {
  let dmg = raw;
  if (enemy.vulnerable > 0) dmg = Math.floor(dmg * 1.5);
  const blocked = Math.min(enemy.block, dmg);
  enemy.block -= blocked;
  const dealt = dmg - blocked;
  enemy.hp -= dealt;
  enemy.flash = Date.now(); enemy.hitFx = true;
  run.stats.damageDealt += dealt;
  floater(run, enemy.uid, dealt > 0 ? `-${dealt}` : 'BLOCKED', dealt > 0 ? 'dmg' : 'blk');
  if (enemy.hp <= 0) pushLog(run, `${enemy.name} is settled in full.`);
  return dealt;
}
export function playCard(run, instance, targetUid) {
  const c = run.combat;
  if (c) { for (const e of c.enemies) e.hitFx = false; c.floaters = []; }
  const def = cardDef(instance);
  if (!c || c.over || def.cost > c.energy) return false;
  const targets = def.target === 'all' ? c.enemies.filter((e) => e.hp > 0)
    : def.target === 'enemy' ? c.enemies.filter((e) => e.uid === targetUid && e.hp > 0) : [];
  if (def.target === 'enemy' && !targets.length) return false;
  c.energy -= def.cost;
  c.hand = c.hand.filter((h) => h.uid !== instance.uid);
  run.selectedUid = null;
  run.stats.cardsPlayed++;
  const fx = def.fx;
  let totalDealt = 0;
  for (const enemy of targets) {
    if (fx.dmg) {
      let base = fx.dmg + c.strength + (fx.combo ? fx.combo * c.attacksPlayedThisTurn : 0);
      if (fx.executeVuln && enemy.vulnerable > 0) base *= 2;
      if (c.weak > 0) base = Math.floor(base * 0.75);
      for (let h = 0; h < (fx.hits || 1) && enemy.hp > 0; h++) {
        totalDealt += damageEnemy(run, enemy, base, def.name);
      }
      if (fx.goldOnKill && enemy.hp <= 0) { run.gold += fx.goldOnKill; run.stats.goldEarned += fx.goldOnKill; }
    }
    if (fx.kindle) { enemy.kindle += fx.kindle; floater(run, enemy.uid, `Kindle ${enemy.kindle}`, 'kindle'); }
    if (fx.weak) enemy.weak += fx.weak;
    if (fx.vulnerable) enemy.vulnerable += fx.vulnerable;
  }
  if (fx.goldHalf && totalDealt > 0) {
    const g = Math.floor(totalDealt / 2);
    run.gold += g; run.stats.goldEarned += g; floater(run, 'player', `+${g} gold`, 'gold');
  }
  if (fx.block) { c.block += fx.block + c.dexterity; floater(run, 'player', `🛡 ${c.block}`, 'blk'); sfx.block(); }
  if (fx.mirrorBlock) { c.block += Math.max(fx.mirrorBlock, c.block) + c.dexterity; floater(run, 'player', `🛡 ${c.block}`, 'blk'); }
  if (fx.energy) c.energy += fx.energy;
  if (fx.heal) { run.hp = Math.min(run.maxHp, run.hp + fx.heal); floater(run, 'player', `+${fx.heal} HP`, 'heal'); }
  if (fx.selfDmg) run.hp -= fx.selfDmg;
  if (fx.strength) c.strength += fx.strength;
  if (fx.dexterity) c.dexterity += fx.dexterity;
  if (fx.retainBlock) c.retainBlock = true;
  if (def.kind === 'attack') { c.attacksPlayedThisTurn++; sfx.hit(); } else sfx.playCard();
  if (fx.draw) drawCards(run, fx.draw);
  (fx.exhaust || def.kind === 'power' ? c.exhaustPile : c.discardPile).push(instance);
  pushLog(run, `Played ${def.name}.`);
  checkCombatEnd(run);
  return true;
}
function hurtPlayer(run, raw, sourceName) {
  const c = run.combat;
  let dmg = raw;
  if (c.vulnerable > 0) dmg = Math.floor(dmg * 1.5);
  const blocked = Math.min(c.block, dmg);
  c.block -= blocked;
  const dealt = dmg - blocked;
  run.hp -= dealt;
  floater(run, 'player', dealt > 0 ? `-${dealt}` : 'BLOCKED', dealt > 0 ? 'dmg' : 'blk');
  if (dealt > 0) sfx.hurt(); else sfx.block();
  pushLog(run, `${sourceName} hits for ${dmg}${blocked ? ` (${blocked} blocked)` : ''}.`);
}
export function endTurn(run) {
  const c = run.combat;
  if (!c || c.over) return;
  c.floaters = [];
  c.discardPile.push(...c.hand);
  c.hand = [];
  sfx.turn();
  for (const enemy of c.enemies) {
    if (enemy.hp <= 0) continue;
    if (enemy.kindle > 0) {
      const burn = enemy.kindle + (hasRelic(run, 'ember_charm') ? 2 : 0);
      enemy.hp -= burn;
      floater(run, enemy.uid, `🔥-${burn}`, 'kindle');
      pushLog(run, `${enemy.name} burns for ${burn} (Kindle).`);
      enemy.kindle = Math.max(0, enemy.kindle - 1);
      if (enemy.hp <= 0) { pushLog(run, `${enemy.name} burns down to ash.`); continue; }
    }
    const move = enemy.intent;
    if (move.dmg) {
      let dmg = move.dmg + enemy.strength;
      if (enemy.weak > 0) dmg = Math.floor(dmg * 0.75);
      for (let h = 0; h < (move.hits || 1); h++) hurtPlayer(run, dmg, `${enemy.name} · ${move.label}`);
    }
    if (move.block) { enemy.block += move.block; floater(run, enemy.uid, `🛡 ${enemy.block}`, 'blk'); }
    if (move.strength) enemy.strength += move.strength;
    if (move.weak) c.weak += move.weak;
    if (move.vulnerable) c.vulnerable += move.vulnerable;
    if (move.kindle) hurtPlayer(run, move.kindle, `${enemy.name} · embers`);
    if (enemy.weak > 0) enemy.weak--;
    if (enemy.vulnerable > 0) enemy.vulnerable--;
    const moves = ENEMIES[enemy.id].moves;
    enemy.moveIndex = (enemy.moveIndex + 1) % moves.length;
    enemy.intent = moves[enemy.moveIndex];
    if (run.hp <= 0) break;
  }
  if (checkCombatEnd(run)) return;
  beginPlayerTurn(run);
}
export function checkCombatEnd(run) {
  const c = run.combat;
  if (!c || c.over) return true;
  if (run.hp <= 0) {
    run.hp = 0; c.over = true; sfx.lose(); endRun(run, false);
    return true;
  }
  if (c.enemies.every((e) => e.hp <= 0)) {
    c.over = true;
    const [lo, hi] = REWARD_GOLD[c.nodeType] || REWARD_GOLD.fight;
    let gold = run.rng.int(lo, hi);
    if (hasRelic(run, 'misers_purse')) gold += 12;
    if (hasRelic(run, 'blood_inkwell')) run.hp = Math.min(run.maxHp, run.hp + 2);
    run.gold += gold; run.stats.goldEarned += gold;
    run.reward = makeReward(run, c.nodeType);
    run.reward.gold = gold;
    if (c.nodeType === 'boss') { sfx.win(); endRun(run, true); }
    else { sfx.coin(); run.screen = 'reward'; }
    return true;
  }
  return false;
}
export function usePotion(run, index) {
  const id = run.potions[index];
  if (!id) return false;
  const p = POTIONS[id];
  const c = run.combat;
  if ((p.energy || p.dmgAll) && (!c || c.over || run.screen !== 'combat')) return false;
  run.potions.splice(index, 1);
  if (p.heal) { run.hp = Math.min(run.maxHp, run.hp + p.heal); if (c) floater(run, 'player', `+${p.heal} HP`, 'heal'); }
  if (p.energy) { c.energy += p.energy; floater(run, 'player', `+${p.energy} Energy`, 'gold'); }
  if (p.dmgAll) for (const e of c.enemies) if (e.hp > 0) damageEnemy(run, e, p.dmgAll, p.name);
  pushLog(run, `Drank ${p.name}: ${p.text}`);
  sfx.coin();
  if (c) checkCombatEnd(run);
  return true;
}
export function claimRewardCard(run, cardId) {
  if (cardId) run.deck.push({ uid: 100000 + run.deck.length * 7 + run.stats.rooms, id: cardId, upgraded: false });
  if (run.reward && run.reward.relic) gainRelic(run, run.reward.relic);
  if (run.reward && run.reward.potion && run.potions.length < 3) run.potions.push(run.reward.potion);
  run.reward = null;
  run.combat = null;
  run.screen = 'map';
}
