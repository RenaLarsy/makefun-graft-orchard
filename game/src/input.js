// input.js — keyboard play. Mouse works everywhere too; keys are the fast path:
// 1–9 play/select a hand card (or pick a reward), E/Space ends the turn,
// D toggles the deck viewer, H help, M mute, Esc cancels a graft/overlay.

import { G, hooks } from './state.js';
import { clickCard, endTurn } from './combat.js';
import { toggleMute, sfx } from './audio.js';

export function bindKeyboard(actions) {
  window.addEventListener('keydown', (ev) => {
    const key = ev.key.toLowerCase();
    if (key === 'm') {
      const muted = toggleMute();
      G.message = muted ? 'Sound off.' : 'Sound on.';
      hooks.render();
      return;
    }
    if (key === 'escape') {
      if (G.overlay) { G.overlay = null; hooks.render(); }
      else if (G.combat?.graftPick) clickCard(G.combat.graftPick.graftUid);
      else if (G.combat) { G.combat.selectedUid = null; hooks.render(); }
      return;
    }
    if (key === 'd' && G.run) {
      G.overlay = G.overlay === 'deck' ? null : 'deck';
      sfx.click();
      hooks.render();
      return;
    }
    if (key === 'h') {
      G.overlay = G.overlay === 'help' ? null : 'help';
      sfx.click();
      hooks.render();
      return;
    }
    if (G.overlay) return;
    if ((key === 'e' || key === ' ') && G.screen === 'combat') {
      ev.preventDefault();
      endTurn();
      return;
    }
    const num = Number.parseInt(key, 10);
    if (num >= 1 && num <= 9) {
      if (G.screen === 'combat' && G.combat?.hand[num - 1]) {
        clickCard(G.combat.hand[num - 1].uid);
      } else if (G.screen === 'reward' && G.reward?.cards[num - 1]) {
        actions.reward(num - 1);
      }
    }
    if (key === 'enter' && G.screen === 'title') actions.action('new-run');
  });
}
