// Character art: smooth vector avatars drawn with Canvas 2D, then baked into
// sprite-sheet frames by bake.js (Phaser only blits the images).
//
// Frame of reference (world px, drawn at 2× by the baker):
//   player: draw(ctx, cx, top, bob, legSwing, accent) — head ≈ top+8, feet at top+31
//   NPC:    drawNPC(ctx, cx, top, bob, color, role, phase) — feet at top+29

const SKIN_TONE = '#f2c7a0', SKIN_SHADE = '#dba67c';
const OUTLINE = 'rgba(6, 8, 12, 0.55)';

// ── Helpers ─────────────────────────────────────────────────────────────────
function hex(c) { const n = parseInt(c.slice(1, 7), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
/** Lighten (amt > 0) or darken (amt < 0) a #rrggbb colour. */
export function shade(c, amt) {
  const [r, g, b] = hex(c);
  const f = v => Math.round(amt > 0 ? v + (255 - v) * amt : v * (1 + amt));
  return '#' + [r, g, b].map(v => f(v).toString(16).padStart(2, '0')).join('');
}
function alpha(c, a) { const [r, g, b] = hex(c); return `rgba(${r},${g},${b},${a})`; }

function vgrad(ctx, y0, y1, top, bottom) {
  const g = ctx.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, top); g.addColorStop(1, bottom); return g;
}
function rr(ctx, x, y, w, h, r, fill, stroke = OUTLINE) {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = fill; ctx.fill();
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 0.8; ctx.stroke(); }
}
function circle(ctx, x, y, r, fill, stroke = OUTLINE) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill; ctx.fill();
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 0.8; ctx.stroke(); }
}
function ellipse(ctx, x, y, rx, ry, fill) { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fillStyle = fill; ctx.fill(); }

/** Legs + shoes with a small alternating lift from the walk cycle. */
function legs(ctx, cx, top, ls, pants, shoes) {
  const lift = v => Math.max(0, v) * 0.35;
  const yl = top + 24 - lift(ls), yr = top + 24 - lift(-ls);
  rr(ctx, cx - 5, yl, 4.2, 6.5, 2, pants);
  rr(ctx, cx + 0.8, yr, 4.2, 6.5, 2, pants);
  rr(ctx, cx - 5.6, yl + 5, 5.2, 2.6, 1.3, shoes);
  rr(ctx, cx + 0.4, yr + 5, 5.2, 2.6, 1.3, shoes);
}
/** Torso as a soft rounded block with top-light gradient. */
function torso(ctx, cx, y, color, w = 16, h = 12) {
  rr(ctx, cx - w / 2, y, w, h, 5, vgrad(ctx, y, y + h, shade(color, 0.12), shade(color, -0.18)));
  ctx.beginPath(); ctx.roundRect(cx - w / 2 + 1.5, y + 1, w - 3, 1.4, 1);
  ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.fill();
}
function arms(ctx, cx, y, ls, color, hand = SKIN_TONE) {
  const sw = ls * 0.3;
  rr(ctx, cx - 10.6, y + 1 + sw, 3.4, 8.5, 1.7, shade(color, -0.08));
  rr(ctx, cx + 7.2, y + 1 - sw, 3.4, 8.5, 1.7, shade(color, -0.08));
  circle(ctx, cx - 8.9, y + 9.6 + sw, 1.7, hand, null);
  circle(ctx, cx + 8.9, y + 9.6 - sw, 1.7, hand, null);
}
function head(ctx, cx, cy, r = 7.6, tone = SKIN_TONE) {
  const g = ctx.createRadialGradient(cx - 2.5, cy - 3, 1, cx, cy, r + 1);
  g.addColorStop(0, shade(tone, 0.12)); g.addColorStop(1, SKIN_SHADE);
  circle(ctx, cx, cy, r, g);
}
function eyes(ctx, cx, y, gap = 3, col = '#1b1d26') {
  for (const s of [-1, 1]) {
    ellipse(ctx, cx + s * gap, y, 1.15, 1.55, col);
    ellipse(ctx, cx + s * gap + 0.4, y - 0.6, 0.45, 0.45, 'rgba(255,255,255,.9)');
  }
}
function smile(ctx, cx, y, col = '#9a5a3c') {
  ctx.beginPath(); ctx.arc(cx, y, 1.8, 0.25, Math.PI - 0.25);
  ctx.strokeStyle = col; ctx.lineWidth = 0.8; ctx.lineCap = 'round'; ctx.stroke();
}
function cheeks(ctx, cx, y) { ellipse(ctx, cx - 4.6, y, 1.3, 0.8, 'rgba(255,120,120,.25)'); ellipse(ctx, cx + 4.6, y, 1.3, 0.8, 'rgba(255,120,120,.25)'); }
/** Glow used on lenses, LEDs and visors. */
function glow(ctx, color, blur, fn) { ctx.save(); ctx.shadowColor = color; ctx.shadowBlur = blur; fn(); ctx.restore(); }

