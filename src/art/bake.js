// Turns Canvas-2D art into Phaser textures. Everything is drawn at TEX_SCALE×
// so it stays sharp with the camera zoomed in (see main.js).
import { DECOR_TYPES } from './decor.js';
import { drawOffice } from './office.js';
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

/** Status overlay for office equipment: a desk monitor or a server rack. */
export function bakeEquipment(scene, kind, color) {
  const key = `equip-${kind}-${color}`;
  if (scene.textures.exists(key)) return key;
  const [c, ctx] = canvas(TERM_TEX.w, TERM_TEX.h);
  const p = TERM_PAD;
  if (kind === 'desk') {
    const x = p + 2, y = p + 4.5;
    const g = ctx.createRadialGradient(x + 10, y + 6, 0, x + 10, y + 6, 18);
    g.addColorStop(0, hexA(color, 0.35)); g.addColorStop(1, hexA(color, 0));
    ctx.fillStyle = g; ctx.fillRect(0, 0, TERM_TEX.w, TERM_TEX.h);
    ctx.beginPath(); ctx.roundRect(x, y, 20, 11, 1.8); ctx.fillStyle = '#1d2027'; ctx.fill();
    ctx.save(); ctx.shadowColor = color; ctx.shadowBlur = 6;
    ctx.beginPath(); ctx.roundRect(x + 1.2, y + 1.1, 17.6, 8.4, 1.2); ctx.fillStyle = mix('#16141a', color, 0.4); ctx.fill();
    ctx.restore();
    ctx.strokeStyle = hexA(color, 0.9); ctx.lineWidth = 0.6;
    ctx.beginPath(); ctx.roundRect(x + 1.2, y + 1.1, 17.6, 8.4, 1.2); ctx.stroke();
  } else {
    const x = p - 4, y = p + 1;
    ctx.save(); ctx.shadowColor = color; ctx.shadowBlur = 8;
    ctx.strokeStyle = color; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.roundRect(x, y, 32, 18, 2.5); ctx.stroke(); ctx.restore();
    ctx.beginPath(); ctx.roundRect(x, y, 32, 13, 2.5); ctx.fillStyle = hexA(color, 0.22); ctx.fill();
  }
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

// ── Level art: office ───────────────────────────────────────────────────────
const W = 800, H = 520;
const FX = 34, FY = 34, FW = W - 68, FH = H - 98;   // walkable floor panel

function isPerimeter(w) { return w.x <= 0 || w.y <= 0 || w.x + w.w >= W || w.y + w.h >= H; }
function rnd(seed) { let s = seed; return () => ((s = (s * 16807) % 2147483647) / 2147483647); }

function woodFloor(ctx, level) {
  const r = rnd(level.id * 101 + 7);
  const base = mix('#8a6a4e', level.bg[0], 0.1);
  ctx.fillStyle = base; ctx.fillRect(FX, FY, FW, FH);
  const row = 14;
  for (let y = FY; y < FY + FH; y += row) {
    let x = FX - r() * 160;
    while (x < FX + FW) {
      const len = 130 + r() * 120;
      const g = ctx.createLinearGradient(0, y, 0, y + row);
      const tone = shade(base, (r() - 0.5) * 0.09);
      g.addColorStop(0, shade(tone, 0.04)); g.addColorStop(1, shade(tone, -0.04));
      ctx.fillStyle = g; ctx.fillRect(x, y, len, row);
      ctx.fillStyle = 'rgba(40,25,15,.10)'; ctx.fillRect(x + len - 0.5, y, 0.5, row);   // end joint
      // faint long grain
      ctx.strokeStyle = 'rgba(60,38,20,.06)'; ctx.lineWidth = 0.6;
      for (let k = 0; k < 2; k++) {
        const gy = y + row * (0.25 + r() * 0.5);
        ctx.beginPath(); ctx.moveTo(x + 6, gy); ctx.bezierCurveTo(x + len * 0.3, gy + (r() - 0.5) * 3, x + len * 0.7, gy + (r() - 0.5) * 3, x + len - 6, gy); ctx.stroke();
      }
      x += len;
    }
    ctx.fillStyle = 'rgba(40,25,15,.10)'; ctx.fillRect(FX, y, FW, 0.5);                 // seam
  }
}

function carpet(ctx, x, y, w, h, ac) {
  ctx.save();
  shadowed(ctx, 3, 1, () => { ctx.beginPath(); ctx.roundRect(x, y, w, h, 8); ctx.fillStyle = mix('#3a3f4a', ac, 0.1); ctx.fill(); }, 'rgba(0,0,0,.25)');
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 8); ctx.clip();
  ctx.fillStyle = 'rgba(255,255,255,.03)';
  for (let ty = y; ty < y + h; ty += 3) ctx.fillRect(x, ty, w, 1);
  ctx.restore();
  ctx.strokeStyle = 'rgba(255,255,255,.08)'; ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.roundRect(x + 4, y + 4, w - 8, h - 8, 5); ctx.stroke();
}

