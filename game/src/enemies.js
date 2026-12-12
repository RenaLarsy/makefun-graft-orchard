// enemies.js — the pests, blights and frosts that want your orchard.
// Each enemy has a move pattern; the combat engine shows the NEXT move as an
// intent badge (⚔ Bite 7, 🛡 Harden, ☠ Blight 2…) so the player can plan.
// Move kinds: attack {dmg,hits}, block {amt}, blight {amt}, frost {amt},
// buff {amt} (gains strength), summon {who}, heal {amt}, weak {amt}.

const E = (id, name, hp, art, moves, blurb) => ({ id, name, hp, art, moves, blurb });

export const ENEMIES = [
  E('aphid', 'Aphid Raider', 14, 'aphid', [
    { kind: 'attack', label: 'Nibble', dmg: 5 },
    { kind: 'attack', label: 'Sap Drain', dmg: 4, blight: 1 },
    { kind: 'buff', label: 'Swell', amt: 2 },
  ], 'Drinks sap, grows bold.'),
  E('caterpillar', 'Caterpillar Brute', 26, 'caterpillar', [
    { kind: 'attack', label: 'Chomp', dmg: 8 },
    { kind: 'block', label: 'Cocoon Up', amt: 9 },
    { kind: 'attack', label: 'Chomp', dmg: 8 },
    { kind: 'attack', label: 'Leaf Storm', dmg: 3, hits: 3 },
  ], 'Eats a leaf a minute.'),
  E('crow', 'Thieving Crow', 18, 'crow', [
    { kind: 'attack', label: 'Peck', dmg: 6 },
    { kind: 'attack', label: 'Divebomb', dmg: 11 },
    { kind: 'weak', label: 'Mocking Caw', amt: 1 },
  ], 'It knows where the ripe ones are.'),
  E('slug', 'Blight Slug', 22, 'slug', [
    { kind: 'blight', label: 'Spore Trail', amt: 2 },
    { kind: 'attack', label: 'Slime Slap', dmg: 6 },
    { kind: 'block', label: 'Harden', amt: 8 },
  ], 'Leaves rot where it slides.'),
  E('beetle', 'Bark Beetle', 30, 'beetle', [
    { kind: 'block', label: 'Shell Up', amt: 10 },
    { kind: 'attack', label: 'Ram', dmg: 10 },
    { kind: 'attack', label: 'Ram', dmg: 10 },
  ], 'A walking battering ram.'),
  E('wasp', 'Hornet Duchess', 20, 'wasp', [
    { kind: 'attack', label: 'Sting', dmg: 4, hits: 2 },
    { kind: 'buff', label: 'Royal Fury', amt: 2 },
    { kind: 'attack', label: 'Sting', dmg: 4, hits: 2 },
  ], 'Her court is all stingers.'),
  E('mole', 'Tunnel Mole', 24, 'mole', [
    { kind: 'attack', label: 'Root Gnaw', dmg: 7, frost: 1 },
    { kind: 'block', label: 'Burrow', amt: 7 },
    { kind: 'attack', label: 'Undermine', dmg: 9 },
  ], 'Chews the roots you stand on.'),
  E('frost-sprite', 'Frost Sprite', 16, 'sprite', [
    { kind: 'frost', label: 'Chill', amt: 1 },
    { kind: 'attack', label: 'Icicle', dmg: 7 },
    { kind: 'attack', label: 'Icicle', dmg: 7 },
  ], 'Steals tomorrow\u2019s sunlight.'),
  E('mildew', 'Mildew Mother', 34, 'mildew', [
    { kind: 'summon', label: 'Sporulate', who: 'aphid' },
    { kind: 'blight', label: 'Grey Bloom', amt: 2 },
    { kind: 'attack', label: 'Smother', dmg: 8 },
  ], 'Every spore is a daughter.'),
];

export const ELITE = E('scarecrow', 'The Hollow Scarecrow', 68, 'scarecrow', [
  { kind: 'attack', label: 'Scythe Arm', dmg: 12 },
  { kind: 'weak', label: 'Straw Stare', amt: 2 },
  { kind: 'attack', label: 'Crow Call', dmg: 5, hits: 3 },
  { kind: 'buff', label: 'Stuff Itself', amt: 3 },
], 'You built it. It remembers.');

export const BOSS = E('winterroot', 'Old Man Winterroot', 118, 'winterroot', [
  { kind: 'attack', label: 'Root Lash', dmg: 13 },
  { kind: 'frost', label: 'First Frost', amt: 2 },
  { kind: 'summon', label: 'Wake the Sprites', who: 'frost-sprite' },
  { kind: 'attack', label: 'Deep Freeze', dmg: 9, hits: 2 },
  { kind: 'block', label: 'Bark of Ages', amt: 16 },
], 'The first frost, wearing a tree.');

export const ENEMY_BY_ID = Object.fromEntries(
  [...ENEMIES, ELITE, BOSS].map((e) => [e.id, e]),
);

// Which pests show up together, by how deep into the orchard you are (floor 1..12).
export function encounterForFloor(rng, floor) {
  const early = [['aphid'], ['aphid', 'aphid'], ['caterpillar'], ['crow'], ['slug']];
  const mid = [['crow', 'aphid'], ['beetle'], ['wasp', 'aphid'], ['mole'], ['slug', 'aphid'], ['caterpillar', 'crow']];
  const late = [['mildew'], ['beetle', 'frost-sprite'], ['wasp', 'wasp'], ['mole', 'slug'], ['frost-sprite', 'frost-sprite', 'aphid'], ['beetle', 'crow']];
  const table = floor <= 3 ? early : floor <= 7 ? mid : late;
  return rng.pick(table);
}

let enemyUid = 1;
export function makeEnemy(id, rng, floorScale = 0) {
  const def = ENEMY_BY_ID[id];
  const hp = def.hp + rng.int(0, 4) + floorScale;
  return {
    uid: enemyUid++,
    id,
    name: def.name,
    art: def.art,
    hp,
    maxHp: hp,
    block: 0,
    blight: 0,
    weak: 0,
    vuln: 0,
    strength: 0,
    moveIndex: rng.int(0, def.moves.length - 1),
    intent: null,
  };
}

// Human-readable intent badge text, e.g. "⚔ Bite 7×2" or "☠ Blight 2".
export function intentText(enemy) {
  const m = enemy.intent;
  if (!m) return '…';
  const dmg = (m.dmg || 0) + (enemy.strength || 0);
  switch (m.kind) {
    case 'attack': return `⚔ ${m.label} ${dmg}${m.hits > 1 ? `×${m.hits}` : ''}${m.blight ? ` +☠${m.blight}` : ''}${m.frost ? ` +❄${m.frost}` : ''}`;
    case 'block': return `🛡 ${m.label} ${m.amt}`;
    case 'blight': return `☠ ${m.label} ${m.amt}`;
    case 'frost': return `❄ ${m.label} −${m.amt} Sun`;
    case 'buff': return `⬆ ${m.label} +${m.amt}`;
    case 'summon': return `➕ ${m.label}`;
    case 'heal': return `✚ ${m.label} ${m.amt}`;
    case 'weak': return `▼ ${m.label}`;
    default: return m.label;
  }
}
export function intentClass(enemy) {
  const k = enemy.intent?.kind;
  if (k === 'attack') return 'intent-attack';
  if (k === 'block' || k === 'heal') return 'intent-guard';
  if (k === 'summon' || k === 'buff') return 'intent-buff';
  return 'intent-curse';
}
