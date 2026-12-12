// cards.js — every card in the orchard, as data.
// A card definition: cost in Sunlight, a type (Strike / Guard / Bloom / Graft),
// a rarity, a fruit motif for its art, and an effects bag the combat engine reads.
// Numbers in effects are the base values; RIPEN adds +2 per ripeness to damage
// and block, and an upgraded card adds its `up` bonus on top.

export const CARD_TYPES = ['Strike', 'Guard', 'Bloom', 'Graft'];
export const RARITIES = ['common', 'uncommon', 'rare'];

const C = (id, name, cost, type, rarity, fruit, fx, text) =>
  ({ id, name, cost, type, rarity, fruit, fx, text });

export const CARDS = [
  // ---- starter deck ----
  C('seedling-strike', 'Seedling Strike', 1, 'Strike', 'common', 'apple', { dmg: 6 }, 'Deal {dmg} damage.'),
  C('bark-guard', 'Bark Guard', 1, 'Guard', 'common', 'pear', { block: 7 }, 'Gain {block} Block.'),
  C('grafting-knife', 'Grafting Knife', 0, 'Graft', 'common', 'knife', { graft: 1 }, 'GRAFT: fuse 2 cards in hand into one hybrid.'),
  C('sun-tea', 'Sun Tea', 0, 'Bloom', 'common', 'sun', { energy: 1, draw: 1, exhaust: 1 }, 'Gain 1 Sunlight. Draw 1. Exhaust.'),
  C('thorn-hedge', 'Thorn Hedge', 1, 'Guard', 'common', 'thorn', { block: 4, thorn: 3 }, 'Gain {block} Block and 3 Thorn.'),

  // ---- strikes ----
  C('pruning-shears', 'Pruning Shears', 1, 'Strike', 'common', 'shears', { dmg: 8 }, 'Deal {dmg} damage.'),
  C('windfall', 'Windfall', 0, 'Strike', 'common', 'apple', { dmg: 4 }, 'Deal {dmg} damage. A free apple to the head.'),
  C('bee-swarm', 'Bee Swarm', 1, 'Strike', 'uncommon', 'bee', { dmg: 3, hits: 3 }, 'Deal {dmg} damage 3 times.'),
  C('cider-press', 'Cider Press', 2, 'Strike', 'uncommon', 'barrel', { dmg: 14, vuln: 1 }, 'Deal {dmg} damage. Apply 1 Pruned.'),
  C('hail-of-pips', 'Hail of Pips', 1, 'Strike', 'uncommon', 'pip', { dmg: 5, aoe: 1 }, 'Deal {dmg} damage to ALL enemies.'),
  C('threshing-flail', 'Threshing Flail', 2, 'Strike', 'rare', 'flail', { dmg: 7, hits: 2, aoe: 1 }, 'Deal {dmg} damage twice to ALL enemies.'),
  C('harvest-scythe', 'Harvest Scythe', 2, 'Strike', 'rare', 'scythe', { dmg: 16, draw: 1 }, 'Deal {dmg} damage. Draw 1.'),
  C('sour-plum', 'Sour Plum', 1, 'Strike', 'common', 'plum', { dmg: 5, blight: 2 }, 'Deal {dmg} damage. Apply 2 Blight.'),
  C('rot-and-ruin', 'Rot and Ruin', 1, 'Strike', 'uncommon', 'rot', { blight: 4 }, 'Apply 4 Blight. It spreads at dawn.'),
  C('wasp-nest', 'Wasp Nest', 2, 'Strike', 'uncommon', 'wasp', { dmg: 4, hits: 2, weak: 1 }, 'Deal {dmg} damage twice. Apply 1 Weak.'),
  C('falling-branch', 'Falling Branch', 1, 'Strike', 'common', 'branch', { dmg: 9, selfBlockLoss: 0, ripeBonus: 4 }, 'Deal {dmg} damage. Ripens twice as fast.'),

  // ---- guards ----
  C('stone-wall', 'Orchard Wall', 2, 'Guard', 'common', 'wall', { block: 13 }, 'Gain {block} Block.'),
  C('rooted-stance', 'Rooted Stance', 1, 'Guard', 'uncommon', 'root', { rooted: 4 }, 'Gain 4 Rooted: Block that never falls off.'),
  C('canopy-shade', 'Canopy Shade', 1, 'Guard', 'common', 'leaf', { block: 6, draw: 1 }, 'Gain {block} Block. Draw 1.'),
  C('bramble-coat', 'Bramble Coat', 1, 'Guard', 'uncommon', 'thorn', { thorn: 5 }, 'Gain 5 Thorn. Attackers bleed.'),
  C('rain-barrel-guard', 'Rain Barrel', 1, 'Guard', 'uncommon', 'barrel', { block: 8, energyNext: 1 }, 'Gain {block} Block. +1 Sunlight next turn.'),
  C('greenhouse-glass', 'Greenhouse Glass', 2, 'Guard', 'rare', 'glass', { block: 11, rooted: 3, draw: 1 }, 'Gain {block} Block, 3 Rooted. Draw 1.'),
  C('mulch-blanket', 'Mulch Blanket', 0, 'Guard', 'common', 'leaf', { block: 4 }, 'Gain {block} Block. Smells of earth.'),

  // ---- blooms (skills / powers) ----
  C('pollinate', 'Pollinate', 1, 'Bloom', 'uncommon', 'bee', { bloom: 2 }, 'Gain 2 Bloom: your attacks hit harder.'),
  C('first-blossom', 'First Blossom', 1, 'Bloom', 'rare', 'blossom', { bloom: 3, draw: 1 }, 'Gain 3 Bloom. Draw 1.'),
  C('compost-tea', 'Compost Tea', 1, 'Bloom', 'common', 'cup', { draw: 2 }, 'Draw 2 cards.'),
  C('morning-dew', 'Morning Dew', 1, 'Bloom', 'common', 'dew', { heal: 5, exhaust: 1 }, 'Heal 5 HP. Exhaust.'),
  C('sap-surge', 'Sap Surge', 0, 'Bloom', 'uncommon', 'sap', { energy: 2, exhaust: 1 }, 'Gain 2 Sunlight. Exhaust.'),
  C('photosynthesis', 'Photosynthesis', 2, 'Bloom', 'rare', 'sun', { energyPerTurn: 1 }, 'Every dawn: +1 Sunlight. (This fight)'),
  C('seed-bank', 'Seed Bank', 1, 'Bloom', 'uncommon', 'pip', { draw: 3, discardRandom: 1 }, 'Draw 3, then discard 1 at random.'),
  C('old-almonds-advice', "Old Almond's Advice", 0, 'Bloom', 'rare', 'nut', { draw: 2, energy: 1, exhaust: 1 }, 'Draw 2. Gain 1 Sunlight. Exhaust.'),
  C('ripening-rack', 'Ripening Rack', 1, 'Bloom', 'uncommon', 'rack', { ripenHand: 1 }, 'Every card in hand Ripens +1 now.'),

  // ---- grafts ----
  C('master-graft', 'Master Graft', 0, 'Graft', 'uncommon', 'knife', { graft: 1, draw: 1 }, 'GRAFT two cards. Draw 1.'),
  C('bud-union', 'Bud Union', 1, 'Graft', 'rare', 'blossom', { graft: 1, graftBonus: 4 }, 'GRAFT two cards; the hybrid gains +4 damage and Block.'),
  C('wild-splice', 'Wild Splice', 0, 'Graft', 'rare', 'splice', { graft: 1, graftDiscount: 1, exhaust: 1 }, 'GRAFT two cards; hybrid costs 1 less. Exhaust.'),
];