function glassWall(ctx, w, ac) {
  shadowed(ctx, 10, 5, () => { ctx.beginPath(); ctx.roundRect(w.x, w.y, w.w, w.h, 3); ctx.fillStyle = 'rgba(30,36,46,.6)'; ctx.fill(); }, 'rgba(0,0,0,.35)');
  // frame
  ctx.beginPath(); ctx.roundRect(w.x, w.y, w.w, w.h, 3); ctx.fillStyle = '#5b6474'; ctx.fill();
  // glass
  const inset = Math.min(2, Math.min(w.w, w.h) / 4);
  const g = ctx.createLinearGradient(w.x, w.y, w.x + w.w, w.y + w.h);
  g.addColorStop(0, 'rgba(170,205,240,.55)'); g.addColorStop(0.5, 'rgba(120,160,200,.35)'); g.addColorStop(1, 'rgba(170,205,240,.5)');
  ctx.beginPath(); ctx.roundRect(w.x + inset, w.y + inset, w.w - inset * 2, w.h - inset * 2, 2); ctx.fillStyle = g; ctx.fill();
  // mullions
  ctx.fillStyle = '#5b6474';
  if (w.w >= w.h) for (let x = w.x + 40; x < w.x + w.w - 10; x += 40) ctx.fillRect(x, w.y, 1.6, w.h);
  else for (let y = w.y + 40; y < w.y + w.h - 10; y += 40) ctx.fillRect(w.x, y, w.w, 1.6);
  // reflection
  ctx.fillStyle = 'rgba(255,255,255,.35)';
  if (w.w >= w.h) ctx.fillRect(w.x + 4, w.y + inset + 0.5, w.w - 8, 0.8); else ctx.fillRect(w.x + inset + 0.5, w.y + 4, 0.8, w.h - 8);
  ctx.fillStyle = hexA(ac, 0.5);
  if (w.w >= w.h) ctx.fillRect(w.x + 6, w.y + w.h - inset - 1, w.w - 12, 0.7); else ctx.fillRect(w.x + w.w - inset - 1, w.y + 6, 0.7, w.h - 12);
}

