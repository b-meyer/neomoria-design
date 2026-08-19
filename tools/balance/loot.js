#!/usr/bin/env node
'use strict';
/*
 * loot.js — the executable mirror of LOOT.md.
 *
 * The valuable thing here is not the quality curve on its own; it is the CLOSING OF THE LOOP. Every
 * pool, ordering and survivability number so far rests on GEAR.mid and GEAR.deep in model.js — how
 * much stat a character is carrying at each stage. Those started as stated assumptions. This file
 * derives them from drop rates, quality weights and line magnitudes, and model.js now takes its
 * values from what this produces rather than from a guess.
 */

const M = require('./model.js');

const L = {
  // Quality weights. Common decays with depth, everything above it climbs — EQUIPMENT.md's
  // "shifts richer with depth". Legendary and Unique are depth-GATED, not merely rare.
  W_COMMON_BASE: 100, W_COMMON_DECAY: 2.2,
  W_UNCOMMON_BASE: 30, W_UNCOMMON_GROW: 1.0,
  W_RARE_BASE: 8, W_RARE_GROW: 1.0,
  W_EPIC_BASE: 1, W_EPIC_GROW: 0.6,
  /*
   * LEGENDARY AND UNIQUE ARE TUNED TO THE ENDGAME KIT, not to a per-drop rate.
   *
   * The question the design actually asks is "what is a clvl-30 character WEARING", and a per-drop
   * percentage answers it badly: nine slots each keep the best of ~31 primary-rolling candidates, so
   * the kit is a max-of-many and lands far above the raw rate. At 0.22 an endgame kit held ~3
   * Legendaries; the target is 4-6 Legendary and 0-1 Unique slots at dlvl 50, which is 0.45.
   *
   * Unique's ceiling is set by its own assertion rather than by the kit: it must stay under 0.5% of
   * drops at EVERY depth including the richest roll in the game (a dlvl-50 chest). 0.6 peaks at 0.37%.
   */
  W_LEG_GROW: 0.45,
  W_UNIQUE_LO: 0.1, W_UNIQUE_HI: 0.6,
  BAND_II_DEPTH: 11,             // Legendary and Unique gate here (PROGRESSION.md band table)

  /*
   * Stat lines. Scaled 1.5x to land the statline split near its 10/20/70 intent.
   *
   * Roll is fixed at 24 by the creation band and growth averages 57, so the three shares are pinned
   * by ratio: gear has to reach ~180 for gear to be ~70% of an endgame line. Below that the roll is
   * too large a share; much above it and the most gear-dependent class (the Paladin, whose budget
   * goes to CON rather than to its primary) breaks the "gear is not the whole character" ceiling.
   */
  LINE_BASE: 6.75, LINE_PER_ILVL: 0.33,
  RICHER_OFFSET: 15,             // chests, vaults, bosses and the Black Market roll ~one band deeper
  STAT_SLOTS: 9,                 // weapon, shield, body, head, hands, feet, 2 rings, amulet
  HALFLING_FORTUNE: 1.5,         // Fortune leans the QUALITY roll, not iLvl

  /*
   * THE CURSE IS A FLAG ON THE ITEM, NOT A RUNG OF THE LADDER.
   *
   * It rolls independently of quality, so a Legendary is exactly as likely to be cursed as a common,
   * and — this is the whole point — a cursed item is a REAL item with a real quality underneath. On
   * the old single ladder `cursed` and `epic` were mutually exclusive, which made a cursed item never
   * worth wearing and the lock pure punishment with no upside available anywhere in the design.
   *
   * While cursed the item cannot be unequipped and delivers CURSE_MULT of its normal output. Removing
   * the curse restores it COMPLETELY — no residue, full stats, full gold value — which is what keeps
   * this a tax and a tempo cost rather than a lost item.
   */
  CURSE_RATE: 0.15,              // flat, independent of quality AND of depth
  CURSE_MULT: 0.75,              // what a cursed item delivers while the curse holds

  // Gear ID-on-drop. A plain iron sword is obviously a plain iron sword; a Legendary is not, so the
  // chance falls as quality rises and the identification loop bites exactly where it matters. The
  // curse flag is revealed by the SAME event, so the unID pool is both the richest slice of the drop
  // stream and the only place the gamble lives.
  ID_BASE: 0.95, ID_PER_RANK: 0.18,
  PRIMARY_LINE_RATE: 0.6,        // share of drops whose primary line rolls YOUR primary — smart loot
                                 // is "a soft bias, not a filter" (EQUIPMENT.md), so 40% are not yours
};
// NO stat cap: STATS.md's "~1-30" is an indicative scale and "no defined max to chase" is the binding
// statement, so a deep primary runs into the mid-30s and every primary roll keeps mattering.

