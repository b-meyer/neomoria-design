#!/usr/bin/env node
'use strict';
/*
 * spritebake.js — produce DawnLike material-tier recolors by rewriting palette chunks.
 *
 * Every sprite in named/ is a palette-indexed PNG (colortype 3) with a small per-sprite PLTE, and
 * the whole tileset uses exactly the 16 DawnBringer colours. So a tier recolor is a substitution
 * inside PLTE — the IDAT (pixel) bytes are copied through untouched. That makes the bake
 * pixel-perfect by construction and lets `verify` prove it: colortype 3, IDAT identical to the
 * base, every palette entry in DB16.
 *
 * Indexed, but **not uniformly 8-bit** — 436 sprites pack to 1, 2 or 4 bits. That never touches the
 * bake (which rewrites PLTE and copies IDAT wholesale) but it is load-bearing for anything that
 * reads pixels; see `pixels()`.
 *
 *   node spritebake.js inspect <sprite>...   palette + pixel map, for tagging material colours
 *   node spritebake.js bake [--dry]          recolor-spec.tsv -> generated/  (the tier art)
 *   node spritebake.js list                  the ship set: name, source path, role — the packer's input
 *   node spritebake.js verify                check every shipping sprite, wherever it lives
 *   node spritebake.js sheet [--scale N] [match]
 *                                            contact sheet (base then tiers, one row per spec
 *                                            line) to judge by eye; `match` filters rows by
 *                                            base/out substring so a subset renders bigger
 *
 * Sprite names are given without the .png (e.g. LongWep_long-sword). See recolor-spec.tsv.
 */

const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const ROOT = __dirname;

// TWO sprite directories, and the split is semantic: **named/ holds upstream pixels, generated/ holds
// pixels we authored.** Nothing is in both, so a name resolves to exactly one place and no fallback
// logic is needed anywhere.
//
//   named/      the 5,350 atlas sprites, exactly as DawnLike drew them. Our tools never write here —
//               it is reproducible with a clone and a copy.
//   generated/  everything we made: the 9 hand edits (edits.js) and the 290 baked tier outputs (bake).
//
// `manifest.csv`'s **`origin`** column is the selector for anything with a row — `atlas` -> named/,
// `edit` and `glyph` -> generated/ — which is the same distinction it already recorded for licence
// purposes ("which pixels are DragonDePlatino's and which are our derivative works"). Baked outputs have
// no row at all, so they are unambiguously generated/.
//
// There is no `used/`. "What ships" is a query over the manifest (`list`), not a folder: keeping it as a
// folder meant 1,320 byte-identical copies of named/ and a whole class of drift that could only exist
// because copies can go stale.
const NAMED = path.join(ROOT, 'named');
const GENERATED = path.join(ROOT, 'generated');
const SPEC = path.join(ROOT, 'recolor-spec.tsv');
const MANIFEST = path.join(ROOT, 'manifest.csv');

// The DawnBringer 16 palette, exactly as it appears in the tileset. Index 0 of every sprite is
// #000000 flagged transparent via tRNS and is not one of the 16.
const DB16 = new Set(['#140c1c', '#452434', '#30346d', '#4d494d', '#864d30', '#346524',
  '#d34549', '#757161', '#597dcf', '#d37d2c', '#8696a2', '#6daa2c',
  '#d3aa9a', '#6dc3cb', '#dbd75d', '#dfefd7']);
const TRANSPARENT = '#000000';