function desk(ctx, d, ac) {
  // Office chair (drawn first, sits in front of the desk)
  shadowed(ctx, 4, 2, () => { ctx.beginPath(); ctx.ellipse(d.x + 23, d.y + 32, 6.5, 4.2, 0, 0, Math.PI * 2); ctx.fillStyle = '#2b2f38'; ctx.fill(); });
  ctx.beginPath(); ctx.ellipse(d.x + 23, d.y + 31.4, 5.2, 3.2, 0, 0, Math.PI * 2); ctx.fillStyle = '#3a404c'; ctx.fill();
  // Desk top: light oak
  shadowed(ctx, 8, 4, () => { ctx.beginPath(); ctx.roundRect(d.x, d.y + 12, 46, 17, 3); ctx.fillStyle = '#7a5a3e'; ctx.fill(); });
  let g = ctx.createLinearGradient(0, d.y + 12, 0, d.y + 29); g.addColorStop(0, '#c49a6c'); g.addColorStop(1, '#a37b52');
  ctx.beginPath(); ctx.roundRect(d.x, d.y + 12, 46, 17, 3); ctx.fillStyle = g; ctx.fill();
  ctx.strokeStyle = 'rgba(60,40,20,.35)'; ctx.lineWidth = 0.6; ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.fillRect(d.x + 3, d.y + 12.8, 40, 0.7);
  // Monitor
  shadowed(ctx, 4, 2, () => { ctx.beginPath(); ctx.roundRect(d.x + 11, d.y + 1, 24, 14, 2.5); ctx.fillStyle = '#1a1c22'; ctx.fill(); });
  ctx.save(); ctx.shadowColor = ac; ctx.shadowBlur = 5;
  ctx.beginPath(); ctx.roundRect(d.x + 12.5, d.y + 2.5, 21, 10.5, 1.6);
  g = ctx.createLinearGradient(0, d.y + 2.5, 0, d.y + 13); g.addColorStop(0, mix('#18202e', ac, 0.3)); g.addColorStop(1, '#121620');
  ctx.fillStyle = g; ctx.fill(); ctx.restore();
  ctx.fillStyle = hexA(ac, 0.85);
  for (const [x, y, w] of [[14.5, 4.5, 8], [14.5, 6.8, 13], [17, 9.1, 9]]) { ctx.beginPath(); ctx.roundRect(d.x + x, d.y + y, w, 1.1, 0.5); ctx.fill(); }
  ctx.fillStyle = '#1a1c22'; ctx.beginPath(); ctx.roundRect(d.x + 20.5, d.y + 14.5, 5, 2.5, 1); ctx.fill();
  // Keyboard, mouse, mug, notebook
  ctx.beginPath(); ctx.roundRect(d.x + 13, d.y + 19.5, 18, 4.5, 1.4); ctx.fillStyle = '#e8e9ee'; ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,.12)'; for (let i = 0; i < 6; i++) ctx.fillRect(d.x + 14.5 + i * 2.6, d.y + 20.7, 1.8, 0.9);
  ctx.beginPath(); ctx.ellipse(d.x + 35, d.y + 22, 1.7, 2.3, 0, 0, Math.PI * 2); ctx.fillStyle = '#e8e9ee'; ctx.fill();
  ctx.beginPath(); ctx.arc(d.x + 6.5, d.y + 18.5, 2.6, 0, Math.PI * 2); ctx.fillStyle = '#f1f1f4'; ctx.fill();
  ctx.beginPath(); ctx.arc(d.x + 6.5, d.y + 18.5, 1.6, 0, Math.PI * 2); ctx.fillStyle = '#5a3a24'; ctx.fill();
  ctx.save(); ctx.translate(d.x + 39, d.y + 19); ctx.rotate(0.15);
  ctx.fillStyle = ac; ctx.fillRect(-3, -3.5, 6, 7.5); ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.fillRect(-2, -2.5, 4, 5.5); ctx.restore();
}

function rack(ctx, r, ac) {
  shadowed(ctx, 8, 4, () => { ctx.beginPath(); ctx.roundRect(r.x, r.y, 32, 18, 3); ctx.fillStyle = '#2a2f3a'; ctx.fill(); });
  const g = ctx.createLinearGradient(0, r.y, 0, r.y + 18); g.addColorStop(0, '#4a5262'); g.addColorStop(1, '#343a47');
  ctx.beginPath(); ctx.roundRect(r.x, r.y, 32, 18, 3); ctx.fillStyle = g; ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,.1)'; ctx.lineWidth = 0.7; ctx.stroke();
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.roundRect(r.x + 3, r.y + 8 + i * 3, 26, 2, 0.8); ctx.fillStyle = 'rgba(0,0,0,.4)'; ctx.fill(); }
}

