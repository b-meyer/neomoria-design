#!/usr/bin/env node
// Rename design/dawnlike/named/ to {Sheet}_{name}[_frame].png
//   - Sheet + row/col come from image_names.tsv (authoritative grid reconstruction).
//   - Creature sheets: {name} = Moria/Angband override if listed, else kebab(tommy name).
//   - All other sheets: {name} = kebab(tommy name).
// Dry-run by default; pass --apply to actually rename and rewrite manifest.csv.
// The manifest's authored `origin`/`disposition`/`role` columns are CARRIED FORWARD; `origin=edit`
// rows (sprites edits.js authored) pass through verbatim. Any other unmatched row is reported loudly.
'use strict';
const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const NAMED = path.join(ROOT, 'named');
const TSV = path.join(ROOT, 'image_names.tsv');
const APPLY = process.argv.includes('--apply');

// --- the 64 authoritative sheet headers (a header line has ONLY column 1 filled AND is one of these)
const HEADERS = new Set(['Ammo','Amulet','Aquatic0','Armor','Avian0','Book','Boots','Cat0','Chest_Closed','Chest_Open','Decor','Demon0','Dog0','Door_Closed','Door_Open','Effect0','Elemental0','Engineer','Fence','Flesh','Floor','Food','Glove','Ground','GUI0','Hat','Hill','Humanoid0','Icons','Key','Light','LongWep','Mage','Map','MedWep','Misc0','Money','Music','Ore0','Paladin','Pest0','Pit','Plant0','Player0','Potion','Quadruped0','Reptile0','Ring','Rock','Rodent0','Rogue','Scroll','Shield','ShortWep','Slime0','Template','Tile','Tool','Trap','Tree','Undead0','Wall','Wand','Warrior']);

// creature sheets get Moria/Angband names; everything else keeps Tommy's (kebab-cased)
const CREATURE = new Set(['Aquatic0','Avian0','Cat0','Demon0','Dog0','Elemental0','Humanoid0','Misc0','Pest0','Plant0','Quadruped0','Reptile0','Rodent0','Slime0','Undead0']);

