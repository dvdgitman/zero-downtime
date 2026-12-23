// Turns the Canvas-2D art into Phaser textures. Everything is drawn at
// TEX_SCALE× so it stays sharp with the camera zoomed in (see main.js).
import { SKINS, getSkinDef, drawAnimeGirl, drawNinja, drawNPC } from './characters.js';

export const TEX_SCALE = 2;
const S = TEX_SCALE;

export const CHAR_W = 40, CHAR_H = 52, CHAR_TOP = 12;   // sprite cell in world px; feet ~ y=42
export const NPC_FRAMES = 16;
export const GLYPHS = ['1', '0', '$', '>', '#', '!', '✓', 'λ'];

function canvas(w, h) {
  const c = document.createElement('canvas');
  c.width = Math.ceil(w * S); c.height = Math.ceil(h * S);
  const ctx = c.getContext('2d'); ctx.scale(S, S); ctx.imageSmoothingEnabled = false;
  return [c, ctx];
}

/** Draw `frames` cells side by side, then register them as a frame-indexed texture. */
function bakeStrip(scene, key, w, h, frames, draw) {
  if (scene.textures.exists(key)) return key;
  const [c, ctx] = canvas(w * frames, h);
  for (let f = 0; f < frames; f++) { ctx.save(); ctx.translate(f * w, 0); draw(ctx, f); ctx.restore(); }
  const tex = scene.textures.addCanvas(key, c);
  for (let f = 0; f < frames; f++) tex.add(f, 0, f * w * S, 0, w * S, h * S);
  return key;
}

/** Player walk cycle: 4 frames (frame 0 doubles as idle), same maths as v1. */
export function bakePlayer(scene, skinId, accent) {
  const key = `player-${skinId}-${accent}`;
  const skin = getSkinDef(skinId);
  bakeStrip(scene, key, CHAR_W, CHAR_H, 4, (ctx, f) => {
    const bob = f === 0 ? 0 : Math.sin(f * 1.57) * 2;
    const ls = f === 0 ? 0 : Math.sin(f * 1.57) * 4;
    ctx.fillStyle = '#00000050';
    ctx.beginPath(); ctx.ellipse(CHAR_W / 2, CHAR_TOP + 30, 9, 4, 0, 0, Math.PI * 2); ctx.fill();
    skin.draw(ctx, CHAR_W / 2, CHAR_TOP, bob, ls, accent);
  });
  const anim = key + '-walk';
  if (!scene.anims.exists(anim)) {
    scene.anims.create({ key: anim, frames: [0, 1, 2, 3].map(frame => ({ key, frame })), frameRate: 7.5, repeat: -1 });
  }
  return key;
}

/** NPC idle bob. look: 'normal' | 'anime' | 'ninja'. */
export function bakeNPC(scene, npc, look, variant) {
  const key = `npc-${look}-${look === 'anime' ? variant % 5 : ''}-${npc.label}-${npc.color}`;
  bakeStrip(scene, key, CHAR_W, CHAR_H, NPC_FRAMES, (ctx, f) => {
    const ph = f / NPC_FRAMES * Math.PI * 2;
    const bob = Math.sin(ph) * 1.5; const cx = CHAR_W / 2, cy = CHAR_TOP;
    if (look === 'normal') { drawNPC(ctx, cx, cy, bob, npc.color, npc.label, ph); return; }
    ctx.fillStyle = npc.color + '25';
    ctx.beginPath(); ctx.ellipse(cx, cy + 28, 9, 4, 0, 0, Math.PI * 2); ctx.fill();
    if (look === 'anime') drawAnimeGirl(ctx, cx, cy, bob, npc.color, variant);
    else drawNinja(ctx, cx, cy, bob);
  });
  const anim = key + '-idle';
  if (!scene.anims.exists(anim)) {
    scene.anims.create({ key: anim, frames: [...Array(NPC_FRAMES).keys()].map(frame => ({ key, frame })), frameRate: 7.6, repeat: -1 });
  }
  return key;
}

const TERM_PAD = 16;
export const TERM_TEX = { w: 24 + TERM_PAD * 2, h: 20 + TERM_PAD * 2, pad: TERM_PAD };

/** Terminal box with glow. One texture per colour. */
export function bakeTerminal(scene, color, fill) {
  const key = `term-${color}-${fill}`;
  if (scene.textures.exists(key)) return key;
  const [c, ctx] = canvas(TERM_TEX.w, TERM_TEX.h);
  const x = TERM_PAD, y = TERM_PAD;
  ctx.shadowColor = color; ctx.shadowBlur = 14;
  ctx.fillStyle = fill; ctx.beginPath(); ctx.roundRect(x, y, 24, 20, 3); ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = color; ctx.lineWidth = 1; ctx.strokeRect(x + 0.5, y + 0.5, 23, 19);
  scene.textures.addCanvas(key, c);
  return key;
}

/** White "screen text" bars; tinted + pulsed at runtime. */
export function bakeShared(scene) {
  if (!scene.textures.exists('term-bars')) {
    const [c, ctx] = canvas(24, 20);
    ctx.fillStyle = '#fff'; ctx.fillRect(4, 4, 16, 2); ctx.fillRect(4, 9, 16, 2); ctx.fillRect(4, 14, 10, 2);
    scene.textures.addCanvas('term-bars', c);
  }
  if (!scene.textures.exists('px')) {
    const [c, ctx] = canvas(4, 4); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, 4, 4);
    scene.textures.addCanvas('px', c);
  }
  GLYPHS.forEach((g, i) => {
    const key = 'glyph-' + i; if (scene.textures.exists(key)) return;
    const [c, ctx] = canvas(16, 16);
    ctx.fillStyle = '#fff'; ctx.font = '12px monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(g, 8, 8.5);
    scene.textures.addCanvas(key, c);
  });
  if (!scene.textures.exists('sweep')) {
    const [c, ctx] = canvas(8, 24);
    const gr = ctx.createLinearGradient(0, 0, 0, 24);
    gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.5, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = gr; ctx.fillRect(0, 0, 8, 24);
    scene.textures.addCanvas('sweep', c);
  }
}

