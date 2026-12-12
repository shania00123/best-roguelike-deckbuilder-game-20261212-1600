// The card pool: every card is data, combat.js interprets its effects.
// kind: attack | skill | power. target: enemy | all | self | none.
// Effects: dmg, hits, block, draw, energy, kindle (burn over time), weak,
// vulnerable, strength, dexterity, heal, gold, exhaust, retainBlock, combo.
export const CARDS = {
  ember_strike: { name: 'Ember Strike', cost: 1, kind: 'attack', target: 'enemy', icon: '🔥', rarity: 'starter',
    text: 'Deal 6 damage.', fx: { dmg: 6 }, up: { text: 'Deal 9 damage.', fx: { dmg: 9 } } },
  ash_guard: { name: 'Ash Guard', cost: 1, kind: 'skill', target: 'self', icon: '🛡', rarity: 'starter',
    text: 'Gain 5 Block.', fx: { block: 5 }, up: { text: 'Gain 8 Block.', fx: { block: 8 } } },
  kindle: { name: 'Kindle', cost: 1, kind: 'attack', target: 'enemy', icon: '🕯', rarity: 'common',
    text: 'Deal 3 damage. Apply 3 Kindle (burns each turn).', fx: { dmg: 3, kindle: 3 },
    up: { text: 'Deal 4 damage. Apply 5 Kindle.', fx: { dmg: 4, kindle: 5 } } },
  twin_sparks: { name: 'Twin Sparks', cost: 1, kind: 'attack', target: 'enemy', icon: '✦', rarity: 'common',
    text: 'Deal 4 damage twice.', fx: { dmg: 4, hits: 2 }, up: { text: 'Deal 5 damage twice.', fx: { dmg: 5, hits: 2 } } },
  ledger_cut: { name: 'Ledger Cut', cost: 1, kind: 'attack', target: 'enemy', icon: '✒', rarity: 'common',
    text: 'Deal 7 damage. Gain 4 gold if this kills.', fx: { dmg: 7, goldOnKill: 4 },
    up: { text: 'Deal 10 damage. Gain 6 gold if this kills.', fx: { dmg: 10, goldOnKill: 6 } } },
  cinder_wall: { name: 'Cinder Wall', cost: 2, kind: 'skill', target: 'self', icon: '🧱', rarity: 'common',
    text: 'Gain 12 Block.', fx: { block: 12 }, up: { text: 'Gain 16 Block.', fx: { block: 16 } } },
  smoke_step: { name: 'Smoke Step', cost: 1, kind: 'skill', target: 'self', icon: '💨', rarity: 'common',
    text: 'Gain 4 Block. Draw 1 card.', fx: { block: 4, draw: 1 },
    up: { text: 'Gain 6 Block. Draw 1 card.', fx: { block: 6, draw: 1 } } },
  stoke: { name: 'Stoke the Coals', cost: 0, kind: 'skill', target: 'self', icon: '♨', rarity: 'common',
    text: 'Gain 1 Energy. Exhaust.', fx: { energy: 1, exhaust: true },
    up: { text: 'Gain 2 Energy. Exhaust.', fx: { energy: 2, exhaust: true } } },
  read_the_ashes: { name: 'Read the Ashes', cost: 1, kind: 'skill', target: 'self', icon: '📖', rarity: 'common',
    text: 'Draw 2 cards.', fx: { draw: 2 }, up: { text: 'Draw 3 cards.', fx: { draw: 3 } } },
  sapping_hex: { name: 'Sapping Hex', cost: 1, kind: 'skill', target: 'enemy', icon: '▼', rarity: 'common',
    text: 'Apply 2 Weak (attacks deal 25% less).', fx: { weak: 2 },
    up: { text: 'Apply 3 Weak.', fx: { weak: 3 } } },
  crack_the_shell: { name: 'Crack the Shell', cost: 1, kind: 'attack', target: 'enemy', icon: '🔨', rarity: 'common',
    text: 'Deal 5 damage. Apply 2 Vulnerable (+50% damage taken).', fx: { dmg: 5, vulnerable: 2 },
    up: { text: 'Deal 7 damage. Apply 3 Vulnerable.', fx: { dmg: 7, vulnerable: 3 } } },
  sweeping_flame: { name: 'Sweeping Flame', cost: 2, kind: 'attack', target: 'all', icon: '🌊', rarity: 'uncommon',
    text: 'Deal 8 damage to ALL enemies.', fx: { dmg: 8 }, up: { text: 'Deal 11 damage to ALL enemies.', fx: { dmg: 11 } } },
  anvil_drop: { name: 'Anvil Drop', cost: 2, kind: 'attack', target: 'enemy', icon: '⚒', rarity: 'uncommon',
    text: 'Deal 14 damage.', fx: { dmg: 14 }, up: { text: 'Deal 19 damage.', fx: { dmg: 19 } } },
  second_wind: { name: 'Second Wind', cost: 1, kind: 'skill', target: 'self', icon: '🍃', rarity: 'uncommon',
    text: 'Heal 4 HP. Gain 4 Block.', fx: { heal: 4, block: 4 },
    up: { text: 'Heal 7 HP. Gain 6 Block.', fx: { heal: 7, block: 6 } } },
  iron_ledger: { name: 'Iron Ledger', cost: 1, kind: 'power', target: 'self', icon: '📕', rarity: 'uncommon',
    text: 'Power: Block no longer expires at turn start.', fx: { retainBlock: true },
    up: { cost: 0, text: 'Power: Block no longer expires at turn start.', fx: { retainBlock: true } } },
  furnace_heart: { name: 'Furnace Heart', cost: 2, kind: 'power', target: 'self', icon: '❤', rarity: 'uncommon',
    text: 'Power: gain 2 Strength (attacks deal +2).', fx: { strength: 2 },
    up: { text: 'Power: gain 3 Strength.', fx: { strength: 3 } } },
  bellows: { name: 'Bellows', cost: 1, kind: 'power', target: 'self', icon: '🎐', rarity: 'uncommon',
    text: 'Power: gain 1 Dexterity (Block cards +1).', fx: { dexterity: 1 },
    up: { text: 'Power: gain 2 Dexterity.', fx: { dexterity: 2 } } },
  chain_reaction: { name: 'Chain Reaction', cost: 1, kind: 'attack', target: 'enemy', icon: '⛓', rarity: 'uncommon',
    text: 'Deal 5 damage, +3 for each Attack already played this turn.', fx: { dmg: 5, combo: 3 },
    up: { text: 'Deal 7 damage, +4 per Attack already played this turn.', fx: { dmg: 7, combo: 4 } } },
  pyre_offering: { name: 'Pyre Offering', cost: 0, kind: 'skill', target: 'self', icon: '🪵', rarity: 'uncommon',
    text: 'Lose 3 HP. Gain 2 Energy. Draw 1. Exhaust.', fx: { selfDmg: 3, energy: 2, draw: 1, exhaust: true },
    up: { text: 'Lose 2 HP. Gain 2 Energy. Draw 2. Exhaust.', fx: { selfDmg: 2, energy: 2, draw: 2, exhaust: true } } },
  mirror_plate: { name: 'Mirror Plate', cost: 2, kind: 'skill', target: 'self', icon: '🪞', rarity: 'uncommon',
    text: 'Gain Block equal to your current Block (min 6).', fx: { mirrorBlock: 6 },
    up: { text: 'Gain Block equal to your current Block (min 10).', fx: { mirrorBlock: 10 } } },
  wildfire: { name: 'Wildfire', cost: 2, kind: 'skill', target: 'all', icon: '🌋', rarity: 'rare',
    text: 'Apply 6 Kindle to ALL enemies.', fx: { kindle: 6 }, up: { text: 'Apply 9 Kindle to ALL enemies.', fx: { kindle: 9 } } },
  executioners_ink: { name: "Executioner's Ink", cost: 2, kind: 'attack', target: 'enemy', icon: '🖋', rarity: 'rare',
    text: 'Deal 10 damage. Double it if the enemy is Vulnerable.', fx: { dmg: 10, executeVuln: true },
    up: { text: 'Deal 14 damage. Double it if the enemy is Vulnerable.', fx: { dmg: 14, executeVuln: true } } },
  debt_collector: { name: 'Debt Collector', cost: 3, kind: 'attack', target: 'enemy', icon: '⚖', rarity: 'rare',
    text: 'Deal 18 damage. Gain gold equal to half the damage dealt.', fx: { dmg: 18, goldHalf: true },
    up: { text: 'Deal 24 damage. Gain gold equal to half the damage dealt.', fx: { dmg: 24, goldHalf: true } } },
  phoenix_page: { name: 'Phoenix Page', cost: 2, kind: 'skill', target: 'self', icon: '🪶', rarity: 'rare',
    text: 'Heal 10 HP. Exhaust.', fx: { heal: 10, exhaust: true },
    up: { cost: 1, text: 'Heal 12 HP. Exhaust.', fx: { heal: 12, exhaust: true } } },
  grand_finale: { name: 'Grand Finale', cost: 3, kind: 'attack', target: 'all', icon: '🎆', rarity: 'rare',
    text: 'Deal 16 damage to ALL enemies. Exhaust.', fx: { dmg: 16, exhaust: true },
    up: { text: 'Deal 22 damage to ALL enemies. Exhaust.', fx: { dmg: 22, exhaust: true } } },
  overdraft: { name: 'Overdraft', cost: 0, kind: 'skill', target: 'self', icon: '🧾', rarity: 'rare',
    text: 'Draw 3 cards. Exhaust.', fx: { draw: 3, exhaust: true },
    up: { text: 'Draw 4 cards. Exhaust.', fx: { draw: 4, exhaust: true } } },
};
export const STARTER_DECK = [
  'ember_strike', 'ember_strike', 'ember_strike', 'ember_strike', 'ember_strike',
  'ash_guard', 'ash_guard', 'ash_guard', 'ash_guard', 'kindle',
];
export function cardDef(instance) {
  const base = CARDS[instance.id];
  if (!instance.upgraded || !base.up) return { ...base, id: instance.id, upgraded: false };
  return { ...base, ...base.up, fx: base.up.fx, id: instance.id, upgraded: true,
    name: base.name + '+' };
}
export function rewardPool(rng, count, elite = false) {
  const ids = Object.keys(CARDS).filter((id) => CARDS[id].rarity !== 'starter');
  const weighted = [];
  for (const id of ids) {
    const r = CARDS[id].rarity;
    const w = r === 'common' ? 6 : r === 'uncommon' ? 3 : (elite ? 3 : 1);
    for (let i = 0; i < w; i++) weighted.push(id);
  }
  const out = [];
  while (out.length < count) {
    const id = rng.pick(weighted);
    if (!out.includes(id)) out.push(id);
  }
  return out;
}
export function shopPrice(id) {
  const r = CARDS[id].rarity;
  return r === 'rare' ? 150 : r === 'uncommon' ? 95 : 55;
}