// Tier ladders. Four stops each, darkest -> lightest; a material colour list of N entries is
// spread across them (see pickStops).
//
// #140c1c is deliberately absent from every ramp: it is the outline colour of essentially every
// DawnLike sprite, so using it as a *material* stop makes the dark tiers dissolve into their own
// silhouette. The darkest tiers bottom out at #452434 instead and lean cold (#30346d) to read as
// blackened metal without losing the shape.
//
// Wood is the tight one — DB16 has three browns, so oak/maple/hickory are close cousins. Only five
// sprites ride it (2 bows, 2 crossbows, the staff's branch). See EQUIPMENT.md "Material tiers".
const RAMPS = {
  metal: {
    tiers: ['bronze', 'iron', 'steel', 'mithril', 'shadowsteel'],
    stops: {
      // Bronze must read as ONE material across sprites carrying two, three or four tones, so
      // every stop is warm — whichever subset a sprite lands on, it comes out brown — and all four
      // must be DISTINCT, or a four-tone sprite loses a value step and goes muddy where two of its
      // tones collapse onto the same brown. That leaves exactly one workable warm run in DB16.
      // Two tempting variants both break it. Topping out on the grey #757161 buys separation from
      // wooden hafts, but pieces leaning on that stop come out grey while others stay brown. Gold as
      // an opt-in accent splits the tier a third way — dull weapons beside gold-plated boots —
      // because a highlight that is 17% of a compact boot is far more visible than 20% of a thin
      // blade, so no share threshold makes it uniform. Contrast against the haft is bought by
      // HAFT_DARKEN below instead of by bending this ramp.
      // SIX stops, laid out so the three-tone case is unaffected by the extension. A three-tone
      // sprite — which is most weapons — receives stops 0/3/5, and those are set to exactly the
      // 0/2/3 it received from the old four-stop run. Richer sprites (a seven-tone tower shield, a
      // breastplate) now reach the in-between stops instead of collapsing pairs onto one tone.
      // Bronze and shadowsteel gain the least: DB16 holds only four warm tones and four near-blacks,
      // so their extra stops repeat. Iron, steel and mithril each gain a genuine step.
      bronze: ['#452434', '#864d30', '#864d30', '#d37d2c', '#d37d2c', '#d3aa9a'],
      iron: ['#452434', '#30346d', '#4d494d', '#757161', '#757161', '#8696a2'],
      steel: ['#4d494d', '#757161', '#757161', '#8696a2', '#6dc3cb', '#dfefd7'],
      mithril: ['#30346d', '#4d494d', '#597dcf', '#6dc3cb', '#dfefd7', '#dfefd7'],
      shadowsteel: ['#452434', '#452434', '#30346d', '#4d494d', '#4d494d', '#757161'],
    },
  },
  // The woods have to work harder to separate than the metals: DB16 holds three browns, so a
  // brown-only ladder collapses into one look. Each tier therefore takes a different *direction*
  // out of brown — maple brightens, hickory greys, yew goes green (it is a conifer, and the two
  // greens are otherwise unused by equipment), ebony goes cold and near-black.
  wood: {
    tiers: ['oak', 'maple', 'hickory', 'yew', 'ebony'],
    stops: {
      oak: ['#452434', '#864d30', '#d37d2c', '#d3aa9a'],
      maple: ['#864d30', '#d37d2c', '#d3aa9a', '#dbd75d'],
      hickory: ['#452434', '#757161', '#8696a2', '#dfefd7'],
      yew: ['#452434', '#346524', '#6daa2c', '#d3aa9a'],
      // Ebony keeps a brown highlight rather than topping out grey. Grey made blackened wood
      // indistinguishable from the iron rim and boss on the wooden shield — the tier erased the
      // very fitting that tells you it is a wooden shield.
      ebony: ['#452434', '#30346d', '#4d494d', '#864d30'],
    },
  },
  // Cloth and leather need ladders of their own: their tier names aren't metals, and head/hands/
  // feet have to read as the same material as the body piece they accompany rather than as
  // bronze-through-shadowsteel. Body pieces don't use these — each of their tiers is a different
  // base sprite, not a recolor (see the one-off rows in recolor-spec.tsv).
  cloth: {
    tiers: ['linen', 'wool', 'quilted', 'silk', 'brocade'],
    stops: {
      // SIX stops, not four. The cloth bases are the most finely graded sprites in the set — the
      // cloak carries six tones — and a four-stop ramp collapses that onto four, merging two pairs
      // and flattening the garment. A ramp as long as the sprite is deep gives every source tone its
      // own target, so the original shading survives the recolor intact.
      // undyed → natural → dyed → lustrous → rich.
      linen: ['#452434', '#4d494d', '#757161', '#8696a2', '#d3aa9a', '#dfefd7'],
      wool: ['#452434', '#4d494d', '#864d30', '#d37d2c', '#d3aa9a', '#dfefd7'],
      // Tuned to land on the same four tones the hand-mapped quilted body produces, so the cap,
      // mitt and shoe match it: a three-tone accessory hits stops 0/3/5 = maroon, indigo, blue.
      quilted: ['#452434', '#452434', '#30346d', '#30346d', '#4d494d', '#597dcf'],
      silk: ['#30346d', '#4d494d', '#597dcf', '#8696a2', '#6dc3cb', '#dfefd7'],
      // Brocade is black shot with gold thread: the run stays near-black for four stops, so only the
      // garment's brightest tones catch the gold and it reads as an accent, not a gilded suit.
      brocade: ['#452434', '#452434', '#4d494d', '#4d494d', '#757161', '#dbd75d'],
    },
  },
  leather: {
    tiers: ['soft', 'padded', 'hard', 'studded', 'dragon-hide'],
    stops: {
      // A straight darkening run — worn-pale, natural, hardened, studded, then dragon hide going
      // cold and grey at the top. Leather is the one family that reads best as a single material
      // getting heavier rather than as five different colours, so it is left to darken and no more.
      // Used by the leather head/hands/feet only; the bodies keep their own hand-tuned maps. These
      // stops are chosen so that a sprite's three hide tones (#864d30 #d37d2c #d3aa9a, which land on
      // stops 0/2/3) come out on exactly the colours the body maps produce — soft and padded lighten
      // a step, hard and studded darken one, dragon hide goes grey. Colour can be matched this way;
      // detail cannot, since a boot has no studs or scales to catch the tier the way a cuirass does.
      // Every tier must differ at stops 0/2/3, which is all a three-tone sprite ever receives. An
      // earlier version matched the hand-mapped bodies more literally and gave soft/padded — and
      // hard/studded — two identical colours out of three, so on a shield or a glove those pairs
      // were the same object twice. The bodies hide that by changing base sprite between tiers;
      // an accessory has one sprite and nowhere to hide, so distinctness wins over exact matching.
      soft: ['#d37d2c', '#d3aa9a', '#d3aa9a', '#dfefd7'],
      padded: ['#864d30', '#d37d2c', '#d37d2c', '#dbd75d'],
      hard: ['#452434', '#864d30', '#864d30', '#d37d2c'],
      studded: ['#452434', '#4d494d', '#4d494d', '#757161'],
      'dragon-hide': ['#30346d', '#4d494d', '#4d494d', '#8696a2'],
    },
  },
};

/*
 * Hafts, grips and shafts are wood. They are not part of the item's material, so they are excluded
 * from every row's colour list and pass through the recolor untouched — which left them at full
 * brightness, competing with the head. Every warm tone that passes through is therefore stepped one
 * shade darker, uniformly, at every tier. That is tier-independent on purpose: a wooden haft does
 * not change because the head is mithril, it simply sits back so the head reads first. It also buys
 * back the contrast bronze cannot have on its own, since bronze and wood share these same tones.
 *
 * #452434 is the floor — one step further is #140c1c, the outline colour, and the haft would
 * disappear into its own border.
 */
const HAFT_DARKEN = {
  '#d3aa9a': '#d37d2c',
  '#d37d2c': '#864d30',
  '#864d30': '#452434',
};

// ---------------------------------------------------------------- PNG plumbing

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

/** Split a PNG into its chunks, keeping byte offsets so we can splice one in place. */
function chunks(buf) {
  const out = [];
  let o = 8;
  while (o < buf.length) {
    const len = buf.readUInt32BE(o);
    out.push({
      type: buf.toString('ascii', o + 4, o + 8),
      data: buf.slice(o + 8, o + 8 + len),
      start: o,
      end: o + 12 + len,
    });
    o += 12 + len;
  }
  return out;
}

function chunk(buf, type) {
  return chunks(buf).find((c) => c.type === type) || null;
}

function palette(buf) {
  const p = chunk(buf, 'PLTE');
  if (!p) return null;
  const out = [];
  for (let i = 0; i < p.data.length; i += 3) out.push('#' + p.data.slice(i, i + 3).toString('hex'));
  return out;
}

function colorType(buf) {
  return chunk(buf, 'IHDR').data[9];
}

/**
 * Decode indexed pixel data, undoing the five PNG scanline filters. Returns one byte per pixel
 * regardless of how the file stored them.
 *
 * **Bit depth is not always 8.** 436 of named/'s sprites are 1-, 2- or 4-bit indexed — an encoder
 * packing a sprite that uses few enough palette entries — and they are not a fringe: 25 `Wall`, 4
 * `Floor`, 3 `Fence`, 3 `Pit` and both `Decor` carpets are among them, so any viewer that walks a
 * terrain family will hit one. That forces two things the 8-bit-only version got wrong:
 *
 * - **Unfilter over bytes, not pixels.** The filters predict from the byte `bpp` positions back,
 *   where `bpp` is bytes-per-pixel *rounded up* — i.e. 1 for every sub-8-bit depth, so neighbouring
 *   packed samples share a predictor byte. Unfiltering per pixel walks off the end of the scanline
 *   and reads `undefined` (the old `unknown PNG filter undefined` crash).
 * - **Then unpack, MSB-first.** PNG fills each byte from the high bits down, left to right.
 */
