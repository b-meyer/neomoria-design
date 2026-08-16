#!/usr/bin/env node
'use strict';
/*
 * edits.js — the hand-authored pixel edits, expressed as data so they are reproducible and
 * reviewable rather than opaque binaries. Reads upstream art from named/ and writes every output to
 * generated/; the manifest row for each output carries `origin=edit`, and that row is what tells the
 * rest of the pipeline whose pixels these are and which directory to look in.
 *
 *   node edits.js          write every edit
 *   node edits.js --show   write, then print a before/after pixel map
 *
 * Ops run in a fixed order: geometry first (clear, despeckle, graft, cross), then colour (fill,
 * repaint, checker), then literal pixels (glyph, draw). That order is why a grafted head can be
 * repainted by the same pass that repaints the body it was grafted onto, and why `draw` stays the
 * last-resort escape hatch — it can touch up whatever every other op left behind.
 *
 * Every colour written is a DB16 colour, so the results are DB16-safe by construction and
 * `spritebake.js verify` still passes on anything baked from them.
 *
 * These are starting points, not final art — refine in Aseprite (indexed mode, keep the palette) and
 * overwrite the generated/ file, at the cost of it no longer being reproducible from this script.
 */

const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
// The `glyph` op reads DawnLike's own SDS bitmap faces out of font/ — see sdsfont.js for why that
// rasterizes exactly rather than approximately.
const sdsfont = require('./sdsfont');

const ROOT = __dirname;
// Reads upstream art from named/, writes our edits to generated/. The split is the pipeline's one
// storage rule — named/ is pristine upstream that our tools never write, generated/ is everything we
// authored (these 9 edits plus the 290 baked tiers). See spritebake.js's header.
const NAMED = path.join(ROOT, 'named');
const GENERATED = path.join(ROOT, 'generated');

/*
 * MedWep_battle-axe is a double-bit axe: haft running bottom-left to top-right, with a blade on
 * each side of the head — one pointing up-left, one down-right. The spiked axe keeps the up-left
 * blade and replaces the down-right one with a tapering spike, giving the 1H axe slot a third
 * silhouette that reads distinctly at 16x16 (EQUIPMENT.md "Sprite-role map — weapons").
 *
 * Palette indices in this sprite: 1 = #140c1c outline, 2 = #452434 dark edge, 3 = #dfefd7
 * highlight, 4 = #6dc3cb mid. The haft (cols <= 9) is left untouched.
 */
