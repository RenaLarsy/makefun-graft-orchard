// combat.js — the turn engine.
// Dawn: held cards RIPEN (+power, golden pips); a card that would ripen past
// 3 ROTS instead (discarded, you take 2 and gain Blight). Sunlight refills,
// Blight ticks, then you play cards — including GRAFT cards that fuse two
// hand cards into a named hybrid. End turn: pests act on their shown intent.

import { G, hooks, say } from './state.js';
import {
  cardDef, cardCost, cardDamage, cardBlock, needsTarget, fuseCards,
} from './cards.js';
import { makeEnemy, ENEMY_BY_ID, encounterForFloor } from './enemies.js';
import { hasRelic } from './relics.js';
import { sfx } from './audio.js';
import { floatNumber, shake, flashHit, banner } from './fx.js';

const render = () => hooks.render();
const el = (sel) => document.querySelector(sel);
const enemyEl = (uid) => el(`[data-enemy="${uid}"]`);
const playerEl = () => el('[data-player]');

export function startCombat(nodeType) {
  const run = G.run;
  const rng = G.rng;
  const floor = run.floor;
  let ids;
  if (nodeType === 'boss') ids = ['winterroot'];
  else if (nodeType === 'elite') ids = ['scarecrow'];
  else ids = encounterForFloor(rng, floor);
  const scale = nodeType === 'fight' ? Math.floor(floor / 3) : 0;
  const enemies = ids.map((id) => makeEnemy(id, rng, scale));
  G.combat = {
    nodeType,
    enemies,
    drawPile: rng.shuffle(run.deck.slice()),
    hand: [],
    discardPile: [],
    exhaustPile: [],
    energy: 3,
    maxEnergy: 3,
    block: hasRelic(run, 'rain-barrel') ? 6 : 0,
    rooted: 0,
    thorn: hasRelic(run, 'thorn-gloves') ? 3 : 0,
    bloom: hasRelic(run, 'bee-box') ? 1 : 0,
    blight: 0,
    frost: 0,
    energyNext: 0,
    energyPerTurn: 0,
    turn: 0,
    selectedUid: null,
    graftPick: null, // { graftUid, firstUid } while choosing fusion parents
    busy: false,
    over: false,
    firstStrikeUsed: false,
  };
  for (const c of G.combat.drawPile) c.ripe = 0;
  for (const e of enemies) rollIntent(e);
  G.screen = 'combat';
  if (nodeType === 'boss') banner('OLD MAN WINTERROOT', 'The first frost, wearing a tree');
  else if (nodeType === 'elite') banner('THE HOLLOW SCARECROW', 'You built it. It remembers.');
  dawn(true);
}

function rollIntent(enemy) {
  const def = ENEMY_BY_ID[enemy.id];
  enemy.intent = def.moves[enemy.moveIndex % def.moves.length];
  enemy.moveIndex++;
}

export function livingEnemies() {
  return G.combat.enemies.filter((e) => e.hp > 0);
}

function drawCards(n) {
  const c = G.combat;
  for (let i = 0; i < n; i++) {
    if (c.hand.length >= 10) return;
    if (c.drawPile.length === 0) {
      if (c.discardPile.length === 0) return;
      c.drawPile = G.rng.shuffle(c.discardPile);
      c.discardPile = [];
      say('Discard shuffled back into the deck.');
    }
    c.hand.push(c.drawPile.pop());
  }
}

// Start of the player's turn: ripen, rot, blight tick, sunlight, draw.
export function dawn(firstTurn = false) {
  const c = G.combat;
  const run = G.run;
  c.turn++;
  c.selectedUid = null;
  c.graftPick = null;
  // Ripen everything held overnight; overripe fruit rots in your hand.
  if (!firstTurn) {
    const ripenStep = hasRelic(run, 'ripening-cellar') ? 2 : 1;
    const rotted = [];
    for (const card of c.hand) {
      card.ripe += ripenStep;
      if (card.ripe > 3) rotted.push(card);
    }
    for (const card of rotted) {
      c.hand = c.hand.filter((x) => x !== card);
      card.ripe = 0;
      c.discardPile.push(card);
      run.hp -= 2;
      c.blight += 1;
      say(`${cardDef(card).name} rotted in your hand! −2 HP, +1 Blight.`);
      sfx.rot();
      floatNumber(playerEl(), 'ROTTED −2', 'poison');
    }
    if (c.hand.some((x) => x.ripe > 0)) sfx.ripen();
  }
  // Blight on the keeper ticks at dawn.
  if (c.blight > 0) {
    run.hp -= c.blight;
    say(`Blight bites for ${c.blight}.`);
    floatNumber(playerEl(), `☠ ${c.blight}`, 'poison');
    c.blight = Math.max(0, c.blight - 1);
  }
  // Rooted block persists; ordinary block falls away.
  c.block = c.rooted;
  const frostSteal = Math.max(0, c.frost - (hasRelic(run, 'frost-blanket') ? 1 : 0));
  c.energy = Math.max(0, c.maxEnergy + c.energyNext + c.energyPerTurn - frostSteal
    + (firstTurn && hasRelic(run, 'sun-dial') ? 1 : 0));
  if (c.frost > 0) say(`Frost steals ${frostSteal} Sunlight.`);
  c.frost = 0;
  c.energyNext = 0;
  if (c.weakTurns > 0) c.weakTurns--;
  drawCards(5 + (firstTurn && hasRelic(run, 'seed-pouch') ? 1 : 0));
  if (run.hp <= 0) return loseRun();
  say(firstTurn ? 'The pests are coming. Play cards, then End Turn (E).'
    : `Dawn ${c.turn}. Held cards ripened — play them before they rot.`);
  render();
}

