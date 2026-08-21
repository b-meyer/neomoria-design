#!/usr/bin/env node
'use strict';
/*
 * packsheets.js — pack the ship set into six tilesheets plus the name -> (sheet, cell) index.
 *
 * This is the pack step DAWNLIKE.md specifies ("The pack step — six sheets and an index"). It is the
 * cross-repo hand-off: the game repo consumes `packed/` and never reads named/ or generated/ directly.
 *
 *   node packsheets.js --dry   report the layout and every assertion, write nothing
 *   node packsheets.js         write packed/{terrain,mobs,items,effects,glyphs,gui}.png + index.json
 *
 * WHAT SHIPS is a manifest query, not a directory — `ships()` from spritebake.js resolves it across both
 * sprite directories. This tool adds no policy about what is in the game; it only decides where each
 * sprite lands.
 *
 * Six sheets, cut by CONTENT DOMAIN rather than by biome. The whole ship set is 4,208 tiles — a single
 * 1024x1104 texture — so a per-biome cut saves nearly nothing while duplicating the ~470 wall/floor tiles
 * that serve two or three biomes, and it would need a rule for the doors/stairs/traps/portals that the
 * biome ladder assigns to no biome at all. The six we do cut line up with how the renderer consumes
 * them: terrain feeds TileMap layers, mobs and items are entity sprites, effects are transient overlays,
 * gui is the interface atlas, and glyphs is the atlas the ASCII toggle swaps to.
 *
 * TWO CONSTRAINTS FAIL SILENTLY, and both are re-derived from the emitted index rather than trusted:
 *   - a sprite's animation frames must be HORIZONTALLY ADJACENT, so `animation_columns = 0` animates
 *     them with no code. A wrong layout still renders — it just plays the neighbour as frame two.
 *   - a UI panel skin's nine pieces must form a contiguous 3x3 BLOCK, so a StyleBoxTexture can read the
 *     48x48 region over it as a nine-patch. A wrong layout still renders — it just frames the menu
 *     with whatever sprite is next door.
 * `verifyLayout()` covers the first; `tools/check-packed.js` covers both.
 *
 * The blocks claim a rectangle rather than a row-end, which is why `layout()` takes a set of reserved
 * cells and flows ordinary sprites into the columns beside them. Without that the panel band would be
 * 30 columns of blocks and 34 of nothing.
 */

const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const { ships, ledger, pixels, palette, colorType, chunk, crc32, DB16, ROOT } = require('./spritebake');

const OUT = path.join(ROOT, 'packed');
const CELL = 16;
const COLS = 64;                       // 64 * 16 = 1024px wide; divisible by both frame-group sizes
const TRANSPARENT = '#000000';

// ONE palette for all four sheets: index 0 transparent, then the 16 DawnBringer colours. Every shipping
// sprite is already DB16-only (spritebake `verify` proves it), so a shared 17-entry PLTE is lossless and
// makes the DB16 invariant visible in the packed output too. Sorted, so the palette is byte-stable.
const SHARED = [TRANSPARENT, ...[...DB16].sort()];
const SHARED_INDEX = new Map(SHARED.map((hex, i) => [hex, i]));

// Domain <- the top-level segment of the manifest `role`. These cover the ship set with nothing left
// over, which `assignDomain` asserts rather than assumes.
// `effects` is a fifth sheet rather than a slice of one of the other four because VFX is not a content
// domain: an effect is not a thing in the world, it is what a damage type looks like when it is
// delivered ([COMBAT.md] "VFX sprite-role map"). It is also the only sheet whose tiles are drawn
// *over* others rather than at a grid cell of their own, so a game that wanted to hold the world in
// memory and leave the VFX atlas unloaded can — which folding `fx` into `mobs` would prevent.
const DOMAINS = {
  terrain: ['wall', 'floor', 'pit', 'decor', 'ore', 'flora', 'ground', 'door', 'trap', 'fence',
    'container', 'sign', 'tile', 'stairs', 'portal', 'rubble'],
  mobs: ['mob', 'mob-young', 'player'],
  items: ['weapon', 'armor', 'accessory', 'offhand', 'consumable', 'light', 'head', 'feet', 'hands'],
  glyphs: ['glyph'],
  effects: ['fx'],
  // `gui` is the sixth sheet, and it holds the interface's OVERLAY sprites only — gauges, status
  // balloons, markers, the d-pad arrows. The panel pieces are excluded by `TO_THEME` below.
  gui: ['ui'],
};

