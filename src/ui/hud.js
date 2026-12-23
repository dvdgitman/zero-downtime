// HUD card, chapter pill, stepper, incident tracker, item chips, difficulty tooltip.
import { $, skinPreview } from './dom.js';
import { state, bus } from '../systems/state.js';
import { LEVELS } from '../data/levels.js';
import { DIFFICULTY, DIFF_DETAILS } from '../data/difficulty.js';
import { SHOP_ITEMS } from '../data/shop.js';
import { QUESTION_BANK } from '../data/questions.js';
import { getSkinDef } from '../art/characters.js';
import { escHtml } from '../systems/terms.js';

// Progress bar target: average XP of a full run (≈3 terminals per level).
const AVG_RUN_XP = Object.values(QUESTION_BANK).reduce((s, qs) => s + 3 * qs.reduce((a, q) => a + q.xp, 0) / qs.length, 0);

const KEEP_CASE = { K8S: 'K8s', HQ: 'HQ', GITOPS: 'GitOps', SRE: 'SRE', CTO: 'CTO', QA: 'QA' };
/** "CH.2 — K8S CLUSTER" → "K8s Cluster" */
export function chapterTitle(level) {
  const raw = level.name.split('—').pop().trim();
  return raw.split(/\s+/).map(w => KEEP_CASE[w] || w[0] + w.slice(1).toLowerCase()).join(' ');
}
/** "JUNIOR" → "Junior", "CTO MODE" → "CTO Mode" */
export function diffTitle(d) {
  return d.name.split(' ').map(w => KEEP_CASE[w] || w[0] + w.slice(1).toLowerCase()).join(' ');
}

/** Theme every overlay with the chapter colour. */
export function setAccent(color) { $('gc').style.setProperty('--accent', color); }

export function renderHUD() {
  const lv = state.level; if (!lv) return;
  const d = DIFFICULTY[state.difficulty];
  setAccent(lv.accentColor);
  $('hud-title').textContent = state.profile?.name || 'Player';
  $('hud-chapter').textContent = `${state.levelIndex + 1}/${LEVELS.length}`;
  $('chapter-name').textContent = chapterTitle(lv);
  const badge = $('hud-diff-badge');
  badge.textContent = diffTitle(d);
  badge.style.color = d.color; badge.style.borderColor = d.color + '55'; badge.style.background = d.color + '18';
  renderAvatar();
  renderXP(); renderStreak(); renderItems(); renderTracker(); renderDots();
}

function renderAvatar() {
  const box = $('hud-avatar'); box.innerHTML = '';
  box.appendChild(skinPreview(getSkinDef(state.skin), 26, 26, 0, true, state.level?.accentColor));
}

function renderXP() {
  $('hud-xp').textContent = state.xp.toLocaleString() + ' XP';
  $('hud-bar-fg').style.width = Math.min(state.xp / AVG_RUN_XP * 100, 100).toFixed(1) + '%';
}

function renderStreak() {
  const el = $('hud-streak'); const s = state.streak;
  el.textContent = s >= 2 ? `🔥 ${s}` + (state.multiplier > 1 ? ` · ×${state.multiplier}` : '') : '';
  el.classList.toggle('hot', s >= 5);
}

export function renderItems() {
  const box = $('hud-items'); box.innerHTML = '';
  const ids = Object.keys(state.inventory).filter(id => state.inventory[id]);
  ids.slice(0, 7).forEach(id => {
    const item = SHOP_ITEMS.find(i => i.id === id); if (!item) return;
    const chip = document.createElement('span');
    chip.className = 'item-chip';
    chip.innerHTML = item.icon + (state.inventory[id] > 1 ? `<b>${state.inventory[id]}</b>` : '');
    chip.title = `${item.name[0] + item.name.slice(1).toLowerCase()} ×${state.inventory[id]}`;
    box.appendChild(chip);
  });
  if (ids.length > 7) {
    const more = document.createElement('span');
    more.className = 'item-chip'; more.innerHTML = `<b>+${ids.length - 7}</b>`;
    box.appendChild(more);
  }
}

export function renderTracker() {
  const el = $('term-tracker'); const lv = state.level;
  if (!lv || !state.running) { el.innerHTML = ''; return; }
  const done = lv.terminals.filter(t => state.answered.has(t.id)).length;
  const total = lv.terminals.length;
  el.style.display = '';
  el.title = lv.terminals.map(t => (state.answered.has(t.id) ? '✓ ' : '• ') + t.label).join('\n');
  el.innerHTML = lv.terminals.map(t => `<i class="t${state.answered.has(t.id) ? ' done' : ''}"></i>`).join('') +
    `<b>${done}/${total}</b> resolved`;
}

function renderDots() {
  const box = $('hud-dots');
  box.innerHTML = LEVELS.map((_, i) => `<i class="${i < state.levelIndex ? 'done' : i === state.levelIndex ? 'cur' : ''}"></i>`).join('');
}

export function initHUD() {
  bus.on('xp', renderXP);
  bus.on('streak', renderStreak);
  bus.on('inventory', renderItems);
  bus.on('answered', renderTracker);
  bus.on('level', renderHUD);
  bus.on('skin', renderAvatar);

  const badge = $('hud-diff-badge'); const tip = $('diff-tooltip');
  badge.addEventListener('mouseenter', () => {
    const d = DIFF_DETAILS[state.difficulty]; const conf = DIFFICULTY[state.difficulty]; if (!d) return;
    tip.innerHTML = `<span class="dt-title" style="color:${conf.color}">${diffTitle(conf)}</span>` +
      d.rows.map(r => `<div class="dt-row"><span class="dt-icon">${r.icon}</span><span class="dt-${r.cls}">${r.text}</span></div>`).join('');
    tip.style.display = 'block';
    const r = badge.getBoundingClientRect();
    let x = r.left, y = r.bottom + 8;
    if (x + 240 > innerWidth) x = innerWidth - 244; if (y + 260 > innerHeight) y = r.top - 260; if (x < 4) x = 4;
    tip.style.left = x + 'px'; tip.style.top = y + 'px';
  });
  badge.addEventListener('mouseleave', () => (tip.style.display = 'none'));
}