function damageEnemy(enemy, amount, source = 'card') {
  if (enemy.hp <= 0) return;
  let dmg = amount;
  if (enemy.vuln > 0) dmg = Math.floor(dmg * 1.5);
  const blocked = Math.min(enemy.block, dmg);
  enemy.block -= blocked;
  dmg -= blocked;
  enemy.hp -= dmg;
  const node = enemyEl(enemy.uid);
  floatNumber(node, blocked && !dmg ? `🛡 ${blocked}` : `−${dmg + blocked}`, 'dmg');
  shake(node);
  flashHit(node);
  if (enemy.hp <= 0) {
    enemy.hp = 0;
    say(`${enemy.name} is compost.`);
    sfx.coin();
  }
  void source;
}

function damagePlayer(amount, attacker = null) {
  const c = G.combat;
  const run = G.run;
  const blocked = Math.min(c.block, amount);
  c.block -= blocked;
  const through = amount - blocked;
  run.hp -= through;
  const node = playerEl();
  floatNumber(node, through > 0 ? `−${through}` : `🛡 ${blocked}`, through > 0 ? 'hurt' : 'block');
  if (through > 0) { shake(node); flashHit(node); sfx.hurt(); } else sfx.block();
  if (attacker && c.thorn > 0 && attacker.hp > 0) {
    say(`Thorn pricks ${attacker.name} for ${c.thorn}.`);
    damageEnemy(attacker, c.thorn, 'thorn');
  }
  if (run.hp <= 0) loseRun();
}

// Clicking a card: select it (then click a pest), play it at once if it needs
// no target, or start/continue a graft fusion.
export function clickCard(uid) {
  const c = G.combat;
  if (!c || c.busy || c.over) return;
  const card = c.hand.find((x) => x.uid === uid);
  if (!card) return;
  if (c.graftPick) return pickGraftParent(uid);
  if (cardCost(card) > c.energy) {
    say(`Not enough Sunlight for ${cardDef(card).name}.`);
    floatNumber(el(`[data-card="${uid}"]`), '☀?', 'energy');
    return;
  }
  if (cardDef(card).fx.graft) {
    if (c.hand.length < 3) { say('Grafting needs 2 other cards in hand.'); return; }
    c.graftPick = { graftUid: uid, firstUid: null, fx: cardDef(card).fx };
    c.selectedUid = uid;
    say('GRAFT: pick two cards to fuse into a hybrid.');
    sfx.click();
    render();
    return;
  }
  if (needsTarget(card) && livingEnemies().length > 1) {
    c.selectedUid = c.selectedUid === uid ? null : uid;
    sfx.click();
    render();
    return;
  }
  const target = needsTarget(card) ? livingEnemies()[0] : null;
  playCard(card, target);
}

function pickGraftParent(uid) {
  const c = G.combat;
  const pick = c.graftPick;
  if (uid === pick.graftUid) { // cancel
    c.graftPick = null;
    c.selectedUid = null;
    say('Graft cancelled.');
    render();
    return;
  }
  if (pick.firstUid == null) {
    pick.firstUid = uid;
    sfx.click();
    say('One parent chosen — pick the second card to fuse.');
    render();
    return;
  }
  if (uid === pick.firstUid) return;
  const graftCard = c.hand.find((x) => x.uid === pick.graftUid);
  const a = c.hand.find((x) => x.uid === pick.firstUid);
  const b = c.hand.find((x) => x.uid === uid);
  const discount = (pick.fx.graftDiscount || 0) + (hasRelic(G.run, 'grafting-wax') ? 1 : 0);
  const hybrid = fuseCards(a, b, { bonus: pick.fx.graftBonus || 0, discount });
  c.hand = c.hand.filter((x) => x !== a && x !== b && x !== graftCard);
  c.hand.push(hybrid);
  if (pick.fx.exhaust) c.exhaustPile.push(graftCard); else c.discardPile.push(graftCard);
  if (pick.fx.draw) drawCards(pick.fx.draw);
  G.run.graftsMade++;
  c.graftPick = null;
  c.selectedUid = null;
  say(`Grafted ${cardDef(a).name} + ${cardDef(b).name} → ${cardDef(hybrid).name}!`);
  banner(cardDef(hybrid).name.toUpperCase(), 'a brand-new fruit');
  sfx.graft();
  render();
}

