#!/usr/bin/env node
'use strict';
/*
 * glyphbake.js — prebake the ASCII / classic-glyph alphabet as 16x16 tiles.
 *
 *   node glyphbake.js            report only (default)
 *   node glyphbake.js --apply    write generated/ tiles and stamp their manifest rows
 *   node glyphbake.js --show     also print each tile as a pixel map
 *
 * WHY TILES AND NOT A FONT AT RUNTIME
 *
 * The classic-glyph mode is a *secondary* goal and an explicit scope-reduction lever, with the
 * renderer parked in Phase 5 ([PLAN.md] "Secondary presentation"). Rendering it as text would make it
 * a second rendering path — a font resource, glyph metrics, text layout, its own draw call — which is
 * exactly the kind of work that gets a deferred feature cut. Baking the alphabet into the same 16x16
 * indexed tiles the sprites use makes the toggle a *different atlas*, not a different renderer: an
 * entity's glyph is a tile reference like any other, so the sim/presentation split the project already
 * has ([TECH.md] "the dual tile+glyph record") carries the whole feature. That is why this is worth
 * doing early even though the renderer is not: it costs one script and converts engineering into data.
 *
 * It does NOT advance the glyph *bindings* — deciding which character each entity draws. Only
 * MOBS.md has those. This produces the alphabet, not the mapping.
 *
 * THE THREE DECISIONS THAT MATTER
 *
 * 1. 2x, and aligned on the glyph's EM BOX rather than its ink. The 8x8 face doubles into a 16x16 tile
 *    exactly, so there is no padding or centring judgement at all — the box IS the tile. Aligning on
 *    ink instead would rescale every glyph to fill the tile, which flattens `d` and `D` to the same
 *    height; case = size/rank is the scheme's primary encoding ([MOBS.md] "Glyph bindings"), so that
 *    would quietly destroy the thing the mode is built on. It would also lift `.` and `,` off the
 *    baseline to mid-cell and crop descenders. Scaling the box uniformly preserves baseline, x-height,
 *    cap-height and descenders for free, because they are only ever rows inside it.
 *
 * 2. WHITE ink, tinted at runtime — not one tile per glyph-and-colour. Colour disambiguates creatures
 *    that share a glyph, drawn from the same DB16 palette as the tiles, so a baked cross product would
 *    be 94 x 16 = 1,504 tiles. Multiplying white by a colour reproduces that colour exactly, so a
 *    single white alphabet covers the whole scheme and a new creature colour costs no art at all.
 *
 * 3. SPACE is skipped. A blank cell is the absence of a tile, not a transparent one, and an all-
 *    transparent tile would carry a palette with no DB16 entry in it for `verify` to check.
 *
 * NAMING. Tiles cannot be named for their character: `A` and `a` collide on a case-insensitive
 * filesystem — and case is load-bearing here — while most punctuation is not filename-legal at all.
 * So every glyph gets a symbolic name, used for BOTH the file and the role, which keeps the two
 * trivially consistent and keeps quotes and backslashes out of `manifest.csv` (whose parser is a
 * quoted-field matcher, not a full CSV reader). `CHARSET` below is the one place the mapping lives.
 */

const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const sdsfont = require('./sdsfont');

const ROOT = __dirname;
const GENERATED = path.join(ROOT, 'generated');
const MANIFEST = path.join(ROOT, 'manifest.csv');

const FACE = 8;                 // the 8x8 face: doubles into a 16x16 tile with nothing left over
const TILE = 16;
const ZOOM = TILE / FACE;       // 2
const SHEET = 'Glyph';          // our own sheet name — no DawnLike sheet these came off
const ORIGIN = 'glyph';         // the manifest selector: these pixels came from a font, not the atlas
const INK = '#dfefd7';          // DB16 white; runtime tint does the rest
const TRANSPARENT = '#000000';  // index 0, the convention the whole tileset uses

/* Symbolic name per printable ASCII character, space excluded. */
const PUNCT = {
  '!': 'bang', '"': 'dquote', '#': 'hash', $: 'dollar', '%': 'percent', '&': 'amp', "'": 'quote',
  '(': 'lparen', ')': 'rparen', '*': 'star', '+': 'plus', ',': 'comma', '-': 'dash', '.': 'period',
  '/': 'slash', ':': 'colon', ';': 'semicolon', '<': 'lt', '=': 'eq', '>': 'gt', '?': 'question',
  '@': 'at', '[': 'lbracket', '\\': 'backslash', ']': 'rbracket', '^': 'caret', _: 'underscore',
  '`': 'backtick', '{': 'lbrace', '|': 'pipe', '}': 'rbrace', '~': 'tilde',
};

