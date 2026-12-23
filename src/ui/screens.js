// Between-level screens: level clear, random event, shop, win. Plus NPC dialogue.
import { $, open, close, registerActions, toast, skinPreview } from './dom.js';
import { state, bus, hasItem, addXP, isEasterEgg, isEasterEgg2 } from '../systems/state.js';
import { SHOP_ITEMS } from '../data/shop.js';
import { DIFFICULTY } from '../data/difficulty.js';
import { NPC_DIALOGUE } from '../data/dialogue.js';
import { SKINS } from '../art/characters.js';
import { playSound, playUwuVoice } from '../systems/audio.js';
import { getSaves, updateProfileField, getLeaderboard, saveScore } from '../systems/save.js';
import { escHtml } from '../systems/terms.js';
import { LEVELS } from '../data/levels.js';
import { chapterTitle, diffTitle } from './hud.js';

const flow = {};           // filled by main.js: { afterShop, restart }
export const bindFlow = f => Object.assign(flow, f);

// ── Level clear ──────────────────────────────────────────────────────────────
export function showLevelClear() {
  $('lc-title').textContent = chapterTitle(state.level) + ' cleared';
  $('lc-sub').textContent = `Chapter ${state.levelIndex + 1} of ${LEVELS.length} · every incident resolved.`;
  $('lc-xp').textContent = state.xp.toLocaleString();
  $('next-level-btn').textContent = state.levelIndex >= LEVELS.length - 1 ? 'Finish run →' : 'Visit shop →';
  open('levelclear');
  playSound('levelup');
  bus.emit('celebrate', state.level.accentColor);
}

// ── Random events (60% chance between levels) ────────────────────────────────
const RANDOM_EVENTS = [
  { icon: '🔥', title: 'Server on fire', desc: 'A rack overheated. −20 XP.', xp: -20 },
  { icon: '🚨', title: 'Prod outage', desc: 'PagerDuty fired at 3 a.m. −15 XP.', xp: -15 },
  { icon: '☕', title: 'Free coffee', desc: 'Someone left a fresh pot. +15 XP focus boost.', xp: 15 },
  { icon: '👀', title: 'Surprise PR review', desc: 'Your PR got approved on the first try. +20 XP.', xp: 20 },
  { icon: '💾', title: 'Disk full', desc: '/var/log exploded. −10 XP.', xp: -10 },
  { icon: '⚡', title: '100% cache hit rate', desc: 'Everything is cached. +25 XP.', xp: 25, sound: 'streak' },
];
let afterEvent = null;
export function maybeRandomEvent(cb) {
  if (Math.random() > 0.6) { cb(); return; }
  const ev = RANDOM_EVENTS[Math.floor(Math.random() * RANDOM_EVENTS.length)];
  $('event-icon').textContent = ev.icon; $('event-title').textContent = ev.title; $('event-desc').textContent = ev.desc;
  open('event-overlay');
  addXP(ev.xp);
  toast(`${ev.xp > 0 ? '+' : ''}${ev.xp} XP`);
  playSound(ev.sound || (ev.xp > 0 ? 'correct' : 'wrong'));
  afterEvent = cb;
}

// ── Shop ─────────────────────────────────────────────────────────────────────
const ACRONYMS = { XP: 'XP' };
export const itemName = n => n.split(' ').map(w => ACRONYMS[w] || w[0] + w.slice(1).toLowerCase()).join(' ');
const CHAPTER_LONG = ['xp_boost', 'time_extend', 'speed_boost', 'brief_peek', 'xp_insurance'];

/** Why an item would do nothing on this difficulty (null = useful). */
function uselessReason(item, d) {
  if (['hint_reveal', 'auto_hint'].includes(item.id) && !d.hints) return 'No hints on this difficulty';
  if (['time_extend', 'freeze_time', 'no_timer'].includes(item.id) && !d.timer) return 'No timer on this difficulty';
  if (['second_chance', 'xp_insurance'].includes(item.id) && !d.penalty) return 'No XP penalty on this difficulty';
  if (item.id === 'brief_peek' && d.briefs) return 'Briefs already shown';
  return null;
}

