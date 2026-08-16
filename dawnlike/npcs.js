#!/usr/bin/env node
// Stamp the NPC pool's disposition/role into manifest.csv.
//
// The pool is the 77 single-tile avatars on the upstream sheet named `Player0/1`. **It is not player
// art.** The hero draws a per-class `Commissions` figure ([RACES-CLASSES.md] "Player sprite-role
// map"), which is what freed this sheet for NPCs in the first place — so everything here binds under
// `mob/*`, and `player/*` keeps meaning one of the six playable classes and nothing else. That rule is
// not left to reviewer discipline: `assertNamespace` below fails the run if any role in this file
// starts with `player/`.
//
// Every sprite is **as-is** — no NPC recolors, no NPC edits — so the pass is the same three-way split
// `mobs.js` uses, with the group carrying the town role:
//
//   bind   -> role = `mob/<our name>`, an NPC that stands somewhere in the town
//   drop   -> role = `(reason)`, the self-documenting exclusion form
//
// **Judged on the sprite, not the filename.** The naming is NetHack's; the roles are ours. So most
// bindings rename — `ordinary-human` is a `villager-man`, `brute` is a `labourer` — and the three
// sprites whose NetHack *titles* are quest-leader names but whose *art* is generic (`arch-priest`,
// `grand-master`, `master-of-thieves`) are usable precisely because a rename is all they need. The
// eight whose art carries a specific identity are dropped instead; a rename cannot fix a fedora.
//
// **`RESERVE` is a drop, not a binding.** A reserved sprite is a documented swap for a keeper, not a
// figure standing in the town, and `spritebake.js` ships anything bound — so binding them would ship
// ten files nothing places. They stay `unused` with a reason that names what they would replace,
// which makes recasting a counter a one-line move from `RESERVE` to `bind`.
//
// Dry-run by default; pass --apply to rewrite manifest.csv.

const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const MANIFEST = path.join(ROOT, 'manifest.csv');
const APPLY = process.argv.includes('--apply');

const SHEET = 'Player';

// ---------------------------------------------------------------- exclusion reasons
//
// Worded so the role column says why on its own, the way the equipment and mob passes do. The four
// classes are genuinely different rules, not one rule with shades: MODERN and NAMED are the same
// grounds `mobs.js` already excludes this sheet's siblings on, GENRE is a Neomoria-specific tone call,
// and DEFERRED is explicitly *not* a rejection — it is a handoff.
const MODERN = (what) => `(modern anachronism — ${what})`;
const NAMED = (src) => `(named character from another work — ${src}; no Neomoria role)`;
const GENRE = '(eastern-genre figure — clashes with the Western dungeon fantasy of the rest of the game)';
const RESERVE = (what) => `(reserve for ${what})`;
// Not a rejection. These are the orcs, goblins and kobolds, which are already dungeon enemies bound off
// `Humanoid` and `Misc`; putting them on a peaceful street would contradict the bestiary the player is
// learning. But an armoured or casting orc is real depth-band variety, so the block is handed to a
// MOBS pass rather than thrown away. Whoever runs that pass moves these lines there.
const DEFERRED = '(monster race — deferred to a MOBS.md depth-band pass, not the town street)';
const PARKED = '(parked — rustic humanoid, claimed by neither the town nor the bestiary)';

