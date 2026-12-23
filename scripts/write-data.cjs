const fs = require('fs');
const d = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const W = (file, header, exportsObj) => {
  let s = `// ${header}\n// Generated from the legacy single-file build; edit freely.\n\n`;
  for (const [name, val] of Object.entries(exportsObj)) s += `export const ${name} = ${JSON.stringify(val, null, 2)};\n\n`;
  fs.writeFileSync('src/data/' + file, s);
};
// Levels: keep layout only; questions live in questions.js
const levels = d.LEVELS.map((l, i) => ({
  id: l.id, name: l.name, bg: l.bg, accentColor: l.accentColor,
  playerStart: l.playerStart, walls: l.walls, npcs: l.npcs,
  props: d.LEVEL_PROPS[i], propColliders: d.LEVEL_PROPS_COLLIDERS[i],
}));
W('levels.js', 'Level layouts: walls, NPCs, props and their colliders. 800x520 world.', { LEVELS: levels });
// Question bank: bank + base terminals that were never reachable in v1
const bank = {};
for (const l of d.LEVELS) {
  const seen = new Set((d.QUESTION_BANK[l.id] || []).map(q => q.q));
  const extra = l.terminals.filter(t => !seen.has(t.q)).map(t => ({
    label: t.label, lines: t.lines, q: t.q, choices: t.choices, ok: t.ok, bad: t.bad, brief: t.brief, xp: t.xp }));
  bank[l.id] = [...(d.QUESTION_BANK[l.id] || []), ...extra];
}
W('questions.js', 'Question bank per level id. Each run picks 1-5 at random.', { QUESTION_BANK: bank });
W('terms.js', 'DevOps glossary — words in terminal text get hover tooltips.', { DEVOPS_TERMS: d.DEVOPS_TERMS });
W('difficulty.js', 'Difficulty settings, unlock chain and tooltip rows.', {
  DIFFICULTY: d.DIFFICULTY, DIFF_CHAIN: ['easy','medium','hard','expert','insane'], DIFF_DETAILS: d.DIFF_DETAILS });
W('music.js', 'Per-level procedural chiptune settings.', { LEVEL_MUSIC: d.LEVEL_MUSIC });
W('dialogue.js', 'NPC one-liners keyed by NPC label.', { NPC_DIALOGUE: d.NPC_DIALOGUE });
W('shop.js', 'Shop items. once:false = lasts one chapter, once:true = permanent for the run.', { SHOP_ITEMS: d.SHOP_ITEMS });
console.log('questions:', Object.values(bank).flat().length);
