// Emberledger boot: run state, screen actions, stage scaling.
import { STAGE_W, STAGE_H, REST_HEAL_SHARE } from './config.js';
import { newRun, enterNode, gainRelic, gainPotion, currentNode } from './state.js';
import { startCombat, claimRewardCard, endTurn } from './combat.js';
import { render } from './render.js';
import { bindInput } from './input.js';
import { stageShot } from './shots.js';
import { seedFromUrl } from './random.js';
import { sfx, setMuted, isMuted } from './audio.js';

const stage = document.getElementById('stage');
const status = document.getElementById('status');
let run = newRun(seedFromUrl());
run.muted = false;

function fitStage() {
  const scale = Math.min(innerWidth / STAGE_W, innerHeight / STAGE_H);
  stage.style.transform = `scale(${scale})`;
}
addEventListener('resize', fitStage);
fitStage();

function rerender() {
  stage.innerHTML = render(run);
  status.textContent = `Emberledger, ${run.screen}. HP ${run.hp} of ${run.maxHp}, ${run.gold} gold, deck of ${run.deck.length}.`;
}
function toMap() { run.screen = 'map'; run.overlay = null; rerender(); }

const actions = {
  primary() {
    if (run.screen === 'title') actions['start-run']();
    else if (run.screen === 'summary') actions['new-run']();
  },
  'start-run'() { sfx.pick(); toMap(); },
  'new-run'() {
    const seed = Math.floor(Math.random() * 1e9) + 1;
    run = newRun(seed);
    run.muted = isMuted();
    bindInput(run, stage, actions, rerender);
    toMap();
  },
  enterNode(nodeId) {
    const cur = currentNode(run);
    if (run.screen !== 'map' || !cur || !cur.next.includes(nodeId)) return;
    const node = enterNode(run, nodeId);
    if (run.screen === 'combat') startCombat(run, node);
    sfx.pick();
    rerender();
  },
  rewardCard(cardId) { sfx.pick(); claimRewardCard(run, cardId); rerender(); },
  'skip-reward'() { claimRewardCard(run, null); rerender(); },
  shopCard(cardId) {
    const item = run.shop.cards.find((c) => c.id === cardId && !c.sold);
    if (!item || run.gold < item.price) return;
    run.gold -= item.price; item.sold = true;
    run.deck.push({ uid: Date.now() % 100000000 + run.deck.length, id: cardId, upgraded: false });
    sfx.coin(); rerender();
  },
  shopRelic() {
    const item = run.shop.relic;
    if (!item || item.sold || run.gold < item.price) return;
    run.gold -= item.price; item.sold = true;
    gainRelic(run, item.id);
    sfx.coin(); rerender();
  },
  shopPotion() {
    const item = run.shop.potion;
    if (!item || item.sold || run.gold < item.price || run.potions.length >= 3) return;
    run.gold -= item.price; item.sold = true;
    run.potions.push(item.id);
    sfx.coin(); rerender();
  },
  'shop-remove'() {
    if (run.shop.removed || run.gold < run.shop.removePrice) return;
    run.overlay = 'remove'; rerender();
  },
  removeCard(uid) {
    run.deck = run.deck.filter((c) => c.uid !== uid);
    run.gold -= run.shop.removePrice;
    run.removesBought++;
    run.shop.removed = true;
    run.overlay = null;
    sfx.pick(); rerender();
  },
  'leave-room'() { toMap(); },
  'rest-heal'() {
    run.hp = Math.min(run.maxHp, run.hp + Math.floor(run.maxHp * REST_HEAL_SHARE));
    sfx.pick(); toMap();
  },
  'rest-upgrade'() { run.restChoice = 'upgrade'; rerender(); },
  'rest-back'() { run.restChoice = null; rerender(); },
  upgradeCard(uid) {
    const card = run.deck.find((c) => c.uid === uid);
    if (card) card.upgraded = true;
    run.restChoice = null;
    sfx.pick(); toMap();
  },
  'take-treasure'() {
    const t = run.treasure;
    if (!t || t.taken) return;
    run.gold += t.gold; run.stats.goldEarned += t.gold;
    if (t.relic) gainRelic(run, t.relic);
    gainPotion(run);
    t.taken = true;
    sfx.coin(); rerender();
  },
  deck() { run.overlay = 'deck'; rerender(); },
  'map-peek'() { run.overlay = 'map'; rerender(); },
  'close-overlay'() { run.overlay = null; rerender(); },
  mute() { setMuted(!isMuted()); run.muted = isMuted(); rerender(); },
  'end-turn'() { if (run.screen === 'combat') { endTurn(run); rerender(); } },
};
bindInput(run, stage, actions, rerender);
const shot = new URLSearchParams(location.search).get('shot');
if (shot) stageShot(run, shot);
rerender();