const EDIT_LIST = [
  {
    base: 'MedWep_battle-axe',
    out: 'MedWep_battle-axe-spiked',
    // wipe the lower-right blade. Two rects, because the blade reaches one column further left
    // (col 9) below the head, where the haft has already passed by — clearing a single rect
    // leaves orphan pixels hanging off the haft.
    clear: [{ x0: 10, x1: 15, y0: 6, y1: 7 }, { x0: 9, x1: 15, y0: 8, y1: 12 }],
    // Graft the spike off ShortWep_pick-axe rather than inventing one: it already carries a real
    // tapering point on a down-left haft, the same orientation as this axe, so the taper reads
    // correctly instead of as a smear. Copied by colour (the two sprites index their palettes
    // differently); #597dcf isn't in the axe's palette, so it lands on the nearest, #8696a2.
    graft: {
      from: 'ShortWep_pick-axe',
      rect: { x0: 10, x1: 13, y0: 5, y1: 11 },
      offset: { dx: 0, dy: 1 },
      substitute: { '#597dcf': '#8696a2' },
    },
  },
  /*
   * LongWep_silver-spear carries a "sparkle" — free-floating single white pixels scattered beside
   * the spearhead to sell it as magical silver. The Mage's stave is a plain wooden implement on the
   * wood ladder, so the sparkle has to go. Removing *isolated* pixels is the principled cut: a
   * pixel with no orthogonal neighbour is by definition not part of the silhouette.
   */
  /*
   * Gloves are the one slot where mail, scale and plate collapse: the tileset holds four glove
   * sprites and only two silhouettes, so all three metal families were sharing `iron-gauntlet` while
   * hats and boots each get their own per family. These two edits give scale and plate their own
   * gauntlet off the same base — scale gets a dimpled, overlapping texture across the back of the
   * hand, plate gets that area smoothed flat with a raised ridge, which is the difference between
   * the two materials in one read. Mail keeps the stock sprite.
   */
  {
    base: 'Glove_iron-gauntlet',
    out: 'Glove_iron-gauntlet-scale',
    // checker the back of the hand into the sprite's dark accent — reads as overlapping scales
    checker: [{ x0: 6, x1: 12, y0: 9, y1: 12, idx: 4, parity: 0 }],
  },
  /*
   * The leather BODIES carry a dense speckled hide; the stock cap, glove and boot are plain, so a
   * leather set never read as one family. These lay the same speckle on the accessories — textured
   * in the sprite's own lightest tone over its darkest, so it rides the ladder and stays visible at
   * every tier instead of being fixed to one colour. The bodies are untouched.
   */
  {
    base: 'Hat_elven-leather-helm',
    out: 'Hat_elven-leather-helm-hide',
    checker: [{ x0: 2, x1: 13, y0: 2, y1: 13, hex: '#d3aa9a', parity: 0, only: ['#864d30'] }],
  },
  {
    base: 'Glove_leather-glove',
    out: 'Glove_leather-glove-hide',
    checker: [{ x0: 1, x1: 14, y0: 1, y1: 14, hex: '#d3aa9a', parity: 0, only: ['#864d30'] }],
  },
  {
    base: 'Boot_tailored-shoes',
    out: 'Boot_tailored-shoes-hide',
    checker: [{ x0: 1, x1: 14, y0: 1, y1: 14, hex: '#d3aa9a', parity: 0, only: ['#864d30'] }],
  },
  {
    // The same speckle serves the MAIL boot, where it reads as rings rather than hide — mail is a
    // mesh, so an every-other-pixel surface is exactly right for it. It is the one texture in the
    // set that means two different things depending on which family wears it.
    base: 'Boot_leather-boots',
    out: 'Boot_leather-boots-hide',
    checker: [{ x0: 1, x1: 14, y0: 1, y1: 14, hex: '#d3aa9a', parity: 0, only: ['#864d30'] }],
  },
  /*
   * The Light sheet has no torch — its candles are drawn lying diagonally, which reads as a dropped
   * candle rather than a held brand. The Decor sheet's wall candle is drawn upright with the flame
   * on top, sitting in a stone wall bracket: strip the bracket and what is left IS a torch. Rows
   * 8-11 are the masonry (a 7-wide block of #452434 with #8696a2 / #757161 highlights); column 8
   * runs through it and is the candle's own body, so it stays. Two of those three surviving pixels
   * are #4d494d and #864d30 — a grey that reads as a metal ferrule with the stonework gone — so the
   * shaft is redrawn in #864d30 and run down to row 13. That leaves a six-pixel handle under a
   * six-pixel head, which balances the icon in the tile; the stock three-pixel stub sat in the top
   * half and read as a match. #452434 caps the butt so the shaft doesn't end in mid-air.
   */
  {
    base: 'Decor_candle_0',
    out: 'Light_torch',
    clear: [{ x0: 5, x1: 7, y0: 8, y1: 11 }, { x0: 9, x1: 11, y0: 8, y1: 11 }],
    draw: [[8, 8, 5], [8, 9, 5], [8, 10, 5], [8, 11, 5], [8, 12, 5], [8, 13, 2]], // 5 = #864d30, 2 = #452434
  },
  /*
   * The brass lantern draws its hood and its fuel reservoir in the SAME four warm tones as the flame
   * burning between them, so a hex-to-hex recolor can only move both or neither — which is why every
   * tier still read gold. Only #452434 (23px of post and bar) was actually free to ramp, against
   * 37px of brass that could not. Repainting the two fittings into greys splits them from the flame
   * and hands the ladder a proper four-tone metal surface: 48px of frame against 14px of fire.
   * Rows 0-4 are the hood and rows 12-15 the reservoir; rows 5-11 are the glass and are untouched.
   */
  {
    base: 'Light_brass-lantern',
    out: 'Light_brass-lantern-frame',
    repaint: (() => {
      // THREE tones out, not four. A fourth would have to take stop 0, and stop 0 resolves to
      // #452434 at bronze, iron AND shadowsteel — so the posts, the largest area in the sprite,
      // would sit unchanged across three of the five tiers. Folding the fittings' darkest tone
      // into the frame instead frees the posts onto stop 2, which is distinct in all five.
      const m = { '#864d30': '#452434', '#d37d2c': '#757161', '#dbd75d': '#8696a2', '#dfefd7': '#8696a2' };
      return [{ x0: 0, x1: 15, y0: 0, y1: 4, map: m }, { x0: 0, x1: 15, y0: 12, y1: 15, map: m }];
    })(),
  },
  /*
   * THE PRIEST FIGURE — sixteen cells, and the only class avatar that is not stock art.
   *
   * DawnLike ships a Commissions figure for Engineer, Mage, Paladin, Rogue, Template and Warrior; the
   * six playable classes need Warrior, Mage, Paladin, Rogue, Ranger (= Engineer) and Priest, so the
   * Priest is the one that has to be built. It is built from the Mage, which is the right donor twice
   * over: it is the other robed caster, so the silhouette already fits, and its cowl hides an undrawn
   * black void where a face would be — meaning the Mage cannot simply be recoloured into a second
   * distinguishable figure. Something has to replace the head.
   *
   * `Template` is that something. It is the only Commissions sheet no class claims, and it is a bare
   * human figure: its head is drawn face-on with eyes, and the head occupies the same eight rows and
   * the same columns as the Mage's cowl in every facing, so the swap is a straight rect-for-rect graft
   * with no rescaling and no seam. (Verified across all 16 cells: the figure occupies rows 0-15 in
   * frames `_0`/`2` and rows 1-15 in `_1`/`3`, on both sheets, so one `dy` covers the walk bob.)
   *
   * The costume is a black cassock with a white collar and hem and a gold pectoral cross, and each of
   * those three parts falls out of something the base already draws:
   *
   *   - The CASSOCK is the Mage's robe run — #452434 / #30346d / #4d494d / #597dcf / #6dc3cb, dark to
   *     light — collapsed onto a four-step dark ramp. Black is the one robe colour that leaves the head
   *     alone: DB16 holds five warm tones, a brown or russet robe wants four of them, and a face needs
   *     three, so a warm robe and a skin-toned head cannot coexist in this palette. Black is drawn
   *     entirely from the greys, so the whole warm run stays free for skin.
   *   - The COLLAR and HEM are #dfefd7, which the Mage already carries at the shoulders and as a band
   *     across the feet. Leaving that one tone out of the repaint turns it into clerical white for
   *     free, and it is what keeps the figure legible once the robe goes black.
   *   - The CROSS is the red tome the Mage already holds at chest height, grown into a Latin cross by
   *     the `cross` op and then repainted gold. See that op for why growing beats measuring here.
   *
   * Ranger is NOT built: `Engineer` stands in as-is, per RACES-CLASSES.md.
   */
  ...(() => {
    // Columns the cowl spans, per facing. The graft always reads Template's columns 4-11; the clear is
    // wider in profile because the Mage's hood is drawn with a peak trailing behind the head (cols 2-3
    // facing east, 12-13 facing west) that has no counterpart on a bare head.
    const COWL = { s: [4, 11], n: [4, 11], e: [2, 11], w: [4, 13] };
    const CASSOCK = {
      '#452434': '#140c1c', '#30346d': '#140c1c', // deepest folds and the hood's shadow -> black
      '#4d494d': '#452434',                        // shading
      '#597dcf': '#4d494d',                        // the robe's main mass
      '#6dc3cb': '#757161',                        // its highlight, warmed off blue
      '#d34549': '#dbd75d',                        // the tome, now the cross -> gold
      // #dfefd7 is deliberately absent: it is the collar and the hem, and it stays white.
    };
    const list = [];
    for (const f of ['s', 'n', 'e', 'w']) {
      for (const fr of ['_0', '_1', '2', '3']) {
        const dy = fr === '_1' || fr === '3' ? 1 : 0;
        const [x0, x1] = COWL[f];
        list.push({
          base: 'Mage_mage-' + f + fr,
          out: 'Priest_priest-' + f + fr,
          clear: [{ x0, x1, y0: dy, y1: dy + 7 }],
          graft: {
            from: 'Template_template-' + f + fr,
            rect: { x0: 4, x1: 11, y0: dy, y1: dy + 7 },
            offset: { dx: 0, dy: 0 },
            // Template's face draws its brow and mouth rows in #dbd75d — the exact tone the cross wants,
            // and the repaint below cannot tell a face from a crucifix. Substituting here, at the one
            // step that still knows which pixels are a head, leaves gold meaning only "the cross". It
            // lands on the light skin the temples already use, so the brow reads as brow.
            substitute: { '#dbd75d': '#d3aa9a' },
          },
          cross: { colour: '#d34549' },
          repaint: [{ x0: 0, x1: 15, y0: 0, y1: 15, map: CASSOCK }],
        });
      }
    }
    return list;
  })(),
  /*
   * THE SIX NUMBERED DOOR SIGNS — the Umoria homage's whole mechanism ([TOWN.md] "One main street").
   *
   * The town tells its five shops and your Home apart by NUMBER, not by trade symbol, and DawnLike
   * ships nothing with a digit on it. It does ship the digits themselves, as the two SDS bitmap faces
   * in font/ — so the numbers are real DawnLike glyphs composited onto a real DawnLike signboard, and
   * no part of this is original art.
   *
   * WHY THE SIGNBOARD AND NOT THE DOOR. TOWN.md originally planned to overlay the digit on
   * `Door_closed-wooden-door-front`. Rendered out, that fails: the door has no flat field anywhere —
   * every row carries plank or panel detail — and its cross-bars at rows 5-6 and 11-12 are drawn in
   * #dfefd7/#8696a2, the same light tones a legible digit needs, so the glyph dissolves into the bar.
   * Only a cramped 5x5 digit fits at all. `Decor_sign-a` is the opposite case: it is a freestanding
   * post sign whose board is a genuinely blank 13x7 plank field, which takes the larger 8x8 glyph with
   * a pixel of grain still showing through. Six numbered signposts stand in the street beside their
   * doors; the doors stay stock.
   *
   * WHY THE 8x8 FACE. Its digits ink 7 rows tall, which is exactly the board's height — the 6x6 face's
   * 5x5 digits read as a smudge at 16px, and these six signs are the town's entire navigation
   * mechanism. `sign-b` and `sign-c` are this same board pre-decorated with pseudo-text and a poster,
   * which is what establishes glyphs-on-this-board as the tileset's own idiom rather than our invention.
   *
   * WHY WHITE. #dfefd7 is the highest-contrast DB16 tone over the board's #864d30 planks and reads as
   * painted-on. The board's own dark tones (#140c1c, #30346d) are unreadable against the plum frame,
   * and #d37d2c sits too close to the planks to hold an edge.
   */
  ...(() => {
    // Decor_sign-a: plum frame rows 0-2, plank field rows 3-9 x cols 1-13, post rows 11-15. The field
    // is the whole interior between the black outline columns, so the glyph never touches the frame.
    const FIELD = { x0: 1, x1: 13, y0: 3, y1: 9 };
    const DIGITS = '123456';
    return Array.from(DIGITS, (ch) => ({
      base: 'Decor_sign-a',
      out: 'Decor_sign-number-' + ch,
      glyph: { font: 8, char: ch, set: DIGITS, ink: '#dfefd7', field: FIELD },
    }));
  })(),
  {
    base: 'LongWep_silver-spear',
    out: 'LongWep_silver-spear-plain',
    despeckle: true,
    // The shaft also carries a bright specular streak down its upper-left edge — but only over
    // its top half, so it reads as a detached second stick rather than as shading. Dropping it
    // leaves the shaft a consistent three pixels wide end to end, matching its own lower half.
    clear: [[10, 2], [10, 3], [9, 4], [8, 5], [7, 6], [6, 7]],
  },
];