function pixels(buf) {
  const ih = chunk(buf, 'IHDR').data;
  const w = ih.readUInt32BE(0);
  const h = ih.readUInt32BE(4);
  const depth = ih[8];
  if (![1, 2, 4, 8].includes(depth)) throw new Error('unsupported indexed bit depth ' + depth);
  const idat = Buffer.concat(chunks(buf).filter((c) => c.type === 'IDAT').map((c) => c.data));
  const raw = zlib.inflateSync(idat);
  const stride = Math.ceil((w * depth) / 8);   // packed bytes per scanline, filter byte excluded
  const bytes = Buffer.alloc(h * stride);
  const paeth = (a, b, c) => {
    const p = a + b - c;
    const pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c);
    return pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
  };
  let o = 0;
  for (let y = 0; y < h; y++) {
    const ft = raw[o++];
    for (let i = 0; i < stride; i++) {
      const cur = raw[o + i];
      const A = i > 0 ? bytes[y * stride + i - 1] : 0;
      const B = y > 0 ? bytes[(y - 1) * stride + i] : 0;
      const C = i > 0 && y > 0 ? bytes[(y - 1) * stride + i - 1] : 0;
      let v;
      switch (ft) {
        case 0: v = cur; break;
        case 1: v = cur + A; break;
        case 2: v = cur + B; break;
        case 3: v = cur + ((A + B) >> 1); break;
        case 4: v = cur + paeth(A, B, C); break;
        default: throw new Error('unknown PNG filter ' + ft);
      }
      bytes[y * stride + i] = v & 255;
    }
    o += stride;
  }
  if (depth === 8) return { w, h, px: bytes, depth };
  const px = Buffer.alloc(w * h);
  const per = 8 / depth, mask = (1 << depth) - 1;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const b = bytes[y * stride + ((x / per) | 0)];
    px[y * w + x] = (b >> (8 - depth * ((x % per) + 1))) & mask;
  }
  return { w, h, px, depth };
}

/**
 * Copy a PNG, substituting palette entries per `map` (hex -> hex). Only the PLTE chunk and its
 * CRC change; IDAT and tRNS pass through byte-for-byte, so pixels and transparency are preserved
 * exactly. Entry 0 (transparent) is never touched.
 */
function recolor(buf, map) {
  const p = chunk(buf, 'PLTE');
  if (!p) throw new Error('not a palette-indexed PNG');
  const data = Buffer.from(p.data);
  for (let i = 0; i < data.length; i += 3) {
    const src = '#' + data.slice(i, i + 3).toString('hex');
    if (i === 0 && src === TRANSPARENT) continue;
    const dst = map[src];
    if (dst) Buffer.from(dst.slice(1), 'hex').copy(data, i);
  }
  const body = Buffer.concat([Buffer.from('PLTE', 'ascii'), data]);
  const rebuilt = Buffer.alloc(12 + data.length);
  rebuilt.writeUInt32BE(data.length, 0);
  body.copy(rebuilt, 4);
  rebuilt.writeUInt32BE(crc32(body), 8 + data.length);
  return Buffer.concat([buf.slice(0, p.start), rebuilt, buf.slice(p.end)]);
}

// ---------------------------------------------------------------- helpers

const LUMA = (c) => {
  const n = parseInt(c.slice(1), 16);
  return 0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255);
};

/** Upstream art only. Ladder bases live here by definition — a base is a sprite we did not author. */
function source(name) {
  const p = path.join(NAMED, name + '.png');
  return fs.existsSync(p) ? p : null;
}

/** Art we authored: the hand edits and the baked tier outputs. */
function authored(name) {
  const p = path.join(GENERATED, name + '.png');
  return fs.existsSync(p) ? p : null;
}

/**
 * Any sprite, wherever it lives. The two directories are disjoint (`verify` asserts it), so this can
 * never be ambiguous and the order below is arbitrary rather than a precedence rule.
 */
function resolve(name) {
  return source(name) || authored(name);
}

/**
 * Spread N material colours across a 4-stop ramp. N=1 -> [2] (the mid-light stop, so a
 * single-colour material still reads as the tier); N=2 -> [0,3]; N=3 -> [0,2,3]; N>=4 -> even.
 * A colour may pin its own stop with `@n` in the spec, which is how the de-stripe cases collapse
 * two alternating bands onto one tone.
 */
function pickStops(n, last) {
  if (n <= 1) return [Math.min(2, last)];
  return Array.from({ length: n }, (_, i) => Math.round((i * last) / (n - 1)));
}

