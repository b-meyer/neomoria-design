#!/usr/bin/env node
'use strict';
/*
 * model.js — the executable mirror of the design bible's math.
 *
 * This is a TOOL, not game code (the repo's no-game-code rule governs Godot scenes and scripts; this
 * is the same kind of thing as dawnlike/scenes.js, which runs the generation pipeline for preview).
 * Its job is to make the numbers pass MEASURABLE rather than asserted: "a clvl 15 character survives an
 * mlvl 15 pack" is arithmetic, and arithmetic can be checked before Godot exists.
 *
 * DRIFT WARNING, and it is the same one GENERATION.md carries about review.js: this file is a SECOND
 * implementation of what the docs state. The DOCS ARE AUTHORITATIVE. When they disagree, the doc is
 * right and this file is the bug — except where this file's output is what proved the doc wrong, which
 * has already happened once (see the HP calibration note in reports.js).
 *
 * Every constant marked PROVISIONAL carries the docs' `†` meaning: a starting value that Phase 0
 * measures and the balance pass overwrites. Changing one is a balance edit, not a design edit. The
 * FORMULAS are the design; the constants are scaffolding.
 */

// ─── Roster data — mirrors RACES-CLASSES.md "The race×class matrix (rough values)" ───────────────
// Not provisional in the same sense: these are authored design values, not fitted constants.

/*
 * `hpMult` is a SHARE of the class's own Health rate, not a flat ±1 per level, and the difference is
 * the whole point. A flat term is a fixed subtraction against pools that vary two-fold across the
 * roster: −1/lvl cost a Warrior 12% of its Health by clvl 29 and a Mage 23%, so the two −1 races were
 * punished hardest on exactly the classes least able to carry it. As a share the tax is even
 * (9.3%–12.0%, a 1.29x spread against the flat term's 1.92x) — and ±0.15 is chosen so the WARRIOR's
 * numbers do not move at all, since that is the class the flat ±1 was implicitly tuned around.
 *
 * It multiplies the level-scaled part of Health only, never the CON term, which is what keeps race
 * from compounding with gear (RACES-CLASSES.md "Why the Dwarf's durability sits in HP/lvl").
 */
/*
 * Race CREATION mods. Applied to the roll, unchanged by this pass, and still netting to zero across
 * all SIX stats — which is why CHR can stay in this table: it is a creation currency like the rest of
 * this row. Race is therefore full value at clvl 1.
 *
 * `hpMult` IS GONE. The old +-15% HP/lvl share multiplied `classHP * clvl`, and there is no such term
 * any more; against a flat HP_BASE it would have been worth about +-4 Health for a whole run. Race
 * durability moved into the CON column of RACE_GROWTH, which is one race mechanism instead of two and
 * still scales, because the CON term it feeds now carries all of Health's growth.
 */
/**
 * INFRAVISION IS A FLAT TILE BONUS, AND IT WAS A MULTIPLIER UNTIL THE ARITHMETIC KILLED THAT.
 *
 * As x1.0/x1.1/x1.2/x1.3 on a light source's radius it bought, in whole tiles actually lit:
 *
 *     source   base   x1.0  x1.1  x1.2  x1.3
 *     torch       4      0     0     0     1
 *     lantern5    8      0     0     1     2
 *     lamp        9      0     0     1     2
 *
 * x1.1 is worth ZERO on every source in the game, so the Elf's and the Orc's infravision did not
 * exist; the Halfling's did nothing on a torch; and the Dwarf's paid 1/1/1/2/2/2 with no pattern a
 * player could learn. A multiplier over a 4..9 integer range cannot help but do this.
 *
 * Flat +N costs no new numbers — N IS the old "sight in true darkness" column — and it MERGES the two
 * halves that used to sit under one name: unlit sight is just 0 + N, so the darkness floor falls out
 * of the bonus instead of being a second rule beside it.
 */
const RACES = {
  //          STR DEX CON INT WIS CHR   stealth percep
  human:    { str:  0, dex:  0, con:  0, int:  0, wis:  0, chr:  0, stealth:  0, percep:  0, xpBonus: 0.10, infra: 0 },
  elf:      { str: -5, dex: +2, con: -3, int: +5, wis: +1, chr:  0, stealth: +1, percep: +2, xpBonus: 0, infra: 1 },
  halfling: { str: -5, dex: +5, con: -3, int:  0, wis: -2, chr: +5, stealth: +3, percep:  0, xpBonus: 0, infra: 2 },
  dwarf:    { str: +3, dex: -2, con: +2, int: -3, wis: +2, chr: -2, stealth: -2, percep: +1, xpBonus: 0, infra: 3 },
  orc:      { str: +5, dex:  0, con: +2, int: -4, wis:  0, chr: -3, stealth: -1, percep: -2, xpBonus: 0, infra: 1 },
};


