#!/usr/bin/env node
// Stamp the GUI and Icons sheets' disposition/role into manifest.csv.
//
// This is the interface pass, and it is the one binding pass whose output is **not all destined for
// the tile atlas**. Every other sheet answers "which sprite is this thing in the world"; this one
// answers "what is the interface made of", and the interface is made of two different kinds of
// material that the sheet does not separate by name:
//
//   * 85 rows are fully OPAQUE and carry no alpha at all — 80 **panel pieces** plus 5 `Icons` badges
//     that arrive pre-framed. Panels are backgrounds, and a Godot `StyleBoxTexture` wants one 48x48
//     texture rather than nine loose cells — so `packsheets.js` lays each skin's nine pieces out as a
//     contiguous **3x3 block**, and an `AtlasTexture` region over the block is that texture. Stored
//     once, consumed both ways ([UI.md] "The two kinds of GUI art").
//   * 93 **overlay rows** (gauges, bubbles, markers, arrows, the two loose badges) are
//     tRNS-transparent like the rest of the tileset and pack exactly like every other domain.
//
// That split is mechanical rather than a judgement call — it is `tRNS present or absent` — and the
// completeness check below asserts it, so a future sprite that lands on the wrong side is caught
// here instead of showing up as a black square behind a HUD icon.
//
//   as-is    -> role = `ui/<family>-<what it plays>`
//   unused   -> role = `(reason)`, the self-documenting form the other passes use
//
// Dry-run by default; pass --apply to rewrite manifest.csv.

const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const MANIFEST = path.join(ROOT, 'manifest.csv');
const NAMED = path.join(ROOT, 'named');
const APPLY = process.argv.includes('--apply');

// This tool owns two sheets and touches no row outside them. `Icons` is a nine-sprite sheet that is
// really a continuation of `GUI` — four of its nine are precisely the four top-edge utility buttons
// [UI.md] "Layout" asks for — so splitting them across two tools would put one decision in two files.
const SHEETS = new Set(['GUI', 'Icons']);

// ---------------------------------------------------------------- panels: the Theme material
//
// Sixteen palettes ship upstream, ten pieces each, named `<border>-<fill>`. The eight ending `-black`
// are NOT cut-outs: their interior is an opaque `#140c1c`, the DB16 near-black. Over a dark UI that
// reads as "dark panel, coloured border", which is what every job here wants — but nothing on this
// sheet can be laid over the play area as a see-through reticle.
//
// The ten pieces are a true nine-patch (c/n/s/e/w/ne/nw/se/sw) plus `square`, a standalone one-tile
// box. `square` is the isolated case the terrain compass would spell `-nswe`; the GUI sheet spells it
// differently, and that is the only place the two conventions diverge.
const PIECES = ['c', 'n', 's', 'e', 'w', 'ne', 'nw', 'se', 'sw', 'square'];

// Eight of the sixteen upstream palettes ship. They are exactly the ones whose fill is `black` — the
// DB16 near-black — so each is a **dark panel with a coloured edge**, which is the shape every job in
// this interface actually wants ([UI.md] "Panel skins by job"): seven quality-ladder rungs, a disabled
// state, an armed-target edge, and a plain dialog ground.
const PANELS = [
  'blue-black', 'brown-black', 'dark-black', 'gray-black',
  'green-black', 'red-black', 'white-black', 'yellow-black',
];

// The other eight fill their interior with a light or saturated colour — yellow, blue, red, green,
// khaki, mint. Nothing in a dark UI is a bright box, so none of them has a job. They are the panel
// half of the same call that dropped the hearts: the sheet offers a second system, and the design
// runs one.
const PANELS_DROP = [
  'black-yellow', 'brown-dark', 'brown-gray', 'dark-brown',
  'gray-white', 'green-blue', 'green-red', 'red-green',
];

// The role names the palette rather than a job, and that is deliberate: a panel skin has no identity
// beyond its colours, and the Theme assigns jobs to skins at runtime. One skin serves several jobs —
// [UI.md] "Panel skins by job" is the table that says which.
const panelRole = (pair) => `panel-${pair}`;

