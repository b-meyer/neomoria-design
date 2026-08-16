#!/usr/bin/env node
// Stamp the Effect sheet's disposition/role into manifest.csv.
//
// The Effect sheet is the game's combat/spell VFX, and it is the one binding pass that is **not**
// a list of names. The other passes answer "which sprite is this creature / this item / this wall";
// this one answers "what does an ability *look like*", and the sheet is not organized by ability —
// it is organized by **element x delivery shape**. Every kit row already carries both of those
// fields (a damage type from [COMBAT.md] "Damage types", a shape from "Targeting by shape"), so the
// binding is a **cross-product lookup** rather than 93 per-ability assignments, and the roles below
// are named for the two axes instead of for the abilities that use them. That is what lets 145
// sprites cover six kits without a single sprite being spoken for by one ability.
//
// See [COMBAT.md] "VFX sprite-role map" for the lookup itself and for which abilities override it.
//
//   as-is           -> role = `fx/<shape>-<element or status>`
//   as-is+recolor   -> the same, for the two hexes that are ALSO recolor bases (below)
//   unused          -> role = `(reason)`, the self-documenting form the other passes use
//
// Dry-run by default; pass --apply to rewrite manifest.csv.

const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const MANIFEST = path.join(ROOT, 'manifest.csv');
const APPLY = process.argv.includes('--apply');

// This tool owns exactly one sheet and touches no row outside it. Every other stamping tool is
// scoped the same way, which is what keeps them from overwriting each other's work.
const SHEET = 'Effect';

// ---------------------------------------------------------------- the suffix sets
//
// Two suffix schemes run through the sheet, and they are not the same shape as the terrain compass
// even though they spell the same letters.
//
// BEAM is an ORIENTATION set: `h` and `v` are the axis-aligned segments, `l` and `r` the two
// diagonals. A beam tile fills its cell edge to edge and tiles with the next one, so a bolt is drawn
// by laying segments along the path from caster to target — and because targeting taps an arbitrary
// enemy rather than aiming a cardinal ([COMBAT.md] "Targeting by shape"), the path steps in any of
// eight directions and needs all four orientations. The diagonals are not decoration.
const BEAM = ['h', 'v', 'l', 'r'];

// BURST is a 3x3 EXPLOSION, and the compass names which of the nine cells a piece is, not which of
// its sides are edges — the terrain convention does not carry over here. Each piece draws a ray
// firing outward from the centre, so the nine assemble into one blast and the family does **not**
// tile to a larger radius: a burst is radius-1, full stop. Dropping `-c` and drawing only the outer
// eight gives the ring shape that Whirlwind, Holy Nova, Thornburst and Fan of Blades all want.
const BURST = ['c', 'n', 'ne', 'e', 'se', 's', 'sw', 'w', 'nw'];

// ---------------------------------------------------------------- beams: one per damage type
//
// Ten beam families for ten damage types, which is a closer fit than it looks: **Physical has no
// projectile of its own** because a shot draws its `Ammo` sprite in flight, so `force` — an orange
// orb trailing motion lines — takes the kinetic line instead (Volley piercing the tile line behind
// its target, the Paladin's hurled hammer). `sleep` is the odd name: its tiles are literally stacked
// `z`s, which is a mind effect rather than a sleep-only one, so it carries Psychic — the type no
// player ability deals and every floating eye and mind flayer does.
const BEAMS = {
  fire: 'fire', cold: 'cold', shock: 'lightning', acid: 'acid', poison: 'poison',
  death: 'necrotic', flash: 'radiant', zap: 'arcane', force: 'physical', sleep: 'psychic',
};

// ---------------------------------------------------------------- bursts: seven of the ten
//
// The blast palettes cover fire, cold, radiant, necrotic, arcane, poison and physical. **Lightning,
// acid and psychic have no burst**, and that is survivable rather than a hole: no player ability
// deals acid or psychic at all, and the only lightning in any kit is Chain Lightning, which arcs
// between tapped targets as a *bolt* and never blasts. What is left wanting one is dragon breath —
// one dragon per damage type ([MOBS.md] "The roster") — and breath is a cone, so it draws as a fan
// of that type's beam segments. If a real blast is ever wanted for those three, it is a recolor of
// `bright-burst` and `noxious-burst` rather than new art.
const BURSTS = {
  fire: 'fire', wet: 'cold', bright: 'radiant', dark: 'necrotic',
  magic: 'arcane', mud: 'physical', noxious: 'poison',
};