// ── Player skins ────────────────────────────────────────────────────────────
export const SKINS = [
  { id: 'hacker', name: 'Hacker', desc: 'Hoodie, glowing glasses', xpCost: 0,
    draw: (ctx, cx, py, bob, ls, ac) => {
      const t = py + bob;
      legs(ctx, cx, py, ls, '#2b3040', '#e9ecf2');
      arms(ctx, cx, t + 14, ls, '#353b4f');
      torso(ctx, cx, t + 14, '#353b4f');
      // Pocket + strings
      rr(ctx, cx - 4.5, t + 20.5, 9, 3.6, 1.6, 'rgba(0,0,0,.18)', null);
      ctx.strokeStyle = ac; ctx.lineWidth = 0.8; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(cx - 2, t + 15); ctx.lineTo(cx - 2.4, t + 19); ctx.moveTo(cx + 2, t + 15); ctx.lineTo(cx + 2.4, t + 19); ctx.stroke();
      // Hood behind head
      circle(ctx, cx, t + 8.4, 9.4, vgrad(ctx, t, t + 17, '#41485f', '#2a2f3f'));
      head(ctx, cx, t + 9, 6.8);
      // Fringe
      ctx.beginPath(); ctx.ellipse(cx, t + 4.2, 6.6, 3, 0, Math.PI, 0); ctx.fillStyle = '#3b2c25'; ctx.fill();
      // Glasses
      glow(ctx, ac, 4, () => {
        rr(ctx, cx - 5.8, t + 7.6, 4.8, 3.2, 1.3, alpha(ac, 0.85), '#11131a');
        rr(ctx, cx + 1, t + 7.6, 4.8, 3.2, 1.3, alpha(ac, 0.85), '#11131a');
      });
      ctx.fillStyle = '#11131a'; ctx.fillRect(cx - 1, t + 8.6, 2, 0.8);
      ellipse(ctx, cx - 4.4, t + 8.3, 0.9, 0.5, 'rgba(255,255,255,.7)');
      smile(ctx, cx, t + 11.8);
    } },

  { id: 'astronaut', name: 'Astronaut', desc: 'Zero-gravity SRE', xpCost: 100,
    draw: (ctx, cx, py, bob, ls, ac) => {
      const t = py + bob;
      legs(ctx, cx, py, ls, '#e4e8ef', '#9aa3b5');
      // Backpack peeking out
      rr(ctx, cx - 9.5, t + 13, 19, 11, 4, '#b8c0ce');
      arms(ctx, cx, t + 14, ls, '#eef1f6', '#c9d0dc');
      torso(ctx, cx, t + 14, '#f3f5f9');
      rr(ctx, cx - 4, t + 17, 8, 5, 1.5, '#d6dbe4', null);
      glow(ctx, ac, 3, () => { circle(ctx, cx - 1.8, t + 19.5, 0.9, ac, null); circle(ctx, cx + 1.4, t + 19.5, 0.9, '#f2555a', null); });
      ctx.fillStyle = alpha(ac, 0.9); ctx.fillRect(cx - 8, t + 16, 2.5, 1.4); ctx.fillRect(cx + 5.5, t + 16, 2.5, 1.4);
      // Helmet + visor
      circle(ctx, cx, t + 8, 9, vgrad(ctx, t - 1, t + 17, '#ffffff', '#c7cfdb'));
      const vg = ctx.createLinearGradient(cx - 6, t + 3, cx + 6, t + 13);
      vg.addColorStop(0, '#0e1420'); vg.addColorStop(0.65, '#1d2a44'); vg.addColorStop(1, alpha(ac, 0.9));
      ctx.beginPath(); ctx.ellipse(cx, t + 8.6, 6.4, 5, 0, 0, Math.PI * 2); ctx.fillStyle = vg; ctx.fill();
      ctx.strokeStyle = '#8f99ab'; ctx.lineWidth = 0.8; ctx.stroke();
      ellipse(ctx, cx - 2.6, t + 6.6, 1.8, 1.1, 'rgba(255,255,255,.55)');
      ellipse(ctx, cx + 2.8, t + 10.4, 0.8, 0.5, 'rgba(255,255,255,.35)');
    } },

  { id: 'robot', name: 'Robot', desc: 'AI agent, chaos engineer', xpCost: 200,
    draw: (ctx, cx, py, bob, ls, ac) => {
      const t = py + bob;
      legs(ctx, cx, py, ls, '#6f7a8e', '#3d4454');
      arms(ctx, cx, t + 14, ls, '#8b96aa', '#5d6678');
      torso(ctx, cx, t + 14, '#a3adbf');
      rr(ctx, cx - 4.5, t + 17, 9, 5.4, 1.6, '#1a1e28', null);
      glow(ctx, ac, 4, () => { ctx.fillStyle = ac; ctx.fillRect(cx - 3, t + 19, 2, 1.4); ctx.fillRect(cx, t + 18.2, 1.4, 2.4); ctx.fillRect(cx + 2.2, t + 19.4, 1, 1); });
      // Antenna
      ctx.strokeStyle = '#6f7a8e'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(cx, t + 1.2); ctx.lineTo(cx, t - 2.4); ctx.stroke();
      glow(ctx, ac, 5, () => circle(ctx, cx, t - 3, 1.5, ac, null));
      // Head
      rr(ctx, cx - 8, t + 1, 16, 13, 5, vgrad(ctx, t, t + 14, '#c4ccd9', '#8f9aad'));
      rr(ctx, cx - 6, t + 3.6, 12, 7.4, 3, '#121620', null);
      glow(ctx, ac, 5, () => { rr(ctx, cx - 4.4, t + 6, 3, 2.2, 1.1, ac, null); rr(ctx, cx + 1.4, t + 6, 3, 2.2, 1.1, ac, null); });
      circle(ctx, cx - 8.6, t + 7.5, 1.4, '#6f7a8e'); circle(ctx, cx + 8.6, t + 7.5, 1.4, '#6f7a8e');
    } },

  { id: 'ninja', name: 'Ninja', desc: 'Silent deployer', xpCost: 350,
    draw: (ctx, cx, py, bob, ls, ac) => {
      const t = py + bob;
      legs(ctx, cx, py, ls, '#20232d', '#15171e');
      arms(ctx, cx, t + 14, ls, '#262a36', '#20232d');
      torso(ctx, cx, t + 14, '#2a2e3b');
      ctx.fillStyle = alpha(ac, 0.9); ctx.fillRect(cx - 8, t + 21, 16, 1.6);   // belt
      // Head wrap
      circle(ctx, cx, t + 8.5, 8, vgrad(ctx, t, t + 17, '#353a4a', '#1f222c'));
      // Headband + tails
      ctx.fillStyle = ac; ctx.fillRect(cx - 7.8, t + 4.2, 15.6, 1.8);
      ctx.strokeStyle = ac; ctx.lineWidth = 1.3; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(cx + 7, t + 5); ctx.quadraticCurveTo(cx + 11, t + 4 + ls * 0.3, cx + 12.5, t + 7.5); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx + 7, t + 5.4); ctx.quadraticCurveTo(cx + 10, t + 7, cx + 11, t + 10); ctx.stroke();
      // Eye slit
      rr(ctx, cx - 5.4, t + 7.2, 10.8, 3.6, 1.8, SKIN_TONE, null);
      ellipse(ctx, cx - 2.4, t + 9, 0.9, 1.1, '#15171e'); ellipse(ctx, cx + 2.4, t + 9, 0.9, 1.1, '#15171e');
    } },

  { id: 'wizard', name: 'Wizard', desc: 'Cloud architect, k8s sorcery', xpCost: 500,
    draw: (ctx, cx, py, bob, ls, ac) => {
      const t = py + bob;
      // Robe covers the legs: only shoes peek out
      rr(ctx, cx - 5.6, py + 29 - Math.max(0, ls) * 0.3, 5.2, 2.6, 1.3, '#2b2238');
      rr(ctx, cx + 0.4, py + 29 - Math.max(0, -ls) * 0.3, 5.2, 2.6, 1.3, '#2b2238');
      arms(ctx, cx, t + 14, ls, '#5d43b0');
      ctx.beginPath(); ctx.moveTo(cx - 7, t + 14); ctx.lineTo(cx + 7, t + 14); ctx.lineTo(cx + 9.5, py + 30); ctx.lineTo(cx - 9.5, py + 30); ctx.closePath();
      ctx.fillStyle = vgrad(ctx, t + 14, py + 30, '#7356d0', '#4a3591'); ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 0.8; ctx.stroke();
      glow(ctx, ac, 3, () => { ctx.fillStyle = ac; ctx.fillRect(cx - 0.8, t + 15, 1.6, 14); });
      head(ctx, cx, t + 9.5, 6.6);
      eyes(ctx, cx, t + 9, 2.6);
      // Beard
      ctx.beginPath(); ctx.moveTo(cx - 5, t + 11); ctx.quadraticCurveTo(cx, t + 21, cx + 5, t + 11); ctx.quadraticCurveTo(cx, t + 13.5, cx - 5, t + 11);
      ctx.fillStyle = '#eef0f5'; ctx.fill();
      // Hat
      ctx.beginPath(); ctx.ellipse(cx, t + 4.4, 10, 2.6, 0, 0, Math.PI * 2); ctx.fillStyle = '#4a3591'; ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx - 6.4, t + 4.4); ctx.quadraticCurveTo(cx - 1, t - 4, cx + 5, t - 9); ctx.quadraticCurveTo(cx + 2, t - 2, cx + 6.4, t + 4.4); ctx.closePath();
      ctx.fillStyle = vgrad(ctx, t - 9, t + 4, '#8a6ee6', '#5d43b0'); ctx.fill(); ctx.stroke();
      glow(ctx, ac, 4, () => { ctx.fillStyle = ac; ctx.beginPath(); for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * 4 * Math.PI / 5; ctx.lineTo(cx + 0.5 + Math.cos(a) * 1.8, t - 0.5 + Math.sin(a) * 1.8); } ctx.closePath(); ctx.fill(); });
    } },

  { id: 'agent', name: 'Agent', desc: 'Black suit, earpiece', xpCost: 750,
    draw: (ctx, cx, py, bob, ls, ac) => {
      const t = py + bob;
      legs(ctx, cx, py, ls, '#1d2029', '#0f1116');
      arms(ctx, cx, t + 14, ls, '#23262f');
      torso(ctx, cx, t + 14, '#272a34');
      // Shirt + tie + lapels
      ctx.beginPath(); ctx.moveTo(cx - 3, t + 14); ctx.lineTo(cx + 3, t + 14); ctx.lineTo(cx, t + 20); ctx.closePath(); ctx.fillStyle = '#f1f3f7'; ctx.fill();
      ctx.beginPath(); ctx.moveTo(cx - 0.9, t + 15); ctx.lineTo(cx + 0.9, t + 15); ctx.lineTo(cx + 1.2, t + 21); ctx.lineTo(cx, t + 22.4); ctx.lineTo(cx - 1.2, t + 21); ctx.closePath(); ctx.fillStyle = ac; ctx.fill();
      head(ctx, cx, t + 8.5, 7.2);
      // Slick hair
      ctx.beginPath(); ctx.ellipse(cx, t + 3.6, 7.2, 3.6, 0, Math.PI, 0); ctx.lineTo(cx + 7.2, t + 5); ctx.quadraticCurveTo(cx, t + 2.6, cx - 7.2, t + 5); ctx.closePath();
      ctx.fillStyle = '#1b1d24'; ctx.fill();
      // Shades
      rr(ctx, cx - 6, t + 7, 5.2, 2.8, 1.2, '#0c0d11', null); rr(ctx, cx + 0.8, t + 7, 5.2, 2.8, 1.2, '#0c0d11', null);
      ctx.fillStyle = '#0c0d11'; ctx.fillRect(cx - 1, t + 7.6, 2, 0.8);
      ellipse(ctx, cx - 4.2, t + 7.8, 1, 0.45, 'rgba(255,255,255,.35)');
      ctx.beginPath(); ctx.moveTo(cx - 1.4, t + 12.2); ctx.lineTo(cx + 1.4, t + 12.2); ctx.strokeStyle = '#9a5a3c'; ctx.lineWidth = 0.8; ctx.stroke();
      // Earpiece
      ctx.strokeStyle = '#c9ccd6'; ctx.lineWidth = 0.6; ctx.beginPath(); ctx.moveTo(cx + 7, t + 9); ctx.quadraticCurveTo(cx + 8.5, t + 13, cx + 6, t + 15); ctx.stroke();
      glow(ctx, ac, 3, () => circle(ctx, cx + 7.2, t + 8.8, 0.9, ac, null));
    } },
];