export function clickEnemy(uid) {
  const c = G.combat;
  if (!c || c.busy || c.over || c.selectedUid == null) return;
  const card = c.hand.find((x) => x.uid === c.selectedUid);
  const enemy = c.enemies.find((e) => e.uid === uid && e.hp > 0);
  if (card && enemy) playCard(card, enemy);
}

export function playCard(card, target) {
  const c = G.combat;
  const run = G.run;
  const def = cardDef(card);
  const fx = def.fx;
  c.energy -= cardCost(card);
  c.hand = c.hand.filter((x) => x !== card);
  c.selectedUid = null;
  run.cardsPlayed++;
  sfx.playCard();
  const targets = fx.aoe ? livingEnemies() : target ? [target] : [];
  if (fx.dmg) {
    let perHit = cardDamage(card) + c.bloom;
    if (c.weakTurns > 0) perHit = Math.floor(perHit * 0.75);
    if (def.type === 'Strike' && !c.firstStrikeUsed && hasRelic(run, 'brass-secateurs')) {
      perHit += 4;
      c.firstStrikeUsed = true;
      say('Brass Secateurs snip for +4.');
    }
    for (const t of targets) {
      for (let h = 0; h < (fx.hits || 1); h++) damageEnemy(t, perHit);
    }
    sfx.strike();
  }
  for (const t of targets) {
    if (fx.blight) { t.blight += fx.blight; floatNumber(enemyEl(t.uid), `☠ ${fx.blight}`, 'poison'); }
    if (fx.weak) { t.weak += fx.weak; floatNumber(enemyEl(t.uid), '▼ Weak', 'info'); }
    if (fx.vuln) { t.vuln += fx.vuln; floatNumber(enemyEl(t.uid), '✂ Pruned', 'info'); }
  }
  if (fx.block) {
    c.block += cardBlock(card);
    floatNumber(playerEl(), `🛡 +${cardBlock(card)}`, 'block');
    sfx.block();
  }
  if (fx.rooted) { c.rooted += fx.rooted; c.block += fx.rooted; floatNumber(playerEl(), `🌳 Rooted ${c.rooted}`, 'block'); }
  if (fx.thorn) { c.thorn += fx.thorn; floatNumber(playerEl(), `🌵 Thorn ${c.thorn}`, 'info'); }
  if (fx.bloom) { c.bloom += fx.bloom; floatNumber(playerEl(), `🌸 Bloom ${c.bloom}`, 'info'); }
  if (fx.energy) { c.energy += fx.energy; floatNumber(playerEl(), `☀ +${fx.energy}`, 'energy'); }
  if (fx.energyNext) c.energyNext += fx.energyNext;
  if (fx.energyPerTurn) { c.energyPerTurn += fx.energyPerTurn; say('Photosynthesis: +1 Sunlight every dawn.'); }
  if (fx.heal) {
    const healed = Math.min(run.maxHp - run.hp, fx.heal);
    run.hp += healed;
    floatNumber(playerEl(), `✚ ${healed}`, 'heal');
    sfx.heal();
  }
  if (fx.ripenHand) {
    for (const held of c.hand) held.ripe = Math.min(3, held.ripe + fx.ripenHand);
    say('The rack warms: every held card ripens +1.');
    sfx.ripen();
  }
  if (fx.draw) drawCards(fx.draw);
  if (fx.discardRandom && c.hand.length) {
    const idx = G.rng.int(0, c.hand.length - 1);
    const [gone] = c.hand.splice(idx, 1);
    gone.ripe = 0;
    c.discardPile.push(gone);
    say(`Discarded ${cardDef(gone).name}.`);
  }
  card.ripe = 0;
  if (fx.exhaust) c.exhaustPile.push(card); else c.discardPile.push(card);
  say(`Played ${def.name}.`);
  render();
  checkCombatEnd();
}

