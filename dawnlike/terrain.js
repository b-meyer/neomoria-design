#!/usr/bin/env node
'use strict';
/*
 * terrain.js — bind the terrain / dungeon-feature sheets, and stamp them into manifest.csv.
 *
 * **The unit of decision here is a FAMILY, not a sprite.** Every terrain sheet encodes
 * `family + variant` in its filenames, so binding 2,325 sprites is really ~90 decisions:
 *
 *   Wall    {lighting}-{theme}-wall-{peering}     12 themes x 4 lighting x 13 peering = 624
 *   Floor   {lighting}-{material}-{compass}        7 materials x 4 lighting x 16 compass = 448
 *   Pit     {material}-{kind}-{peering}           15 families
 *   Ore     {colour}-ore-{peering}                12 colours x 4
 *   Fence   {material}-fence-{peering}             3 materials x 11
 *   Tree    {species}-{diagonals}                 22 species x 16
 *
 * A family is matched by **substring**, which is the one mechanism that copes with all of those
 * dialects at once: `acid-wall` matches `bright-acid-wall-center` and `dark-acid-wall-flat` alike, so
 * the lighting and peering axes need no parsing. The tool refuses to run if a sprite matches two
 * families that disagree about the role, which is the failure mode substring matching invites.
 *
 * Two axes are deliberately NOT bound as separate roles, because they are variants of one tile set:
 *   - **lighting** (wall bright/lit/dim/dark, floor day/dusk/morning/night) — four brightness steps of
 *     the same material, which is free art for the FOV model (TECH.md "Rendering & camera").
 *   - **peering** (the `left-right-up` / compass suffixes) — which neighbours match, i.e. Godot terrain
 *     peering bits, derivable from the filename at pack time.
 *
 * Which biome uses which family is NOT recorded here. That is placement, and it lives in DUNGEON.md's
 * biome table — a family serves several biomes (brick walls are Upper Mines *and* Crypts), and the role
 * column holds one value. Same split as mobs: the manifest says what a sprite IS, DUNGEON.md says where
 * it is used.
 *
 * Dry-run by default; pass --apply to rewrite manifest.csv.
 */

const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const NAMED = path.join(ROOT, 'named');
const MANIFEST = path.join(ROOT, 'manifest.csv');
const APPLY = process.argv.includes('--apply');

// Reasons that repeat. Neomoria is a 50-floor dungeon plus one surface town — there is no world map,
// so DawnLike's overworld sets are the single biggest exclusion and the least interesting one.
const OVERWORLD = '(overworld terrain — the game is a 50-floor dungeon plus one town, with no world map)';
const SURFACE_TREE = '(surface forest species — the only outdoor scene is the town)';
const MODERN = '(modern anachronism)';