// ---------------------------------------------------------------- the binding table
//
// `bind` maps sprite base -> our role name, always written out rather than defaulted, because on this
// sheet the upstream name is the thing being replaced. `drop` maps base -> reason.
//
// Every base on the sheet must appear in exactly one of them, or the run fails — a future sprite
// cannot slip in unclassified, and a typo cannot silently leave one out.
const POOL = {

  // ---- Shop keepers ------------------------------------- TOWN.md "Five shops, five keepers"
  //
  // One keeper per door, chosen so the trade is legible at 16x16. The **General Store's keeper is not
  // here** — it is `Humanoid_shopkeeper`, the only purpose-drawn shopkeeper in the tileset, bound as
  // `mob/shopkeeper-general` by `mobs.js`. This pass asserts that role exists rather than restamping
  // another sheet's row, which is the rule that keeps the two tools from fighting over it.
  keepers: {
    // A capped dwarf craftsman, and the only candidate holding a *tool* rather than a weapon —
    // `dwarf-barbarian`'s axe reads as stock on the rack, not as trade.
    'dwarf-expert': 'mob/shopkeeper-smithy',
    'wizard': 'mob/shopkeeper-magic',
    // Outranks the plain officiant, which suits the shop hosting the free ID altar and the uncurse
    // service — and its name does not sit beside `player/priest` the way `priest` would.
    'bishop': 'mob/shopkeeper-temple',
    'master-of-thieves': 'mob/shopkeeper-black-market',
  },

  // ---- Civilians ---------------------------------------------- TOWN.md "the town terrain package"
  //
  // The core street pool. All seven rename: "ordinary-human" is NetHack's word for a sprite, not
  // Neomoria's word for a person.
  civilians: {
    'ordinary-human': 'mob/villager-man',
    'ordinary-woman': 'mob/villager-woman',
    'ordinary-dwarf': 'mob/villager-dwarf',      // dwarf is playable, so a dwarf civilian is in-world
    'man': 'mob/townsman',
    'aide': 'mob/shop-hand',                     // robed attendant; reads as help behind a counter
    'yeoman': 'mob/yeoman',                      // a freeholder with a bow — belongs to the smallholding
    'brute': 'mob/labourer',
  },

  // ---- Guards ----------------------------------------------------------- TOWN.md "Guards"
  //
  // `mob/guard`, `mob/watchman` and `mob/watch-captain` are already bound off `Humanoid`; these add
  // rank so a post reads as more than one repeated body. Named for what they are rather than borrowing
  // `watch-*`, which would imply they are the same series.
  guards: {
    'knight': 'mob/knight',
    'fighter': 'mob/man-at-arms',
    'champion': 'mob/champion',
    'dwarf-knight': 'mob/knight-dwarf',
  },

  // ---- Adventurers passing through -------------------------- TOWN.md "Adventurers passing through"
  //
  // People doing what the player does, which is what a hub is for. **Every one carries the
  // `adventurer-` prefix on purpose**: these read as classes, and without the prefix `mob/ranger`
  // would sit one character away from `player/ranger` and invite exactly the confusion this sheet's
  // name already causes.
  adventurers: {
    'barbarian': 'mob/adventurer-barbarian',
    'ranger': 'mob/adventurer-ranger',
    'nomad': 'mob/adventurer-nomad',
    'valkyrie': 'mob/adventurer-valkyrie',
    'slayer': 'mob/adventurer-slayer',
    'dwarf-barbarian': 'mob/adventurer-dwarf-barbarian',
    'dwarf-nomad': 'mob/adventurer-dwarf-nomad',
    'dwarf-ranger': 'mob/adventurer-dwarf-ranger',
  },
};

