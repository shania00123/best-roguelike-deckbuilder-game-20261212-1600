// Emberledger layout, run shape and balance constants.
export const STAGE_W = 1280;
export const STAGE_H = 480;
export const PLAYER_MAX_HP = 80;
export const START_GOLD = 99;
export const BASE_ENERGY = 3;
export const HAND_SIZE = 5;
export const MAP_COLUMNS = 9; // start, seven choices deep, boss
export const MAP_LANES = 4;
export const REST_HEAL_SHARE = 0.3;
export const CARD_REMOVE_BASE_PRICE = 75;
export const REWARD_GOLD = { fight: [18, 30], elite: [38, 55], boss: [90, 120] };
export const NODE_LABELS = {
  start: 'Ledger Gate', fight: 'Fight', elite: 'Elite', shop: 'Shop',
  rest: 'Rest', treasure: 'Treasure', boss: 'BOSS',
};
export const NODE_ICONS = {
  start: '✦', fight: '⚔', elite: '♛', shop: '⚖', rest: '☾', treasure: '◆', boss: '☠',
};
export const INTENT_ICONS = {
  attack: '⚔', defend: '🛡', buff: '▲', debuff: '▼', summon: '✚', charge: '◉',
};
