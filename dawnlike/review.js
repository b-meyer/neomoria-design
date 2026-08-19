#!/usr/bin/env node
/*
 * review.js — build the sprite review page: every decision the pipeline has made, on one page.
 *
 *   node review.js        writes review.html next to this file, and prints a file:// URL
 *
 * Started life as the equipment recolor review and grew into the **universal viewer**. Six tabs, one per
 * content domain, matching the topic docs that own them:
 *
 *   player      RACES-CLASSES.md — the six class figures, each a 4x4 Commissions walk cycle
 *   equipment   EQUIPMENT.md + CONSUMABLES.md — gear ladders, then the no-tier pools
 *   mobs        MOBS.md — the bestiary by roster family, young stages paired with their adults
 *   scenes      GENERATION.md — one carved example floor per biome, town included, ordered by depth
 *   biomes      DUNGEON.md — the terrain pass by role category, plus the biome plan
 *   ui          UI.md — the GUI sheet: panel skins, gauges, bubbles, markers, buttons
 *
 * `scenes` is the only tab that is not a catalogue: it runs scenes.js, a compact implementation of the
 * GENERATION.md pipeline, so what it shows is generator output rather than an illustration of it.
 *
 * **Sections are thematic, never by disposition.** A reader wants "shields" and "potions", not "as-is"
 * and "baked" — how a sprite got here is a pipeline concern, surfaced as a tag on the row rather than as
 * the organising principle. The one exception is each tab's `Excluded` section, which is *about* the
 * disposition: it is the only place rejections are reviewable side by side, and a wrong reject is
 * invisible everywhere else.
 *
 * Every sprite is embedded as a data: URI, so the file is entirely self-contained — no server, no asset
 * paths, no build step. ~3 MB for the full set including the unbound pools. Renders in either theme.
 * The scenes are the one place a sprite is referenced rather than inlined: a scene repeats ~40 sprites
 * across ~500 cells, so each distinct tile becomes one background-image rule and the cells carry classes.
 *
 * Tracked (unlike the HTML it emits) because the page is regenerable but the CHOICES about how to
 * present it — which groups, in what order, with which note — are design decisions worth keeping.
 */
const fs = require("fs"), path = require("path");
const B = require(path.join(__dirname, "spritebake.js"));
const SC = require(path.join(__dirname, "scenes.js"));

const MANIFEST = path.join(__dirname, "manifest.csv");
const uri = (p) => "data:image/png;base64," + fs.readFileSync(p).toString("base64");
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
/**
 * The class notes are the one prose on this page authored with inline markdown, matching how the same
 * sentences read in RACES-CLASSES.md. Nothing converted them, so they rendered with literal `**` and
 * backticks. Escape first, then add the two tags — that keeps the note untrusted-safe.
 */
const inline = (s) => esc(s)
  .replace(/`([^`]+)`/g, "<code>$1</code>")
  .replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>");
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

const spec = B.readSpec();
const all = B.ladders(spec);

// ---------------------------------------------------------------- manifest
//
// Roles carry commas and parentheses, so the manifest has to be parsed as real CSV. A role's *note* —
// the ` (…)` tail on substitutes like `mob/soldier (also archers…)` — is split off so the name stays a
// clean key, and shown as a caption instead of being lost.
function parseLine(l) {
  const out = []; let cur = "", q = false;
  for (let i = 0; i < l.length; i++) {
    const ch = l[i];
    if (ch === '"') { if (q && l[i + 1] === '"') { cur += '"'; i++; } else q = !q; }
    else if (ch === "," && !q) { out.push(cur); cur = ""; } else cur += ch;
  }
  out.push(cur); return out;
}

const lines = fs.readFileSync(MANIFEST, "utf8").trim().split(/\r?\n/);
const head = parseLine(lines[0]);
const IX = { new: head.indexOf("new"), sheet: head.indexOf("sheet"), origin: head.indexOf("origin"),
  disp: head.indexOf("disposition"), role: head.indexOf("role") };

/** One entry per SPRITE (not per frame): {name, sheet, disp, role, note, frames:[paths]} */
const sprites = new Map();
for (const l of lines.slice(1)) {
  const c = parseLine(l);
  const file = c[IX.new], sheet = c[IX.sheet];
  const base = file.replace(new RegExp("^" + sheet + "_"), "").replace(/\.png$/, "").replace(/_\d+$/, "");
  const key = sheet + "_" + base;
  const m = /^([^(]*?)\s*(\(.*\))?$/.exec(c[IX.role] || "");
  const e = sprites.get(key) || {
    name: base, sheet, key, disp: c[IX.disp], origin: (IX.origin >= 0 && c[IX.origin]) || "atlas",
    role: (m && m[1] || "").trim(), note: (m && m[2] || "").replace(/^\(|\)$/g, ""),
    frames: [],
  };
  // **One rule for every sprite with a manifest row**: `origin` says whose pixels these are, and that is
  // the same question as which directory holds them — `atlas` -> named/, `edit` -> generated/. It does not
  // depend on disposition, which is what the old rule got wrong: a ladder base is `recolor`, not `unused`,
  // so it was sent to a shipping directory it deliberately never lived in, and 68 entries resolved to
  // nothing. Baked tier outputs have no row at all and are handled where they are drawn.
  const p = path.join(e.origin === "edit" ? B.GENERATED : B.NAMED, file);
  if (fs.existsSync(p)) e.frames.push(p);
  sprites.set(key, e);
}
for (const e of sprites.values()) e.frames.sort();

const list = [...sprites.values()];
const prefixOf = (e) => e.role.split("/")[0] || "";
const roleName = (e) => e.role.split("/").slice(1).join("/") || e.name;

const CREATURE = ["Rodent", "Pest", "Slime", "Plant", "Dog", "Cat", "Quadruped", "Avian",
  "Aquatic", "Humanoid", "Misc", "Elemental", "Undead", "Demon", "Reptile"];

/** Bound sprites whose role sits under a prefix, e.g. `consumable`. */
const byPrefix = (p) => list.filter((e) => e.disp === "as-is" && prefixOf(e) === p)
  .sort((a, b) => roleName(a).localeCompare(roleName(b)));

/** Unstamped sprites on given sheets — the pool a future pass picks from (no role, no reason). */
const unbound = (sheets) => list
  .filter((e) => sheets.includes(e.sheet) && e.disp === "unused" && !e.note && e.frames.length)
  .sort((a, b) => a.sheet.localeCompare(b.sheet) || a.name.localeCompare(b.name));

/** Deliberate exclusions on given sheets — each carries the reason it was rejected. */
const rejected = (sheets) => list
  .filter((e) => sheets.includes(e.sheet) && e.disp === "unused" && e.note && e.frames.length)
  .sort((a, b) => a.sheet.localeCompare(b.sheet) || a.name.localeCompare(b.name));

const youngOf = new Map();
for (const e of list) if (prefixOf(e) === "mob-young") youngOf.set(e.sheet + "_" + e.role.split("/")[1], e);

// ---------------------------------------------------------------- cells
//
// Two frames per sprite is the tileset's universal convention, and Godot animates tiles natively off it,
// so the viewer animates too — both frames stacked, the second revealed on a step timer. The `animate`
// control toggles it; static shows frame 0 alone.
function frames(e, cap) {
  if (!e || !e.frames.length) return "";
  const imgs = e.frames.map((p, i) =>
    `<img class="f${i}" src="${uri(p)}" alt="${esc(e.name)}" decoding="async" />`).join("");
  return `<figure class="cell"><span class="fr${e.frames.length > 1 ? " two" : ""}">${imgs}</span>${
    cap ? `<figcaption>${esc(cap)}</figcaption>` : ""}</figure>`;
}

/** One gallery tile. `young` draws the pair young → adult; `out` dims and strikes a rejection. */
function tile(e, o) {
  o = o || {};
  const strip = o.young ? frames(o.young, "young") + frames(e, "adult") : frames(e, "");
  if (!strip) return "";
  const label = o.byRole ? roleName(e) : e.name;
  return `<div class="tile${o.out ? " out" : ""}" data-n="${
    esc([e.name, e.sheet, e.role, e.note].join(" "))}">
    <div class="tstrip">${strip}</div>
    <p class="tname">${esc(label)}</p>
    ${e.note ? `<p class="tnote">${esc(e.note)}</p>` : ""}
    ${o.sheetTag ? `<p class="tnote sheet">${esc(e.sheet)}</p>` : ""}
  </div>`;
}

// ---------------------------------------------------------------- player figures
//
// The class figures are the one place the generic base-stripping is wrong. A facing's **four-frame walk
// cycle** is written `-e_0`, `-e_1`, `-e2`, `-e3` — two frames underscored and two not, an inconsistency
// RACES-CLASSES.md documents in its own naming note — so stripping `_\d+` splits one cycle into three
// separate "sprites". They are grouped explicitly here instead: 4 facings × 4 frames = the 16 cells.
const FACINGS = [["s", "front"], ["n", "back"], ["e", "right"], ["w", "left"]];

/** The six playable classes. `sheet` is the art they use; five are stock, the Priest is ours. */
const CLASSES = [
  ["Warrior", "Warrior", "warrior", "Ships as drawn. The only class with a separate `Clothes Back` layer in the authoring art."],
  ["Mage", "Mage", "mage", "Ships as drawn. Its face is an undrawn black void inside the cowl, which is why the Priest could not simply be recoloured off it — something had to replace the head."],
  ["Paladin", "Paladin", "paladin", "Ships as drawn."],
  ["Rogue", "Rogue", "rogue", "Ships as drawn."],
  ["Ranger", "Engineer", "engineer", "The `Engineer` figure stands in, accepted as-is. It reads as a tinkerer rather than an archer; an earth-tone/quiver recolor is a possible follow-up, explicitly not done."],
  ["Priest", "Priest", "priest", "**The one class figure we authored** — `Mage` body, `Template`'s head grafted over the cowl, black cassock, and the red tome the Mage already holds grown into a gold pectoral cross. Black is the one robe colour that works: a warm robe would need four of DB16's five warm tones, leaving nothing for a face. The collar and hem are the Mage's own `#dfefd7`, left out of the repaint."],
];

