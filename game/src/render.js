// render.js — draws every screen from state. One render() entry point;
// each screen is a function returning HTML, then bindScreen() wires clicks.
// Cards, intent badges and the Sunlight orb are deliberately BIG: the game
// must read at a glance, even shrunk into a thumbnail.

import { G } from './state.js';
import { cardDef, cardCost, cardText, makeCardInstance } from './cards.js';
import { intentText, intentClass } from './enemies.js';
import { RELIC_BY_ID } from './relics.js';
import { NODE_META, reachableNodes } from './map.js';
import { keeperArt, enemyArt, fruitMotif } from './art.js';
import { clickCard, clickEnemy, endTurn } from './combat.js';

const esc = (s) => String(s).replace(/[&<>"]/g, (ch) => (
  { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));

export function render() {
  const stage = document.getElementById('stage');
  const screens = {
    title: titleScreen, map: mapScreen, combat: combatScreen,
    reward: rewardScreen, shop: shopScreen, rest: restScreen,
    event: eventScreen, end: endScreen,
  };
  stage.innerHTML = (screens[G.screen] || titleScreen)() + overlayHtml();
  bindScreen(stage);
  const status = document.getElementById('status');
  if (status) status.textContent = G.message || '';
}

// ---------- shared pieces ----------

function topBar() {
  const run = G.run;
  if (!run) return '';
  const hpPct = Math.max(0, Math.round((run.hp / run.maxHp) * 100));
  const relics = run.relics.map((id) => {
    const r = RELIC_BY_ID[id];
    return `<span class="relic-badge" title="${esc(r.name)} — ${esc(r.text)}">${r.icon}</span>`;
  }).join('');
  return `<header class="topbar">
    <div class="brand">🌳 GRAFT <span>The Clockwork Orchard</span></div>
    <div class="top-stat hp-stat" title="Health">
      <span class="heart">♥</span> ${run.hp}/${run.maxHp}
      <span class="hp-track"><span class="hp-fill" style="width:${hpPct}%"></span></span>
    </div>
    <div class="top-stat" title="Pips, the orchard currency">🪙 ${run.pips} Pips</div>
    <div class="top-stat" title="Floor">Row ${run.floor || '—'}/12</div>
    <button class="top-btn" data-action="deck" title="View deck (D)">🂠 Deck ${run.deck.length}</button>
    <div class="relic-row">${relics || '<span class="relic-none">no tools yet</span>'}</div>
    <button class="top-btn" data-action="help" title="Help (H)">? Help</button>
    <button class="top-btn" data-action="mute" title="Mute (M)">♪</button>
  </header>`;
}

export function cardHtml(inst, opts = {}) {
  const def = cardDef(inst);
  const ripe = inst.ripe || 0;
  const pips = ripe > 0
    ? `<div class="ripe-pips" title="Ripeness ${ripe}/3 — held cards grow stronger, then rot">${'●'.repeat(ripe)}${'○'.repeat(3 - ripe)}<span>RIPENING</span></div>`
    : '';
  const hybridTag = def.parents
    ? `<div class="hybrid-tag">GRAFTED HYBRID</div>` : '';
  const classes = [
    'card', `card-${def.type.toLowerCase()}`, `rarity-${def.rarity}`,
    ripe > 0 ? 'card-ripe' : '', ripe >= 3 ? 'card-overripe' : '',
    opts.selected ? 'card-selected' : '', opts.graftPick ? 'card-graft-pick' : '',
    opts.disabled ? 'card-disabled' : '', opts.big ? 'card-big' : '',
  ].join(' ');
  return `<button class="${classes}" ${opts.attrs || ''} aria-label="${esc(def.name)}: ${esc(cardText(inst))}">
    <span class="card-cost" title="Sunlight cost">${cardCost(inst)}</span>
    <span class="card-name">${esc(def.name)}${inst.upgraded ? '+' : ''}</span>
    <span class="card-art">${fruitMotif(def.fruit)}</span>
    <span class="card-type">${def.type} · ${def.rarity}</span>
    <span class="card-text">${esc(cardText(inst))}</span>
    ${pips}${hybridTag}
    ${opts.keyHint ? `<span class="key-hint">${opts.keyHint}</span>` : ''}
    ${opts.price != null ? `<span class="card-price">🪙 ${opts.price}</span>` : ''}
  </button>`;
}

function statusBadges(list) {
  return list.filter(([, v]) => v > 0)
    .map(([icon, v, label]) => `<span class="status-badge" title="${label}">${icon} ${v}</span>`)
    .join('');
}

// ---------- title ----------

function titleScreen() {
  return `<div class="screen title-screen">
    <div class="title-trees">${'🌳'.repeat(9)}</div>
    <h1 class="game-title">GRAFT</h1>
    <p class="game-subtitle">— The Clockwork Orchard —</p>
    <p class="title-blurb">A roguelike deckbuilder about fruit. <b>Hold</b> cards and they
      <b class="gold">RIPEN</b> stronger each dawn — hold too long and they <b class="rot">ROT</b>.
      <b class="gold">GRAFT</b> two cards into a brand-new hybrid fruit.
      Climb 12 rows and face <b>Old Man Winterroot</b>, the first frost wearing a tree.</p>
    <div class="title-actions">
      <button class="big-btn primary" data-action="new-run">▶ Plant a New Run</button>
      <button class="big-btn" data-action="daily-run">☀ Daily Seed</button>
      <button class="big-btn" data-action="help">? How to Play</button>
    </div>
    <p class="title-seed">Seed: <b>${esc(G.seed || '—')}</b> · add <code>?seed=anything</code> to the address for a custom orchard</p>
    <div class="title-keeper">${keeperArt()}</div>
  </div>`;
}

// ---------- map ----------

function mapScreen() {
  const run = G.run;
  const reach = new Set(reachableNodes(run));
  const W = 760; const H = 604;
  const pos = (n) => ({
    x: 90 + n.col * ((W - 180) / 3),
    y: H - 34 - (n.floor - 1) * ((H - 92) / 11),
  });
  let paths = '';
  for (const row of run.map.floors) {
    for (const n of row) {
      for (const nextId of n.next) {
        const a = pos(n); const b = pos(run.map.byId[nextId]);
        const pathIdx = (run.path || []).indexOf(n.id);
        const taken = pathIdx >= 0 && run.path[pathIdx + 1] === nextId;
        const open = n.id === run.currentNode || (run.currentNode == null && n.floor === 0);
        paths += `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" class="map-path${taken ? ' path-taken' : ''}${open ? ' path-open' : ''}"/>`;
      }
    }
  }
  let nodes = '';
  for (const row of run.map.floors) {
    for (const n of row) {
      const p = pos(n);
      const meta = NODE_META[n.type];
      const isReach = reach.has(n.id);
      const isHere = n.id === run.currentNode;
      nodes += `<button class="map-node ${meta.cls}${isReach ? ' node-reachable' : ''}${n.done ? ' node-done' : ''}${isHere ? ' node-here' : ''}"
        style="left:${p.x}px;top:${p.y}px" ${isReach ? `data-node="${n.id}"` : 'disabled'}
        title="${meta.label} (row ${n.floor})">
        <span class="node-icon">${meta.icon}</span>
        <span class="node-label">${n.type === 'boss' ? 'WINTERROOT' : meta.label}</span>
      </button>`;
    }
  }
  const deckPreview = run.deck.slice(0, 8).map((inst) => {
    const d = cardDef(inst);
    return `<div class="mini-card card-${d.type.toLowerCase()}"><b>${d.cost}</b> ${esc(d.name)}</div>`;
  }).join('');
  return `<div class="screen">${topBar()}
    <div class="map-layout">
      <div class="map-board">
        <div class="map-title">🗺 The Orchard Rows</div>
        <svg class="map-paths" viewBox="0 0 ${W} ${H}">${paths}</svg>
        ${nodes}
        <div class="map-legend">
          <span>⚔ Pests</span><span>☠ Elite</span><span>🛒 Market</span>
          <span>🔥 Hearth</span><span>❓ Grove</span><span>❄ Boss</span>
        </div>
      </div>
      <aside class="map-side">
        <h3>Your Deck (${run.deck.length})</h3>
        ${deckPreview}
        ${run.deck.length > 8 ? `<div class="mini-more">…and ${run.deck.length - 8} more (press D)</div>` : ''}
        <h3>Tools</h3>
        ${run.relics.length
          ? run.relics.map((id) => `<div class="side-relic">${RELIC_BY_ID[id].icon} <b>${RELIC_BY_ID[id].name}</b><br><small>${RELIC_BY_ID[id].text}</small></div>`).join('')
          : '<p class="side-note">No tools yet. Elites and the Market Cart carry them.</p>'}
        <p class="side-note">♥ ${run.hp}/${run.maxHp} · 🪙 ${run.pips} Pips<br>Seed ${esc(G.seed)}</p>
      </aside>
    </div>
    <div class="message-bar">${esc(G.message || 'Pick a glowing plot to walk to.')}</div>
  </div>`;
}

// ---------- combat ----------

function enemyHtml(enemy) {
  const c = G.combat;
  const targetable = c.selectedUid != null && enemy.hp > 0;
  const hpPct = Math.max(0, Math.round((enemy.hp / enemy.maxHp) * 100));
  const badges = statusBadges([
    ['🛡', enemy.block, 'Block'], ['☠', enemy.blight, 'Blight: rots each dawn'],
    ['▼', enemy.weak, 'Weak: attacks deal 25% less'], ['✂', enemy.vuln, 'Pruned: takes 50% more damage'],
    ['⬆', enemy.strength, 'Strength'],
  ]);
  return `<div class="enemy${enemy.id === 'winterroot' || enemy.id === 'scarecrow' ? ' enemy-big' : ''}${enemy.hp <= 0 ? ' enemy-dead' : ''}${targetable ? ' enemy-targetable' : ''}"
      data-enemy="${enemy.uid}" ${targetable ? `data-target="${enemy.uid}"` : ''}>
    <div class="intent-badge ${intentClass(enemy)}" title="What it will do next">${esc(intentText(enemy))}</div>
    <div class="enemy-art">${enemyArt(enemy.art)}</div>
    <div class="enemy-name">${esc(enemy.name)}</div>
    <div class="hp-bar"><div class="hp-bar-fill enemy-fill" style="width:${hpPct}%"></div>
      <span class="hp-bar-text">♥ ${enemy.hp}/${enemy.maxHp}</span></div>
    <div class="status-row">${badges}</div>
  </div>`;
}

function combatScreen() {
  const run = G.run;
  const c = G.combat;
  const hpPct = Math.max(0, Math.round((run.hp / run.maxHp) * 100));
  const playerBadges = statusBadges([
    ['🛡', c.block, 'Block'], ['🌳', c.rooted, 'Rooted: block that persists'],
    ['🌵', c.thorn, 'Thorn: attackers take damage'], ['🌸', c.bloom, 'Bloom: attacks deal more'],
    ['☠', c.blight, 'Blight: rots you each dawn'], ['❄', c.frost, 'Frost: less Sunlight tomorrow'],
  ]);
  const hand = c.hand.map((inst, i) => {
    const affordable = cardCost(inst) <= c.energy || Boolean(c.graftPick);
    const fan = (i - (c.hand.length - 1) / 2) * 2.6;
    return `<div class="hand-slot" style="transform:rotate(${fan}deg) translateY(${Math.abs(fan) * 0.9}px)">
      ${cardHtml(inst, {
        attrs: `data-card="${inst.uid}"`,
        selected: c.selectedUid === inst.uid || c.graftPick?.firstUid === inst.uid,
        graftPick: Boolean(c.graftPick) && inst.uid !== c.graftPick.graftUid,
        disabled: !affordable,
        keyHint: i < 9 ? String(i + 1) : '',
      })}
    </div>`;
  }).join('');
  const graftBanner = c.graftPick
    ? `<div class="graft-banner">✂ GRAFTING — pick ${c.graftPick.firstUid == null ? 'the first' : 'the second'} card to fuse (click the knife to cancel)</div>`
    : '';
  return `<div class="screen combat-screen">${topBar()}
    <div class="orchard-backdrop"><div class="sun-disc"></div>
      <div class="hill hill-back"></div><div class="hill hill-front"></div>
      <div class="backdrop-trees">🌳&nbsp;&nbsp;🌲&nbsp;&nbsp;🌳&nbsp;&nbsp;&nbsp;🌳&nbsp;&nbsp;🌲&nbsp;&nbsp;🌳</div>
    </div>
    <div class="battlefield">
      <div class="keeper" data-player>
        <div class="keeper-art">${keeperArt()}</div>
        <div class="enemy-name">You, the Keeper</div>
        <div class="hp-bar"><div class="hp-bar-fill" style="width:${hpPct}%"></div>
          <span class="hp-bar-text">♥ ${run.hp}/${run.maxHp}</span></div>
        <div class="status-row">${playerBadges}</div>
      </div>
      <div class="enemy-row">${c.enemies.map(enemyHtml).join('')}</div>
    </div>
    ${graftBanner}
    <div class="combat-bottom">
      <div class="pile-box" title="Draw pile">
        <div class="pile-card pile-draw">🂠</div><b>${c.drawPile.length}</b><small>DECK</small>
      </div>
      <div class="energy-orb" title="Sunlight: your energy this turn">
        <span class="energy-sun">☀</span>
        <span class="energy-num">${c.energy}<small>/${c.maxEnergy}</small></span>
        <small class="energy-label">SUNLIGHT</small>
      </div>
      <div class="hand">${hand || '<div class="hand-empty">No cards in hand</div>'}</div>
      <div class="turn-box">
        <div class="turn-label">DAWN ${c.turn}</div>
        <button class="end-turn-btn" data-action="end-turn" ${c.busy ? 'disabled' : ''}>
          ${c.busy ? 'Pests act…' : 'END TURN ▸'}<small>key E</small>
        </button>
        <div class="pile-mini">🗑 Discard <b>${c.discardPile.length}</b> · 🔥 Exhaust <b>${c.exhaustPile.length}</b></div>
      </div>
    </div>
    <div class="message-bar">${esc(G.message)}</div>
  </div>`;
}

// ---------- reward / shop / rest / event / end ----------

function rewardScreen() {
  const r = G.reward;
  const cards = r.cards.map((id, i) => cardHtml(makeCardInstance(id), {
    attrs: `data-reward="${i}"`, big: true, keyHint: String(i + 1),
  })).join('');
  return `<div class="screen">${topBar()}
    <div class="panel reward-panel">
      <h2>🍎 The row is yours!</h2>
      <p class="panel-sub">+${r.pips} Pips${r.relic ? ` · Tool found: ${RELIC_BY_ID[r.relic].icon} <b>${RELIC_BY_ID[r.relic].name}</b> — ${RELIC_BY_ID[r.relic].text}` : ''}
        <br>Choose <b>1 card</b> to graft into your deck:</p>
      <div class="reward-cards">${cards}</div>
      <button class="big-btn" data-action="skip-reward">Skip — keep the deck lean</button>
    </div>
    <div class="message-bar">${esc(G.message)}</div>
  </div>`;
}

function shopScreen() {
  const s = G.shop;
  const cards = s.cards.map((item, i) => cardHtml(makeCardInstance(item.id), {
    attrs: `data-shop-card="${i}" ${item.sold || G.run.pips < item.price ? 'disabled' : ''}`,
    big: true, price: item.sold ? 'SOLD' : item.price,
    disabled: item.sold || G.run.pips < item.price,
  })).join('');
  const relic = s.relic
    ? `<button class="shop-relic" data-action="buy-relic" ${s.relicSold || G.run.pips < s.relicPrice ? 'disabled' : ''}>
        <span class="shop-relic-icon">${RELIC_BY_ID[s.relic].icon}</span>
        <b>${RELIC_BY_ID[s.relic].name}</b><small>${RELIC_BY_ID[s.relic].text}</small>
        <span class="card-price">🪙 ${s.relicSold ? 'SOLD' : s.relicPrice}</span></button>`
    : '';
  return `<div class="screen">${topBar()}
    <div class="panel">
      <h2>🛒 The Market Cart</h2>
      <p class="panel-sub">“Fine fruit, fair prices.” You have <b>🪙 ${G.run.pips} Pips</b>.</p>
      <div class="reward-cards">${cards}${relic}</div>
      <div class="panel-actions">
        <button class="big-btn" data-action="shop-remove" ${s.removed || G.run.pips < 50 ? 'disabled' : ''}>
          🪓 Prune a card from your deck — 🪙 50</button>
        <button class="big-btn primary" data-action="leave-shop">Leave ▸</button>
      </div>
    </div>
    <div class="message-bar">${esc(G.message)}</div>
  </div>`;
}

function restScreen() {
  const healAmt = Math.round(G.run.maxHp * 0.3);
  return `<div class="screen">${topBar()}
    <div class="panel">
      <h2>🔥 The Hearth</h2>
      <p class="panel-sub">A kettle, a bench, a moment of shade. ♥ ${G.run.hp}/${G.run.maxHp}</p>
      <div class="choice-row">
        <button class="choice-card" data-action="rest-heal">
          <span class="choice-icon">🛏</span><b>Rest</b>
          <small>Heal ${healAmt} HP (30% of max).</small></button>
        <button class="choice-card" data-action="rest-upgrade">
          <span class="choice-icon">🌟</span><b>Tend a Card</b>
          <small>Upgrade a random card: +3 damage / Block, forever.</small></button>
      </div>
    </div>
    <div class="message-bar">${esc(G.message)}</div>
  </div>`;
}

function eventScreen() {
  const ev = G.event;
  return `<div class="screen">${topBar()}
    <div class="panel">
      <h2>${ev.icon} ${esc(ev.title)}</h2>
      <p class="panel-sub event-text">${esc(ev.text)}</p>
      <div class="choice-row">
        ${ev.choices.map((ch, i) => `<button class="choice-card" data-event-choice="${i}">
          <span class="choice-icon">${ch.icon}</span><b>${esc(ch.label)}</b>
          <small>${esc(ch.detail)}</small></button>`).join('')}
      </div>
    </div>
    <div class="message-bar">${esc(G.message)}</div>
  </div>`;
}

function endScreen() {
  const run = G.run;
  const won = G.won;
  return `<div class="screen end-screen">
    <div class="title-trees">${won ? '🍎🌳🍐🌳🍎🌳🍐🌳🍎' : '❄🌳❄🌳❄🌳❄🌳❄'}</div>
    <h1 class="end-title">${won ? 'SPRING RETURNS' : 'THE FROST TAKES THE ROW'}</h1>
    <p class="title-blurb">${won
      ? 'Old Man Winterroot cracks, sighs, and lets go. Buds open like small green fists all down the rows. The orchard is yours — this year.'
      : 'Snow settles on the branches. Somewhere under it, a seed is already planning next year.'}</p>
    <div class="end-stats">
      <div><b>${run.floor}</b><small>rows climbed</small></div>
      <div><b>${run.fightsWon}</b><small>fights won</small></div>
      <div><b>${run.graftsMade}</b><small>hybrids grafted</small></div>
      <div><b>${run.deck.length}</b><small>cards in deck</small></div>
      <div><b>${run.cardsPlayed}</b><small>cards played</small></div>
    </div>
    <p class="title-seed">Seed ${esc(G.seed)}</p>
    <div class="title-actions">
      <button class="big-btn primary" data-action="new-run">▶ Plant Another Run</button>
      <button class="big-btn" data-action="daily-run">☀ Daily Seed</button>
    </div>
  </div>`;
}

// ---------- overlays ----------

function overlayHtml() {
  if (G.overlay === 'deck' && G.run) {
    const sorted = G.run.deck.slice().sort((a, b) => cardDef(a).name.localeCompare(cardDef(b).name));
    const cards = sorted.map((inst) => cardHtml(inst, {})).join('');
    return `<div class="overlay"><div class="overlay-panel">
      <h2>🂠 Your Deck (${G.run.deck.length} cards)</h2>
      <div class="deck-grid">${cards}</div>
      <button class="big-btn primary" data-action="close-overlay">Close (D)</button>
    </div></div>`;
  }
  if (G.overlay === 'help') {
    return `<div class="overlay"><div class="overlay-panel help-panel">
      <h2>🌳 How to tend the orchard</h2>
      <div class="help-cols">
        <div>
          <h3>The run</h3>
          <p>Climb <b>12 rows</b> of the orchard map. Each plot is a fight, elite, market,
          hearth or strange grove. Row 12 is <b>Old Man Winterroot</b>. Win fights to add
          1 of 3 cards to your deck; the deck you build <i>is</i> the strategy.</p>
          <h3>Combat</h3>
          <p>You have <b>☀ 3 Sunlight</b> each dawn and draw 5 cards. Pests show their
          <b>intent</b> (⚔ attack, 🛡 block, ☠ blight, ❄ frost) — plan around it.
          Block stops damage but falls off at dawn; <b>🌳 Rooted</b> block persists.</p>
        </div>
        <div>
          <h3>🍎 Ripen &amp; rot</h3>
          <p>Cards you <b>hold</b> overnight <b>RIPEN</b>: +2 damage/Block per golden pip,
          up to 3. Hold a fourth dawn and the card <b>ROTS</b> — discarded, you take 2
          damage and gain Blight. Timing is everything.</p>
          <h3>✂ Graft</h3>
          <p>Play a <b>Graft</b> card, then pick two hand cards: they fuse into one
          <b>hybrid</b> with merged effects and a new name. Hybrids stay in your deck
          after the fight.</p>
          <h3>Keys</h3>
          <p><b>1–9</b> play card · <b>E</b>/Space end turn · <b>D</b> deck · <b>H</b> help ·
          <b>M</b> mute · <b>Esc</b> cancel/close</p>
        </div>
      </div>
      <button class="big-btn primary" data-action="close-overlay">Back to the rows (H)</button>
    </div></div>`;
  }
  return '';
}

// ---------- click wiring ----------

function bindScreen(stage) {
  stage.querySelectorAll('[data-card]').forEach((node) => {
    node.addEventListener('click', () => clickCard(Number(node.dataset.card)));
  });
  stage.querySelectorAll('[data-target]').forEach((node) => {
    node.addEventListener('click', () => clickEnemy(Number(node.dataset.target)));
  });
  stage.querySelectorAll('[data-action]').forEach((node) => {
    node.addEventListener('click', () => hooksAction(node.dataset.action));
  });
  stage.querySelectorAll('[data-node]').forEach((node) => {
    node.addEventListener('click', () => hooksNode(Number(node.dataset.node)));
  });
  stage.querySelectorAll('[data-reward]').forEach((node) => {
    node.addEventListener('click', () => hooksReward(Number(node.dataset.reward)));
  });
  stage.querySelectorAll('[data-shop-card]').forEach((node) => {
    node.addEventListener('click', () => hooksShopCard(Number(node.dataset.shopCard)));
  });
  stage.querySelectorAll('[data-event-choice]').forEach((node) => {
    node.addEventListener('click', () => hooksEventChoice(Number(node.dataset.eventChoice)));
  });
}

// main.js registers the real handlers here (avoids render<->main cycles).
export const uiHooks = {
  action: () => {}, node: () => {}, reward: () => {}, shopCard: () => {}, eventChoice: () => {},
};
const hooksAction = (a) => uiHooks.action(a);
const hooksNode = (id) => uiHooks.node(id);
const hooksReward = (i) => uiHooks.reward(i);
const hooksShopCard = (i) => uiHooks.shopCard(i);
const hooksEventChoice = (i) => uiHooks.eventChoice(i);

export { endTurn };