// ---------------------------------------------------------------- the binding table
//
// `keep` maps a family substring -> the role it fills. `drop` maps a family substring -> the reason it
// does not. Every sprite on a listed sheet must match exactly one entry across both.
const SHEETS = {

  // ---- walls: the backbone. 12 themes, each a complete 13-variant peering set at 4 light levels.
  Wall: {
    keep: {
      'mine-wall': 'wall/mine', 'brick-wall': 'wall/brick', 'fort-wall': 'wall/fort',
      'rock-wall': 'wall/rock', 'acid-wall': 'wall/acid', 'deep-wall': 'wall/deep',
      'blue-wall': 'wall/blue', 'orange-wall': 'wall/orange', 'heat-wall': 'wall/heat',
      'infernal-wall': 'wall/infernal', 'ice-wall': 'wall/ice', 'snow-wall': 'wall/snow',
    },
    drop: {},
  },

  // ---- floors: 7 materials. grass and plowed field are the town's, not the dungeon's.
  Floor: {
    keep: {
      'brick-floor': 'floor/brick', 'stone-floor': 'floor/stone', 'tile-floor': 'floor/tile',
      'dirt-floor': 'floor/dirt', 'boulder': 'floor/rubble',
      'grass-floor': 'floor/grass', 'plowed-field': 'floor/plowed',
    },
    drop: {},
  },

  // ---- pits: liquid and chasm, in three surrounds (brick / metal / stone) plus the specials.
  Pit: {
    keep: {
      'brick-clear-pool': 'pit/water-brick', 'metal-clear-pool': 'pit/water-metal',
      'stone-clear-pool': 'pit/water-stone',
      'brick-murky-pool': 'pit/murk-brick', 'metal-murky-pool': 'pit/murk-metal',
      'stone-murky-pool': 'pit/murk-stone',
      'brick-toxic-pool': 'pit/toxic-brick', 'metal-toxic-pool': 'pit/toxic-metal',
      'stone-toxic-pool': 'pit/toxic-stone',
      'brick-pit': 'pit/chasm-brick', 'metal-pit': 'pit/chasm-metal', 'stone-pit': 'pit/chasm-stone',
      'acid-pool': 'pit/acid', 'lava-pool': 'pit/lava', 'turbulent-pool': 'pit/turbulent',
    },
    drop: {},
  },

  // ---- ore veins: environmental Mines flavour only, no mining mechanic.
  Ore: {
    keep: {
      'black-ore': 'ore/black', 'blue-ore': 'ore/blue', 'glowing-ore': 'ore/glowing',
      'green-ore': 'ore/green', 'oily-ore': 'ore/oily', 'orange-ore': 'ore/orange',
      'pearly-ore': 'ore/pearly', 'pink-ore': 'ore/pink', 'red-ore': 'ore/red',
      'silvery-ore': 'ore/silvery', 'violet-ore': 'ore/violet', 'yellow-ore': 'ore/yellow',
    },
    drop: {},
  },

  Fence: {
    keep: { 'ice-fence': 'fence/ice', 'metal-fence': 'fence/metal', 'stone-fence': 'fence/stone' },
    drop: {},
  },

  // ---- navigation + hazard markers. The stairs are the only strictly load-bearing tiles in the game.
  Tile: {
    keep: {
      'large-stairs': 'stairs/large', 'small-stairs': 'stairs/small',
      'staircase-down': 'stairs/corner-down', 'staircase-up': 'stairs/corner-up',
      'large-ladder': 'stairs/ladder-large', 'small-ladder': 'stairs/ladder-small',
      'deep-water-tile': 'tile/water-deep', 'shallow-water-tile': 'tile/water-shallow',
      'lava-tile': 'tile/lava', 'acid-tile': 'tile/acid', 'ice-tile': 'tile/ice',
      'hazard-tile': 'tile/hazard',
      // The brightness tiles are the FOV model's floor half — same idea as the walls' four light levels.
      'totally-dark-tile': 'tile/light-0', 'very-dark-tile': 'tile/light-1',
      'dark-tile': 'tile/light-2', 'lit-tile': 'tile/light-3',
      'very-lit-tile': 'tile/light-4', 'totally-lit-tile': 'tile/light-5',
      'brown-tile': 'tile/marker-brown', 'diamond-tile': 'tile/marker-diamond',
      'plus-tile': 'tile/marker-plus',
    },
    drop: { 'sky-tile': OVERWORLD },
  },

  // ---- doors: four materials x closed/open/locked/fortified/broken, front and side.
  Door: {
    keep: {
      'wooden-door': 'door/wooden', 'stone-door': 'door/stone',
      'iron-portcullis': 'door/portcullis-iron', 'gold-portcullis': 'door/portcullis-gold',
      'fortifications': 'door/fortification', 'locks': 'door/lock',
      'stone-archway': 'door/archway-stone', 'gold-archway': 'door/archway-gold',
      'heavenly-archway': 'door/archway-heavenly', 'infernal-archway': 'door/archway-infernal',
      'stone-portal': 'portal/stone', 'gold-portal': 'portal/gold',
      'heavenly-portal': 'portal/heavenly', 'infernal-portal': 'portal/infernal',
    },
    drop: {},
  },

  // ---- traps: DawnLike covers every Umoria trap type and then some.
  Trap: {
    keep: {
      'arrow-trap': 'trap/arrow', 'dart-trap': 'trap/dart', 'bear-trap': 'trap/bear',
      'fire-trap': 'trap/fire', 'ice-trap': 'trap/ice', 'magic-trap': 'trap/magic',
      'rust-trap': 'trap/rust', 'sleeping-gas-trap': 'trap/gas',
      'teleportation-trap': 'trap/teleport', 'level-teleporter': 'trap/teleport-level',
      'polymorph-trap': 'trap/polymorph', 'statue-trap': 'trap/statue',
      'falling-rock-trap': 'trap/falling-rock', 'rolling-boulder-trap': 'trap/rolling-boulder',
      'land-mine': 'trap/mine', 'anti-magic-field': 'trap/anti-magic',
      'squeaky-board': 'trap/alarm', 'magic-portal-tile': 'trap/portal',
      'trap-door': 'trap/trapdoor', 'spiked-pit': 'trap/spiked-pit', 'pit-tile': 'trap/pit',
      'hole-tile': 'trap/hole',
      // The animated hazards — saws, teeth, thrusting spikes — read as dungeon machinery.
      'slicing-saw': 'trap/saw', 'thrusting-saw': 'trap/saw-thrust',
      'intermittent-teeth': 'trap/teeth', 'thrusting-teeth': 'trap/teeth-thrust',
      'thrusting-spikes': 'trap/spikes-thrust', 'wave-spikes': 'trap/spikes-wave',
      'tiny-spikes': 'trap/spikes-tiny', 'spikes': 'trap/spikes',
    },
    drop: {},
  },

  // ---- containers. `Chest_closed-*` is also the mimic's disguise (MOBS.md "Mimic").
  Chest: {
    keep: {
      'chest': 'container/chest', 'big-chest': 'container/chest-big',
      'barrel': 'container/barrel', 'keg': 'container/keg',
      'safe': 'container/safe', 'big-safe': 'container/safe-big',
      'ice-chest': 'container/chest-ice',
      'bag': 'container/bag', 'magic-bag': 'container/bag-magic',
      'hungry-bag': 'container/bag-hungry', 'waterskin': 'container/waterskin',
    },
    drop: {},
  },

  Rock: {
    keep: {
      'boulder': 'rubble/boulder', 'pebble': 'rubble/pebble', 'pile-of-stones': 'rubble/pile',
      'rock': 'rubble/rock', 'infernal-ore': 'rubble/infernal-ore',
      'silvery-metal-stone': 'rubble/meteorite',
    },
    drop: { 'uranium-ore': MODERN, 'unknown-metal-tube': MODERN },
  },

  // ---- decor: the widest sheet, grouped by what a room uses it for rather than by sprite.
  Decor: {
    keep: {
      // crypt / catacomb dressing
      'gravestone': 'decor/gravestone', 'coffin': 'decor/coffin',
      'dragon-skull': 'decor/remains-dragon', 'ribcage': 'decor/remains-ribcage',
      'skull': 'decor/remains-skull', 'bones': 'decor/remains-bones',
      'altar': 'decor/altar', 'pedestal': 'decor/pedestal',
      'sacrificial-candelabra': 'decor/candelabra-sacrificial',
      'sacrificial-candle': 'decor/candle-sacrificial',
      'webbing': 'decor/webbing', 'spooky-board': 'decor/board-spooky',
      'spooky-sign': 'decor/sign-spooky',
      // light fixtures
      'ornate-candelabra': 'decor/candelabra-ornate', 'black-candle': 'decor/candle-black', 'ornate-candle': 'decor/candle-ornate',
      'candle': 'decor/candle',
      // statues and structure
      'mounted-statue': 'decor/statue-mounted', 'statue': 'decor/statue',
      'window': 'decor/window', 'hole': 'decor/floor-hole',
      // furnishing
      'full-bookshelves': 'decor/bookshelf', 'sparse-bookshelves': 'decor/bookshelf-sparse',
      'crystal-shelves': 'decor/shelves-crystal', 'food-shelves': 'decor/shelves-food',
      'dusty-shelves': 'decor/shelves-dusty', 'empty-shelves': 'decor/shelves-empty',
      'assorted-shelves': 'decor/shelves-assorted', 'sparse-shelves': 'decor/shelves-sparse',
      'stone-table': 'decor/table-stone', 'wooden-table': 'decor/table-wooden',
      'stone-chair': 'decor/chair-stone', 'wooden-chair': 'decor/chair-wooden',
      'throne': 'decor/throne', 'pew': 'decor/pew',
      'bed-': 'decor/bed', 'sleeping-bag': 'decor/sleeping-bag', 'mat-': 'decor/mat',
      'carpet': 'decor/carpet',
      'armor-stand': 'decor/armor-stand', 'left-weapon-rest': 'decor/weapon-rest-left',
      'right-weapon-rest': 'decor/weapon-rest-right',
      'trunk': 'decor/trunk', 'woodpile': 'decor/woodpile', 'board-': 'decor/board',
      'shards': 'decor/shards',
      // vessels
      'fountain': 'decor/fountain', 'basin': 'decor/basin',
      'ornate-bottle': 'decor/bottle-ornate', 'dairy-bottle': 'decor/bottle-dairy',
      'bottle': 'decor/bottle', 'ornate-pot': 'decor/pot-ornate', 'dairy-pot': 'decor/pot-dairy',
      'pot': 'decor/pot',
      // town shopfronts — TOWN.md's five shops plus ambience
      'armory-sign': 'sign/armory', 'church-sign': 'sign/church', 'smithy-sign': 'sign/smithy',
      'inn-sign': 'sign/inn', 'pub-sign': 'sign/pub', 'restaurant-sign': 'sign/restaurant',
      'home-sign': 'sign/home', 'empty-shop-sign': 'sign/empty', 'sign-': 'sign/blank',
      // ambient animation that belongs on a tile rather than in the VFX layer
      'smoke': 'decor/smoke', 'sparks': 'decor/sparks',
    },
    drop: {},
  },

  // ---- ground scatter: detail strewn over a floor, not a tile set of its own. Named
  // `{density}-{substance}-{form}`, and the **form** is what decides the role — `blue-flowers` and
  // `blue-pool` share a colour and nothing else. The lava spills need their own keys purely so they
  // outrank the water ones by length; `sparse-`/`young-`/`ripe-` are density variants, not roles.
  Ground: {
    keep: {
      'lava-pool': 'ground/lava-spill', 'lava-puddle': 'ground/lava-spill',
      'lava-drizzle': 'ground/lava-spill', 'lava-spatter': 'ground/lava-spill',
      'pool': 'ground/water-spill', 'puddle': 'ground/water-spill',
      'drizzle': 'ground/water-spill', 'spatter': 'ground/water-spill',
      'flowers': 'ground/flowers', 'grass': 'ground/grass', 'scrub': 'ground/scrub',
      'pebbles': 'ground/pebbles', 'rocks': 'ground/rocks',
      'rotting-plant': 'ground/rotting', 'potted-plants': 'ground/potted',
      'potted-seedlings': 'ground/potted',
      'corn-stalk': 'ground/crop-corn', 'fruit-tree': 'ground/crop-fruit',
      'herb-cluster': 'ground/crop-herb', 'leafy-vegetable': 'ground/crop-vegetable',
      'root-vegetable': 'ground/crop-vegetable', 'vine-vegetable': 'ground/crop-vegetable',
    },
    drop: {},
  },

  // ---- trees: the cavern fungi and the town's few. Everything else is a surface forest.
  Tree: {
    keep: {
      'brown-fungus': 'flora/fungus-brown', 'white-fungus': 'flora/fungus-white',
      'light-oak': 'flora/oak', 'dark-oak': 'flora/oak-dark',
      'light-pine': 'flora/pine', 'dark-pine': 'flora/pine-dark',
    },
    drop: {
      'bare-oak': SURFACE_TREE, 'bare-pine': SURFACE_TREE,
      'burning-oak': SURFACE_TREE, 'burning-pine': SURFACE_TREE,
      'cactus': SURFACE_TREE, 'palm': SURFACE_TREE,
      'light-mangrove': SURFACE_TREE, 'dark-mangrove': SURFACE_TREE,
      'light-snowy-bare-oak': SURFACE_TREE, 'light-snowy-bare-pine': SURFACE_TREE,
      'dark-snowy-bare-oak': SURFACE_TREE, 'dark-snowy-bare-pine': SURFACE_TREE,
      'light-snowy-oak': SURFACE_TREE, 'light-snowy-pine': SURFACE_TREE,
      'dark-snowy-oak': SURFACE_TREE, 'dark-snowy-pine': SURFACE_TREE,
    },
  },

  // ---- the two purely-overworld sheets. Nothing here has a dungeon or town use.
  Hill: { keep: {}, drop: { '': OVERWORLD } },
  Map: { keep: {}, drop: { '': OVERWORLD } },
};