/**
 * THE PANEL BLOCKS — the one place layout carries meaning rather than just fitting.
 *
 * A UI panel is consumed by a Godot `StyleBoxTexture`, which takes **one texture plus four margins**
 * and stretches the middle. Nine loose atlas cells cannot serve that however they are indexed. But an
 * `AtlasTexture` region *can*: if a skin's nine pieces sit as a contiguous **3x3 block**, the 48x48
 * region over that block IS the nine-patch texture, with a one-cell margin on every side.
 *
 * So the pieces are stored **once**, as ordinary cells, merely arranged — no second file, no second
 * index, no duplicated pixels. `index.json` gains a `panels` section giving each block's origin.
 *
 * `square` is not part of a block: it is the standalone one-tile box that a stretched nine-patch
 * cannot reproduce at 16x16, so it lays out as an ordinary sprite like everything else.
 */
const PANEL_GRID = [['nw', 'n', 'ne'], ['w', 'c', 'e'], ['sw', 's', 'se']];
const PANEL_SPAN = 3;
const panelPieceOf = (name) => {
  const m = /^GUI_(.+)-(c|n|s|e|w|ne|nw|se|sw)$/.exec(name);
  return m ? { pal: m[1], piece: m[2] } : null;
};
const SHEETS = Object.keys(DOMAINS);
const DOMAIN_OF = new Map();
for (const [sheet, prefixes] of Object.entries(DOMAINS)) for (const p of prefixes) DOMAIN_OF.set(p, sheet);

const problems = [];
const notes = [];
const bad = (msg) => problems.push(msg);

// ---------------------------------------------------------------- frame groups

/**
 * Split a sprite name into (stem, frame). Two conventions coexist and neither is recorded reliably in
 * the manifest's `frames` column, so the NAME is the source of truth:
 *
 *   Aquatic_barracuda_0 / _1            the 2-frame DawnLike idle pair
 *   Mage_mage-e_0 / _1 / Mage_mage-e2 / e3    a 4-frame player walk cycle
 *
 * The bare `2`/`3` suffix is the trap. `Decor_sign-number-2` and `Glyph_digit-2` are a door sign and the
 * ASCII glyph for the character "2" — distinct sprites, not frames of anything. So a bare digit only
 * counts as a frame when the same stem also ships an explicit `_0`, which is what `hasZero` tests.
 */
function frameOf(name, hasZero) {
  let m = /^(.*)_([01])$/.exec(name);
  if (m) return { stem: m[1], frame: +m[2] };
  m = /^(.*[^_0-9])([23])$/.exec(name);
  if (m && hasZero(m[1])) return { stem: m[1], frame: +m[2] };
  return { stem: name, frame: null };
}

