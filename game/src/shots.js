// shots.js — deterministic screenshot scenes (?shot=cover|map|reward|boss).
// Each scene builds a real run state and renders through the normal screens,
// so the screenshots show the actual game UI — just with a staged moment:
// a ripening card and a grafted hybrid on the cover, the road ahead on the
// map, a 1-of-3 reward, and the boss with damage numbers mid-flight.

import { G, newRun, say } from './state.js';
import { makeCardInstance, fuseCards } from './cards.js';
import { makeEnemy } from './enemies.js';
import { startCombat } from './combat.js';
import { frozenFloater } from './fx.js';

function inst(id, ripe = 0, upgraded = false) {
  const c = makeCardInstance(id);
  c.ripe = ripe;
  c.upgraded = upgraded;
  return c;
}

function foe(id, hp, intent, extra = {}) {
  const e = makeEnemy(id, G.rng, 0);
  e.hp = hp;
  e.intent = intent;
  Object.assign(e, extra);
  return e;
}

function coverScene() {
  newRun('cover-shot');
  const run = G.run;
  run.hp = 54; run.pips = 87; run.floor = 7;
  run.relics = ['brass-secateurs', 'bee-box', 'thorn-gloves'];
  run.deck.push(inst('bee-swarm'), inst('pollinate'), inst('cider-press'), inst('rooted-stance'));
  startCombat('fight');
  const c = G.combat;
  const hybrid = fuseCards(inst('seedling-strike'), inst('thorn-hedge'), {});
  hybrid.ripe = 1;
  c.hand = [hybrid, inst('pruning-shears', 2), inst('bark-guard'), inst('bee-swarm'), inst('grafting-knife')];
  c.enemies = [
    foe('caterpillar', 19, { kind: 'attack', label: 'Chomp', dmg: 8 }, { blight: 3, maxHp: 28 }),
    foe('crow', 18, { kind: 'attack', label: 'Divebomb', dmg: 11 }, { maxHp: 18 }),
    foe('slug', 22, { kind: 'blight', label: 'Spore Trail', amt: 2 }, { block: 8, maxHp: 24 }),
  ];
  c.energy = 3; c.maxEnergy = 3; c.block = 9; c.thorn = 3; c.bloom = 2; c.turn = 3;
  c.drawPile = run.deck.slice(0, 9);
  c.discardPile = run.deck.slice(0, 6);
  say('Dawn 3. Pruning Shears ripened twice — strike before the Crow dives!');
  G.message = 'Dawn 3 · Held cards RIPEN (+2/pip) — play them before they ROT · GRAFT fuses two cards into a hybrid';
}

function mapScene() {
  newRun('map-shot');
  const run = G.run;
  run.hp = 49; run.pips = 112;
  run.relics = ['brass-secateurs', 'rain-barrel'];
  run.deck.push(inst('bee-swarm'), inst('pollinate'), inst('hail-of-pips'), inst('rooted-stance'), inst('master-graft'));
  // Walk a plausible road up the first five rows.
  let node = run.map.floors[0][1];
  for (let f = 0; f < 5; f++) {
    node.done = true;
    run.currentNode = node.id;
    run.path.push(node.id);
    run.floor = node.floor;
    const nextId = node.next.slice().sort((a, b) =>
      Math.abs(run.map.byId[a].col - node.col) - Math.abs(run.map.byId[b].col - node.col))[0];
    node = run.map.byId[nextId];
  }
  G.screen = 'map';
  say('Row 5 cleared. The elite ☠ guards a tool — or take the Market Cart 🛒 road.');
}

function rewardScene() {
  newRun('reward-shot');
  const run = G.run;
  run.hp = 61; run.pips = 143; run.floor = 8;
  run.relics = ['brass-secateurs', 'bee-box', 'lucky-pip'];
  run.deck.push(inst('bee-swarm'), inst('pollinate'), inst('cider-press'));
  G.reward = { cards: ['bud-union', 'threshing-flail', 'first-blossom'], pips: 55, relic: 'grafting-wax' };
  G.screen = 'reward';
  say('Elite defeated! Choose 1 of 3 cards — Bud Union grafts a stronger hybrid.');
}

function bossScene() {
  newRun('boss-shot');
  const run = G.run;
  run.hp = 23; run.pips = 96; run.floor = 12;
  run.relics = ['brass-secateurs', 'bee-box', 'frost-blanket', 'copper-kettle'];
  run.deck.push(inst('harvest-scythe'), inst('pollinate'), inst('greenhouse-glass'), inst('bud-union'));
  startCombat('boss');
  const c = G.combat;
  const hybrid = fuseCards(inst('harvest-scythe'), inst('sour-plum'), { bonus: 4 });
  hybrid.ripe = 2;
  c.hand = [hybrid, inst('greenhouse-glass'), inst('bee-swarm', 3), inst('sun-tea'), inst('master-graft')];
  c.enemies = [
    foe('winterroot', 64, { kind: 'attack', label: 'Deep Freeze', dmg: 9, hits: 2 }, { maxHp: 118, blight: 4, vuln: 1, block: 0 }),
    foe('frost-sprite', 11, { kind: 'frost', label: 'Chill', amt: 1 }, { maxHp: 16 }),
  ];
  c.energy = 2; c.maxEnergy = 3; c.block = 6; c.rooted = 4; c.thorn = 5; c.bloom = 3; c.frost = 1; c.turn = 6;
  c.drawPile = run.deck.slice(0, 7);
  c.discardPile = run.deck.slice(0, 11);
  say('Deep Freeze incoming: 9×2. Your Bee Swarm is overripe — play it or it rots!');
  G.message = 'BOSS · Deep Freeze 9×2 incoming — block up, or finish him with the ripe hybrid';
}

export function setupShot(name) {
  const scenes = { cover: coverScene, map: mapScene, reward: rewardScene, boss: bossScene };
  if (!scenes[name]) return false;
  scenes[name]();
  return true;
}

// Frozen damage numbers for the boss shot, added after the render settles.
export function addShotFloaters(name) {
  if (name === 'boss') {
    frozenFloater(712, 118, '−24', 'dmg');
    frozenFloater(596, 186, '☠ 4', 'poison');
    frozenFloater(300, 210, '🛡 +11', 'block');
  }
  if (name === 'cover') {
    frozenFloater(548, 150, '−12', 'dmg');
  }
}