// ---------------------------------------------------------------- gauges: the vitals bars
//
// A bar is assembled along a row: `frame-left`, N x `frame-center`, `frame-right`, with `frame-single`
// for a bar one cell wide. That is a nine-patch collapsed to one dimension, and it is why the chrome
// is four sprites rather than one. The coloured fills drop into it at four levels.
//
// Five colours for three pools plus the two Hardcore clocks ([UI.md] "Layout"): red HP, blue MP,
// green SP, and yellow/gray left for hunger and light, which only Hardcore and Graybeard show.
const GAUGE_FRAME = ['left', 'center', 'right', 'single'];
const GAUGE_COLORS = ['red', 'blue', 'green', 'yellow', 'gray'];
const GAUGE_FILLS = ['full', 'most', 'half', 'low'];

// ---------------------------------------------------------------- bubbles, prompts and markers
//
// The bubbles are speech balloons — they read as "this creature is in state X" and belong above a
// head, not in a HUD strip. That makes them the **examine** channel rather than a second in-world
// overlay: tapping a monster opens its entry ([UI.md] "HUD & screens"), and these are the status icons it
// shows. The in-world half stays with the Effect sheet's `fx/hex-*`
// ([COMBAT.md] "Hexes are the monster half").
//
// Only four of the thirteen name a real status, and that is the sheet's limit rather than the
// design's: [COMBAT.md] "Status effects & their saves" lists seventeen. The rest of the statuses read
// from their `fx/hex-*` in the same panel, which is why this is not a gap.
const BUBBLES = {
  'asleep-box': 'bubble-asleep',
  'blind-box': 'bubble-blind',
  'confused-box': 'bubble-confused',
  'stunned-box': 'bubble-stunned',
  // Not statuses: the three that describe a creature's disposition toward you rather than its
  // condition. `alert` is the "it has noticed you" tell that the disturb interrupt already fires on.
  'alert-box': 'bubble-alert',
  'hate-box': 'bubble-hostile',
  'love-box': 'bubble-charmed',
  // The blank balloon. It is the compositing template the other twelve are built on, so any glyph or
  // hex can be dropped into one without drawing a thing — which is what keeps the bubble channel
  // extensible past the four statuses above.
  'talk-box': 'bubble-blank',
};
const PROMPTS = {
  'yes-box': 'prompt-yes',
  'no-box': 'prompt-no',
  'confirm-box': 'prompt-confirm',
  'cancel-box': 'prompt-cancel',
};

// The markers float free rather than sitting in a balloon, which suits a persistent annotation on a
// creature or a tile. Two of the six answer things the design actually tracks and would otherwise
// have no art for: a **Passive** monster that will not attack unprovoked, and the Ranger's beast
// ([COMBAT.md] "Behavior archetypes", [ABILITIES.md] Ranger).
const MARKERS = {
  'dead-marker': 'marker-dead',
  // A cyan up-arrow and a red down-arrow: the universal buff/debuff pips, and the only art *drained*
  // has ([COMBAT.md] "Status effects & their saves" — a temporary stat loss, never XP).
  'up-marker': 'marker-stat-up',
  'down-marker': 'marker-stat-down',
  'heart-marker': 'marker-healed',
  'peace-marker': 'marker-passive',
  'pet-marker': 'marker-companion',
};

// ---------------------------------------------------------------- arrows and badges
//
// The four pointers are the right-thumb d-pad, and they are the same four the **directional-AoE aim**
// highlights ([UI.md] "The combat control cluster"): aim is four-cardinal by decision, so a four-piece
// set is exactly right and the parked diagonal enhancement is the only thing that would want more.
const ARROWS = ['n', 's', 'e', 'w'];