/** Group the ship set by frame stem, per sheet. Returns Map<sheet, group[]>, each group name-sorted. */
function group(entries) {
  const explicitZero = new Set();
  for (const e of entries) {
    const m = /^(.*)_0$/.exec(e.name);
    if (m) explicitZero.add(m[1]);
  }
  const hasZero = (stem) => explicitZero.has(stem);

  const byStem = new Map();
  for (const e of entries) {
    const { stem, frame } = frameOf(e.name, hasZero);
    const key = e.sheet + '/' + stem;
    if (!byStem.has(key)) byStem.set(key, { sheet: e.sheet, stem, files: [] });
    byStem.get(key).files.push({ ...e, frame });
  }

  const out = new Map(SHEETS.map((s) => [s, []]));
  for (const g of byStem.values()) {
    g.files.sort((a, b) => (a.frame ?? 0) - (b.frame ?? 0) || a.name.localeCompare(b.name));
    const frames = g.files.map((f) => f.frame);

    // A group must be a contiguous run 0..n-1 to be animatable. Anything else is packed as loose singles
    // and reported — never silently paired, which would animate a sprite against its neighbour.
    const contiguous = frames.every((f, i) => f === i);
    if (g.files.length > 1 && !contiguous) {
      bad(`${g.stem}: frames [${frames.join(',')}] are not a contiguous run from 0 — packing as singles`);
      for (const f of g.files) out.get(g.sheet).push({ sheet: g.sheet, stem: f.name, files: [f], animated: false });
      continue;
    }
    if (g.files.length === 1 && frames[0] !== null) {
      // Legitimate: Decor_candle_0 has disposition `edit` (it became Light_torch), so decor/candle ships
      // a lone _1. Report it, pack it as one tile, and give it no animation metadata.
      notes.push(`${g.files[0].name}: frame ${frames[0]} ships without its siblings — packed as a single tile`);
      out.get(g.sheet).push({ sheet: g.sheet, stem: f0(g), files: g.files, animated: false });
      continue;
    }
    if (g.files.length > 1 && ![2, 4].includes(g.files.length)) {
      bad(`${g.stem}: ${g.files.length} frames — only 2 (idle pair) and 4 (walk cycle) are supported`);
    }
    out.get(g.sheet).push({ sheet: g.sheet, stem: g.stem, files: g.files, animated: g.files.length > 1 });
  }
  for (const list of out.values()) list.sort((a, b) => a.stem.localeCompare(b.stem));
  return out;
}
const f0 = (g) => g.files[0].name;

// ---------------------------------------------------------------- layout

/**
 * Place groups left-to-right in name order, breaking to a new row whenever the group would straddle the
 * row end. Name order (rather than largest-group-first) keeps a sheet browsable — all the `Wall_` tiles
 * sit together — and costs only the handful of cells at a row end that a group could not fit into.
 */
function layout(groups, reserved = new Set()) {
  let col = 0, row = 0;
  const placed = [];
  const fits = (r, c, n) => {
    if (c + n > COLS) return false;
    for (let i = 0; i < n; i++) if (reserved.has(`${r},${c + i}`)) return false;
    return true;
  };
  for (const g of groups) {
    const n = g.files.length;
    // Walk forward to the next run of n free cells. `reserved` holds the UI panel blocks, which claim a
    // rectangle rather than a row-end, so ordinary sprites flow into the columns beside them instead of
    // leaving a third of the sheet empty.
    while (!fits(row, col, n)) {
      col++;
      if (col + n > COLS) { col = 0; row++; }
    }
    g.files.forEach((f, i) => placed.push({ ...f, group: g, col: col + i, row }));
    col += n;
    if (col >= COLS) { col = 0; row++; }
  }
  const rows = col === 0 ? row : row + 1;
  return { placed, rows };
}

// ---------------------------------------------------------------- pixels

/** Remap one sprite's local palette indices onto SHARED, honouring tRNS for every entry it covers. */
function remap(buf, name) {
  if (colorType(buf) !== 3) { bad(`${name}: colortype ${colorType(buf)}, expected 3 (indexed)`); return null; }
  const plte = palette(buf);
  if (!plte) { bad(`${name}: no PLTE chunk`); return null; }
  const t = chunk(buf, 'tRNS');
  const trns = t ? t.data : null;
  const map = new Uint8Array(plte.length);
  for (let i = 0; i < plte.length; i++) {
    // Transparent if tRNS says so. Index 0 is #000000-flagged-transparent by convention across the
    // whole tileset, but the flag is what we honour, not the position.
    if (trns && i < trns.length && trns[i] === 0) { map[i] = 0; continue; }
    const s = SHARED_INDEX.get(plte[i]);
    if (s === undefined) {
      // An opaque #000000 would be a real colour outside DB16; anything else is simply not DawnBringer.
      bad(`${name}: palette entry ${i} is ${plte[i]}, which is not in DB16`);
      return null;
    }
    map[i] = s;
  }
  const { w, h, px } = pixels(buf);
  if (w !== CELL || h !== CELL) { bad(`${name}: ${w}x${h}, expected ${CELL}x${CELL}`); return null; }
  const out = Buffer.alloc(CELL * CELL);
  for (let i = 0; i < out.length; i++) out[i] = map[px[i]];
  return out;
}