function nameFor(ch) {
  if (ch >= '0' && ch <= '9') return 'digit-' + ch;
  if (ch >= 'A' && ch <= 'Z') return 'uc-' + ch.toLowerCase();
  if (ch >= 'a' && ch <= 'z') return 'lc-' + ch;
  const p = PUNCT[ch];
  if (!p) throw new Error('no symbolic name for ' + JSON.stringify(ch));
  return p;
}

const CHARSET = [];
for (let c = 33; c < 127; c++) CHARSET.push(String.fromCharCode(c));   // 33 = '!', i.e. space skipped

// ---------------------------------------------------------------- png out

let CRC = null;
function crc32(buf) {
  if (!CRC) {
    CRC = new Int32Array(256);
    for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; CRC[n] = c; }
  }
  let c = -1;
  for (let i = 0; i < buf.length; i++) c = CRC[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ -1) >>> 0;
}

function encode(px) {
  const raw = Buffer.alloc(TILE * (1 + TILE));
  for (let y = 0; y < TILE; y++) {
    raw[y * (1 + TILE)] = 0;                                  // filter: none
    px.copy(raw, y * (1 + TILE) + 1, y * TILE, (y + 1) * TILE);
  }
  const mk = (type, data) => {
    const body = Buffer.concat([Buffer.from(type, 'ascii'), data]);
    const c = Buffer.alloc(12 + data.length);
    c.writeUInt32BE(data.length, 0);
    body.copy(c, 4);
    c.writeUInt32BE(crc32(body), 8 + data.length);
    return c;
  };
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(TILE, 0); ihdr.writeUInt32BE(TILE, 4);
  ihdr[8] = 8; ihdr[9] = 3;                                   // 8bpp, colortype 3 (indexed)
  const plte = Buffer.concat([Buffer.from(TRANSPARENT.slice(1), 'hex'), Buffer.from(INK.slice(1), 'hex')]);
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    mk('IHDR', ihdr), mk('PLTE', plte), mk('tRNS', Buffer.from([0])),
    mk('IDAT', zlib.deflateSync(raw, { level: 9 })), mk('IEND', Buffer.alloc(0)),
  ]);
}

/** The glyph's 8x8 box, doubled, centred in the tile. Index 1 = ink, 0 = transparent. */
function rasterize(face, ch) {
  const g = face.glyph(ch);
  const px = Buffer.alloc(TILE * TILE);                        // zero-filled = all transparent
  const ox = Math.round((TILE - g.w * ZOOM) / 2);
  const oy = Math.round((TILE - g.h * ZOOM) / 2);
  let ink = 0;
  for (let gy = 0; gy < g.h; gy++) {
    for (let gx = 0; gx < g.w; gx++) {
      if (g.rows[gy][gx] !== '#') continue;
      for (let dy = 0; dy < ZOOM; dy++) {
        for (let dx = 0; dx < ZOOM; dx++) {
          const x = ox + gx * ZOOM + dx, y = oy + gy * ZOOM + dy;
          if (x < 0 || x >= TILE || y < 0 || y >= TILE) continue;
          px[y * TILE + x] = 1;
          ink++;
        }
      }
    }
  }
  return { px, ink };
}

// ---------------------------------------------------------------- manifest

