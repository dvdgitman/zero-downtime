// Concept brief + terminal question screens, answer scoring, timer, items.
import { $, open, close, isOpen, registerActions, toast, streakToast, shake } from './dom.js';
import { state, bus, hasItem, consumeItem, addXP } from '../systems/state.js';
import { DIFFICULTY } from '../data/difficulty.js';
import { linkTerms, escHtml } from '../systems/terms.js';
import { playSound } from '../systems/audio.js';
import { saveGame } from '../systems/save.js';

let pending = null;      // terminal waiting behind the brief
let active = null;       // terminal currently open (choices shuffled)
let answered = false;
let lastOfLevel = false;
const timer = { total: 0, left: 0, id: null, frozen: false };

const diff = () => DIFFICULTY[state.difficulty];
export const terminalOpen = () => isOpen('terminal-overlay');
export const briefOpen = () => isOpen('brief-overlay');

// ── Brief ────────────────────────────────────────────────────────────────────
export function openBriefing(t) {
  if (terminalOpen() || briefOpen()) return;
  if (!t.brief || (!diff().briefs && !hasItem('brief_peek'))) { openTerminal(t); return; }
  pending = t;
  showBrief(t);
  playSound('interact');
}

function showBrief(t) {
  $('brief-title').textContent = t.label;
  $('brief-body').innerHTML =
    `<div class="brief-concept">${linkTerms(t.brief.concept)}</div>` +
    `<div class="brief-text">${linkTerms(t.brief.explain)}</div>` +
    (t.brief.tip ? `<div class="brief-tip"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/></svg><span>${linkTerms(t.brief.tip)}</span></div>` : '');
  open('brief-overlay');
}

function briefToQuestion() {
  close('brief-overlay');
  const t = pending; pending = null;
  if (t) openTerminal(t);
}
function skipBrief() { close('brief-overlay'); pending = null; }

