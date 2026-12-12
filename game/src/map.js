// Branching room map: nine columns from the Ledger Gate to the boss.
// Each node links forward to one or two nodes in the next column, so the
// road ahead is a choice — safer rests and shops, or elites for relics.
import { MAP_COLUMNS, MAP_LANES } from './config.js';

export function generateMap(rng) {
  const columns = [];
  for (let c = 0; c < MAP_COLUMNS; c++) {
    const nodes = [];
    if (c === 0) nodes.push(makeNode(c, 1, 'start'));
    else if (c === MAP_COLUMNS - 1) nodes.push(makeNode(c, 1, 'boss'));
    else {
      const lanes = rng.sample([0, 1, 2, 3], c === 1 ? 2 : rng.int(2, 3)).sort();
      for (const lane of lanes) nodes.push(makeNode(c, lane, nodeTypeFor(rng, c)));
    }
    columns.push(nodes);
  }
  // Guarantee the run's grammar: a shop, a rest and a treasure somewhere.
  ensureType(columns, rng, 'shop', [3, 6]);
  ensureType(columns, rng, 'rest', [4, 7]);
  ensureType(columns, rng, 'treasure', [2, 6]);
  ensureType(columns, rng, 'elite', [4, 7]);
  for (let c = 0; c < MAP_COLUMNS - 1; c++) {
    for (const node of columns[c]) {
      const next = columns[c + 1];
      const sorted = [...next].sort((a, b) => Math.abs(a.lane - node.lane) - Math.abs(b.lane - node.lane));
      node.next = [sorted[0].id];
      if (sorted[1] && rng.chance(0.55)) node.next.push(sorted[1].id);
    }
    // Every node must be reachable from the column before it.
    for (const node of columns[c + 1]) {
      if (!columns[c].some((n) => n.next.includes(node.id))) {
        const from = [...columns[c]].sort((a, b) => Math.abs(a.lane - node.lane) - Math.abs(b.lane - node.lane))[0];
        from.next.push(node.id);
      }
    }
  }
  return columns;
}
function makeNode(column, lane, type) {
  return { id: `n${column}-${lane}`, column, lane, type, next: [], visited: false };
}
function nodeTypeFor(rng, column) {
  if (column === 1) return 'fight';
  const roll = rng.next();
  if (roll < 0.46) return 'fight';
  if (roll < 0.58) return column >= 3 ? 'elite' : 'fight';
  if (roll < 0.70) return 'shop';
  if (roll < 0.84) return 'rest';
  return 'treasure';
}
function ensureType(columns, rng, type, [lo, hi]) {
  const has = columns.flat().some((n) => n.type === type);
  if (has) return;
  const candidates = columns.slice(lo, hi + 1).flat().filter((n) => n.type === 'fight');
  if (candidates.length) rng.pick(candidates).type = type;
}
export function nodeById(columns, id) {
  return columns.flat().find((n) => n.id === id) || null;
}
export function reachableFrom(columns, currentId) {
  const cur = nodeById(columns, currentId);
  return cur ? cur.next : [];
}
export { MAP_LANES };