const CLASSES = {
  //           primary  secondary
  warrior: { primary: 'str', secondary: 'dex', stealth: -1, percep:  0 },
  mage:    { primary: 'int', secondary: 'wis', stealth: +1, percep: +1 },
  priest:  { primary: 'wis', secondary: 'int', stealth:  0, percep: +1 },
  rogue:   { primary: 'dex', secondary: 'str', stealth: +3, percep: +3 },
  ranger:  { primary: 'dex', secondary: 'int', stealth: +2, percep: +2 },
  paladin: { primary: 'str', secondary: 'wis', stealth: -2, percep:  0 },
};

/*
 * ─── The stat growth matrix ──────────────────────────────────────────────────────────────────────
 *
 * THIS REPLACED "+1 to the class primary per level", AND IT REPLACED THE THREE /lvl POOL RATES.
 *
 * The old rule needed three carve-outs to work — CON never grows, the secondary never grows, only the
 * primary grows — and every one of them existed only because growth was flat and additive on a single
 * line. An authored per-class matrix needs none of them.
 *
 * FOUR PROPERTIES, each load-bearing:
 *
 *  1. GROWTH IS INDEPENDENT OF THE ROLL. Every character of a class grows identically, so the free
 *     unlimited re-roll stays a question of SHAPE. Growth proportional to the roll was considered and
 *     rejected for exactly this: it turns "re-roll for a better shape" into "re-roll until 26".
 *
 *  2. EQUAL BUDGET, DIFFERENT DISTRIBUTION. Every class spends GROWTH_BUDGET across the five growable
 *     stats — the same parity-by-shape convention as the role budget's Sigma=12 and the net-zero race
 *     mods. CHR NEVER GROWS, which is why the budget is over five stats and not six.
 *
 *  3. THE MATRIX IS DENSE. Every class grows every stat, including ones its archetype ignores. This is
 *     what makes deleting classHP/classMP/classSP possible: a Warrior keeps a Mana pool because its
 *     row carries a little INT/WIS, and a Mage keeps Stamina the same way. Sparse growth would have
 *     left those pools at a flat base forever.
 *
 *  4. ROUND THE CUMULATIVE VALUE, NOT THE INCREMENT. round(total * (clvl-1)/29) grants 0 or 1 per stat
 *     per level, never drifts, and hits the authored total exactly at clvl 30 — which is why this is
 *     30 authored numbers rather than a 6 x 5 x 30 table.
 *
 * The two pool ORDERINGS STATS.md states are now outputs of this matrix rather than independent dials.
 * reports.js `pools` asserts them, so a bad row shows up immediately.
 */
const GROWTH_BUDGET = 150;   // † points per class, across the five growable stats, over 30 levels

/*
 * THE CON COLUMN CARRIES THE WHOLE DEFENSE AXIS NOW, and it has to be spread wider than intuition
 * suggests. When Health came from a per-class /lvl rate, that rate ran 6 down to 2 — a 3x class spread
 * — with CON only tuning it. Deleting the rate put the entire spread on CON, and a first pass that
 * looked reasonable per-class compressed it to 1.8x: every fragile class got quietly tougher, which
 * measured straight through as a widened melee-versus-ranged gap (reports.js `classes`).
 *
 * So CON is read against the ROLE BUDGET's Defense axis — Paladin 5, Warrior 4, Priest 4, Ranger 2,
 * Rogue 1, Mage 1 — and the points it gives up go to stats that are inert for that class rather than
 * to its damage line, which would have handed back the advantage from the other side.
 */
const CLASS_GROWTH = {
  //          STR  DEX  CON  INT  WIS        Defense axis
  warrior: { str: 58, dex: 24, con: 52, int:  8, wis:  8 },   // 4
  rogue:   { str: 44, dex: 65, con: 12, int: 19, wis: 10 },   // 1
  ranger:  { str: 27, dex: 55, con: 20, int: 38, wis: 10 },   // 2
  paladin: { str: 40, dex: 10, con: 58, int:  8, wis: 34 },   // 5
  mage:    { str: 22, dex: 10, con:  6, int: 74, wis: 38 },   // 1
  priest:  { str: 14, dex: 18, con: 30, int: 38, wis: 50 },   // 4
};