/** Parse recolor-spec.tsv into rows: {base, out, ramp, colors:[{hex, stop|null}], line}. */
function readSpec() {
  const rows = [];
  const text = fs.readFileSync(SPEC, 'utf8');
  text.split(/\r?\n/).forEach((raw, i) => {
    // Strip trailing comments, but not the #rrggbb colour tokens: only a '#' that isn't
    // followed by exactly six hex digits starts a comment.
    const line = raw.replace(/\s+#(?![0-9a-fA-F]{6}(?![0-9a-fA-F])).*$/, '').trim();
    if (!line || line.startsWith('#')) return;
    const f = line.split('\t').map((s) => s.trim()).filter((s) => s !== '');
    if (f.length < 4) throw new Error('spec line ' + (i + 1) + ': need 4 columns, got ' + f.length);
    const [base, out, ramp, colorField, role] = f;
    const colors = colorField.split(/\s+/).map((tok) => {
      const single = tok.match(/^(#[0-9a-f]{6})>(#[0-9a-f]{6})$/i);
      if (single) return { hex: single[1].toLowerCase(), to: single[2].toLowerCase() };
      const m = tok.match(/^(#[0-9a-f]{6})(?:@([0-9]))?$/i);
      if (!m) throw new Error('spec line ' + (i + 1) + ': bad colour token "' + tok + '"');
      return { hex: m[1].toLowerCase(), stop: m[2] === undefined ? null : +m[2] };
    });
    rows.push({ base, out, ramp, colors, role: role || null, line: i + 1 });
  });
  return rows;
}

/** Every output this spec produces: {file, base, map}. */
function plan(spec) {
  const jobs = [];
  for (const row of spec) {
    if (row.ramp === 'single') {
      const map = {};
      for (const c of row.colors) {
        if (!c.to) throw new Error('spec line ' + row.line + ': single rows need src>dst pairs');
        map[c.hex] = c.to;
      }
      jobs.push({ file: row.out + '.png', base: row.base, map, role: row.role, row });
      continue;
    }
    // `cloth:silk` rides ONE tier of a ramp and emits a single file. Body armour needs this: cloth
    // and leather draw a different base sprite per tier (a cloak, a robe, a hauberk), so they can't
    // generate five outputs from one base — but their colours must still come from the family ramp,
    // or a linen robe and a linen cap are computed by different rules and never match.
    const [rampName, oneTier] = row.ramp.split(':');
    const ramp = RAMPS[rampName];
    if (!ramp) throw new Error('spec line ' + row.line + ': unknown ramp "' + rampName + '"');
    if (oneTier && !ramp.stops[oneTier]) {
      throw new Error('spec line ' + row.line + ': ramp "' + rampName + '" has no tier "' + oneTier +
        '" (has: ' + ramp.tiers.join(', ') + ')');
    }
    // A `#src>#dst` token on a ramp row is a FIXED colour: the same at every tier, and exempt from
    // both the ramp and the haft darkening. That is what non-metal trim needs — a helmet's dyed
    // crest is neither the item's material nor a wooden haft, so it must sit outside both rules.
    const fixed = row.colors.filter((c) => c.to);
    const ordered = row.colors.filter((c) => !c.to).sort((a, b) => LUMA(a.hex) - LUMA(b.hex));
    const auto = pickStops(ordered.length, ramp.stops[ramp.tiers[0]].length - 1);
    const listed = new Set(row.colors.map((c) => c.hex));
    for (const tier of oneTier ? [oneTier] : ramp.tiers) {
      // Haft darkening goes in first so anything the row names always wins: a warm tone that IS
      // part of this item (bronze scale, an oak bow) rides the ramp and is never taken for a haft.
      const map = {};
      for (const [from, to] of Object.entries(HAFT_DARKEN)) if (!listed.has(from)) map[from] = to;
      ordered.forEach((c, i) => {
        map[c.hex] = ramp.stops[tier][c.stop === null ? auto[i] : c.stop];
      });
      for (const c of fixed) map[c.hex] = c.to;
      jobs.push({ file: row.out + (oneTier ? '' : '-' + tier) + '.png', base: row.base, map, role: row.role, row });
    }
  }
  return jobs;
}

/**
 * Group baked outputs into LADDERS — one row per item, its five tiers in order, no matter how many
 * spec rows produced them. Cloth and leather bodies (and leather's accessories) are written one row
 * per tier because each tier draws a different base sprite; read row-by-row that scatters a single
 * garment across five entries. Grouping by output family puts the ladder back together.
 */
function ladders(spec) {
  const tierOf = {};
  for (const [name, r] of Object.entries(RAMPS)) r.tiers.forEach((t, i) => { tierOf[t] = { ramp: name, i }; });
  const byFamily = new Map();
  for (const j of plan(spec)) {
    const stem = j.file.replace(/\.png$/, '');
    // longest matching tier suffix wins, so "dragon-hide" doesn't lose to "hide"
    let tier = null;
    for (const t of Object.keys(tierOf)) {
      if (stem.endsWith('-' + t) && (!tier || t.length > tier.length)) tier = t;
    }
    const family = tier ? stem.slice(0, -(tier.length + 1)) : stem;
    if (!byFamily.has(family)) byFamily.set(family, { family, tiers: [], ramp: null });
    const g = byFamily.get(family);
    if (tier) { g.tiers.push({ tier, ...j, order: tierOf[tier].i }); g.ramp = tierOf[tier].ramp; }
    else g.tiers.push({ tier: '—', ...j, order: 0 });
  }
  for (const g of byFamily.values()) g.tiers.sort((a, b) => a.order - b.order);
  return [...byFamily.values()];
}

/** name -> {disposition, origin, role}, from the manifest ledger. Read by HEADER, not by position: the
 *  columns have grown before (disposition/role, then origin) and positional reads break silently when
 *  they do. `origin` is what decides which directory a row's pixels live in. */
function ledger() {
  const lines = fs.readFileSync(MANIFEST, 'utf8').trim().split(/\r?\n/);
  const head = lines[0].split(',').map((h) => h.replace(/^"|"$/g, ''));
  const ni = head.indexOf('new'), di = head.indexOf('disposition');
  const oi = head.indexOf('origin'), ri = head.indexOf('role');
  if (ni < 0 || di < 0) fail('manifest.csv has no "new"/"disposition" column');
  const out = {};
  for (const l of lines.slice(1)) {
    const c = l.match(/"[^"]*"/g);
    if (!c || c.length <= Math.max(ni, di)) continue;
    const un = (i) => (i >= 0 && c[i] ? c[i].slice(1, -1).replace(/""/g, '"') : '');
    out[un(ni).replace(/\.png$/, '')] = { disposition: un(di), origin: un(oi) || 'atlas', role: un(ri) };
  }
  return out;
}

/** name -> disposition. The narrow view, kept because most callers only need this much. */
function dispositions() {
  const out = {};
  for (const [n, r] of Object.entries(ledger())) out[n] = r.disposition;
  return out;
}

/**
 * Where a manifest row's pixels live. `atlas` is upstream art in named/; every other origin is ours and
 * lands in generated/ — `edit` from `edits.js`, `glyph` from `glyphbake.js`. Glyph tiles need their own
 * origin rather than reusing `edit` because they are baked out of a *font*, not derived from any sprite:
 * their `old` column names a `.ttf`, so "which sprite did this come from" has no answer for them.
 */
const OURS = new Set(['edit', 'glyph']);
const dirFor = (rec) => (rec && OURS.has(rec.origin) ? GENERATED : NAMED);

// ---------------------------------------------------------------- commands

function cmdInspect(names) {
  if (!names.length) return fail('inspect needs at least one sprite name');
  for (const name of names) {
    const p = resolve(name);
    if (!p) { console.log(name + ': not found in named/'); continue; }
    const buf = fs.readFileSync(p);
    const plte = palette(buf);
    const { w, h, px } = pixels(buf);
    const counts = {};
    for (const v of px) if (v !== 0) counts[plte[v]] = (counts[plte[v]] || 0) + 1;
    console.log('\n=== ' + name + ' === ' + w + 'x' + h + '  ' + path.dirname(p).split(/[\\/]/).pop() + '/');
    console.log('  colours, dark -> light (pixel counts):');
    for (const c of Object.keys(counts).sort((a, b) => LUMA(a) - LUMA(b))) {
      const idx = plte.indexOf(c);
      console.log('    ' + c + '  idx ' + String(idx).padStart(2) + '  ' +
        String(counts[c]).padStart(3) + 'px' + (DB16.has(c) ? '' : '   <-- NOT DB16'));
    }
    for (let y = 0; y < h; y++) {
      let r = '    ';
      for (let x = 0; x < w; x++) { const v = px[y * w + x]; r += v === 0 ? ' .' : ' ' + v.toString(36); }
      console.log(r);
    }
  }
}

function cmdBake(dry) {
  const jobs = plan(readSpec());
  let wrote = 0, skipped = 0;
  const seen = new Map();
  for (const j of jobs) {
    if (seen.has(j.file)) {
      return fail('two spec rows both produce ' + j.file +
        ' (lines ' + seen.get(j.file) + ' and ' + j.row.line + ')');
    }
    seen.set(j.file, j.row.line);
    const src = resolve(j.base);
    if (!src) {
      console.log('  SKIP  ' + j.file.padEnd(34) + 'base missing: ' + j.base +
        ' (hand edit not authored yet?)');
      skipped++;
      continue;
    }
    const buf = fs.readFileSync(src);
    const have = new Set(palette(buf));
    const absent = Object.keys(j.map).filter((c) => !have.has(c));
    if (absent.length) {
      console.log('  WARN  ' + j.file.padEnd(34) + 'base lacks ' + absent.join(' ') +
        ' (spec line ' + j.row.line + ')');
    }
    if (!dry) {
      fs.mkdirSync(GENERATED, { recursive: true });
      fs.writeFileSync(path.join(GENERATED, j.file), recolor(buf, j.map));
    }
    wrote++;
  }
  console.log('\n' + (dry ? 'would write' : 'wrote') + ' ' + wrote + ' sprite(s)' +
    (skipped ? ', skipped ' + skipped : '') + ' from ' + seen.size + ' output name(s)');
  if (!dry) console.log('run `node spritebake.js verify` to check them');
}

/**
 * **The ship set — what the game actually uses.** This replaced a folder (`used/`): keeping the answer
 * as a directory meant 1,320 byte-identical copies of named/ and a drift class that could only exist
 * because copies go stale. It is a query instead, driven by `manifest.csv` rather than by any
 * per-category table, so the terrain / creature / GUI binding passes need no new machinery: stamp a row
 * `as-is` and it ships.
 *
 *   baked   a spec output, in generated/ — `bake` writes these, and they have no manifest row
 *   as-is   a manifest row shipped untouched (also `as-is+recolor`, which serves one tier untinted
 *           while being the base for the others), resolved by `origin` to named/ or generated/
 *
 * Deliberately absent: `recolor` / `edit+recolor` / `edit` rows. Those are ladder **bases** and edit
 * *sources* — only their outputs ship, which is exactly why a base resolving to a shipping path used to
 * be a contradiction.
 *
 * Returns name -> {kind, src}. `src` is null for a baked output whose file has not been written yet,
 * which is how `verify` reports "run bake".
 */
function ships() {
  const out = new Map();
  for (const j of plan(readSpec())) {
    out.set(j.file, {
      kind: 'baked', src: authored(j.file.replace(/\.png$/, '')), base: j.base,
      // Usually null, and the packer then derives the role from the base — right for a tier ladder,
      // where an oak longbow is still a longbow. A spec row that repaints a sprite into a *different
      // thing* declares its own role instead ([recolor-spec.tsv] `role` column).
      role: j.role,
    });
  }
  const led = ledger();
  for (const [n, rec] of Object.entries(led)) {
    if (!/^as-is/.test(rec.disposition)) continue;
    const p = path.join(dirFor(rec), n + '.png');
    out.set(n + '.png', { kind: 'as-is', src: fs.existsSync(p) ? p : null, role: rec.role, origin: rec.origin });
  }
  return out;
}

/**
 * Print the ship set: one line per file, `name<TAB>source<TAB>role`. This is the packer's input — the
 * pack step reads it plus the two sprite directories and emits sheets, a name -> (sheet, cell) index and
 * the composed TileSet. It is also the honest answer to "what ships", which is why it is a command and
 * not a comment.
 */
function cmdList() {
  const s = ships();
  const missing = [];
  const rows = [...s.entries()].sort((a, b) => a[0].localeCompare(b[0]));
  for (const [file, o] of rows) {
    if (!o.src) { missing.push(file); continue; }
    console.log([file, path.relative(ROOT, o.src).replace(/\\/g, '/'), o.role || o.kind].join('\t'));
  }
  const baked = rows.filter(([, o]) => o.kind === 'baked').length;
  console.error(`# ${rows.length - missing.length} file(s): ${baked} baked + ${rows.length - missing.length - baked} as-is`);
  if (missing.length) {
    console.error(`# ${missing.length} MISSING — run \`node spritebake.js bake\``);
    for (const f of missing.slice(0, 10)) console.error('#   ' + f);
    process.exitCode = 1;
  }
}
function cmdVerify() {
  const baked = new Map(plan(readSpec()).map((j) => [j.file, j]));
  const problems = [];
  const tally = { baked: 0, 'as-is': 0, unaccounted: 0 };

  // Walk the SHIP SET, not a directory. This is the whole point of the check and the easy thing to get
  // wrong: iterating generated/ alone would cover 299 files and silently stop palette-checking the ~1,320
  // as-is files that resolve to named/ — every mob among them. The ship set spans both directories, so
  // the coverage follows what actually ships rather than what happens to sit in one folder.
  for (const [file, o] of ships()) {
    if (!o.src) {
      // A baked output that hasn't been written yet is a "run bake", not a corrupt file.
      if (o.kind === 'baked') { if (resolve(o.base)) problems.push(file + ': spec output missing from generated/, run bake'); }
      else problems.push(file + ': marked ' + o.kind + ' but no file in named/ or generated/');
      continue;
    }
    const buf = fs.readFileSync(o.src);

    if (colorType(buf) !== 3) problems.push(file + ': colortype ' + colorType(buf) + ', expected 3 (indexed)');
    const plte = palette(buf);
    if (!plte) problems.push(file + ': no PLTE chunk');
    else {
      plte.forEach((c, i) => {
        if (i === 0 && c === TRANSPARENT) return;
        if (!DB16.has(c)) problems.push(file + ': palette entry ' + i + ' = ' + c + ' is not DB16');
      });
    }

    const job = baked.get(file);
    if (job) {
      tally.baked++;
      const src = resolve(job.base);
      if (!src) { problems.push(file + ': base ' + job.base + ' no longer exists'); continue; }
      const a = Buffer.concat(chunks(fs.readFileSync(src)).filter((c) => c.type === 'IDAT').map((c) => c.data));
      const b = Buffer.concat(chunks(buf).filter((c) => c.type === 'IDAT').map((c) => c.data));
      if (!a.equals(b)) problems.push(file + ': pixel data differs from base ' + job.base + ' (recolor must not touch IDAT)');
      const want = JSON.stringify(recolor(fs.readFileSync(src), job.map));
      if (JSON.stringify(buf) !== want) problems.push(file + ': stale — does not match what the spec now produces, re-run bake');
    } else {
      // Nothing to compare an as-is sprite against any more: it IS the file in named/ (or generated/, if
      // it is one of the hand edits), not a copy of one. That whole "marked as-is but differs from
      // named/" failure mode existed only because used/ held duplicates that could drift.
      tally['as-is']++;
    }
  }

  // Every manifest row must have its file, in the directory its `origin` says. The manifest is only a
  // trustworthy index if this holds, and it has two writers (the atlas import and edits.js) so a row
  // without a file — or a sprite without a row — is a live failure mode rather than a theoretical one.
  const led = ledger();
  const namedOnDisk = new Set(fs.readdirSync(NAMED).filter((f) => f.endsWith('.png')));
  const genOnDisk = fs.existsSync(GENERATED)
    ? new Set(fs.readdirSync(GENERATED).filter((f) => f.endsWith('.png'))) : new Set();

  const rowsFor = { named: new Set(), generated: new Set() };
  const byOrigin = {};
  for (const [n, rec] of Object.entries(led)) {
    const gen = dirFor(rec) === GENERATED;
    (gen ? rowsFor.generated : rowsFor.named).add(n + '.png');
    if (gen) byOrigin[rec.origin] = (byOrigin[rec.origin] || 0) + 1;
  }
  const misplaced = [];
  for (const [n, rec] of Object.entries(led)) {
    const want = dirFor(rec), file = n + '.png';
    const here = want === GENERATED ? genOnDisk.has(file) : namedOnDisk.has(file);
    const there = want === GENERATED ? namedOnDisk.has(file) : genOnDisk.has(file);
    if (!here) {
      misplaced.push(file + ': origin=' + rec.origin + ' so it belongs in ' +
        path.basename(want) + '/, but it is ' + (there ? 'in the other directory' : 'missing') +
        (rec.origin === 'edit' ? ' — run `node edits.js`?' : ''));
    }
  }
  const unlisted = [...namedOnDisk].filter((f) => !rowsFor.named.has(f));
  console.log('named/: ' + namedOnDisk.size + ' upstream sprite(s), ' + rowsFor.named.size + ' manifest row(s)');
  const parts = [];
  if (byOrigin.edit) parts.push(byOrigin.edit + ' hand edit(s)');
  if (byOrigin.glyph) parts.push(byOrigin.glyph + ' glyph tile(s)');
  parts.push(baked.size + ' baked');
  console.log('generated/: ' + genOnDisk.size + ' authored (' + parts.join(' + ') + ')');
  for (const f of unlisted.slice(0, 10)) problems.push('named/' + f + ': no manifest.csv row');
  if (unlisted.length > 10) problems.push('… and ' + (unlisted.length - 10) + ' more unlisted sprite(s) in named/');
  for (const m of misplaced.slice(0, 10)) problems.push(m);
  if (misplaced.length > 10) problems.push('… and ' + (misplaced.length - 10) + ' more misplaced row(s)');

  // generated/ holds exactly the hand edits plus the baked outputs — nothing stray.
  for (const f of genOnDisk) {
    if (!rowsFor.generated.has(f) && !baked.has(f)) {
      problems.push('generated/' + f + ': neither a hand edit with a manifest row nor a spec output');
    }
  }

  // Disjointness is what makes a name resolvable without precedence rules. If it ever breaks, `resolve`
  // starts silently preferring one copy and the two can drift apart — the exact failure used/ had.
  const both = [...namedOnDisk].filter((f) => genOnDisk.has(f));
  for (const f of both.slice(0, 10)) problems.push(f + ': exists in BOTH named/ and generated/ — they must be disjoint');
  if (both.length > 10) problems.push('… and ' + (both.length - 10) + ' more name(s) in both directories');

  console.log('ships: ' + tally.baked + ' baked + ' + tally['as-is'] + ' as-is = ' +
    (tally.baked + tally['as-is']) + ' file(s)');
  if (!problems.length) { console.log('OK — every shipping sprite indexed, DB16-only, pixels unchanged from their bases; named/ and generated/ disjoint'); return; }
  console.log('\n' + problems.length + ' problem(s):');
  for (const p of problems) console.log('  ' + p);
  process.exitCode = 1;
}

/**
 * Render every spec row as a contact sheet — base sprite, then its tiers left to right — so the
 * whole bake can be judged by eye. Writes an RGB PNG; the tiles are nearest-neighbour scaled.
 */
function cmdSheet(out, scale, filter) {
  const spec = readSpec();
  const re = filter ? new RegExp(filter, 'i') : null;
  const jobs = plan(spec).filter((j) => !re || re.test(j.row.base + ' ' + j.row.out));
  if (!jobs.length) return fail('no spec rows match "' + filter + '"');
  const byRow = new Map();
  for (const j of jobs) {
    const k = j.row.line;
    if (!byRow.has(k)) byRow.set(k, { row: j.row, files: [] });
    byRow.get(k).files.push(j.file);
  }
  // group single rows that share a base onto one line
  const lines = [...byRow.values()];
  const CELL = 16, cols = 1 + Math.max(...lines.map((l) => l.files.length)), rows = lines.length;
  const W = cols * CELL, H = rows * CELL;
  const bg = [0x14, 0x0c, 0x1c], gut = [0x30, 0x34, 0x6d];
  const canvas = Buffer.alloc(W * H * 3);
  for (let i = 0; i < W * H; i++) { canvas[i * 3] = bg[0]; canvas[i * 3 + 1] = bg[1]; canvas[i * 3 + 2] = bg[2]; }

  const blit = (buf, cx, cy) => {
    const plte = palette(buf);
    const { w, h, px } = pixels(buf);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const idx = px[y * w + x];
        if (idx === 0) continue;
        const rgb = Buffer.from(plte[idx].slice(1), 'hex');
        const o = ((cy * CELL + y) * W + (cx * CELL + x)) * 3;
        canvas[o] = rgb[0]; canvas[o + 1] = rgb[1]; canvas[o + 2] = rgb[2];
      }
    }
  };

  lines.forEach((l, r) => {
    for (let y = 0; y < CELL; y++) { // divider tick in the base column's left edge
      const o = ((r * CELL + y) * W) * 3;
      canvas[o] = gut[0]; canvas[o + 1] = gut[1]; canvas[o + 2] = gut[2];
    }
    const src = resolve(l.row.base);
    if (src) blit(fs.readFileSync(src), 0, r);
    l.files.forEach((f, c) => {
      const p = path.join(GENERATED, f);
      if (fs.existsSync(p)) blit(fs.readFileSync(p), 1 + c, r);
    });
  });

  // nearest-neighbour upscale
  const SW = W * scale, SH = H * scale;
  const raw = Buffer.alloc(SH * (1 + SW * 3));
  for (let y = 0; y < SH; y++) {
    const ro = y * (1 + SW * 3);
    raw[ro] = 0; // filter: none
    for (let x = 0; x < SW; x++) {
      const o = ((y / scale | 0) * W + (x / scale | 0)) * 3;
      canvas.copy(raw, ro + 1 + x * 3, o, o + 3);
    }
  }
  const mk = (type, data) => {
    const body = Buffer.concat([Buffer.from(type, 'ascii'), data]);
    const c = Buffer.alloc(12 + data.length);
    c.writeUInt32BE(data.length, 0); body.copy(c, 4);
    c.writeUInt32BE(crc32(body), 8 + data.length);
    return c;
  };
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(SW, 0); ihdr.writeUInt32BE(SH, 4);
  ihdr[8] = 8; ihdr[9] = 2; // 8-bit RGB
  fs.writeFileSync(out, Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    mk('IHDR', ihdr), mk('IDAT', zlib.deflateSync(raw, { level: 9 })), mk('IEND', Buffer.alloc(0)),
  ]));
  console.log('wrote ' + out + '  (' + SW + 'x' + SH + ', ' + rows + ' rows: base then tiers)');
  lines.forEach((l, r) => console.log('  row ' + String(r + 1).padStart(2) + '  ' +
    l.row.base.padEnd(26) + '-> ' + l.row.out + ' [' + l.row.ramp + ']'));
}

/**
 * Render every named/ sprite matching a substring into a labelled grid, for curating pools
 * (which books read as tomes, which arrows are distinct). Prints the reading order so grid
 * position maps back to a filename.
 */
function cmdGrid(match, scale, cols) {
  if (!match) return fail('grid needs a name to match, e.g. `grid Book_`');
  const re = new RegExp(match, 'i');
  // hand edits live in named/ too, so they show up here beside the stock art they sit next to
  const names = fs.readdirSync(NAMED).filter((f) => re.test(f) && f.endsWith('.png'))
    .map((f) => f.replace(/\.png$/, '')).sort();
  if (!names.length) return fail('nothing in named/ matches "' + match + '"');
  const CELL = 16, rows = Math.ceil(names.length / cols);
  const W = cols * CELL, H = rows * CELL;
  const canvas = Buffer.alloc(W * H * 3);
  for (let i = 0; i < W * H; i++) { canvas[i * 3] = 0x14; canvas[i * 3 + 1] = 0x0c; canvas[i * 3 + 2] = 0x1c; }
  names.forEach((n, i) => {
    const buf = fs.readFileSync(resolve(n));
    const plte = palette(buf); const { w, h, px } = pixels(buf);
    const cx = (i % cols) * CELL, cy = ((i / cols) | 0) * CELL;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const idx = px[y * w + x]; if (idx === 0) continue;
      const rgb = Buffer.from(plte[idx].slice(1), 'hex');
      const o = ((cy + y) * W + cx + x) * 3;
      canvas[o] = rgb[0]; canvas[o + 1] = rgb[1]; canvas[o + 2] = rgb[2];
    }
  });
  const SW = W * scale, SH = H * scale;
  const raw = Buffer.alloc(SH * (1 + SW * 3));
  for (let y = 0; y < SH; y++) {
    const ro = y * (1 + SW * 3); raw[ro] = 0;
    for (let x = 0; x < SW; x++) {
      const o = ((y / scale | 0) * W + (x / scale | 0)) * 3;
      canvas.copy(raw, ro + 1 + x * 3, o, o + 3);
    }
  }
  const mk = (type, data) => {
    const body = Buffer.concat([Buffer.from(type, 'ascii'), data]);
    const c = Buffer.alloc(12 + data.length);
    c.writeUInt32BE(data.length, 0); body.copy(c, 4);
    c.writeUInt32BE(crc32(body), 8 + data.length); return c;
  };
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(SW, 0); ihdr.writeUInt32BE(SH, 4); ihdr[8] = 8; ihdr[9] = 2;
  const out = path.join(ROOT, 'grid.png');
  fs.writeFileSync(out, Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    mk('IHDR', ihdr), mk('IDAT', zlib.deflateSync(raw, { level: 9 })), mk('IEND', Buffer.alloc(0)),
  ]));
  console.log('wrote ' + out + '  (' + names.length + ' sprites, ' + cols + ' per row)');
  for (let r = 0; r < rows; r++) {
    console.log('  row ' + r + ': ' + names.slice(r * cols, (r + 1) * cols)
      .map((n) => n.slice(n.indexOf('_') + 1)).join(' · '));
  }
}