// ---------------------------------------------------------------- overlays: little vs big
//
// The `little-`/`big-` pairs are the same effect at two intensities, and the split we hang on them
// is **persistent vs transient**: `little-` is the status hex that sits on a creature for as long as
// the status lasts, `big-` is the flare that plays once on the turn something lands. That is the
// distinction `vfx.gd` is already written against ([TECH.md] "projectiles/beams/status hexes"), and
// it matters most for the creature side — the *player's* statuses are HUD icons off the `GUI` sheet
// ([UI.md] "HUD & screens"), so these overlays exist to answer "which of the twelve things in this
// room is burning", which no HUD can.
//
// Three statuses in [COMBAT.md] "Status effects & their saves" are deliberately absent here because
// they are player-only and never sit on a monster: *drained* (Wraith drain), *charmed* (you are the
// one charmed) and *cursed* (an equipment state, read in the inventory).
const OVERLAYS = {
  flame: ['hex-burning', 'flare-fire'],
  freeze: ['hex-chilled', 'flare-cold'],
  thorns: ['hex-rooted', 'flare-thorns'],
  shine: ['hex-blessed', 'flare-radiant'],
  protection: ['hex-warded', 'flare-ward'],
  quake: ['hex-stunned', 'flare-impact'],
  tornado: ['hex-hasted', 'flare-whirlwind'],
  terror: ['hex-feared', 'flare-terror'],
  // Named for the element and not for the blink, because the warp is what an *arcane* hit looks like
  // and every reposition in the game happens to look like the same warp. Naming it `flare-blink`
  // would have read as though one ability owned it.
  distortion: ['hex-confused', 'flare-arcane'],
  // The one pair that is not a status: water. It belongs to aquatic mobs and wet terrain, and
  // `little-flood` is additionally the base the *bleeding* hex is recolored from (recolor-spec.tsv).
  flood: ['splash-water', 'flare-water'],
};

// ---------------------------------------------------------------- the singles
//
// Clouds are lingering fields — they occupy tiles for a duration rather than flashing. Wards are
// ground sigils, which is why the Paladin's three oaths take three of them: the auras are a `mode`
// set ([ABILITIES.md] "Ability groups"), so exactly one is ever live and the floor under the Paladin
// has to say which. `ward-d` is the cross and goes to the consecrated ground both the Paladin and
// the Priest stand in.
//
// The `symbol-*` discs animate between a filled face and a hollow ring — a pulse, not an idle — which
// is what a marker wants and what a countdown wants. `mark-blast` is the telegraph a **delayed** AoE
// needs on the turn before it lands (Cataclysm), and doubles as the placed-AoE aim reticle.
// `symbol-black`'s second frame is almost entirely dark, so it pulses out rather than in: that is the
// fading afterimage of a Rogue who is no longer there.
const SINGLES = {
  'smoke-cloud': 'cloud-smoke',
  'toxic-cloud': 'cloud-poison',
  'steam-cloud': 'cloud-steam',
  'volcanic-cloud': 'cloud-ash',
  'ward-a': 'sigil-aura-valor',
  'ward-b': 'sigil-aura-warding',
  'ward-c': 'sigil-aura-courage',
  'ward-d': 'sigil-consecration',
  'symbol-red': 'mark-blast',
  'symbol-blue': 'mark-quarry',
  'symbol-white': 'mark-summon',
  'symbol-black': 'mark-shadow',
  burrow: 'burrow',
};

// ---------------------------------------------------------------- exclusions
//
// Nine sprites, and none of them is a judgement about the art.
const NOROPE = '(nothing in the game climbs, drags or is dragged — no rope or hook item exists)';
const SPACER = '(a 1x1 transparent spacer from the upstream sheet — not art, and not the 16x16 the packer assumes)';