/** One facing's walk cycle as a single animated cell — four frames, in cycle order. */
function walk(sheet, cls, facing, cap) {
  const names = [`${cls}-${facing}_0`, `${cls}-${facing}_1`, `${cls}-${facing}2`, `${cls}-${facing}3`];
  // resolve rather than assume named/: the Priest's cells are ours, so they live in generated/
  const ps = names.map((n) => B.resolve(`${sheet}_${n}`)).filter(Boolean);
  if (!ps.length) return "";
  const imgs = ps.map((p, i) =>
    `<img class="f${i}" style="--i:${i}" src="${uri(p)}" alt="${esc(cls)} ${esc(facing)}"
      decoding="async" />`).join("");
  return `<figure class="cell"><span class="fr n${ps.length}">${imgs}</span>
    <figcaption>${esc(cap)}</figcaption></figure>`;
}

function classSection(label, sheet, cls, note, pending) {
  const cells = FACINGS.map(([f, cap]) => walk(sheet, cls, f, cap)).join("");
  if (!cells) return "";
  return `<section id="s-class-${slug(label)}">
    <div class="shead"><h2>${label}${pending ? ' <span class="tag t-single">pending</span>' : ""}</h2>
      <p>${inline(note)}</p>
      <span class="count">${sheet}.png &middot; ${pending ? "recolor source" : "16 cells"}</span></div>
    <div class="strip walk" data-n="${esc(label + " " + sheet + " " + cls)}">${cells}</div>
  </section>`;
}

function gal(title, note, tiles, countLabel) {
  const t = tiles.filter(Boolean);
  if (!t.length) return "";
  return `<section id="s-${slug(title)}">
    <div class="shead"><h2>${esc(title)}</h2>${note ? `<p>${esc(note)}</p>` : ""}
      <span class="count">${t.length} ${countLabel || "sprites"}</span></div>
    <div class="gal">${t.join("")}</div>
  </section>`;
}

// ---------------------------------------------------------------- equipment ladder rows

const GROUPS = [
  { id: "wm", title: "Weapons — metal ladder",
    note: "Blades and heads ride the ladder; hafts, grips and pommel gems stay out of the colour list and pass through, stepped one shade darker so the head reads first.",
    test: (g) => g.ramp === "metal" && /^(ShortWep|MedWep|LongWep|Ammo)_/.test(g.family) },
  { id: "ww", title: "Weapons — wood ladder",
    note: "Seven sprites ride this one — bows, crossbows, the club, the stave and the branch. Each tier leaves brown in a different direction, since DB16 holds only three browns.",
    // Shields are excluded explicitly: the wooden one rides the wood ladder and would otherwise be
    // caught here, splitting the three shield classes across two sections.
    test: (g) => g.ramp === "wood" && !/^Shield_/.test(g.family) },
  { id: "ba", title: "Body armour",
    note: "Mail, scale and plate each recolour one base across all five tiers. Cloth and leather draw a different base per tier — a cloak, a robe, a hauberk — and leather's are hand-tuned rather than ramped, because that base art is already good and a ladder would repaint over it.",
    test: (g) => /^Armor_/.test(g.family) },
  { id: "sh", title: "Shields",
    note: "Three classes by material — leather light, wooden medium, metal heavy — five tiers each, riding ladders that already exist. The wooden shield keeps its iron boss and rim at every tier: fittings, not shield body, so its tones are pinned off the stops that land in the rim's greys.",
    test: (g) => /^Shield_/.test(g.family) },
  { id: "hf", title: "Head, hands & feet",
    note: "Each piece follows its body family's own ladder, so a linen cap and a linen robe resolve to the same palette. Leather's three are speckled at the padded and studded tiers only — the two tiers whose body is speckled too.",
    test: (g) => /^(Hat|Glove|Boot)_/.test(g.family) },
  { id: "li", title: "Light",
    note: "Seven items making one ladder, ordered by fuel: a consumable torch at the bottom, five refillable lanterns, and the Magic Lamp on top — the one that never needs filling. Only the lanterns are a material ladder — and it needed a pixel edit first. The stock sprite draws its hood and reservoir in the same warm tones as the flame between them, so a recolor moved both or neither and every tier came out gold. Repainting the fittings into greys splits 49px of brass from 13px of fire; the fire is then fixed, so a shadowsteel lantern is a dark frame around the same flame, not a dark flame.",
    test: (g) => /^Light_/.test(g.family),
    countLabel: "items",
    extraCount: 2,
    // Torch and lamp carry no ladder, so they never appear as spec rows — rendered here by hand,
    // and placed either side of the lanterns so the section reads bottom-to-top like the slot does.
    before: () =>
      solo("Light_torch.png", "Torch", "Decor_candle_0 (edit)",
        "Bottom of the light ladder. The Light sheet has no torch — its candles are drawn lying diagonally and read as dropped, not held. This is Decor's wall candle with the stone bracket stripped and the shaft redrawn down the tile."),
    after: () =>
      solo("Light_lamp.png", "Magic Lamp", "Light_lamp (as-is)",
        "Top of the light ladder — the one that never needs filling. Shipped as-is. The sheet's own magic-lamp sprite is this same lamp under a sparkle burst; the effect belongs on the tile, not baked into an inventory icon.") },
];

/** A final with no ladder above it: one cell, no tier strip, the note in place of colour chips. */
function solo(file, title, from, note) {
  return `<article class="row" data-n="${esc(title + " " + from)}">
    <header class="id">
      <h3>${esc(title)}</h3>
      <p class="tags"><span class="tag t-single">no ladder</span></p>
      <p class="from">from <code>${esc(from)}</code></p>
    </header>
    <div class="strip"><figure class="cell"><span class="fr"><img class="f0" src="${uri(B.resolve(file.replace(/.png$/, "")))}"
      alt="${esc(file)}" decoding="async" /></span><figcaption>final</figcaption></figure></div>
    <div class="mats"><span class="mlabel">note</span><span class="chip"><code>${esc(note)}</code></span></div>
  </article>`;
}