/*
 * Race, on the growth side — PROPORTIONAL, not flat, and that is the whole point.
 *
 * A flat race mod is ~3% of an endgame line and would go stale again the moment magnitudes move, which
 * is the exact failure this pass exists to fix. Worse, a flat penalty lands hardest where it matters
 * least: "-4 INT" is a 7% cut to a Mage's growth and a 50% cut to a Warrior's, so it barely touches the
 * class it was written to challenge. A multiplier scales with whatever the class actually invests, so
 * an Orc Mage loses a quarter of the growth on the stat it lives on and an Orc Warrior shrugs.
 *
 * THE CREATION MODS IN `RACES` ARE UNCHANGED AND STILL APPLY. Race is therefore full value at clvl 1 —
 * you still see your stats shift when you pick one — and compounds from there instead of washing out.
 *
 * Deviations sum to zero per race. The POINT totals still differ by class, because a race that leans
 * into a stat its class already grows heavily gets more out of it: that is the anti-synergy
 * RACES-CLASSES.md calls a design output, not drift, and normalising it away would flatten the thing.
 */
const RACE_GROWTH = {
  //          STR    DEX    CON    INT    WIS      (deviations sum to 0)
  human:    { str: 1.00, dex: 1.00, con: 1.00, int: 1.00, wis: 1.00 },
  elf:      { str: 0.75, dex: 1.05, con: 0.85, int: 1.30, wis: 1.05 },
  halfling: { str: 0.80, dex: 1.40, con: 0.90, int: 1.00, wis: 0.90 },
  dwarf:    { str: 1.10, dex: 0.80, con: 1.25, int: 0.75, wis: 1.10 },
  orc:      { str: 1.30, dex: 1.00, con: 1.15, int: 0.70, wis: 0.85 },
};

const GROWABLE = ['str', 'dex', 'con', 'int', 'wis'];   // CHR is creation-only and never grows

/** Cumulative growth in one stat at a given clvl. Rounds the TOTAL, so it never drifts. */
function growthAt(classKey, raceKey, stat, clvl) {
  if (!GROWABLE.includes(stat)) return 0;
  const total = CLASS_GROWTH[classKey][stat] * RACE_GROWTH[raceKey][stat];
  return Math.round(total * (clvl - 1) / (CLVL_CAP - 1));
}

// The five fixed points of the expected-clvl curve — PROGRESSION.md "Expected clvl at depth".
// mlvl(depth) must reproduce these; the harness asserts it rather than trusting the fit.
const CLVL_ANCHORS = [
  { depth:  1, clvl:  1 },
  { depth: 11, clvl: 15 },
  { depth: 26, clvl: 23 },
  { depth: 41, clvl: 29 },
  { depth: 43, clvl: 30 },
];

const CLVL_CAP = 30;
const DEPTH_MAX = 50;

// ─── Constants ───────────────────────────────────────────────────────────────────────────────────
// PROVISIONAL (`†` in the docs) unless noted.

const K = {
  // Scaling spine
  MLVL_K:        4.43,  // mlvl(d) = 1 + MLVL_K·sqrt(d-1). NOT free — see fitMlvl(): the anchors imply it.

  // XP. XP_EXP and XP_KILL_EXP are the DESIGN (the curve's shape); XP_BASE is fitted to the anchors.
  XP_EXP:        3,     // xp_to_next(L) ∝ L^3, so cumulative XP ∝ L^4
  XP_KILL_EXP:   2,     // a kill is worth mlvl^2 — HP and damage both scale linearly, so threat is quadratic
  XP_BASE:       null,  // fitted by fitXpBase()
  XP_KILL:       10,    // scale only — only XP_KILL:XP_BASE is meaningful; 10 buys readable numbers

  // The reference descent the XP curve is fitted against
  PACK_MEAN:     2.2,   // mean creatures per spawn point (GENERATION.md leaves pack size to this pass)
  KILL_RATE:     0.70,  // fraction of a floor's spawns a reference player actually kills

  /*
   * Pools. A POOL IS ITS STAT, SCALED — there is no base term and no per-class /lvl rate.
   *
   * The rates went when the growth matrix landed: a pool grows because the stats feeding it grow, and
   * a second per-class growth system said the same thing twice. The BASES went with the stat modifier:
   * once formulas read raw scores there is nothing to offset, so HP_BASE existed only to undo a -15k
   * that no longer happens. Three constants removed, and the statement gets simpler rather than
   * longer — Health IS Constitution, Mana IS the mental pair, Stamina IS the physical pair.
   *
   * NO FLOOR EITHER. max(0, ...) existed purely to stop a dumped stat producing a NEGATIVE modifier;
   * a raw score cannot go negative, so the guard has nothing to guard. A Warrior gets a little Mana
   * from having a little INT, which is what a stat contributing to a pool should mean.
   */
  K_HP:          2.364,    // Health = K_HP x CON
  K_MP:          1.080,    // Mana   = K_MP x (INT + WIS/2)
  K_SP:          1.049,    // Stamina= K_SP x (DEX + STR/2)
};

