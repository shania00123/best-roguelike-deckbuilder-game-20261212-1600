// Rendering: every screen as legible DOM over a painted SVG scene —
// cards, intents, relics and the map must read at a glance, shrunk
// into a contact sheet. Art lives in art.js; this file is layout.
import { NODE_ICONS, NODE_LABELS, INTENT_ICONS, MAP_COLUMNS } from './config.js';
import { CARDS, cardDef } from './cards.js';
import { RELICS } from './relics.js';
import { intentText } from './enemies.js';
import { currentNode, deckCounts, POTIONS } from './state.js';
import { playable } from './combat.js';
import { sceneSvg, mapSceneSvg, characterSvg, cardArtSvg, slashSvg } from './art.js';

const esc = (s) => String(s).replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
const scene = (variant) => `<div class="scene">${variant === 'map' ? mapSceneSvg() : sceneSvg(variant)}</div>`;

export function hpBar(hp, max, block = 0) {
  const pct = Math.max(0, Math.min(100, (hp / max) * 100));
  const low = pct <= 30 ? ' low' : '';
  return `<div class="hpbar${low}"><div class="hpfill" style="width:${pct}%"></div>
    <span>❤ ${hp} / ${max}</span>${block > 0 ? `<i class="block-badge">🛡 ${block}</i>` : ''}</div>`;
}
export function topBar(run) {
  const node = currentNode(run);
  return `<header id="topbar">
    <div class="brand">🔥 EMBERLEDGER</div>
    <div class="stat hp">❤ ${run.hp}/${run.maxHp}</div>
    <div class="stat gold">🪙 ${run.gold} gold</div>
    <div class="stat">🂠 Deck ${run.deck.length}</div>
    <div class="stat where">${node ? `${NODE_ICONS[node.type]} ${NODE_LABELS[node.type]} · room ${node.column + 1}/${MAP_COLUMNS}` : ''}</div>
    <div class="stat seed" title="Run seed">seed ${run.seed}</div>
    <div class="top-buttons">
      <button class="mini" data-action="deck">Deck (D)</button>
      <button class="mini" data-action="map-peek">Map (M)</button>
      <button class="mini" data-action="mute">${run.muted ? 'Unmute' : 'Mute (N)'}</button>
    </div>
  </header>`;
}
// Relic + potion rail: icon AND name AND rule, always visible in combat.
export function relicRail(run) {
  const many = run.relics.length > 4;
  const relics = run.relics.length
    ? run.relics.map((id) => `<div class="relic-row" title="${esc(RELICS[id].name)}: ${esc(RELICS[id].text)}">
        <span class="relic-icon">${RELICS[id].icon}</span>
        <span class="relic-text"><b>${esc(RELICS[id].name)}</b>${many ? '' : `<small>${esc(RELICS[id].text)}</small>`}</span>
      </div>`).join('')
    : '<div class="relic-none">No relics yet — elites and treasure pay them.</div>';
  const node = currentNode(run);
  const toBoss = node ? (MAP_COLUMNS - 1) - node.column : 0;
  const foot = toBoss > 0
    ? `☠ <b>THE AUDITOR</b>: ${toBoss} room${toBoss === 1 ? '' : 's'} ahead.`
    : `☠ <b>Final room</b> — settle it.`;
  return `<aside id="relic-rail">
    <div class="rail-title">✦ RELICS ${run.relics.length}/10</div>
    ${relics}
    <div class="rail-foot">${foot}</div>
  </aside>`;
}
export function potionStrip(run) {
  const potions = [0, 1, 2].map((i) => {
    const id = run.potions[i];
    if (!id) return '<span class="potion-slot empty" title="Empty potion slot">·</span>';
    const p = POTIONS[id];
    return `<button class="potion-slot" data-potion-idx="${i}" title="${esc(p.name)}: ${esc(p.text)} Click to drink.">
      <span>${p.icon}</span><small>${esc(p.name)}</small></button>`;
  }).join('');
  return `<div id="strip-potions"><span class="strip-potions-label">⚗ POTIONS</span>${potions}</div>`;
}
function keywordText(text) {
  return esc(text)
    .replace(/\b(Kindle|Vulnerable|Weak|Block|Exhaust|Power|Strength|Dexterity|Energy|ALL)\b/g, '<b class="kw">$1</b>')
    .replace(/(\+?\d+(?:×\d+)?)/g, '<b class="num">$1</b>');
}
export function cardHtml(instance, opts = {}) {
  const def = cardDef(instance);
  const cls = ['card', def.kind, def.rarity, opts.selected ? 'selected' : '',
    opts.disabled ? 'disabled' : '', opts.playable ? 'playable' : '', opts.small ? 'small' : ''].join(' ');
  const key = opts.key ? `<span class="keyhint">${opts.key}</span>` : '';
  const style = opts.style ? ` style="${opts.style}"` : '';
  return `<div class="${cls}"${style} data-card-uid="${instance.uid ?? ''}" data-card-id="${def.id}" role="button" tabindex="0"
    aria-label="${esc(def.name)}, cost ${def.cost}. ${esc(def.text)}">
    <div class="cost" title="Energy cost">${def.cost}</div>${key}
    <div class="card-name">${esc(def.name)}</div>
    <div class="card-art">${cardArtSvg(def.id, def.kind)}</div>
    <div class="card-kind"><i class="rarity-gem"></i>${def.kind}${def.target === 'all' ? ' · ALL' : ''} · ${def.rarity}</div>
    <div class="card-text">${keywordText(def.text)}</div>
  </div>`;
}
function statusChips(e) {
  const chips = [];
  if (e.block > 0) chips.push(`<span class="chip block">🛡 Block ${e.block}</span>`);
  if (e.strength) chips.push(`<span class="chip buff">▲ STR ${e.strength > 0 ? '+' : ''}${e.strength}</span>`);
  if (e.dexterity) chips.push(`<span class="chip buff">▲ DEX ${e.dexterity > 0 ? '+' : ''}${e.dexterity}</span>`);
  if (e.weak > 0) chips.push(`<span class="chip debuff">▼ Weak ${e.weak}</span>`);
  if (e.vulnerable > 0) chips.push(`<span class="chip debuff">◎ Vuln ${e.vulnerable}</span>`);
  if (e.kindle > 0) chips.push(`<span class="chip kindle">🔥 Kindle ${e.kindle}</span>`);
  if (e.retainBlock) chips.push('<span class="chip buff">♾ Block retained</span>');
  return chips.length ? `<div class="chips">${chips.join('')}</div>` : '<div class="chips"></div>';
}
export function enemyArt(art, hue, boss = false) {
  return characterSvg(art, boss ? 'boss-char' : '');
}
function floatersHtml(run, target) {
  return run.combat.floaters.filter((f) => f.target === target)
    .map((f, i) => `<span class="floater ${f.cls}" style="animation-delay:${i * 0.14}s;left:${i % 2 ? 82 : 18}%;top:${28 + i * 22}%">${esc(f.text)}</span>`).join('');
}
function pileHtml(kind, count, label, icon) {
  return `<div class="pile ${kind}" title="${label} pile: ${count} cards">
    <div class="pile-card">${icon}</div><b>${count}</b><label>${label}</label></div>`;
}
export function renderCombat(run) {
  const c = run.combat;
  const bossFight = c.enemies.some((e) => e.id === 'the_auditor');
  const selected = c.hand.find((h) => h.uid === run.selectedUid);
  const selectedDef = selected ? cardDef(selected) : null;
  const enemies = c.enemies.map((e) => {
    const dead = e.hp <= 0;
    const intent = e.intent;
    const targetable = selectedDef && selectedDef.target === 'enemy' && !dead;
    return `<div class="enemy ${dead ? 'dead' : ''} ${targetable ? 'targetable' : ''} ${e.id === 'the_auditor' ? 'boss' : ''}" data-enemy-uid="${e.uid}">
      ${dead ? '<div class="intent intent-dead">☠ settled</div>' : `<div class="intent intent-${intent.intent}" title="Next move: ${esc(intent.label)}">
        <span class="intent-icon">${INTENT_ICONS[intent.intent]}</span>
        <span class="intent-num">${esc(intentText(intent, e.strength))}</span>
        <span class="intent-label">${esc(intent.label)}</span></div>`}
      <div class="enemy-art">${characterSvg(e.art, e.id === 'the_auditor' ? 'boss-char' : '')}${e.hitFx && !dead ? slashSvg() : ''}${floatersHtml(run, e.uid)}</div>
      <div class="enemy-name">${esc(e.name)}</div>
      ${hpBar(Math.max(0, e.hp), e.maxHp, e.block)}
      ${statusChips(e)}
    </div>`;
  }).join('');
  const n = c.hand.length;
  const hand = c.hand.map((inst, i) => {
    const mid = (n - 1) / 2;
    const rot = (i - mid) * 2.6;
    const lift = Math.abs(i - mid) * 5;
    return cardHtml(inst, {
      key: i + 1, selected: inst.uid === run.selectedUid,
      disabled: !playable(run, inst), playable: playable(run, inst),
      style: `transform:rotate(${rot}deg) translateY(${lift}px)`,
    });
  }).join('');
  const chain = c.attacksPlayedThisTurn;
  const banner = selectedDef && selectedDef.target === 'enemy'
    ? `🎯 ${esc(selectedDef.name)} — pick a target!`
    : chain > 0
      ? `⚔ TURN ${c.turn} &nbsp;·&nbsp; <b class="chain-on">CHAIN ×${chain}</b> attacks played — combo cards hit harder`
      : `⚔ TURN ${c.turn} &nbsp;·&nbsp; read the intents, spend your energy`;
  return `${scene(bossFight ? 'boss' : 'combat')}${topBar(run)}
  <main id="combat">
    <section id="player-side">
      <div class="hero">
        <div class="enemy-art hero-art">${characterSvg('hero')}${floatersHtml(run, 'player')}</div>
        <div class="enemy-name">You · the Ember Accountant</div>
        ${hpBar(run.hp, run.maxHp, c.block)}
        ${statusChips(c)}
      </div>
    </section>
    <section id="enemy-side">${enemies}</section>
    ${relicRail(run)}
  </main>
  <div id="status-strip">
    <div id="log"><b>📜</b> ${esc(run.log[0] || '')}</div>
    <div id="turn-banner">${banner}</div>
    ${potionStrip(run)}
  </div>
  <footer id="handbar">
    <div id="energy" title="Energy: spend it on cards, it refills each turn">
      <div class="energy-orb">${c.energy}<span>/${c.maxEnergy}</span></div><label>ENERGY</label>
    </div>
    ${pileHtml('draw', c.drawPile.length, 'Draw', '🂠')}
    <div id="hand" class="${n > 5 ? 'many' : ''}">${hand || '<div class="empty-hand">Hand empty — end the turn.</div>'}</div>
    ${pileHtml('discard', c.discardPile.length, 'Discard', '♻')}
    ${pileHtml('exhaust', c.exhaustPile.length, 'Exhaust', '✕')}
    <div id="turnbox">
      <button id="end-turn" data-action="end-turn">END TURN ⏎</button>
      <div class="hint">Keys 1–${Math.min(9, n)} play · E end turn</div>
    </div>
  </footer>`;
}
const NODE_HINTS = {
  start: 'start', fight: 'gold+card', elite: '★ relic',
  shop: 'thin deck', rest: 'heal/upgrade', treasure: 'gold+relic',
  boss: 'final',
};
export function renderMap(run, peek = false) {
  const cur = currentNode(run);
  const reachable = new Set(cur ? cur.next : []);
  const W = 1220, H = 310, padX = 86;
  const x = (col) => padX + (col * (W - padX * 2)) / (MAP_COLUMNS - 1);
  const y = (lane) => 42 + lane * 72;
  const byId = (id) => run.columns.flat().find((z) => z.id === id);
  let lines = '';
  for (const col of run.columns) for (const nd of col) for (const nextId of nd.next) {
    const m = byId(nextId);
    const live = nd.id === run.currentNodeId && reachable.has(nextId);
    const walked = nd.visited && (m.visited || m.id === run.currentNodeId);
    const mx = (x(nd.column) + x(m.column)) / 2;
    const my = (y(nd.lane) + y(m.lane)) / 2 + (nd.lane === m.lane ? -14 : 0);
    lines += `<path d="M${x(nd.column)} ${y(nd.lane)} Q${mx} ${my} ${x(m.column)} ${y(m.lane)}"
      class="${live ? 'path-live' : walked ? 'path-walked' : 'path'}"/>`;
  }
  let nodes = '';
  let labels = '';
  for (const col of run.columns) for (const nd of col) {
    const isCur = nd.id === run.currentNodeId;
    const can = reachable.has(nd.id) && !peek;
    const r = nd.type === 'boss' ? 40 : nd.type === 'elite' ? 32 : 29;
    nodes += `<g class="map-node ${nd.type} ${isCur ? 'current' : ''} ${can ? 'reachable' : ''} ${nd.visited && !isCur ? 'visited' : ''}"
      data-node-id="${nd.id}" transform="translate(${x(nd.column)},${y(nd.lane)})">
      ${isCur ? `<circle class="you-ring" r="${r + 9}"/>` : ''}
      ${can ? `<circle class="reach-ring" r="${r + 7}"/>` : ''}
      <circle class="node-disc" r="${r}"/>
      <circle class="node-inner" r="${r - 6}"/>
      <text class="node-icon" y="3">${NODE_ICONS[nd.type]}</text>
      ${nd.visited && !isCur ? `<text class="node-check" x="${r - 4}" y="${-r + 8}">✓</text>` : ''}
    </g>`;
    labels += `<g class="map-node ${nd.type}" transform="translate(${x(nd.column)},${y(nd.lane)})">
      ${isCur ? `<text class="you-are" y="${-r - 15}">▼ YOU ARE HERE</text>` : ''}
      <text class="node-label" y="${r + 20}">${NODE_LABELS[nd.type]}<tspan class="node-hint"> · ${NODE_HINTS[nd.type]}</tspan></text>
    </g>`;
  }
  const legend = ['fight', 'elite', 'shop', 'rest', 'treasure', 'boss'].map((t) =>
    `<span class="legend-chip ${t}">${NODE_ICONS[t]} ${NODE_LABELS[t]} · ${NODE_HINTS[t]}</span>`).join('');
  return `${scene('map')}${topBar(run)}
  <main id="map-screen">
    <h1 class="map-title">${peek ? '🗺 The road so far' : '🗺 Choose your next room'}</h1>
    <p class="map-sub">Every path ends at <b>THE AUDITOR</b> — elites pay relics, shops thin your deck, rests heal or upgrade.</p>
    <svg id="map-svg" viewBox="0 0 ${W} ${H}">${lines}${nodes}${labels}</svg>
    <div id="map-legend">${legend}</div>
    ${peek ? '<button class="big map-back" data-action="close-overlay">Back (Esc)</button>'
      : '<p class="map-hint">Click a glowing green room to travel · D deck · M map</p>'}
  </main>`;
}
export function renderReward(run) {
  const r = run.reward;
  const cards = r.cards.map((id, i) => `<div class="choice" data-reward-card="${id}">${cardHtml({ id, upgraded: false }, { key: i + 1, playable: true })}</div>`).join('');
  return `${scene('reward')}${topBar(run)}
  <main id="reward-screen">
    <h1>🏆 Victory — the account balances</h1>
    <p class="sub">Spoils: <b class="gold-text">🪙 +${r.gold} gold</b>${r.relic ? ` · Relic: <b>${RELICS[r.relic].icon} ${esc(RELICS[r.relic].name)}</b> — ${esc(RELICS[r.relic].text)}` : ''}${r.potion ? ` · Potion: <b>${POTIONS[r.potion].icon} ${esc(POTIONS[r.potion].name)}</b>` : ''}</p>
    <h2>Add one card to your deck (${run.deck.length} cards), or skip to stay lean:</h2>
    <div class="choices">${cards}</div>
    <button class="big ghost" data-action="skip-reward">Skip — keep the deck thin</button>
  </main>`;
}
export function renderShop(run) {
  const s = run.shop;
  const cards = s.cards.map((item) => `<div class="shop-item ${item.sold ? 'sold' : ''} ${run.gold < item.price ? 'cant-afford' : ''}" data-shop-card="${item.id}">
    ${cardHtml({ id: item.id, upgraded: false }, { small: true, playable: !item.sold && run.gold >= item.price })}
    <div class="price-tag">${item.sold ? 'SOLD' : `🪙 ${item.price}`}</div></div>`).join('');
  const relic = s.relic ? `<div class="shop-panel ${s.relic.sold ? 'sold' : ''}" data-shop-relic="1">
    <div class="relic-big">${RELICS[s.relic.id].icon}</div>
    <div class="shop-panel-text"><b>${esc(RELICS[s.relic.id].name)}</b><p>${esc(RELICS[s.relic.id].text)}</p></div>
    <div class="price-tag">${s.relic.sold ? 'SOLD' : `🪙 ${s.relic.price}`}</div></div>` : '';
  const potion = s.potion ? `<div class="shop-panel ${s.potion.sold ? 'sold' : ''}" data-shop-potion="1">
    <div class="relic-big">${POTIONS[s.potion.id].icon}</div>
    <div class="shop-panel-text"><b>${esc(POTIONS[s.potion.id].name)}</b><p>${esc(POTIONS[s.potion.id].text)} Carried: ${run.potions.length}/3.</p></div>
    <div class="price-tag">${s.potion.sold ? 'SOLD' : `🪙 ${s.potion.price}`}</div></div>` : '';
  return `${scene('shop')}${topBar(run)}
  <main id="shop-screen">
    <aside id="broker">
      <div class="broker-art">${characterSvg('pawnbroker')}</div>
      <div class="broker-name">The Pawnbroker of Ashes</div>
      <div class="speech">“Buy power, friend — or pay me to <b>strike a card</b> from your ledger. Thin decks draw their best.”</div>
      <div class="broker-purse">🪙 You hold <b>${run.gold} gold</b> · 🂠 deck ${run.deck.length}</div>
    </aside>
    <section id="shop-stock">
      <h1>⚖ Today's stock <span class="shop-sub">— click to buy</span></h1>
      <div class="shop-row">${cards}</div>
      <div class="shelf"></div>
      <div class="shop-panels">
        ${relic}${potion}
        <div class="shop-panel remove ${s.removed ? 'sold' : ''}" data-action="shop-remove">
          <div class="relic-big">✂</div>
          <div class="shop-panel-text"><b>Remove a card</b><p>Thin the deck: strike one card forever.</p></div>
          <div class="price-tag">${s.removed ? 'DONE' : `🪙 ${s.removePrice}`}</div>
        </div>
        <button class="big leave-shop" data-action="leave-room">Leave shop →<br>back to map</button>
      </div>
      <p class="shop-foot">✂ Removing weak starters is how decks get strong — every card you strike makes your best cards show up more often.</p>
    </section>
  </main>`;
}
export function renderRest(run) {
  if (run.restChoice === 'upgrade') {
    const list = run.deck.filter((c) => !c.upgraded).map((inst) =>
      `<div class="choice" data-upgrade-uid="${inst.uid}">${cardHtml(inst, { small: true, playable: true })}</div>`).join('');
    return `${scene('rest')}${topBar(run)}<main id="rest-screen"><h1>⚒ Upgrade one card</h1>
      <p class="sub">Sharpen it forever — upgraded cards hit harder for the same energy.</p>
      <div class="choices wrap">${list || '<p>Every card is already upgraded.</p>'}</div>
      <button class="big ghost" data-action="rest-back">Back</button></main>`;
  }
  const heal = Math.floor(run.maxHp * 0.3);
  return `${scene('rest')}${topBar(run)}
  <main id="rest-screen">
    <h1>☾ A quiet landing, banked coals</h1>
    <p class="sub">HP ${run.hp}/${run.maxHp} · Deck ${run.deck.length} cards · ${run.relics.length} relics. Choose one:</p>
    <div class="rest-row">
      <button class="rest-card" data-action="rest-heal"><span class="relic-big">🛌</span><b>Rest</b><p>Heal ${heal} HP (30% of max).</p></button>
      <div class="rest-hero">${characterSvg('hero')}</div>
      <button class="rest-card" data-action="rest-upgrade"><span class="relic-big">⚒</span><b>Upgrade</b><p>Upgrade one card in your deck, permanently.</p></button>
    </div>
  </main>`;
}
export function renderTreasure(run) {
  const t = run.treasure;
  return `${scene('treasure')}${topBar(run)}
  <main id="treasure-screen">
    <h1>◆ A strongbox in the ashes</h1>
    ${t.taken ? '<p class="sub">Emptied. The road calls.</p>'
      : `<div class="treasure-box">🧰</div>
         <p class="sub">Inside: <b class="gold-text">🪙 ${t.gold} gold</b>${t.relic ? ` and <b>${RELICS[t.relic].icon} ${esc(RELICS[t.relic].name)}</b> — ${esc(RELICS[t.relic].text)}` : ''}, plus a potion flask.</p>
         <button class="big" data-action="take-treasure">Take it all</button>`}
    ${t.taken ? '<button class="big" data-action="leave-room">Onward → map</button>' : ''}
  </main>`;
}
export function renderTitle(run) {
  return `${scene('title')}
  <main id="title-screen">
    <div class="title-char left">${characterSvg('hero')}</div>
    <div class="title-center">
      <div class="title-flame">🔥</div>
      <h1 class="game-title">EMBERLEDGER</h1>
      <p class="tagline">Every debt in the Ashen Vault comes due. Build a deck, read the intents,
      thin what slows you, and settle with <b>THE AUDITOR</b> at the end of the road.</p>
      <div class="title-rules">
        <span>🂠 26 combo cards</span><span>⚡ Energy each turn</span><span>⚔ Enemy intents</span>
        <span>🗺 Branching rooms</span><span>✦ 10 relics</span><span>✂ Deck thinning</span>
      </div>
      <button class="big start" data-action="start-run">Begin the run ⏎</button>
      <p class="hint">Mouse or keys 1–9 · E end turn · D deck · M map · N mute · seed ${run.seed}</p>
    </div>
    <div class="title-char right">${characterSvg('auditor')}</div>
  </main>`;
}
export function renderSummary(run) {
  const s = run.stats;
  const node = currentNode(run);
  return `${scene(run.won ? 'reward' : 'boss')}${topBar(run)}
  <main id="summary-screen">
    <div class="title-flame">${run.won ? '🏆' : '💀'}</div>
    <h1>${run.won ? 'THE LEDGER BALANCES — YOU WIN' : 'THE DEBT COLLECTS — RUN OVER'}</h1>
    <p class="sub">${run.won ? 'The Auditor stamps your page PAID IN FULL.' : `Fallen in room ${(node ? node.column + 1 : 1)} of ${MAP_COLUMNS}, HP ${run.hp}/${run.maxHp}. The vault keeps the change.`} Seed ${run.seed}.</p>
    <div class="summary-grid">
      <div><b>${s.rooms}</b><label>rooms visited</label></div>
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
  const relicLine = run.relics.length
    ? run.relics.map((id) => `${RELICS[id].icon} ${esc(RELICS[id].name)}`).join(' · ')
    : 'no relics yet';
  return `<div id="overlay"><main id="deck-screen">
    <h1>🂠 Your deck — ${run.deck.length} cards</h1>
    <p class="sub">Thin decks draw their best cards more often. Remove cards at shops; upgrade them at rests.<br>Relics: ${relicLine}</p>
    <div class="choices wrap">${items}</div>
    <button class="big" data-action="close-overlay">Close (Esc)</button>
  </main></div>`;
}
export function renderRemoveOverlay(run) {
  const items = run.deck.map((inst) =>
    `<div class="choice" data-remove-uid="${inst.uid}">${cardHtml(inst, { small: true, playable: true })}</div>`).join('');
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