function plant(ctx, x, y) {
  const cx = x + 8, cy = y + 8;
  ctx.beginPath(); ctx.ellipse(cx, cy + 7, 7, 2.4, 0, 0, Math.PI * 2); ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.fill();
  ctx.beginPath(); ctx.roundRect(cx - 4.5, cy + 1, 9, 6.5, 2); ctx.fillStyle = '#e9e6df'; ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,.08)'; ctx.fillRect(cx - 4.5, cy + 5.5, 9, 2);
  const leaves = [[-5, -3, -0.6], [5, -3, 0.6], [0, -7, 0], [-3, -6, -0.3], [3, -6, 0.3], [-6, 0, -1.1], [6, 0, 1.1]];
  for (const [dx, dy, rot] of leaves) {
    ctx.save(); ctx.translate(cx + dx * 0.6, cy + dy * 0.6); ctx.rotate(rot);
    const g = ctx.createLinearGradient(0, -6, 0, 3); g.addColorStop(0, '#6fcf7a'); g.addColorStop(1, '#2f8a48');
    ctx.beginPath(); ctx.ellipse(0, -2, 2.6, 5.5, 0, 0, Math.PI * 2); ctx.fillStyle = g; ctx.fill();
    ctx.strokeStyle = 'rgba(20,70,35,.5)'; ctx.lineWidth = 0.4; ctx.beginPath(); ctx.moveTo(0, 3); ctx.lineTo(0, -6.5); ctx.stroke();
    ctx.restore();
  }
}

function sofa(ctx, x, y, ac) {
  const col = mix('#5a6274', ac, 0.25);
  shadowed(ctx, 8, 4, () => { ctx.beginPath(); ctx.roundRect(x, y, 46, 18, 5); ctx.fillStyle = shade(col, -0.25); ctx.fill(); });
  ctx.beginPath(); ctx.roundRect(x, y, 46, 7, 4); ctx.fillStyle = shade(col, -0.1); ctx.fill();         // back
  ctx.beginPath(); ctx.roundRect(x, y + 3, 5.5, 15, 3); ctx.roundRect(x + 40.5, y + 3, 5.5, 15, 3); ctx.fillStyle = shade(col, -0.05); ctx.fill();
  for (let i = 0; i < 2; i++) {
    const g = ctx.createLinearGradient(0, y + 6, 0, y + 17); g.addColorStop(0, shade(col, 0.15)); g.addColorStop(1, col);
    ctx.beginPath(); ctx.roundRect(x + 6 + i * 17.5, y + 6.5, 16.5, 10.5, 3); ctx.fillStyle = g; ctx.fill();
  }
  ctx.beginPath(); ctx.roundRect(x + 30, y + 4, 7, 6, 2); ctx.fillStyle = ac; ctx.fill();                // cushion
}

function coffee(ctx, x, y) {
  shadowed(ctx, 6, 3, () => { ctx.beginPath(); ctx.roundRect(x, y, 30, 14, 2.5); ctx.fillStyle = '#7a5a3e'; ctx.fill(); });
  const g = ctx.createLinearGradient(0, y, 0, y + 14); g.addColorStop(0, '#c49a6c'); g.addColorStop(1, '#a37b52');
  ctx.beginPath(); ctx.roundRect(x, y, 30, 14, 2.5); ctx.fillStyle = g; ctx.fill();
  // espresso machine
  ctx.beginPath(); ctx.roundRect(x + 3, y + 1.5, 11, 10, 2); ctx.fillStyle = '#2a2d35'; ctx.fill();
  ctx.fillStyle = '#c9ccd6'; ctx.fillRect(x + 5, y + 3.5, 7, 1.2);
  ctx.beginPath(); ctx.arc(x + 8.5, y + 8, 1.6, 0, Math.PI * 2); ctx.fillStyle = '#f1f1f4'; ctx.fill();
  ctx.fillStyle = '#3ecf8e'; ctx.beginPath(); ctx.arc(x + 12, y + 3.6, 0.6, 0, Math.PI * 2); ctx.fill();
  // mugs
  for (const mx of [19, 24]) { ctx.beginPath(); ctx.arc(x + mx, y + 7, 2.1, 0, Math.PI * 2); ctx.fillStyle = mx === 19 ? '#f1f1f4' : '#f5a524'; ctx.fill(); }
}

