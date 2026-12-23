// Office floor plans + art. Replaces the v1 server-room layout with a real
// open-plan office: back wall with windows/TV, desk rows, glass meeting room,
// glass server closet, kitchen and lounge. Furniture has a front face and a
// soft shadow so it reads as 3/4 view rather than flat stickers.
//
// Each layout item: { t: type, x, y, w?, h? }. collidersOf() turns the layout
// into blocking rects; drawOffice() bakes the floor and room layers.

const W = 800, H = 520;
export const FLOOR = { x: 34, y: 34, r: 766, b: 456 };
const WALL_H = 54;                                   // back wall face height

// ── Layout (chapter template; even chapters are mirrored) ───────────────────
export const OFFICE_TEMPLATE = {
  zones: [
    { kind: 'carpet', x: 34, y: 88, w: 732, h: 368 },
    { kind: 'raised', x: 34, y: 88, w: 160, h: 86 },
    { kind: 'tile', x: 600, y: 88, w: 166, h: 86 },
    { kind: 'wood', x: 34, y: 330, w: 196, h: 126 },
    { kind: 'meeting', x: 598, y: 296, w: 168, h: 160 },
  ],
  wall: [
    { t: 'window', x: 214, w: 74 }, { t: 'window', x: 300, w: 74 },
    { t: 'tv', x: 398, w: 86 }, { t: 'whiteboard', x: 498, w: 74 }, { t: 'clock', x: 584 },
  ],
  items: [
    // Server closet (top-left)
    { t: 'rack', x: 42, y: 96 }, { t: 'rack', x: 78, y: 96 }, { t: 'rack', x: 114, y: 96 }, { t: 'rack', x: 150, y: 96 },
    { t: 'glassV', x: 192, y: 88, h: 88 },
    { t: 'glassH', x: 34, y: 174, w: 112 },
    // Kitchen (top-right)
    { t: 'counter', x: 606, y: 88, w: 126 }, { t: 'fridge', x: 738, y: 86 },
    { t: 'island', x: 640, y: 138, w: 80, h: 18 },
    // Desk rows
    { t: 'desk', x: 236, y: 196 }, { t: 'desk', x: 284, y: 196 }, { t: 'desk', x: 332, y: 196 },
    { t: 'desk', x: 440, y: 196 }, { t: 'desk', x: 488, y: 196 },
    { t: 'desk', x: 236, y: 266 }, { t: 'desk', x: 284, y: 266 },
    { t: 'desk', x: 440, y: 266 }, { t: 'desk', x: 488, y: 266 }, { t: 'desk', x: 536, y: 266 },
    { t: 'printer', x: 380, y: 92 },
    // Meeting room (bottom-right)
    { t: 'glassH', x: 646, y: 296, w: 120 },
    { t: 'glassV', x: 598, y: 296, h: 160 },
    { t: 'meetingTable', x: 640, y: 352, w: 96, h: 40 },
    // Lounge (bottom-left)
    { t: 'rug', x: 52, y: 352, w: 160, h: 92 },
    { t: 'sofa', x: 70, y: 420, w: 96 },
    { t: 'armchair', x: 182, y: 380 },
    { t: 'coffeeTable', x: 92, y: 378, w: 54, h: 22 },
    { t: 'shelf', x: 36, y: 230, h: 70 },
    // Plants
    { t: 'plant', x: 200, y: 90 }, { t: 'plant', x: 572, y: 92 }, { t: 'plant', x: 38, y: 336 },
    { t: 'plant', x: 210, y: 424 }, { t: 'plant', x: 572, y: 424 }, { t: 'plant', x: 404, y: 196 },
  ],
  npcSlots: [{ x: 664, y: 310 }, { x: 116, y: 316 }, { x: 392, y: 330 }],
  playerStart: { x: 300, y: 380 },
};

// ── Geometry ────────────────────────────────────────────────────────────────
const SIZES = {
  rack: [32, 18], desk: [44, 36], printer: [26, 20], fridge: [24, 34], plant: [18, 18],
  armchair: [24, 24],
};
function size(it) {
  const s = SIZES[it.t];
  if (it.t === 'counter') return [it.w, 22];
  if (it.t === 'sofa') return [it.w, 24];
  if (it.t === 'shelf') return [12, it.h];
  if (it.t === 'glassH') return [it.w, 4];
  if (it.t === 'glassV') return [4, it.h];
  return s || [it.w, it.h];
}
const FLOOR_ONLY = new Set(['rug']);

