// One-off: pull pure data out of legacy/zero-downtime.html into ES modules.
const fs = require('fs');
const src = fs.readFileSync(process.argv[2], 'utf8').split('\n');
const lines = (a, b) => src.slice(a - 1, b).join('\n');
function grab(startLine, name){
  // read from startLine until the matching closing bracket of the literal
  let text = '', depth = 0, started = false;
  for (let i = startLine - 1; i < src.length; i++) {
    const l = src[i]; text += l + '\n';
    for (const ch of l) { if ('[{'.includes(ch)) { depth++; started = true; } else if (']}'.includes(ch)) depth--; }
    if (started && depth === 0) break;
  }
  const body = text.slice(text.indexOf('=') + 1).trim().replace(/;\s*$/, '');
  return new Function('return (' + body + ')')();
}
const find = re => src.findIndex(l => re.test(l)) + 1;
const out = {};
out.LEVELS = grab(find(/^const LEVELS = \[/));
out.DIFFICULTY = grab(find(/^const DIFFICULTY = \{/));
out.DIFF_DETAILS = grab(find(/^const DIFF_DETAILS = \{/));
out.DEVOPS_TERMS = grab(find(/^const DEVOPS_TERMS = \{/));
out.LEVEL_MUSIC = grab(find(/^const LEVEL_MUSIC = \[/));
out.NPC_DIALOGUE = grab(find(/^const NPC_DIALOGUE = \{/));
out.SHOP_ITEMS = grab(find(/^const SHOP_ITEMS = \[/));
out.QUESTION_BANK = grab(find(/^const QUESTION_BANK = \{/));
out.LEVEL_PROPS = grab(find(/^\s*const LEVEL_PROPS = \[/));
out.LEVEL_PROPS_COLLIDERS = grab(find(/^\s*const LEVEL_PROPS_COLLIDERS = \[/));
fs.writeFileSync(process.argv[3], JSON.stringify(out, null, 1));
const bankQs = new Set(Object.values(out.QUESTION_BANK).flat().map(q => q.q));
const baseQs = out.LEVELS.flatMap(l => l.terminals);
console.log('levels', out.LEVELS.length, 'bank', bankQs.size, 'base terminals', baseQs.length,
  'base not in bank', baseQs.filter(t => !bankQs.has(t.q)).length, 'terms', Object.keys(out.DEVOPS_TERMS).length);
for (const [k, v] of Object.entries(out.QUESTION_BANK)) process.stdout.write(`L${k}:${v.length} `);
console.log();
