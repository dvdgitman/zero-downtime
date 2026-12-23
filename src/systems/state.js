// Single source of truth for the current run, plus a tiny event bus so the
// DOM UI and the Phaser scene can react to changes instead of polling.

const listeners = new Map();
export const bus = {
  on(evt, fn) {
    if (!listeners.has(evt)) listeners.set(evt, new Set());
    listeners.get(evt).add(fn);
    return () => listeners.get(evt).delete(fn);
  },
  emit(evt, payload) {
    const set = listeners.get(evt);
    if (set) for (const fn of [...set]) fn(payload);
  },
};

export const BASE_SPEED = 2.2;   // px per 60fps frame, same as v1
export const BOOST_SPEED = 3.5;

export const state = {
  profile: null,          // save record of the active profile
  skin: 'hacker',
  difficulty: 'easy',
  levelIndex: 0,
  level: null,            // runtime level: layout + generated terminals
  xp: 0,
  answered: new Set(),    // terminal ids solved this run
  inventory: {},          // item id -> count
  streak: 0,
  multiplier: 1,
  running: false,         // true while a level is being played
  speed: BASE_SPEED,
};

export function resetRun() {
  state.levelIndex = 0;
  state.level = null;
  state.xp = 0;
  state.answered = new Set();
  state.inventory = {};
  state.streak = 0;
  state.multiplier = 1;
  state.speed = BASE_SPEED;
}

export function addXP(delta) {
  state.xp = Math.max(0, state.xp + delta);
  bus.emit('xp', state.xp);
}

export const hasItem = id => !!state.inventory[id];

export function consumeItem(id) {
  if (!state.inventory[id]) return;
  state.inventory[id] -= 1;
  if (state.inventory[id] <= 0) delete state.inventory[id];
  bus.emit('inventory');
}

const EASTER_EGG_NAMES = ['david', 'lidor', 'gay', 'ilikeboys'];
const EASTER_EGG2_NAMES = ['dima'];
const profileName = () => (state.profile?.name || '').toLowerCase().trim();
export const isEasterEgg = () => EASTER_EGG_NAMES.some(n => profileName().includes(n));
export const isEasterEgg2 = () => EASTER_EGG2_NAMES.some(n => profileName().includes(n));