export function mirrorLayout(L) {
  const mx = (x, w) => W - x - w;
  const mi = it => { const [w] = size(it); return { ...it, x: mx(it.x, w) }; };
  return {
    ...L,
    zones: L.zones.map(z => ({ ...z, x: mx(z.x, z.w) })),
    wall: L.wall.map(d => ({ ...d, x: mx(d.x, d.w || 22) })),
    items: L.items.map(mi),
    npcSlots: L.npcSlots.map(s => ({ ...s, x: mx(s.x, 20) })),
    playerStart: { ...L.playerStart, x: mx(L.playerStart.x, 20) },
  };
}

export function collidersOf(L) {
  const out = [{ x: 0, y: 0, w: W, h: FLOOR.y + 50 }];                 // back wall
  for (const it of L.items) {
    if (FLOOR_ONLY.has(it.t)) continue;
    const [w, h] = size(it);
    if (it.t === 'meetingTable') out.push({ x: it.x - 8, y: it.y - 10, w: w + 16, h: h + 20 });
    else if (it.t === 'plant') out.push({ x: it.x + 3, y: it.y + 8, w: 12, h: 10 });
    else out.push({ x: it.x, y: it.y, w, h });
  }
  return out;
}
export const racksOf = L => L.items.filter(i => i.t === 'rack').map(({ x, y }) => ({ x, y }));

/**
 * Equipment that can break: every desk PC and server rack.
 * Terminal coords follow the old 24×20 box convention (t.x, t.y = box top-left);
 * `approach` is where the player stands to work on it (player hit-box top-left).
 */
export function incidentAnchors(L) {
  const out = [];
  for (const it of L.items) {
    if (it.t === 'desk') out.push({ x: it.x + 10, y: it.y - 4, kind: 'desk', approach: { x: it.x + 12, y: it.y + 38 } });
    if (it.t === 'rack') out.push({ x: it.x + 4, y: it.y - 1, kind: 'rack', approach: { x: it.x + 6, y: it.y + 22 } });
  }
  return out;
}

// ── Drawing helpers ─────────────────────────────────────────────────────────
function hexA(c, a) { const n = parseInt(c.slice(1, 7), 16); return `rgba(${n >> 16 & 255},${n >> 8 & 255},${n & 255},${a})`; }
function mix(a, b, t) {
  const pa = parseInt(a.slice(1, 7), 16), pb = parseInt(b.slice(1, 7), 16);
  const ch = s => Math.round(((pa >> s) & 255) * (1 - t) + ((pb >> s) & 255) * t);
  return '#' + [16, 8, 0].map(s => ch(s).toString(16).padStart(2, '0')).join('');
}
const sh = (c, t) => t > 0 ? mix(c, '#ffffff', t) : mix(c, '#000000', -t);
function rrect(ctx, x, y, w, h, r, fill) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fillStyle = fill; ctx.fill(); }
function shadow(ctx, x, y, w, h, r = 3, a = 0.28) {
  ctx.save(); ctx.filter = 'blur(3px)'; rrect(ctx, x + 1, y + 3, w, h, r, `rgba(20,16,12,${a})`); ctx.restore();
}
/** Box in 3/4 view: footprint (x,y,w,h); front face of depth d at the bottom. */
function box(ctx, x, y, w, h, d, top, r = 3) {
  shadow(ctx, x, y, w, h, r);
  rrect(ctx, x, y, w, h, r, sh(top, -0.28));
  const g = ctx.createLinearGradient(0, y, 0, y + h - d);
  g.addColorStop(0, sh(top, 0.06)); g.addColorStop(1, top);
  rrect(ctx, x, y, w, h - d, r, g);
  ctx.fillStyle = 'rgba(255,255,255,.25)'; ctx.fillRect(x + r, y + 0.6, w - r * 2, 0.7);
}
function rnd(seed) { let s = seed; return () => ((s = (s * 16807) % 2147483647) / 2147483647); }