// Whole beam families that bind nothing.
const DROP_BEAMS = { rope: NOROPE, 'grappling-hook': NOROPE };
const DROP_SINGLES = { pixel: SPACER };

// ---------------------------------------------------------------- recolor bases
//
// Two hexes ship as themselves AND serve as the base for a hex the sheet has no art for — the
// *bleeding* and *poisoned* states, each of which is the engine of a class rather than decoration
// (recolor-spec.tsv carries the reasoning and the maps). `as-is+recolor` is the disposition for
// exactly that: shipped untouched, and a ladder base ([spritebake.js] `ships`). Marking them plain
// `recolor` would take the burning hex and the water splash out of the ship set.
const RECOLOR_BASE = new Set(['little-flame', 'little-flood']);

// ---------------------------------------------------------------- build the binding table
//
// One entry per sprite stem, built from the families above rather than typed out, so a family that
// is missing an orientation or a compass piece fails the completeness check below instead of
// quietly binding eight ninths of a blast.
const BIND = {};   // stem -> role (no `fx/` prefix)
const DROP = {};   // stem -> reason

for (const [fam, type] of Object.entries(BEAMS)) {
  for (const s of BEAM) BIND[`${fam}-beam-${s}`] = `beam-${type}`;
}
for (const [fam, reason] of Object.entries(DROP_BEAMS)) {
  for (const s of BEAM) DROP[`${fam}-${s}`] = reason;
}
for (const [fam, type] of Object.entries(BURSTS)) {
  for (const s of BURST) BIND[`${fam}-burst-${s}`] = `burst-${type}`;
}
// The cage is the one compass family that is not a blast: a fleshy coil that wraps the eight tiles
// around a victim and leaves the middle empty, so the creature shows through it. That is the
// Ranger's Entangle exactly, and it is why the family has no centre piece to drop.
for (const s of BURST) BIND[`engulf-${s}`] = 'cage';
for (const [fam, [small, large]] of Object.entries(OVERLAYS)) {
  BIND[`little-${fam}`] = small;
  BIND[`big-${fam}`] = large;
}
for (const [stem, role] of Object.entries(SINGLES)) BIND[stem] = role;
for (const [stem, reason] of Object.entries(DROP_SINGLES)) DROP[stem] = reason;

// ---------------------------------------------------------------- csv
//
// Roles carry commas and parentheses, so the manifest is quoted throughout and has to be parsed as
// real CSV rather than split on commas — the same trap `spritebake.js` and `mobs.js` handle.
function parseLine(l) {
  const out = [];
  let cur = '', q = false;
  for (let i = 0; i < l.length; i++) {
    const ch = l[i];
    if (ch === '"') {
      if (q && l[i + 1] === '"') { cur += '"'; i++; } else q = !q;
    } else if (ch === ',' && !q) { out.push(cur); cur = ''; } else cur += ch;
  }
  out.push(cur);
  return out;
}
const csv = (v) => `"${String(v).replace(/"/g, '""')}"`;

// ---------------------------------------------------------------- run
const lines = fs.readFileSync(MANIFEST, 'utf8').trim().split(/\r?\n/);
const head = parseLine(lines[0]);
const iNew = head.indexOf('new'), iSheet = head.indexOf('sheet');
const iDisp = head.indexOf('disposition'), iRole = head.indexOf('role');
if ([iNew, iSheet, iDisp, iRole].some((i) => i < 0)) {
  console.error('manifest.csv is missing one of: new, sheet, disposition, role');
  process.exit(1);
}

// stem = the filename with the sheet prefix and the frame suffix stripped. One stem covers both
// frames, because a binding decision is made per sprite and a sprite is two rows.
const stemOf = (name) =>
  name.replace(new RegExp(`^${SHEET}_`), '').replace(/\.png$/, '').replace(/_\d+$/, '');

const rows = lines.slice(1).map(parseLine);
const problems = [];
const frames = {};   // stem -> row count actually present
let bound = 0, excluded = 0, changed = 0;

