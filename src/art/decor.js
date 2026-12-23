// Office decor: plants, sofa, coffee station, water cooler, bookshelves.
// Placed deterministically per level in free spots along the room edges, so
// walking paths stay open. Each item has a collider (x, y, w, h) that is
// added to the level's propColliders before terminals are placed.

const FX = 34, FY = 34, FR = 766, FB = 456;      // floor panel bounds

export const DECOR_TYPES = {
  plant:   { w: 16, h: 16 },
  cooler:  { w: 12, h: 16 },
  coffee:  { w: 30, h: 14 },
  sofa:    { w: 46, h: 18 },
  shelf:   { w: 38, h: 12 },
};
// Drawn larger than the base size (see bake.js DECOR_SCALE); collider = drawn size.
export const DECOR_SIZE = {
  plant:   { w: 24, h: 24 },
  cooler:  { w: 16, h: 22 },
  coffee:  { w: 35, h: 16 },
  sofa:    { w: 53, h: 21 },
  shelf:   { w: 44, h: 14 },
};

function rng(seed) { let s = seed * 9301 + 49297; return () => ((s = (s * 9301 + 49297) % 233280) / 233280); }
const hit = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
const grow = (r, m) => ({ x: r.x - m, y: r.y - m, w: r.w + m * 2, h: r.h + m * 2 });

export function officeDecor(level) {
  const rand = rng(level.id * 7 + 3);
  const blockers = [
    ...level.walls.filter(w => !(w.x <= 0 || w.y <= 0 || w.x + w.w >= 800 || w.y + w.h >= 520)),
    ...level.propColliders,
    ...level.props.racks.map(r => ({ x: r.x, y: r.y, w: 32, h: 18 })),
    ...level.npcs.map(n => ({ x: n.x - 8, y: n.y - 18, w: 36, h: 54 })),
    { x: level.playerStart.x - 24, y: level.playerStart.y - 24, w: 68, h: 76 },
  ].map(r => grow(r, 12));

  // Candidate slots hugging the walls: [type, x, y]
  const slots = [];
  const edgeTypes = { top: ['shelf', 'plant', 'coffee'], bottom: ['sofa', 'plant', 'cooler'], side: ['plant', 'cooler'] };
  for (let x = FX + 6; x < FR - 50; x += 26) {
    for (const t of edgeTypes.top) slots.push([t, x, FY + 3]);
    for (const t of edgeTypes.bottom) slots.push([t, x, FB - 3 - DECOR_SIZE[t].h]);
  }
  for (let y = FY + 24; y < FB - 40; y += 26) {
    for (const t of edgeTypes.side) { slots.push([t, FX + 3, y]); slots.push([t, FR - 3 - DECOR_SIZE[t].w, y]); }
  }
  // Shuffle deterministically
  for (let i = slots.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [slots[i], slots[j]] = [slots[j], slots[i]]; }

  const want = { plant: 6, sofa: 2, coffee: 1, cooler: 1, shelf: 3 };
  const placed = [];
  for (const [type, x, y] of slots) {
    if (!want[type]) continue;
    const { w, h } = DECOR_SIZE[type];
    const r = { x, y, w, h };
    if (blockers.some(b => hit(r, b)) || placed.some(p => hit(r, grow(p, 20)))) continue;
    placed.push({ type, ...r });
    want[type]--;
  }
  return placed;
}
