// state.js — the whole run in one object, plus how a new run begins.
// Screens read `G.screen`; combat fills `G.combat`; the map, deck, relics and
// purse live on `G.run`. `hooks.render` lets the engine ask for a redraw
// without importing the renderer (no import cycles).

import { makeRng } from './rng.js';
import { STARTER_DECK, makeCardInstance } from './cards.js';
import { generateMap } from './map.js';

export const hooks = { render: () => {}, log: () => {} };

export const G = {
  screen: 'title', // title | map | combat | reward | shop | rest | event | end
  seed: '',
  rng: null,
  run: null,
  combat: null,
  reward: null, // { cards:[ids], pips, relic }
  shop: null,
  event: null,
  overlay: null, // null | 'deck' | 'help' | 'pause'
  message: '',
  log: [],
  won: false,
};

export function newRun(seed) {
  const rng = makeRng(seed);
  G.seed = seed;
  G.rng = rng;
  G.run = {
    hp: 72,
    maxHp: 72,
    pips: 60, // the orchard currency
    deck: STARTER_DECK.map((id) => makeCardInstance(id)),
    relics: [],
    map: generateMap(rng),
    currentNode: null,
    path: [],
    floor: 0,
    fightsWon: 0,
    graftsMade: 0,
    cardsPlayed: 0,
  };
  G.combat = null;
  G.reward = null;
  G.overlay = null;
  G.log = [];
  G.screen = 'map';
  return G.run;
}

export function say(text) {
  G.message = text;
  G.log.push(text);
  if (G.log.length > 40) G.log.shift();
}

export function healPlayer(amount) {
  const run = G.run;
  const before = run.hp;
  run.hp = Math.min(run.maxHp, run.hp + amount);
  return run.hp - before;
}

export function gainPips(amount) {
  G.run.pips += amount;
  return amount;
}