// ── Floors ──────────────────────────────────────────────────────────────────
function zone(ctx, z, ac, r) {
  ctx.save(); ctx.beginPath(); ctx.rect(z.x, z.y, z.w, z.h); ctx.clip();
  if (z.kind === 'carpet') {
    ctx.fillStyle = '#b7bac1'; ctx.fillRect(z.x, z.y, z.w, z.h);
    for (let y = z.y; y < z.y + z.h; y += 24) for (let x = z.x; x < z.x + z.w; x += 24) {
      ctx.fillStyle = ((x + y) / 24) % 2 ? 'rgba(0,0,0,.025)' : 'rgba(255,255,255,.03)';
      ctx.fillRect(x, y, 24, 24);
    }
    ctx.fillStyle = 'rgba(0,0,0,.035)';
    for (let i = 0; i < 1400; i++) ctx.fillRect(z.x + r() * z.w, z.y + r() * z.h, 0.8, 0.8);
  } else if (z.kind === 'wood') {
    ctx.fillStyle = '#c9a27a'; ctx.fillRect(z.x, z.y, z.w, z.h);
    for (let y = z.y; y < z.y + z.h; y += 10) {
      let x = z.x - r() * 60;
      while (x < z.x + z.w) {
        const len = 50 + r() * 60;
        ctx.fillStyle = sh('#c9a27a', (r() - 0.5) * 0.12); ctx.fillRect(x, y, len - 0.6, 9.4);
        x += len;
      }
    }
  } else if (z.kind === 'tile') {
    ctx.fillStyle = '#e9e7e2'; ctx.fillRect(z.x, z.y, z.w, z.h);
    ctx.fillStyle = 'rgba(0,0,0,.06)';
    for (let x = z.x; x < z.x + z.w; x += 16) ctx.fillRect(x, z.y, 0.6, z.h);
    for (let y = z.y; y < z.y + z.h; y += 16) ctx.fillRect(z.x, y, z.w, 0.6);
  } else if (z.kind === 'raised') {
    ctx.fillStyle = '#9ea3ad'; ctx.fillRect(z.x, z.y, z.w, z.h);
    for (let y = z.y; y < z.y + z.h; y += 20) for (let x = z.x; x < z.x + z.w; x += 20) {
      ctx.fillStyle = 'rgba(255,255,255,.08)'; ctx.fillRect(x + 1, y + 1, 18, 18);
      ctx.fillStyle = 'rgba(0,0,0,.1)'; ctx.fillRect(x + 3, y + 3, 1.2, 1.2); ctx.fillRect(x + 16, y + 16, 1.2, 1.2);
    }
  } else if (z.kind === 'meeting') {
    ctx.fillStyle = mix('#7d8492', ac, 0.18); ctx.fillRect(z.x, z.y, z.w, z.h);
    ctx.fillStyle = 'rgba(255,255,255,.035)';
    for (let y = z.y; y < z.y + z.h; y += 3) ctx.fillRect(z.x, y, z.w, 1);
  }
  ctx.restore();
}