function rowHtml(g) {
  const cells = g.tiers.map((t) => {
    const p = path.join(B.GENERATED, t.file);
    if (!fs.existsSync(p)) return "";
    return `<figure class="cell"><span class="fr"><img class="f0" src="${uri(p)}" alt="${esc(t.file)}"
      decoding="async" /></span><figcaption>${esc(t.tier)}</figcaption></figure>`;
  }).join("");

  const bases = [...new Set(g.tiers.map((t) => t.base))];
  const baseImgs = bases.map((b) => {
    const s = B.resolve(b);
    return s ? `<figure class="cell base"><span class="fr"><img class="f0" src="${uri(s)}" alt="${esc(b)}"
      decoding="async" /></span><figcaption>base</figcaption></figure>` : "";
  }).join("");

  const seen = new Set(); const chips = [];
  for (const t of g.tiers) {
    for (const c of t.row.colors) {
      const label = c.to ? `${c.hex} → ${c.to}` : c.hex + (c.stop != null ? "@" + c.stop : "");
      if (seen.has(label)) continue; seen.add(label);
      chips.push(c.to
        ? `<span class="chip pair"><i style="--c:${c.hex}"></i><i style="--c:${c.to}"></i><code>${esc(label)}</code></span>`
        : `<span class="chip"><i style="--c:${c.hex}"></i><code>${esc(label)}</code></span>`);
    }
  }

  // One tag per ladder, not one per tier: a family written as five `cloth:<tier>` rows is still just
  // cloth. `single` rows are folded in as a "hand-tuned" marker rather than a second ladder name.
  const specRamps = [...new Set(g.tiers.map((t) => (t.row.ramp || "").split(":")[0]))];
  const family = g.ramp || specRamps.find((r) => r !== "single") || "single";
  const tags = [`<span class="tag t-${esc(family)}">${esc(family)}</span>`];
  if (specRamps.includes("single")) tags.push(`<span class="tag t-single">hand-tuned</span>`);
  return `<article class="row" data-n="${esc(g.family + " " + bases.join(" "))}">
    <header class="id">
      <h3>${esc(g.family)}</h3>
      <p class="tags">${tags.join(" ")}</p>
      <p class="from">${bases.length > 1 ? bases.length + " bases: " : "from "}<code>${esc(bases.join(", "))}</code></p>
    </header>
    <div class="strip">${baseImgs}<span class="sep"></span>${cells}</div>
    <div class="mats"><span class="mlabel">material</span>${chips.join("")}</div>
  </article>`;
}

const usedFam = new Set();
function ladderSection(grp) {
  const rows = all.filter((g) => !usedFam.has(g.family) && grp.test(g));
  rows.forEach((g) => usedFam.add(g.family));
  if (!rows.length && !grp.before && !grp.after) return "";
  return `<section id="s-${grp.id}">
    <div class="shead"><h2>${esc(grp.title)}</h2><p>${esc(grp.note)}</p>
      <span class="count">${rows.length + (grp.extraCount || 0)} ${grp.countLabel || "ladders"}</span></div>
    ${grp.before ? grp.before() : ""}${rows.map(rowHtml).join("")}${grp.after ? grp.after() : ""}
  </section>`;
}

// ---------------------------------------------------------------- tabs
//
// Sheet groupings per tab. A sheet belongs where its content belongs *in the game*, not where DawnLike
// filed it: `Door`/`Chest`/`Trap` are dungeon furniture and sit under biomes; `Flesh` is gore and sits
// with the bestiary; `Money`/`Tool`/`Music` are carryables and sit with equipment.
const TERRAIN = ["Wall", "Floor", "Tree", "Hill", "Pit", "Ground", "Tile", "Fence", "Rock", "Ore",
  "Map", "Decor", "Door", "Chest", "Trap"];
const GEAR = ["ShortWep", "MedWep", "LongWep", "Ammo", "Armor", "Shield", "Hat", "Glove", "Boot",
  "Light", "Ring", "Amulet", "Wand", "Book", "Potion", "Scroll", "Food", "Money", "Tool", "Music"];
const UISHEETS = ["GUI", "Icons"];
const PLAYER = ["Player", "Engineer", "Mage", "Paladin", "Rogue", "Template", "Warrior"];

// Sheets → the roster families in MOBS.md, so the bestiary reads in its own terms rather than the
// tileset's. Several families span sheets (Beasts is three), which is why this mapping exists instead
// of one section per sheet.
const FAMILY = [
  ["Vermin", ["Rodent", "Pest"], "Early fodder, disease and poison — the classic breeders."],
  ["Oozes & molds", ["Slime"], "Stationary creeping blobs; the molds live here too, not on Plant."],
  ["Fungal", ["Plant"], "Spore hazards plus the elemental-fern life cycle (spore → sprout → adult)."],
  ["Beasts", ["Dog", "Cat", "Quadruped"], "Pack hunters, pouncers and chargers. All three elemental hounds are as-is — cogdog is the shock one."],
  ["Birds", ["Avian"], "Erratic flyers. The sheet is mostly waterfowl outside the roster, so it drops hardest."],
  ["Reptiles & Dragons", ["Reptile"], "The 10 damage-type dragons ride the young/adult stage model — one mob each, not twenty. Holds the Platino easter egg."],
  ["Aquatic", ["Aquatic"], "Signature family of the Flooded Deeps branch. Frogs live here, not on Reptile."],
  ["People & Humanoids", ["Humanoid"], "The widest family — every archetype. Kobolds are on Misc."],
  ["Aberrations", ["Misc"], "Gimmick threats. Floating eyes, mimics and gas spores are on Elemental, not here."],
  ["Elementals & Constructs", ["Elemental"], "Elemental damage and the golem material ladder, plus the aberrations Misc doesn't hold."],
  ["Undead", ["Undead"], "Necrotic, drain and disease. Binds near-whole — the roster's race/size ranks are how the sheet spends its columns."],
  ["Demons", ["Demon"], "Fire-themed fiends, the demon-lord pantheon, and the Balor."],
];

// The biome ladder from DUNGEON.md. Nothing here is bound yet — this is the plan the terrain pass will
// execute, kept beside the pool so the two can be read against each other.
const BIOMES = [
  ["Worked Upper Mines", "1–8", "wood + cut-stone/brick walls · worked-stone floor · Ore veins · torch/cart/shelf Decor"],
  ["Raw Caverns", "6–16", "cracked + vine/natural walls · cave floor · Pit water/chasm"],
  ["↳ Overgrown (sub-biome)", "inside 6–16", "its host's walls and floor, with the two cavern fungi over the top"],
  ["Crypts / Catacombs", "14–28", "brick + darkened + smooth walls · tomb floor · bones/statues/candles/jars Decor · Tile altars"],
  ["↳ The Flooded Deeps (sub-biome)", "inside 14–28", "blue + brick walls · tiled floor · Pit water + Ground water-edges"],
  ["The Ruined Deeps", "26–40", "crystal + cracked walls · ruined/tiled floor · broken-furniture Decor"],
  ["↳ Frozen pocket (sub-biome)", "inside 26–40", "ice + snow walls · tiled floor at its cyan morning step · ice fences, chests and scatter"],
  ["The Infernal Descent", "38–50", "darkened + crystal walls (red recolor) · scorched floor · Pit lava"],
];

function biomePlan() {
  return `<section id="s-biome-plan">
      <div class="shead"><h2>The biome ladder — planned</h2>
      <p>Five mainline biomes with deliberately overlapping depth ranges, plus three sub-biomes hanging off
      them. The overlap is not a per-floor blend: it is the range the run draws its single transition depth
      from, so the architecture changes over once and the <i>roster</i> is what cross-fades. A sub-biome is a
      floor you opt into at a second, distinct stair. Each names the DawnLike sheets it draws on; none of it
      is bound yet.</p>
      <span class="count">${BIOMES.length} biomes</span></div>
    <table class="plan"><thead><tr><th>Biome</th><th>~DL</th><th>Walls / floor / decor</th></tr></thead>
    <tbody>${BIOMES.map(([n, dl, s]) =>
      `<tr><th>${esc(n)}</th><td class="dl">${esc(dl)}</td><td>${esc(s)}</td></tr>`).join("")}</tbody></table>
  </section>`;
}

const TABS = [];

// --- player ----------------------------------------------------------------
// First tab because it is the sprite the player looks at for the whole run. Six classes and nothing
// else: the `Player` sheet's 154 race×class map avatars are *not* the player's art (MOBS.md frees them
// for NPC/townsfolk use), so they live on the Mobs tab instead.
{
  const secs = CLASSES.map(([label, sheet, cls, note]) => classSection(label, sheet, cls, note, false));
  TABS.push({ id: "player", label: "Player", secs,
    lede: `The in-map avatar, one section per playable class. Each is a <b>64×64 Commissions figure</b> —
      4 facings × a 4-frame walk cycle — and every cell here is one frame of that cycle, animated in
      order rather than flipped as a pair. The figure carries <b>class only</b>: never gear, never race
      (gear reads through its inventory icon and the HUD; race is a labelled choice). Five ship as drawn
      and the <b>Priest is built from the Mage</b> — the project's only authored figure. Facing is
      cosmetic; combat is facing-agnostic.` });
}

