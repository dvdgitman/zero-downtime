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
  easy: ['🟢  JUNIOR DEV', 'No timer · Hints shown · No XP penalty'],
  medium: ['🟡  SENIOR DEV', '45s timer · No hints · -10 XP on wrong'],
  hard: ['🔴  STAFF ENG', '25s timer · No hints · No briefs · -25 XP on wrong'],
  expert: ['🟣  PRINCIPAL ENG', '15s timer · No hints · No briefs · -40 XP on wrong'],
  insane: ['🔥  CTO MODE', '10s timer · No hints · No briefs · -60 XP on wrong'],
};

let pendingSlot = -1;
let selectedSkin = 'hacker';

export function showStart() { close('profile-screen'); open('startscreen'); }

export function showProfiles() {
  stopMusic();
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
      const dc = DIFFICULTY[s.difficulty || 'easy']?.color || '#00e5a0';
      const skin = getSkinDef(s.skin || 'hacker');
      div.innerHTML = `
        <div class="slot-info">
          <div class="slot-name">${escHtml(s.name)} <span style="font-family:'Share Tech Mono',monospace;font-size:9px;color:#00e5a060;">[${skin.name}]</span>
            <span class="slot-badge" style="background:${dc}20;color:${dc};border:1px solid ${dc}40">${escHtml((s.difficulty || 'easy').toUpperCase())}</span></div>
          <div class="slot-detail">⚡ ${s.xp} XP &nbsp;·&nbsp; LVL ${(s.currentLevelIndex || 0) + 1}/${LEVELS.length} &nbsp;·&nbsp; 🏆 Best: ${s.bestXP || 0} XP<br>Last played: ${escHtml(s.lastPlayed || 'Never')}</div>
        </div>
        <div class="slot-actions">
          <button class="slot-btn load" data-action="load-profile" data-slot="${i}">▶ LOAD</button>
          <button class="slot-btn del" data-action="delete-profile" data-slot="${i}">✕ DEL</button>
        </div>`;
      div.prepend(skinPreview(skin, 32, 38, 4));
    } else {
      div.innerHTML = `<div class="slot-icon">＋</div><div class="slot-info"><div class="slot-name" style="color:#555">EMPTY SLOT ${i + 1}</div><div class="slot-detail" style="color:#333;">No save data</div></div>`;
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
    row.innerHTML = `<div style="display:flex;align-items:center;gap:12px;width:100%;padding:2px 0;">
      <span style="font-family:'Press Start 2P',monospace;font-size:7px;color:#ff4d6d;flex:1;">DELETE THIS SAVE?</span>
      <button data-action="delete-profile" data-slot="${slot}" style="font-family:'Press Start 2P',monospace;font-size:7px;background:#ff4d6d20;border:1px solid #ff4d6d;color:#ff4d6d;padding:6px 12px;cursor:pointer;">YES DELETE</button>
      <button data-action="render-slots" style="font-family:'Press Start 2P',monospace;font-size:7px;background:transparent;border:1px solid #ffffff20;color:#ffffff50;padding:6px 10px;cursor:pointer;">CANCEL</button></div>`;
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
    card.className = 'skin-card' + (skin.id === selectedSkin ? ' selected' : '');
    card.style.opacity = unlocked ? '1' : '0.5';
    card.innerHTML = `<span class="skin-check">✓</span><div class="skin-name">${skin.name}</div><div class="skin-desc">${skin.desc}</div>` +
      (unlocked ? '' : `<div style="font-family:'Share Tech Mono',monospace;font-size:9px;color:#ffb347;margin-top:2px;">${skin.xpCost} XP</div>`);
    card.prepend(skinPreview(skin, 40, 48, 10, unlocked));
    card.onclick = () => {
      if (!unlocked) { toast('🔒 Need ' + skin.xpCost + ' best XP'); return; }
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
    const prev = DIFF_CHAIN[DIFF_CHAIN.indexOf(d) - 1];
    const btn = document.createElement('button');
    btn.className = 'diff-btn'; btn.id = 'diff-' + d;
    btn.dataset.action = 'select-diff'; btn.dataset.diff = d;
    btn.style.opacity = ok ? '1' : '0.35'; btn.style.cursor = ok ? 'pointer' : 'not-allowed';
    btn.innerHTML = `<span class="diff-label">${label}</span><span class="diff-desc">${desc}</span>` +
      (ok ? '' : `<span class="diff-lock" style="font-family:'Share Tech Mono',monospace;font-size:9px;color:#ffffff30;display:block;margin-top:4px;">🔒 Beat ${DIFFICULTY[prev].name} first</span>`);
    list.appendChild(btn);
  }
  const banner = $('resume-banner');
  if (resumeSave) {
    $('resume-text').innerHTML = `Resuming <b>${escHtml(resumeSave.name)}</b><br>LVL ${resumeSave.currentLevelIndex + 1} · ⚡${resumeSave.xp} XP`;
    banner.style.display = 'block';
  } else banner.style.display = 'none';
  open('diff-screen');
}

function selectDiff(el) {
  const d = el.dataset.diff;
  if (!getUnlockedDiffs().includes(d)) { toast('🔒 Beat previous difficulty first'); return; }
  close('diff-screen');
  flow.startRun(d);
}

// ── Settings (shared by HUD corner controls and the exit screen) ────────────
export function syncSettingsUI() {
  document.querySelectorAll('.vol-slider').forEach(s => (s.value = audio.volume));
  document.querySelectorAll('.vol-pct').forEach(s => (s.textContent = Math.round(audio.volume * 100) + '%'));
  $('menu-music-btn').textContent = audio.music ? 'ON' : 'OFF';
  $('menu-sfx-btn').textContent = audio.sfx ? 'ON' : 'OFF';
  $('music-btn').style.opacity = audio.music ? '1' : '0.4';
  $('sound-btn').style.opacity = audio.sfx ? '1' : '0.4';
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
  $('start-stats').textContent = `${LEVELS.length} Levels · ${Object.values(QUESTION_BANK).flat().length} Challenges`;
  syncSettingsUI();
}
