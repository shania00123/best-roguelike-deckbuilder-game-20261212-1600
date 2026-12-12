// Enemies with readable intents: every foe telegraphs its next move
// (icon + number + label) before it lands, so the player plans around it.
// Moves: { intent, label, dmg?, hits?, block?, strength?, weak?, vulnerable?, kindle? }
export const ENEMIES = {
  soot_imp: { name: 'Soot Imp', hp: [24, 30], art: 'imp', hue: 18, moves: [
    { intent: 'attack', label: 'Poke', dmg: 6 }, { intent: 'attack', label: 'Double Poke', dmg: 3, hits: 2 },
    { intent: 'debuff', label: 'Ash in Eyes', weak: 1 } ] },
  ledger_moth: { name: 'Ledger Moth', hp: [20, 26], art: 'moth', hue: 46, moves: [
    { intent: 'attack', label: 'Wing Cut', dmg: 7 }, { intent: 'buff', label: 'Dust Veil', block: 8 },
    { intent: 'attack', label: 'Flutter Slash', dmg: 4, hits: 2 } ] },
  coal_brute: { name: 'Coal Brute', hp: [42, 50], art: 'brute', hue: 8, moves: [
    { intent: 'attack', label: 'Slam', dmg: 11 }, { intent: 'charge', label: 'Winding Up…' },
    { intent: 'attack', label: 'Crushing Blow', dmg: 17 } ] },
  ink_wraith: { name: 'Ink Wraith', hp: [28, 34], art: 'wraith', hue: 262, moves: [
    { intent: 'debuff', label: 'Blot', vulnerable: 1 }, { intent: 'attack', label: 'Cold Quill', dmg: 8 },
    { intent: 'buff', label: 'Rewrite', strength: 2 } ] },
  bell_golem: { name: 'Bell Golem', hp: [52, 60], art: 'golem', hue: 200, moves: [
    { intent: 'defend', label: 'Toll Guard', block: 12 }, { intent: 'attack', label: 'Bell Toll', dmg: 10 },
    { intent: 'attack', label: 'Resonance', dmg: 5, hits: 2 } ] },
  cinder_hound: { name: 'Cinder Hound', hp: [30, 36], art: 'hound', hue: 28, moves: [
    { intent: 'attack', label: 'Snap', dmg: 7 }, { intent: 'attack', label: 'Ember Bite', dmg: 6, kindle: 2 },
    { intent: 'buff', label: 'Growl', strength: 1 } ] },
  vault_keeper: { name: 'Vault Keeper', hp: [70, 78], art: 'keeper', hue: 150, elite: true, moves: [
    { intent: 'attack', label: 'Seal Slam', dmg: 13 }, { intent: 'defend', label: 'Lockdown', block: 16 },
    { intent: 'debuff', label: 'Audit', weak: 1, vulnerable: 1 }, { intent: 'attack', label: 'Foreclose', dmg: 8, hits: 2 } ] },
  pyre_knight: { name: 'Pyre Knight', hp: [76, 84], art: 'knight', hue: 350, elite: true, moves: [
    { intent: 'buff', label: 'Oath of Ash', strength: 2 }, { intent: 'attack', label: 'Flame Arc', dmg: 12 },
    { intent: 'attack', label: 'Triple Brand', dmg: 5, hits: 3 }, { intent: 'defend', label: 'Ashen Aegis', block: 14 } ] },
  the_auditor: { name: 'THE AUDITOR', hp: [135, 135], art: 'auditor', hue: 275, boss: true, moves: [
    { intent: 'attack', label: 'Red Ink', dmg: 14 }, { intent: 'debuff', label: 'Findings', weak: 1, vulnerable: 1 },
    { intent: 'attack', label: 'Balance Due', dmg: 7, hits: 3 }, { intent: 'buff', label: 'Compound Interest', strength: 3 },
    { intent: 'defend', label: 'Closed Books', block: 20 }, { intent: 'attack', label: 'Final Settlement', dmg: 22 } ] },
};
export function encounterFor(rng, nodeType, column) {
  if (nodeType === 'boss') return ['the_auditor'];
  if (nodeType === 'elite') return [rng.pick(['vault_keeper', 'pyre_knight'])];
  const early = [['soot_imp'], ['ledger_moth', 'soot_imp'], ['cinder_hound']];
  const mid = [['coal_brute'], ['ink_wraith', 'ledger_moth'], ['cinder_hound', 'soot_imp'], ['bell_golem']];
  const late = [['coal_brute', 'ink_wraith'], ['bell_golem', 'ledger_moth'], ['cinder_hound', 'cinder_hound'], ['ink_wraith', 'ink_wraith', 'soot_imp']];
  return rng.pick(column <= 2 ? early : column <= 5 ? mid : late);
}
export function intentText(move, strength = 0) {
  if (!move) return '';
  if (move.dmg) return `${move.dmg + strength}${move.hits > 1 ? '×' + move.hits : ''}`;
  if (move.block) return `${move.block}`;
  if (move.strength) return `+${move.strength} STR`;
  if (move.weak || move.vulnerable) return 'DEBUFF';
  return '…';
}