export function endTurn() {
  const c = G.combat;
  if (!c || c.busy || c.over) return;
  c.busy = true;
  c.selectedUid = null;
  c.graftPick = null;
  sfx.endTurn();
  render();
  const foes = livingEnemies();
  let delay = 350;
  for (const enemy of foes) {
    setTimeout(() => { if (!c.over) enemyActs(enemy); }, delay);
    delay += 620;
  }
  setTimeout(() => {
    c.busy = false;
    if (c.over || G.screen !== 'combat') return;
    for (const e of livingEnemies()) {
      if (e.weak > 0) e.weak--;
      if (e.vuln > 0) e.vuln--;
      rollIntent(e);
    }
    dawn(false);
  }, delay + 250);
}

function enemyActs(enemy) {
  const c = G.combat;
  if (enemy.hp <= 0) return;
  // Blight ticks on the pest before it acts.
  if (enemy.blight > 0) {
    say(`Blight rots ${enemy.name} for ${enemy.blight}.`);
    damageEnemy(enemy, enemy.blight, 'blight');
    enemy.blight = Math.max(0, enemy.blight - 1);
    render();
    if (enemy.hp <= 0) { checkCombatEnd(); return; }
  }
  const m = enemy.intent;
  const node = enemyEl(enemy.uid);
  shake(node);
  switch (m.kind) {
    case 'attack': {
      let dmg = m.dmg + enemy.strength;
      if (enemy.weak > 0) dmg = Math.floor(dmg * 0.75);
      say(`${enemy.name}: ${m.label} for ${dmg}${m.hits > 1 ? `×${m.hits}` : ''}.`);
      for (let h = 0; h < (m.hits || 1); h++) damagePlayer(dmg, enemy);
      if (m.blight) { c.blight += m.blight; floatNumber(playerEl(), `☠ +${m.blight}`, 'poison'); }
      if (m.frost) { c.frost += m.frost; floatNumber(playerEl(), `❄ −${m.frost} Sun`, 'info'); }
      break;
    }
    case 'block':
      enemy.block += m.amt;
      floatNumber(node, `🛡 +${m.amt}`, 'block');
      say(`${enemy.name} hardens (+${m.amt} Block).`);
      break;
    case 'blight':
      c.blight += m.amt;
      floatNumber(playerEl(), `☠ +${m.amt}`, 'poison');
      say(`${enemy.name} spreads Blight ${m.amt}.`);
      break;
    case 'frost':
      c.frost += m.amt;
      floatNumber(playerEl(), `❄ −${m.amt} Sun`, 'info');
      say(`${enemy.name} chills the dawn (−${m.amt} Sunlight).`);
      break;
    case 'buff':
      enemy.strength += m.amt;
      floatNumber(node, `⬆ +${m.amt}`, 'info');
      say(`${enemy.name} grows stronger (+${m.amt}).`);
      break;
    case 'weak':
      c.weakTurns = (c.weakTurns || 0) + m.amt;
      floatNumber(playerEl(), '▼ Weakened', 'info');
      say(`${enemy.name} mocks you — your next attacks wilt.`);
      break;
    case 'summon': {
      if (livingEnemies().length < 4) {
        const baby = makeEnemy(m.who, G.rng, 0);
        rollIntent(baby);
        c.enemies.push(baby);
        say(`${enemy.name} calls a ${baby.name}!`);
      } else say(`${enemy.name} calls, but the row is full.`);
      break;
    }
    case 'heal':
      enemy.hp = Math.min(enemy.maxHp, enemy.hp + m.amt);
      floatNumber(node, `✚ ${m.amt}`, 'heal');
      break;
    default:
      break;
  }
  render();
  checkCombatEnd();
}

export function checkCombatEnd() {
  const c = G.combat;
  if (!c || c.over) return;
  if (G.run.hp <= 0) return loseRun();
  if (livingEnemies().length === 0) {
    c.over = true;
    winCombat();
  }
}

function winCombat() {
  const run = G.run;
  const c = G.combat;
  run.fightsWon++;
  // Cards left in piles return to the deck; hybrids grafted mid-fight stay!
  const survivors = [...c.drawPile, ...c.hand, ...c.discardPile, ...c.exhaustPile];
  for (const card of survivors) card.ripe = 0;
  run.deck = survivors;
  if (hasRelic(run, 'copper-kettle')) {
    run.hp = Math.min(run.maxHp, run.hp + 3);
    say('Copper Kettle: +3 HP.');
  }
  sfx.victory();
  if (c.nodeType === 'boss') {
    G.won = true;
    G.screen = 'end';
    render();
    return;
  }
  const basePips = c.nodeType === 'elite' ? 55 : G.rng.int(16, 28);
  const pips = Math.round(basePips * (hasRelic(run, 'lucky-pip') ? 1.25 : 1));
  run.pips += pips;
  hooks.onVictory?.(c.nodeType, pips);
  render();
}

export function loseRun() {
  if (G.combat) G.combat.over = true;
  G.won = false;
  G.screen = 'end';
  sfx.defeat();
  render();
}
