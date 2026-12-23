// HUD panel, chapter dots, terminal tracker, item chips, difficulty tooltip.
import { $ } from './dom.js';
import { state, bus } from '../systems/state.js';
import { LEVELS } from '../data/levels.js';
import { DIFFICULTY, DIFF_DETAILS } from '../data/difficulty.js';
import { SHOP_ITEMS } from '../data/shop.js';
import { QUESTION_BANK } from '../data/questions.js';
import { escHtml } from '../systems/terms.js';

// Progress bar target: average XP of a full run (≈3 terminals per level).
const AVG_RUN_XP = Object.values(QUESTION_BANK).reduce((s, qs) => s + 3 * qs.reduce((a, q) => a + q.xp, 0) / qs.length, 0);

export function renderHUD() {
  const lv = state.level; if (!lv) return;
  const ac = lv.accentColor; const d = DIFFICULTY[state.difficulty];
  $('hud-title').textContent = '// ' + (state.profile?.name || 'PLAYER').toUpperCase();
  $('hud-title').style.color = ac + '80';
  $('hud-chapter').textContent = `· LVL ${state.levelIndex + 1}/${LEVELS.length}`;
  $('hud-chapter').style.color = ac;
  const badge = $('hud-diff-badge');
  badge.textContent = d.name; badge.style.color = d.color;
  badge.style.borderColor = d.color + '60'; badge.style.background = d.color + '15';
  renderXP(); renderStreak(); renderItems(); renderTracker(); renderDots();
  const panel = $('hud-panel'); panel.style.borderColor = ac + '60'; panel.style.borderLeftColor = ac;
}

function renderXP() {
  const ac = state.level?.accentColor || '#00e5a0';
  $('hud-xp').textContent = 'XP: ' + state.xp; $('hud-xp').style.color = ac;
  $('hud-bar-fg').style.width = Math.min(state.xp / AVG_RUN_XP * 100, 100).toFixed(1) + '%';
  $('hud-bar-fg').style.background = ac;
}

function renderStreak() {
  const el = $('hud-streak'); const s = state.streak;
  el.textContent = s >= 2 ? '🔥 x' + s : '';
  el.style.color = s >= 5 ? '#e879f9' : s >= 3 ? '#ff9500' : '#fff';
}

export function renderItems() {
  const box = $('hud-items'); box.innerHTML = '';
  const ids = Object.keys(state.inventory).filter(id => state.inventory[id]);
  ids.slice(0, 5).forEach(id => {
    const item = SHOP_ITEMS.find(i => i.id === id); if (!item) return;
    const chip = document.createElement('span');
    chip.className = 'hud-item-chip';
    chip.style.cssText = 'font-size:8px;padding:0 3px;border-color:#ffb34760;color:#ffb347;background:#ffb34710;';
    chip.textContent = item.icon + (state.inventory[id] > 1 ? state.inventory[id] : '');
    chip.title = `${item.name} x${state.inventory[id]}`;
    box.appendChild(chip);
  });
  if (ids.length > 5) {
    const more = document.createElement('span');
    more.style.cssText = "font-family:'Share Tech Mono',monospace;font-size:8px;color:#ffffff40;padding:0 2px;";
    more.textContent = '+' + (ids.length - 5); box.appendChild(more);
  }
}

export function renderTracker() {
  const el = $('term-tracker'); const lv = state.level;
  if (!lv || !state.running) { el.style.display = 'none'; return; }
  const ac = lv.accentColor;
  const done = lv.terminals.filter(t => state.answered.has(t.id)).length;
  el.style.display = 'block'; el.style.borderColor = ac + '50'; el.style.borderTopColor = ac;
  el.innerHTML = `<div style="font-family:'Press Start 2P',monospace;font-size:6px;color:${ac};margin-bottom:6px;letter-spacing:0.5px;">INC: ${done}/${lv.terminals.length}</div>` +
    lv.terminals.map(t => {
      const ok = state.answered.has(t.id);
      return `<div style="display:flex;align-items:center;gap:6px;margin-bottom:3px;">
        <span style="display:inline-block;width:7px;height:7px;background:${ok ? ac : '#ff4d6d'};flex-shrink:0;"></span>
        <span style="font-family:'Share Tech Mono',monospace;font-size:9px;color:${ok ? ac + 'cc' : '#ffffff80'}">${ok ? '✓ ' : '· '}${escHtml((t.label || 'SRV').substring(0, 12))}</span></div>`;
    }).join('');
}

function renderDots() {
  const ac = state.level.accentColor; const box = $('hud-dots'); box.innerHTML = '';
  LEVELS.forEach((_, i) => {
    const done = i < state.levelIndex, cur = i === state.levelIndex;
    const dot = document.createElement('div');
    dot.style.cssText = `width:10px;height:10px;border-radius:50%;transition:all .3s;` +
      `background:${done ? ac : cur ? ac + '40' : '#ffffff15'};border:2px solid ${cur ? ac : done ? ac + '80' : '#ffffff20'};` +
      `box-shadow:${cur ? '0 0 8px ' + ac : 'none'};`;
    box.appendChild(dot);
  });
}

export function initHUD() {
  bus.on('xp', renderXP);
  bus.on('streak', renderStreak);
  bus.on('inventory', renderItems);
  bus.on('answered', renderTracker);
  bus.on('level', renderHUD);

  const badge = $('hud-diff-badge'); const tip = $('diff-tooltip');
  badge.addEventListener('mouseenter', () => {
    const d = DIFF_DETAILS[state.difficulty]; const conf = DIFFICULTY[state.difficulty]; if (!d) return;
    tip.innerHTML = `<span class="dt-title" style="color:${conf.color}">${conf.name}</span>` +
      d.rows.map(r => `<div class="dt-row"><span class="dt-icon">${r.icon}</span><span class="dt-${r.cls}">${r.text}</span></div>`).join('');
    tip.style.setProperty('--dtip-color', conf.color);
    tip.style.display = 'block';
    const r = badge.getBoundingClientRect();
    let x = r.left, y = r.bottom + 8;
    if (x + 230 > innerWidth) x = innerWidth - 234; if (y + 300 > innerHeight) y = r.top - 300; if (x < 4) x = 4;
    tip.style.left = x + 'px'; tip.style.top = y + 'px';
  });
  badge.addEventListener('mouseleave', () => (tip.style.display = 'none'));
}
