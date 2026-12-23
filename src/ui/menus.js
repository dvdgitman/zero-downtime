// Front-end menus: start → profile → (name → skin) → difficulty / resume. Exit + settings.
import { $, open, close, registerActions, toast, skinPreview } from './dom.js';
import { state, resetRun, BASE_SPEED, BOOST_SPEED, hasItem } from '../systems/state.js';
import { MAX_SLOTS, getSaves, writeSaves, getUnlockedDiffs } from '../systems/save.js';
import { DIFFICULTY, DIFF_CHAIN } from '../data/difficulty.js';
import { SKINS, getSkinDef } from '../art/characters.js';
import { audio, setVolume, startMusic, stopMusic } from '../systems/audio.js';
import { escHtml } from '../systems/terms.js';
import { isSkinUnlocked } from './screens.js';
import { LEVELS } from '../data/levels.js';
import { QUESTION_BANK } from '../data/questions.js';

const flow = {};          // filled by main.js: { startRun, resumeRun, exitToMenu }
export const bindFlow = f => Object.assign(flow, f);

const DIFF_LABELS = {
  easy: ['Junior Dev', 'No timer · hints · no XP penalty'],
  medium: ['Senior Dev', '45s timer · no hints · −10 XP per miss'],
  hard: ['Staff Engineer', '25s timer · no briefs · −25 XP per miss'],
  expert: ['Principal Engineer', '15s timer · no briefs · −40 XP per miss'],
  insane: ['CTO Mode', '10s timer · no briefs · −60 XP per miss'],
};
const tc = s => s ? s[0].toUpperCase() + s.slice(1).toLowerCase() : s;

let pendingSlot = -1;
let selectedSkin = 'hacker';

const resetAccent = () => $('gc').style.removeProperty('--accent');
export function showStart() { resetAccent(); close('profile-screen'); open('startscreen'); }

export function showProfiles() {
  stopMusic(); resetAccent();
  close('startscreen');
  renderSlots();
  open('profile-screen');
}

function renderSlots() {
  const saves = getSaves(); const list = $('slot-list'); list.innerHTML = '';
  $('delete-all-confirm').style.display = 'none';
  for (let i = 0; i < MAX_SLOTS; i++) {
    const s = saves[i];
    const div = document.createElement('div');
    div.className = 'save-slot' + (s ? '' : ' empty') + (state.profile?.slot === i ? ' active' : '');
    if (s) {
      const diff = DIFFICULTY[s.difficulty || 'easy'] || DIFFICULTY.easy;
      const skin = getSkinDef(s.skin || 'hacker');
      div.innerHTML = `
        <div class="slot-info">
          <div class="slot-name">${escHtml(s.name)}
            <span class="chip" style="color:${diff.color};border-color:${diff.color}44;background:${diff.color}14">${escHtml(tc(diff.name))}</span></div>
          <div class="slot-detail">${s.xp} XP · Chapter ${(s.currentLevelIndex || 0) + 1}/${LEVELS.length} · Best ${s.bestXP || 0} · ${escHtml(s.lastPlayed || 'never')}</div>
        </div>
        <div class="slot-actions">
          <button class="btn btn-ghost btn-sm" data-action="delete-profile" data-slot="${i}" title="Delete">Delete</button>
          <button class="btn btn-primary btn-sm" data-action="load-profile" data-slot="${i}">Play</button>
        </div>`;
      div.prepend(skinPreview(skin, 38, 38, 0));
    } else {
      div.innerHTML = `<div class="slot-icon">+</div><div class="slot-info"><div class="slot-name">Empty slot ${i + 1}</div><div class="slot-detail">Click to create a profile</div></div>`;
      div.onclick = () => { pendingSlot = i; askName(); };
    }
    list.appendChild(div);
  }
}

function deleteProfile(el) {
  const slot = +el.dataset.slot;
  const row = $('slot-list').children[slot];
  if (row.dataset.confirming !== '1') {
    row.dataset.confirming = '1';
    row.innerHTML = `<div class="slot-confirm"><span>Delete this save? This can't be undone.</span>
      <button class="btn btn-ghost btn-sm" data-action="render-slots">Cancel</button>
      <button class="btn btn-danger btn-sm" data-action="delete-profile" data-slot="${slot}">Delete</button></div>`;
    return;
  }
  const saves = getSaves(); delete saves[slot]; writeSaves(saves);
  if (state.profile?.slot === slot) state.profile = null;
  renderSlots();
}