function encode(indices, w, h) {
  const raw = Buffer.alloc(h * (1 + w));
  for (let y = 0; y < h; y++) {
    raw[y * (1 + w)] = 0;                                     // filter: none
    indices.copy(raw, y * (1 + w) + 1, y * w, (y + 1) * w);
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
  ihdr[8] = 8; ihdr[9] = 3;                                   // 8bpp, colortype 3 (indexed)
  const plte = Buffer.concat(SHARED.map((hex) => Buffer.from(hex.slice(1), 'hex')));
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    mk('IHDR', ihdr), mk('PLTE', plte), mk('tRNS', Buffer.from([0])),
    mk('IDAT', zlib.deflateSync(raw, { level: 9 })), mk('IEND', Buffer.alloc(0)),
  ]);
}

// ---------------------------------------------------------------- ship set -> entries

function assignDomain(name, o, led) {
  // `as-is` rows carry their own role. Baked outputs have no manifest row at all, so the role comes from
  // the spec row if it declared one, and otherwise from the BASE it was recolored from — derived, not
  // assumed, so a spec row that bakes something outside the item domain shows up here instead of landing
  // in the wrong sheet.
  //
  // **Inheriting is right for a ladder and wrong for a transformation.** An oak longbow is still
  // `weapon/bow-longbow`; a water splash repainted into blood is not a water splash. The tier rows all
  // inherit, and the rows that change what a sprite *is* declare a `role` — which is why the fallback is
  // a fallback and not the rule ([recolor-spec.tsv] `role` column).
  const role = o.role || (o.base && led[o.base] ? led[o.base].role : '');
  if (!role) { bad(`${name}: no role, and no role on its base — cannot assign a sheet`); return null; }
  const sheet = DOMAIN_OF.get(role.split('/')[0]);
  if (!sheet) { bad(`${name}: role "${role}" has no sheet domain`); return null; }
  return { sheet, role };
}

function collect() {
  const led = ledger();
  const entries = [];
  for (const [file, o] of ships()) {
    const name = file.replace(/\.png$/, '');
    if (!o.src) { bad(`${name}: in the ship set but present in neither named/ nor generated/`); continue; }
    const d = assignDomain(name, o, led);
    if (!d) continue;
    entries.push({ name, src: o.src, sheet: d.sheet, role: d.role, origin: o.origin || 'baked' });
  }
  return entries;
}

/**
 * Pull the panel pieces out of the ordinary flow and place each skin as a 3x3 block, appended below
 * the sheet's tile rows. Returns the placements plus the block index; the caller adds both.
 */
function layoutPanels(pieces) {
  const bySkin = new Map();
  for (const e of pieces) {
    const p = panelPieceOf(e.name);
    if (!bySkin.has(p.pal)) bySkin.set(p.pal, { role: e.role, at: {} });
    bySkin.get(p.pal).at[p.piece] = e;
  }
  // Blocks go in the top-left corner, packed tight against each other. They claim a rectangle rather
  // than whole rows, and `layout()` flows the ordinary sprites into the columns beside them — so a
  // band that is 30 columns of blocks and 34 columns of nothing does not happen.
  const perBand = Math.floor(COLS / PANEL_SPAN);
  const placed = [];
  const panels = {};
  const reserved = new Set();
  [...bySkin.keys()].sort().forEach((pal, i) => {
    const skin = bySkin.get(pal);
    const missing = PANEL_GRID.flat().filter((q) => !skin.at[q]);
    if (missing.length) { bad(`panel ${pal}: missing ${missing.join(', ')} — the block would have a hole`); return; }
    const col = (i % perBand) * PANEL_SPAN;
    const row = Math.floor(i / perBand) * PANEL_SPAN;
    for (let r = 0; r < PANEL_SPAN; r++) for (let c = 0; c < PANEL_SPAN; c++) reserved.add(`${row + r},${col + c}`);
    PANEL_GRID.forEach((line, r) => line.forEach((q, c) => {
      // Each piece is a lone sprite in its own right — no frame group, so nothing here interacts with
      // the animation-adjacency rule.
      placed.push({ ...skin.at[q], group: { stem: skin.at[q].name, files: [skin.at[q]], animated: false }, col: col + c, row: row + r });
    }));
    panels[pal] = {
      role: skin.role, col, row, cols: PANEL_SPAN, rows: PANEL_SPAN, margin: 1,
      pieces: PANEL_GRID.flat().map((q) => skin.at[q].name),
    };
  });
  const rows = bySkin.size ? Math.ceil(bySkin.size / perBand) * PANEL_SPAN : 0;
  return { placed, panels, rows, reserved };
}