/**
 * Grid every output of ONE tier. The per-row sheet shows a ladder in isolation, which hides the
 * question that actually matters for a tier: do all of these read as the same material? Answering
 * that needs them side by side with nothing else in frame.
 */
function cmdTier(tier, scale, cols) {
  if (!tier) return fail('tier needs a name, e.g. `tier bronze`');
  const files = plan(readSpec())
    .filter((j) => j.file.endsWith('-' + tier + '.png'))
    .filter((j) => fs.existsSync(path.join(GENERATED, j.file)));
  if (!files.length) return fail('no baked outputs for tier "' + tier + '"');
  const CELL = 16, rows = Math.ceil(files.length / cols);
  const W = cols * CELL, H = rows * CELL;
  const canvas = Buffer.alloc(W * H * 3);
  for (let i = 0; i < W * H; i++) { canvas[i * 3] = 0x14; canvas[i * 3 + 1] = 0x0c; canvas[i * 3 + 2] = 0x1c; }
  files.forEach((j, i) => {
    const buf = fs.readFileSync(path.join(GENERATED, j.file));
    const plte = palette(buf); const { w, h, px } = pixels(buf);
    const cx = (i % cols) * CELL, cy = ((i / cols) | 0) * CELL;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const idx = px[y * w + x]; if (idx === 0) continue;
      const rgb = Buffer.from(plte[idx].slice(1), 'hex');
      const o = ((cy + y) * W + cx + x) * 3;
      canvas[o] = rgb[0]; canvas[o + 1] = rgb[1]; canvas[o + 2] = rgb[2];
    }
  });
  const SW = W * scale, SH = H * scale;
  const raw = Buffer.alloc(SH * (1 + SW * 3));
  for (let y = 0; y < SH; y++) {
    const ro = y * (1 + SW * 3); raw[ro] = 0;
    for (let x = 0; x < SW; x++) {
      const o = ((y / scale | 0) * W + (x / scale | 0)) * 3;
      canvas.copy(raw, ro + 1 + x * 3, o, o + 3);
    }
  }
  const mk = (type, data) => {
    const body = Buffer.concat([Buffer.from(type, 'ascii'), data]);
    const c = Buffer.alloc(12 + data.length);
    c.writeUInt32BE(data.length, 0); body.copy(c, 4);
    c.writeUInt32BE(crc32(body), 8 + data.length); return c;
  };
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(SW, 0); ihdr.writeUInt32BE(SH, 4); ihdr[8] = 8; ihdr[9] = 2;
  const out = path.join(ROOT, 'tier-' + tier + '.png');
  fs.writeFileSync(out, Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    mk('IHDR', ihdr), mk('IDAT', zlib.deflateSync(raw, { level: 9 })), mk('IEND', Buffer.alloc(0)),
  ]));
  console.log('wrote ' + out + '  (' + files.length + ' sprites at tier "' + tier + '")');
  for (let r = 0; r < rows; r++) {
    console.log('  row ' + r + ': ' + files.slice(r * cols, (r + 1) * cols)
      .map((j) => j.file.replace('-' + tier + '.png', '')).join(' · '));
  }
}