// ── NPCs ────────────────────────────────────────────────────────────────────
const HAIR = ['#3b2c25', '#1f1b1a', '#8a5a3a', '#d6b06a', '#5b3b2a'];
function hashStr(s) { let h = 0; for (const ch of s) h = (h * 31 + ch.charCodeAt(0)) | 0; return Math.abs(h); }

/** Office NPC. Role picks the outfit; `col` (their name-tag colour) accents it. */
export function drawNPC(ctx, cx, cy, bob, col, role, legT) {
  ellipse(ctx, cx, cy + 29, 8.5, 2.6, 'rgba(0,0,0,.35)');
  const t = cy - 2 + bob;              // reuse the player body layout, 2 px shorter
  const ls = Math.sin(legT) * 1.2;
  const h = hashStr(role || '');
  const tone = ['#f2c7a0', '#e0ad84', '#c98e62', '#a8714b'][h % 4];
  const hair = HAIR[(h >> 2) % HAIR.length];

  let top = '#3a4152', pants = '#272b36';
  if (role === 'CEO' || role === 'CTO') { top = '#2a2d38'; pants = '#1d1f27'; }
  else if (role === 'QA Lead' || role === 'QA') { top = '#eef1f6'; pants = '#3a4152'; }
  else if (role === 'Dev') { top = '#4a3a68'; }
  else if (role === 'SRE' || role === 'Platform' || role === 'SRE Lead') { top = '#2f3a4e'; }
  else { top = shade(col, -0.5); }
  const topHex = top;

  legs(ctx, cx, t, ls, pants, '#e9ecf2');
  arms(ctx, cx, t + 14, ls, topHex, tone);
  torso(ctx, cx, t + 14, topHex);

  if (role === 'CEO' || role === 'CTO') {
    ctx.beginPath(); ctx.moveTo(cx - 3, t + 14); ctx.lineTo(cx + 3, t + 14); ctx.lineTo(cx, t + 20); ctx.closePath(); ctx.fillStyle = '#f1f3f7'; ctx.fill();
    ctx.fillStyle = col; ctx.fillRect(cx - 0.8, t + 15, 1.6, 6);
  } else if (role === 'QA Lead' || role === 'QA') {
    rr(ctx, cx + 4, t + 16, 6, 8, 1, '#f3e7bf');
    ctx.fillStyle = '#9aa0b4'; ctx.fillRect(cx + 5, t + 18, 4, 0.7); ctx.fillRect(cx + 5, t + 20, 4, 0.7);
    ctx.fillStyle = col; ctx.fillRect(cx - 6, t + 16.5, 3, 1);
  } else if (role === 'SRE' || role === 'Platform' || role === 'SRE Lead') {
    rr(ctx, cx + 3.5, t + 17, 8, 5.5, 1, '#5d6678');
    glow(ctx, col, 3, () => rr(ctx, cx + 4.4, t + 17.8, 6.2, 3.8, 0.6, alpha(col, 0.85), null));
  } else if (role === 'CloudEng' || role === 'FinOps') {
    rr(ctx, cx - 9, t + 17, 6.5, 7, 1.2, '#4b5366');
    rr(ctx, cx - 8.2, t + 17.8, 4.9, 5.4, 0.8, alpha(col, 0.7), null);
  } else {
    ctx.fillStyle = alpha(col, 0.9); ctx.fillRect(cx - 8, t + 15, 16, 1.4);
    rr(ctx, cx + 2.5, t + 18, 3, 3.6, 0.8, '#f1f3f7', null);          // badge
  }

  head(ctx, cx, t + 9, 7.2, tone);
  // Hair: rounded cap, a little variety per role
  ctx.beginPath(); ctx.arc(cx, t + 8.4, 7.6, Math.PI * 1.02, Math.PI * 1.98);
  ctx.quadraticCurveTo(cx + 2, t + 4.6, cx - 7.4, t + 7.4); ctx.closePath(); ctx.fillStyle = hair; ctx.fill();
  if (h % 3 === 0) { ctx.beginPath(); ctx.ellipse(cx - 6.4, t + 10, 2, 4.4, 0.2, 0, Math.PI * 2); ctx.ellipse(cx + 6.4, t + 10, 2, 4.4, -0.2, 0, Math.PI * 2); ctx.fillStyle = hair; ctx.fill(); }
  if (role === 'Dev') {
    ctx.strokeStyle = '#1b1d26'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(cx, t + 8.5, 8.4, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
    rr(ctx, cx - 9.8, t + 7, 3, 4.5, 1.4, col, null); rr(ctx, cx + 6.8, t + 7, 3, 4.5, 1.4, col, null);
  }
  eyes(ctx, cx, t + 9.6, 2.8);
  cheeks(ctx, cx, t + 11.6);
  smile(ctx, cx, t + 11.8);
}

// ── Easter-egg NPCs ─────────────────────────────────────────────────────────
export function drawAnimeGirl(ctx, cx, cy, bob, col, variant) {
  const v = (variant || 0) % 5;
  const hairCols = ['#f9a8d4', '#a5b4fc', '#fcd34d', '#6ee7b7', '#f0abfc'];
  const hair = hairCols[v];
  const t = cy - 2 + bob;
  // Legs + shoes
  rr(ctx, cx - 4, t + 24, 3.4, 6, 1.5, '#f6f2f0'); rr(ctx, cx + 0.6, t + 24, 3.4, 6, 1.5, '#f6f2f0');
  rr(ctx, cx - 4.6, t + 28.6, 4.4, 2.4, 1.2, '#2b2238'); rr(ctx, cx + 0.2, t + 28.6, 4.4, 2.4, 1.2, '#2b2238');
  // Back hair
  ctx.beginPath(); ctx.ellipse(cx, t + 13, 9.4, 11, 0, 0, Math.PI * 2); ctx.fillStyle = shade(hair, -0.15); ctx.fill();
  // Dress
  ctx.beginPath(); ctx.moveTo(cx - 5, t + 15); ctx.lineTo(cx + 5, t + 15); ctx.lineTo(cx + 8.5, t + 25); ctx.lineTo(cx - 8.5, t + 25); ctx.closePath();
  ctx.fillStyle = vgrad(ctx, t + 15, t + 25, shade(col, 0.2), shade(col, -0.2)); ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 0.8; ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(cx - 3, t + 15); ctx.lineTo(cx, t + 18); ctx.lineTo(cx + 3, t + 15); ctx.fill();
  head(ctx, cx, t + 9, 7.4);
  // Bangs
  ctx.beginPath(); ctx.arc(cx, t + 8.6, 7.8, Math.PI, 0);
  for (let i = 0; i <= 4; i++) ctx.lineTo(cx + 7.8 - i * 3.9, t + (i % 2 ? 7 : 5));
  ctx.closePath(); ctx.fillStyle = hair; ctx.fill();
  if (v === 1 || v === 3) { circle(ctx, cx - 8.4, t + 4, 2.6, hair, null); circle(ctx, cx + 8.4, t + 4, 2.6, hair, null); }
  // Big eyes
  for (const s of [-1, 1]) {
    ellipse(ctx, cx + s * 3, t + 10, 1.7, 2.2, '#2a1a3a');
    ellipse(ctx, cx + s * 3, t + 10.6, 1.2, 1.2, shade(hair, -0.2));
    ellipse(ctx, cx + s * 3 + 0.5, t + 9.2, 0.6, 0.6, '#fff');
  }
  cheeks(ctx, cx, t + 12.4);
  smile(ctx, cx, t + 12.4, '#c0506a');
  glow(ctx, '#ff7eb6', 3, () => { ctx.fillStyle = '#ff7eb6'; ctx.beginPath(); ctx.arc(cx + 5, t + 2, 1.3, 0, Math.PI * 2); ctx.arc(cx + 7, t + 2, 1.3, 0, Math.PI * 2); ctx.fill(); });
}

export function drawNinja(ctx, cx, cy, bob) {
  const t = cy - 2 + bob;
  legs(ctx, cx, t, 0, '#5a3220', '#2a170e');
  arms(ctx, cx, t + 14, 0, '#6b3a1f', '#4a2614');
  torso(ctx, cx, t + 14, '#7a4424');
  ctx.fillStyle = '#c0392b'; ctx.fillRect(cx - 8, t + 21, 16, 1.6);
  circle(ctx, cx, t + 8.5, 8, vgrad(ctx, t, t + 17, '#7a4424', '#4a2614'));
  ctx.fillStyle = '#c0392b'; ctx.fillRect(cx - 7.8, t + 4.2, 15.6, 1.8);
  rr(ctx, cx - 5.4, t + 7.2, 10.8, 3.6, 1.8, SKIN_TONE, null);
  ellipse(ctx, cx - 2.4, t + 9, 0.9, 1.1, '#15171e'); ellipse(ctx, cx + 2.4, t + 9, 0.9, 1.1, '#15171e');
}

export function getSkinDef(id) { return SKINS.find(s => s.id === id) || SKINS[0]; }