// ---------------------------------------------------------------- the index

function buildIndex(sheets, panels) {
  const lines = ['{', '  "cell": ' + CELL + ',', '  "cols": ' + COLS + ',', '  "sheets": {'];
  const sk = SHEETS.filter((s) => sheets[s]);
  sk.forEach((s, i) => {
    const { rows, placed } = sheets[s];
    lines.push('    ' + JSON.stringify(s) + ': ' + JSON.stringify({
      file: s + '.png', cols: COLS, rows, width: COLS * CELL, height: rows * CELL, tiles: placed.length,
    }) + (i === sk.length - 1 ? '' : ','));
  });
  lines.push('  },', '  "sprites": {');
  const all = [];
  for (const s of sk) for (const p of sheets[s].placed) all.push(p);
  all.sort((a, b) => a.name.localeCompare(b.name));
  all.forEach((p, i) => {
    const rec = { sheet: p.sheet, col: p.col, row: p.row };
    if (p.group.animated) { rec.frames = p.group.files.length; rec.frame = p.frame; rec.group = p.group.stem; }
    if (p.role) rec.role = p.role;
    rec.origin = p.origin;
    lines.push('    ' + JSON.stringify(p.name) + ': ' + JSON.stringify(rec) + (i === all.length - 1 ? '' : ','));
  });
  lines.push('  },');

  // The nine-patch view over the same cells. Nothing here is a second copy of anything: each entry is
  // an (origin, span, margin) into the `gui` sheet, which a Godot AtlasTexture + StyleBoxTexture reads
  // directly. `pieces` names the nine sprites in the block, so the mapping is auditable from the index
  // without opening the PNG.
  lines.push('  "panels": {');
  const pk = Object.keys(panels).sort();
  pk.forEach((p, i) => {
    lines.push('    ' + JSON.stringify(p) + ': ' + JSON.stringify({ sheet: 'gui', ...panels[p] })
      + (i === pk.length - 1 ? '' : ','));
  });
  lines.push('  }', '}', '');
  return lines.join('\n');
}

/**
 * Re-derive the adjacency guarantee from the finished index instead of trusting the layout pass. This is
 * the check that matters: a group split across a row boundary, or with a gap in its columns, still
 * renders fine and animates wrong.
 */
function verifyLayout(json) {
  const idx = JSON.parse(json);
  const groups = new Map();
  for (const [name, r] of Object.entries(idx.sprites)) {
    if (!r.group) continue;
    if (!groups.has(r.group)) groups.set(r.group, []);
    groups.get(r.group).push({ name, ...r });
  }
  let checked = 0;
  for (const [g, fr] of groups) {
    fr.sort((a, b) => a.frame - b.frame);
    if (fr.length !== fr[0].frames) bad(`${g}: index says ${fr[0].frames} frames but ${fr.length} are present`);
    if (new Set(fr.map((f) => f.row)).size !== 1) bad(`${g}: frames span more than one row — animation_columns=0 will misread it`);
    if (new Set(fr.map((f) => f.sheet)).size !== 1) bad(`${g}: frames span more than one sheet`);
    fr.forEach((f, i) => { if (f.col !== fr[0].col + i) bad(`${g}: frame ${f.frame} at col ${f.col}, expected ${fr[0].col + i} — frames not adjacent`); });
    checked++;
  }
  return { groups: checked, sprites: Object.keys(idx.sprites).length };
}