const DROP = {
  // ---- Reserve ------------------------------------------------ swaps, deliberately left unbound
  //
  // The keeper set has two blues and two reds in it. Silhouette carries the distinction at 16 pixels,
  // but if it ever fails a squint test these are the drop-ins, and the reason column says which.
  'archmage': RESERVE('mob/shopkeeper-magic — the darker senior mage'),
  'priestess': RESERVE('mob/shopkeeper-temple — the alternate officiant'),
  'priest': RESERVE('mob/shopkeeper-temple — plain officiant; usable, but the name sits beside player/priest'),
  'thief': RESERVE('mob/shopkeeper-black-market — plainer, and blue enough to muddle with the Magic Shop'),
  'bandit': RESERVE('mob/shopkeeper-black-market — reads as a roadside robber rather than a fence'),
  'arch-priest': RESERVE('a Temple attendant — generic robes and staff, so the NetHack title renames away'),
  'grand-master': RESERVE('a Temple attendant — seated ascetic, generic enough to rename'),
  'monk': RESERVE('a Temple attendant — unarmed ascetic'),
  'healer': RESERVE('a Temple attendant — the ID / uncurse desk'),
  'dwarf-healer': RESERVE('a Temple attendant — second body for the same role'),

  // ---- Monster races -> handed to MOBS ---------------------------------------------- 17 sprites
  'ordinary-orc': DEFERRED,
  'orc-barbarian': DEFERRED,
  'orc-knight': DEFERRED,
  'orc-monk': DEFERRED,
  'orc-rogue': DEFERRED,
  'orc-samurai': DEFERRED,
  'orc-wizard': DEFERRED,
  'ordinary-goblin': DEFERRED,
  'goblin-prince': DEFERRED,
  'ordinary-kobold': DEFERRED,
  'kobold-barbarian': DEFERRED,
  'kobold-knight': DEFERRED,
  'kobold-priest': DEFERRED,
  'kobold-ranger': DEFERRED,
  'kobold-rogue': DEFERRED,
  'kobold-ascendant': DEFERRED,
  'kobold-convict': DEFERRED,

  // ---- Modern props ----------------------------------------------------------------- 13 sprites
  //
  // The same rule `mobs.js` applies to this sheet's siblings `nurse` and `quantum-mechanic`: a
  // 20th-century object in frame breaks a 50-floor dungeon fantasy. These fail on sight, not on name.
  'tourist': MODERN('camera and cap'),
  'sightseer': MODERN('pack and camera'),
  'twoflower': MODERN('luggage — a Discworld gag'),
  'archaeologist': MODERN('fedora and whip'),
  'dwarf-archaeologist': MODERN('fedora and whip, dwarf'),
  'lord-carnavon': MODERN('pith helmet'),
  'convict': MODERN('prison stripes'),
  'robert-the-lifer': MODERN('prison stripes and a modern shirt'),
  'exterminator': MODERN('modern pest control'),
  'collector': MODERN('modern satchel'),
  'desperado': MODERN('a Western gunslinger'),
  'van-helsing': MODERN('Victorian dress and crossbow'),
  'orc-marine': MODERN('modern military armour'),

  // ---- Named characters --------------------------------------------------------------- 8 sprites
  //
  // Same grounds `mobs.js` drops this sheet's `quest-leader-a..d` on. A proper noun the player can
  // recognise but the game never explains. Unlike the three titles kept above, the art itself carries
  // the identity here, so a rename would not help.
  'earendil': NAMED('Tolkien'),
  'king-arthur': NAMED('Arthurian'),
  'hippocrates': NAMED('historical'),
  'neferet-the-green': NAMED('NetHack quest leader'),
  'norn': NAMED('NetHack quest leader'),
  'orion': NAMED('NetHack quest leader'),
  'pelias': NAMED('NetHack quest leader'),
  'shaman-karnov': NAMED('NetHack quest leader'),

  // ---- Genre clash -------------------------------------------------------------------- 4 sprites
  //
  // Legible, well drawn, free — and still wrong. Called out as its own class rather than buried in
  // MODERN, because it is the one block here worth arguing about: nothing about the art is off, only
  // its fit, and a future decision to widen the setting would flip all four at once.
  'ninja': GENRE,
  'ninja-master': GENRE,
  'samurai': GENRE,
  'sensei': GENRE,

  // ---- Parked ------------------------------------------------------------------------- 2 sprites
  'caveman': PARKED,
  'cavewoman': PARKED,
};

// The General Store's keeper lives on another sheet, so this pass cannot stamp it — but it can refuse
// to leave the town short a counter. `mobs.js` binds it via its `Humanoid.as` override.
const OFF_SHEET_KEEPER = { role: 'mob/shopkeeper-general', owner: 'mobs.js (Humanoid.as.shopkeeper)' };

