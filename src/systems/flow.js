// Run lifecycle: start / resume → level → clear → event → shop → next … → win.
import { state, bus, resetRun, hasItem, BASE_SPEED, BOOST_SPEED } from './state.js';
import { saveGame, unlockDiff } from './save.js';
import { startMusic, stopMusic } from './audio.js';
import { LEVELS } from '../data/levels.js';
import { QUESTION_BANK } from '../data/questions.js';
import { DIFF_CHAIN } from '../data/difficulty.js';
import { $, close, setHidden } from '../ui/dom.js';
import { OFFICE_TEMPLATE, mirrorLayout, collidersOf, racksOf, incidentAnchors } from '../art/office.js';
import { resetTerminalUI } from '../ui/terminal.js';
import { showLevelClear, maybeRandomEvent, openShop, showWin, hideDialogue } from '../ui/screens.js';
import { showStart, showProfiles } from '../ui/menus.js';

let scene = null;
// Which part of the run we are in. Every transition checks it, so a late or
// double click / timer can never open the shop twice or skip a level.
let phase = 'menu';   // menu | playing | cleared | between | won
let runId = 0;        // bumped on every start/exit; stale callbacks compare against it

// ── Level generation ─────────────────────────────────────────────────────────
function shuffle(a) { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

/** 1–5 terminals per level, weighted toward 2–4 (same odds as v1). */
function pickQuestions(levelId) {
  const bank = QUESTION_BANK[levelId] || [];
  const weights = [5, 25, 35, 25, 10]; const roll = Math.random() * 100;
  let acc = 0, count = 1;
  for (let i = 0; i < weights.length; i++) { acc += weights[i]; if (roll < acc) { count = i + 1; break; } }
  return shuffle(bank).slice(0, Math.min(count, bank.length));
}

const SPREAD = [{ x: 300, y: 240 }, { x: 650, y: 130 }, { x: 130, y: 160 }, { x: 500, y: 320 }, { x: 160, y: 300 }];
const hit = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
const grow = (r, m) => ({ x: r.x - m, y: r.y - m, w: r.w + 2 * m, h: r.h + 2 * m });

/** v1 used fixed spots that sometimes sat inside desks or walls; nudge to the nearest free spot. */
function placeTerminals(layout, n) {
  const blockers = [
    ...layout.walls, ...layout.propColliders,
    ...layout.props.racks.map(r => ({ x: r.x, y: r.y, w: 32, h: 18 })),
    ...layout.npcs.map(c => ({ x: c.x - 6, y: c.y - 16, w: 28, h: 48 })),
    { x: layout.playerStart.x - 10, y: layout.playerStart.y - 10, w: 40, h: 48 },
  ].map(r => grow(r, 10));
  const placed = [];
  const free = (x, y) => {
    const r = { x: x - 4, y: y - 18, w: 28, h: 42 };            // box + "!" label above it
    return x >= 44 && x <= 732 && y >= 52 && y <= 390 && !blockers.some(b => hit(r, b)) && !placed.some(p => hit(r, grow(p, 24)));
  };
  for (let i = 0; i < n; i++) {
    const s = SPREAD[i % SPREAD.length]; let spot = null;
    for (let rad = 0; rad <= 240 && !spot; rad += 12) {
      for (let a = 0; a < 16 && !spot; a++) {
        const x = Math.round(s.x + Math.cos(a / 16 * Math.PI * 2) * rad), y = Math.round(s.y + Math.sin(a / 16 * Math.PI * 2) * rad);
        if (free(x, y)) spot = { x, y };
        if (rad === 0) break;
      }
    }
    spot = spot || { ...s };
    placed.push({ x: spot.x - 4, y: spot.y - 18, w: 28, h: 42 });
    placed[i].pos = spot;
  }
  return placed.map(p => p.pos);
}

/** Broken equipment for this chapter: mostly desk PCs, at most one server rack, spread out. */
function pickAnchors(anchors, n) {
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const desks = shuffle(anchors.filter(a => a.kind === 'desk'));
  const racks = shuffle(anchors.filter(a => a.kind === 'rack'));
  const pool = Math.random() < 0.6 && racks.length ? [racks[0], ...desks] : desks;
  const out = [];
  for (const a of pool) {
    if (out.length >= n) break;
    if (out.some(o => Math.abs(o.x - a.x) < 40 && Math.abs(o.y - a.y) < 30)) continue;   // no two side by side
    out.push(a);
  }
  for (const a of pool) if (out.length < n && !out.includes(a)) out.push(a);
  return out;
}

function makeLevel(idx) {
  const base = LEVELS[idx];
  const office = base.id % 2 === 0 ? mirrorLayout(OFFICE_TEMPLATE) : OFFICE_TEMPLATE;
  const onEdge = w => w.x <= 0 || w.y <= 0 || w.x + w.w >= 800 || w.y + w.h >= 520;
  const layout = {
    ...base, office,
    walls: base.walls.filter(onEdge),
    props: { racks: racksOf(office), desks: [], cable: false },
    propColliders: collidersOf(office),
    npcs: base.npcs.map((n, i) => ({ ...n, ...office.npcSlots[i % office.npcSlots.length] })),
    playerStart: office.playerStart,
  };
  const qs = pickQuestions(layout.id);
  const spots = pickAnchors(incidentAnchors(office), qs.length);
  return { ...layout, terminals: qs.map((q, i) => ({ ...q, id: `L${layout.id}_${i}`, ...spots[i] })) };
}

// ── Lifecycle ────────────────────────────────────────────────────────────────
function showGameChrome(on) {
  const touch = document.documentElement.classList.contains('touch');
  setHidden('hud-overlay', !on); setHidden('sound-btn', !on); setHidden('music-panel', !on);
  setHidden('controls-hint', !on || touch);
  $('touch-controls').style.display = on && touch ? 'block' : 'none';
}

function beginLevel(idx) {
  phase = 'playing';
  ['levelclear', 'shop-screen', 'event-overlay', 'winscreen'].forEach(close);
  state.levelIndex = idx;
  state.level = makeLevel(idx);
  state.level.terminals.forEach(t => state.answered.delete(t.id));
  state.speed = hasItem('speed_boost') ? BOOST_SPEED : BASE_SPEED;
  state.running = true;
  resetTerminalUI(); hideDialogue();
  showGameChrome(true);
  scene.buildLevel(state.level);
  bus.emit('level');
  saveGame();
  startMusic(idx);
}

export function startRun(difficulty) {
  runId++;
  resetRun();
  state.difficulty = difficulty;
  beginLevel(0);
}

export const resumeRun = () => { runId++; beginLevel(state.levelIndex); };

function onLevelComplete() {
  if (phase !== 'playing') return;
  phase = 'cleared';
  showLevelClear();
}

function leaveLevel() {
  if (phase !== 'cleared') return;
  phase = 'between';
  state.running = false;
  const id = runId;
  scene.fadeOut(() => { if (id === runId && phase === 'between') maybeRandomEvent(() => id === runId && openShop()); });
}

function afterShop() {
  if (phase !== 'between') return;
  if (state.levelIndex >= LEVELS.length - 1) {
    phase = 'won';
    const next = DIFF_CHAIN[DIFF_CHAIN.indexOf(state.difficulty) + 1];
    const unlocked = next && unlockDiff(next) ? next : null;
    saveGame();
    showWin(unlocked);
  } else beginLevel(state.levelIndex + 1);
}

export function exitToMenu() {
  if (state.running || state.level) saveGame();
  phase = 'menu'; runId++;
  stopMusic();
  resetTerminalUI(); hideDialogue();
  ['levelclear', 'shop-screen', 'event-overlay', 'winscreen', 'confirm-exit'].forEach(close);
  state.running = false;
  scene.clearLevel();
  state.profile = null;
  resetRun();
  showGameChrome(false);
  showStart();
}

function restart() {
  phase = 'menu'; runId++;
  resetRun();
  saveGame();
  state.running = false;
  scene.clearLevel();
  showGameChrome(false);
  showProfiles();
}

export function initFlow(worldScene) {
  scene = worldScene;
  bus.on('level-complete', onLevelComplete);
  bus.on('leave-level', leaveLevel);
  return { startRun, resumeRun, exitToMenu, afterShop, restart };
}
