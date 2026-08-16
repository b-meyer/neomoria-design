#!/usr/bin/env node
'use strict';
/*
 * sdsfont.js — read DawnLike's SDS bitmap faces (`font/SDS_6x6.ttf`, `font/SDS_8x8.ttf`) back into
 * pixel grids, so tile art can carry real glyphs instead of hand-transcribed ones.
 *
 *   node sdsfont.js 8 0123456789     print a face's glyphs as pixel maps
 *
 * WHY THIS IS EXACT, NOT AN APPROXIMATION
 *
 * These are bitmap fonts shipped in a TrueType wrapper: unitsPerEm is 1024 with an ascender of 768
 * on the 6x6 face and 1024 on the 8x8, which is exactly 128 font units per pixel in both. So every
 * contour edge in the `glyf` table lands on a 128-unit lattice, and sampling the centre of each
 * pixel cell recovers the original bitmap bit-for-bit — no antialiasing, no rounding, no judgement.
 * The loader asserts the 128-unit grid rather than assuming it, so a different face would fail loudly
 * instead of producing plausible-looking mush.
 *
 * Because they are bitmaps, the outlines are also all straight lines: `contours()` rejects an
 * off-curve point outright, since a quadratic in here would mean the file is not what we think it is.
 *
 * ATTRIBUTION. The two .ttf files are part of the DawnLike distribution and carry its CC-BY 4.0
 * terms, the same as the sprite sheets — see CREDITS.md. Glyphs rasterized through this module are
 * derived work and inherit that, which is why the numbered signs are listed as DawnLike-derived in
 * the manifest rather than as original art.
 */

const fs = require('fs');
const path = require('path');

const FONTDIR = path.join(__dirname, 'font');
const UNIT = 128;              // font units per pixel, asserted below

function tableDir(buf) {
  const n = buf.readUInt16BE(4);
  const t = {};
  for (let i = 0; i < n; i++) {
    const o = 12 + i * 16;
    t[buf.toString('ascii', o, o + 4)] = { off: buf.readUInt32BE(o + 8), len: buf.readUInt32BE(o + 12) };
  }
  for (const need of ['head', 'hhea', 'maxp', 'hmtx', 'loca', 'glyf', 'cmap']) {
    if (!t[need]) throw new Error('font is missing the ' + need + ' table');
  }
  return t;
}

/* cmap format 4 -> codepoint:glyph-id. Prefer the (3,1) Windows BMP subtable, fall back to (0,x). */
function cmap(buf, off) {
  const nt = buf.readUInt16BE(off + 2);
  let sub = -1;
  for (let i = 0; i < nt; i++) {
    const o = off + 4 + i * 8;
    const plat = buf.readUInt16BE(o);
    const enc = buf.readUInt16BE(o + 2);
    if ((plat === 3 && enc === 1) || (plat === 0 && sub < 0)) sub = off + buf.readUInt32BE(o + 4);
  }
  if (sub < 0) throw new Error('no usable cmap subtable');
  const fmt = buf.readUInt16BE(sub);
  if (fmt !== 4) throw new Error('cmap subtable format ' + fmt + ', expected 4');
  const segX2 = buf.readUInt16BE(sub + 6);
  const endO = sub + 14;
  const startO = endO + segX2 + 2;                 // +2 skips reservedPad
  const deltaO = startO + segX2;
  const rangeO = deltaO + segX2;
  const map = new Map();
  for (let s = 0; s < segX2 / 2; s++) {
    const end = buf.readUInt16BE(endO + s * 2);
    const start = buf.readUInt16BE(startO + s * 2);
    const delta = buf.readInt16BE(deltaO + s * 2);
    const range = buf.readUInt16BE(rangeO + s * 2);
    if (start === 0xffff) continue;
    for (let c = start; c <= end; c++) {
      let g;
      if (range === 0) g = (c + delta) & 0xffff;
      else {
        g = buf.readUInt16BE(rangeO + s * 2 + range + (c - start) * 2);
        if (g) g = (g + delta) & 0xffff;
      }
      if (g) map.set(c, g);
    }
  }
  return map;
}

function contours(buf, t, gid, longLoca) {
  const loca = t.loca.off;
  const a = longLoca ? buf.readUInt32BE(loca + gid * 4) : buf.readUInt16BE(loca + gid * 2) * 2;
  const b = longLoca ? buf.readUInt32BE(loca + (gid + 1) * 4) : buf.readUInt16BE(loca + (gid + 1) * 2) * 2;
  if (a === b) return [];                          // empty outline, e.g. space
  let p = t.glyf.off + a;
  const nc = buf.readInt16BE(p);
  if (nc < 0) throw new Error('glyph ' + gid + ' is composite; the SDS faces should have none');
  p += 10;                                         // skip numberOfContours + the bounding box
  const ends = [];
  for (let i = 0; i < nc; i++) { ends.push(buf.readUInt16BE(p)); p += 2; }
  const npt = ends[nc - 1] + 1;
  p += 2 + buf.readUInt16BE(p);                    // instructionLength + the instructions
  const flags = [];
  while (flags.length < npt) {
    const f = buf[p++];
    flags.push(f);
    if (f & 8) { let r = buf[p++]; while (r-- > 0) flags.push(f); }   // REPEAT_FLAG
  }
  // Coordinates are deltas: SHORT_VECTOR picks 1 byte, SAME_OR_POSITIVE doubles as the sign bit
  // for short deltas and as "no delta at all" for long ones.
  const axis = (shortBit, sameBit) => {
    const out = [];
    let v = 0;
    for (let i = 0; i < npt; i++) {
      const f = flags[i];
      if (f & shortBit) { const d = buf[p++]; v += f & sameBit ? d : -d; }
      else if (!(f & sameBit)) { v += buf.readInt16BE(p); p += 2; }
      out.push(v);
    }
    return out;
  };
  const xs = axis(0x02, 0x10);
  const ys = axis(0x04, 0x20);
  const out = [];
  let s = 0;
  for (const e of ends) {
    const c = [];
    for (let i = s; i <= e; i++) {
      if (!(flags[i] & 1)) throw new Error('glyph ' + gid + ' has an off-curve point; not a bitmap face');
      c.push({ x: xs[i], y: ys[i] });
    }
    out.push(c);
    s = e + 1;
  }
  return out;
}