// The `Icons` sheet, which is nine sprites and mostly a button set. Four of them are the four
// top-edge utility buttons [UI.md] "Layout" specifies, which is a closer fit than the sheet's name
// suggests — `stamina` fronts the **run toggle** because a sprint is what spends Stamina, and
// `health` fronts **Rest** because auto-rest is the "until healed" autopilot.
const BADGES = {
  'inventory-icon': 'button-inventory',
  'health-icon': 'button-rest',
  'stamina-icon': 'button-run',
  'enter-icon': 'button-waystone',
  // The three element badges are already framed faces, and they are the only ability-face art the
  // whole tileset ships. They front the three elemental lines a Mage actually has
  // ([UI.md] "Ability button faces" for the other eighty-seven).
  'fire-icon': 'badge-fire',
  'ice-icon': 'badge-cold',
  'lightning-icon': 'badge-lightning',
};

// ---------------------------------------------------------------- exclusions
//
// Twenty-six sprites, and as with every other pass none of it is a judgement about the art.
const HEARTS = '(vitals are gauges — [UI.md] "HUD & screens" — and the heart family is a second, discrete vitals system the design does not run alongside them)';
const NOSTATUS = '(no such status — [COMBAT.md] "Status effects & their saves" has no deafness or silence)';
const NOMOUNT = '(nothing in the game is ridden — no mount exists)';
const NOWET = '(no wet status; water is terrain, and the splash it throws is fx/splash-water)';
const SPAREQ = '(the same glyph in four further colours — the design asks two questions, not six)';
const NOSAVE = '(no manual save — the checkpoint is written on level entry — [PROGRESSION.md] "Descent structure")';
const NOFLANK = '(no surrounded or flanking mechanic — combat is facing-agnostic, [COMBAT.md] "Targeting, range & line of sight")';
const LIGHTBOX = '(a light-filled panel; every job in this interface wants a dark ground with a coloured edge — [UI.md] "Panel skins by job")';

// ---------------------------------------------------------------- recolor bases
//
// The ten `gray-black` pieces ship as themselves AND serve as the base for the two frame colours the
// item-quality ladder needs and the sheet has not got: **orange**, which is in DB16 but on no frame,
// and **Epic's purple, which is not in DB16 at all** and becomes cyan (recolor-spec.tsv carries the
// reasoning). `as-is+recolor` is the disposition for exactly that: shipped untouched, and a base
// ([spritebake.js] `ships`). Marking them plain `recolor` would take the neutral frame — the one the
// Cursed rung uses — out of the ship set.
const RECOLOR_BASE = new Set(PIECES.map((p) => `GUI_gray-black-${p}`));

// ---------------------------------------------------------------- build the binding table
//
// Built from the families above rather than typed out, so a family missing a piece fails the
// completeness check below instead of quietly binding nine tenths of a panel.
const BIND = {};   // "<sheet>_<stem>" -> role (no `ui/` prefix)
const DROP = {};   // "<sheet>_<stem>" -> reason
const G = (stem) => 'GUI_' + stem;

for (const pair of PANELS) for (const p of PIECES) BIND[G(`${pair}-${p}`)] = panelRole(pair);
for (const pair of PANELS_DROP) for (const p of PIECES) DROP[G(`${pair}-${p}`)] = LIGHTBOX;
for (const p of GAUGE_FRAME) BIND[G(`gauge-chrome-${p}`)] = `gauge-frame-${p}`;
for (const c of GAUGE_COLORS) for (const f of GAUGE_FILLS) BIND[G(`gauge-${c}-${f}`)] = `gauge-${c}-${f}`;
for (const [stem, role] of Object.entries(BUBBLES)) BIND[G(stem)] = role;
for (const [stem, role] of Object.entries(PROMPTS)) BIND[G(stem)] = role;
for (const [stem, role] of Object.entries(MARKERS)) BIND[G(stem)] = role;
for (const d of ARROWS) BIND[G(`pointer-${d}`)] = `arrow-${d}`;
for (const [stem, role] of Object.entries(BADGES)) BIND['Icons_' + stem] = role;

