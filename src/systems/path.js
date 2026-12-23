// Grid A* for click-to-walk, so the player walks around desks instead of
// pushing into them. Positions are the player hit-box top-left.

const CELL = 6;

export function makeGrid(rects, bounds, pw, ph) {
  const cols = Math.floor((bounds.r - bounds.x - pw) / CELL) + 1;
  const rows = Math.floor((bounds.b - bounds.y - ph) / CELL) + 1;
  const free = new Uint8Array(cols * rows);
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const x = bounds.x + c * CELL, y = bounds.y + r * CELL;
    free[r * cols + c] = rects.some(s => x < s.x + s.w + 1 && x + pw > s.x - 1 && y < s.y + s.h + 1 && y + ph > s.y - 1) ? 0 : 1;
  }
  return { cols, rows, free, bounds };
}

const toCell = (g, x, y) => [
  Math.max(0, Math.min(g.cols - 1, Math.round((x - g.bounds.x) / CELL))),
  Math.max(0, Math.min(g.rows - 1, Math.round((y - g.bounds.y) / CELL))),
];
const toPos = (g, c, r) => ({ x: g.bounds.x + c * CELL, y: g.bounds.y + r * CELL });
const isFree = (g, c, r) => c >= 0 && r >= 0 && c < g.cols && r < g.rows && g.free[r * g.cols + c] === 1;

/** Closest free cell to (c, r), searching outward. */
function nearestFree(g, c, r) {
  if (isFree(g, c, r)) return [c, r];
  for (let d = 1; d < 40; d++) {
    let best = null, bd = Infinity;
    for (let dy = -d; dy <= d; dy++) for (let dx = -d; dx <= d; dx++) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) !== d || !isFree(g, c + dx, r + dy)) continue;
      const dd = dx * dx + dy * dy; if (dd < bd) { bd = dd; best = [c + dx, r + dy]; }
    }
    if (best) return best;
  }
  return null;
}

function lineFree(g, a, b) {
  const steps = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) * 2);
  for (let i = 1; i < steps; i++) {
    const t = i / steps, x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t;
    if (!isFree(g, Math.floor(x), Math.floor(y)) || !isFree(g, Math.ceil(x), Math.ceil(y))
      || !isFree(g, Math.floor(x), Math.ceil(y)) || !isFree(g, Math.ceil(x), Math.floor(y))) return false;
  }
  return true;
}

/** Waypoints from (sx, sy) to (tx, ty), or null if unreachable. */
export function findPath(g, sx, sy, tx, ty) {
  const s = nearestFree(g, ...toCell(g, sx, sy)), t = nearestFree(g, ...toCell(g, tx, ty));
  if (!s || !t) return null;
  const N = g.cols * g.rows, key = (c, r) => r * g.cols + c;
  const gs = new Float32Array(N).fill(Infinity), from = new Int32Array(N).fill(-1), closed = new Uint8Array(N);
  const h = (c, r) => Math.hypot(c - t[0], r - t[1]);
  const open = [[h(...s), ...s]]; gs[key(...s)] = 0;
  const dirs = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.414], [1, -1, 1.414], [-1, 1, 1.414], [-1, -1, 1.414]];
  let found = false;
  while (open.length) {
    let bi = 0; for (let i = 1; i < open.length; i++) if (open[i][0] < open[bi][0]) bi = i;
    const [, c, r] = open.splice(bi, 1)[0]; const k = key(c, r);
    if (closed[k]) continue; closed[k] = 1;
    if (c === t[0] && r === t[1]) { found = true; break; }
    for (const [dx, dy, cost] of dirs) {
      const nc = c + dx, nr = r + dy;
      if (!isFree(g, nc, nr) || (dx && dy && (!isFree(g, c + dx, r) || !isFree(g, c, r + dy)))) continue;
      const nk = key(nc, nr), ng = gs[k] + cost;
      if (ng < gs[nk]) { gs[nk] = ng; from[nk] = k; open.push([ng + h(nc, nr), nc, nr]); }
    }
  }
  if (!found) return null;
  const cells = []; for (let k = key(...t); k !== -1; k = from[k]) cells.unshift([k % g.cols, Math.floor(k / g.cols)]);
  // String-pull: keep only corners we can't see past.
  const out = []; let a = cells[0];
  for (let i = 1; i < cells.length; i++) {
    if (i === cells.length - 1 || !lineFree(g, a, cells[i + 1])) { out.push(cells[i]); a = cells[i]; }
  }
  return out.map(([c, r]) => toPos(g, c, r));
}