// ---------------------------------------------------------------- csv
function parseLine(l) {
  const out = []; let cur = '', q = false;
  for (let i = 0; i < l.length; i++) {
    const ch = l[i];
    if (ch === '"') { if (q && l[i + 1] === '"') { cur += '"'; i++; } else q = !q; }
    else if (ch === ',' && !q) { out.push(cur); cur = ''; } else cur += ch;
  }
  out.push(cur); return out;
}
const csv = (v) => `"${String(v).replace(/"/g, '""')}"`;

const lines = fs.readFileSync(MANIFEST, 'utf8').trim().split(/\r?\n/);
const head = parseLine(lines[0]);
const iNew = head.indexOf('new'), iSheet = head.indexOf('sheet');
const iDisp = head.indexOf('disposition'), iRole = head.indexOf('role');
if ([iNew, iSheet, iDisp, iRole].some((i) => i < 0)) {
  console.error('manifest.csv is missing one of: new, sheet, disposition, role');
  process.exit(1);
}

const base = (name, sheet) =>
  name.replace(new RegExp(`^${sheet}_`), '').replace(/\.png$/, '').replace(/_\d+$/, '');

/** Longest key first, so `dragon-skull` wins over `skull` and `big-chest` over `chest`. */
const ordered = (obj) => Object.keys(obj).sort((a, b) => b.length - a.length);