export function openShop() {
  // Chapter-long items bought for the chapter we just finished expire now.
  // (v1 expired them on level load, i.e. right after you bought them.)
  SHOP_ITEMS.filter(i => !i.once).forEach(i => delete state.inventory[i.id]);
  bus.emit('inventory');
  buildShop();
  open('shop-screen', 'flex');
  $('shop-screen').scrollTop = 0;
}

const isSkinUnlocked = skin => !skin.xpCost || Math.max(state.xp, state.profile ? getSaves()[state.profile.slot]?.bestXP || 0 : 0) >= skin.xpCost;
export { isSkinUnlocked };

function buildShop() {
  $('shop-xp-val').textContent = state.xp;
  const d = DIFFICULTY[state.difficulty];

  const skins = $('shop-grid-skins'); skins.innerHTML = '';
  for (const skin of SKINS) {
    const unlocked = isSkinUnlocked(skin), equipped = state.skin === skin.id;
    const card = document.createElement('div');
    card.className = 'skin-card mini-skin' + (equipped ? ' equipped' : '') + (unlocked ? '' : ' locked');
    card.appendChild(skinPreview(skin, 52, 52, 0, unlocked, state.level?.accentColor));
    card.insertAdjacentHTML('beforeend',
      `<div class="skin-name">${skin.name}</div>` +
      `<div class="skin-desc" style="${equipped ? 'color:var(--accent)' : unlocked ? '' : 'color:var(--warn)'}">${equipped ? 'Equipped' : unlocked ? 'Equip' : skin.xpCost + ' best XP'}</div>`);
    if (unlocked && !equipped) card.onclick = () => {
      state.skin = skin.id; updateProfileField('skin', skin.id); bus.emit('skin');
      buildShop(); toast('Now playing as ' + skin.name);
    };
    skins.appendChild(card);
  }

  const noPowerups = !d.briefs;   // Staff and above
  $('shop-nopowerups-msg').style.display = noPowerups ? 'block' : 'none';
  $('shop-section-powerups-title').style.display = noPowerups ? 'none' : '';
  $('shop-grid-powerups').parentElement.style.display = noPowerups ? 'none' : '';

  for (const section of ['gameplay', 'powerups']) {
    const grid = $('shop-grid-' + section); grid.innerHTML = '';
    if (section === 'powerups' && noPowerups) continue;
    for (const item of SHOP_ITEMS.filter(i => i.section === section)) {
      // Permanent and chapter-long items can only be held once; per-use ones stack.
      const owned = (item.once || CHAPTER_LONG.includes(item.id)) && hasItem(item.id);
      const count = !owned ? state.inventory[item.id] || 0 : 0;
      const why = uselessReason(item, d);
      const afford = state.xp >= item.cost;
      const div = document.createElement('div');
      div.className = 'shop-item' + (owned ? ' owned' : '') + (why ? ' unavailable' : !afford && !owned ? ' cant-afford' : '');
      div.innerHTML = `<div class="item-top"><div class="item-icon">${item.icon}</div>` +
        (owned ? '<span class="item-owned-badge">Owned</span>' : count ? `<span class="item-active-badge">×${count} held</span>` : '') + '</div>' +
        `<div class="item-name">${itemName(item.name)}</div><div class="item-desc">${item.desc}</div>` +
        `<div class="item-cost ${owned ? 'free' : ''}">${owned ? 'Active' : item.cost + ' XP'}</div>` +
        (why ? `<div class="item-why">${why}</div>` : '');
      if (!owned && !why && afford) div.onclick = () => buy(item);
      grid.appendChild(div);
    }
  }
}