// Every shop must end up with exactly one keeper. Analogous to `mobs.js`'s young/adult invariant: the
// check exists so a shop cannot silently lose its face to a typo or a later edit.
const SHOPS = ['general', 'smithy', 'magic', 'temple', 'black-market'];

// ---------------------------------------------------------------- flatten the table
const BIND = {};
const GROUP_OF = {};
for (const [group, entries] of Object.entries(POOL)) {
  for (const [b, role] of Object.entries(entries)) { BIND[b] = role; GROUP_OF[b] = group; }
}

// ---------------------------------------------------------------- CSV
// Fields are quoted and can contain commas, so parse real CSV rather than splitting — the same trap
// `mobs.js` and `spritebake.js` handle.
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

const base = (name) =>
  name.replace(new RegExp(`^${SHEET}_`), '').replace(/\.png$/, '').replace(/_\d+$/, '');

const rows = lines.slice(1).map(parseLine);
const problems = [];
const present = new Set();          // bases actually on the sheet
const roleOwner = {};               // role -> base, to catch two sprites claiming one role
let bound = 0, dropped = 0, changed = 0;
const perGroup = {};

for (const r of rows) {
  // Touch nothing but this sheet. Every other row belongs to another pass, and stamping over one is
  // the failure mode `terrain.js` documents.
  if (r[iSheet] !== SHEET) continue;

  const b = base(r[iNew]);
  present.add(b);

  const binding = Object.prototype.hasOwnProperty.call(BIND, b);
  const dropping = Object.prototype.hasOwnProperty.call(DROP, b);
  if (binding && dropping) { problems.push(`"${b}" is in both bind and drop`); continue; }
  if (!binding && !dropping) { problems.push(`"${b}" is unclassified`); continue; }

  const disp = binding ? 'as-is' : 'unused';
  const role = binding ? BIND[b] : DROP[b];
  if (r[iDisp] !== disp || r[iRole] !== role) changed++;
  r[iDisp] = disp;
  r[iRole] = role;

  if (binding) {
    bound++;
    const g = GROUP_OF[b];
    perGroup[g] = (perGroup[g] || 0) + 1;
    if (roleOwner[role] && roleOwner[role] !== b) {
      problems.push(`role "${role}" is claimed by both "${roleOwner[role]}" and "${b}"`);
    }
    roleOwner[role] = b;
  } else dropped++;
}

// ---------------------------------------------------------------- invariants
if (!present.size) problems.push(`no manifest rows for sheet ${SHEET}`);

// A table entry with no sprite behind it is a typo — the kind that would otherwise surface much later
// as a mystery unbound row.
for (const b of [...Object.keys(BIND), ...Object.keys(DROP)]) {
  if (!present.has(b)) problems.push(`table lists "${b}", which has no sprite on ${SHEET}`);
}

// The reserved namespace, enforced rather than trusted. `player/` means one of the six playable
// classes; nothing on this sheet is the player, however much the upstream filenames suggest it.
for (const [b, role] of Object.entries(BIND)) {
  if (role.startsWith('player/')) {
    problems.push(`"${b}" -> "${role}": player/* is reserved for the six playable classes`);
  }
  if (!role.startsWith('mob/')) {
    problems.push(`"${b}" -> "${role}": NPC roles bind under mob/`);
  }
}

// One keeper per shop, no more and no less. The General Store's comes off another sheet, so it is
// looked up in the manifest instead of in this table.
const manifestRoles = new Set(rows.filter((r) => !(r[iDisp] || '').startsWith('unused')).map((r) => r[iRole]));
for (const shop of SHOPS) {
  const role = `mob/shopkeeper-${shop}`;
  const here = Object.entries(BIND).filter(([, v]) => v === role).map(([k]) => k);
  if (here.length > 1) {
    problems.push(`${here.length} sprites claim "${role}": ${here.join(', ')}`);
  } else if (!here.length) {
    // Not ours to bind — so it must already be in the manifest, or the town is short a counter.
    if (role !== OFF_SHEET_KEEPER.role) {
      problems.push(`no sprite bound to "${role}" — that shop has no keeper`);
    } else if (!manifestRoles.has(role)) {
      problems.push(`"${role}" is not bound anywhere in manifest.csv. It is owned by ` +
        `${OFF_SHEET_KEEPER.owner}; run \`node mobs.js --apply\` first.`);
    }
  }
}