// --- creature name overrides (key = actual on-disk base name; only applied when sheet is a CREATURE sheet)
// Minimal + documented. Everything not listed passes through as kebab(tommy name) — DawnLike's
// naming is already Angband/NetHack vocabulary. Adjust freely; manifest.csv preserves originals.
const OVERRIDES = {
  // end-boss: design uses public-domain "Balor", never trademark-encumbered "Balrog"
  'balrog': 'balor',
  // Dragon roster = one per COMBAT.md damage type (MOBS.md), young + adult only (no ancient tier).
  // Names bake the damage type: {type}-dragon (adult) / {type}-dragon-young. Physical is a 3-dragon
  // bracket split by combat role (balanced/offense/defensive). Sprites are used as-is (no recolor).
  // Unmapped drakes (firedrake, icewyrm, glendrake, sanddrake) are shelved; Arcane + Psychic have
  // no dragon for now (owned by mage-casters / aberrations per COMBAT.md).
  'searwyrm': 'fire-dragon',        'baby searwyrm': 'fire-dragon-young',
  'sheenwyrm': 'radiant-dragon',    'baby sheenwyrm': 'radiant-dragon-young',
  'storrmwyrm': 'lightning-dragon', 'baby stormwyrm': 'lightning-dragon-young', // source typo on adult
  'darkwyrm': 'acid-dragon',        'baby darkwyrm': 'acid-dragon-young',       // black = acid (classic)
  'bogwyrm': 'poison-dragon',       'baby bogwyrm': 'poison-dragon-young',
  'dreadwyrm': 'necrotic-dragon',   'baby dreadwyrm': 'necrotic-dragon-young',
  'lightwyrm': 'cold-dragon',       'baby lightwyrm': 'cold-dragon-young',
  'kingwyrm': 'physical-dragon-balanced', 'baby kingwyrm': 'physical-dragon-balanced-young',
  'sphinx': 'physical-dragon-offense',    'baby sphinx': 'physical-dragon-offense-young',
  'hydra': 'physical-dragon-defensive',   'baby hydra': 'physical-dragon-defensive-young',

  // Every other `baby X` becomes `X-young`, the same young/adult vocabulary the dragons use above.
  // These are the sprites MOBS.md binds as **young stages** of one mob rather than as creatures of
  // their own, so the name has to say which mob: `X-young` pairs with `X` by construction, which is
  // what lets mobs.js derive the adult by stripping the suffix instead of carrying a lookup table.
  // Included even for sprites we exclude (`duck-young`, `bat-young`): the naming scheme is about the
  // sheet, not about what we ended up binding, and keeping it uniform means no `baby-` survives.
  // `newborn brown horse` is deliberately absent — it would collide with `baby brown horse` on
  // `brown-horse-young`, and a third stage has no place in a young+adult model. It keeps its
  // upstream name and is excluded.
  'baby albatross': 'albatross-young',
  'baby aluminum falcon': 'aluminum-falcon-young',
  'baby arctic tern': 'arctic-tern-young',
  'baby bald eagle': 'bald-eagle-young',
  'baby barn owl': 'barn-owl-young',
  'baby bat': 'bat-young',
  'baby black boar': 'black-boar-young',
  'baby black goat': 'black-goat-young',
  'baby black horse': 'black-horse-young',
  'baby black naga': 'black-naga-young',
  'baby black sheep': 'black-sheep-young',
  'baby brown horse': 'brown-horse-young',
  'baby bull': 'bull-young',
  'baby cave penguin': 'cave-penguin-young',
  'baby cave swift': 'cave-swift-young',
  'baby cockatrice': 'cockatrice-young',
  'baby condor': 'condor-young',
  'baby cormorant': 'cormorant-young',
  'baby crocodile': 'crocodile-young',
  'baby dairy cow': 'dairy-cow-young',
  'baby deer': 'deer-young',
  'baby doom chickabay': 'doom-chickabay-young',
  'baby dove': 'dove-young',
  'baby duck': 'duck-young',
  'baby emu': 'emu-young',
  'baby fen chickabay': 'fen-chickabay-young',
  'baby firedrake': 'firedrake-young',
  'baby glendrake': 'glendrake-young',
  'baby golden eagle': 'golden-eagle-young',
  'baby golden naga': 'golden-naga-young',
  'baby gray goat': 'gray-goat-young',
  'baby gray horse': 'gray-horse-young',
  'baby gray parrot': 'gray-parrot-young',
  'baby gray sheep': 'gray-sheep-young',
  'baby green parrot': 'green-parrot-young',
  'baby griffon': 'griffon-young',
  'baby guardian naga': 'guardian-naga-young',
  'baby hog': 'hog-young',
  'baby icewyrm': 'icewyrm-young',
  'baby kiwi': 'kiwi-young',
  'baby long worm': 'long-worm-young',
  'baby nighthawk': 'nighthawk-young',
  'baby osprey': 'osprey-young',
  'baby ostrich': 'ostrich-young',
  'baby parakeet': 'parakeet-young',
  'baby peacock': 'peacock-young',
  'baby pelican': 'pelican-young',
  'baby penguin': 'penguin-young',
  'baby phoenix': 'phoenix-young',
  'baby pig': 'pig-young',
  'baby plains chickabay': 'plains-chickabay-young',
  'baby puffin': 'puffin-young',
  'baby purple worm': 'purple-worm-young',
  'baby pyrolisk': 'pyrolisk-young',
  'baby red naga': 'red-naga-young',
  'baby robin': 'robin-young',
  'baby sanddrake': 'sanddrake-young',
  'baby seagull': 'seagull-young',
  'baby slug': 'slug-young',
  'baby snail': 'snail-young',
  'baby snow griffon': 'snow-griffon-young',
  'baby snowy owl': 'snowy-owl-young',
  'baby swan': 'swan-young',
  'baby taiga chickabay': 'taiga-chickabay-young',
  'baby terror bird': 'terror-bird-young',
  'baby thrush': 'thrush-young',
  'baby white goat': 'white-goat-young',
  'baby white naga': 'white-naga-young',
  'baby white sheep': 'white-sheep-young',
  'baby winter wolf': 'winter-wolf-young',
  'baby wyvern': 'wyvern-young',
};

