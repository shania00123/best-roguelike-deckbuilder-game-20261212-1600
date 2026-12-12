// Rendering: every screen as legible DOM — cards, intents and the map
// must read at a glance, shrunk into a contact sheet.
import { NODE_ICONS, NODE_LABELS, INTENT_ICONS, MAP_COLUMNS } from './config.js';
import { CARDS, cardDef } from './cards.js';
import { RELICS } from './relics.js';
import { intentText } from './enemies.js';
import { currentNode, deckCounts } from './state.js';
import { playable } from './combat.js';

const esc = (s) => String(s).replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
export function hpBar(hp, max, cls = '') {
  const pct = Math.max(0, Math.min(100, (hp / max) * 100));
  return `<div class="hpbar ${cls}"><div class="hpfill" style="width:${pct}%"></div><span>${hp} / ${max}</span></div>`;
}
export function topBar(run) {
  const node = currentNode(run);
  const relics = run.relics.length
    ? run.relics.map((id) => `<span class="relic" title="${esc(RELICS[id].name)}: ${esc(RELICS[id].text)}">${RELICS[id].icon}</span>`).join('')
    : '<span class="relic-none">no relics yet</span>';
  return `<header id="topbar">
    <div class="brand">🔥 EMBERLEDGER</div>
    <div class="stat hp">❤ ${run.hp}/${run.maxHp}</div>
    <div class="stat gold">🪙 ${run.gold} gold</div>
    <div class="stat">🂠 Deck ${run.deck.length}</div>
    <div class="stat where">${node ? `${NODE_ICONS[node.type]} ${NODE_LABELS[node.type]} · room ${node.column + 1}/${MAP_COLUMNS}` : ''}</div>
    <div class="relics">${relics}</div>
    <button class="mini" data-action="deck">Deck (D)</button>
    <button class="mini" data-action="map-peek">Map (M)</button>
    <button class="mini" data-action="mute">${run.muted ? 'Unmute' : 'Mute (N)'}</button>
  </header>`;
}
export function cardHtml(instance, opts = {}) {
  const def = cardDef(instance);
  const cls = ['card', def.kind, def.rarity, opts.selected ? 'selected' : '', opts.disabled ? 'disabled' : '', opts.small ? 'small' : ''].join(' ');
  const key = opts.key ? `<span class="keyhint">${opts.key}</span>` : '';
  return `<div class="${cls}" data-card-uid="${instance.uid ?? ''}" data-card-id="${def.id}" role="button" tabindex="0"
    aria-label="${esc(def.name)}, cost ${def.cost}. ${esc(def.text)}">
    <div class="cost">${def.cost}</div>${key}
    <div class="card-name">${esc(def.name)}</div>
    <div class="card-art">${def.icon}</div>
    <div class="card-kind">${def.kind}${def.target === 'all' ? ' · ALL' : ''}</div>
    <div class="card-text">${esc(def.text)}</div>
  </div>`;
}
function statusChips(e) {
  const chips = [];
  if (e.block > 0) chips.push(`<span class="chip block">🛡 ${e.block}</span>`);
  if (e.strength) chips.push(`<span class="chip buff">▲ STR ${e.strength}</span>`);
  if (e.dexterity) chips.push(`<span class="chip buff">▲ DEX ${e.dexterity}</span>`);
  if (e.weak > 0) chips.push(`<span class="chip debuff">▼ Weak ${e.weak}</span>`);
  if (e.vulnerable > 0) chips.push(`<span class="chip debuff">◎ Vuln ${e.vulnerable}</span>`);
  if (e.kindle > 0) chips.push(`<span class="chip kindle">🔥 Kindle ${e.kindle}</span>`);
  if (e.retainBlock) chips.push('<span class="chip buff">Block retained</span>');
  return chips.length ? `<div class="chips">${chips.join('')}</div>` : '';
}
// Original enemy portraits: layered CSS/SVG shapes, one silhouette each.
export function enemyArt(art, hue, boss = false) {
  const body = {
    imp: '<circle cx="50" cy="42" r="26"/><path d="M28 24 L16 4 L40 16Z"/><path d="M72 24 L84 4 L60 16Z"/><circle cx="41" cy="40" r="4" fill="#ffe9a8"/><circle cx="59" cy="40" r="4" fill="#ffe9a8"/><path d="M38 56 Q50 66 62 56" stroke="#ffe9a8" fill="none" stroke-width="3"/>',
    moth: '<ellipse cx="24" cy="40" rx="22" ry="30" transform="rotate(-24 24 40)"/><ellipse cx="76" cy="40" rx="22" ry="30" transform="rotate(24 76 40)"/><ellipse cx="50" cy="48" rx="11" ry="26"/><circle cx="46" cy="30" r="3" fill="#fff3c4"/><circle cx="54" cy="30" r="3" fill="#fff3c4"/>',
    brute: '<rect x="22" y="26" width="56" height="52" rx="14"/><circle cx="40" cy="46" r="5" fill="#ffd166"/><circle cx="60" cy="46" r="5" fill="#ffd166"/><path d="M34 66 L44 60 L50 68 L58 60 L66 66" stroke="#ffd166" fill="none" stroke-width="3"/><path d="M30 26 L38 10 L48 24 M58 24 L68 8 L74 26" fill="none" stroke-width="5"/>',
    wraith: '<path d="M50 6 C72 18 78 44 70 78 L58 66 L50 80 L42 66 L30 78 C22 44 28 18 50 6Z"/><circle cx="41" cy="38" r="4" fill="#e9d5ff"/><circle cx="59" cy="38" r="4" fill="#e9d5ff"/><ellipse cx="50" cy="54" rx="6" ry="9" fill="#2e1065"/>',
    golem: '<path d="M50 4 L72 30 L66 78 L34 78 L28 30Z"/><circle cx="50" cy="34" r="10" fill="#bae6fd"/><rect x="42" y="52" width="16" height="18" fill="#bae6fd" opacity=".65"/>',
    hound: '<ellipse cx="48" cy="52" rx="30" ry="20"/><circle cx="76" cy="36" r="16"/><path d="M66 24 L60 6 L76 18Z"/><circle cx="80" cy="34" r="3" fill="#fff7ed"/><path d="M86 44 L96 48 L86 54Z"/><path d="M20 44 Q4 30 12 16" stroke-width="6" fill="none"/>',
    keeper: '<rect x="28" y="18" width="44" height="60" rx="8"/><circle cx="50" cy="40" r="11" fill="#d1fae5"/><rect x="46" y="40" width="8" height="16" fill="#064e3b"/><path d="M28 30 H72" stroke="#d1fae5" stroke-width="4"/>',
    knight: '<path d="M50 4 L70 18 V52 L50 80 L30 52 V18Z"/><path d="M50 4 V80" stroke="#fecdd3" stroke-width="3"/><rect x="36" y="30" width="28" height="7" fill="#fecdd3"/><path d="M78 12 L86 60" stroke="#fecdd3" stroke-width="5"/>',
    hero: '<path d="M50 4 C66 12 72 30 68 52 L78 84 L22 84 L32 52 C28 30 34 12 50 4Z"/><circle cx="50" cy="30" r="13" fill="#fde68a"/><circle cx="45" cy="29" r="2.6" fill="#451a03"/><circle cx="55" cy="29" r="2.6" fill="#451a03"/><path d="M38 58 H62 M42 68 H58" stroke="#fde68a" stroke-width="4"/><path d="M74 40 L88 72" stroke="#fde68a" stroke-width="5"/>',
    auditor: '<path d="M28 20 L18 2 L40 12 L50 -4 L60 12 L82 2 L72 20Z"/><path d="M50 8 L78 26 L72 84 L28 84 L22 26Z"/><circle cx="38" cy="36" r="6" fill="#f5d0fe"/><circle cx="62" cy="36" r="6" fill="#f5d0fe"/><path d="M32 60 H68 M38 70 H62" stroke="#f5d0fe" stroke-width="4"/><path d="M50 2 L42 -8 M50 2 L58 -8" stroke-width="4"/>',
  }[art] || '';
  return `<svg class="enemy-svg ${boss ? 'boss-svg' : ''}" viewBox="0 0 100 88" style="--hue:${hue}" aria-hidden="true"><g fill="hsl(${hue} 62% 46%)" stroke="hsl(${hue} 80% 72%)" stroke-width="2">${body}</g></svg>`;
}
function floatersHtml(run, target) {
  return run.combat.floaters.filter((f) => f.target === target)
    .map((f, i) => `<span class="floater ${f.cls}" style="animation-delay:${i * 0.12}s">${esc(f.text)}</span>`).join('');
}
export function renderCombat(run) {
  const c = run.combat;
  const selected = c.hand.find((h) => h.uid === run.selectedUid);
  const selectedDef = selected ? cardDef(selected) : null;
  const enemies = c.enemies.map((e) => {
    const dead = e.hp <= 0;
    const intent = e.intent;
    const targetable = selectedDef && selectedDef.target === 'enemy' && !dead;
    return `<div class="enemy ${dead ? 'dead' : ''} ${targetable ? 'targetable' : ''} ${e.id === 'the_auditor' ? 'boss' : ''}" data-enemy-uid="${e.uid}">
      ${dead ? '' : `<div class="intent intent-${intent.intent}" title="Next move: ${esc(intent.label)}">
        <span class="intent-icon">${INTENT_ICONS[intent.intent]}</span>
        <span class="intent-num">${esc(intentText(intent, e.strength))}</span>
        <span class="intent-label">${esc(intent.label)}</span></div>`}
      <div class="enemy-art">${enemyArt(e.art, e.hue, e.id === 'the_auditor')}${floatersHtml(run, e.uid)}</div>
      <div class="enemy-name">${esc(e.name)}</div>
      ${hpBar(Math.max(0, e.hp), e.maxHp, 'enemy-hp')}
      ${statusChips(e)}
    </div>`;
  }).join('');
  const hand = c.hand.map((inst, i) => cardHtml(inst, {
    key: i + 1, selected: inst.uid === run.selectedUid, disabled: !playable(run, inst),
  })).join('');
  return `${topBar(run)}
  <main id="combat">
    <section id="player-side">
      <div class="hero">${enemyArt('hero', 32)}${floatersHtml(run, 'player')}
        <div class="enemy-name">You · the Ember Accountant</div>
        ${hpBar(run.hp, run.maxHp)}
        ${statusChips(c)}
      </div>
      <div id="log">${run.log.map((l) => `<div>${esc(l)}</div>`).join('')}</div>
    </section>
    <section id="enemy-side">${enemies}</section>
  </main>
  <footer id="handbar">
    <div id="energy" title="Energy: spend it on cards, it refills each turn">
      <div class="energy-orb">${c.energy}<span>/${c.maxEnergy}</span></div><label>ENERGY</label>
    </div>
    <div class="pile" title="Draw pile">🂠<b>${c.drawPile.length}</b><label>Draw</label></div>
    <div id="hand">${hand || '<div class="empty-hand">Hand empty — end the turn.</div>'}</div>
    <div class="pile" title="Discard pile">♻<b>${c.discardPile.length}</b><label>Discard</label></div>
    <div id="turnbox">
      <div class="turn-label">Turn ${c.turn}${selectedDef && selectedDef.target === 'enemy' ? ' · pick a target!' : ''}</div>
      <button id="end-turn" data-action="end-turn">END TURN ⏎</button>
      <div class="hint">Keys 1–${Math.min(9, c.hand.length)} play · E end turn</div>
    </div>
  </footer>`;
}
export function renderMap(run, peek = false) {
  const cur = currentNode(run);
  const reachable = new Set(cur ? cur.next : []);
  const W = 1180, H = 300, padX = 60;
  const x = (col) => padX + (col * (W - padX * 2)) / (MAP_COLUMNS - 1);
  const y = (lane) => 46 + lane * 68;
  let lines = '';
  for (const col of run.columns) for (const n of col) for (const nextId of n.next) {
    const m = run.columns.flat().find((z) => z.id === nextId);
    const live = n.id === run.currentNodeId;
    lines += `<line x1="${x(n.column)}" y1="${y(n.lane)}" x2="${x(m.column)}" y2="${y(m.lane)}" class="${live ? 'path-live' : 'path'}"/>`;
  }
  let nodes = '';
  for (const col of run.columns) for (const n of col) {
    const isCur = n.id === run.currentNodeId;
    const can = reachable.has(n.id) && !peek;
    nodes += `<g class="map-node ${n.type} ${isCur ? 'current' : ''} ${can ? 'reachable' : ''} ${n.visited ? 'visited' : ''}"
      data-node-id="${n.id}" transform="translate(${x(n.column)},${y(n.lane)})">
      <circle r="${n.type === 'boss' ? 30 : 24}"/>
      <text class="node-icon" y="2">${NODE_ICONS[n.type]}</text>
      <text class="node-label" y="42">${NODE_LABELS[n.type]}</text>
      ${isCur ? '<text class="you-are" y="-34">▼ YOU</text>' : ''}
    </g>`;
  }
  return `${topBar(run)}
  <main id="map-screen">
    <h1>${peek ? 'The road so far' : 'Choose your next room'}</h1>
    <p class="sub">Every path ends at <b>THE AUDITOR</b>. Elites pay relics, shops thin your deck, rests heal or upgrade — pick the road your deck can afford.</p>
    <svg id="map-svg" viewBox="0 0 ${W} ${H}">${lines}${nodes}</svg>
    ${peek ? '<button class="big" data-action="close-overlay">Back (Esc)</button>' : '<p class="hint">Click a glowing room · D deck · M map</p>'}
  </main>`;
}
export function renderReward(run) {
  const r = run.reward;
  const cards = r.cards.map((id, i) => `<div class="choice" data-reward-card="${id}">${cardHtml({ id, upgraded: false }, { key: i + 1 })}</div>`).join('');
  return `${topBar(run)}
  <main id="reward-screen">
    <h1>Victory — the account balances</h1>
    <p class="sub">Spoils: <b class="gold-text">🪙 +${r.gold} gold</b>${r.relic ? ` · Relic: <b>${RELICS[r.relic].icon} ${esc(RELICS[r.relic].name)}</b> — ${esc(RELICS[r.relic].text)}` : ''}</p>
    <h2>Add one card to your deck (${run.deck.length} cards), or skip to stay lean:</h2>
    <div class="choices">${cards}</div>
    <button class="big ghost" data-action="skip-reward">Skip — keep the deck thin</button>
  </main>`;
}
export function renderShop(run) {
  const s = run.shop;
  const cards = s.cards.map((item) => `<div class="shop-item ${item.sold ? 'sold' : ''}" data-shop-card="${item.id}">
    ${cardHtml({ id: item.id, upgraded: false }, { small: true })}
    <div class="price">${item.sold ? 'SOLD' : `🪙 ${item.price}`}</div></div>`).join('');
  const relic = s.relic ? `<div class="shop-relic ${s.relic.sold ? 'sold' : ''}" data-shop-relic="1">
    <div class="relic-big">${RELICS[s.relic.id].icon}</div><b>${esc(RELICS[s.relic.id].name)}</b>
    <p>${esc(RELICS[s.relic.id].text)}</p><div class="price">${s.relic.sold ? 'SOLD' : `🪙 ${s.relic.price}`}</div></div>` : '';
  return `${topBar(run)}
  <main id="shop-screen">
    <h1>⚖ The Pawnbroker of Ashes</h1>
    <p class="sub">Buy power, or pay to <b>remove a card</b> — a thin deck draws its best cards every fight. You hold <b class="gold-text">🪙 ${run.gold}</b>.</p>
    <div class="shop-row">${cards}${relic}
      <div class="shop-remove ${s.removed ? 'sold' : ''}" data-action="shop-remove">
        <div class="relic-big">✂</div><b>Remove a card</b>
        <p>Thin the deck: strike one card from the ledger forever.</p>
        <div class="price">${s.removed ? 'DONE' : `🪙 ${s.removePrice}`}</div>
      </div>
    </div>
    <button class="big" data-action="leave-room">Leave shop → map</button>
  </main>`;
}
export function renderRest(run) {
  if (run.restChoice === 'upgrade') {
    const list = run.deck.filter((c) => !c.upgraded).map((inst) =>
      `<div class="choice" data-upgrade-uid="${inst.uid}">${cardHtml(inst, { small: true })}</div>`).join('');
    return `${topBar(run)}<main id="rest-screen"><h1>☾ Upgrade one card</h1>
      <p class="sub">Sharpen it forever — upgraded cards hit harder for the same energy.</p>
      <div class="choices wrap">${list || '<p>Every card is already upgraded.</p>'}</div>
      <button class="big ghost" data-action="rest-back">Back</button></main>`;
  }
  const heal = Math.floor(run.maxHp * 0.3);
  return `${topBar(run)}
  <main id="rest-screen">
    <h1>☾ A quiet landing, banked coals</h1>
    <p class="sub">HP ${run.hp}/${run.maxHp} · Deck ${run.deck.length} cards. Choose one:</p>
    <div class="rest-row">
      <button class="rest-card" data-action="rest-heal"><span class="relic-big">🛌</span><b>Rest</b><p>Heal ${heal} HP (30% of max).</p></button>
      <button class="rest-card" data-action="rest-upgrade"><span class="relic-big">⚒</span><b>Upgrade</b><p>Upgrade one card in your deck, permanently.</p></button>
    </div>
  </main>`;
}
export function renderTreasure(run) {
  const t = run.treasure;
  return `${topBar(run)}
  <main id="treasure-screen">
    <h1>◆ A strongbox in the ashes</h1>
    ${t.taken ? '<p class="sub">Emptied. The road calls.</p>'
      : `<div class="treasure-box">🧰</div>
         <p class="sub">Inside: <b class="gold-text">🪙 ${t.gold} gold</b>${t.relic ? ` and <b>${RELICS[t.relic].icon} ${esc(RELICS[t.relic].name)}</b> — ${esc(RELICS[t.relic].text)}` : ''}</p>
         <button class="big" data-action="take-treasure">Take it all</button>`}
    ${t.taken ? '<button class="big" data-action="leave-room">Onward → map</button>' : ''}
  </main>`;
}
export function renderTitle(run) {
  return `<main id="title-screen">
    <div class="title-flame">🔥</div>
    <h1 class="game-title">EMBERLEDGER</h1>
    <p class="tagline">Every debt in the Ashen Vault comes due. Build a deck, read the intents,
    thin what slows you, and settle with <b>THE AUDITOR</b> at the end of the road.</p>
    <div class="title-rules">
      <span>🂠 Deck + hand</span><span>⚡ Energy each turn</span><span>⚔ Enemy intents</span>
      <span>🗺 Branching rooms</span><span>🗝 Relics</span><span>✂ Deck thinning</span>
    </div>
    <button class="big start" data-action="start-run">Begin the run ⏎</button>
    <p class="hint">Mouse or keys 1–9 · E end turn · D deck · M map · N mute · seed ${run.seed}</p>
  </main>`;
}
export function renderSummary(run) {
  const s = run.stats;
  const node = currentNode(run);
  return `${topBar(run)}
  <main id="summary-screen">
    <div class="title-flame">${run.won ? '🏆' : '💀'}</div>
    <h1>${run.won ? 'THE LEDGER BALANCES — YOU WIN' : 'THE DEBT COLLECTS — RUN OVER'}</h1>
    <p class="sub">${run.won ? 'The Auditor stamps your page PAID IN FULL.' : `Fallen in room ${(node ? node.column + 1 : 1)} of ${MAP_COLUMNS}, HP ${run.hp}/${run.maxHp}. The vault keeps the change.`}</p>
    <div class="summary-grid">
      <div><b>${s.rooms}</b><label>rooms</label></div>
      <div><b>${s.fights}</b><label>fights (${s.elites} elite)</label></div>
      <div><b>${s.cardsPlayed}</b><label>cards played</label></div>
      <div><b>${s.damageDealt}</b><label>damage dealt</label></div>
      <div><b>🪙 ${s.goldEarned}</b><label>gold earned</label></div>
      <div><b>${run.deck.length}</b><label>final deck size</label></div>
      <div><b>${run.relics.length}</b><label>relics ${run.relics.map((id) => RELICS[id].icon).join(' ')}</label></div>
      <div><b>${run.hp}/${run.maxHp}</b><label>HP left</label></div>
    </div>
    <button class="big start" data-action="new-run">New run — fresh seed, fresh road ⏎</button>
  </main>`;
}
export function renderDeckOverlay(run) {
  const counts = deckCounts(run);
  const items = Object.entries(counts).sort().map(([key, n]) => {
    const upgraded = key.endsWith('+');
    const id = upgraded ? key.slice(0, -1) : key;
    return `<div class="deck-row">${cardHtml({ id, upgraded }, { small: true })}<span class="deck-count">×${n}</span></div>`;
  }).join('');
  return `<div id="overlay"><main id="deck-screen">
    <h1>Your deck — ${run.deck.length} cards</h1>
    <p class="sub">Thin decks draw their best cards more often. Remove cards at shops; upgrade them at rests.</p>
    <div class="choices wrap">${items}</div>
    <button class="big" data-action="close-overlay">Close (Esc)</button>
  </main></div>`;
}
export function renderRemoveOverlay(run) {
  const items = run.deck.map((inst) =>
    `<div class="choice" data-remove-uid="${inst.uid}">${cardHtml(inst, { small: true })}</div>`).join('');
  return `<div id="overlay"><main id="deck-screen">
    <h1>✂ Strike one card from the ledger</h1>
    <p class="sub">It leaves your deck forever. Removing weak starters is how decks get strong.</p>
    <div class="choices wrap">${items}</div>
    <button class="big ghost" data-action="close-overlay">Cancel (Esc)</button>
  </main></div>`;
}
export function render(run) {
  let html = '';
  if (run.screen === 'title') html = renderTitle(run);
  else if (run.screen === 'map') html = renderMap(run);
  else if (run.screen === 'combat') html = renderCombat(run);
  else if (run.screen === 'reward') html = renderReward(run);
  else if (run.screen === 'shop') html = renderShop(run);
  else if (run.screen === 'rest') html = renderRest(run);
  else if (run.screen === 'treasure') html = renderTreasure(run);
  else if (run.screen === 'summary') html = renderSummary(run);
  if (run.overlay === 'deck') html += renderDeckOverlay(run);
  else if (run.overlay === 'map') html += `<div id="overlay">${renderMap(run, true)}</div>`;
  else if (run.overlay === 'remove') html += renderRemoveOverlay(run);
  return html;
}
export { CARDS };
