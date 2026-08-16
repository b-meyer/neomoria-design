#!/usr/bin/env node
'use strict';
/*
 * check-packed.js — `dawnlike/packed/` is committed, so this asserts the packed sheets still match what
 * `packsheets.js` produces from the current ledger.
 *
 *   node tools/check-packed.js       exit 0 if clean, 1 with a report if not
 *
 * WHY THIS EXISTS, separately from check-generated.js. That one guards the *sprites*; this guards the
 * *packing*. They fail for different reasons and neither implies the other: bind one more sprite in
 * `manifest.csv` and every sprite after it in name order shifts a cell, so `packed/` goes stale while
 * `generated/` stays perfectly valid. Since `index.json` is the cross-repo hand-off, a stale index is the
 * worst failure available here — the game would draw the wrong sprite at every coordinate past the shift,
 * and nothing at runtime could tell.
 *
 * HOW. Hash the outputs, re-run the packer, hash again, compare — the same method and the same reasoning
 * as check-generated.js: a statement about reproducibility rather than about VCS state, so it works on a
 * dirty tree, on a repo with no commits, and in a tarball with no `.git`.
 *
 * Then the part hashing cannot do. Byte-identical output only proves the packer is deterministic; it says
 * nothing about whether the layout is *correct*. So this finishes by re-deriving, from the committed
 * `index.json` alone, the one invariant that fails silently: every animation group's frames must sit in
 * consecutive columns of a single row. Get that wrong and the sheet still renders — Godot just animates a
 * sprite against whatever its neighbour happens to be.
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { execFileSync } = require('child_process');

const ROOT = path.join(__dirname, '..');
const DAWNLIKE = path.join(ROOT, 'dawnlike');
const PACKED = path.join(DAWNLIKE, 'packed');

const sha = (p) => crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');

// Recursive, so a subdirectory under `packed/` would be covered rather than crashing the walk on a
// directory entry. There is none today — the panel nine-patches are blocks inside `gui.png`, not files.
function snapshot(dir = PACKED, prefix = 'dawnlike/packed') {
  const out = new Map();
  if (!fs.existsSync(dir)) return out;
  for (const e of fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) for (const [k, v] of snapshot(p, `${prefix}/${e.name}`)) out.set(k, v);
    else out.set(`${prefix}/${e.name}`, sha(p));
  }
  return out;
}

const before = snapshot();
if (!before.size) {
  console.error('check-packed: dawnlike/packed/ is empty or missing — run `node dawnlike/packsheets.js`');
  process.exit(1);
}
console.log(`snapshot: ${before.size} file(s) under dawnlike/packed/`);

process.stdout.write('  packsheets.js … ');
try {
  execFileSync(process.execPath, [path.join(DAWNLIKE, 'packsheets.js')], { cwd: DAWNLIKE, stdio: 'pipe' });
  console.log('ok');
} catch (e) {
  console.log('FAILED');
  console.error((e.stderr || e.stdout || Buffer.from('')).toString().trim());
  process.exit(1);
}

const after = snapshot();
const changed = [];
const removed = [];
const added = [];
for (const [f, h] of before) {
  if (!after.has(f)) removed.push(f);
  else if (after.get(f) !== h) changed.push(f);
}
for (const f of after.keys()) if (!before.has(f)) added.push(f);

const SHOW = 12;
const report = (label, list) => {
  if (!list.length) return;
  console.error(`\n${label} (${list.length}):`);
  for (const f of list.slice(0, SHOW)) console.error('  ' + f);
  if (list.length > SHOW) console.error(`  … and ${list.length - SHOW} more`);
};

if (changed.length || removed.length || added.length) {
  console.error('\nDRIFT — re-running the packer changed its own output, so the committed sheets are stale.');
  report('content differs', changed);
  report('the packer no longer produces', removed);
  report('the packer now produces, but is not committed', added);
  console.error('\nUsually the ledger changed and the pack was not re-run. The packer is the source of');
  console.error('truth: inspect, then commit the regenerated sheets AND index.json together — an index');
  console.error('that disagrees with its sheets is worse than either being merely out of date.');
  process.exit(1);
}

// --- the invariants hashing cannot see --------------------------------------------------------------
const idx = JSON.parse(fs.readFileSync(path.join(PACKED, 'index.json'), 'utf8'));

// Bounds FIRST, because adjacency alone does not imply it and the failure is invisible. A 2-frame group
// placed at columns 63 and 64 of a 64-column sheet is perfectly "consecutive", but column 64 does not
// exist: at 16px a cell the second frame's offset lands exactly on column 0 of the NEXT tile row, so the
// sheet still renders and the index still parses while pointing somewhere else entirely.
process.stdout.write('  cells in bounds … ');
const oob = [];
for (const [name, r] of Object.entries(idx.sprites)) {
  const s = idx.sheets[r.sheet];
  if (!s) { oob.push(`${name}: sheet "${r.sheet}" is not declared in index.json`); continue; }
  if (r.col < 0 || r.col >= s.cols) oob.push(`${name}: col ${r.col} outside 0..${s.cols - 1} of ${r.sheet}`);
  if (r.row < 0 || r.row >= s.rows) oob.push(`${name}: row ${r.row} outside 0..${s.rows - 1} of ${r.sheet}`);
}
// The declared grid must also match the PNG actually on disk, or every coordinate is off.
for (const [s, m] of Object.entries(idx.sheets)) {
  const buf = fs.readFileSync(path.join(PACKED, m.file));
  const w = buf.readUInt32BE(16), h = buf.readUInt32BE(20);
  if (w !== m.cols * idx.cell || h !== m.rows * idx.cell) {
    oob.push(`${m.file}: ${w}x${h} on disk, but index declares ${m.cols}x${m.rows} cells of ${idx.cell}px`);
  }
}
if (oob.length) {
  console.log('FAILED');
  console.error(`\n${oob.length} sprite(s) or sheet(s) are out of bounds — the index points outside its own sheet:`);
  for (const b of oob.slice(0, SHOW)) console.error('  ' + b);
  if (oob.length > SHOW) console.error(`  … and ${oob.length - SHOW} more`);
  process.exit(1);
}
console.log('ok');

process.stdout.write('  frame adjacency … ');
const groups = new Map();
for (const [name, r] of Object.entries(idx.sprites)) {
  if (!r.group) continue;
  if (!groups.has(r.group)) groups.set(r.group, []);
  groups.get(r.group).push({ name, ...r });
}
const broken = [];
for (const [g, fr] of groups) {
  fr.sort((a, b) => a.frame - b.frame);
  const why = [];
  if (fr.length !== fr[0].frames) why.push(`declares ${fr[0].frames} frames, ${fr.length} present`);
  if (new Set(fr.map((f) => f.row)).size !== 1) why.push('frames span more than one row');
  if (new Set(fr.map((f) => f.sheet)).size !== 1) why.push('frames span more than one sheet');
  if (fr.some((f, i) => f.frame !== i)) why.push(`frame numbers [${fr.map((f) => f.frame).join(',')}] are not 0..n-1`);
  if (fr.some((f, i) => f.col !== fr[0].col + i)) why.push(`columns [${fr.map((f) => f.col).join(',')}] are not consecutive`);
  if (why.length) broken.push(`${g}: ${why.join('; ')}`);
}
if (broken.length) {
  console.log('FAILED');
  console.error(`\n${broken.length} animation group(s) violate the horizontal-adjacency rule that`);
  console.error('`animation_columns = 0` depends on:');
  for (const b of broken.slice(0, SHOW)) console.error('  ' + b);
  if (broken.length > SHOW) console.error(`  … and ${broken.length - SHOW} more`);
  process.exit(1);
}
console.log('ok');

// Cross-check the index against the ship set, so a sprite silently dropped from the pack is caught here
// and not in the game. Requires the same query `packsheets.js` packs from.
process.stdout.write('  index covers the ship set … ');
const { ships } = require(path.join(DAWNLIKE, 'spritebake.js'));
const expected = new Set([...ships().keys()].map((f) => f.replace(/\.png$/, '')));
const got = new Set(Object.keys(idx.sprites));
const missing = [...expected].filter((n) => !got.has(n));
const extra = [...got].filter((n) => !expected.has(n));
if (missing.length || extra.length) {
  console.log('FAILED');
  report('in the ship set but absent from index.json', missing);
  report('in index.json but not in the ship set', extra);
  process.exit(1);
}
console.log('ok');

// The UI panel blocks — the second layout invariant that fails silently, and it fails the same WAY the
// first one does. A `StyleBoxTexture` reads a panel as one 48x48 region and stretches its middle cell;
// if the nine pieces are not actually the 3x3 block the index claims, the panel still renders, just
// with a neighbouring sprite baked into its border. So re-derive the block from the index rather than
// trusting the packer that wrote it, exactly as with frame adjacency above.
process.stdout.write('  panel blocks … ');
const PANEL_GRID = [['nw', 'n', 'ne'], ['w', 'c', 'e'], ['sw', 's', 'se']];
const panelBad = [];
for (const [pal, m] of Object.entries(idx.panels || {})) {
  const sh = idx.sheets[m.sheet];
  if (!sh) { panelBad.push(`${pal}: sheet "${m.sheet}" is not declared`); continue; }
  if (m.margin * 2 >= m.cols || m.margin * 2 >= m.rows) {
    panelBad.push(`${pal}: margin ${m.margin} leaves no centre in a ${m.cols}x${m.rows} block`);
  }
  if (m.col + m.cols > sh.cols || m.row + m.rows > sh.rows) {
    panelBad.push(`${pal}: block at (${m.col},${m.row}) runs off ${m.sheet}`);
  }
  PANEL_GRID.forEach((line, r) => line.forEach((q, c) => {
    const want = `GUI_${pal}-${q}`;
    const s = idx.sprites[want];
    if (!s) { panelBad.push(`${pal}: ${want} is not in the index`); return; }
    if (s.sheet !== m.sheet || s.col !== m.col + c || s.row !== m.row + r) {
      panelBad.push(`${pal}: ${q} at ${s.sheet}(${s.col},${s.row}), expected ${m.sheet}(${m.col + c},${m.row + r}) — block not contiguous`);
    }
  }));
  const named = new Set(m.pieces || []);
  for (const q of PANEL_GRID.flat()) if (!named.has(`GUI_${pal}-${q}`)) panelBad.push(`${pal}: pieces list omits ${q}`);
}
// Every shipping panel skin must have a block, or the Theme has a skin it cannot address.
for (const r of Object.values(idx.sprites)) {
  if (!r.role || !r.role.startsWith('ui/panel-')) continue;
  const pal = r.role.replace(/^ui\/panel-/, '');
  if (!(idx.panels || {})[pal]) { panelBad.push(`${r.role} ships but has no panel block`); break; }
}
if (panelBad.length) {
  console.log('FAILED');
  console.error(`\n${panelBad.length} problem(s) with the UI panel blocks:`);
  for (const b of panelBad.slice(0, SHOW)) console.error('  ' + b);
  if (panelBad.length > SHOW) console.error(`  … and ${panelBad.length - SHOW} more`);
  process.exit(1);
}
console.log('ok');

const sheets = Object.keys(idx.sheets).length;
console.log(`\nclean — ${after.size} output(s) byte-identical after a re-pack; ${got.size} sprite(s) across ` +
  `${sheets} sheet(s), ${groups.size} animation group(s) adjacent, ` +
  `${Object.keys(idx.panels || {}).length} panel block(s) contiguous`);
