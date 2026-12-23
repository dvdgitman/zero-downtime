// DOM helpers shared by all overlay screens.

export const $ = id => document.getElementById(id);

// Overlays that freeze player movement while visible.
const BLOCKING = ['brief-overlay', 'terminal-overlay', 'levelclear', 'shop-screen', 'event-overlay',
  'winscreen', 'confirm-exit', 'diff-screen', 'startscreen', 'skin-screen', 'profile-screen', 'name-modal'];

export function open(id, display = 'flex') { const e = $(id); if (e) e.style.display = display; }
export function close(id) { const e = $(id); if (e) e.style.display = 'none'; }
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
  el.textContent = msg; el.style.opacity = '1';
  clearTimeout(xpTimer); xpTimer = setTimeout(() => (el.style.opacity = '0'), 1800);
}

let streakTimers = [];
export function streakToast(msg, color = '#ff9500') {
  const el = $('streak-toast'); if (!el) return;
  streakTimers.forEach(clearTimeout);
  el.textContent = msg; el.style.color = color; el.style.textShadow = `0 0 10px ${color}`;
  el.style.opacity = '1'; el.style.transform = 'translateX(-50%) scale(1.2)';
  streakTimers = [
    setTimeout(() => (el.style.transform = 'translateX(-50%) scale(1)'), 200),
    setTimeout(() => (el.style.opacity = '0'), 2200),
  ];
}

export function shake(id) {
  const box = $(id); if (!box) return;
  box.classList.remove('shake'); void box.offsetWidth; box.classList.add('shake');
  setTimeout(() => box.classList.remove('shake'), 400);
}

/** Small canvas preview of a skin, used by profile slots, skin select and shop. */
export function skinPreview(skin, w, h, cy, unlocked = true, accent = '#00e5a0') {
  const S = 2;
  const cv = document.createElement('canvas');
  cv.width = w * S; cv.height = h * S;
  cv.style.cssText = `width:${w}px;height:${h}px;image-rendering:pixelated;flex-shrink:0;`;
  const c = cv.getContext('2d'); c.scale(S, S);
  c.fillStyle = '#0d1520'; c.fillRect(0, 0, w, h);
  c.fillStyle = '#00000040'; c.beginPath(); c.ellipse(w / 2, h - 4, 8, 3, 0, 0, Math.PI * 2); c.fill();
  skin.draw(c, w / 2, cy, 0, 0, unlocked ? accent : '#334');
  if (!unlocked) {
    c.fillStyle = '#00000090'; c.fillRect(0, 0, w, h);
    c.font = '14px serif'; c.textAlign = 'center'; c.fillText('🔒', w / 2, h / 2 + 4);
  }
  return cv;
}