// --- equipment -------------------------------------------------------------
{
  const rej = rejected(GEAR);
  const secs = [
    ladderSection(GROUPS[0]), ladderSection(GROUPS[1]), ladderSection(GROUPS[2]),
    ladderSection(GROUPS[3]), ladderSection(GROUPS[4]), ladderSection(GROUPS[5]),
    gal("Tomes & wands", "The no-tier weapon slots: a randomized appearance per run instead of a material ladder, so the icon says which unidentified thing you found, not how good it is.", byPrefix("weapon").map((e) => tile(e, { byRole: true })), "sprites"),
    gal("Rings & amulets", "Also no-tier and randomized, plus the named uniques. An amulet's look tells you nothing about its power until it is identified.", byPrefix("accessory").map((e) => tile(e, { byRole: true })), "sprites"),
    gal("Ammunition", "The one slot that gets neither a tier ladder nor a randomized appearance: six mechanically different arrows share the slot, so the icon has to say which of the six.", byPrefix("offhand").map((e) => tile(e, { byRole: true })), "sprites"),
    gal("Unique armour", "Named pieces outside the material ladders — one per body family.", byPrefix("armor").map((e) => tile(e, { byRole: true })), "sprites"),
    gal("Potions, scrolls & food", "The appearance pools: colours and designs reserved per item class so an unidentified potion looks consistent within a run and different between runs.", byPrefix("consumable").map((e) => tile(e, { byRole: true })), "sprites"),
    gal("Loot, tools & instruments", "Unbound — gold piles, tools and instruments that no item record claims yet.", unbound(["Money", "Tool", "Music"]).map((e) => tile(e, { sheetTag: true })), "unbound"),
    gal("Excluded — and why", "", rej.map((e) => tile(e, { out: true, sheetTag: true })), "excluded"),
  ];
  TABS.push({ id: "equipment", label: "Equipment", secs,
    lede: `The only art in the game that is <b>recolored</b> rather than used as drawn. Six ladder
      sections come first — base sprite at the left, then its five material tiers — followed by the
      slots that deliberately have <b>no</b> ladder because their look is randomized per run.` });
}

// --- mobs ------------------------------------------------------------------
{
  const mobs = list.filter((e) => prefixOf(e) === "mob");
  const secs = FAMILY.map(([title, sheets, note]) => gal(title, note,
    mobs.filter((e) => sheets.includes(e.sheet))
      .sort((a, b) => a.name.localeCompare(b.name))
      .map((e) => tile(e, { young: youngOf.get(e.sheet + "_" + e.name) })), "mobs"));
  secs.push(gal("NPC & townsfolk pool", "Unbound — the `Player` sheet's map-style race×class avatars. These are *not* the player's art (that is the Commissions figure on the Player tab), which frees all 154 of them for townsfolk and NPCs.",
    unbound(["Player"]).map((e) => tile(e)), "unbound"));
  secs.push(gal("Corpses & gore", "Unbound — the Flesh sheet, which no mob record claims yet.",
    unbound(["Flesh"]).map((e) => tile(e)), "unbound"));
  secs.push(gal("Excluded — and why", "", rejected(CREATURE).map((e) => tile(e, { out: true, sheetTag: true })), "excluded"));
  const yc = list.filter((e) => prefixOf(e) === "mob-young").length;
  TABS.push({ id: "mobs", label: "Mobs", secs, count: mobs.length,
    lede: `${mobs.length} creatures across 15 sheets, every one used <b>as drawn</b> — no mob recolors,
      no mob edits. ${yc} carry a <b>young stage</b>, drawn to the left of its adult: one mob whose
      sprite matures as you descend, not two creatures. The 10 damage-type dragons ride that same model.` });
}

// --- scenes ----------------------------------------------------------------
//
// A **full level** per biome and sub-biome, town included, ordered by depth — sized by GENERATION.md's own
// depth formula at the depth each biome is shown at, and populated by its own Stage-7 counts. So what is on
// screen is generator output at real scale, not a sample of it. Nothing simulates: a level is a still.
//
// **Canvas, not DOM.** Nine full levels are ~36,000 cells; as elements that is tens of thousands of nodes and
// markup, and pan/zoom over it crawls. Instead each level ships as a **tilemap of integer ids** against a
// shared atlas of data: URIs, and the page paints it into two offscreen canvases (frame 0 and frame 1)
// once on selection. Pan and zoom are then a single `drawImage` transform, and animation is a source
// swap. The payload comes out *smaller* than the markup it replaces.
let sceneData = "";
{
  const built = SC.build(list);
  if (built.missing.length) {
    console.warn("scenes.js: " + built.missing.length + " role(s) not in the ledger — "
      + built.missing.join(", "));
  }
  // A last-resort variant renders a plausible wrong tile, which is the one failure a page meant to be
  // looked at will not show you. Both lists should stay empty.
  for (const f of built.fallbacks) console.warn("scenes.js: fell back — " + f);
  for (const w of SC.verify(built)) console.warn("scenes.js: " + w);

  // One id per distinct sprite path, shared across every level, carrying its name alongside. The name
  // table is what lets the hover inspector work with **no per-cell storage at all**: a cell already
  // holds its tile ids, so the label is a lookup rather than 40,000 duplicated strings.
  const atlas = new Map();
  const names = [];
  const tid = (e, frame) => {
    const p = e.frames[Math.min(frame, e.frames.length - 1)];
    if (!atlas.has(p)) { atlas.set(p, atlas.size); names.push((e.role ? e.role + " · " : "") + e.name); }
    return atlas.get(p);
  };

  const levels = built.map((s) => {
    // Frame 0 in full; frame 1 only where it differs. Most of a level never animates, so storing the
    // second frame densely would double the payload to describe cells that are identical.
    const f0 = [], anim = [];
    s.cells.forEach((stack, i) => {
      const a = stack.map((e) => tid(e, 0));
      const b = stack.map((e) => tid(e, 1));
      f0.push(a);
      if (b.some((v, k) => v !== a[k])) anim.push([i, b]);
    });
    return { id: s.id, title: s.title, dl: s.dl, mode: s.mode, note: s.note,
      w: s.w, h: s.h, families: s.families, f0, anim };
  });

  sceneData = "const ATLAS=" + JSON.stringify([...atlas.keys()].map(uri))
    + ";\nconst NAMES=" + JSON.stringify(names)
    + ";\nconst LEVELS=" + JSON.stringify(levels) + ";";

  const picker = levels.map((s, i) =>
    `<button class="pick" data-level="${i}"${i ? "" : ' aria-pressed="true"'}>${esc(s.title)}</button>`).join("");

  TABS.push({ id: "scenes", label: "Scenes", count: levels.length,
    secs: [`<section id="s-levels">
      <div class="picker">${picker}</div>
      <div class="shead"><h2 id="lvTitle"></h2><p id="lvNote"></p>
        <span class="count" id="lvMeta"></span></div>
      <div class="view" id="lvView"><canvas id="lvCanvas"></canvas></div>
      <div class="viewbar">
        <button data-zoom="fit">fit</button>
        <button data-zoom="1">1&times;</button>
        <button data-zoom="2">2&times;</button>
        <button data-zoom="4">4&times;</button>
        <span class="hint">drag to pan &middot; wheel to zoom</span>
        <code id="lvInspect"></code>
      </div>
      <p class="fams" id="lvFams"></p>
    </section>`],
    lede: `A <b>full level per biome and sub-biome</b>, ordered by depth, town first — sized by the depth
      formula and populated by the same Stage-7 counts the design specifies, so this exercises the generator
      rather than illustrating it. Where a level's down-stair leads to a different biome, look for the
      <b>transition room</b>: it wears the destination's floor, lighting step and decor.
      <b>Drag to pan, wheel to zoom</b>, and hover any cell to name the sprite under the pointer. They are <b>stills</b>: no turns, no FOV, no pathing. The <b>frames</b> control still
      applies — the level is painted twice and animating swaps between the two.` });
}

