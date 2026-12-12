// flow.js — what happens between fights: walking the map, card rewards,
// the market cart, the hearth, and strange-grove events.

import { G, hooks, say, healPlayer } from './state.js';
import { REWARD_POOL, makeCardInstance, cardDef } from './cards.js';
import { RELICS } from './relics.js';
import { startCombat } from './combat.js';
import { sfx } from './audio.js';
import { banner } from './fx.js';

const render = () => hooks.render();

function rarityWeightedPick(rng, pool) {
  const weights = { common: 58, uncommon: 32, rare: 10 };
  let total = 0;
  for (const c of pool) total += weights[c.rarity];
  let roll = rng.next() * total;
  for (const c of pool) {
    roll -= weights[c.rarity];
    if (roll <= 0) return c;
  }
  return pool[pool.length - 1];
}

export function rollRewardCards(n = 3) {
  const picked = [];
  const pool = REWARD_POOL.slice();
  while (picked.length < n && pool.length) {
    const card = rarityWeightedPick(G.rng, pool);
    picked.push(card.id);
    pool.splice(pool.indexOf(card), 1);
  }
  return picked;
}

function unownedRelic() {
  const pool = RELICS.filter((r) => !G.run.relics.includes(r.id));
  return pool.length ? G.rng.pick(pool).id : null;
}

export function grantRelic(id) {
  if (!id || G.run.relics.includes(id)) return;
  G.run.relics.push(id);
  if (id === 'old-boots') { G.run.maxHp += 12; G.run.hp += 12; }
}

// Called by the combat engine when a fight is won.
export function onVictory(nodeType, pips) {
  const relic = nodeType === 'elite' ? unownedRelic() : null;
  if (relic) grantRelic(relic);
  G.reward = { cards: rollRewardCards(3), pips, relic };
  G.screen = 'reward';
  say('Victory. Choose a card for your deck.');
}

export function chooseReward(index) {
  const id = G.reward.cards[index];
  if (id) {
    G.run.deck.push(makeCardInstance(id));
    say(`Added ${cardDef(makeCardInstance(id)).name} to your deck (${G.run.deck.length} cards).`);
    sfx.coin();
  }
  G.reward = null;
  G.screen = 'map';
  render();
}

export function skipReward() {
  say('You leave the fruit on the branch. Deck stays lean.');
  G.reward = null;
  G.screen = 'map';
  render();
}

// Walking to a plot on the map.
export function enterNode(nodeId) {
  const run = G.run;
  const node = run.map.byId[nodeId];
  if (!node || node.done) return;
  if (run.currentNode != null) run.map.byId[run.currentNode].done = true;
  run.currentNode = nodeId;
  run.path.push(nodeId);
  run.floor = node.floor;
  node.done = true;
  sfx.click();
  switch (node.type) {
    case 'fight':
    case 'elite':
    case 'boss':
      startCombat(node.type);
      break;
    case 'shop':
      openShop();
      break;
    case 'rest':
      G.screen = 'rest';
      say('A hearth, a kettle, a bench in the shade.');
      render();
      break;
    case 'event':
      openEvent();
      break;
    default:
      G.screen = 'map';
      render();
  }
}

function openShop() {
  const priceFor = (card) => ({ common: 45, uncommon: 70, rare: 110 }[card.rarity] + G.rng.int(-5, 10));
  const ids = rollRewardCards(3);
  G.shop = {
    cards: ids.map((id) => {
      const def = REWARD_POOL.find((c) => c.id === id);
      return { id, price: priceFor(def), sold: false };
    }),
    relic: unownedRelic(),
    relicPrice: 130,
    relicSold: false,
    removed: false,
  };
  G.screen = 'shop';
  say('The Market Cart creaks to a stop.');
  render();
}

export function buyShopCard(index) {
  const item = G.shop.cards[index];
  if (!item || item.sold || G.run.pips < item.price) return;
  G.run.pips -= item.price;
  item.sold = true;
  G.run.deck.push(makeCardInstance(item.id));
  say(`Bought ${cardDef(makeCardInstance(item.id)).name}.`);
  sfx.coin();
  render();
}

export function buyShopRelic() {
  const s = G.shop;
  if (!s.relic || s.relicSold || G.run.pips < s.relicPrice) return;
  G.run.pips -= s.relicPrice;
  s.relicSold = true;
  grantRelic(s.relic);
  say('A fine tool. It will serve you well.');
  sfx.coin();
  render();
}

