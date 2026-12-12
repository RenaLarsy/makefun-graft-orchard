// fx.js — the feel layer: floating damage numbers, shakes, flashes and the
// little banner that announces a new dawn. Pure DOM + CSS animations; the
// combat engine calls these and never touches styles itself.

function stage() {
  return document.getElementById('stage');
}

// A number that pops over an element and floats away. kind: dmg|block|heal|
// poison|energy|info — each gets its own colour and weight.
export function floatNumber(anchorEl, text, kind = 'dmg') {
  if (!anchorEl) return;
  const host = stage();
  const a = anchorEl.getBoundingClientRect();
  const s = host.getBoundingClientRect();
  const scale = s.width / 1280;
  const el = document.createElement('div');
  el.className = `floater floater-${kind}`;
  el.textContent = text;
  el.style.left = `${(a.left - s.left) / scale + a.width / scale / 2 + (Math.random() * 36 - 18)}px`;
  el.style.top = `${(a.top - s.top) / scale + 6}px`;
  host.appendChild(el);
  setTimeout(() => el.remove(), 1150);
}

export function shake(el) {
  if (!el) return;
  el.classList.remove('shake');
  void el.offsetWidth; // restart the animation
  el.classList.add('shake');
}

export function flashHit(el) {
  if (!el) return;
  el.classList.remove('hit-flash');
  void el.offsetWidth;
  el.classList.add('hit-flash');
}

// Big centred announcement ("DAWN — cards ripen", "THE FIRST FROST").
export function banner(text, sub = '') {
  const host = stage();
  const el = document.createElement('div');
  el.className = 'banner';
  el.innerHTML = `<div class="banner-title"></div>${sub ? '<div class="banner-sub"></div>' : ''}`;
  el.querySelector('.banner-title').textContent = text;
  if (sub) el.querySelector('.banner-sub').textContent = sub;
  host.appendChild(el);
  setTimeout(() => el.classList.add('banner-out'), 1050);
  setTimeout(() => el.remove(), 1450);
}

// A frozen floater for screenshot scenes: same look, no animation clock.
export function frozenFloater(left, top, text, kind = 'dmg') {
  const el = document.createElement('div');
  el.className = `floater floater-${kind} floater-frozen`;
  el.textContent = text;
  el.style.left = `${left}px`;
  el.style.top = `${top}px`;
  stage().appendChild(el);
  return el;
}