// ---------------------------------------------------------------- png io

let CRC_TABLE = null;
function crc32(buf) {
  if (!CRC_TABLE) {
    CRC_TABLE = new Int32Array(256);
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      CRC_TABLE[n] = c;
    }
  }
  let c = -1;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ -1) >>> 0;
}

function chunks(buf) {
  const out = [];
  let o = 8;
  while (o < buf.length) {
    const len = buf.readUInt32BE(o);
    out.push({ type: buf.toString('ascii', o + 4, o + 8), data: buf.slice(o + 8, o + 8 + len) });
    o += 12 + len;
  }
  return out;
}

function decode(buf) {
  const cs = chunks(buf);
  const ih = cs.find((c) => c.type === 'IHDR').data;
  if (ih[9] !== 3) throw new Error('not a palette-indexed PNG');
  const w = ih.readUInt32BE(0), h = ih.readUInt32BE(4);
  const raw = zlib.inflateSync(Buffer.concat(cs.filter((c) => c.type === 'IDAT').map((c) => c.data)));
  const px = Buffer.alloc(w * h);
  const paeth = (a, b, c) => {
    const p = a + b - c, x = Math.abs(p - a), y = Math.abs(p - b), z = Math.abs(p - c);
    return x <= y && x <= z ? a : y <= z ? b : c;
  };
  let o = 0;
  for (let y = 0; y < h; y++) {
    const ft = raw[o++];
    for (let x = 0; x < w; x++) {
      const cur = raw[o + x];
      const A = x > 0 ? px[y * w + x - 1] : 0;
      const B = y > 0 ? px[(y - 1) * w + x] : 0;
      const C = x > 0 && y > 0 ? px[(y - 1) * w + x - 1] : 0;
      let v;
      switch (ft) {
        case 0: v = cur; break;
        case 1: v = cur + A; break;
        case 2: v = cur + B; break;
        case 3: v = cur + ((A + B) >> 1); break;
        case 4: v = cur + paeth(A, B, C); break;
        default: throw new Error('unknown filter ' + ft);
      }
      px[y * w + x] = v & 255;
    }
    o += w;
  }
  return { w, h, px, plte: cs.find((c) => c.type === 'PLTE').data, trns: (cs.find((c) => c.type === 'tRNS') || {}).data };
}

