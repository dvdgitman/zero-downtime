// Zero Downtime v2 — entry point. Phaser draws the world; DOM overlays hold the UI.
import Phaser from 'phaser';
import './styles.css';
import './liquid.css';
import { WorldScene, WORLD_W, WORLD_H } from './scenes/WorldScene.js';
import { initInput } from './systems/input.js';
import { initTermTooltips } from './systems/terms.js';
import { initFlow } from './systems/flow.js';
import { initHUD } from './ui/hud.js';
import { initTerminal, openBriefing } from './ui/terminal.js';
import { state } from './systems/state.js';
import { audio } from './systems/audio.js';
import { initScreens, bindFlow as bindScreens } from './ui/screens.js';
import { initMenus, bindFlow as bindMenus } from './ui/menus.js';
import { $, close } from './ui/dom.js';

// roundRect for iOS Safari < 15.4
if (!CanvasRenderingContext2D.prototype.roundRect) {
  CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h, r) {
    this.moveTo(x + r, y); this.arcTo(x + w, y, x + w, y + h, r); this.arcTo(x + w, y + h, x, y + h, r);
    this.arcTo(x, y + h, x, y, r); this.arcTo(x, y, x + w, y, r); this.closePath();
  };
}

// Render at 2× the logical size so text and sprites stay crisp when scaled up.
const RES = 2;
let game = null;

// The UI box (#gc) always fills the window. It is laid out in "logical px"
// and scaled by `k`; the 800×520 world sits inside it. On big screens the
// world fits whole and is centred; on short screens (phones in landscape) we
// keep the UI readable (k ≥ ~1) and scroll the world to follow the player.
const view = { k: 1, lw: WORLD_W, lh: WORLD_H, scroll: false, ox: 0, oy: 0 };
const isTouch = /[?&]touch\b/.test(location.search) || matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;

function rescale() {
  const vp = window.visualViewport;
  const ww = vp ? vp.width : innerWidth, wh = vp ? vp.height : innerHeight;
  const fit = Math.min(ww / WORLD_W, wh / WORLD_H);
  // Touch: keep at least ~400 logical px on the short side so text stays readable.
  const k = isTouch ? Math.max(fit, Math.min(ww, wh) / 400) : fit;
  Object.assign(view, { k, lw: ww / k, lh: wh / k });
  view.scroll = isTouch || view.lw < WORLD_W - 1 || view.lh < WORLD_H - 1;
  const gs = $('game-scale');
  gs.style.width = `${view.lw}px`; gs.style.height = `${view.lh}px`;
  gs.style.transform = `scale(${k})`;
  document.documentElement.classList.toggle('touch', isTouch);
  document.documentElement.classList.toggle('portrait', isTouch && wh > ww);
  placeWorld(true);
}

/** Centre the world, or keep the player in view when it doesn't fit.
 *  Portrait phones also zoom the world in to fill the band between the HUD
 *  (top) and the touch controls (bottom). */
const CONTENT = { x0: 26, x1: 774, y0: 26, y1: 466 };   // the office, without the empty margin
function placeWorld(force) {
  const portrait = document.documentElement.classList.contains('portrait');
  let ox = (view.lw - WORLD_W) / 2, oy = (view.lh - WORLD_H) / 2, z = 1;
  if (view.scroll || portrait) {
    const top = portrait ? 96 : 0, bot = portrait ? view.lh - 190 : view.lh;
    z = portrait ? Math.max(1, Math.min(1.6, (bot - top) / (CONTENT.y1 - CONTENT.y0))) : 1;
    const sc = window.__zd?.scene;
    const p = sc?.body && state.running ? { x: sc.body.x, y: sc.body.y } : { x: WORLD_W / 2, y: WORLD_H / 2 };
    const axis = (start, avail, c0, c1, pos) => {
      const span = (c1 - c0) * z;
      if (span <= avail) return start + (avail - span) / 2 - c0 * z;
      return Math.min(start - c0 * z, Math.max(start + avail - c1 * z, start + avail / 2 - pos * z));
    };
    ox = axis(0, view.lw, CONTENT.x0, CONTENT.x1, p.x);
    oy = axis(top, bot - top, CONTENT.y0, CONTENT.y1, p.y);
  }
  ox = Math.round(ox * 2) / 2; oy = Math.round(oy * 2) / 2;
  if (!force && ox === view.ox && oy === view.oy && z === view.z) return;
  Object.assign(view, { ox, oy, z });
  $('phaser-root').style.transform = `translate(${ox}px, ${oy}px) scale(${z})`;
  game?.scale.updateBounds();
}
(function follow() { if (view.scroll) placeWorld(false); requestAnimationFrame(follow); })();
window.addEventListener('resize', rescale);
window.visualViewport?.addEventListener('resize', rescale);
document.addEventListener('fullscreenchange', rescale);

async function boot() {
  rescale();
  if (!document.fullscreenEnabled && !document.webkitFullscreenEnabled) $('fullscreen-btn')?.remove();   // iPhone Safari
  // Phaser text needs the web fonts loaded before it renders; don't wait forever offline.
  await Promise.race([
    Promise.all([document.fonts.load('600 8px Inter'), document.fonts.load('700 8px Inter'), document.fonts.load('10px "JetBrains Mono"')]),
    new Promise(r => setTimeout(r, 2500)),
  ]).catch(() => {});

  initInput(); initTermTooltips(); initHUD(); initTerminal(); initScreens(); initMenus();

  game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'phaser-root',
    width: WORLD_W * RES,
    height: WORLD_H * RES,
    backgroundColor: '#dfe3ea',
    scale: { mode: Phaser.Scale.NONE, zoom: 1 / RES },
    physics: { default: 'arcade', arcade: { debug: false } },
    input: { keyboard: false },
    render: { antialias: true, roundPixels: false },
    banner: false,
    scene: [WorldScene],
  });
  game.events.once('world-ready', scene => {
    const flow = initFlow(scene);
    bindScreens(flow); bindMenus(flow);
    close('loading');
    rescale();
    window.__zd = { game, scene, state, openBriefing, audio };   // handy for debugging in the console
  });
}

boot();