function cooler(ctx, x, y) {
  ctx.beginPath(); ctx.ellipse(x + 6, y + 15, 6.5, 2, 0, 0, Math.PI * 2); ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.fill();
  ctx.beginPath(); ctx.roundRect(x + 1, y + 6, 10, 9.5, 2); ctx.fillStyle = '#eceef2'; ctx.fill();
  ctx.fillStyle = '#3d7fd9'; ctx.fillRect(x + 4, y + 9, 1.4, 1.4); ctx.fillStyle = '#e5484d'; ctx.fillRect(x + 6.6, y + 9, 1.4, 1.4);
  const g = ctx.createLinearGradient(x, 0, x + 12, 0); g.addColorStop(0, 'rgba(120,180,255,.9)'); g.addColorStop(1, 'rgba(70,130,220,.9)');
  ctx.beginPath(); ctx.roundRect(x + 2, y, 8, 7, 3); ctx.fillStyle = g; ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.fillRect(x + 3.5, y + 1.2, 1, 4.5);
}

function shelf(ctx, x, y) {
  shadowed(ctx, 6, 3, () => { ctx.beginPath(); ctx.roundRect(x, y, 38, 12, 2); ctx.fillStyle = '#6b4e36'; ctx.fill(); });
  const g = ctx.createLinearGradient(0, y, 0, y + 12); g.addColorStop(0, '#a37b52'); g.addColorStop(1, '#7a5a3e');
  ctx.beginPath(); ctx.roundRect(x, y, 38, 12, 2); ctx.fillStyle = g; ctx.fill();
  const books = ['#e5484d', '#3d7fd9', '#f5a524', '#3ecf8e', '#a78bfa', '#ececf1', '#f472b6'];
  let bx = x + 2.5, i = (x * 7) % books.length;
  while (bx < x + 34) {
    const bw = 2 + ((bx * 13) % 3);
    ctx.fillStyle = books[i++ % books.length]; ctx.fillRect(bx, y + 2, bw, 8 - ((bx * 3) % 3));
    bx += bw + 0.6;
  }
}

const DECOR_DRAW = { plant, sofa, coffee, cooler, shelf };
const DECOR_SCALE = { plant: 1.5, cooler: 1.35, sofa: 1.15, coffee: 1.15, shelf: 1.15 };

/**
 * Static level art in two layers:
 *  floor = wood planks, carpet under the desk area, light pools
 *  room  = glass partitions, server cabinets, desks + chairs, office decor
 */