// --- keyword fallback for the 9 files absent from the TSV (all Effect VFX: acid/poison beams + eruption)
const KEYWORD = [[/(beam|lava (flow|drizzle|puddle|spatter)|eruption|volcano)/, 'Effect0'], [/^pixel$/, 'Effect0']];

const stripFrame = s => s.replace(/_[01]$/, '');
const kebab = s => s.toLowerCase().trim().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
function prefix(sheet) {
  let p = sheet.replace(/0$/, '').replace(/_(Closed|Open)$/, '');
  if (p === 'Boots') p = 'Boot';
  return p;
}

// --- parse the TSV into base-name -> {sheet, row, col}
function parseTsv() {
  const map = new Map();
  const lines = fs.readFileSync(TSV, 'utf8').split(/\r?\n/);
  let sheet = null, row = 0;
  for (let i = 1; i < lines.length; i++) {
    const cells = lines[i].split('\t').map(c => c.trim());
    const c1 = cells[0];
    const anyRest = cells.slice(1).some(x => x !== '');
    if (c1 === '' && !anyRest) continue;                 // blank separator
    if (c1 !== '' && !anyRest && HEADERS.has(c1)) { sheet = c1; row = 0; continue; } // header
    for (let c = 0; c < cells.length; c++) {             // data row
      const v = cells[c];
      if (v === '') continue;
      const k = stripFrame(v);
      if (!map.has(k)) map.set(k, { sheet, row, col: c });
    }
    row++;
  }
  return map;
}

function resolve(base, map, sortedNames) {
  if (map.has(base)) return { ...map.get(base), by: 'tsv' };
  for (const n of sortedNames) if (base === n || base.startsWith(n + ' ')) return { ...map.get(n), by: 'prefix' };
  for (const [re, sheet] of KEYWORD) if (re.test(base)) return { sheet, row: '', col: '', by: 'keyword' };
  return null;
}

// --- main
const map = parseTsv();
const sortedNames = [...map.keys()].sort((a, b) => b.length - a.length);
const files = fs.readdirSync(NAMED).filter(f => f.endsWith('.png'));

const plan = [];          // {old,new,sheetPrefix,tsvSheet,row,col,frame,base,themed,by}
const unresolved = [];
const newNameOwners = new Map(); // new -> [old...] for collision detection

for (const f of files) {
  const stem = f.replace(/\.png$/, '');
  const frameM = stem.match(/_([01])$/);
  const frame = frameM ? '_' + frameM[1] : '';
  const base = stripFrame(stem);
  const r = resolve(base, map, sortedNames);
  if (!r) { unresolved.push(f); continue; }
  const isCreature = CREATURE.has(r.sheet);
  const themed = isCreature && Object.prototype.hasOwnProperty.call(OVERRIDES, base);
  const displayBase = themed ? OVERRIDES[base] : kebab(base);
  const newName = `${prefix(r.sheet)}_${displayBase}${frame}.png`;
  plan.push({ old: f, new: newName, sheetPrefix: prefix(r.sheet), tsvSheet: r.sheet, row: r.row, col: r.col, frame, base, themed, by: r.by });
  if (!newNameOwners.has(newName)) newNameOwners.set(newName, []);
  newNameOwners.get(newName).push(f);
}