export const CARD_BY_ID = Object.fromEntries(CARDS.map((c) => [c.id, c]));
export const STARTER_DECK = [
  'seedling-strike', 'seedling-strike', 'seedling-strike', 'seedling-strike',
  'bark-guard', 'bark-guard', 'bark-guard',
  'grafting-knife', 'sun-tea', 'thorn-hedge',
];
// Cards that can be offered as rewards / sold in the shop (not starter-only dupes of graft knife).
export const REWARD_POOL = CARDS.filter((c) => c.id !== 'seedling-strike' && c.id !== 'bark-guard');

let uidCounter = 1;
export function makeCardInstance(id) {
  return { uid: uidCounter++, id, ripe: 0, upgraded: false, hybrid: null };
}

// The effective definition of a card instance (hybrid cards carry their own).
export function cardDef(inst) {
  return inst.hybrid || CARD_BY_ID[inst.id];
}

// Damage/block a card will actually do right now, ripeness and upgrade included.
export function ripeBonus(inst) {
  const def = cardDef(inst);
  const per = def.fx.ripeBonus || 2;
  return inst.ripe * per + (inst.upgraded ? 3 : 0);
}
export function cardDamage(inst) {
  const def = cardDef(inst);
  return def.fx.dmg ? def.fx.dmg + ripeBonus(inst) : 0;
}
export function cardBlock(inst) {
  const def = cardDef(inst);
  return def.fx.block ? def.fx.block + ripeBonus(inst) : 0;
}
export function cardText(inst) {
  const def = cardDef(inst);
  return def.text
    .replace('{dmg}', String(cardDamage(inst)))
    .replace('{block}', String(cardBlock(inst)));
}
export function cardCost(inst) {
  return cardDef(inst).cost;
}
export function needsTarget(inst) {
  const fx = cardDef(inst).fx;
  return Boolean((fx.dmg || fx.blight || fx.weak || fx.vuln) && !fx.aoe);
}

