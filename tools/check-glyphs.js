#!/usr/bin/env node
'use strict';
/*
 * check-glyphs.js — the ASCII/classic-glyph mode's one cross-doc invariant: no character may be claimed
 * by two of the three glyph tables.
 *
 *   node tools/check-glyphs.js       exit 0 if clean, 1 with a report if not
 *
 * The glyph half of the dual tile+glyph record is spread across three owning docs — creatures in
 * MOBS.md, terrain in DUNGEON.md, items/gear/consumables/player in EQUIPMENT.md — because each content
 * doc owns its own bindings. But they all draw from ONE 94-tile alphabet, so the tables can double-book
 * a mark with nothing in either doc looking wrong. This reads the tables back out of the markdown and
 * cross-checks them.
 *
 * `&` is an ALLOWED overlap and is listed below: terrain's interactive fixtures and items' containers
 * deliberately merged, on the grounds that a chest and a fountain are both an immovable thing you use by
 * standing on it. Any other overlap is a bug.
 */

const fs = require('fs');
const path = require('path');

const DOCS = path.join(__dirname, '..', 'docs');

const TABLES = [
  ['MOBS.md', 'creatures', /^### Glyph bindings/, /^## /],
  ['DUNGEON.md', 'terrain', /^## Glyph bindings/, /^## Deferred/],
  ['EQUIPMENT.md', 'items', /^## Glyph bindings/, /^## Item power/],
];

/** Deliberate shared marks: glyph -> why. Everything else must be exclusive. */
const SHARED = { '&': 'terrain fixtures + item containers, merged on purpose' };

function glyphsIn(file, startRe, endRe) {
  const out = new Set();
  let inside = false;
  for (const line of fs.readFileSync(path.join(DOCS, file), 'utf8').split('\n')) {
    if (startRe.test(line)) { inside = true; continue; }
    if (inside && endRe.test(line)) break;
    if (!inside) continue;
    const m = /^\| `(.+?)` \|/.exec(line);
    if (!m) continue;
    const cell = m[1];
    // a range like `1`–`6` claims every digit in it
    const range = /^(\w)`[–-]`(\w)$/.exec(cell);
    if (range) {
      for (let c = range[1].charCodeAt(0); c <= range[2].charCodeAt(0); c++) out.add(String.fromCharCode(c));
      continue;
    }
    out.add(cell.replace(/\\(.)/g, '$1'));            // undo markdown escaping of | and \
  }
  return out;
}

const owner = {};
const problems = [];
const sets = {};
for (const [file, domain, s, e] of TABLES) {
  const set = glyphsIn(file, s, e);
  sets[domain] = set;
  if (!set.size) problems.push(`${file}: found no glyph table rows — did the heading change?`);
  for (const g of set) {
    if (owner[g] && owner[g] !== domain) {
      if (SHARED[g]) continue;
      problems.push(`"${g}" claimed by both ${owner[g]} and ${domain}`);
    } else owner[g] = domain;
  }
}

for (const [domain, set] of Object.entries(sets)) {
  console.log(`${domain.padEnd(9)} ${String(set.size).padStart(2)}: ${[...set].sort().join(' ')}`);
}
for (const [g, why] of Object.entries(SHARED)) {
  if (owner[g]) console.log(`shared    "${g}": ${why}`);
}

const claimed = new Set(Object.keys(owner));
const free = [];
for (let c = 33; c < 127; c++) {
  const ch = String.fromCharCode(c);
  if (!claimed.has(ch)) free.push(ch);
}
console.log(`\n${claimed.size} of the 94 baked glyphs claimed; unspent: ${free.join(' ')}`);
console.log(`problems: ${problems.length}`);
for (const p of problems) console.log('  ' + p);
process.exit(problems.length ? 1 : 0);