function encode({ w, h, px, plte, trns }) {
  const raw = Buffer.alloc(h * (1 + w));
  for (let y = 0; y < h; y++) {
    raw[y * (1 + w)] = 0; // filter: none
    px.copy(raw, y * (1 + w) + 1, y * w, (y + 1) * w);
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
  ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4);
  ihdr[8] = 8; ihdr[9] = 3;
  const parts = [Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    mk('IHDR', ihdr), mk('PLTE', plte)];
  if (trns) parts.push(mk('tRNS', trns));
  parts.push(mk('IDAT', zlib.deflateSync(raw, { level: 9 })), mk('IEND', Buffer.alloc(0)));
  return Buffer.concat(parts);
}

const dump = (label, { w, h, px }) => {
  console.log('  ' + label);
  for (let y = 0; y < h; y++) {
    let r = '    ';
    for (let x = 0; x < w; x++) { const v = px[y * w + x]; r += v === 0 ? ' .' : ' ' + v.toString(36); }
    console.log(r);
  }
};

// ---------------------------------------------------------------- run

/*
 * Outputs land in generated/, never in named/: these are pixels we authored, and keeping them out of
 * the upstream directory is what lets named/ be reproduced by a clone and a copy with none of our work
 * mixed in. Each one still carries a manifest.csv row marked `origin=edit` — that row is both the
 * provenance record (whose pixels these are, for the CC-BY line) and the thing that tells every other
 * tool to look in generated/ rather than named/ for the file.
 *
 * Every base and graft source read below is upstream art, so no edit is built from another edit's
 * output. If that ever changes, the read paths here need to resolve generated/ too.
 * A new edit here needs a matching manifest row; `verify` fails loudly if one is missing.
 */
