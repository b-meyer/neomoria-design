#!/usr/bin/env node
'use strict';
/*
 * check-links.js — every intra-repo markdown link in docs/ points at a file that exists and, when it
 * carries a #fragment, at a heading that exists.
 *
 *   node tools/check-links.js        exit 0 if clean, 1 with a report if not
 *
 * CLAUDE.md's house conventions require that cross-references be name-anchor links and that renaming a
 * section updates the links pointing at it — and then say the repo-wide check is cheap, so run it. This
 * is that check. It exists because anchors are the one convention that fails *silently*: a broken
 * `(FOO.md#bar)` still renders as a link and still looks right in a diff.
 *
 * Slug rules follow GitHub: lowercase, drop anything that is not word/space/hyphen, then map each space
 * to a hyphen — PER SPACE, not per run. Collapsing runs of whitespace invents anchors that do not exist
 * and produces a flood of false positives on any heading with double spacing.
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const DOCS = path.join(ROOT, 'docs');

const slug = (h) => h.trim().toLowerCase()
  .replace(/`/g, '')
  .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')      // a heading may contain a link; keep its text
  .replace(/[*_~]/g, '')
  .replace(/[^\w\s-]/g, '')
  .replace(/\s/g, '-');

// Root-level docs (README.md, CLAUDE.md) are checked too, and they link INTO docs/ with a `docs/` prefix
// — so every path is resolved relative to the linking file's own directory rather than to one fixed root.
const files = [
  ...fs.readdirSync(ROOT).filter((f) => f.endsWith('.md')),
  ...fs.readdirSync(DOCS).filter((f) => f.endsWith('.md')).map((f) => `docs/${f}`),
];
const headings = {};
for (const f of files) {
  headings[f] = new Set();
  let fenced = false;
  for (const line of fs.readFileSync(path.join(ROOT, f), 'utf8').split('\n')) {
    if (/^\s*```/.test(line)) { fenced = !fenced; continue; }   // a # inside a code fence is not a heading
    if (fenced) continue;
    const m = /^(#{1,6})\s+(.*)$/.exec(line);
    if (m) headings[f].add(slug(m[2]));
  }
}

const problems = [];
let checked = 0;
for (const f of files) {
  const text = fs.readFileSync(path.join(ROOT, f), 'utf8');
  for (const m of text.matchAll(/\]\(([^)\s]+)\)/g)) {
    const href = m[1];
    if (/^(https?:|mailto:)/.test(href)) continue;
    const [target, frag] = href.split('#');
    // Resolve relative to the LINKING file's directory, then key back to a repo-relative path — that is
    // what lets README.md's `docs/PLAN.md#x` and PLAN.md's own `TECH.md#y` both check against one map.
    const key = target === ''
      ? f
      : path.relative(ROOT, path.resolve(path.dirname(path.join(ROOT, f)), target)).split(path.sep).join('/');
    checked++;
    if (!headings[key]) {
      if (!fs.existsSync(path.join(ROOT, key))) problems.push(`${f} -> ${href}   (no such file)`);
      continue;                                     // exists but is not a markdown doc we indexed
    }
    if (frag && !headings[key].has(frag)) {
      problems.push(`${f} -> ${href}   (no heading "${frag}" in ${key})`);
    }
  }
}

console.log(`${checked} intra-repo link(s) across ${files.length} doc(s); ${problems.length} broken`);
for (const p of problems) console.log('  ' + p);
process.exit(problems.length ? 1 : 0);