// Two of the six question marks; the design asks "what is this item" and "what is this creature".
BIND[G('question-a')] = 'query-unidentified';
BIND[G('question-b')] = 'query-unexamined';
for (const q of ['c', 'd', 'e', 'f']) DROP[G(`question-${q}`)] = SPAREQ;

for (const c of ['red', 'blue', 'green', 'black']) {
  for (const s of ['full', 'half', 'low', 'sliver']) DROP[G(`${c}-heart-${s}`)] = HEARTS;
}
DROP[G('broken-heart')] = HEARTS;
DROP[G('deaf-box')] = NOSTATUS;
DROP[G('mount-marker')] = NOMOUNT;
DROP[G('wet-marker')] = NOWET;
DROP['Icons_save-icon'] = NOSAVE;
DROP['Icons_surrounded-icon'] = NOFLANK;

// ---------------------------------------------------------------- the alpha split
//
// The one invariant worth asserting from the pixels rather than from the names. A panel piece must be
// opaque (it is a background) and everything else must carry tRNS (it is drawn over something). This
// is also where the sheet's real trap is caught: these files carry **per-file minimal palettes**, so
// `GUI_black-yellow-c` is a 1-bit image whose palette index 0 is *yellow*. The "index 0 is
// transparent" rule that holds everywhere else in this tileset is false here, and a reader that
// assumes it renders panels as holes.
const isPanel = (key) => /^GUI_(?:[a-z]+-[a-z]+)-(?:c|n|s|e|w|ne|nw|se|sw|square)$/.test(key)
  && !/^GUI_(?:gauge|pointer)-/.test(key);

// The badges are the third category, and finding it is what this check is for. Five of the nine
// `Icons` sprites are opaque because they carry **their own** coloured frame — they are button faces,
// already composed. The other four are loose symbols on transparency.
//
// That inconsistency runs straight through the utility-button set: `rest` and `run` arrive framed
// while `inventory` and `waystone` do not, so the Theme has to supply a frame for the second pair and
// must not double-frame the first. It is recorded rather than fixed, because fixing it would mean
// drawing.
const FRAMED_BADGE = new Set([
  'Icons_fire-icon', 'Icons_ice-icon', 'Icons_lightning-icon',
  'Icons_health-icon', 'Icons_stamina-icon',
]);
const isOpaque = (key) => isPanel(key) || FRAMED_BADGE.has(key);

function hasTrns(key) {
  // A key is a sprite, not a file: the stills are `<key>.png` and the animated pairs are `<key>_0.png`.
  // Probing both is what lets one check cover a sheet that mixes the two.
  const p = [key + '.png', key + '_0.png'].map((f) => path.join(NAMED, f)).find(fs.existsSync);
  if (!p) return null;
  const b = fs.readFileSync(p);
  let o = 8;
  while (o + 8 <= b.length) {
    const len = b.readUInt32BE(o);
    if (b.toString('ascii', o + 4, o + 8) === 'tRNS') return true;
    o += 12 + len;
  }
  return false;
}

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

// key = the filename with the frame suffix stripped but the SHEET PREFIX KEPT, because this tool owns
// two sheets and `Icons_fire-icon` has to stay distinguishable from a hypothetical `GUI_fire-icon`.
const keyOf = (name) => name.replace(/\.png$/, '').replace(/_\d+$/, '');

const rows = lines.slice(1).map(parseLine);
const problems = [];
const frames = {};
let bound = 0, excluded = 0, changed = 0;

for (const r of rows) {
  if (!SHEETS.has(r[iSheet])) continue;

  const key = keyOf(r[iNew]);
  frames[key] = (frames[key] || 0) + 1;

  const role = BIND[key];
  const reason = DROP[key];
  if (role && reason) { problems.push(`"${key}" is both bound and dropped`); continue; }
  if (!role && !reason) { problems.push(`"${key}" is unclassified`); continue; }

  const disp = role ? (RECOLOR_BASE.has(key) ? 'as-is+recolor' : 'as-is') : 'unused';
  const text = role ? `ui/${role}` : reason;
  if (r[iDisp] !== disp || r[iRole] !== text) changed++;
  r[iDisp] = disp;
  r[iRole] = text;
  if (role) bound++; else excluded++;
}

