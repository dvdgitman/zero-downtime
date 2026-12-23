// Sanity checks for game data. Runs in CI before the build (npm run check).
import { QUESTION_BANK } from '../src/data/questions.js';
import { LEVELS } from '../src/data/levels.js';
import { DEVOPS_TERMS } from '../src/data/terms.js';
import { SHOP_ITEMS } from '../src/data/shop.js';

const errors = [];
const err = (where, msg) => errors.push(`${where}: ${msg}`);

for (const lv of LEVELS) {
  const qs = QUESTION_BANK[lv.id];
  if (!qs?.length) err(`level ${lv.id}`, 'no questions');
  if (!lv.props || !lv.propColliders) err(`level ${lv.id}`, 'missing props');
  const seen = new Set();
  (qs || []).forEach((q, i) => {
    const at = `L${lv.id} q${i} "${q.label}"`;
    for (const f of ['label', 'q', 'ok', 'bad']) if (!q[f]) err(at, `missing ${f}`);
    if (!Array.isArray(q.lines) || !q.lines.length) err(at, 'no terminal lines');
    if (!Array.isArray(q.choices) || q.choices.length < 2 || q.choices.length > 4) err(at, 'needs 2-4 choices');
    else if (q.choices.filter(c => c.c).length !== 1) err(at, 'must have exactly one correct choice');
    if (!(q.xp > 0)) err(at, 'xp must be > 0');
    if (q.brief && !(q.brief.concept && q.brief.explain)) err(at, 'brief needs concept + explain');
    if (seen.has(q.q)) err(at, 'duplicate question text'); seen.add(q.q);
  });
}
for (const [k, v] of Object.entries(DEVOPS_TERMS)) if (!v || typeof v !== 'string') err(`term ${k}`, 'empty definition');
const ids = new Set();
for (const it of SHOP_ITEMS) { if (ids.has(it.id)) err(`item ${it.id}`, 'duplicate id'); ids.add(it.id); }

const total = Object.values(QUESTION_BANK).flat().length;
if (errors.length) { console.error(errors.join('\n')); console.error(`\n✗ ${errors.length} problem(s)`); process.exit(1); }
console.log(`✓ data ok — ${LEVELS.length} levels, ${total} questions, ${Object.keys(DEVOPS_TERMS).length} terms, ${SHOP_ITEMS.length} items`);