// collisions: same new name from >1 DISTINCT source base (frames of one sprite are fine)
const collisions = [];
for (const [nn, olds] of newNameOwners) {
  const distinctBases = new Set(olds.map(o => stripFrame(o.replace(/\.png$/, ''))));
  if (distinctBases.size > 1) collisions.push({ newName: nn, olds });
}

// --- report
const bySheet = {};
for (const p of plan) bySheet[p.sheetPrefix] = (bySheet[p.sheetPrefix] || 0) + 1;
console.log(`files: ${files.length}   planned: ${plan.length}   unresolved: ${unresolved.length}   collisions: ${collisions.length}`);
console.log('\nby sheet prefix:');
for (const s of Object.keys(bySheet).sort()) console.log(`  ${s.padEnd(12)} ${bySheet[s]}`);
console.log('\noverrides applied (creature Moria names):');
for (const p of plan.filter(p => p.themed).sort((a, b) => a.old.localeCompare(b.old))) console.log(`  ${p.old}  ->  ${p.new}`);
console.log('\nkeyword-resolved (not in TSV):');
for (const p of plan.filter(p => p.by === 'keyword')) console.log(`  ${p.old}  ->  ${p.new}`);
if (unresolved.length) { console.log('\nUNRESOLVED (must be 0 before --apply):'); unresolved.forEach(u => console.log('  ' + u)); }
if (collisions.length) { console.log('\nCOLLISIONS:'); collisions.forEach(c => console.log('  ' + c.newName + '  <=  ' + c.olds.join(', '))); }

// --- manifest
//
// The `old → resolved_by` columns are DERIVED — this script regenerates them from image_names.tsv.
// `origin`, `disposition` and `role` are AUTHORED: the sprite-role ledger built up across the whole
// design pass (DAWNLIKE.md "disposition / role"). Regenerating the manifest must carry them forward,
// keyed on the `new` filename, or one run silently erases every role decision ever made.
//
// `origin` also has to survive for a second reason: rows marked `edit` describe sprites edits.js
// wrote into named/, which have no atlas cell at all. This script cannot re-derive them, so it
// PASSES THEM THROUGH untouched rather than treating them as rows to rebuild or drop.
const MANIFEST = path.join(ROOT, 'manifest.csv');

/** new-filename -> {origin, disposition, role, line} from the manifest on disk (empty if absent). */
function readLedger() {
  if (!fs.existsSync(MANIFEST)) return new Map();
  const lines = fs.readFileSync(MANIFEST, 'utf8').trim().split(/\r?\n/);
  const head = (lines[0] || '').split(',').map(h => h.replace(/^"|"$/g, ''));
  const di = head.indexOf('disposition'), ri = head.indexOf('role'), oi = head.indexOf('origin');
  if (di < 0 || ri < 0) return new Map(); // pre-ledger manifest: nothing to preserve
  const out = new Map();
  for (const l of lines.slice(1)) {
    const c = l.match(/"[^"]*"/g);
    if (!c || c.length <= Math.max(di, ri)) continue;
    const un = (s) => s.slice(1, -1).replace(/""/g, '"');
    out.set(un(c[1]), {
      origin: oi >= 0 ? un(c[oi]) : 'atlas',
      disposition: un(c[di]),
      role: un(c[ri]),
      line: l,
    });
  }
  return out;
}

const ledger = readLedger();
const rows = [['old','new','sheet','tsv_sheet','row','col','frames','tommy_base','themed','resolved_by',
  'origin','disposition','role']];
// frames count per base
const frameCount = {};
for (const p of plan) frameCount[p.base] = (frameCount[p.base] || 0) + 1;
let carried = 0, fresh = 0;
const planned = new Set(plan.map(p => p.new));
for (const p of plan.sort((a,b)=>a.new.localeCompare(b.new))) {
  const csv = v => `"${String(v).replace(/"/g,'""')}"`;
  const prev = ledger.get(p.new);
  if (prev) carried++; else fresh++;
  rows.push([p.old, p.new, p.sheetPrefix, p.tsvSheet, p.row, p.col, frameCount[p.base], p.base, p.themed, p.by,
    'atlas', (prev && prev.disposition) || 'unused', (prev && prev.role) || ''].map(csv).join(','));
}

