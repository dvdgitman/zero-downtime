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

let game = null;

// The UI box (#gc) always fills the window. It is laid out in "logical px"
// and scaled by `k`; the 800×520 world sits inside it. On big screens the
// world fits whole and is centred; on short screens (phones in landscape) we
// keep the UI readable (k ≥ ~1) and scroll the world to follow the player.
const view = { k: 1, lw: WORLD_W, lh: WORLD_H, scroll: false, ox: 0, oy: 0 };
const isTouch = /[?&]touch\b/.test(location.search) || matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;
// Render above the logical size so text and sprites stay crisp when scaled up
// (phones zoom the world in further and have denser screens).
const RES = isTouch ? 3 : 2;

// Portrait phones: solid header (HUD) on top, control deck at the bottom, world between.
const HEAD = 90, DECK = 164;   // logical px / real px, both without the safe areas
const probe = document.createElement('div');
probe.style.cssText = 'position:fixed;visibility:hidden;pointer-events:none;padding:env(safe-area-inset-top) 0 env(safe-area-inset-bottom)';
document.body.append(probe);

function rescale() {
  // Measure the fixed wrapper, not visualViewport: on iOS the latter shrinks when
  // the keyboard opens or the page is zoomed, which would relayout the whole game.
  const { clientWidth: ww, clientHeight: wh } = $('wrapper');
  if (!ww || !wh) return;
  const fit = Math.min(ww / WORLD_W, wh / WORLD_H);
  // Touch: keep at least ~340 logical px on the short side so text stays readable.
  // Landscape also needs ~680 across, or the top bar's pieces collide.
  const k = isTouch ? Math.max(fit, wh > ww ? ww / 340 : Math.min(wh / 340, ww / 680)) : fit;
  Object.assign(view, { k, lw: ww / k, lh: wh / k });
  view.scroll = isTouch || view.lw < WORLD_W - 1 || view.lh < WORLD_H - 1;
  const safe = getComputedStyle(probe), st = parseFloat(safe.paddingTop) / k || 0, sb = parseFloat(safe.paddingBottom) || 0;
  Object.assign(view, { head: HEAD + st, deck: (DECK + sb) / k });
  for (const [name, v] of [['--st', st], ['--head', view.head], ['--deck', view.deck]]) $('gc').style.setProperty(name, `${v}px`);
  const gs = $('game-scale');
  gs.style.width = `${view.lw}px`; gs.style.height = `${view.lh}px`;
  gs.style.transform = `scale(${k})`;
  document.documentElement.classList.toggle('touch', isTouch);
  document.documentElement.classList.toggle('portrait', isTouch && wh > ww);
  placeWorld(true);
  fitKeyboard();
}

/** On-screen keyboard: keep the layout, just tell the overlays how much is covered. */
function fitKeyboard() {
  const vp = window.visualViewport; if (!vp) return;
  const covered = $('wrapper').clientHeight - vp.height * vp.scale;
  const up = isTouch && covered > 80;   // less than that is only Safari's toolbar
  document.documentElement.classList.toggle('kb-open', up);
  $('gc').style.setProperty('--kb', `${up ? covered / view.k : 0}px`);
  if (scrollX || scrollY) scrollTo(0, 0);   // iOS leaves the page shifted after focusing an input
}

/** Centre the world, or keep the player in view when it doesn't fit.
 *  Portrait phones also zoom the world in to fill the band between the
 *  header and the control deck. */
const CONTENT = { x0: 26, x1: 774, y0: 26, y1: 466 };   // the office, without the empty margin
function placeWorld(force) {
  const portrait = document.documentElement.classList.contains('portrait');
  let ox = (view.lw - WORLD_W) / 2, oy = (view.lh - WORLD_H) / 2, z = 1;
  if (view.scroll || portrait) {
    const top = portrait ? view.head : 0, bot = portrait ? view.lh - view.deck : view.lh;
    z = portrait ? Math.max(1.15, Math.min(1.6, (bot - top) / (CONTENT.y1 - CONTENT.y0))) : 1;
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
new ResizeObserver(rescale).observe($('wrapper'));   // Safari's toolbar sliding in/out, rotation
window.visualViewport?.addEventListener('resize', fitKeyboard);
document.addEventListener('gesturestart', e => e.preventDefault());   // iOS ignores user-scalable=no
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