const show = process.argv.includes('--show');

for (const e of EDIT_LIST) {
  const src = decode(fs.readFileSync(path.join(NAMED, e.base + '.png')));
  const before = { ...src, px: Buffer.from(src.px) };
  // `clear` takes rects ({x0,x1,y0,y1}) and/or single pixels ([x,y])
  for (const r of [].concat(e.clear || [])) {
    if (Array.isArray(r)) { src.px[r[1] * src.w + r[0]] = 0; continue; }
    for (let y = r.y0; y <= r.y1 && y < src.h; y++) {
      for (let x = r.x0; x <= r.x1 && x < src.w; x++) src.px[y * src.w + x] = 0;
    }
  }
  if (e.despeckle) {
    const orig = Buffer.from(src.px);
    let n = 0;
    for (let y = 0; y < src.h; y++) {
      for (let x = 0; x < src.w; x++) {
        if (!orig[y * src.w + x]) continue;
        const near = (dx, dy) => {
          const nx = x + dx, ny = y + dy;
          return nx >= 0 && nx < src.w && ny >= 0 && ny < src.h && orig[ny * src.w + nx];
        };
        if (!near(1, 0) && !near(-1, 0) && !near(0, 1) && !near(0, -1)) { src.px[y * src.w + x] = 0; n++; }
      }
    }
    console.log('  despeckled ' + n + ' isolated pixel(s)');
  }

  // GRAFT runs here, before any colour op, so that a repaint or checker later in this same pass sees
  // the grafted pixels and treats them as part of the sprite. No edit needed both ops until the Priest
  // did; putting geometry first is what lets one repaint cover a body and the head sitting on it.
  if (e.graft) {
    const g = decode(fs.readFileSync(path.join(NAMED, e.graft.from + '.png')));
    const hex = (plte, i) => '#' + plte.slice(i * 3, i * 3 + 3).toString('hex');
    // colour -> index in the destination palette, so the graft keeps the target's own indices. A tone
    // the destination has never used is APPENDED rather than rejected — same as `repaint` below. The
    // guard that matters is DB16-membership, which `spritebake.js verify` enforces on the output.
    const want = {};
    for (let i = 0; i < src.plte.length / 3; i++) want[hex(src.plte, i)] = i;
    const idxOf = (h) => {
      if (want[h] !== undefined) return want[h];
      src.plte = Buffer.concat([src.plte, Buffer.from(h.slice(1), 'hex')]);
      want[h] = src.plte.length / 3 - 1;
      return want[h];
    };
    for (let y = e.graft.rect.y0; y <= e.graft.rect.y1; y++) {
      for (let x = e.graft.rect.x0; x <= e.graft.rect.x1; x++) {
        const si = g.px[y * g.w + x];
        if (!si) continue;
        let c = hex(g.plte, si);
        if (e.graft.substitute && e.graft.substitute[c]) c = e.graft.substitute[c];
        const tx = x + e.graft.offset.dx, ty = y + e.graft.offset.dy;
        if (tx >= 0 && tx < src.w && ty >= 0 && ty < src.h) src.px[ty * src.w + tx] = idxOf(c);
      }
    }
  }

  // `cross` grows a Latin cross out of every pixel already drawn in one colour: the stem one pixel
  // past each end, and arms one pixel out from the shoulders of the top row. It draws in the colour it
  // found, so this is geometry only — a later `repaint` decides what the cross is made of.
  //
  // Keying on the base's own pixels instead of a measured rect is the whole point. The Mage carries a
  // red tome at chest height, and that tome sits somewhere different in every one of the sixteen walk
  // cells; growing from it self-aligns, so the cross needs no per-cell measurement and cannot drift
  // out of register with the arm that holds it. It also gets the views right for free: the arms only
  // appear where the tome is at least two pixels wide, which is the front views, so in profile the
  // cross stays a bar seen edge-on, and from behind — where there is no tome at all — nothing is drawn.
  if (e.cross) {
    const hex = (i) => '#' + src.plte.slice(i * 3, i * 3 + 3).toString('hex');
    const want = [];
    for (let i = 0; i < src.plte.length / 3; i++) if (hex(i) === e.cross.colour) want.push(i);
    const at = [];
    for (let y = 0; y < src.h; y++) {
      for (let x = 0; x < src.w; x++) if (want.includes(src.px[y * src.w + x])) at.push([x, y]);
    }
    if (at.length) {
      const idx = src.px[at[0][1] * src.w + at[0][0]];
      const xs = at.map((p) => p[0]), ys = at.map((p) => p[1]);
      const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
      // only overwrite pixels that are already drawn — growing into transparency would push the cross
      // outside the figure's silhouette
      const put = (x, y) => {
        if (x < 0 || x >= src.w || y < 0 || y >= src.h) return;
        if (src.px[y * src.w + x]) src.px[y * src.w + x] = idx;
      };
      for (let x = x0; x <= x1; x++) { put(x, y0 - 1); put(x, y1 + 1); }
      if (x1 - x0 >= 1) { put(x0 - 1, y0); put(x1 + 1, y0); }
    }
  }

  // `fill` flattens a rect to one palette index, leaving transparency and the #140c1c outline
  // alone so the silhouette survives.
  for (const r of [].concat(e.fill || [])) {
    const hex = (i) => '#' + src.plte.slice(i * 3, i * 3 + 3).toString('hex');
    for (let y = r.y0; y <= r.y1 && y < src.h; y++) {
      for (let x = r.x0; x <= r.x1 && x < src.w; x++) {
        const v = src.px[y * src.w + x];
        if (!v || hex(v) === '#140c1c') continue;
        src.px[y * src.w + x] = r.idx;
      }
    }
  }

  // `repaint` re-colours a rect by colour rather than by index, and will APPEND a PLTE entry for a
  // tone the sprite doesn't already carry. That is what separates two things drawn in one colour:
  // a recolor maps hex to hex across the whole sprite, so a lantern whose brass fittings and whose
  // flame share #d37d2c can never ramp one without the other. Repaint splits them first.
  for (const r of [].concat(e.repaint || [])) {
    const hex = (i) => '#' + src.plte.slice(i * 3, i * 3 + 3).toString('hex');
    const idxOf = (h) => {
      for (let i = 0; i < src.plte.length / 3; i++) if (hex(i) === h) return i;
      src.plte = Buffer.concat([src.plte, Buffer.from(h.slice(1), 'hex')]);
      return src.plte.length / 3 - 1;
    };
    for (let y = r.y0; y <= r.y1 && y < src.h; y++) {
      for (let x = r.x0; x <= r.x1 && x < src.w; x++) {
        const v = src.px[y * src.w + x];
        if (!v) continue;
        const to = r.map[hex(v)];
        if (to) src.px[y * src.w + x] = idxOf(to);
      }
    }
  }

  // `checker` lays a repeating every-other-pixel texture over a rect — scales, studs, quilting.
  // `parity` picks which diagonal; `skipDark` leaves the outline and the sprite's darkest tone
  // alone so the silhouette and its shading survive.
  for (const c of [].concat(e.checker || [])) {
    const hex = (i) => '#' + src.plte.slice(i * 3, i * 3 + 3).toString('hex');
    // address the texture colour by hex where possible — palette indices differ per sprite, so a
    // texture meant to run across several sprites can't be written as an index
    let idx = c.idx;
    if (c.hex) {
      for (let i = 0; i < src.plte.length / 3; i++) if (hex(i) === c.hex) idx = i;
      if (idx === undefined) throw new Error(e.base + ' has no ' + c.hex + ' to texture with');
    }
    for (let y = c.y0; y <= c.y1 && y < src.h; y++) {
      for (let x = c.x0; x <= c.x1 && x < src.w; x++) {
        if ((x + y) % 2 !== (c.parity || 0)) continue;
        const v = src.px[y * src.w + x];
        if (!v) continue;
        const h = hex(v);
        if (h === '#140c1c' || (c.skipDark || []).includes(h)) continue;
        if (c.only && !c.only.includes(h)) continue;
        src.px[y * src.w + x] = idx;
      }
    }
  }

  // `glyph` composites one character from a DawnLike SDS bitmap face into a rect, in a DB16 colour.
  //
  // Two different ink boxes do the centring, and the split is the point. HORIZONTALLY it uses the
  // character's OWN box, so a 4-wide '1' and a 6-wide '3' each sit optically centred rather than the
  // '1' floating off to one side of a padded 6-wide cell. VERTICALLY it uses the box shared by the
  // whole `set`, so every sign in a numbered run sits on one baseline — measuring each digit's own
  // height instead would let a glyph with no descender or a flat top drift a pixel against its
  // neighbours, which on six signs meant to read as a series is exactly the kind of wobble nobody
  // can name but everybody sees.
  //
  // The field is 13x7 and the digits are at most 6x7, so nothing is clipped — and rather than trust
  // that, the fit is asserted. A face swap or a different character set fails here instead of
  // silently shipping a cropped numeral.
  if (e.glyph) {
    const g = e.glyph;
    const face = sdsfont.face(g.font);
    const bmp = face.glyph(g.char);
    const own = sdsfont.inkbox(bmp);                       // this character, for centring across
    const set = face.inkbox(g.set || g.char);              // the run, for a shared baseline down
    const fw = g.field.x1 - g.field.x0 + 1;
    const fh = g.field.y1 - g.field.y0 + 1;
    if (!own) throw new Error(e.out + ": '" + g.char + "' draws no ink");
    if (own.w > fw || set.h > fh) {
      throw new Error(`${e.out}: '${g.char}' needs ${own.w}x${set.h} but the field is ${fw}x${fh}`);
    }
    const hex = (i) => '#' + src.plte.slice(i * 3, i * 3 + 3).toString('hex');
    // Skip any entry the tRNS chunk marks transparent: sign-a's index 0 is #000000-transparent, and
    // matching an ink colour onto a transparent index would stamp an invisible digit.
    const opaque = (i) => !src.trns || i >= src.trns.length || src.trns[i] !== 0;
    let ink;
    for (let i = 0; i < src.plte.length / 3; i++) if (hex(i) === g.ink && opaque(i)) ink = i;
    if (ink === undefined) {
      src.plte = Buffer.concat([src.plte, Buffer.from(g.ink.slice(1), 'hex')]);
      ink = src.plte.length / 3 - 1;
    }
    const ox = g.field.x0 + Math.round((fw - own.w) / 2);
    const oy = g.field.y0 + Math.round((fh - set.h) / 2);
    for (let gy = set.y0; gy <= set.y1; gy++) {
      const row = bmp.rows[gy] || '';
      for (let gx = own.x0; gx <= own.x1; gx++) {
        if (row[gx] !== '#') continue;
        const x = ox + gx - own.x0, y = oy + gy - set.y0;
        if (x >= 0 && x < src.w && y >= 0 && y < src.h) src.px[y * src.w + x] = ink;
      }
    }
  }

  for (const [x, y, idx] of e.draw || []) src.px[y * src.w + x] = idx;

  fs.mkdirSync(GENERATED, { recursive: true });
  fs.writeFileSync(path.join(GENERATED, e.out + '.png'), encode(src));
  console.log('wrote generated/' + e.out + '.png  (from named/' + e.base + ')');
  if (show) { dump('before:', before); dump('after:', src); }
}
