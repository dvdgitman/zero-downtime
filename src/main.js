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

function rescale() {
  const vp = window.visualViewport;
  const ww = vp ? vp.width : innerWidth, wh = vp ? vp.height : innerHeight;
  $('game-scale').style.transform = `scale(${Math.min(ww / WORLD_W, wh / WORLD_H)})`;
  game?.scale.refresh();
}
window.addEventListener('resize', rescale);
window.visualViewport?.addEventListener('resize', rescale);
document.addEventListener('fullscreenchange', rescale);

async function boot() {
  rescale();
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