// ─── Primitives ──────────────────────────────────────────────────────────────────────────────────

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

/**
 * THE STAT MODIFIER IS RETIRED. Formulas read the RAW SCORE.
 *
 * `mod = stat - 15` was the same shape of redundancy the divisor had been: k*(stat-15) and
 * k*stat - 15k are the same expression, and every consumer already owns a base term the -15k folds
 * into (weapon dice, PROF, the pool BASEs, CRIT_BASE, STEALTH_BASE, CARRY_BASE, SAVE, the contest 50).
 * One free parameter, counted twice.
 *
 * It was not free. It created a SECOND NUMBER-SPACE that the bible had to translate between on every
 * page — scores are what the player sees and what gear and race modify, modifiers are what the
 * formulas ate — and every stale-neutral bug in this repo traces to that: an assertion denominated on
 * a superseded 10, a "10/20/70" split that only held because of it, a docstring that disagreed with
 * its own code, and a statline share that read 13% or 5% depending which space you asked in.
 *
 * Nothing replaces it. A stat IS its score, and every formula in this harness reads it directly.
 */

/** GENERATION.md "The spawn budget": n_spawns = round(MOB_BASE + MOB_GROWTH · mlvl(depth)). */
const packsOnFloor = (depth) => Math.round(6 + 0.30 * mlvl(depth));

// ─── The scaling spine ───────────────────────────────────────────────────────────────────────────

/**
 * mlvl(depth) — the one depth→power index (PROGRESSION.md). Reads as "the clvl a player is expected
 * to hold at this depth", so it runs 1..30 like clvl and iLvl.
 *
 * The square-root law is not a taste pick. Two of the five anchors determine it and the other three
 * fall out — see fitMlvl(), which derives the exponent from the anchors rather than assuming it.
 */
function mlvl(depth) {
  return clamp(Math.round(1 + K.MLVL_K * Math.sqrt(Math.max(0, depth - 1))), 1, CLVL_CAP);
}

/**
 * The same curve WITHOUT the clvl cap. Only the quality roll reads this, and only for rich sources.
 *
 * The cap is real for POWER: iLvl tracks mlvl and stops at 30, so the last seven floors stop raising
 * item magnitude exactly as they stop raising character level (LOOT.md "Item level"). But QUALITY is
 * the other dial, and capping it silently killed the richer-source rule — a dlvl-50 vault rolled
 * identically to the floor around it, because depth+15 mapped to the same clamped mlvl. Evaluating
 * quality past the cap is what EQUIPMENT.md's band V always described: the row a band-IV rich source
 * shifts into, which is never a floor's own band.
 */
function mlvlUncapped(depth) {
  return Math.max(1, Math.round(1 + K.MLVL_K * Math.sqrt(Math.max(0, depth - 1))));
}

/**
 * Derive the exponent and coefficient from the anchors instead of asserting them, so the doc can say
 * "the anchors imply a square-root law" and mean it.
 *
 * Using anchors at depth 11 and 41: a·10^p = 14 and a·40^p = 28, so 4^p = 2 and p = 1/2 exactly.
 */
function fitMlvl() {
  const [, a11, , a41] = CLVL_ANCHORS;
  const p = Math.log((a41.clvl - 1) / (a11.clvl - 1)) / Math.log((a41.depth - 1) / (a11.depth - 1));
  const k = (a11.clvl - 1) / Math.pow(a11.depth - 1, p);
  return { exponent: p, coefficient: k };
}

