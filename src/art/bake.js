// Turns Canvas-2D art into Phaser textures. Everything is drawn at TEX_SCALE×
// so it stays sharp with the camera zoomed in (see main.js).
import { SKINS, getSkinDef, drawAnimeGirl, drawNinja, drawNPC, shade } from './characters.js';

export const TEX_SCALE = 2;
const S = TEX_SCALE;

export const CHAR_W = 40, CHAR_H = 52, CHAR_TOP = 12;   // sprite cell in world px; feet ~ y=43
export const NPC_FRAMES = 16;

function canvas(w, h) {
  const c = document.createElement('canvas');
  c.width = Math.ceil(w * S); c.height = Math.ceil(h * S);
  const ctx = c.getContext('2d'); ctx.scale(S, S);
  return [c, ctx];
}
function hexA(c, a) { const n = parseInt(c.slice(1, 7), 16); return `rgba(${n >> 16 & 255},${n >> 8 & 255},${n & 255},${a})`; }
function mix(a, b, t) {
  const pa = parseInt(a.slice(1, 7), 16), pb = parseInt(b.slice(1, 7), 16);
  const ch = s => Math.round(((pa >> s) & 255) * (1 - t) + ((pb >> s) & 255) * t);
  return '#' + [16, 8, 0].map(s => ch(s).toString(16).padStart(2, '0')).join('');
}
function shadowed(ctx, blur, oy, fn, color = 'rgba(0,0,0,.55)') {
  ctx.save(); ctx.shadowColor = color; ctx.shadowBlur = blur; ctx.shadowOffsetY = oy; fn(); ctx.restore();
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

/** Player walk cycle: 4 frames (frame 0 doubles as idle). */
export function bakePlayer(scene, skinId, accent) {
  const key = `player-${skinId}-${accent}`;
  const skin = getSkinDef(skinId);
  bakeStrip(scene, key, CHAR_W, CHAR_H, 4, (ctx, f) => {
    const bob = f === 0 ? 0 : -Math.abs(Math.sin(f * 1.57)) * 1.2;
    const ls = f === 0 ? 0 : Math.sin(f * 1.57) * 4;
    ctx.fillStyle = 'rgba(0,0,0,.38)';
    ctx.beginPath(); ctx.ellipse(CHAR_W / 2, CHAR_TOP + 31, 8.5, 2.8, 0, 0, Math.PI * 2); ctx.fill();
    skin.draw(ctx, CHAR_W / 2, CHAR_TOP, bob, ls, accent);
  });
  const anim = key + '-walk';
  if (!scene.anims.exists(anim)) {
    scene.anims.create({ key: anim, frames: [0, 1, 2, 3].map(frame => ({ key, frame })), frameRate: 8, repeat: -1 });
  }
  return key;
}

/** NPC idle breathing. look: 'normal' | 'anime' | 'ninja'. */
export function bakeNPC(scene, npc, look, variant) {
  const key = `npc-${look}-${look === 'anime' ? variant % 5 : ''}-${npc.label}-${npc.color}`;
  bakeStrip(scene, key, CHAR_W, CHAR_H, NPC_FRAMES, (ctx, f) => {
    const ph = f / NPC_FRAMES * Math.PI * 2;
    const bob = Math.sin(ph) * 0.8; const cx = CHAR_W / 2, cy = CHAR_TOP;
    if (look === 'normal') { drawNPC(ctx, cx, cy, bob, npc.color, npc.label, 0); return; }
    ctx.fillStyle = 'rgba(0,0,0,.35)';
    ctx.beginPath(); ctx.ellipse(cx, cy + 29, 8.5, 2.6, 0, 0, Math.PI * 2); ctx.fill();
    if (look === 'anime') drawAnimeGirl(ctx, cx, cy, bob, npc.color, variant);
    else drawNinja(ctx, cx, cy, bob);
  });
  const anim = key + '-idle';
  if (!scene.anims.exists(anim)) {
    scene.anims.create({ key: anim, frames: [...Array(NPC_FRAMES).keys()].map(frame => ({ key, frame })), frameRate: 7.6, repeat: -1 });
  }
  return key;
}

// ── Terminals ───────────────────────────────────────────────────────────────
const TERM_PAD = 16;
export const TERM_TEX = { w: 24 + TERM_PAD * 2, h: 20 + TERM_PAD * 2, pad: TERM_PAD };

/** Kiosk with a coloured status glow. One texture per colour. */
export function bakeTerminal(scene, color, fill) {
  const key = `term2-${color}-${fill}`;
  if (scene.textures.exists(key)) return key;
  const [c, ctx] = canvas(TERM_TEX.w, TERM_TEX.h);
  const x = TERM_PAD, y = TERM_PAD;
  // Floor glow
  const fg = ctx.createRadialGradient(x + 12, y + 18, 0, x + 12, y + 18, 18);
  fg.addColorStop(0, hexA(color, 0.28)); fg.addColorStop(1, hexA(color, 0));
  ctx.fillStyle = fg; ctx.fillRect(0, 0, TERM_TEX.w, TERM_TEX.h);
  // Body
  shadowed(ctx, 8, 3, () => {
    ctx.beginPath(); ctx.roundRect(x, y, 24, 20, 4);
    const g = ctx.createLinearGradient(0, y, 0, y + 20); g.addColorStop(0, '#3c4352'); g.addColorStop(1, '#272c37');
    ctx.fillStyle = g; ctx.fill();
  });
  ctx.strokeStyle = 'rgba(255,255,255,.08)'; ctx.lineWidth = 0.8;
  ctx.beginPath(); ctx.roundRect(x + 0.4, y + 0.4, 23.2, 19.2, 3.8); ctx.stroke();
  // Screen
  ctx.save(); ctx.shadowColor = color; ctx.shadowBlur = 8;
  ctx.beginPath(); ctx.roundRect(x + 2.5, y + 2.5, 19, 12.5, 2.5);
  const sg = ctx.createLinearGradient(0, y + 2.5, 0, y + 15); sg.addColorStop(0, mix(fill, color, 0.18)); sg.addColorStop(1, fill);
  ctx.fillStyle = sg; ctx.fill(); ctx.restore();
  ctx.strokeStyle = hexA(color, 0.6); ctx.lineWidth = 0.7;
  ctx.beginPath(); ctx.roundRect(x + 2.5, y + 2.5, 19, 12.5, 2.5); ctx.stroke();
  // Status strip
  ctx.fillStyle = color; ctx.beginPath(); ctx.roundRect(x + 8, y + 16.6, 8, 1.4, 0.7); ctx.fill();
  scene.textures.addCanvas(key, c);
  return key;
}

/** Shared textures: screen text lines, particles, status badges. */
export function bakeShared(scene) {
  if (!scene.textures.exists('term-bars')) {
    const [c, ctx] = canvas(24, 20);
    ctx.fillStyle = '#fff';
    for (const [x, y, w] of [[5, 5, 9], [5, 8, 13], [5, 11, 7]]) { ctx.beginPath(); ctx.roundRect(x, y, w, 1.4, 0.7); ctx.fill(); }
    scene.textures.addCanvas('term-bars', c);
  }
  if (!scene.textures.exists('px')) {
    const [c, ctx] = canvas(4, 4); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.roundRect(0, 0, 4, 4, 1); ctx.fill();
    scene.textures.addCanvas('px', c);
  }
  if (!scene.textures.exists('spark')) {
    const [c, ctx] = canvas(16, 16);
    const g = ctx.createRadialGradient(8, 8, 0, 8, 8, 8);
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.35, 'rgba(255,255,255,.75)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, 16, 16);
    scene.textures.addCanvas('spark', c);
  }
  for (const kind of ['alert', 'ok']) {
    const key = 'badge-' + kind; if (scene.textures.exists(key)) continue;
    const [c, ctx] = canvas(16, 16);
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 3; ctx.shadowOffsetY = 1;
    ctx.beginPath(); ctx.arc(8, 8, 5.5, 0, Math.PI * 2); ctx.fillStyle = '#fff'; ctx.fill(); ctx.restore();
    ctx.strokeStyle = kind === 'alert' ? '#fff' : '#000'; ctx.lineCap = 'round'; ctx.lineWidth = 1.5;
    ctx.globalCompositeOperation = 'destination-out';
    if (kind === 'alert') {
      ctx.beginPath(); ctx.moveTo(8, 5); ctx.lineTo(8, 8.6); ctx.stroke();
      ctx.beginPath(); ctx.arc(8, 11, 0.9, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.beginPath(); ctx.moveTo(5.6, 8.2); ctx.lineTo(7.3, 9.9); ctx.lineTo(10.6, 6.4); ctx.stroke();
    }
    scene.textures.addCanvas(key, c);
  }
}

// ── Level art ───────────────────────────────────────────────────────────────
const W = 800, H = 520;
const FX = 34, FY = 34, FW = W - 68, FH = H - 98;   // walkable floor panel

function isPerimeter(w) { return w.x <= 0 || w.y <= 0 || w.x + w.w >= W || w.y + w.h >= H; }

/**
 * Static level art in two layers:
 *  floor = rounded floor panel, tiles, light pools
 *  room  = walls, racks, desks, cable cover (soft shadows, top-light)
 */
export function bakeLevel(scene, level) {
  const ac = level.accentColor; const keys = { floor: `floor2-${level.id}`, room: `room2-${level.id}` };
  if (scene.textures.exists(keys.floor)) return keys;
  const base = mix('#1c2029', level.bg[0], 0.3);

  // Floor
  let [c, ctx] = canvas(W, H);
  ctx.fillStyle = '#0a0c11'; ctx.fillRect(0, 0, W, H);
  ctx.save();
  ctx.beginPath(); ctx.roundRect(FX, FY, FW, FH, 14); ctx.clip();
  ctx.fillStyle = base; ctx.fillRect(FX, FY, FW, FH);
  // Tiles
  ctx.strokeStyle = 'rgba(255,255,255,.045)'; ctx.lineWidth = 1;
  for (let x = FX + 40; x < FX + FW; x += 40) { ctx.beginPath(); ctx.moveTo(x + 0.5, FY); ctx.lineTo(x + 0.5, FY + FH); ctx.stroke(); }
  for (let y = FY + 40; y < FY + FH; y += 40) { ctx.beginPath(); ctx.moveTo(FX, y + 0.5); ctx.lineTo(FX + FW, y + 0.5); ctx.stroke(); }
  // Ceiling light pools + accent wash
  for (const [lx, ly, r, a] of [[W * 0.28, H * 0.35, 240, 0.075], [W * 0.72, H * 0.55, 270, 0.065]]) {
    const g = ctx.createRadialGradient(lx, ly, 0, lx, ly, r);
    g.addColorStop(0, `rgba(255,255,255,${a})`); g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g; ctx.fillRect(FX, FY, FW, FH);
  }
  const wash = ctx.createRadialGradient(W / 2, H * 0.45, 0, W / 2, H * 0.45, 420);
  wash.addColorStop(0, hexA(ac, 0.09)); wash.addColorStop(1, hexA(ac, 0));
  ctx.fillStyle = wash; ctx.fillRect(FX, FY, FW, FH);
  // Edge vignette
  const vig = ctx.createRadialGradient(W / 2, H / 2, 200, W / 2, H / 2, 470);
  vig.addColorStop(0, 'rgba(0,0,0,0)'); vig.addColorStop(1, 'rgba(0,0,0,.32)');
  ctx.fillStyle = vig; ctx.fillRect(FX, FY, FW, FH);
  ctx.restore();
  // Panel rim
  ctx.strokeStyle = 'rgba(255,255,255,.06)'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.roundRect(FX + 0.5, FY + 0.5, FW - 1, FH - 1, 14); ctx.stroke();
  ctx.strokeStyle = hexA(ac, 0.18);
  ctx.beginPath(); ctx.moveTo(FX + 24, FY + 0.5); ctx.lineTo(FX + FW - 24, FY + 0.5); ctx.stroke();
  scene.textures.addCanvas(keys.floor, c);

  // Room
  [c, ctx] = canvas(W, H);
  const props = level.props;

  if (props.cable) {
    const x = 200, y = 355, w = 260, h = 8;
    ctx.beginPath(); ctx.roundRect(x, y, w, h, 4); ctx.fillStyle = '#1b1e27'; ctx.fill();
    ctx.save(); ctx.clip();
    ctx.strokeStyle = 'rgba(255,255,255,.04)'; ctx.lineWidth = 2;
    for (let i = x - 10; i < x + w; i += 8) { ctx.beginPath(); ctx.moveTo(i, y + h); ctx.lineTo(i + 8, y); ctx.stroke(); }
    ctx.restore();
    ctx.strokeStyle = hexA(ac, 0.25); ctx.lineWidth = 0.8; ctx.beginPath(); ctx.roundRect(x + 0.5, y + 0.5, w - 1, h - 1, 4); ctx.stroke();
  }

  for (const w of level.walls) {
    if (isPerimeter(w)) continue;
    shadowed(ctx, 14, 6, () => { ctx.beginPath(); ctx.roundRect(w.x, w.y, w.w, w.h, 4); ctx.fillStyle = '#272c37'; ctx.fill(); });
    const g = ctx.createLinearGradient(0, w.y, 0, w.y + w.h);
    g.addColorStop(0, '#3a4150'); g.addColorStop(1, '#2a2f3a');
    ctx.beginPath(); ctx.roundRect(w.x, w.y, w.w, w.h, 4); ctx.fillStyle = g; ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.07)'; ctx.lineWidth = 0.8;
    ctx.beginPath(); ctx.roundRect(w.x + 0.4, w.y + 0.4, w.w - 0.8, w.h - 0.8, 3.6); ctx.stroke();
    // Accent strip along the long edge
    ctx.fillStyle = hexA(ac, 0.35);
    if (w.w >= w.h) ctx.fillRect(w.x + 6, w.y + 1.2, w.w - 12, 0.9); else ctx.fillRect(w.x + 1.2, w.y + 6, 0.9, w.h - 12);
  }

  for (const r of props.racks) {
    shadowed(ctx, 8, 4, () => { ctx.beginPath(); ctx.roundRect(r.x, r.y, 32, 18, 3); ctx.fillStyle = '#2f3542'; ctx.fill(); });
    const g = ctx.createLinearGradient(0, r.y, 0, r.y + 18); g.addColorStop(0, '#454d5f'); g.addColorStop(1, '#2f3542');
    ctx.beginPath(); ctx.roundRect(r.x, r.y, 32, 18, 3); ctx.fillStyle = g; ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.08)'; ctx.lineWidth = 0.7; ctx.stroke();
    // Drive bays
    for (let i = 0; i < 3; i++) {
      ctx.beginPath(); ctx.roundRect(r.x + 3, r.y + 8 + i * 3, 26, 2, 0.8); ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fill();
    }
  }

  for (const d of props.desks) {
    // Desk top
    shadowed(ctx, 10, 5, () => { ctx.beginPath(); ctx.roundRect(d.x, d.y + 13, 46, 18, 4); ctx.fillStyle = '#383e4b'; ctx.fill(); });
    let g = ctx.createLinearGradient(0, d.y + 13, 0, d.y + 31); g.addColorStop(0, '#4c5464'); g.addColorStop(1, '#383e4b');
    ctx.beginPath(); ctx.roundRect(d.x, d.y + 13, 46, 18, 4); ctx.fillStyle = g; ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.08)'; ctx.lineWidth = 0.7; ctx.stroke();
    // Monitor glow on desk
    const mg = ctx.createRadialGradient(d.x + 23, d.y + 16, 0, d.x + 23, d.y + 16, 22);
    mg.addColorStop(0, hexA(ac, 0.22)); mg.addColorStop(1, hexA(ac, 0));
    ctx.fillStyle = mg; ctx.fillRect(d.x, d.y + 13, 46, 18);
    // Monitor
    shadowed(ctx, 4, 2, () => { ctx.beginPath(); ctx.roundRect(d.x + 11, d.y + 2, 24, 14, 2.5); ctx.fillStyle = '#12141a'; ctx.fill(); });
    ctx.save(); ctx.shadowColor = ac; ctx.shadowBlur = 6;
    ctx.beginPath(); ctx.roundRect(d.x + 12.5, d.y + 3.5, 21, 10.5, 1.6);
    g = ctx.createLinearGradient(0, d.y + 3.5, 0, d.y + 14); g.addColorStop(0, mix('#0f1420', ac, 0.28)); g.addColorStop(1, '#0d1018');
    ctx.fillStyle = g; ctx.fill(); ctx.restore();
    ctx.fillStyle = hexA(ac, 0.8);
    for (const [x, y, w] of [[14.5, 5.5, 8], [14.5, 7.8, 13], [17, 10.1, 9]]) { ctx.beginPath(); ctx.roundRect(d.x + x, d.y + y, w, 1.1, 0.5); ctx.fill(); }
    ctx.fillStyle = '#12141a'; ctx.beginPath(); ctx.roundRect(d.x + 20.5, d.y + 15.5, 5, 2.5, 1); ctx.fill();
    // Keyboard + mouse + mug
    ctx.beginPath(); ctx.roundRect(d.x + 13, d.y + 21, 18, 4.5, 1.4); ctx.fillStyle = '#1b1e26'; ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.08)';
    for (let i = 0; i < 6; i++) ctx.fillRect(d.x + 14.5 + i * 2.6, d.y + 22.2, 1.8, 0.9);
    ctx.beginPath(); ctx.ellipse(d.x + 35, d.y + 23.4, 1.7, 2.3, 0, 0, Math.PI * 2); ctx.fillStyle = '#1b1e26'; ctx.fill();
    ctx.beginPath(); ctx.arc(d.x + 6.5, d.y + 20, 2.6, 0, Math.PI * 2); ctx.fillStyle = shade(ac, -0.25); ctx.fill();
    ctx.beginPath(); ctx.arc(d.x + 6.5, d.y + 20, 1.6, 0, Math.PI * 2); ctx.fillStyle = '#3b2a20'; ctx.fill();
  }
  scene.textures.addCanvas(keys.room, c);
  return keys;
}

export const ALL_SKIN_IDS = SKINS.map(s => s.id);