/* Nonzero winding number of `polys` about (x,y) — the fill rule TrueType specifies. */
function winding(polys, x, y) {
  let w = 0;
  for (const c of polys) {
    for (let i = 0; i < c.length; i++) {
      const a = c[i];
      const b = c[(i + 1) % c.length];
      const side = (b.x - a.x) * (y - a.y) - (x - a.x) * (b.y - a.y);
      if (a.y <= y) { if (b.y > y && side > 0) w++; }
      else if (b.y <= y && side < 0) w--;
    }
  }
  return w;
}

/** Ink bounding box of one or more glyphs, or null when nothing is drawn. */
function inkbox(glyphs) {
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  for (const g of [].concat(glyphs)) {
    g.rows.forEach((row, y) => {
      for (let x = 0; x < row.length; x++) {
        if (row[x] !== '#') continue;
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      }
    });
  }
  return x1 < 0 ? null : { x0, x1, y0, y1, w: x1 - x0 + 1, h: y1 - y0 + 1 };
}

const CACHE = new Map();

/**
 * Load the size-`px` SDS face (6 or 8). Returns { px, cell, glyph(ch), inkbox(chars) } where
 * `cell` is the glyph box height in pixels and `glyph()` yields { w, h, rows } with rows[0] on top
 * and '#' for ink.
 */
function face(px) {
  if (CACHE.has(px)) return CACHE.get(px);
  const file = path.join(FONTDIR, `SDS_${px}x${px}.ttf`);
  if (!fs.existsSync(file)) {
    throw new Error(`missing ${file} — copy GUI/SDS_${px}x${px}.ttf out of the DawnLike distribution`);
  }
  const buf = fs.readFileSync(file);
  const t = tableDir(buf);
  const upem = buf.readUInt16BE(t.head.off + 18);
  const longLoca = buf.readInt16BE(t.head.off + 50) === 1;
  const asc = buf.readInt16BE(t.hhea.off + 4);
  const numH = buf.readUInt16BE(t.hhea.off + 34);
  // The whole approach rests on one pixel being one whole number of font units. Check it.
  if (upem % UNIT || asc % UNIT) {
    throw new Error(`SDS_${px}x${px}: unitsPerEm ${upem} / ascender ${asc} are not multiples of ${UNIT}`);
  }
  const cell = asc / UNIT;
  const cm = cmap(buf, t.cmap.off);
  const glyphs = new Map();

  const self = {
    px,
    cell,
    glyph(ch) {
      if (glyphs.has(ch)) return glyphs.get(ch);
      const gid = cm.get(ch.codePointAt(0));
      if (gid === undefined) throw new Error(`SDS_${px}x${px} has no glyph for ${JSON.stringify(ch)}`);
      const polys = contours(buf, t, gid, longLoca);
      const adv = buf.readUInt16BE(t.hmtx.off + Math.min(gid, numH - 1) * 4);
      if (adv % UNIT) throw new Error(`glyph ${JSON.stringify(ch)} has a fractional-pixel advance`);
      const w = adv / UNIT;
      const rows = [];
      for (let r = 0; r < cell; r++) {
        // rows[0] is the top of the box; glyph y runs upward from the baseline at y = 0
        const gy = (cell - 1 - r) * UNIT + UNIT / 2;
        let line = '';
        for (let c = 0; c < w; c++) line += winding(polys, c * UNIT + UNIT / 2, gy) !== 0 ? '#' : '.';
        rows.push(line);
      }
      const g = { w, h: cell, rows };
      glyphs.set(ch, g);
      return g;
    },
    /** Union ink box over `chars` — use it to sit a whole numbered set on one shared baseline. */
    inkbox(chars) {
      return inkbox(Array.from(chars, (c) => self.glyph(c)));
    },
  };
  CACHE.set(px, self);
  return self;
}

module.exports = { face, inkbox };

if (require.main === module) {
  const px = +(process.argv[2] || 8);
  const chars = process.argv[3] || '0123456789';
  const f = face(px);
  const box = f.inkbox(chars);
  console.log(`SDS_${px}x${px}  box ${f.cell}px tall  shared ink rows ${box.y0}-${box.y1} (${box.h} tall)`);
  for (const ch of chars) {
    const g = f.glyph(ch);
    const b = inkbox(g);
    console.log(`\n'${ch}'  advance ${g.w}px  ink ${b.w}x${b.h} at (${b.x0},${b.y0})`);
    for (const r of g.rows) console.log('   ' + r.replace(/\./g, '·'));
  }
}