for (const r of rows) {
  if (r[iSheet] !== SHEET) continue;

  const stem = stemOf(r[iNew]);
  frames[stem] = (frames[stem] || 0) + 1;

  const role = BIND[stem];
  const reason = DROP[stem];
  if (role && reason) { problems.push(`"${stem}" is both bound and dropped`); continue; }
  if (!role && !reason) { problems.push(`"${stem}" is unclassified`); continue; }

  const disp = role ? (RECOLOR_BASE.has(stem) ? 'as-is+recolor' : 'as-is') : 'unused';
  const text = role ? `fx/${role}` : reason;
  if (r[iDisp] !== disp || r[iRole] !== text) changed++;
  r[iDisp] = disp;
  r[iRole] = text;
  if (role) bound++; else excluded++;
}

// A table entry with no sprite behind it is a typo — the failure mode that would otherwise surface
// much later as a mystery `unused` row, or as a blast missing one of its nine pieces.
const present = new Set(Object.keys(frames));
if (!present.size) problems.push(`no manifest rows for sheet ${SHEET}`);
for (const stem of [...Object.keys(BIND), ...Object.keys(DROP)]) {
  if (!present.has(stem)) problems.push(`table lists "${stem}", which has no sprite`);
}
for (const stem of RECOLOR_BASE) {
  if (!BIND[stem]) problems.push(`recolor base "${stem}" is not bound, so it would not ship`);
}

// Frame counts. The sheet is 2-frame throughout except the spacer, which is a single 1x1 row — and
// that exception is exactly why this is a per-stem check rather than `rows === stems * 2`. A stem
// that suddenly reads 1 frame means the suffix stripping is landing on the wrong rows.
for (const [stem, n] of Object.entries(frames)) {
  const want = stem === 'pixel' ? 1 : 2;
  if (n !== want) problems.push(`"${stem}" has ${n} row(s), expected ${want}`);
}

// ---------------------------------------------------------------- report
const nBeams = Object.keys(BEAMS).length * BEAM.length;
const nBursts = Object.keys(BURSTS).length * BURST.length;
console.log(`effects: ${present.size} sprite(s) on the ${SHEET} sheet\n`);
console.log('group           sprites  role');
console.log(`beams          ${String(nBeams).padStart(8)}  fx/beam-<damage type>, one family per type`);
console.log(`bursts         ${String(nBursts).padStart(8)}  fx/burst-<damage type>, nine pieces per 3x3 blast`);
console.log(`cage           ${String(BURST.length).padStart(8)}  fx/cage`);
console.log(`overlays       ${String(Object.keys(OVERLAYS).length * 2).padStart(8)}  fx/hex-<status> and fx/flare-<effect>`);
console.log(`singles        ${String(Object.keys(SINGLES).length).padStart(8)}  fx/cloud-*, fx/sigil-*, fx/mark-*, fx/burrow`);
console.log(`excluded       ${String(Object.keys(DROP).length).padStart(8)}  rope, grappling hook, the 1x1 spacer`);
console.log(`\nrows: ${bound} as-is (${Object.keys(BIND).length} sprites), ` +
  `${excluded} unused (${Object.keys(DROP).length} sprites) — ${changed} changed from what is on disk`);
console.log(`recolor bases: ${[...RECOLOR_BASE].map((s) => SHEET + '_' + s).join(', ')} (as-is+recolor)`);

if (problems.length) {
  console.error(`\n${problems.length} problem(s) — refusing to write:`);
  for (const p of problems.slice(0, 40)) console.error(`  ${p}`);
  if (problems.length > 40) console.error(`  ... and ${problems.length - 40} more`);
  process.exit(1);
}

if (!APPLY) {
  console.log('\ndry run — pass --apply to write manifest.csv');
  process.exit(0);
}

const out = [lines[0], ...rows.map((r) => r.map(csv).join(','))].join('\n') + '\n';
fs.writeFileSync(MANIFEST, out);
console.log('\nmanifest.csv written');
console.log('next: node spritebake.js verify && node packsheets.js && node ../tools/check-packed.js');