/** The role prefixes this pass owns, so a re-run can tell its own work from another pass's. */
const OURS = new Set(Object.values(SHEETS)
  .flatMap((t) => Object.values(t.keep)).map((r) => r.split('/')[0]));

const rows = lines.slice(1).map(parseLine);
const problems = [];
const seen = {}, hitKeys = {};
let bound = 0, excluded = 0, changed = 0;
const foreign = [];

for (const r of rows) {
  const sheet = r[iSheet];
  const table = SHEETS[sheet];
  if (!table) continue;

  // Terrain sheets are not exclusively terrain's: `Decor_candle` is the torch's hand-edit base, owned by
  // edits.js and the recolor spec. Anything already bound by another pass is left exactly as it is —
  // stamping over it would silently break that pass (here, the torch's provenance and its bake).
  if (r[iDisp] !== 'unused' && !OURS.has((r[iRole] || '').split('/')[0])) {
    foreign.push(`${r[iNew]}  (${r[iDisp]} — ${r[iRole]})`);
    continue;
  }

  const b = base(r[iNew], sheet);
  (seen[sheet] = seen[sheet] || new Set()).add(b);

  const kk = ordered(table.keep).filter((k) => b.includes(k));
  const dk = ordered(table.drop).filter((k) => k === '' || b.includes(k));

  // Substring matching's failure mode is a TIE, not an overlap. Overlap is the point: `ornate-candle`
  // is meant to beat `candle`, and longest-first resolves that deterministically. What cannot be
  // resolved is two keys of the SAME length pulling one sprite toward different roles — that is a
  // coin flip, so it fails the run instead.
  if (kk.length > 1 && kk[0].length === kk[1].length && table.keep[kk[0]] !== table.keep[kk[1]]) {
    problems.push(`${sheet}: "${b}" is tied between "${kk[0]}" (${table.keep[kk[0]]}) and ` +
      `"${kk[1]}" (${table.keep[kk[1]]}) — same length, different roles; make one key longer`);
    continue;
  }
  if (kk.length && dk.length) {
    problems.push(`${sheet}: "${b}" is claimed by keep("${kk[0]}") AND drop("${dk[0]}")`);
    continue;
  }
  if (!kk.length && !dk.length) { problems.push(`${sheet}: "${b}" matches no family`); continue; }

  const keeping = !!kk.length;
  const key = keeping ? kk[0] : dk[0];
  (hitKeys[sheet] = hitKeys[sheet] || new Set()).add(key);

  const disp = keeping ? 'as-is' : 'unused';
  const role = keeping ? table.keep[key] : table.drop[key];
  if (r[iDisp] !== disp || r[iRole] !== role) changed++;
  r[iDisp] = disp;
  r[iRole] = role;
  if (keeping) bound++; else excluded++;
}