/**
 * Audit every spec row for the two failures that keep recurring, both invisible in a per-item view:
 *
 *   COLLAPSE — two of a sprite's tones land on the same ramp stop, so that area loses a value step
 *              and goes flat. This flattened bronze armour, the cloth bodies and the plate glove.
 *   LEAK     — a tone that is part of the object was left out of the colour list, so it passes
 *              through at its original hue and the tier reads as the wrong material. This is what
 *              made bronze look like three different metals.
 *
 * Both are arithmetic, not taste, so they are worth checking on every bake rather than by eye.
 */
const oneTierOf = (row) => row.ramp.split(":")[1] || null;

function cmdDoctor(filter) {
  const re = filter ? new RegExp(filter, 'i') : null;
  const HAFT = new Set(Object.keys(HAFT_DARKEN));
  const findings = [];
  for (const row of readSpec()) {
    if (re && !re.test(row.base + ' ' + row.out)) continue;
    const src = resolve(row.base);
    if (!src) continue;
    const buf = fs.readFileSync(src);
    const plte = palette(buf); const { px } = pixels(buf);
    const count = {};
    for (const v of px) if (v) count[plte[v]] = (count[plte[v]] || 0) + 1;
    const total = Object.values(count).reduce((a, b) => a + b, 0);
    const listed = new Set(row.colors.map((c) => c.hex));

    // LEAK: present, not listed, not a haft tone (those darken on purpose), and not one of the
    // structural darks. #140c1c outlines nearly every sprite and #452434 / #30346d are the shadow
    // tones that sit just inside it — they are meant to stay put on most items, so flagging them
    // would bury the real signal under forty false positives.
    const STRUCT = new Set(['#140c1c', '#452434', '#30346d']);
    const leaks = Object.keys(count)
      .filter((c) => !listed.has(c) && !STRUCT.has(c) && !HAFT.has(c))
      .filter((c) => count[c] / total >= 0.05)
      .sort((a, b) => count[b] - count[a]);
    if (leaks.length) {
      findings.push({ kind: 'leak', out: row.out, line: row.line,
        detail: leaks.map((c) => c + ' (' + Math.round(count[c] / total * 100) + '%)').join(' ') });
    }

    if (row.ramp === 'single') continue;
    // COLLAPSE: two listed tones sharing a stop, both big enough to notice
    const ramp = RAMPS[row.ramp.split(':')[0]];
    if (!ramp) continue;
    const ordered = row.colors.filter((c) => !c.to).sort((a, b) => LUMA(a.hex) - LUMA(b.hex));
    const auto = pickStops(ordered.length, ramp.stops[ramp.tiers[0]].length - 1);
    // Compare the RESULTING COLOUR per tier, not the stop index. A ramp may repeat a colour across
    // stops — DB16 has only four warm tones, so bronze must — and then two tones pinned to different
    // indices still come out identical. Checking indices reports clean while the sprite is flat.
    const seenPair = new Set();
    for (const tier of (oneTierOf(row) ? [oneTierOf(row)] : ramp.tiers)) {
      const out = {};
      ordered.forEach((c, i) => {
        const col = ramp.stops[tier][c.stop === null ? auto[i] : c.stop];
        (out[col] = out[col] || []).push(c.hex);
      });
      for (const [col, hexes] of Object.entries(out)) {
        if (hexes.length < 2) continue;
        const share = hexes.reduce((n, h) => n + (count[h] || 0), 0) / total;
        if (share < 0.25) continue;
        const key = row.line + hexes.join();
        if (seenPair.has(key)) continue;
        seenPair.add(key);
        findings.push({ kind: 'collapse', out: row.out, line: row.line,
          detail: hexes.join(' + ') + ' → ' + col + ' at ' + tier + ' — ' + Math.round(share * 100) + '% of the sprite' });
      }
    }
  }
  if (!findings.length) { console.log('no collapse or leaks above threshold'); return; }
  for (const kind of ['collapse', 'leak']) {
    const f = findings.filter((x) => x.kind === kind);
    if (!f.length) continue;
    console.log('\n' + kind.toUpperCase() + ' (' + f.length + ')');
    for (const x of f) console.log('  ' + x.out.padEnd(26) + 'line ' + String(x.line).padEnd(5) + x.detail);
  }
}