// `origin=edit` rows describe sprites edits.js authored — no atlas cell, nothing to re-derive — so
// they are passed through verbatim rather than counted as orphans.
const passthrough = [...ledger.values()].filter(v => v.origin === 'edit');
for (const v of passthrough) rows.push(v.line);
if (passthrough.length) console.log(`\npassed through ${passthrough.length} origin=edit row(s) verbatim`);

// A ledger entry with no planned sprite means a decision is about to be lost — usually a sign the
// naming changed under it, which is exactly when you want to be told instead of overwritten.
const orphans = [...ledger.entries()].filter(([n, v]) => !planned.has(n) && v.origin !== 'edit').map(([n]) => n);
if (ledger.size) {
  console.log(`\nledger: ${carried} disposition/role pair(s) carried forward, ${fresh} row(s) new (default "unused")`);
}

// This script is a ONE-SHOT against the raw DawnLikeAtlas dump: it resolves each file by its
// original tommy name, so once named/ carries OUR names it can no longer reconstruct the plan (it
// mis-resolves the few it does match, double-prefixing them). Say that once, instead of dumping the
// whole ledger as "orphans" — the ledger is fine, the input is wrong.
const ALREADY_RENAMED = ledger.size > 0 && carried * 2 < ledger.size;
if (ALREADY_RENAMED) {
  console.error(`\nREFUSING: named/ appears to be already renamed — the plan covers only ${carried} of` +
    ` ${ledger.size} ledger rows, and this script resolves files by their ORIGINAL atlas names.` +
    `\n  It is a one-shot for the initial import, not a re-runnable step. To rebuild named/ from` +
    `\n  scratch, restore the raw atlas dump first; manifest.csv is untouched.`);
  process.exit(1);
}
if (orphans.length) {
  console.log(`\nWARNING — ${orphans.length} ledger row(s) have no sprite in this plan; their disposition/role would be LOST:`);
  for (const o of orphans.slice(0, 20)) console.log('  ' + o + '  ' + ledger.get(o).disposition + ' / ' + ledger.get(o).role);
  if (orphans.length > 20) console.log(`  … and ${orphans.length - 20} more`);
  console.log('  Reconcile these before applying — re-point them by hand, or accept the loss knowingly.');
}

// --- apply
// Nothing is written on a dry run, and the manifest is written LAST — after the refusal checks and
// after the renames actually succeed. Writing it earlier meant a run that refused to apply still
// left a rewritten ledger behind.
if (!APPLY) {
  console.log('\nDRY RUN — no files renamed, manifest.csv NOT written.' +
    ' Re-run with --apply once the report looks right.');
  process.exit(0);
}
if (unresolved.length || collisions.length) { console.error('\nREFUSING to apply: unresolved files or collisions exist. Fix first.'); process.exit(1); }
let done = 0;
for (const p of plan) {
  if (p.old === p.new) continue;
  fs.renameSync(path.join(NAMED, p.old), path.join(NAMED, p.new));
  done++;
}
console.log(`\nAPPLIED: renamed ${done} files.`);
fs.writeFileSync(MANIFEST, rows.map(r => Array.isArray(r) ? r.join(',') : r).join('\n') + '\n');
console.log('manifest.csv written (' + (rows.length - 1) + ' rows)');
// integrity
const after = fs.readdirSync(NAMED).filter(f => f.endsWith('.png'));
const bad = after.filter(f => !/^[A-Za-z]+_.+(_[01])?\.png$/.test(f));
console.log(`after: ${after.length} files (started ${files.length}).  non-conforming names: ${bad.length}`);
if (bad.length) bad.slice(0, 20).forEach(b => console.log('  !! ' + b));