export function shopRemoveCard() {
  const s = G.shop;
  if (s.removed || G.run.pips < 50 || G.run.deck.length <= 5) return;
  // Prune the weakest plain starter card first — the classic deckbuilder cut.
  let cut = G.run.deck.findIndex((c) => c.id === 'seedling-strike');
  if (cut < 0) cut = G.run.deck.findIndex((c) => c.id === 'bark-guard');
  if (cut < 0) cut = 0;
  const [gone] = G.run.deck.splice(cut, 1);
  G.run.pips -= 50;
  s.removed = true;
  say(`Pruned ${cardDef(gone).name} from your deck.`);
  sfx.graft();
  render();
}

export function leaveShop() {
  G.shop = null;
  G.screen = 'map';
  say('Back to the rows.');
  render();
}

export function restHeal() {
  const healed = healPlayer(Math.round(G.run.maxHp * 0.3));
  say(`You rest. +${healed} HP.`);
  sfx.heal();
  G.screen = 'map';
  render();
}

export function restUpgrade() {
  const candidates = G.run.deck.filter((c) => !c.upgraded);
  if (candidates.length) {
    const card = G.rng.pick(candidates);
    card.upgraded = true;
    say(`Tended ${cardDef(card).name} — it is stronger now (${cardDef(card).name}+).`);
    banner(`${cardDef(card).name}+`, 'tended at the hearth');
  } else say('Every card already gleams.');
  sfx.ripen();
  G.screen = 'map';
  render();
}

const EVENTS = [
  {
    icon: '🐝', title: 'The Bee Parliament',
    text: 'A thousand bees hover in a perfect ring, debating. Their queen offers a treaty: honey for safe passage, or a sting for the bold.',
    choices: [
      { icon: '🍯', label: 'Accept the honey', detail: 'Heal 12 HP.', apply: () => `The honey is warm. +${healPlayer(12)} HP.` },
      { icon: '🌸', label: 'Offer a blossom', detail: 'Lose 6 HP, gain a rare card.', apply: () => { G.run.hp -= 6; const rare = G.rng.pick(REWARD_POOL.filter((c) => c.rarity === 'rare')); G.run.deck.push(makeCardInstance(rare.id)); return `The parliament approves. Gained ${rare.name}.`; } },
    ],
  },
  {
    icon: '🪨', title: 'The Standing Stone',
    text: 'An old stone with a hollow shaped exactly like a fruit. Something glints inside; something else breathes.',
    choices: [
      { icon: '✋', label: 'Reach in', detail: 'Gain 60 Pips, take 5 damage.', apply: () => { G.run.pips += 60; G.run.hp -= 5; return 'Coins and teeth. +60 Pips, −5 HP.'; } },
      { icon: '🌱', label: 'Plant a seed', detail: 'Gain a random tool.', apply: () => { const r = unownedRelic(); grantRelic(r); return r ? 'The stone approves of gardeners.' : 'Nothing happens, kindly.'; } },
    ],
  },
  {
    icon: '🍄', title: 'The Mushroom Ring',
    text: 'A perfect circle of pale mushrooms. Inside it, the air smells of rain and next spring. Your deck hums.',
    choices: [
      { icon: '💃', label: 'Dance the ring', detail: 'Upgrade 2 random cards.', apply: () => { const cs = G.rng.sample(G.run.deck.filter((c) => !c.upgraded), 2); cs.forEach((c) => { c.upgraded = true; }); return cs.length ? `The ring tends: ${cs.map((c) => cardDef(c).name + '+').join(', ')}.` : 'Your deck already gleams.'; } },
      { icon: '🧺', label: 'Gather mushrooms', detail: 'Heal 8 HP and gain 30 Pips.', apply: () => { healPlayer(8); G.run.pips += 30; return 'A fine supper, and leftovers to sell.'; } },
    ],
  },
  {
    icon: '🦉', title: 'The Night Gardener',
    text: 'An owl in a waistcoat is pruning by moonlight. “Trade you,” it says. “A memory for a method.”',
    choices: [
      { icon: '✂', label: 'Learn the method', detail: 'Add a Graft card to your deck.', apply: () => { G.run.deck.push(makeCardInstance('master-graft')); return 'You learned Master Graft.'; } },
      { icon: '🌙', label: 'Keep your memories', detail: 'Heal 10 HP.', apply: () => `You sleep under the owl\u2019s eye. +${healPlayer(10)} HP.` },
    ],
  },
];

function openEvent() {
  G.event = G.rng.pick(EVENTS);
  G.screen = 'event';
  say('Something strange in the grove…');
  render();
}

export function chooseEvent(index) {
  const choice = G.event.choices[index];
  if (!choice) return;
  const result = choice.apply();
  say(result);
  G.event = null;
  if (G.run.hp <= 0) { G.won = false; G.screen = 'end'; } else G.screen = 'map';
  sfx.heal();
  render();
}