// A family with no sprite behind it is a typo, and typos here silently leave sprites unclassified.
for (const [sheet, table] of Object.entries(SHEETS)) {
  if (!seen[sheet]) { problems.push(`${sheet}: no manifest rows for this sheet`); continue; }
  const hit = hitKeys[sheet] || new Set();
  for (const k of [...Object.keys(table.keep), ...Object.keys(table.drop)]) {
    if (k !== '' && !hit.has(k)) problems.push(`${sheet}: family "${k}" matched no sprite`);
  }
}

// ---------------------------------------------------------------- report
const names = Object.keys(SHEETS);
console.log(`terrain: ${names.length} sheets\n`);
console.log('sheet     families  bound  excluded');
let tf = 0, tb = 0, te = 0;
for (const s of names) {
  const t = SHEETS[s];
  const nb = Object.keys(t.keep).length, ne = Object.keys(t.drop).length;
  const b = [...(seen[s] || [])].filter((x) => ordered(t.keep).some((k) => x.includes(k))).length;
  const e = (seen[s] || new Set()).size - b;
  tf += nb; tb += b; te += e;
  console.log(`${s.padEnd(9)} ${String(nb + ne).padStart(8)} ${String(b).padStart(6)} ${String(e).padStart(9)}`);
}
console.log(`${'TOTAL'.padEnd(9)} ${String(tf).padStart(8)} ${String(tb).padStart(6)} ${String(te).padStart(9)}`);
console.log(`\nrows: ${bound} as-is, ${excluded} unused (${changed} changed from what is on disk)`);
if (foreign.length) {
  console.log(`left untouched — owned by another pass: ${foreign.length}`);
  for (const f of foreign) console.log('  ' + f);
}

if (problems.length) {
  console.error(`\n${problems.length} problem(s) — refusing to write:`);
  for (const p of problems.slice(0, 40)) console.error(`  ${p}`);
  if (problems.length > 40) console.error(`  … and ${problems.length - 40} more`);
  process.exit(1);
}

if (!APPLY) { console.log('\ndry run — pass --apply to write manifest.csv'); process.exit(0); }
fs.writeFileSync(MANIFEST, [lines[0], ...rows.map((r) => r.map(csv).join(','))].join('\n') + '\n');
console.log('\nmanifest.csv written');
console.log('next: node spritebake.js verify && node review.js');