function fail(msg) { console.error('spritebake: ' + msg); process.exitCode = 1; }

module.exports = { RAMPS, DB16, readSpec, plan, ladders, recolor, palette, pixels, source,
  dispositions, ledger, ships, authored, resolve, crc32, colorType, chunk, NAMED, GENERATED, ROOT };

if (require.main !== module) return;

const [cmd, ...rest] = process.argv.slice(2);
try {
  if (cmd === 'inspect') cmdInspect(rest);
  else if (cmd === 'bake') cmdBake(rest.includes('--dry'));
  else if (cmd === 'list') cmdList();
  else if (cmd === 'verify') cmdVerify();
  else if (cmd === 'doctor') cmdDoctor(rest[0]);
  // positional args are whatever is left after --scale/--cols and their values. Guard on >= 0:
  // indexOf returns -1 when a flag is absent, and -1 + 1 = 0 would swallow the first positional.
  else if (cmd === 'tier') {
    const si = rest.indexOf('--scale'), ci = rest.indexOf('--cols');
    cmdTier(rest.filter((a, i) => !a.startsWith('--') && !(si >= 0 && i === si + 1) && !(ci >= 0 && i === ci + 1))[0],
      si >= 0 ? +rest[si + 1] : 8, ci >= 0 ? +rest[ci + 1] : 10);
  }
  else if (cmd === 'sheet' || cmd === 'grid') {
    const si = rest.indexOf('--scale'), ci = rest.indexOf('--cols');
    const scale = si >= 0 ? +rest[si + 1] : cmd === 'grid' ? 6 : 3;
    const cols = ci >= 0 ? +rest[ci + 1] : 8;
    const pos = rest.filter((a, i) => !a.startsWith('--') && !(si >= 0 && i === si + 1) && !(ci >= 0 && i === ci + 1))[0] || null;
    if (cmd === 'grid') cmdGrid(pos, scale, cols);
    else cmdSheet(path.join(ROOT, 'recolor-sheet.png'), scale, pos);
  }
  else console.log(fs.readFileSync(__filename, 'utf8').split('\n').slice(2, 19).join('\n').replace(/^ ?\*\/?/gm, ''));
} catch (e) {
  fail(e.message);
}