// --- biomes ----------------------------------------------------------------
//
// Terrain is grouped by **role category** (wall / floor / pit / …) rather than by source sheet, because
// the sheet is a packaging detail and the category is what a level actually assembles from. Within a
// category the tiles are labelled by family, so a coherent tile set reads as a run of one name.
{
  const CATS = [
    ["wall", "Walls", "12 themes, each a complete 13-variant peering set at 4 light levels. The lighting steps are the FOV model's art: dim and dark for remembered-but-unlit, bright and lit for visible."],
    ["floor", "Floors", "7 materials × 4 lighting × a full 16-case compass peering set. `grass` and `plowed` are the town's."],
    ["pit", "Pits & pools", "Liquid and chasm in three surrounds (brick / metal / stone), plus acid, lava and the turbulent pool."],
    ["tile", "Hazard & light tiles", "Water, lava, acid and ice hazards, plus the six-step brightness ramp that pairs with the walls' four."],
    ["stairs", "Stairs & ladders", "The only strictly load-bearing tiles in the game — every floor needs a way down."],
    ["door", "Doors", "Four materials × closed / open / locked / fortified / broken, front and side."],
    ["portal", "Portals", "Stone, gold, heavenly and infernal — the deep-level and vault exits."],
    ["trap", "Traps", "Covers every Umoria trap type and then some, including the animated machinery."],
    ["ore", "Ore veins", "Environmental Mines flavour only — there is no mining mechanic."],
    ["fence", "Fences", "Ice, metal and stone, 11 peering variants each."],
    ["container", "Containers", "Chests, barrels, kegs, safes and bags. `container/chest` doubles as the mimic's disguise."],
    ["rubble", "Rubble", "Boulders, pebbles and piles — cave-in and scatter dressing."],
    ["decor", "Decor & furnishing", "The widest sheet, grouped by what a room uses it for: crypt dressing, light fixtures, furniture, vessels."],
    ["sign", "Town signs", "The five shops plus ambience — the surface hub's shopfronts."],
    ["ground", "Ground scatter", "Detail strewn over a floor rather than a tile set of its own. Keyed by form, since `blue-flowers` and `blue-pool` share only a colour."],
    ["flora", "Flora", "The two cavern fungi for the Overgrown sub-biome, and oak/pine for the town."],
  ];
  const secs = [biomePlan()];
  let n = 0;
  for (const [prefix, title, note] of CATS) {
    const es = list.filter((e) => e.disp === "as-is" && prefixOf(e) === prefix)
      .sort((a, b) => a.role.localeCompare(b.role) || a.name.localeCompare(b.name));
    n += es.length;
    // Labelled by sprite name, not by role: a role here covers up to 52 tiles (4 lighting × 13 peering)
    // and every one of them would read `acid`. The filename is what says *which* — `bright-acid-wall-center`
    // — so it is the only label that makes the section reviewable.
    secs.push(gal(title, note, es.map((e) => tile(e)), "sprites"));
  }
  secs.push(gal("Excluded — and why", "", rejected(TERRAIN).map((e) => tile(e, { out: true, sheetTag: true })), "excluded"));
  TABS.push({ id: "biomes", label: "Biomes", secs, count: n,
    lede: `<b>${n} sprites bound</b> across the terrain and dungeon-feature sheets — and the reason that
      was tractable is that the unit of decision is a <b>family, not a sprite</b>: every sheet encodes
      family + variant in its filenames, so it came down to ~224 family calls. <b>Lighting</b> and
      <b>peering</b> are variant axes, not roles. Which biome draws on which family is
      <b>placement</b>, and lives in DUNGEON.md's biome table — a family serves several biomes.` });
}

// --- ui --------------------------------------------------------------------
{
  // `as-is+recolor` as well as `as-is`: the ten `gray-black` pieces ship AND base the two
  // quality-ladder frames, so a strict `as-is` filter would hide the neutral frame itself.
  const ui = list
    .filter((e) => UISHEETS.includes(e.sheet) && /^as-is/.test(e.disp))
    .sort((a, b) => roleName(a).localeCompare(roleName(b)) || a.name.localeCompare(b.name));
  const has = (re) => ui.filter((e) => re.test(roleName(e)));

  // Grouped by family rather than by sheet, because the sheet boundary is meaningless here: four of
  // the nine `Icons` sprites are utility buttons and belong beside the GUI ones.
  // Notes are escaped by gal(), so they are plain prose — only the tab lede takes markup.
  const GROUPS = [
    [/^panel-/, "Panel skins", "Ten skins, ten pieces each, all fully opaque — these are backgrounds. Named <border>-<fill>, and every one that ships ends in -black: an opaque near-black interior, not a cut-out. The eight bright-filled palettes are excluded, since nothing in a dark UI is a bright box. A StyleBoxTexture wants one 48x48 texture, so the packer lays each skin's nine pieces out as a contiguous 3x3 block and the region over it is the nine-patch."],
    [/^gauge-/, "Vitals gauges", "A bar is frame-left + N x frame-center + frame-right — a nine-patch collapsed to one dimension. Five fill colours cover HP, MP, SP and both Hardcore clocks."],
    [/^bubble-|^prompt-/, "Bubbles & prompts", "Speech balloons, so they read as 'this creature is in state X' — the examine channel, not a second in-world overlay. bubble-blank is the empty balloon the other twelve are built on."],
    [/^marker-/, "Markers", "Free-floating annotations. marker-passive and marker-companion answer things the design tracks and had no art for; the two arrows are the only art 'drained' has."],
    [/^arrow-/, "D-pad arrows", "The right-thumb d-pad, and the same four that highlight for directional-AoE aim. Aim is four-cardinal by decision, so four is exactly right."],
    [/^button-|^badge-|^query-/, "Buttons, badges & queries", "Four of the nine Icons sprites are precisely the four top-edge utility buttons. Note the inconsistency: rest and run arrive with their own frame, inventory and waystone do not."],
  ];
  const secs = [];
  for (const [re, title, note] of GROUPS) {
    const es = has(re);
    if (es.length) secs.push(gal(title, note, es.map((e) => tile(e)), "sprites"));
  }
  secs.push(gal("Excluded — and why", "", rejected(UISHEETS).map((e) => tile(e, { out: true, sheetTag: true })), "excluded"));

  TABS.push({ id: "ui", label: "UI", secs, count: ui.length,
    lede: `The interface half of the tileset, bound under <b>ui/*</b>. It is the one group whose art
      divides by <b>alpha</b> rather than by subject: the opaque panel pieces are backgrounds and reach
      the game as <b>Godot nine-patches</b> — laid out as contiguous 3x3 blocks in the packed sheet —
      while the transparent overlays are ordinary cells. That split is read from <b>tRNS</b>, not
      decided: an opaque HUD icon would draw a black box and a transparent panel would let the play
      area through the menu, and neither shows in a diff.` });
}

// ---------------------------------------------------------------- page
const rampBlock = Object.entries(B.RAMPS).map(([name, r]) => `
  <div class="ramp">
    <h3>${esc(name)}</h3>
    <table><tbody>${r.tiers.map((t) => `<tr><th>${esc(t)}</th>${
      r.stops[t].map((c) => `<td title="${esc(c)}"><i style="--c:${c}"></i></td>`).join("")
    }</tr>`).join("")}</tbody></table>
  </div>`).join("");

const db16 = [...B.DB16].map((c) => `<span class="sw" title="${esc(c)}" style="--c:${c}"></span>`).join("");
// "What ships" is a query, not a folder — `spritebake.js list` prints the same set, and `verify` walks it,
// so the page cannot disagree with the pipeline about it.
const finals = B.ships().size;
const bound = list.filter((e) => e.disp !== "unused").length;
const unstamped = list.filter((e) => e.disp === "unused" && !e.note).length;
const excluded = list.filter((e) => e.disp === "unused" && e.note).length;
const outCount = all.reduce((n, g) => n + g.tiers.length, 0);

const nav = TABS.map((t, i) =>
  `<button role="tab" data-tab="${t.id}" aria-selected="${i === 0}"
    aria-controls="tab-${t.id}">${esc(t.label)}</button>`).join("");

const panels = TABS.map((t, i) => `<div class="tabp" id="tab-${t.id}" role="tabpanel" ${i ? "hidden" : ""}>
  <p class="tlede">${t.lede}</p>
  ${t.secs.filter(Boolean).join("")}
  <p class="nohit" hidden>Nothing on this tab matches that filter.</p>
</div>`).join("");