// A table entry with no sprite behind it is a typo — the failure mode that would otherwise surface
// later as a mystery `unused` row, or as a panel missing one of its ten pieces.
const present = new Set(Object.keys(frames));
if (!present.size) problems.push('no manifest rows for the GUI/Icons sheets');
for (const key of [...Object.keys(BIND), ...Object.keys(DROP)]) {
  if (!present.has(key)) problems.push(`table lists "${key}", which has no sprite`);
}

for (const key of RECOLOR_BASE) {
  if (!BIND[key]) problems.push(`recolor base "${key}" is not bound, so it would not ship`);
}

// The alpha invariant, read from the pixels. A panel that gained transparency, or an overlay that
// lost it, breaks a different consumer each way round and neither shows up in a diff.
for (const key of Object.keys(BIND)) {
  const t = hasTrns(key);
  if (t === null) { problems.push(`"${key}" is bound but absent from named/`); continue; }
  if (isOpaque(key) && t) problems.push(`"${key}" is a background but carries tRNS — it is not one`);
  if (!isOpaque(key) && !t) problems.push(`"${key}" is an overlay sprite but is fully opaque — it would draw a box`);
}

// Frame counts. The sheet is 2-frame throughout except the panels, the pointers, the blank balloon and
// the Icons badges, which are stills — and that mixture is exactly why this is a per-sprite check.
const STILLS = (key) => isPanel(key) || /^GUI_pointer-/.test(key) || /^Icons_/.test(key)
  // Two singles inside otherwise-animated families: the blank balloon has no second frame to pulse,
  // and `broken-heart` is the one heart with no full/half/low/sliver ladder behind it.
  || key === 'GUI_talk-box' || key === 'GUI_broken-heart';
for (const [key, n] of Object.entries(frames)) {
  const want = STILLS(key) ? 1 : 2;
  if (n !== want) problems.push(`"${key}" has ${n} row(s), expected ${want}`);
}

// ---------------------------------------------------------------- report
const nPanels = PANELS.length * PIECES.length;
const nGauges = GAUGE_FRAME.length + GAUGE_COLORS.length * GAUGE_FILLS.length;
console.log(`gui: ${present.size} sprite(s) across the GUI and Icons sheets\n`);
console.log('group            sprites  role');
console.log(`panels          ${String(nPanels).padStart(8)}  ui/panel-<border>-black, ten pieces per skin  [opaque]`);
console.log(`gauges          ${String(nGauges).padStart(8)}  ui/gauge-frame-* and ui/gauge-<colour>-<level>`);
console.log(`bubbles         ${String(Object.keys(BUBBLES).length).padStart(8)}  ui/bubble-*, the examine channel`);
console.log(`prompts         ${String(Object.keys(PROMPTS).length).padStart(8)}  ui/prompt-*`);
console.log(`markers         ${String(Object.keys(MARKERS).length).padStart(8)}  ui/marker-*`);
console.log(`arrows          ${String(ARROWS.length).padStart(8)}  ui/arrow-<dir>, the d-pad and the AoE aim`);
console.log(`badges          ${String(Object.keys(BADGES).length).padStart(8)}  ui/button-* (four utility buttons) and ui/badge-* (three elements)`);
console.log(`queries         ${String(2).padStart(8)}  ui/query-unidentified, ui/query-unexamined`);
console.log(`excluded        ${String(Object.keys(DROP).length).padStart(8)}  hearts, and eight singles with no mechanic behind them`);
console.log(`\nrows: ${bound} as-is (${Object.keys(BIND).length} sprites), ` +
  `${excluded} unused (${Object.keys(DROP).length} sprites) — ${changed} changed from what is on disk`);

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
