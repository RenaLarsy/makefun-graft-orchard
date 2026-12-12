// map.js — the branching rows of the orchard.
// 12 floors from the gate (bottom) to Old Man Winterroot (top). Each floor has
// 3–4 plots; paths connect a plot to the nearest plots on the next floor, so
// the player always chooses a road: fight, elite, shop, rest, event — or boss.

export const NODE_META = {
  fight: { icon: '⚔', label: 'Pests', cls: 'node-fight' },
  elite: { icon: '☠', label: 'Elite', cls: 'node-elite' },
  shop: { icon: '🛒', label: 'Market Cart', cls: 'node-shop' },
  rest: { icon: '🔥', label: 'Hearth', cls: 'node-rest' },
  event: { icon: '❓', label: 'Strange Grove', cls: 'node-event' },
  boss: { icon: '❄', label: 'Old Man Winterroot', cls: 'node-boss' },
  start: { icon: '🌳', label: 'Orchard Gate', cls: 'node-start' },
};

export const FLOORS = 12;

function nodeTypeFor(rng, floor) {
  if (floor === 1) return 'fight';
  if (floor === 6) return rng.chance(0.5) ? 'rest' : 'shop';
  if (floor === 11) return 'rest';
  const roll = rng.next();
  if (floor >= 5 && roll < 0.14) return 'elite';
  if (roll < 0.24) return 'event';
  if (roll < 0.34) return 'shop';
  if (roll < 0.44) return 'rest';
  return 'fight';
}

export function generateMap(rng) {
  const floors = [];
  let id = 0;
  for (let f = 1; f <= FLOORS; f++) {
    const width = f === FLOORS ? 1 : rng.int(3, 4);
    const row = [];
    for (let i = 0; i < width; i++) {
      row.push({
        id: id++,
        floor: f,
        col: width === 1 ? 1.5 : (i * 3) / (width - 1),
        type: f === FLOORS ? 'boss' : nodeTypeFor(rng, f),
        next: [],
        done: false,
      });
    }
    floors.push(row);
  }
  // Connect each plot upward to the 1–2 nearest plots on the next floor.
  for (let f = 0; f < FLOORS - 1; f++) {
    const here = floors[f];
    const above = floors[f + 1];
    for (const node of here) {
      const sorted = above.slice().sort((a, b) => Math.abs(a.col - node.col) - Math.abs(b.col - node.col));
      node.next.push(sorted[0].id);
      if (sorted[1] && rng.chance(0.55)) node.next.push(sorted[1].id);
    }
    // Guarantee every plot above is reachable from somewhere.
    for (const up of above) {
      if (!here.some((n) => n.next.includes(up.id))) {
        const nearest = here.slice().sort((a, b) => Math.abs(a.col - up.col) - Math.abs(b.col - up.col))[0];
        nearest.next.push(up.id);
      }
    }
  }
  const byId = {};
  for (const row of floors) for (const n of row) byId[n.id] = n;
  return { floors, byId };
}

// Plots the player may walk to next: floor 1 at the start, else the current
// plot's outgoing paths.
export function reachableNodes(run) {
  if (run.currentNode == null) return run.map.floors[0].map((n) => n.id);
  return run.map.byId[run.currentNode].next;
}