function loadProfile(el) {
  const slot = +el.dataset.slot; const saves = getSaves(); const s = saves[slot]; if (!s) return;
  s.totalPlays = (s.totalPlays || 0) + 1; writeSaves(saves);
  state.profile = s;
  state.xp = s.xp || 0;
  state.levelIndex = s.currentLevelIndex || 0;
  state.difficulty = s.difficulty || 'easy';
  state.inventory = { ...(s.inventory || {}) };
  state.answered = new Set(s.answeredTerminals || []);
  state.skin = s.skin || 'hacker';
  state.streak = s.streak || 0;
  state.multiplier = state.streak >= 8 ? 3 : state.streak >= 5 ? 2 : state.streak >= 3 ? 1.5 : 1;
  state.speed = hasItem('speed_boost') ? BOOST_SPEED : BASE_SPEED;
  close('profile-screen');
  showDiffSelect(state.levelIndex > 0 ? s : null);
}

function askName() {
  $('name-input').value = ''; $('name-char-count').textContent = '12 left';
  open('name-modal');
  setTimeout(() => $('name-input').focus(), 100);
}

function createProfile() {
  const name = $('name-input').value.trim().slice(0, 12) || 'Agent';
  close('name-modal');
  const saves = getSaves();
  if (pendingSlot === -1) {
    for (let i = 0; i < MAX_SLOTS; i++) if (!saves[i]) { pendingSlot = i; break; }
    if (pendingSlot === -1) pendingSlot = 0;
  }
  saves[pendingSlot] = {
    name, slot: pendingSlot, xp: 0, currentLevelIndex: 0, difficulty: 'easy', inventory: {}, answeredTerminals: [],
    streak: 0, bestXP: 0, levelsCleared: 0, lastPlayed: new Date().toLocaleDateString(), totalPlays: 1, skin: 'hacker',
  };
  writeSaves(saves);
  state.profile = saves[pendingSlot];
  pendingSlot = -1;
  resetRun();
  state.skin = 'hacker';
  close('profile-screen');
  showSkinSelect();
}

function showSkinSelect() {
  selectedSkin = state.skin;
  const grid = $('skin-grid'); grid.innerHTML = '';
  for (const skin of SKINS) {
    const unlocked = isSkinUnlocked(skin);
    const card = document.createElement('div');
    card.className = 'skin-card' + (skin.id === selectedSkin ? ' selected' : '') + (unlocked ? '' : ' locked');
    card.innerHTML = `<span class="skin-check">✓</span><div class="skin-name">${skin.name}</div><div class="skin-desc">${skin.desc}</div>` +
      (unlocked ? '' : `<div class="skin-cost">Unlocks at ${skin.xpCost} best XP</div>`);
    card.prepend(skinPreview(skin, 64, 64, 0, unlocked));
    card.onclick = () => {
      if (!unlocked) { toast('Locked · need ' + skin.xpCost + ' best XP'); return; }
      selectedSkin = skin.id;
      grid.querySelectorAll('.skin-card').forEach(c => c.classList.remove('selected'));
      card.classList.add('selected');
    };
    grid.appendChild(card);
  }
  open('skin-screen');
}

function confirmSkin() {
  state.skin = selectedSkin;
  if (state.profile) {
    state.profile.skin = selectedSkin;
    const saves = getSaves(); if (saves[state.profile.slot]) { saves[state.profile.slot].skin = selectedSkin; writeSaves(saves); }
  }
  close('skin-screen');
  showDiffSelect(null);
}