/** XP to go from clvl L to L+1. */
const xpToNext = (clvl) => Math.round(K.XP_BASE * Math.pow(clvl, K.XP_EXP));

/** Cumulative XP required to have reached clvl L. */
function xpTotal(clvl) {
  let sum = 0;
  for (let L = 1; L < clvl; L++) sum += xpToNext(L);
  return sum;
}

/** clvl implied by a cumulative XP total. */
function clvlAt(xp) {
  let L = 1;
  while (L < CLVL_CAP && xpTotal(L + 1) <= xp) L++;
  return L;
}

/** XP awarded for one kill at depth. Archetype multipliers land with the statblock pass. */
const xpAward = (m) => Math.round(K.XP_KILL * Math.pow(m, K.XP_KILL_EXP));

/**
 * The reference descent: one floor per depth, killing KILL_RATE of what is there. This is the model
 * the XP curve is fitted against — not a claim about how anyone plays, just a fixed yardstick that
 * makes "expected clvl at depth" checkable.
 */
function xpEarnedOnFloor(depth, raceKey = 'human', killRate = K.KILL_RATE) {
  const bonus = 1 + (RACES[raceKey]?.xpBonus ?? 0);
  const kills = packsOnFloor(depth) * K.PACK_MEAN * killRate;
  return kills * xpAward(mlvl(depth)) * bonus;
}

/** Walk the reference descent, returning cumulative XP and implied clvl at each depth. */
function descend(raceKey = 'human', maxDepth = DEPTH_MAX, killRate = K.KILL_RATE) {
  const rows = [];
  let xp = 0;
  for (let d = 1; d <= maxDepth; d++) {
    xp += xpEarnedOnFloor(d, raceKey, killRate);
    rows.push({ depth: d, xp, clvl: clvlAt(xp), mlvl: mlvl(d) });
  }
  return rows;
}

/**
 * Fit XP_BASE so the reference descent reproduces the anchors. Only the ratio XP_BASE:XP_KILL is
 * meaningful — the absolute scale is arbitrary — so XP_KILL is pinned at 1 and this solves the other.
 *
 * Bisection on "clvl at the cap-anchor depth", which is monotonic in XP_BASE.
 */
function fitXpBase(targetDepth = 43, targetClvl = CLVL_CAP) {
  const saved = K.XP_BASE;
  let lo = 0.001, hi = 10000;
  for (let i = 0; i < 200; i++) {
    const mid = (lo + hi) / 2;
    K.XP_BASE = mid;
    const reached = descend('human', targetDepth).at(-1).clvl;
    if (reached >= targetClvl) lo = mid; else hi = mid;
  }
  const fitted = lo;
  K.XP_BASE = saved;
  return fitted;
}

// ─── Pools ───────────────────────────────────────────────────────────────────────────────────────

/*
 * A POOL IS ITS STAT, SCALED. No /lvl rate, no base, no floor.
 *
 *   Health  = K_HP x CON
 *   Mana    = K_MP x (INT + WIS/2)
 *   Stamina = K_SP x (DEX + STR/2)
 *
 * Growth reaches a pool through the stat matrix, which is why the matrix has to be DENSE — a Warrior
 * keeps Mana because its row carries a little INT and WIS, not because it was granted a Mana rate.
 */
function pools(classKey, raceKey, clvl, stats) {
  const s = (k) => stats[k];
  return {
    hp: Math.round(K.K_HP * s('con')),
    mp: Math.round(K.K_MP * (s('int') + s('wis') / 2)),
    sp: Math.round(K.K_SP * (s('dex') + s('str') / 2)),
  };
}

/**
 * The pool a class would have on GROWTH ALONE at a given clvl — no gear, no roll shape beyond the
 * reference one. This is what ability costs are priced against (ABILITIES.md "Cost is a fraction of
 * the class's nominal pool"): excluding gear is what makes a casting stat pay twice, for power and for
 * endurance. Before the /lvl rates were deleted this read POOL_BASE + class.growth[pool]*clvl; it has
 * to read the matrix now or every cost would go flat and identical across classes.
 */
function nominalPools(classKey, clvl) {
  return pools(classKey, 'human', clvl, referenceStats(classKey, 'human', {}, clvl));
}

