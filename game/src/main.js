// main.js — boot: read the seed from the address, wire the UI hooks to the
// flow/combat modules, scale the 1280×800 stage to the window, first render.

import { G, newRun, hooks, say } from './state.js';
import { render, uiHooks } from './render.js';
import { onVictory, chooseReward, skipReward, enterNode, buyShopCard,
  buyShopRelic, shopRemoveCard, leaveShop, restHeal, restUpgrade, chooseEvent } from './flow.js';
import { endTurn } from './combat.js';
import { bindKeyboard } from './input.js';
import { setupShot, addShotFloaters } from './shots.js';
import { dailySeed } from './rng.js';
import { sfx, toggleMute } from './audio.js';

hooks.render = render;
hooks.onVictory = onVictory;

function startRun(seed) {
  newRun(seed);
  say('Spring. Twelve rows between you and the first frost. Pick a glowing plot.');
  render();
}

const actions = {
  action(name) {
    switch (name) {
      case 'new-run': startRun(`orchard-${Math.floor(Math.random() * 1e9).toString(36)}`); break;
      case 'daily-run': startRun(dailySeed()); break;
      case 'help': G.overlay = 'help'; render(); break;
      case 'deck': G.overlay = 'deck'; render(); break;
      case 'close-overlay': G.overlay = null; render(); break;
      case 'mute': G.message = toggleMute() ? 'Sound off.' : 'Sound on.'; render(); break;
      case 'end-turn': endTurn(); break;
      case 'skip-reward': skipReward(); break;
      case 'buy-relic': buyShopRelic(); break;
      case 'shop-remove': shopRemoveCard(); break;
      case 'leave-shop': leaveShop(); break;
      case 'rest-heal': restHeal(); break;
      case 'rest-upgrade': restUpgrade(); break;
      default: break;
    }
    sfx.click();
  },
  node: enterNode,
  reward: chooseReward,
  shopCard: buyShopCard,
  eventChoice: chooseEvent,
};
Object.assign(uiHooks, actions);
bindKeyboard(actions);

// The stage is designed at 1280×800 and scaled to fit any desktop window.
function fitStage() {
  const stage = document.getElementById('stage');
  const scale = Math.min(window.innerWidth / 1280, window.innerHeight / 800);
  stage.style.transform = `translate(-50%, -50%) scale(${scale})`;
}
window.addEventListener('resize', fitStage);
fitStage();

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
G.seed = params.get('seed') || dailySeed();
if (shot && setupShot(shot)) {
  render();
  addShotFloaters(shot);
} else if (params.get('seed')) {
  startRun(G.seed);
} else {
  G.screen = 'title';
  render();
}
