// Keyboard + mouse: click a card, click its target; number keys play
// the hand left to right; E ends the turn when you mean it.
import { cardDef } from './cards.js';
import { playCard, endTurn, playable, usePotion } from './combat.js';
import { sfx, setMuted, isMuted } from './audio.js';

export function tryPlayHandCard(run, index, rerender) {
  const c = run.combat;
  if (!c || run.screen !== 'combat') return;
  const instance = c.hand[index];
  if (!instance || !playable(run, instance)) return;
  const def = cardDef(instance);
  if (def.target === 'enemy') {
    const alive = c.enemies.filter((e) => e.hp > 0);
    if (alive.length === 1) { playCard(run, instance, alive[0].uid); }
    else { run.selectedUid = run.selectedUid === instance.uid ? null : instance.uid; sfx.pick(); }
  } else {
    playCard(run, instance, null);
  }
  rerender();
}
export function bindInput(run, stage, actions, rerender) {
  stage.addEventListener('click', (ev) => {
    const enemyEl = ev.target.closest('[data-enemy-uid]');
    if (enemyEl && run.screen === 'combat' && run.selectedUid) {
      const instance = run.combat.hand.find((h) => h.uid === run.selectedUid);
      if (instance && playCard(run, instance, enemyEl.dataset.enemyUid)) { rerender(); return; }
    }
    const cardEl = ev.target.closest('#hand [data-card-uid]');
    if (cardEl) {
      const idx = run.combat.hand.findIndex((h) => String(h.uid) === cardEl.dataset.cardUid);
      if (idx >= 0) tryPlayHandCard(run, idx, rerender);
      return;
    }
    const potionEl = ev.target.closest('[data-potion-idx]');
    if (potionEl) { if (usePotion(run, Number(potionEl.dataset.potionIdx))) rerender(); return; }
    const nodeEl = ev.target.closest('[data-node-id]');
    if (nodeEl && actions.enterNode) { actions.enterNode(nodeEl.dataset.nodeId); return; }
    const rewardEl = ev.target.closest('[data-reward-card]');
    if (rewardEl && actions.rewardCard) { actions.rewardCard(rewardEl.dataset.rewardCard); return; }
    const shopEl = ev.target.closest('[data-shop-card]');
    if (shopEl && actions.shopCard) { actions.shopCard(shopEl.dataset.shopCard); return; }
    if (ev.target.closest('[data-shop-relic]') && actions.shopRelic) { actions.shopRelic(); return; }
    if (ev.target.closest('[data-shop-potion]') && actions.shopPotion) { actions.shopPotion(); return; }
    const upgradeEl = ev.target.closest('[data-upgrade-uid]');
    if (upgradeEl && actions.upgradeCard) { actions.upgradeCard(Number(upgradeEl.dataset.upgradeUid)); return; }
    const removeEl = ev.target.closest('[data-remove-uid]');
    if (removeEl && actions.removeCard) { actions.removeCard(Number(removeEl.dataset.removeUid)); return; }
    const actionEl = ev.target.closest('[data-action]');
    if (actionEl && actions[actionEl.dataset.action]) actions[actionEl.dataset.action]();
  });
  window.addEventListener('keydown', (ev) => {
    const key = ev.key.toLowerCase();
    if (key >= '1' && key <= '9') {
      if (run.screen === 'combat') tryPlayHandCard(run, Number(key) - 1, rerender);
      else if (run.screen === 'reward' && actions.rewardCard) {
        const id = run.reward.cards[Number(key) - 1];
        if (id) actions.rewardCard(id);
      }
      return;
    }
    if (key === 'e' || (key === 'enter' && run.screen === 'combat')) {
      if (run.screen === 'combat') { endTurn(run); rerender(); }
    } else if (key === 'enter' && actions.primary) actions.primary();
    else if (key === 'd') { run.overlay = run.overlay === 'deck' ? null : 'deck'; rerender(); }
    else if (key === 'm' && run.screen !== 'title') { run.overlay = run.overlay === 'map' ? null : 'map'; rerender(); }
    else if (key === 'n') { setMuted(!isMuted()); run.muted = isMuted(); rerender(); }
    else if (key === 'escape') { run.overlay = null; run.selectedUid = null; rerender(); }
    else if (key === 'tab' && run.screen === 'combat' && run.selectedUid) {
      ev.preventDefault();
      const alive = run.combat.enemies.filter((e) => e.hp > 0);
      const instance = run.combat.hand.find((h) => h.uid === run.selectedUid);
      if (instance && alive.length) { playCard(run, instance, alive[0].uid); rerender(); }
    }
  });
}