// ---------------------------------------------------------------- main

function main(dry) {
  const entries = collect();
  // Panel pieces bypass the ordinary group/layout pass so they can be blocked; everything else, and
  // that includes the `square`s, flows through it untouched.
  const panelPieces = entries.filter((e) => e.role.startsWith('ui/panel-') && panelPieceOf(e.name));
  const tiles = entries.filter((e) => !(e.role.startsWith('ui/panel-') && panelPieceOf(e.name)));
  const grouped = group(tiles);

  // The panel blocks are laid out FIRST, because they claim a rectangle and everything else flows
  // around them. Every other sheet passes an empty reservation and lays out exactly as before.
  const lp = panelPieces.length ? layoutPanels(panelPieces) : null;
  const panels = lp ? lp.panels : {};

  const sheets = {};
  for (const s of SHEETS) {
    const gs = grouped.get(s);
    const mine = s === 'gui' && lp ? lp : null;
    if (!gs.length && !mine) { notes.push(`${s}: nothing bound to it — sheet not emitted`); continue; }
    const lay = layout(gs, mine ? mine.reserved : undefined);
    if (mine) lay.placed.push(...mine.placed);
    const rows = Math.max(lay.rows, mine ? mine.rows : 0);
    sheets[s] = { placed: lay.placed, rows, holes: rows * COLS - lay.placed.length, groups: gs };
  }

  // Render before reporting, so palette/size assertions are in the same report as the layout.
  const png = {};
  for (const [s, sh] of Object.entries(sheets)) {
    const W = COLS * CELL, H = sh.rows * CELL;
    const canvas = Buffer.alloc(W * H);                       // 0 = transparent everywhere
    for (const p of sh.placed) {
      const tile = remap(fs.readFileSync(p.src), p.name);
      if (!tile) continue;
      for (let y = 0; y < CELL; y++) {
        tile.copy(canvas, (p.row * CELL + y) * W + p.col * CELL, y * CELL, (y + 1) * CELL);
      }
    }
    png[s] = { buf: encode(canvas, W, H), W, H };
  }

  const json = buildIndex(sheets, panels);
  const v = verifyLayout(json);

  const total = Object.values(sheets).reduce((n, s) => n + s.placed.length, 0);
  console.log(`${total} tile(s) across ${Object.keys(sheets).length} sheet(s), ${v.groups} animation group(s)`);
  for (const [s, sh] of Object.entries(sheets)) {
    console.log(`  ${s.padEnd(8)} ${String(sh.placed.length).padStart(5)} tiles  ${png[s].W}x${png[s].H}` +
      `  ${String(sh.rows).padStart(3)} rows  ${sh.holes} unused cell(s)`);
  }
  for (const n of notes) console.log('  note: ' + n);
  if (total !== entries.length) bad(`packed ${total} tiles but the ship set has ${entries.length}`);

  if (problems.length) {
    console.error(`\npacksheets: ${problems.length} problem(s)`);
    for (const p of problems.slice(0, 40)) console.error('  ' + p);
    if (problems.length > 40) console.error(`  ...and ${problems.length - 40} more`);
    process.exitCode = 1;
    return;
  }

  if (dry) { console.log('\n--dry: nothing written'); return; }
  fs.mkdirSync(OUT, { recursive: true });
  for (const [s, p] of Object.entries(png)) fs.writeFileSync(path.join(OUT, s + '.png'), p.buf);
  fs.writeFileSync(path.join(OUT, 'index.json'), json);
  const bytes = Object.values(png).reduce((n, p) => n + p.buf.length, 0) + Buffer.byteLength(json);
  console.log(`\nwrote ${Object.keys(png).length + 1} file(s) to packed/  (${(bytes / 1024).toFixed(1)} KB)`);
}

if (require.main === module) {
  try {
    main(process.argv.includes('--dry'));
  } catch (e) {
    console.error('packsheets: ' + e.message);
    process.exitCode = 1;
  }
}
