// Keyboard + touch input. Kept on the DOM (not Phaser's keyboard plugin) so
// text fields keep working and overlay screens can take keys first.
import { handleOverlayKey } from '../ui/terminal.js';

const held = new Set();
const touch = { up: false, down: false, left: false, right: false };
const handlers = { interact: () => {}, shoot: () => {} };
export const onAction = (name, fn) => (handlers[name] = fn);

const DIRS = {
  left: ['ArrowLeft', 'a', 'A'], right: ['ArrowRight', 'd', 'D'],
  up: ['ArrowUp', 'w', 'W'], down: ['ArrowDown', 's', 'S'],
};

export function dirHeld(dir) { return touch[dir] || DIRS[dir].some(k => held.has(k)); }
export const anyDirHeld = () => Object.keys(DIRS).some(dirHeld);
export function releaseAll() { held.clear(); Object.keys(touch).forEach(k => (touch[k] = false)); }

export function initInput() {
  document.addEventListener('keydown', e => {
    if (e.target instanceof HTMLInputElement) return;
    if (handleOverlayKey(e)) { releaseAll(); e.preventDefault(); return; }
    held.add(e.key);
    if (e.key === 'e' || e.key === 'E') handlers.interact();
    if (e.key === 'f' || e.key === 'F' || e.key === ' ') handlers.shoot();
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) e.preventDefault();
  });
  document.addEventListener('keyup', e => held.delete(e.key));
  window.addEventListener('blur', releaseAll);

  document.querySelectorAll('.dpad-btn').forEach(btn => {
    const d = btn.dataset.dir;
    const on = e => { e.preventDefault(); touch[d] = true; };
    const off = e => { e.preventDefault(); touch[d] = false; };
    btn.addEventListener('touchstart', on, { passive: false });
    btn.addEventListener('touchend', off, { passive: false });
    btn.addEventListener('touchcancel', off, { passive: false });
    btn.addEventListener('mousedown', on); btn.addEventListener('mouseup', off); btn.addEventListener('mouseleave', off);
  });
  const act = document.getElementById('touch-interact');
  act.addEventListener('touchstart', e => { e.preventDefault(); handlers.interact(); }, { passive: false });
  act.addEventListener('click', () => handlers.interact());
}