// ── Back wall ───────────────────────────────────────────────────────────────
function backWall(ctx, L, ac, r) {
  const y0 = FLOOR.y, y1 = FLOOR.y + WALL_H;
  let g = ctx.createLinearGradient(0, y0, 0, y1);
  g.addColorStop(0, '#d9d4cb'); g.addColorStop(1, '#ebe7e0');
  ctx.fillStyle = g; ctx.fillRect(FLOOR.x, y0, FLOOR.r - FLOOR.x, WALL_H);
  // Accent stripe + baseboard
  ctx.fillStyle = hexA(ac, 0.55); ctx.fillRect(FLOOR.x, y1 - 14, FLOOR.r - FLOOR.x, 2);
  ctx.fillStyle = '#9b958c'; ctx.fillRect(FLOOR.x, y1 - 3, FLOOR.r - FLOOR.x, 3);
  // Floor contact shadow
  g = ctx.createLinearGradient(0, y1, 0, y1 + 10); g.addColorStop(0, 'rgba(0,0,0,.22)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g; ctx.fillRect(FLOOR.x, y1, FLOOR.r - FLOOR.x, 10);

  for (const d of L.wall) {
    if (d.t === 'window') {
      const x = d.x, y = y0 + 6, w = d.w, h = 30;
      rrect(ctx, x - 2, y - 2, w + 4, h + 4, 2, '#8d939c');
      g = ctx.createLinearGradient(0, y, 0, y + h);
      g.addColorStop(0, '#2a3b5c'); g.addColorStop(0.6, '#5a6f92'); g.addColorStop(1, '#e8b48a');
      ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
      // skyline
      ctx.fillStyle = '#1d2638';
      let bx = x;
      while (bx < x + w) { const bw = 6 + r() * 10, bh = 8 + r() * 16; ctx.fillRect(bx, y + h - bh, bw - 1, bh); bx += bw; }
      ctx.fillStyle = 'rgba(255,214,120,.8)';
      for (let i = 0; i < 14; i++) ctx.fillRect(x + r() * w, y + h - 3 - r() * 18, 1, 1);
      ctx.fillStyle = '#8d939c'; ctx.fillRect(x + w / 2 - 0.8, y, 1.6, h);
      ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.beginPath(); ctx.moveTo(x + 6, y); ctx.lineTo(x + 16, y); ctx.lineTo(x + 4, y + h); ctx.lineTo(x, y + h); ctx.lineTo(x, y + 8); ctx.fill();
      rrect(ctx, x - 4, y + h + 2, w + 8, 3, 1, '#c8c2b8');            // sill
    } else if (d.t === 'tv') {
      const x = d.x, y = y0 + 5, w = d.w, h = 34;
      shadow(ctx, x, y, w, h, 2, 0.25);
      rrect(ctx, x, y, w, h, 2.5, '#16181d');
      ctx.fillStyle = '#0d1117'; ctx.fillRect(x + 2, y + 2, w - 4, h - 4);
      // Dashboard: status tiles + line graph
      const cols = [ac, '#3ecf8e', '#f5a524', ac];
      for (let i = 0; i < 4; i++) { rrect(ctx, x + 4 + i * ((w - 8) / 4), y + 4, (w - 8) / 4 - 2, 7, 1, hexA(cols[i], 0.25)); ctx.fillStyle = cols[i]; ctx.fillRect(x + 6 + i * ((w - 8) / 4), y + 6.5, 6, 1.4); }
      ctx.strokeStyle = ac; ctx.lineWidth = 0.9; ctx.beginPath();
      for (let i = 0; i <= 20; i++) { const px = x + 4 + i * (w - 8) / 20, py = y + 26 - (Math.sin(i * 0.8) * 4 + r() * 5); i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
      ctx.stroke();
      ctx.strokeStyle = '#f2555a'; ctx.lineWidth = 0.7; ctx.beginPath();
      for (let i = 0; i <= 20; i++) { const px = x + 4 + i * (w - 8) / 20, py = y + 29 - r() * 3 - (i > 14 ? 6 : 0); i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
      ctx.stroke();
    } else if (d.t === 'whiteboard') {
      const x = d.x, y = y0 + 7, w = d.w, h = 28;
      shadow(ctx, x, y, w, h, 1, 0.2);
      rrect(ctx, x, y, w, h, 1.5, '#b9bcc2'); ctx.fillStyle = '#fbfbf9'; ctx.fillRect(x + 1.5, y + 1.5, w - 3, h - 3);
      ctx.strokeStyle = '#3d7fd9'; ctx.lineWidth = 0.8; ctx.strokeRect(x + 6, y + 6, 14, 8); ctx.strokeRect(x + 30, y + 6, 14, 8);
      ctx.beginPath(); ctx.moveTo(x + 20, y + 10); ctx.lineTo(x + 30, y + 10); ctx.stroke();
      ctx.strokeStyle = '#e5484d'; ctx.beginPath(); ctx.moveTo(x + 44, y + 10); ctx.lineTo(x + 54, y + 18); ctx.stroke();
      ctx.strokeRect(x + 54, y + 15, 12, 7);
      ctx.fillStyle = '#7c8290'; for (let i = 0; i < 3; i++) ctx.fillRect(x + 6, y + 18 + i * 2.5, 18 - i * 4, 0.8);
      rrect(ctx, x + 8, y + h, w - 16, 2, 1, '#9ea3ad');
    } else if (d.t === 'clock') {
      const cx = d.x + 9, cy = y0 + 18;
      ctx.beginPath(); ctx.arc(cx, cy, 8, 0, Math.PI * 2); ctx.fillStyle = '#2b2f38'; ctx.fill();
      ctx.beginPath(); ctx.arc(cx, cy, 6.6, 0, Math.PI * 2); ctx.fillStyle = '#fbfbf9'; ctx.fill();
      ctx.strokeStyle = '#2b2f38'; ctx.lineWidth = 0.9; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx, cy - 4.5); ctx.moveTo(cx, cy); ctx.lineTo(cx + 3.2, cy + 1); ctx.stroke();
    }
  }
}

// ── Furniture ───────────────────────────────────────────────────────────────
function chair(ctx, cx, cy, col = '#3a3f4b') {
  ctx.beginPath(); ctx.ellipse(cx, cy + 3, 6, 2.4, 0, 0, Math.PI * 2); ctx.fillStyle = 'rgba(20,16,12,.25)'; ctx.fill();
  rrect(ctx, cx - 5.5, cy - 4, 11, 9, 3.5, sh(col, -0.15));
  rrect(ctx, cx - 5, cy - 4, 10, 6.5, 3, col);
  rrect(ctx, cx - 4.5, cy + 2.5, 9, 4, 2, sh(col, -0.3));                 // backrest (towards viewer)
}

const DRAW = {
  rack(ctx, it) {
    box(ctx, it.x, it.y, 32, 18, 5, '#3d4452', 2.5);
    for (let i = 0; i < 2; i++) rrect(ctx, it.x + 3, it.y + 6 + i * 3, 26, 1.8, 0.8, 'rgba(0,0,0,.35)');
  },
  desk(ctx, it, ac) {
    const { x, y } = it;
    chair(ctx, x + 22, y + 29);
    box(ctx, x, y, 44, 22, 5, '#f1eee8', 2.5);
    // monitor
    rrect(ctx, x + 12, y + 0.5, 20, 11, 1.8, '#1d2027');
    const g = ctx.createLinearGradient(0, y + 1.5, 0, y + 10.5);
    g.addColorStop(0, mix('#1b2433', ac, 0.35)); g.addColorStop(1, '#141922');
    rrect(ctx, x + 13.2, y + 1.6, 17.6, 8.4, 1.2, g);
    ctx.fillStyle = hexA(ac, 0.9);
    for (const [dx, dy, w] of [[15, 3.2, 7], [15, 5.2, 11], [17, 7.2, 8]]) ctx.fillRect(x + dx, y + dy, w, 0.9);
    rrect(ctx, x + 19.5, y + 11.2, 5, 2, 0.8, '#1d2027');
    // keyboard, mouse, mug
    rrect(ctx, x + 14, y + 13, 16, 3.6, 1, '#cfd2d8');
    ctx.beginPath(); ctx.ellipse(x + 33.5, y + 14.8, 1.4, 1.9, 0, 0, Math.PI * 2); ctx.fillStyle = '#cfd2d8'; ctx.fill();
    ctx.beginPath(); ctx.arc(x + 6, y + 12, 2.3, 0, Math.PI * 2); ctx.fillStyle = ac; ctx.fill();
    ctx.beginPath(); ctx.arc(x + 6, y + 12, 1.3, 0, Math.PI * 2); ctx.fillStyle = '#5a3a24'; ctx.fill();
  },
  printer(ctx, it) {
    box(ctx, it.x, it.y, 26, 20, 6, '#e4e5e9', 2);
    rrect(ctx, it.x + 4, it.y + 3, 18, 3, 1, '#2b2f38');
    ctx.fillStyle = '#fff'; ctx.fillRect(it.x + 7, it.y + 6, 12, 5);
    ctx.fillStyle = '#3ecf8e'; ctx.fillRect(it.x + 20, it.y + 9, 2, 1.2);
  },
  counter(ctx, it, ac) {
    box(ctx, it.x, it.y, it.w, 22, 8, '#f4f2ee', 2);
    ctx.fillStyle = sh('#5b6474', 0); ctx.fillRect(it.x, it.y + 14, it.w, 8);
    for (let x = it.x + 2; x < it.x + it.w - 4; x += 21) { ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.fillRect(x, it.y + 15, 19, 6); ctx.fillStyle = '#c9ccd6'; ctx.fillRect(x + 8, it.y + 16.5, 4, 0.8); }
    // sink, coffee machine, fruit bowl
    rrect(ctx, it.x + 10, it.y + 3, 18, 8, 2, '#c7cbd2'); rrect(ctx, it.x + 12, it.y + 4.5, 14, 5, 1.5, '#aeb3bb');
    rrect(ctx, it.x + 44, it.y + 1, 14, 11, 2, '#2b2f38'); ctx.fillStyle = ac; ctx.fillRect(it.x + 47, it.y + 3, 8, 1.2);
    ctx.beginPath(); ctx.arc(it.x + 51, it.y + 8.5, 1.8, 0, Math.PI * 2); ctx.fillStyle = '#fff'; ctx.fill();
    ctx.beginPath(); ctx.ellipse(it.x + 84, it.y + 7, 7, 4, 0, 0, Math.PI * 2); ctx.fillStyle = '#e6e2da'; ctx.fill();
    for (const [dx, c] of [[-3, '#e5484d'], [1, '#f5a524'], [4, '#3ecf8e']]) { ctx.beginPath(); ctx.arc(it.x + 84 + dx, it.y + 6, 2, 0, Math.PI * 2); ctx.fillStyle = c; ctx.fill(); }
  },
  fridge(ctx, it) {
    box(ctx, it.x, it.y, 24, 34, 22, '#dfe2e7', 2.5);
    ctx.fillStyle = 'rgba(0,0,0,.12)'; ctx.fillRect(it.x + 1, it.y + 22, 22, 0.8);
    rrect(ctx, it.x + 19, it.y + 15, 1.6, 6, 0.8, '#9ea3ad'); rrect(ctx, it.x + 19, it.y + 24, 1.6, 6, 0.8, '#9ea3ad');
  },
  island(ctx, it) {
    box(ctx, it.x, it.y, it.w, it.h, 6, '#c9a27a', 3);
    for (let x = it.x + 10; x < it.x + it.w; x += 24) {
      ctx.beginPath(); ctx.arc(x, it.y + it.h + 6, 4, 0, Math.PI * 2); ctx.fillStyle = '#2b2f38'; ctx.fill();
      ctx.beginPath(); ctx.arc(x, it.y + it.h + 5.4, 3, 0, Math.PI * 2); ctx.fillStyle = '#4a505c'; ctx.fill();
    }
    ctx.beginPath(); ctx.arc(it.x + 20, it.y + 6, 2.2, 0, Math.PI * 2); ctx.fillStyle = '#fff'; ctx.fill();
  },
  glassH(ctx, it, ac) {
    const { x, y, w } = it, ph = 18;
    ctx.fillStyle = 'rgba(20,16,12,.18)'; ctx.fillRect(x, y + 3, w, 3);
    const g = ctx.createLinearGradient(0, y - ph, 0, y + 2);
    g.addColorStop(0, 'rgba(190,220,245,.35)'); g.addColorStop(1, 'rgba(150,190,225,.55)');
    ctx.fillStyle = g; ctx.fillRect(x, y - ph, w, ph + 2);
    ctx.fillStyle = '#6c7482'; ctx.fillRect(x, y - ph - 1, w, 1.6); ctx.fillRect(x, y + 1, w, 2.4);
    for (let px = x + 30; px < x + w - 4; px += 30) ctx.fillRect(px, y - ph, 1.4, ph + 2);
    ctx.fillStyle = 'rgba(255,255,255,.35)';
    for (let px = x + 6; px < x + w - 10; px += 30) { ctx.beginPath(); ctx.moveTo(px, y); ctx.lineTo(px + 4, y); ctx.lineTo(px + 12, y - ph); ctx.lineTo(px + 8, y - ph); ctx.fill(); }
    ctx.fillStyle = hexA(ac, 0.7); ctx.fillRect(x, y - 6, w, 1.2);                 // frosted manifestation band
  },
  glassV(ctx, it) {
    const { x, y, h } = it;
    ctx.fillStyle = 'rgba(20,16,12,.18)'; ctx.fillRect(x + 3, y + 2, 3, h);
    ctx.fillStyle = 'rgba(160,200,235,.5)'; ctx.fillRect(x, y - 18, 4, h + 18);
    ctx.fillStyle = '#6c7482'; ctx.fillRect(x, y - 19, 4, 1.6); ctx.fillRect(x + 2.6, y - 18, 1.4, h + 18);
    ctx.fillStyle = 'rgba(255,255,255,.4)'; ctx.fillRect(x + 0.6, y - 16, 0.8, h + 12);
  },
  meetingTable(ctx, it, ac) {
    const { x, y, w, h } = it;
    const n = Math.floor(w / 24);
    for (let i = 0; i < n; i++) { const cx = x + 12 + i * (w - 24) / Math.max(1, n - 1); chair(ctx, cx, y - 6, '#4a505c'); }
    box(ctx, x, y, w, h, 6, '#d8c3a5', h / 2.2);
    for (let i = 0; i < n; i++) { const cx = x + 12 + i * (w - 24) / Math.max(1, n - 1); chair(ctx, cx, y + h + 6, '#4a505c'); }
    rrect(ctx, x + w / 2 - 10, y + 6, 20, 12, 1.5, '#2b2f38');                    // laptop
    rrect(ctx, x + w / 2 - 8.5, y + 7.5, 17, 8, 1, mix('#1b2433', ac, 0.4));
    ctx.beginPath(); ctx.arc(x + 14, y + 10, 2.2, 0, Math.PI * 2); ctx.fillStyle = '#fff'; ctx.fill();
    ctx.beginPath(); ctx.arc(x + w - 16, y + 22, 2.2, 0, Math.PI * 2); ctx.fillStyle = ac; ctx.fill();
  },
  rug(ctx, it, ac) {
    const { x, y, w, h } = it;
    ctx.save(); ctx.filter = 'blur(1.5px)'; rrect(ctx, x, y + 1.5, w, h, 8, 'rgba(20,16,12,.2)'); ctx.restore();
    rrect(ctx, x, y, w, h, 8, mix('#e9e3d8', ac, 0.08));
    ctx.strokeStyle = hexA(ac, 0.45); ctx.lineWidth = 2; ctx.beginPath(); ctx.roundRect(x + 6, y + 6, w - 12, h - 12, 5); ctx.stroke();
  },
  sofa(ctx, it, ac) {
    const { x, y, w } = it, col = mix('#56606f', ac, 0.18);
    shadow(ctx, x, y, w, 24, 6);
    rrect(ctx, x, y + 10, w, 14, 5, sh(col, -0.25));                               // base/front
    const n = Math.max(2, Math.round((w - 12) / 30));
    for (let i = 0; i < n; i++) {
      const cw = (w - 12) / n;
      const g = ctx.createLinearGradient(0, y + 3, 0, y + 17); g.addColorStop(0, sh(col, 0.18)); g.addColorStop(1, col);
      rrect(ctx, x + 6 + i * cw + 0.5, y + 3, cw - 1, 14, 3, g);
    }
    rrect(ctx, x, y + 2, 7, 21, 3.5, sh(col, -0.08)); rrect(ctx, x + w - 7, y + 2, 7, 21, 3.5, sh(col, -0.08));
    rrect(ctx, x + w - 22, y + 4, 10, 8, 3, ac); rrect(ctx, x + 12, y + 4, 10, 8, 3, '#f1eee8');
  },
  armchair(ctx, it) {
    const { x, y } = it, col = '#c48a5a';
    shadow(ctx, x, y, 24, 24, 6);
    rrect(ctx, x, y, 24, 24, 6, sh(col, -0.25));
    rrect(ctx, x + 3, y + 3, 18, 16, 4, col);
    rrect(ctx, x, y + 2, 5, 20, 2.5, sh(col, -0.1)); rrect(ctx, x + 19, y + 2, 5, 20, 2.5, sh(col, -0.1));
  },
  coffeeTable(ctx, it) {
    const { x, y, w, h } = it;
    box(ctx, x, y, w, h, 4, '#8a5f3e', h / 2);
    rrect(ctx, x + 8, y + 4, 12, 8, 1, '#e5484d'); rrect(ctx, x + 10, y + 3, 12, 8, 1, '#3d7fd9');
    ctx.beginPath(); ctx.arc(x + w - 12, y + 8, 2.4, 0, Math.PI * 2); ctx.fillStyle = '#fff'; ctx.fill();
  },
  shelf(ctx, it) {
    const { x, y, h } = it;
    box(ctx, x, y, 12, h, 3, '#a37b52', 1.5);
    const books = ['#e5484d', '#3d7fd9', '#f5a524', '#3ecf8e', '#a78bfa', '#ececf1'];
    for (let by = y + 3, i = 0; by < y + h - 6; by += 3.2, i++) { ctx.fillStyle = books[i % books.length]; ctx.fillRect(x + 2, by, 6 + (i % 3), 2.4); }
  },
  plant(ctx, it) {
    const cx = it.x + 9, cy = it.y + 10;
    ctx.beginPath(); ctx.ellipse(cx, cy + 8, 7, 2.6, 0, 0, Math.PI * 2); ctx.fillStyle = 'rgba(20,16,12,.28)'; ctx.fill();
    rrect(ctx, cx - 5, cy + 1, 10, 8, 2.5, '#efede8'); ctx.fillStyle = 'rgba(0,0,0,.08)'; ctx.fillRect(cx - 5, cy + 6, 10, 3);
    const leaves = [[-6, -2, -0.9], [6, -2, 0.9], [0, -8, 0], [-3.5, -6.5, -0.4], [3.5, -6.5, 0.4], [-7, 2, -1.4], [7, 2, 1.4], [0, -3, 0.1]];
    for (const [dx, dy, rot] of leaves) {
      ctx.save(); ctx.translate(cx + dx * 0.55, cy + dy * 0.55); ctx.rotate(rot);
      const g = ctx.createLinearGradient(0, -7, 0, 3); g.addColorStop(0, '#7bd88a'); g.addColorStop(1, '#2e8b4c');
      ctx.beginPath(); ctx.ellipse(0, -2.5, 2.8, 6.2, 0, 0, Math.PI * 2); ctx.fillStyle = g; ctx.fill();
      ctx.restore();
    }
  },
};

/** Bake floor (zones, rugs, light) and room (wall + furniture) canvases. */
export function drawOffice(floorCtx, roomCtx, L, level) {
  const ac = level.accentColor; const r = rnd(level.id * 131 + 17);
  const f = floorCtx;
  f.fillStyle = '#23262d'; f.fillRect(0, 0, W, H);
  for (const z of L.zones) zone(f, z, ac, r);
  for (const it of L.items) if (FLOOR_ONLY.has(it.t)) DRAW[it.t](f, it, ac);
  // Daylight from the windows + ceiling lights
  let g = f.createLinearGradient(0, FLOOR.y + WALL_H, 0, FLOOR.y + WALL_H + 160);
  g.addColorStop(0, 'rgba(255,245,225,.14)'); g.addColorStop(1, 'rgba(255,245,225,0)');
  f.fillStyle = g; f.fillRect(FLOOR.x, FLOOR.y + WALL_H, FLOOR.r - FLOOR.x, 160);
  const vig = f.createRadialGradient(W / 2, H / 2, 240, W / 2, H / 2, 520);
  vig.addColorStop(0, 'rgba(0,0,0,0)'); vig.addColorStop(1, 'rgba(10,8,6,.22)');
  f.fillStyle = vig; f.fillRect(FLOOR.x, FLOOR.y, FLOOR.r - FLOOR.x, FLOOR.b - FLOOR.y);
  // Side walls (thin, seen from above)
  f.fillStyle = '#cfc9bf'; f.fillRect(FLOOR.x - 6, FLOOR.y, 6, FLOOR.b - FLOOR.y); f.fillRect(FLOOR.r, FLOOR.y, 6, FLOOR.b - FLOOR.y);
  f.fillStyle = '#cfc9bf'; f.fillRect(FLOOR.x - 6, FLOOR.b, FLOOR.r - FLOOR.x + 12, 6);

  const c = roomCtx;
  backWall(c, L, ac, r);
  // Draw back-to-front so nearer furniture overlaps further furniture.
  const items = L.items.filter(it => !FLOOR_ONLY.has(it.t)).sort((a, b) => (a.y + size(a)[1]) - (b.y + size(b)[1]));
  for (const it of items) DRAW[it.t]?.(c, it, ac);
}