function readManifest() {
  const lines = fs.readFileSync(MANIFEST, 'utf8').split('\n');
  const trailing = lines[lines.length - 1] === '' ? lines.pop() : null;
  const head = (lines[0].match(/"[^"]*"/g) || []).map((s) => s.slice(1, -1));
  return { head, lines, trailing };
}

const cells = (line) => (line.match(/"[^"]*"/g) || []).map((s) => s.slice(1, -1));
const row = (vals) => vals.map((v) => '"' + v + '"').join(',');

/* One row per glyph, in the manifest's column order, read by header name rather than by position. */
function rowFor(head, ch) {
  const n = nameFor(ch);
  const v = {
    old: `font/SDS_${FACE}x${FACE}.ttf`,
    new: `${SHEET}_${n}.png`,
    sheet: SHEET,
    tsv_sheet: '', row: '', col: '',
    frames: '1',
    tommy_base: '', themed: 'false',
    resolved_by: 'glyphbake.js',
    origin: ORIGIN,
    disposition: 'as-is',
    role: `glyph/${n}`,
  };
  return row(head.map((h) => {
    const x = v[h];
    if (x === undefined) throw new Error('manifest has an unexpected column: ' + h);
    return x;
  }));
}

// ---------------------------------------------------------------- run

const apply = process.argv.includes('--apply');
const show = process.argv.includes('--show');
const face = sdsfont.face(FACE);
const problems = [];

// Every glyph must exist, ink something, and fit. The face is monospace 8x8 so this cannot currently
// fail — which is the point of asserting it: a face swap breaks the run instead of the art.
const tiles = [];
for (const ch of CHARSET) {
  let g;
  try { g = face.glyph(ch); } catch (e) { problems.push(e.message); continue; }
  if (g.w * ZOOM > TILE || g.h * ZOOM > TILE) {
    problems.push(`'${ch}': ${g.w}x${g.h} at ${ZOOM}x does not fit a ${TILE}x${TILE} tile`);
    continue;
  }
  const r = rasterize(face, ch);
  if (!r.ink) { problems.push(`'${ch}' (${nameFor(ch)}): draws no ink`); continue; }
  tiles.push({ ch, name: nameFor(ch), ...r });
}

// Symbolic names must be unique, or two glyphs would fight over one file.
const seen = new Map();
for (const t of tiles) {
  if (seen.has(t.name)) problems.push(`name collision: '${seen.get(t.name)}' and '${t.ch}' both map to ${t.name}`);
  seen.set(t.name, t.ch);
}

const { head, lines, trailing } = readManifest();
// Refuse to touch a row this tool does not own. Anything already carrying origin=glyph is ours to
// rewrite; anything else with a name we want is a genuine conflict and stops the run.
const want = new Set(tiles.map((t) => `${SHEET}_${t.name}.png`));
const mine = [];
for (let i = 1; i < lines.length; i++) {
  const c = cells(lines[i]);
  if (!c.length) continue;
  const oi = head.indexOf('origin'), ni = head.indexOf('new');
  if (c[oi] === ORIGIN) { mine.push(i); continue; }
  if (want.has(c[ni])) problems.push(`manifest row ${i + 1} already claims ${c[ni]} with origin=${c[oi]} — not ours to rewrite`);
}

if (problems.length) {
  console.error('REFUSING — ' + problems.length + ' problem(s):');
  for (const p of problems) console.error('  ' + p);
  process.exit(1);
}

console.log(`SDS_${FACE}x${FACE} -> ${tiles.length} tiles of ${TILE}x${TILE} at ${ZOOM}x, ink ${INK}`);
console.log(`  ${tiles.filter((t) => /^digit-/.test(t.name)).length} digits · ` +
  `${tiles.filter((t) => /^uc-/.test(t.name)).length} uppercase · ` +
  `${tiles.filter((t) => /^lc-/.test(t.name)).length} lowercase · ` +
  `${tiles.filter((t) => !/^(digit|uc|lc)-/.test(t.name)).length} punctuation (space skipped)`);
console.log(`  manifest: ${mine.length} existing origin=${ORIGIN} row(s) -> ${tiles.length}`);

if (show) {
  for (const t of tiles) {
    console.log(`\n'${t.ch}' ${t.name} (${t.ink}px)`);
    for (let y = 0; y < TILE; y++) {
      let l = '   ';
      for (let x = 0; x < TILE; x++) l += t.px[y * TILE + x] ? '#' : '·';
      console.log(l);
    }
  }
}

if (!apply) {
  console.log('\ndry run — nothing written. Re-run with --apply.');
  process.exit(0);
}

fs.mkdirSync(GENERATED, { recursive: true });
for (const t of tiles) fs.writeFileSync(path.join(GENERATED, `${SHEET}_${t.name}.png`), encode(t.px));

// Rewrite the manifest: drop our old rows, insert the fresh block as one contiguous sheet group. The
// file is grouped by sheet in case-insensitive alphabetical order, so `Glyph` lands between the last
// `Glove` row and the first `Ground` one; within the group, rows go in `new` order like everywhere else.
const kept = lines.filter((l, i) => i === 0 || !mine.includes(i));
const si = head.indexOf('sheet');
const block = tiles
  .map((t) => rowFor(head, t.ch))
  .sort((a, b) => cells(a)[head.indexOf('new')].localeCompare(cells(b)[head.indexOf('new')]));
let at = kept.length;
for (let i = 1; i < kept.length; i++) {
  const s = cells(kept[i])[si];
  if (s && s.toLowerCase() > SHEET.toLowerCase()) { at = i; break; }
}
kept.splice(at, 0, ...block);
fs.writeFileSync(MANIFEST, kept.join('\n') + (trailing === null ? '' : '\n'));

console.log(`\nwrote ${tiles.length} tiles to generated/ and stamped ${block.length} manifest rows ` +
  `(inserted at line ${at + 1}, between the ${SHEET === 'Glyph' ? 'Glove and Ground' : '?'} groups)`);
console.log('run `node spritebake.js verify` to confirm');
