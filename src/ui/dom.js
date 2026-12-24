// DOM helpers shared by all overlay screens.

export const $ = id => document.getElementById(id);

// Overlays that freeze player movement while visible.
const BLOCKING = ['brief-overlay', 'terminal-overlay', 'levelclear', 'shop-screen', 'event-overlay',
  'winscreen', 'confirm-exit', 'diff-screen', 'startscreen', 'skin-screen', 'profile-screen', 'name-modal'];

// Lets CSS hide the touch controls, which sit above #gc, while a dialog is up.
const syncBlocking = () => document.documentElement.classList.toggle('overlay-open', anyBlocking());
export function open(id, display = 'flex') { const e = $(id); if (e) { e.style.display = display; syncBlocking(); } }
export function close(id) { const e = $(id); if (e) { e.style.display = 'none'; syncBlocking(); } }
export function isOpen(id) {
  const e = $(id); if (!e) return false;
  // Inline style wins (we always open/close via inline style); fall back to CSS default.
  return e.style.display ? e.style.display !== 'none' : getComputedStyle(e).display !== 'none';
}
export const anyBlocking = () => BLOCKING.some(isOpen);
export function setHidden(id, hidden) { const e = $(id); if (e) e.classList.toggle('hidden', hidden); }

// data-action="name" → handler. One delegated listener instead of inline onclick.
const actions = {};
export function registerActions(map) { Object.assign(actions, map); }
document.addEventListener('click', e => {
  const el = e.target.closest('[data-action]');
  if (!el || el.disabled) return;
  const fn = actions[el.dataset.action];
  if (fn) { e.preventDefault(); fn(el, e); }
});

let xpTimer = null;
export function toast(msg) {
  const el = $('xp-toast'); if (!el) return;
  el.textContent = msg;
  const m = String(msg).trim();
  el.classList.toggle('pos', /^\+/.test(m));
  el.classList.toggle('neg', /^-\d/.test(m));
  el.classList.add('show');
  clearTimeout(xpTimer); xpTimer = setTimeout(() => el.classList.remove('show'), 1800);
}

let streakTimers = [];
export function streakToast(msg, color = '#f5a524') {
  const el = $('streak-toast'); if (!el) return;
  streakTimers.forEach(clearTimeout);
  el.textContent = msg; el.style.color = color;
  el.style.opacity = '1'; el.style.transform = 'translate(-50%, -50%) scale(1.06)';
  streakTimers = [
    setTimeout(() => (el.style.transform = 'translate(-50%, -50%) scale(1)'), 220),
    setTimeout(() => { el.style.opacity = '0'; el.style.transform = 'translate(-50%, -50%) scale(.96)'; }, 2000),
  ];
}

export function shake(id) {
  const box = $(id); if (!box) return;
  box.classList.remove('shake'); void box.offsetWidth; box.classList.add('shake');
  setTimeout(() => box.classList.remove('shake'), 400);
}

/** Avatar tile for a skin: profile slots, skin select, shop, HUD. */
export function skinPreview(skin, w, h, cy, unlocked = true, accent = '#3ee0a6') {
  const S = 3;
  const cv = document.createElement('canvas');
  cv.width = w * S; cv.height = h * S;
  cv.style.cssText = `width:${w}px;height:${h}px;flex-shrink:0;`;
  const c = cv.getContext('2d'); c.scale(S, S);
  const bg = c.createLinearGradient(0, 0, 0, h);
  const light = document.documentElement.classList.contains('touch');
  bg.addColorStop(0, light ? '#e3efff' : '#1b1f29'); bg.addColorStop(1, light ? '#b9d5fb' : '#111319');
  c.fillStyle = bg; c.fillRect(0, 0, w, h);
  const glow = c.createRadialGradient(w / 2, h * 0.62, 0, w / 2, h * 0.62, w * 0.6);
  glow.addColorStop(0, accent + '33'); glow.addColorStop(1, accent + '00');
  c.fillStyle = glow; c.fillRect(0, 0, w, h);
  // Fit the 40×52 character cell into the tile.
  const k = Math.min(w / 34, h / 40);
  c.save(); c.translate(w / 2, h - 3 * k); c.scale(k, k);
  c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(0, -2, 9, 3, 0, 0, Math.PI * 2); c.fill();
  skin.draw(c, 0, -32, 0, 0, unlocked ? accent : '#5c6070');
  c.restore();
  if (!unlocked) {
    c.fillStyle = light ? 'rgba(236,239,246,.6)' : 'rgba(10,12,16,.55)'; c.fillRect(0, 0, w, h);
    c.fillStyle = c.strokeStyle = light ? '#4a4d57' : '#c9ccd6'; c.lineWidth = 1.4;
    const lx = w / 2, ly = h / 2;
    c.beginPath(); c.roundRect(lx - 5, ly - 1, 10, 8, 2); c.fill();
    c.beginPath(); c.arc(lx, ly - 1, 3.3, Math.PI, 0); c.stroke();
  }
  return cv;
}