export function bakeLevel(scene, level) {
  if (level.office) {
    const keys = { floor: `ofloor-${level.id}`, room: `oroom-${level.id}` };
    if (scene.textures.exists(keys.floor)) return keys;
    const [fc, fctx] = canvas(W, H), [rc, rctx] = canvas(W, H);
    drawOffice(fctx, rctx, level.office, level);
    scene.textures.addCanvas(keys.floor, fc); scene.textures.addCanvas(keys.room, rc);
    return keys;
  }
  const ac = level.accentColor; const keys = { floor: `floor3-${level.id}`, room: `room3-${level.id}` };
  if (scene.textures.exists(keys.floor)) return keys;
  const props = level.props;

  // Floor
  let [c, ctx] = canvas(W, H);
  ctx.fillStyle = '#16181d'; ctx.fillRect(0, 0, W, H);
  ctx.save();
  ctx.beginPath(); ctx.roundRect(FX, FY, FW, FH, 10); ctx.clip();
  woodFloor(ctx, level);
  if (props.desks.length) {
    const xs = props.desks.map(d => d.x), ys = props.desks.map(d => d.y);
    const x0 = Math.min(...xs) - 16, y0 = Math.min(...ys) - 8, x1 = Math.max(...xs) + 46 + 16, y1 = Math.max(...ys) + 40 + 10;
    if (x1 - x0 < 260) carpet(ctx, x0, y0, x1 - x0, y1 - y0, ac);
    else for (const d of props.desks) carpet(ctx, d.x - 12, d.y - 6, 70, 52, ac);
  }
  // Warm ceiling light pools
  for (const [lx, ly, r, a] of [[W * 0.27, H * 0.33, 240, 0.12], [W * 0.73, H * 0.52, 260, 0.10], [W * 0.5, H * 0.78, 210, 0.07]]) {
    const g = ctx.createRadialGradient(lx, ly, 0, lx, ly, r);
    g.addColorStop(0, `rgba(255,236,205,${a})`); g.addColorStop(1, 'rgba(255,236,205,0)');
    ctx.fillStyle = g; ctx.fillRect(FX, FY, FW, FH);
  }
  const vig = ctx.createRadialGradient(W / 2, H / 2, 220, W / 2, H / 2, 480);
  vig.addColorStop(0, 'rgba(0,0,0,0)'); vig.addColorStop(1, 'rgba(0,0,0,.28)');
  ctx.fillStyle = vig; ctx.fillRect(FX, FY, FW, FH);
  // Wall shadow cast onto the floor along the edges
  for (const [x, y, w, h, x2, y2] of [[FX, FY, FW, 10, 0, 1], [FX, FY, 8, FH, 1, 0], [FX + FW - 8, FY, 8, FH, -1, 0]]) {
    const g = ctx.createLinearGradient(x2 < 0 ? x + w : x, y, x2 < 0 ? x : x + w * x2, y + h * y2);
    g.addColorStop(0, 'rgba(0,0,0,.35)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
  }
  ctx.restore();
  // Baseboard
  ctx.strokeStyle = '#2c2f37'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(FX - 1, FY - 1, FW + 2, FH + 2, 11); ctx.stroke();
  ctx.strokeStyle = hexA(ac, 0.25); ctx.lineWidth = 0.8;
  ctx.beginPath(); ctx.moveTo(FX + 30, FY - 1.5); ctx.lineTo(FX + FW - 30, FY - 1.5); ctx.stroke();
  scene.textures.addCanvas(keys.floor, c);

  // Room
  [c, ctx] = canvas(W, H);
  if (props.cable) {
    const x = 200, y = 355, w = 260, h = 8;
    ctx.beginPath(); ctx.roundRect(x, y, w, h, 4); ctx.fillStyle = '#2a2e38'; ctx.fill();
    ctx.save(); ctx.clip(); ctx.strokeStyle = 'rgba(255,255,255,.06)'; ctx.lineWidth = 2;
    for (let i = x - 10; i < x + w; i += 8) { ctx.beginPath(); ctx.moveTo(i, y + h); ctx.lineTo(i + 8, y); ctx.stroke(); }
    ctx.restore();
    ctx.fillStyle = '#f5a524'; ctx.fillRect(x + 2, y + 0.6, 6, 0.8); ctx.fillRect(x + w - 8, y + 0.6, 6, 0.8);
  }
  for (const w of level.walls) if (!isPerimeter(w)) glassWall(ctx, w, ac);
  for (const r of props.racks) rack(ctx, r, ac);
  for (const d of props.desks) desk(ctx, d, ac);
  for (const item of level.decor || []) {
    const k = DECOR_SCALE[item.type] || 1, cx = item.x + item.w / 2, cy = item.y + item.h;
    const b = DECOR_TYPES[item.type];
    ctx.save(); ctx.translate(cx, cy); ctx.scale(k, k); ctx.translate(-b.w / 2, -b.h);
    DECOR_DRAW[item.type]?.(ctx, 0, 0, ac);
    ctx.restore();
  }
  scene.textures.addCanvas(keys.room, c);
  return keys;
}

export const ALL_SKIN_IDS = SKINS.map(s => s.id);