// The charset declaration is load-bearing: this file is opened over file://, where there is no HTTP
// header to carry it, and the page is full of em-dashes and ×. Without it the browser guesses, and
// guesses wrong.
const html = `<meta charset="utf-8">
<title>Neomoria — Sprite Review</title>
<style>
:root{
  --ground:#e9eee3; --surface:#f6f8f2; --sunken:#dfe6d8;
  --ink:#140c1c; --muted:#5c5a52; --faint:#8a8b80;
  --accent:#864d30; --rule:#cdd4c6; --cellbg:#140c1c; --cloth:#30346d;
  --mono:ui-monospace,"SF Mono","Cascadia Mono","Roboto Mono",Menlo,Consolas,monospace;
  --sans:ui-sans-serif,system-ui,"Segoe UI",Helvetica,Arial,sans-serif;
  --px:64px;
}
@media (prefers-color-scheme:dark){
  :root:not([data-theme="light"]){
    --ground:#140c1c; --surface:#1c1526; --sunken:#241b30;
    --ink:#dfefd7; --muted:#8696a2; --faint:#6b6a78;
    --accent:#d37d2c; --rule:#3a2f42; --cellbg:#0d0813; --cloth:#6dc3cb;
  }
}
:root[data-theme="dark"]{
  --ground:#140c1c; --surface:#1c1526; --sunken:#241b30;
  --ink:#dfefd7; --muted:#8696a2; --faint:#6b6a78;
  --accent:#d37d2c; --rule:#3a2f42; --cellbg:#0d0813; --cloth:#6dc3cb;
}
:root[data-ground="light"]{ --cellbg:#c8cfc0; }

*{box-sizing:border-box}
body{background:var(--ground); color:var(--ink); font-family:var(--sans);
  font-size:15px; line-height:1.55; margin:0; padding:0 20px 96px; -webkit-font-smoothing:antialiased}
.wrap{max-width:1180px; margin:0 auto}
code{font-family:var(--mono); font-size:.86em}
h1,h2,h3{text-wrap:balance; margin:0}

header.top{padding:52px 0 24px}
.eyebrow{font-family:var(--mono); font-size:11px; letter-spacing:.16em;
  text-transform:uppercase; color:var(--accent); margin:0 0 14px}
h1{font-size:clamp(28px,4vw,40px); font-weight:650; letter-spacing:-.02em; line-height:1.1}
.lede{color:var(--muted); max-width:68ch; margin:14px 0 0; font-size:16px}
.stats{display:flex; flex-wrap:wrap; gap:28px; margin:26px 0 0}
.stats div{display:flex; flex-direction:column; gap:2px}
.stats b{font-family:var(--mono); font-size:22px; font-weight:600; font-variant-numeric:tabular-nums}
.stats span{font-size:11px; letter-spacing:.1em; text-transform:uppercase; color:var(--faint)}

.panels{display:grid; grid-template-columns:repeat(auto-fit,minmax(300px,1fr)); gap:22px; margin:30px 0 0}
.panel{background:var(--surface); border:1px solid var(--rule); border-radius:3px; padding:16px 18px}
.panel h3{font-family:var(--mono); font-size:11px; letter-spacing:.14em;
  text-transform:uppercase; color:var(--muted); margin:0 0 12px; font-weight:600}
.ramp+.ramp{margin-top:14px}
.ramp table{border-collapse:collapse; width:100%}
.ramp th{text-align:left; font-family:var(--mono); font-size:12px; font-weight:500;
  padding:2px 12px 2px 0; white-space:nowrap}
.ramp td{padding:2px 3px}
.ramp td i,.sw{display:inline-block; width:18px; height:18px; background:var(--c);
  border:1px solid rgba(128,128,128,.35); border-radius:2px; vertical-align:middle}
.sw{width:26px; height:26px; margin:0 4px 4px 0}

/* tab bar + controls share one sticky block, so neither scrolls away from the other */
.bar{position:sticky; top:0; z-index:5;
  background:color-mix(in srgb, var(--ground) 94%, transparent); backdrop-filter:blur(6px);
  border-bottom:1px solid var(--rule)}
.tabs{display:flex; gap:2px; padding:10px 0 0; border-bottom:1px solid var(--rule)}
.tabs button{font-family:var(--sans); font-size:14px; font-weight:550; color:var(--muted);
  background:none; border:0; border-bottom:2px solid transparent; border-radius:0;
  padding:8px 16px; cursor:pointer}
.tabs button:hover{color:var(--ink)}
.tabs button[aria-selected="true"]{color:var(--ink); border-bottom-color:var(--accent)}
.tabs button:focus-visible{outline:2px solid var(--accent); outline-offset:-2px}
.controls{display:flex; flex-wrap:wrap; gap:10px; align-items:center; padding:10px 0}
.controls .clabel{font-family:var(--mono); font-size:11px; letter-spacing:.12em;
  text-transform:uppercase; color:var(--faint); margin-right:2px}
.controls button{font:inherit; font-family:var(--mono); font-size:12px; color:var(--muted);
  background:var(--surface); border:1px solid var(--rule); border-radius:2px;
  padding:5px 11px; cursor:pointer}
.controls button:hover{color:var(--ink); border-color:var(--accent)}
.controls button[aria-pressed="true"]{background:var(--ink); color:var(--ground); border-color:var(--ink)}
.controls button:focus-visible{outline:2px solid var(--accent); outline-offset:2px}
input[type=search]{font:inherit; font-family:var(--mono); font-size:12px; color:var(--ink);
  background:var(--surface); border:1px solid var(--rule); border-radius:2px; padding:5px 9px;
  min-width:190px}
input[type=search]:focus-visible{outline:2px solid var(--accent); outline-offset:1px}

.tlede{color:var(--muted); font-size:14.5px; max-width:82ch; margin:26px 0 0}
section{margin:34px 0 0}
.shead{margin:0 0 18px; padding-bottom:12px; border-bottom:1px solid var(--rule);
  display:grid; grid-template-columns:1fr auto; gap:4px 18px; align-items:baseline}
.shead h2{font-size:18px; font-weight:600; letter-spacing:-.01em}
.shead p{grid-column:1/2; margin:0; color:var(--muted); font-size:13.5px; max-width:76ch}
.count{font-family:var(--mono); font-size:11px; letter-spacing:.1em;
  text-transform:uppercase; color:var(--faint); white-space:nowrap}

table.plan{border-collapse:collapse; width:100%; font-size:13.5px}
table.plan th{text-align:left; font-weight:600; padding:7px 14px 7px 0; vertical-align:top}
table.plan thead th{font-family:var(--mono); font-size:10.5px; letter-spacing:.1em;
  text-transform:uppercase; color:var(--faint); font-weight:600; border-bottom:1px solid var(--rule)}
table.plan td{padding:7px 14px 7px 0; color:var(--muted); vertical-align:top}
table.plan tbody tr+tr th,table.plan tbody tr+tr td{border-top:1px solid var(--rule)}
table.plan .dl{font-family:var(--mono); white-space:nowrap; color:var(--ink)}

.row{display:grid; grid-template-columns:210px 1fr; gap:6px 24px;
  padding:16px 0; border-bottom:1px solid var(--rule); align-items:start}
.row:last-child{border-bottom:0}
.id h3{font-family:var(--mono); font-size:13.5px; font-weight:600; word-break:break-all}
.id .from{margin:5px 0 0; font-size:11.5px; color:var(--muted); word-break:break-all}
.id .tags{margin:6px 0 0; display:flex; gap:6px; flex-wrap:wrap}
.tag{font-family:var(--mono); font-size:10px; letter-spacing:.08em; text-transform:uppercase;
  padding:2px 7px; border-radius:2px; border:1px solid currentColor}
.t-metal{color:var(--muted)} .t-wood{color:var(--accent)}
.t-single{color:var(--faint)} .t-cloth{color:var(--cloth)} .t-leather{color:var(--accent)}

.gal{display:grid; gap:14px 12px;
  grid-template-columns:repeat(auto-fill,minmax(calc(var(--px) * 2 + 30px),1fr))}
.tile{min-width:0}
.tstrip{display:flex; gap:6px; align-items:flex-end; justify-content:center}
.tname{margin:6px 0 0; font-family:var(--mono); font-size:11px; text-align:center;
  overflow-wrap:anywhere; line-height:1.35}
.tnote{margin:2px 0 0; font-size:10.5px; color:var(--faint); text-align:center; line-height:1.35}
.tnote.sheet{font-family:var(--mono); font-size:9.5px; letter-spacing:.06em; text-transform:uppercase}
.tile.out .fr img{opacity:.55; filter:saturate(.6)}
.tile.out .tname{color:var(--muted); text-decoration:line-through}

.strip{display:flex; flex-wrap:wrap; gap:9px; align-items:flex-start}
.sep{width:1px; align-self:stretch; background:var(--rule); margin:0 5px}
.cell{margin:0; display:flex; flex-direction:column; align-items:center; gap:5px}
.fr{position:relative; display:block; width:var(--px); height:var(--px);
  background:var(--cellbg); border:1px solid var(--rule); border-radius:2px}
.fr img{position:absolute; inset:0; width:100%; height:100%; display:block;
  image-rendering:pixelated}
/* The first frame is the resting state; every later frame is hidden until animation reveals it.
   Keyed on :first-child rather than on a frame class, deliberately: a class-based rule
   (img:not(.f0)) silently blanks any cell whose markup forgot the class — which is exactly what
   happened to the ladder rows once. Structure can't be forgotten, so visibility rides on it, and
   the f-classes are left to drive the animation only. */
.fr img:not(:first-child){opacity:0}
.cell.base .fr{border-color:var(--accent)}
.cell.base .fr img{opacity:.7}
.cell figcaption{font-family:var(--mono); font-size:10px; color:var(--faint); text-align:center}
.cell.base figcaption{color:var(--accent)}

/* both frames are real art, so animation is a review tool, not decoration: Godot animates tiles off
   this same 0/1 pair, so what plays here is what ships. */
body.anim .fr.two .f1{animation:flip 1.1s steps(1,end) infinite}
@keyframes flip{0%,50%{opacity:0} 50.01%,100%{opacity:1}}

/* Walk cycles are four frames, not two, so they need a slot each rather than a flip. One keyframe does
   all four: each frame is opaque for the first quarter of the cycle, and its own --i index delays it
   into its own quarter. Before a frame's delay elapses it holds the :not(.f0) rule's opacity 0, so
   nothing ever stacks. (No backticks in here — this block lives inside a JS template literal.) */
body.anim .fr.n4 img{animation:quarter 1.4s linear infinite;
  animation-delay:calc(var(--i) * .35s)}
@keyframes quarter{0%,24.99%{opacity:1} 25%,100%{opacity:0}}

/* Scenes — a full level on one canvas, panned and zoomed rather than laid out. */
.picker{display:flex; flex-wrap:wrap; gap:4px; margin:0 0 18px}
.picker button{font-family:var(--mono); font-size:11.5px; color:var(--muted); background:var(--surface);
  border:1px solid var(--rule); border-radius:2px; padding:5px 10px; cursor:pointer}
.picker button:hover{color:var(--ink); border-color:var(--accent)}
.picker button[aria-pressed="true"]{background:var(--ink); color:var(--ground); border-color:var(--ink)}
.view{position:relative; height:min(72vh,760px); background:var(--cellbg);
  border:1px solid var(--rule); border-radius:2px; overflow:hidden; touch-action:none; cursor:grab}
.view.drag{cursor:grabbing}
.view canvas{position:absolute; inset:0; width:100%; height:100%; display:block;
  image-rendering:pixelated}
.viewbar{display:flex; align-items:center; gap:8px; margin:10px 0 0; flex-wrap:wrap}
.viewbar button{font-family:var(--mono); font-size:11.5px; color:var(--muted); background:var(--surface);
  border:1px solid var(--rule); border-radius:2px; padding:4px 10px; cursor:pointer}
.viewbar button:hover{color:var(--ink); border-color:var(--accent)}
.viewbar .hint{font-size:11px; color:var(--faint)}
.viewbar code{margin-left:auto; font-size:11px; color:var(--muted); min-height:1.2em; text-align:right}
.fams{margin:10px 0 0; display:flex; flex-wrap:wrap; gap:4px 10px}
.fams code{font-size:10.5px; color:var(--faint)}

.mats{grid-column:2/3; display:flex; flex-wrap:wrap; gap:5px; align-items:center; margin-top:4px}
.mlabel{font-family:var(--mono); font-size:10px; letter-spacing:.12em;
  text-transform:uppercase; color:var(--faint); margin-right:2px}
.chip{display:inline-flex; align-items:center; gap:5px; padding:2px 7px 2px 3px;
  background:var(--sunken); border-radius:2px}
.chip i{width:12px; height:12px; background:var(--c); border-radius:1px;
  border:1px solid rgba(128,128,128,.4); flex:none}
.chip code{font-size:10.5px; color:var(--muted)}
.chip.pair i+i{margin-left:-3px}

.hide{display:none!important}
.nohit{color:var(--faint); font-family:var(--mono); font-size:12px; padding:28px 0}

footer{margin:56px 0 0; padding-top:20px; border-top:1px solid var(--rule);
  color:var(--faint); font-size:12.5px}
@media (max-width:760px){ .row{grid-template-columns:1fr} .mats{grid-column:1/2} }
.strip.walk{gap:16px}
@media (prefers-reduced-motion:reduce){
  body.anim .fr.two .f1,body.anim .fr.n4 img{animation:none}
}
</style>

<div class="wrap">
<header class="top">
  <p class="eyebrow">Neomoria &middot; sprite pipeline</p>
  <h1>Sprite review</h1>
  <p class="lede">Every decision the pipeline has made, on one page — which sprites ship, what they ship
    as, and which were rejected and why. Generated from <code>manifest.csv</code> and
    <code>recolor-spec.tsv</code>, so it cannot drift from the ledger it renders.</p>
  <div class="stats">
    <div><b>${finals}</b><span>files shipping</span></div>
    <div><b>${bound}</b><span>sprites bound</span></div>
    <div><b>${outCount}</b><span>baked tiers</span></div>
    <div><b>${excluded}</b><span>excluded</span></div>
    <div><b>${unstamped}</b><span>still unbound</span></div>
  </div>
  <div class="panels">
    <div class="panel">${rampBlock}</div>
    <div class="panel"><h3>DawnBringer 16 — the whole tileset</h3><div>${db16}</div>
      <p style="margin:12px 0 0;color:var(--muted);font-size:12.5px">Every one of the 5,359 sprites
      draws from these and nothing else, so a recolor is a substitution inside this set. Note the
      absence of <code>#140c1c</code> from any ladder: it outlines nearly every sprite, and using it as
      a material stop makes dark tiers dissolve into their own silhouette.</p></div>
  </div>
</header>

<div class="bar">
  <div class="tabs" role="tablist">${nav}</div>
  <div class="controls">
    <span class="clabel">size</span>
    <button data-px="32">2&times;</button>
    <button data-px="64" aria-pressed="true">4&times;</button>
    <button data-px="112">7&times;</button>
    <span class="clabel" style="margin-left:14px">ground</span>
    <button data-ground="dark" aria-pressed="true">dungeon</button>
    <button data-ground="light">light</button>
    <span class="clabel" style="margin-left:14px">frames</span>
    <button data-anim="0" aria-pressed="true">static</button>
    <button data-anim="1">animate</button>
    <input type="search" id="q" placeholder="filter this tab&hellip;" style="margin-left:auto"
      aria-label="Filter sprites by name" />
  </div>
</div>

${panels}

<footer>Generated by <code>review.js</code> from <code>manifest.csv</code> +
<code>recolor-spec.tsv</code>. Sprites are DawnLike by <b>DragonDePlatino</b>, palette by
<b>DawnBringer</b>, CC&nbsp;BY&nbsp;4.0 &mdash; shown here for design review; tier ladders are our
derivative recolours.</footer>
</div>

<script>
(function(){
  var group = function(sel, apply){
    var bs = document.querySelectorAll(sel);
    bs.forEach(function(b){
      b.addEventListener("click", function(){
        bs.forEach(function(o){ o.setAttribute("aria-pressed", String(o === b)); });
        apply(b);
      });
    });
  };
  group(".controls button[data-px]", function(b){
    document.documentElement.style.setProperty("--px", b.dataset.px + "px");
  });
  group(".controls button[data-ground]", function(b){
    document.documentElement.setAttribute("data-ground", b.dataset.ground);
  });
  group(".controls button[data-anim]", function(b){
    document.body.classList.toggle("anim", b.dataset.anim === "1");
  });

  var q = document.getElementById("q");
  var tabs = [].slice.call(document.querySelectorAll(".tabs button"));
  var panels = [].slice.call(document.querySelectorAll(".tabp"));

  // Filtering is scoped to the visible tab: a hit count spanning hidden panels reads as a bug, and
  // the whole point of the tabs is that you are looking at one domain at a time.
  var filter = function(){
    var t = q.value.trim().toLowerCase();
    var panel = panels.filter(function(p){ return !p.hidden; })[0];
    if (!panel) return;
    var hits = 0;
    panel.querySelectorAll("[data-n]").forEach(function(el){
      var hit = !t || el.dataset.n.toLowerCase().indexOf(t) >= 0;
      el.classList.toggle("hide", !hit);
      if (hit) hits++;
    });
    panel.querySelectorAll("section").forEach(function(s){
      var any = s.querySelector("[data-n]:not(.hide)");
      // a section with no filterable children (the biome plan table) always stays
      s.classList.toggle("hide", !!t && !!s.querySelector("[data-n]") && !any);
    });
    panel.querySelector(".nohit").hidden = !(t && !hits);
  };

  tabs.forEach(function(b){
    b.addEventListener("click", function(){
      tabs.forEach(function(o){ o.setAttribute("aria-selected", String(o === b)); });
      panels.forEach(function(p){ p.hidden = p.id !== "tab-" + b.dataset.tab; });
      filter();
      window.scrollTo({ top: 0 });
      // The Scenes panel starts hidden, so its viewport measures 0x0 and a fit computed before it is
      // shown divides by zero. Re-fit the moment the tab becomes visible.
      if (b.dataset.tab === "scenes") relayout();
    });
  });
  q.addEventListener("input", filter);
  q.addEventListener("search", filter);

  // ---------------------------------------------------------------- level viewport
  ${sceneData}
  var TS = 16;                                   // source tile size; the atlas is 16x16 throughout
  var imgs = ATLAS.map(function(u){ var i = new Image(); i.src = u; return i; });
  var view = document.getElementById("lvView"), cv = document.getElementById("lvCanvas");
  var ctx = cv.getContext("2d");
  var cur = null, curIdx = 0, sheet0 = null, sheet1 = null, scale = 1, ox = 0, oy = 0, phase = 0;

  // Paint the whole level once per frame-index into an offscreen canvas. Everything after this is a
  // single drawImage, which is what makes panning a 96x64 level free.
  function paint(level, ids){
    var c = document.createElement("canvas");
    c.width = level.w * TS; c.height = level.h * TS;
    var x = c.getContext("2d");
    for (var i = 0; i < ids.length; i++){
      var st = ids[i]; if (!st.length) continue;
      var cx = (i % level.w) * TS, cy = ((i / level.w) | 0) * TS;
      for (var k = 0; k < st.length; k++) x.drawImage(imgs[st[k]], cx, cy);
    }
    return c;
  }

  function fit(){
    var r = view.getBoundingClientRect();
    if (!cur || !r.width || !r.height) return;          // hidden tab: nothing meaningful to fit to
    scale = Math.min(r.width / (cur.w * TS), r.height / (cur.h * TS));
    ox = (r.width - cur.w * TS * scale) / 2;
    oy = (r.height - cur.h * TS * scale) / 2;
  }

  function relayout(){ fit(); draw(); }

  function draw(){
    if (!cur) return;
    var r = view.getBoundingClientRect();
    if (cv.width !== (r.width | 0) || cv.height !== (r.height | 0)){
      cv.width = r.width | 0; cv.height = r.height | 0;
    }
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, cv.width, cv.height);
    var src = (document.body.classList.contains("anim") && phase) ? sheet1 : sheet0;
    ctx.drawImage(src, 0, 0, src.width, src.height,
      ox, oy, src.width * scale, src.height * scale);
  }

  // Frame 1 is frame 0 with only the animated cells repainted — the level is copied, not rebuilt.
  function paintAnim(level, base){
    if (!level.anim.length) return base;
    var c = document.createElement("canvas");
    c.width = base.width; c.height = base.height;
    var x = c.getContext("2d");
    x.drawImage(base, 0, 0);
    for (var i = 0; i < level.anim.length; i++){
      var cell = level.anim[i][0], st = level.anim[i][1];
      var cx = (cell % level.w) * TS, cy = ((cell / level.w) | 0) * TS;
      x.clearRect(cx, cy, TS, TS);
      for (var k = 0; k < st.length; k++) x.drawImage(imgs[st[k]], cx, cy);
    }
    return c;
  }

  function show(i){
    curIdx = i;
    cur = LEVELS[i];
    sheet0 = paint(cur, cur.f0);
    sheet1 = paintAnim(cur, sheet0);
    document.getElementById("lvTitle").textContent = cur.title;
    document.getElementById("lvNote").textContent = cur.note;
    document.getElementById("lvMeta").textContent = cur.dl + " \\u00b7 " + cur.mode
      + " \\u00b7 " + cur.w + "\\u00d7" + cur.h;
    document.getElementById("lvFams").innerHTML =
      cur.families.map(function(f){ return "<code>" + f + "</code>"; }).join(" ");
    fit(); draw();
  }

  [].slice.call(document.querySelectorAll(".picker button")).forEach(function(b){
    b.addEventListener("click", function(){
      document.querySelectorAll(".picker button").forEach(function(o){
        o.setAttribute("aria-pressed", String(o === b));
      });
      show(+b.dataset.level);
    });
  });
  [].slice.call(document.querySelectorAll(".viewbar button[data-zoom]")).forEach(function(b){
    b.addEventListener("click", function(){
      if (b.dataset.zoom === "fit") { fit(); draw(); return; }
      // hold the level's centre while the scale changes, so a zoom never throws you off the map
      var r = view.getBoundingClientRect(), z = +b.dataset.zoom;
      var mx = (r.width / 2 - ox) / scale, my = (r.height / 2 - oy) / scale;
      scale = z; ox = r.width / 2 - mx * z; oy = r.height / 2 - my * z; draw();
    });
  });

  var dragging = false, lx = 0, ly = 0;
  view.addEventListener("pointerdown", function(e){
    dragging = true; lx = e.clientX; ly = e.clientY;
    view.classList.add("drag"); view.setPointerCapture(e.pointerId);
  });
  view.addEventListener("pointerup", function(e){
    dragging = false; view.classList.remove("drag"); view.releasePointerCapture(e.pointerId);
  });
  view.addEventListener("pointermove", function(e){
    if (dragging){ ox += e.clientX - lx; oy += e.clientY - ly; lx = e.clientX; ly = e.clientY; draw(); }
    if (!cur) return;
    var r = view.getBoundingClientRect();
    var gx = Math.floor(((e.clientX - r.left) - ox) / scale / TS);
    var gy = Math.floor(((e.clientY - r.top) - oy) / scale / TS);
    var el = document.getElementById("lvInspect");
    if (gx < 0 || gy < 0 || gx >= cur.w || gy >= cur.h) { el.textContent = ""; return; }
    // Built from the cell's own tile ids, so nothing per-cell had to be stored to make this work.
    var st = cur.f0[gy * cur.w + gx] || [];
    el.textContent = "(" + gx + "," + gy + ")  "
      + (st.length ? st.map(function(id){ return NAMES[id]; }).join("  |  ") : "— buried");
  });
  view.addEventListener("wheel", function(e){
    if (!cur) return;
    e.preventDefault();
    // anchor the zoom at the cursor: the cell under the pointer stays under the pointer
    var r = view.getBoundingClientRect(), px = e.clientX - r.left, py = e.clientY - r.top;
    var wx = (px - ox) / scale, wy = (py - oy) / scale;
    var next = Math.max(0.25, Math.min(8, scale * (e.deltaY < 0 ? 1.15 : 1 / 1.15)));
    scale = next; ox = px - wx * next; oy = py - wy * next; draw();
  }, { passive: false });

  window.addEventListener("resize", draw);
  setInterval(function(){ phase ^= 1; if (document.body.classList.contains("anim")) draw(); }, 550);
  group(".controls button[data-anim]", function(){ draw(); });
  group(".controls button[data-ground]", function(){ draw(); });

  // A data: URI still decodes asynchronously, so drawing before the atlas is ready paints nothing at
  // all. Wait for the last image, then show — and only count the ones not already complete, because
  // some browsers finish a data: URI synchronously and would never fire load.
  var pending = 0;
  imgs.forEach(function(im){
    if (im.complete) return;
    pending++;
    var done = function(){ if (--pending === 0) show(curIdx); };
    im.addEventListener("load", done);
    im.addEventListener("error", done);
  });
  if (pending === 0) show(0);
})();
</script>`;

const out = path.join(__dirname, "review.html");
fs.writeFileSync(out, html);
const per = TABS.map((t) => t.label + " " + t.secs.filter(Boolean).length).join(", ");
console.log("wrote " + Math.round(html.length / 1024) + " KB — " + finals + " files shipping, " +
  bound + " bound, " + excluded + " excluded, " + unstamped + " unbound");
console.log("tabs: " + per);
// print an openable URL, since the point of the file is to be looked at
console.log("open: file:///" + out.replace(/\\/g, "/"));
