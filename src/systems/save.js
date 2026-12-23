// localStorage persistence. Keys are the same as v1 so existing players keep
// their profiles, unlocked difficulties, leaderboard and volume.
import { state } from './state.js';

export const MAX_SLOTS = 3;
const SAVE_KEY = 'zero-downtime_saves';
const DIFF_UNLOCK_KEY = 'zerodowntime_diffUnlocks';
const LB_KEY = 'zero-downtime_lb';
const VOL_KEY = 'zero-downtime_vol';

const read = (key, fallback) => {
  try { const v = localStorage.getItem(key); return v === null ? fallback : JSON.parse(v); }
  catch { return fallback; }
};
const write = (key, val) => { try { localStorage.setItem(key, JSON.stringify(val)); } catch { /* storage full or blocked */ } };

export const getSaves = () => read(SAVE_KEY, {});
export const writeSaves = saves => write(SAVE_KEY, saves);

/** Persist the active profile with the current run state. */
export function saveGame() {
  if (!state.profile) return;
  const saves = getSaves();
  const prev = saves[state.profile.slot] || {};
  saves[state.profile.slot] = {
    name: state.profile.name,
    slot: state.profile.slot,
    xp: state.xp,
    currentLevelIndex: state.levelIndex,
    difficulty: state.difficulty,
    inventory: { ...state.inventory },
    answeredTerminals: [...state.answered],
    streak: state.streak,
    bestXP: Math.max(state.xp, prev.bestXP || 0),
    levelsCleared: state.levelIndex,
    lastPlayed: new Date().toLocaleDateString(),
    totalPlays: prev.totalPlays || 0,
    skin: state.skin,                     // v1 always wrote 'hacker' here
  };
  writeSaves(saves);
  state.profile = saves[state.profile.slot];
  const ind = document.getElementById('save-indicator');
  if (ind) { ind.style.opacity = '1'; setTimeout(() => (ind.style.opacity = '0'), 1600); }
}

export function updateProfileField(field, value) {
  if (!state.profile) return;
  state.profile[field] = value;
  const saves = getSaves();
  if (saves[state.profile.slot]) { saves[state.profile.slot][field] = value; writeSaves(saves); }
}

export const getUnlockedDiffs = () => read(DIFF_UNLOCK_KEY, ['easy']);
export function unlockDiff(d) {
  const u = getUnlockedDiffs();
  if (u.includes(d)) return false;
  u.push(d); write(DIFF_UNLOCK_KEY, u);
  return true;
}

export const getLeaderboard = () => read(LB_KEY, []);
export function saveScore(name, score, diff) {
  const lb = getLeaderboard();
  lb.push({ name, score, diff, date: new Date().toLocaleDateString() });
  lb.sort((a, b) => b.score - a.score);
  lb.splice(10);
  write(LB_KEY, lb);
}

export const getVolume = () => { const v = parseFloat(read(VOL_KEY, 0.15)); return Number.isFinite(v) ? v : 0.15; };
export const setVolumePref = v => write(VOL_KEY, v);