// Fruit names used to christen hybrids: apple + plum = "Thornapple" style blends.
const HYBRID_HEADS = {
  apple: 'Apple', pear: 'Pear', plum: 'Plum', thorn: 'Thorn', bee: 'Bee',
  sun: 'Sun', leaf: 'Leaf', root: 'Root', blossom: 'Blossom', sap: 'Sap',
  pip: 'Pip', wasp: 'Wasp', rot: 'Rot', nut: 'Almond', dew: 'Dew',
};
const HYBRID_TAILS = {
  apple: 'apple', pear: 'pear', plum: 'plum', thorn: 'thorn', bee: 'sting',
  sun: 'sun', leaf: 'leaf', root: 'root', blossom: 'bloom', sap: 'sap',
  pip: 'pip', wasp: 'wasp', rot: 'rot', nut: 'nut', dew: 'dew',
};
export function hybridName(a, b) {
  const head = HYBRID_HEADS[a.fruit] || a.name.split(' ')[0];
  const tail = HYBRID_TAILS[b.fruit] || b.name.split(' ').pop().toLowerCase();
  if (head.toLowerCase() === tail) return `${head}heart`;
  return head + tail;
}

// Fuse two card instances into one hybrid instance: effects merge, costs add
// (minus the graft discount), ripeness keeps the riper parent.
export function fuseCards(a, b, opts = {}) {
  const da = cardDef(a);
  const db = cardDef(b);
  const fx = {};
  for (const src of [da.fx, db.fx]) {
    for (const [k, v] of Object.entries(src)) {
      if (k === 'graft') continue;
      if (k === 'hits') fx.hits = Math.max(fx.hits || 1, v);
      else if (typeof v === 'number') fx[k] = (fx[k] || 0) + v;
      else fx[k] = v;
    }
  }
  if (opts.bonus) {
    if (fx.dmg) fx.dmg += opts.bonus;
    if (fx.block) fx.block += opts.bonus;
  }
  const type = fx.dmg ? 'Strike' : fx.block ? 'Guard' : 'Bloom';
  const name = hybridName(da, db);
  const bits = [];
  if (fx.dmg) bits.push(`Deal {dmg} damage${fx.hits > 1 ? ` ${fx.hits} times` : ''}${fx.aoe ? ' to ALL' : ''}.`);
  if (fx.block) bits.push('Gain {block} Block.');
  if (fx.blight) bits.push(`Apply ${fx.blight} Blight.`);
  if (fx.thorn) bits.push(`Gain ${fx.thorn} Thorn.`);
  if (fx.bloom) bits.push(`Gain ${fx.bloom} Bloom.`);
  if (fx.rooted) bits.push(`Gain ${fx.rooted} Rooted.`);
  if (fx.draw) bits.push(`Draw ${fx.draw}.`);
  if (fx.energy) bits.push(`Gain ${fx.energy} Sunlight.`);
  if (fx.heal) bits.push(`Heal ${fx.heal} HP.`);
  if (fx.weak) bits.push(`Apply ${fx.weak} Weak.`);
  if (fx.vuln) bits.push(`Apply ${fx.vuln} Pruned.`);
  if (fx.exhaust) bits.push('Exhaust.');
  const def = {
    id: `hybrid-${name.toLowerCase()}`,
    name,
    cost: Math.max(0, da.cost + db.cost - 1 - (opts.discount || 0)),
    type,
    rarity: 'rare',
    fruit: da.fruit,
    fx,
    text: bits.join(' ') || 'A strange, wonderful fruit.',
    parents: [da.name, db.name],
  };
  return { uid: uidCounter++, id: def.id, ripe: Math.max(a.ripe, b.ripe), upgraded: a.upgraded || b.upgraded, hybrid: def };
}
