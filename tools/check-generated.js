#!/usr/bin/env node
'use strict';
/*
 * check-generated.js — `dawnlike/generated/` is committed, so this repo holds two copies of the same
 * derived pixels: the art itself, and the tools that produce it. This asserts they still agree.
 *
 *   node tools/check-generated.js       exit 0 if clean, 1 with a report if not
 *
 * WHY THIS EXISTS. Committing derived art is what lets someone clone the repo and use the 290 material
 * tiers and 94 glyph tiles directly, with no Node toolchain and no upstream fetch. The cost is that a
 * stale committed copy becomes possible: change `recolor-spec.tsv` or an `edits.js` op, forget to re-run
 * the chain, and the repo ships pixels that no longer match the spec claiming to describe them.
 * `spritebake.js verify` catches that for the *baked* tiers, because it checks them against the spec —
 * but NOT for the 31 hand edits or the 94 glyph tiles, which have no spec to be stale against. This
 * closes the gap for all three.
 *
 * HOW. Hash every output, re-run the whole authoring chain, hash again, and compare. The chain is
 * idempotent by construction, so any difference means the committed art and the tools have diverged.
 *
 * Hashing rather than asking `git status` is deliberate: it makes the check a statement about
 * reproducibility rather than about VCS state, so it works on a dirty tree, on a repo with no commits
 * yet, and in a tarball with no `.git` at all. It also runs the real tools against the real output
 * directory — a reproduction that does not exercise the actual write path proves nothing.
 *
 * If it fails, the fix is nearly always that the chain is right and the committed art is stale: inspect,
 * then commit the regenerated output.
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { execFileSync } = require('child_process');

const ROOT = path.join(__dirname, '..');
const DAWNLIKE = path.join(ROOT, 'dawnlike');
const GENERATED = path.join(DAWNLIKE, 'generated');
const MANIFEST = path.join(DAWNLIKE, 'manifest.csv');

const sha = (p) => crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');

/** path-relative-to-repo -> sha256, over everything the chain is allowed to write. */
function snapshot() {
  const out = new Map();
  if (fs.existsSync(GENERATED)) {
    for (const f of fs.readdirSync(GENERATED).sort()) {
      out.set(`dawnlike/generated/${f}`, sha(path.join(GENERATED, f)));
    }
  }
  out.set('dawnlike/manifest.csv', sha(MANIFEST));
  return out;
}

const STEPS = [
  ['edits.js', []],
  ['glyphbake.js', ['--apply']],
  ['spritebake.js', ['bake']],
];

const before = snapshot();
console.log(`snapshot: ${before.size} file(s) under dawnlike/generated/ plus manifest.csv`);

for (const [script, args] of STEPS) {
  process.stdout.write(`  ${script} ${args.join(' ')}`.trimEnd() + ' … ');
  try {
    execFileSync(process.execPath, [path.join(DAWNLIKE, script), ...args], { cwd: DAWNLIKE, stdio: 'pipe' });
    console.log('ok');
  } catch (e) {
    console.log('FAILED');
    console.error((e.stderr || e.stdout || Buffer.from('')).toString().trim());
    process.exit(1);
  }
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
  console.error('\nDRIFT — re-running the chain changed its own output, so the committed art is stale.');
  report('content differs', changed);
  report('the chain no longer produces', removed);
  report('the chain now produces, but is not committed', added);
  console.error('\nThe tools are the source of truth: commit the regenerated output.');
  process.exit(1);
}

// Reproducing itself says nothing about whether the result is internally valid, so finish on the real gate.
process.stdout.write('  spritebake.js verify … ');
try {
  const out = execFileSync(process.execPath, [path.join(DAWNLIKE, 'spritebake.js'), 'verify'],
    { cwd: DAWNLIKE, encoding: 'utf8' });
  if (!/^OK\b/m.test(out)) throw new Error(out);
  console.log('ok');
} catch (e) {
  console.log('FAILED');
  console.error((e.stdout || e.message || '').toString().trim());
  process.exit(1);
}

console.log(`\nclean — ${after.size} output(s) byte-identical after a full re-run, and the ship set verifies`);