/** Per-quality structure — EQUIPMENT.md "The quality ladder". `p`/`s` are line multipliers. */
const QUALITY = {
  common:    { p: 0, s: 0, lines: 0, armor: 1.0 },
  uncommon:  { p: 0.5, s: 0, lines: 1, armor: 1.05 },
  rare:      { p: 0.75, s: 0.4, lines: 2, armor: 1.1 },
  epic:      { p: 1.0, s: 0.6, lines: 2, armor: 1.2 },
  legendary: { p: 1.4, s: 0.9, lines: 2, armor: 1.35 },
  unique:    { p: 1.8, s: 1.2, lines: 2, armor: 1.5 },
};

const ORDER = ['common', 'uncommon', 'rare', 'epic', 'legendary', 'unique'];
const RANK = Object.fromEntries(ORDER.map((q, i) => [q, i]));

function qualityWeights(depth, { fortune = false, richer = false } = {}) {
  const d = richer ? depth + L.RICHER_OFFSET : depth;   // "one band deeper" — about 15 floors
  /*
   * QUALITY reads the UNCAPPED curve; iLvl (power) still caps at 30. Capping both made the richer
   * rule a no-op past dlvl 43 — a deep vault rolled exactly what the floor rolled, because depth+15
   * clamped to the same mlvl. The uncapped tail IS band V: the row a rich band-IV source shifts into
   * and no floor ever occupies.
   */
  const m = M.mlvlUncapped(d);
  const gated = d >= L.BAND_II_DEPTH;
  const w = {
    common: Math.max(0, L.W_COMMON_BASE - L.W_COMMON_DECAY * m),
    uncommon: L.W_UNCOMMON_BASE + L.W_UNCOMMON_GROW * m,
    rare: L.W_RARE_BASE + L.W_RARE_GROW * m,
    epic: L.W_EPIC_BASE + L.W_EPIC_GROW * m,
    legendary: gated ? L.W_LEG_GROW * (m - M.mlvl(L.BAND_II_DEPTH) + 1) : 0,
    // The lerp parameter clamps at 1, so the stated "0.1 → 0.3 weight" stays literally true even for
    // a rich source evaluating past dlvl 50. Unique is the one rung with an authored ceiling.
    unique: gated
      ? L.W_UNIQUE_LO + (L.W_UNIQUE_HI - L.W_UNIQUE_LO)
        * M.clamp((d - L.BAND_II_DEPTH) / (M.DEPTH_MAX - L.BAND_II_DEPTH), 0, 1)
      : 0,
  };
  if (fortune) for (const q of ['rare', 'epic', 'legendary', 'unique']) w[q] *= L.HALFLING_FORTUNE;
  return w;
}

function qualityChances(depth, opts) {
  const w = qualityWeights(depth, opts);
  const total = Object.values(w).reduce((a, b) => a + b, 0);
  return Object.fromEntries(Object.entries(w).map(([k, v]) => [k, v / total]));
}

/** EQUIPMENT.md "Item Level": iLvl = clamp(mlvl(depth) + variance, 1, 30). */
const ilvlAt = (depth, variance = 0) => M.clamp(M.mlvl(depth) + variance, 1, 30);

/** A stat line's magnitude. Any line that exists is worth at least +1. */
function lineMagnitude(ilvl, quality, which = 'p') {
  const q = QUALITY[quality];
  const mult = which === 'p' ? q.p : q.s;
  if (mult === 0) return 0;
  const raw = mult * (L.LINE_BASE + L.LINE_PER_ILVL * ilvl);
  return Math.sign(mult) * Math.max(1, Math.round(Math.abs(raw)));
}

// ─── Best-in-slot accumulation ───────────────────────────────────────────────────────────────────
/*
 * A reference character descending one floor per depth, keeping the best item it sees per slot.
 * Deterministic LCG so the harness prints the same thing every run — this is a tool, and a report
 * that moves between runs cannot be diffed or trusted.
 *
 * THE CURSE DOES NOT ENTER THIS, and that is the correct model rather than an omission. A curse costs
 * gold and tempo, never the item: anything worth keeping gets uncursed, after which it is an ordinary
 * item of its true quality. So the curse belongs in economy.js, where its price lives, and gear
 * accumulation is what it would be with no curse in the game at all.
 */
function lcg(seed) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