function buy(item) {
  if (state.xp < item.cost) return;
  addXP(-item.cost);
  state.inventory[item.id] = (state.inventory[item.id] || 0) + 1;
  bus.emit('inventory');
  toast(`-${item.cost} XP · ${itemName(item.name)}`);
  playSound('interact');
  buildShop();
}

// ── Win + leaderboard ────────────────────────────────────────────────────────
export function showWin(newUnlock) {
  if (newUnlock) setTimeout(() => toast('Unlocked ' + diffTitle(DIFFICULTY[newUnlock]) + ' difficulty'), 1200);
  $('win-xp').textContent = state.xp.toLocaleString();
  $('lb-submit-area').style.display = 'flex';
  $('lb-submitted').style.display = 'none';
  $('lb-name-input').value = state.profile?.name || '';
  renderLeaderboard();
  open('winscreen');
  playSound('levelup');
}

function renderLeaderboard() {
  const lb = getLeaderboard(); const el = $('lb-list');
  if (!lb.length) { el.innerHTML = `<div class="lb-empty">No scores yet. Be the first.</div>`; return; }
  el.innerHTML = lb.map((e, i) => `<div class="lb-row"><span class="lb-rank">${i + 1}</span>` +
    `<span class="lb-name">${escHtml(e.name)}</span><span class="lb-score">${e.score}</span>` +
    `<span class="lb-diff">${escHtml(e.diff || '')}</span></div>`).join('');
}

function submitScore() {
  const name = $('lb-name-input').value.trim().slice(0, 16) || 'Anonymous';
  saveScore(name, state.xp, DIFFICULTY[state.difficulty].name);
  $('lb-submit-area').style.display = 'none';
  $('lb-submitted').style.display = 'block';
  renderLeaderboard();
}

// ── NPC dialogue ─────────────────────────────────────────────────────────────
let dialogueTimer = null;
export function openDialogue(npc) {
  const egg1 = isEasterEgg(), egg2 = isEasterEgg2();
  if (egg1) { playSound('uwu'); playUwuVoice(); }
  const lines = egg2 ? ['OOGA BOOGA', 'OOGA OOGA BOOGA', 'BOOGA BOOGA!!', 'OOGA!', 'BOOGA OOGA BOOGA!']
    : egg1 ? ["Oniichan...\n(ʘᗩʘ')", 'Yamate kudasai~ uwu', 'Oniichan yamate!! 🌸', 'H-hewwo senpai... (≧◡≦)', 'uwu nani kore...']
      : NPC_DIALOGUE[npc.label] || ['...', 'I have nothing to say.'];
  const name = $('npc-dialogue-name');
  name.textContent = egg2 ? 'Ebola' : egg1 ? 'little girl' : npc.label;
  name.style.color = egg2 ? '#f2555a' : npc.color;
  $('npc-dialogue-text').textContent = lines[Math.floor(Math.random() * lines.length)];
  const box = $('npc-dialogue'); box.style.display = 'block'; box.style.borderColor = npc.color + '55';
  playSound('interact');
  clearTimeout(dialogueTimer);
  dialogueTimer = setTimeout(() => (box.style.display = 'none'), egg1 ? 7000 : egg2 ? 5000 : 9000);
}
export function hideDialogue() { clearTimeout(dialogueTimer); $('npc-dialogue').style.display = 'none'; }

export function initScreens() {
  registerActions({
    'level-clear-next': () => { close('levelclear'); bus.emit('leave-level'); },
    'event-ok': () => { close('event-overlay'); const cb = afterEvent; afterEvent = null; cb && cb(); },
    'shop-continue': () => { close('shop-screen'); flow.afterShop(); },
    'submit-score': submitScore,
    'restart': () => { close('winscreen'); flow.restart(); },
  });
  $('lb-name-input').addEventListener('keydown', e => { if (e.key === 'Enter') submitScore(); e.stopPropagation(); });
}