function showDiffSelect(resumeSave) {
  const unlocked = getUnlockedDiffs();
  const list = $('diff-list'); list.innerHTML = '';
  for (const d of DIFF_CHAIN) {
    const ok = unlocked.includes(d);
    const [label, desc] = DIFF_LABELS[d];
    const idx = DIFF_CHAIN.indexOf(d);
    const prev = DIFF_CHAIN[idx - 1];
    const btn = document.createElement('button');
    btn.className = 'diff-btn' + (ok ? '' : ' locked'); btn.id = 'diff-' + d;
    btn.dataset.action = 'select-diff'; btn.dataset.diff = d;
    btn.style.setProperty('--dc', DIFFICULTY[d].color);
    btn.innerHTML = `<span class="diff-swatch">${idx + 1}</span>` +
      `<span class="diff-main"><span class="diff-label">${label}</span><span class="diff-desc">${desc}</span></span>` +
      (ok ? '<span class="diff-arrow">→</span>' : `<span class="diff-lock">🔒 Beat ${tc(DIFFICULTY[prev].name)}</span>`);
    list.appendChild(btn);
  }
  const banner = $('resume-banner');
  if (resumeSave) {
    $('resume-text').innerHTML = `<b>${escHtml(resumeSave.name)}</b> · Chapter ${resumeSave.currentLevelIndex + 1} · ${resumeSave.xp} XP`;
    banner.style.display = 'flex';
  } else banner.style.display = 'none';
  open('diff-screen');
}

function selectDiff(el) {
  const d = el.dataset.diff;
  if (!getUnlockedDiffs().includes(d)) { toast('Locked · beat the previous difficulty first'); return; }
  close('diff-screen');
  flow.startRun(d);
}

// ── Settings (shared by HUD corner controls and the exit screen) ────────────
export function syncSettingsUI() {
  document.querySelectorAll('.vol-slider').forEach(s => (s.value = audio.volume));
  document.querySelectorAll('.vol-pct').forEach(s => (s.textContent = Math.round(audio.volume * 100) + '%'));
  $('menu-music-btn').classList.toggle('on', audio.music);
  $('menu-sfx-btn').classList.toggle('on', audio.sfx);
  $('music-btn').classList.toggle('off', !audio.music);
  $('sound-btn').classList.toggle('off', !audio.sfx);
}

function toggleMusic() {
  audio.music = !audio.music;
  if (audio.music && state.running) startMusic(state.levelIndex); else stopMusic();
  syncSettingsUI();
}
function toggleSfx() {
  audio.sfx = !audio.sfx;
  if (!audio.sfx) stopMusic(); else if (audio.music && state.running) startMusic(state.levelIndex);
  syncSettingsUI();
}

export function initMenus() {
  registerActions({
    'press-start': showProfiles,
    'profile-back': () => { close('profile-screen'); open('startscreen'); },
    'new-profile': () => { pendingSlot = -1; askName(); },
    'create-profile': createProfile,
    'cancel-profile': () => close('name-modal'),
    'load-profile': loadProfile,
    'delete-profile': deleteProfile,
    'render-slots': renderSlots,
    'delete-all-ask': () => { if (Object.keys(getSaves()).length) $('delete-all-confirm').style.display = 'block'; },
    'delete-all-cancel': () => ($('delete-all-confirm').style.display = 'none'),
    'delete-all': () => { try { localStorage.removeItem('zero-downtime_saves'); } catch { /* */ } state.profile = null; renderSlots(); },
    'confirm-skin': confirmSkin,
    'skin-back': () => { close('skin-screen'); askName(); },
    'select-diff': selectDiff,
    'resume': () => { close('diff-screen'); flow.resumeRun(); },
    'new-run': () => ($('resume-banner').style.display = 'none'),
    'show-exit': () => { syncSettingsUI(); open('confirm-exit'); },
    'hide-exit': () => close('confirm-exit'),
    'exit-to-menu': () => { close('confirm-exit'); flow.exitToMenu(); },
    'toggle-music': toggleMusic,
    'toggle-sfx': toggleSfx,
    'fullscreen': () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch?.(() => {}),
  });
  const input = $('name-input');
  input.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') createProfile(); if (e.key === 'Escape') close('name-modal'); });
  input.addEventListener('input', () => ($('name-char-count').textContent = (12 - input.value.length) + ' left'));
  document.querySelectorAll('.vol-slider').forEach(s => s.addEventListener('input', () => { setVolume(s.value); syncSettingsUI(); }));
  $('start-stats').textContent = `${LEVELS.length} chapters · ${Object.values(QUESTION_BANK).flat().length} incidents · 6 characters`;
  syncSettingsUI();
}