// ── Terminal ─────────────────────────────────────────────────────────────────
function shuffled(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

export function openTerminal(t) {
  if (terminalOpen()) return;
  active = { ...t, choices: shuffled(t.choices) };
  answered = false; lastOfLevel = false;
  const d = diff();
  $('term-title').textContent = `ops@${(state.level?.name.split('—').pop().trim() || 'prod').toLowerCase().replace(/\s+/g, '-')}: ${t.label}`;
  $('term-body').innerHTML = active.lines.map(l => `<div class="term-line term-${l.t}">${linkTerms(l.v)}</div>`).join('') +
    `<div class="term-q">${linkTerms(active.q)}</div>`;
  $('choices-wrap').innerHTML = active.choices.map((ch, i) =>
    `<button class="tchoice" data-action="pick" data-i="${i}"><span class="key">${String.fromCharCode(65 + i)}</span><span>${escHtml(ch.t)}</span></button>`).join('');
  $('term-feedback').style.display = 'none';
  $('term-feedback').className = 'term-feedback';
  $('close-btn').style.display = 'none';
  $('review-brief-btn').style.display = active.brief && (d.reviewBtn || hasItem('brief_peek')) ? 'inline-flex' : 'none';
  open('terminal-overlay');
  playSound('interact');

  // Timer
  let secs = hasItem('no_timer') ? 0 : d.timer;
  if (secs && hasItem('time_extend')) secs += 15;
  startTimer(secs);
  $('freeze-btn').style.display = secs && hasItem('freeze_time') ? 'inline-flex' : 'none';

  // Hints (only on difficulties with hints): Auto Hint strikes one wrong answer
  // straight away; Hint Reveal is a button the player chooses to press.
  hintUsed = false;
  if (d.hints && hasItem('auto_hint')) eliminateOne();
  syncHintBtn();
}

let hintUsed = false;
function syncHintBtn() {
  const n = state.inventory.hint_reveal || 0;
  const show = !!active && diff()?.hints && n > 0 && !hintUsed && !hasItem('auto_hint');
  $('hint-btn').style.display = show ? 'inline-flex' : 'none';
  $('hint-count').textContent = n;
}
function eliminateOne() {
  const wrong = active.choices.map((c, i) => (c.c ? -1 : i))
    .filter(i => i >= 0 && !$('choices-wrap').children[i]?.disabled);
  if (!wrong.length) return;
  const idx = wrong[Math.floor(Math.random() * wrong.length)];
  const btn = $('choices-wrap').children[idx];
  btn.disabled = true; btn.classList.add('eliminated-by-item');
  btn.innerHTML = `<span class="key">${String.fromCharCode(65 + idx)}</span><s>${escHtml(active.choices[idx].t)}</s><span class="tag">Ruled out</span>`;
  hintUsed = true;
}
function useHint() {
  if (!active || hintUsed || !hasItem('hint_reveal')) return;
  eliminateOne(); consumeItem('hint_reveal'); playSound('interact'); syncHintBtn();
}

function startTimer(secs) {
  stopTimer();
  if (!secs) return;
  Object.assign(timer, { total: secs, left: secs, frozen: false });
  const wrap = $('timer-bar-wrap'), bar = $('timer-bar');
  wrap.classList.remove('frozen'); wrap.style.display = 'block';
  bar.style.transition = 'width .1s linear, background .3s';
  bar.style.background = 'var(--accent)'; bar.style.width = '100%';
  timer.id = setInterval(() => {
    if (timer.frozen) return;
    timer.left -= 0.1;
    bar.style.width = Math.max(0, timer.left / timer.total * 100) + '%';
    if (timer.left <= 10) bar.style.background = 'var(--danger)';
    if (timer.left <= 0) { stopTimer(); resolve(-1); }
  }, 100);
}

function stopTimer() {
  clearInterval(timer.id); timer.id = null;
  $('timer-bar-wrap').style.display = 'none';
}

function freezeTime() {
  if (!timer.id || timer.frozen || !hasItem('freeze_time')) return;
  timer.frozen = true; consumeItem('freeze_time');
  $('timer-bar-wrap').classList.add('frozen');
  $('freeze-btn').style.display = 'none';
  playSound('freeze'); toast('❄ Timer frozen');
}

/** i = chosen index, or -1 for a timeout. */
function resolve(i) {
  if (answered || !active) return;
  answered = true;
  const t = active; const ok = i >= 0 && t.choices[i].c;
  [...$('choices-wrap').children].forEach((b, j) => {
    if (t.choices[j].c) b.classList.add('correct'); else if (j === i) b.classList.add('wrong');
    b.disabled = true;
  });
  stopTimer();
  $('freeze-btn').style.display = 'none'; $('hint-btn').style.display = 'none';
  $('review-brief-btn').style.display = 'none';
  $('close-btn').style.display = 'inline-flex';
  const fb = $('term-feedback');
  fb.className = 'term-feedback ' + (ok ? 'ok' : 'bad');
  fb.innerHTML = `<span class="${ok ? 'fb-ok' : 'fb-bad'}"><b>${ok ? 'Correct.' : i < 0 ? "Time's up." : 'Not quite.'}</b> ${linkTerms(ok ? t.ok : t.bad)}</span>`;
  fb.style.display = 'block';
  if (ok) onCorrect(t); else onWrong();
}

function onCorrect(t) {
  playSound('correct');
  bumpStreak();
  let earned = t.xp;
  if (state.multiplier > 1) earned = Math.round(earned * state.multiplier);
  if (hasItem('xp_boost')) earned = Math.round(earned * 1.5);
  if (hasItem('double_xp')) earned *= 2;
  if (hasItem('xp_magnet')) earned += 25;
  addXP(earned);
  toast('+' + earned + ' XP');
  state.answered.add(t.id);
  bus.emit('answered', t.id);
  bus.emit('burst-player', { color: state.level.accentColor, count: 28 });
  lastOfLevel = state.level.terminals.every(x => state.answered.has(x.id));
  if (lastOfLevel) {
    $('term-feedback').insertAdjacentHTML('beforeend',
      `<button id="next-chapter-btn" class="btn btn-primary" data-action="next-chapter">All incidents resolved · next chapter <span class="kbd kbd-sm kbd-on-primary">Enter</span></button>`);
  }
  saveGame();
}

function onWrong() {
  playSound('wrong');
  shake('terminal-box');
  const pen = diff().penalty;
  if (pen > 0) {
    if (hasItem('xp_insurance')) toast('🛡 Insured · no XP lost');
    else if (hasItem('second_chance')) { consumeItem('second_chance'); toast('🔄 Second chance used'); }
    else { addXP(-pen); toast('-' + pen + ' XP'); }
  }
  if (hasItem('marathon') && state.streak > 0) { streakToast('Marathon · streak kept', '#7dd3fc'); }
  else if (hasItem('streak_save') && state.streak > 0) { consumeItem('streak_save'); streakToast('Streak saved', '#f5a524'); }
  else {
    if (state.streak >= 3) streakToast('Streak lost', '#8d90a0');
    state.streak = 0; state.multiplier = 1; bus.emit('streak');
  }
  saveGame();
}

function bumpStreak() {
  state.streak++;
  const s = state.streak;
  if (s === 3) { state.multiplier = 1.5; streakToast('🔥 3 in a row · ×1.5 XP', '#f5a524'); playSound('streak'); }
  else if (s === 5) { state.multiplier = 2; streakToast('⚡ 5 in a row · ×2 XP', '#f2555a'); playSound('streak'); }
  else if (s >= 8) { state.multiplier = 3; streakToast(`🚀 ${s} in a row · ×3 XP`, '#e879f9'); }
  bus.emit('streak');
}

export function closeTerminal() {
  if (!terminalOpen()) return;
  stopTimer();
  close('terminal-overlay');
  const wasLast = lastOfLevel;
  active = null; lastOfLevel = false;
  if (wasLast) bus.emit('level-complete');
}

function reviewBrief() {
  if (!active || answered) return;
  const t = active; stopTimer();
  close('terminal-overlay'); active = null;
  pending = t;
  showBrief(t);
}

/** Keyboard handling while the brief or terminal is up. Returns true if consumed. */
export function handleOverlayKey(e) {
  const k = e.key;
  if (briefOpen()) {
    if (k === ' ' || k === 'Enter') { briefToQuestion(); return true; }
    if (k === 'Escape') { skipBrief(); return true; }
    return true;   // swallow movement keys
  }
  if (terminalOpen()) {
    if (k === 'Escape') { closeTerminal(); return true; }
    if (k === 'Enter' && answered) { closeTerminal(); return true; }
    if (!answered && k.toLowerCase() === 'h') { useHint(); return true; }
    if (!answered) {
      const idx = { a: 0, b: 1, c: 2, d: 3, 1: 0, 2: 1, 3: 2, 4: 3 }[k.toLowerCase()];
      const btn = idx !== undefined && $('choices-wrap').children[idx];
      if (btn && !btn.disabled) resolve(idx);
    }
    return true;
  }
  return false;
}

export function resetTerminalUI() {
  stopTimer(); close('terminal-overlay'); close('brief-overlay');
  active = null; pending = null; lastOfLevel = false;
}

export function initTerminal() {
  registerActions({
    'brief-continue': briefToQuestion,
    'brief-skip': skipBrief,
    'pick': el => resolve(+el.dataset.i),
    'close-terminal': closeTerminal,
    'next-chapter': closeTerminal,
    'review-brief': reviewBrief,
    'freeze-time': freezeTime,
    'use-hint': useHint,
  });
  // Swipe left/right on touch to pick the first/last available answer (v1 feature).
  let sx = 0, sy = 0;
  document.addEventListener('touchstart', e => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
  document.addEventListener('touchend', e => {
    if (!terminalOpen() || answered) return;
    const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
    if (Math.abs(dx) < 40 || Math.abs(dy) > Math.abs(dx)) return;
    const btns = [...$('choices-wrap').children].filter(b => !b.disabled);
    const b = dx < 0 ? btns[0] : btns[btns.length - 1];
    if (b) resolve(+b.dataset.i);
  }, { passive: true });
}