// ---------------------------------------------------------------- report
const GROUP_LABEL = {
  keepers: 'shop keepers', civilians: 'civilians', guards: 'guards', adventurers: 'adventurers',
};
console.log(`npcs: the NPC pool on sheet ${SHEET} — ${present.size} sprites\n`);
console.log('group              sprites');
let tBind = 0;
for (const g of Object.keys(POOL)) {
  const n = Object.keys(POOL[g]).length;
  tBind += n;
  console.log(`${(GROUP_LABEL[g] || g).padEnd(18)} ${String(n).padStart(7)}`);
}
console.log(`${'bound'.padEnd(18)} ${String(tBind).padStart(7)}`);

// Group the drops by their reason class so the report says *why* 54 sprites are unused, not just that
// they are. Keyed on the reason's leading word, which is what the wording is designed to carry.
const CLASSES = [
  ['reserve', (v) => v.startsWith('(reserve')],
  ['-> MOBS pass', (v) => v === DEFERRED],
  ['modern prop', (v) => v.startsWith('(modern')],
  ['named character', (v) => v.startsWith('(named')],
  ['genre clash', (v) => v === GENRE],
  ['parked', (v) => v === PARKED],
];
console.log('\nunused             sprites');
let tDrop = 0;
for (const [label, test] of CLASSES) {
  const n = Object.values(DROP).filter(test).length;
  tDrop += n;
  console.log(`${label.padEnd(18)} ${String(n).padStart(7)}`);
}
console.log(`${'unused'.padEnd(18)} ${String(tDrop).padStart(7)}`);
if (tBind + tDrop !== Object.keys(BIND).length + Object.keys(DROP).length) {
  problems.push('a drop reason matches none of the report classes — the report would undercount');
}
console.log(`\nrows: ${bound} as-is + ${dropped} unused (${changed} changed from what is on disk)`);
console.log(`keeper for each shop: ${SHOPS.map((s) => {
  const b = Object.entries(BIND).find(([, v]) => v === `mob/shopkeeper-${s}`);
  return `${s}=${b ? b[0] : OFF_SHEET_KEEPER.role.replace('mob/shopkeeper-', '') + ' (Humanoid)'}`;
}).join('  ')}`);

// Deduped because the per-row checks see each base twice — the sheet is 2-frame — and a problem list
// that reports every fault twice halves how much of a bad run fits under the 40-line cap.
const unique = [...new Set(problems)];
if (unique.length) {
  console.error(`\n${unique.length} problem(s) — refusing to write:`);
  for (const p of unique.slice(0, 40)) console.error(`  ${p}`);
  if (unique.length > 40) console.error(`  ... and ${unique.length - 40} more`);
  process.exit(1);
}

// The sheet is 2-frame throughout, so row counts should be exactly twice the base counts. If that ever
// stops holding, the base-name stripping is wrong and the stamp is landing on the wrong rows.
if (bound !== tBind * 2 || dropped !== tDrop * 2) {
  console.error(`\nREFUSING: expected ${tBind * 2}/${tDrop * 2} rows for ${tBind}/${tDrop} bases, ` +
    `got ${bound}/${dropped} — frame handling is off.`);
  process.exit(1);
}

if (!APPLY) {
  console.log('\ndry run — pass --apply to write manifest.csv');
  process.exit(0);
}

const out = [lines[0], ...rows.map((r) => r.map(csv).join(','))].join('\n') + '\n';
fs.writeFileSync(MANIFEST, out);
console.log('\nmanifest.csv written');
console.log('next: node spritebake.js verify');