const W = 800, H = 520;
/**
 * Static level art in two layers (sweep line goes between them, as in v1):
 *  floor = base colour + dot grid; room = vignette, glow, walls, HUD bars, desks, cable tray, rack frames.
 */
export function bakeLevel(scene, level) {
  const ac = level.accentColor; const keys = { floor: `floor-${level.id}`, room: `room-${level.id}` };
  if (scene.textures.exists(keys.floor)) return keys;
  const fx = 32, fy = 32, fw = W - 64, fh = H - 96;

  let [c, ctx] = canvas(W, H);
  ctx.fillStyle = level.bg[0]; ctx.fillRect(fx, fy, fw, fh);
  ctx.fillStyle = ac + '18';
  for (let x = fx + 32; x < fx + fw; x += 32) for (let y = fy + 32; y < fy + fh; y += 32) { ctx.beginPath(); ctx.arc(x, y, 1, 0, Math.PI * 2); ctx.fill(); }
  scene.textures.addCanvas(keys.floor, c);

  [c, ctx] = canvas(W, H);
  const vig = ctx.createRadialGradient(W / 2, H / 2, 60, W / 2, H / 2, 400);
  vig.addColorStop(0, 'rgba(0,0,0,0)'); vig.addColorStop(1, 'rgba(0,0,0,0.65)');
  ctx.fillStyle = vig; ctx.fillRect(fx, fy, fw, fh);
  const glow = ctx.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, 180);
  glow.addColorStop(0, ac + '0e'); glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow; ctx.fillRect(fx, fy, fw, fh);

  for (const w of level.walls) {
    ctx.fillStyle = '#0e1520'; ctx.fillRect(w.x, w.y, w.w, w.h);
    ctx.fillStyle = '#ffffff08'; ctx.fillRect(w.x, w.y, w.w, 2);
    ctx.fillStyle = '#ffffff05'; ctx.fillRect(w.x, w.y, 2, w.h);
    ctx.fillStyle = '#00000040'; ctx.fillRect(w.x, w.y + w.h - 2, w.w, 2);
    ctx.fillStyle = ac + '18'; ctx.fillRect(w.x, w.y, w.w, 1);
  }
  let g = ctx.createLinearGradient(0, 0, 0, 32); g.addColorStop(0, '#060a10'); g.addColorStop(1, '#0a1018');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, 32);
  g = ctx.createLinearGradient(0, H - 64, 0, H); g.addColorStop(0, '#0a1018'); g.addColorStop(1, '#060a10');
  ctx.fillStyle = g; ctx.fillRect(0, H - 64, W, 64);
  ctx.fillStyle = ac + '50'; ctx.fillRect(0, 31, W, 1);
  ctx.fillStyle = ac + '20'; ctx.fillRect(0, 32, W, 2);
  ctx.fillStyle = ac + '30'; ctx.fillRect(0, H - 64, W, 1);
  g = ctx.createLinearGradient(0, 31, 0, 52); g.addColorStop(0, ac + '18'); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 32, W, 20);

  const props = level.props;
  for (const r of props.racks) {
    ctx.fillStyle = '#1c2438'; ctx.fillRect(r.x, r.y, 32, 18);
    ctx.strokeStyle = '#2a3550'; ctx.lineWidth = 1; ctx.strokeRect(r.x + 0.5, r.y + 0.5, 31, 17);
    for (let i = 0; i < 3; i++) { ctx.fillStyle = '#4da6ff80'; ctx.fillRect(r.x + 4 + i * 8, r.y + 10, 5, 2); }
  }
  for (const d of props.desks) {
    ctx.fillStyle = '#2a1f14'; ctx.fillRect(d.x, d.y + 14, 46, 18);
    ctx.fillStyle = '#3a2a1a'; ctx.fillRect(d.x + 1, d.y + 15, 44, 16);
    ctx.fillStyle = '#1a100a'; ctx.fillRect(d.x + 3, d.y + 28, 4, 8); ctx.fillRect(d.x + 39, d.y + 28, 4, 8);
    ctx.fillStyle = '#0d1520'; ctx.fillRect(d.x + 12, d.y + 4, 22, 14);
    ctx.fillStyle = '#1a2535'; ctx.fillRect(d.x + 13, d.y + 5, 20, 11);
    ctx.fillStyle = ac + '30'; ctx.fillRect(d.x + 14, d.y + 6, 18, 9);
    ctx.fillStyle = '#0d1520'; ctx.fillRect(d.x + 20, d.y + 16, 6, 3);
    ctx.fillStyle = '#1a2030'; ctx.fillRect(d.x + 8, d.y + 20, 20, 4);
    ctx.fillStyle = '#252a3a'; ctx.fillRect(d.x + 9, d.y + 21, 18, 2);
  }
  if (props.cable) {
    ctx.fillStyle = '#16161e'; ctx.fillRect(200, 355, 260, 8);
    ctx.fillStyle = '#1e1e2a'; ctx.fillRect(201, 356, 258, 6);
    for (let i = 0; i < 6; i++) { ctx.fillStyle = i % 2 === 0 ? '#22223a' : '#1a1a2e'; ctx.fillRect(201 + i * 43, 356, 43, 6); }
  }
  scene.textures.addCanvas(keys.room, c);
  return keys;
}

export const ALL_SKIN_IDS = SKINS.map(s => s.id);