/*
 * THE DESCENT RUNS TO DLVL 50, NOT 43.
 *
 * It used to stop at 43 because that is where clvl caps — but the RUN does not stop there. Those last
 * seven floors are ~77 more items, every one at iLvl 30 and drawn from the richest quality weights in
 * the game, and dropping them understated an endgame kit by about ten points of primary.
 */
function simulateDescent({ seed = 12345, fortune = false, maxDepth = 50 } = {}) {
  const rnd = lcg(seed);
  const best = Array.from({ length: L.STAT_SLOTS }, () => ({ primary: 0, secondary: 0, quality: 'none' }));
  const out = [];
  let firstLegendary = null, firstUnique = null;

  const draw = (depth, richer) => {
    const ch = qualityChances(depth, { fortune, richer });
    let r = rnd();
    for (const q of ORDER) { r -= ch[q]; if (r <= 0) return q; }
    return 'common';
  };

  for (let d = 1; d <= maxDepth; d++) {
    const nItems = Math.round(4 + 0.20 * M.mlvl(d));
    const nChests = 1;                                   // GENERATION.md rolls 0..2
    let richPlus = 0;

    for (let i = 0; i < nItems + nChests; i++) {
      const richer = i >= nItems;                        // chest contents roll one band deeper
      const q = draw(d, richer);
      if (q === 'legendary' && !firstLegendary) firstLegendary = d;
      if (q === 'unique' && !firstUnique) firstUnique = d;
      if (RANK[q] >= RANK.rare) richPlus++;

      const ilvl = ilvlAt(d, Math.round((rnd() * 6) - 2));
      const slot = Math.floor(rnd() * L.STAT_SLOTS);
      // Smart loot is a bias, not a filter: only some drops roll YOUR primary on the primary line.
      const mine = rnd() < L.PRIMARY_LINE_RATE;
      const p = mine ? lineMagnitude(ilvl, q, 'p') : 0;
      const s = lineMagnitude(ilvl, q, 's');
      // Keep it only if it beats what is in the slot on the primary line — the usual player rule.
      if (p > best[slot].primary) best[slot] = { primary: p, secondary: s, quality: q };
    }

    out.push({
      depth: d,
      primary: best.reduce((a, b) => a + b.primary, 0),
      secondary: best.reduce((a, b) => a + b.secondary, 0),
      richPlus,
    });
  }
  return { rows: out, firstLegendary, firstUnique, kit: best };
}

/*
 * THE REFERENCE KIT IS A MEDIAN ACROSS SEEDS, NOT ONE RUN.
 *
 * GEAR.deep used to be whatever seed 12345 happened to produce, and that seed ran about 5% under the
 * mean — so every pool, encounter and Balor number in the bible was calibrated against one slightly
 * unlucky descent. A median over many seeds is the honest reference, and it is what the assertions
 * compare GEAR against.
 */
function referenceKit(atDepth, { seeds = 200, fortune = false } = {}) {
  const p = [], s = [], leg = [], uni = [];
  for (let i = 1; i <= seeds; i++) {
    const r = simulateDescent({ seed: i * 7919, fortune, maxDepth: atDepth });
    const row = r.rows[r.rows.length - 1];
    p.push(row.primary); s.push(row.secondary);
    leg.push(r.kit.filter((k) => k.quality === 'legendary').length);
    uni.push(r.kit.filter((k) => k.quality === 'unique').length);
  }
  const med = (a) => { const q = [...a].sort((x, y) => x - y); return q[Math.floor(q.length / 2)]; };
  const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length;
  /*
   * The secondary LINE is one quantity; the character splits it between its class secondary and CON,
   * which is the choice EQUIPMENT.md's "Armor system" gives that line. An even split is the reference.
   */
  const secTotal = med(s);
  return {
    primary: med(p),
    gearSecondary: Math.round(secTotal / 2),
    gearCon: Math.round(secTotal / 2),
    secondaryTotal: secTotal,
    legendarySlots: mean(leg), uniqueSlots: mean(uni),
  };
}

/** Chance a dropped item arrives already identified (EQUIPMENT.md "Gear identification"). */
const idOnDrop = (quality) => M.clamp(L.ID_BASE - L.ID_PER_RANK * RANK[quality], 0.05, 1);

/**
 * What a cursed item delivers while the curse holds — stat line, armor or attack, all the same dial.
 * One named place, because the 75% has to be applied identically to every output or the item stops
 * being "the same item, turned down" and becomes a second stat model to keep in sync.
 */
const cursedOutput = (value) => value * L.CURSE_MULT;

module.exports = { L, QUALITY, ORDER, RANK, idOnDrop, cursedOutput, qualityWeights, qualityChances, ilvlAt, lineMagnitude, simulateDescent, referenceKit };