/**
 * A reference statline at a given point in the run. Creation is a fixed 90-point roll in the 9..26
 * band (STATS.md), with race creation mods on top; the growth matrix then adds per level, and gear
 * lifts the primary line hardest.
 *
 * `gearPrimary` / `gearSecondary` are the +N a character is carrying on those lines at that stage —
 * the LOOT.md pass owns where those numbers come from.
 */
function referenceStats(classKey, raceKey, { gearPrimary = 0, gearSecondary = 0, gearCon = 0 } = {}, clvl = 1) {
  const c = CLASSES[classKey], r = RACES[raceKey];
  const base = { ...ROLLS[classKey] };

  const out = {};
  for (const s of ['str', 'dex', 'con', 'int', 'wis', 'chr']) out[s] = base[s] + r[s];
  for (const s of GROWABLE) out[s] += growthAt(classKey, raceKey, s, clvl);
  out[c.primary] += gearPrimary;
  out[c.secondary] += gearSecondary;
  out.con += gearCon;                       // CON rides the secondary line on any slot, so it stacks
  // NO UPPER CAP. STATS.md's "~1-30" is an indicative scale, not a ceiling — "there is no defined max
  // to chase" is the binding statement, so a deep character's primary runs into the mid-30s. The bound
  // here is a sanity rail against a runaway loop, not a design limit.
  for (const s of Object.keys(out)) out[s] = clamp(out[s], 1, 300);
  return out;
}

/**
 * Reference creation rolls — an actual fixed 90-point roll per class, every stat inside the 9..26
 * band (STATS.md "Creation: a fixed 90-point roll"). Shaped the way a player who kept re-rolling for
 * their class would shape it. Race creation mods apply on top, and net to zero per race, which is what
 * keeps every race on the same 90.
 */
const ROLLS = {
  warrior: { str: 24, dex: 20, con: 18, int: 10, wis:  9, chr: 9 },
  mage:    { str:  9, dex: 12, con: 16, int: 24, wis: 20, chr: 9 },
  priest:  { str:  9, dex: 12, con: 16, int: 20, wis: 24, chr: 9 },
  rogue:   { str: 20, dex: 24, con: 16, int: 12, wis:  9, chr: 9 },
  ranger:  { str: 12, dex: 24, con: 16, int: 20, wis:  9, chr: 9 },
  paladin: { str: 24, dex: 10, con: 18, int:  9, wis: 20, chr: 9 },
};

/**
 * Gear carried at each stage of the reference descent.
 *
 * These are no longer assumptions: loot.js simulates a descent that keeps the best item per slot, and
 * these are what it produces (see reports.js `loot`, "Closing the loop"). The secondary column is split
 * evenly between the class-secondary stat and CON, which is the choice EQUIPMENT.md gives that line.
 */
/*
 * These are MEDIANS ACROSS 200 SEEDS from loot.js `referenceKit`, not one run. They used to be one
 * seed's output, and that seed sat ~5% under the mean — so every pool, encounter and boss number in
 * the bible was calibrated against a slightly unlucky descent.
 *
 * `deep` and `end` are separate because a clvl-30 character exists from dlvl 43 to 50 and keeps
 * looting the whole way. Scoring a band-IV encounter uses `deep`; scoring the BALOR uses `end`,
 * because the Balor is fought at dlvl 49+ with seven more floors of drops behind it.
 */
const GEAR = {
  creation: { gearPrimary:   0, gearSecondary:  0, gearCon:  0 },
  mid:      { gearPrimary:  69, gearSecondary: 16, gearCon: 16 },   // clvl ~15, dlvl 11
  deep:     { gearPrimary: 166, gearSecondary: 52, gearCon: 52 },   // clvl 30, dlvl 43
  end:      { gearPrimary: 178, gearSecondary: 57, gearCon: 57 },   // clvl 30, dlvl 50 — the Balor
  conStack: { gearPrimary: 166, gearSecondary:  0, gearCon: 118 },  // deliberately geared for HP
};

module.exports = {
  RACES, CLASSES, ROLLS, GEAR, CLVL_ANCHORS, CLVL_CAP, DEPTH_MAX, K,
  clamp, packsOnFloor,
  CLASS_GROWTH, RACE_GROWTH, GROWTH_BUDGET, GROWABLE, growthAt, nominalPools,
  mlvl, mlvlUncapped, fitMlvl, xpToNext, xpTotal, clvlAt, xpAward, xpEarnedOnFloor, descend, fitXpBase,
  pools, referenceStats,
};
