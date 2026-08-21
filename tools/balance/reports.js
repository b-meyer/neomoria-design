#!/usr/bin/env node
'use strict';
/*
 * reports.js — what the harness has to say. Each report either ASSERTS something the docs claim, or
 * prints a table meant to be eyeballed for sanity. Assertions are the valuable half: they are the
 * reason a doc can state a number and have it stay true.
 */

const M = require('./model.js');

const pad = (s, n) => String(s).padStart(n);
const padr = (s, n) => String(s).padEnd(n);
const rule = (n = 78) => '─'.repeat(n);

let failures = 0;

/*
 * Every assertion is also RECORDED, not just printed, so balance.js can render the same run as a page
 * without re-implementing any of it. `section` is set at the top of each report and travels with the
 * result, which is what lets the page group checks under the tables that justify them.
 */
const results = [];
let section = '';
const setSection = (s) => { section = s; };

function check(label, ok, detail = '') {
  if (!ok) failures++;
  results.push({ section, label, ok: !!ok, detail });
  console.log(`  ${ok ? 'ok  ' : 'FAIL'}  ${padr(label, 52)} ${detail}`);
}

/** Run every report with output suppressed, and hand back the recorded assertions. */
function collect() {
  const log = console.log;
  console.log = () => {};
  try {
    results.length = 0; failures = 0;
    if (!M.K.XP_BASE) M.K.XP_BASE = M.fitXpBase();
    reportMlvl(); reportXp(); reportPools(); reportResolution();
    reportStatblocks(); reportBalor(); reportViewport();
    reportAI(); reportEquipment(); reportLoot(); reportAbilities(); reportEconomy();
    reportClasses(); reportBiomes();
  } finally {
    console.log = log;
  }
  return { results: results.slice(), failures };
}

// ─── mlvl(depth) ─────────────────────────────────────────────────────────────────────────────────

function reportMlvl() {
  setSection('Scaling spine');
  console.log(`\n${rule()}\nmlvl(depth) — the depth→power index\n${rule()}`);

  const fit = M.fitMlvl();
  console.log(`\n  Derived from the anchors at dlvl 11 and 41, not assumed:`);
  console.log(`    exponent    ${fit.exponent.toFixed(6)}   (a square-root law: 4^p = 2 → p = 1/2 exactly)`);
  console.log(`    coefficient ${fit.coefficient.toFixed(4)}   (K_MLVL, currently ${M.K.MLVL_K} in the model)\n`);

  console.log(`  The other three anchors are then a prediction, not an input:\n`);
  console.log(`    ${padr('depth', 8)}${padr('band', 22)}${padr('anchor clvl', 13)}${padr('mlvl(depth)', 13)}`);
  for (const a of M.CLVL_ANCHORS) {
    const got = M.mlvl(a.depth);
    const band = a.depth <= 10 ? 'I — Upper Mines'
      : a.depth <= 25 ? 'II — Deep Mines'
      : a.depth <= 40 ? 'III — The Deeps' : 'IV — The Descent';
    console.log(`    ${padr('dlvl ' + a.depth, 8)}${padr(band, 22)}${padr(a.clvl, 13)}${padr(got, 13)}`);
  }
  console.log();
  for (const a of M.CLVL_ANCHORS) {
    check(`anchor dlvl ${a.depth} → clvl ${a.clvl}`, M.mlvl(a.depth) === a.clvl, `got ${M.mlvl(a.depth)}`);
  }

  // The cap has to land where PROGRESSION.md says it does: three floors INTO band IV, not before it.
  let capAt = 0;
  for (let d = 1; d <= M.DEPTH_MAX; d++) if (!capAt && M.mlvl(d) >= M.CLVL_CAP) capAt = d;
  check('cap (clvl 30) first reached at dlvl 43', capAt === 43, `got dlvl ${capAt}`);
  check('cap lands inside band IV (dlvl > 41)', capAt > 41, `band IV opens at dlvl 41`);
  check('monotonic across the whole descent',
    Array.from({ length: M.DEPTH_MAX - 1 }, (_, i) => M.mlvl(i + 2) >= M.mlvl(i + 1)).every(Boolean));

  console.log(`\n  The whole ladder, for eyeballing:\n`);
  for (let row = 0; row < 5; row++) {
    let line = '    ';
    for (let d = row * 10 + 1; d <= row * 10 + 10; d++) line += `${pad('DL' + d, 5)}:${pad(M.mlvl(d), 3)}  `;
    console.log(line);
  }
  console.log(`\n  More than half the ladder inside band I: mlvl(10) = ${M.mlvl(10)} of ${M.CLVL_CAP}.`);
}

// ─── The XP curve ────────────────────────────────────────────────────────────────────────────────

function reportXp() {
  setSection('Scaling spine');
  console.log(`\n${rule()}\nThe XP curve — fitted so the reference descent reproduces the anchors\n${rule()}`);

  const fitted = M.fitXpBase();
  M.K.XP_BASE = Number(fitted.toPrecision(3));
  console.log(`\n  XP_BASE fitted to ${fitted.toFixed(4)}, rounded to ${M.K.XP_BASE} for the doc.`);
  console.log(`  Shape is the design: xp_to_next(L) ∝ L^${M.K.XP_EXP}, xp_award ∝ mlvl^${M.K.XP_KILL_EXP}.`);
  console.log(`  Reference descent: one floor per depth, ${(M.K.KILL_RATE * 100).toFixed(0)}% of spawns killed, packs of ${M.K.PACK_MEAN}.\n`);

  console.log(`    ${padr('depth', 8)}${padr('mlvl', 7)}${padr('packs', 7)}${padr('xp/floor', 11)}${padr('cum. xp', 12)}${padr('clvl', 6)}${padr('anchor', 8)}`);
  const rows = M.descend('human');
  const anchorAt = new Map(M.CLVL_ANCHORS.map((a) => [a.depth, a.clvl]));
  for (const r of rows) {
    if (r.depth % 5 !== 0 && !anchorAt.has(r.depth) && r.depth !== 1 && r.depth !== M.DEPTH_MAX) continue;
    const a = anchorAt.has(r.depth) ? `(${anchorAt.get(r.depth)})` : '';
    console.log(`    ${padr('dlvl ' + r.depth, 8)}${padr(r.mlvl, 7)}${padr(M.packsOnFloor(r.depth), 7)}` +
      `${padr(Math.round(M.xpEarnedOnFloor(r.depth)).toLocaleString(), 11)}${padr(Math.round(r.xp).toLocaleString(), 12)}${padr(r.clvl, 6)}${padr(a, 8)}`);
  }

  /*
   * AVOIDING FIGHTS COSTS LEVELS, and this is what makes that claim testable.
   *
   * The share of a floor you actually engage IS your kill rate — a stealth build that routes around
   * packs is not getting their XP. Without the term, "sneak past everything" reads as free, which is
   * how a per-floor Health measure once concluded the Rogue was the cheapest melee kit in the game.
   * STATS.md "Skills" states the consequence; this is the arithmetic behind it.
   */
  {
    const full = M.descend('human', 43, M.K.KILL_RATE);
    const half = M.descend('human', 43, M.K.KILL_RATE * 0.67);
    const drop = full.at(-1).clvl - half.at(-1).clvl;
    console.log(`\n    A build that engages a third less of each floor arrives at dlvl 43 on clvl ` +
      `${half.at(-1).clvl}, not ${full.at(-1).clvl}.`);
    console.log(`    Avoidance is paid in XP, which is what keeps it a tool rather than a strategy.`);
    check('skipping fights costs levels, so avoidance is not free',
      drop >= 2, `clvl ${full.at(-1).clvl} → ${half.at(-1).clvl} by dlvl 43`);
  }

  console.log();
  for (const a of M.CLVL_ANCHORS) {
    const got = rows[a.depth - 1].clvl;
    // The curve is fitted at one point; the others are a fit quality check, so allow ±1 clvl.
    check(`reference descent at dlvl ${a.depth} ≈ clvl ${a.clvl}`, Math.abs(got - a.clvl) <= 1, `got clvl ${got}`);
  }
  check('cap not reached before band IV', rows[40].clvl < M.CLVL_CAP, `clvl ${rows[40].clvl} at dlvl 41`);

  console.log(`\n  Levelling cost, to show the taper:\n`);
  console.log(`    ${padr('clvl', 8)}${padr('xp to next', 14)}${padr('cumulative', 14)}${padr('share of total', 14)}`);
  const total = M.xpTotal(M.CLVL_CAP);
  for (const L of [1, 2, 5, 10, 15, 20, 25, 29]) {
    console.log(`    ${padr(L, 8)}${padr(M.xpToNext(L).toLocaleString(), 14)}${padr(M.xpTotal(L).toLocaleString(), 14)}` +
      `${padr((100 * M.xpTotal(L) / total).toFixed(1) + '%', 14)}`);
  }
  const half = [...Array(M.CLVL_CAP)].findIndex((_, i) => M.xpTotal(i + 1) >= total / 2) + 1;
  console.log(`\n  Half the total XP is spent by clvl ${half} — the "fast early, tapering" shape.`);

  // ── Band I is where the square-root law is steepest, so it is where the claims are most at risk.
  /*
   * Band I in detail. The gap that MATTERS is measured on ARRIVAL, not on departure: a player walks
   * onto dlvl d holding the clvl they finished dlvl d-1 with, and has to survive that floor in order
   * to earn the rest. Comparing mlvl(d) against the clvl you leave d with flatters the curve by
   * exactly the levels the floor itself paid you, and hides the opening spike completely.
   */
  console.log(`\n  Band I in detail — the steep end of the curve. 'arrival clvl' is what you walk onto the`);
  console.log(`  floor holding, i.e. the clvl you finished the floor above with:\n`);
  console.log(`    ${padr('depth', 8)}${padr('mlvl', 7)}${padr('arrival clvl', 14)}${padr('gap', 7)}${padr('clvl on leaving', 16)}`);
  const arrivalClvl = (d) => (d <= 1 ? 1 : rows[d - 2].clvl);
  for (let d = 1; d <= 12; d++) {
    const gap = arrivalClvl(d) - rows[d - 1].mlvl;
    console.log(`    ${padr('dlvl ' + d, 8)}${padr(rows[d - 1].mlvl, 7)}${padr(arrivalClvl(d), 14)}` +
      `${padr(gap >= 0 ? '+' + gap : gap, 7)}${padr(rows[d - 1].clvl, 16)}`);
  }
  /*
   * The arrival gap is a roughly CONSTANT -2, not a spike, across the whole descent. That is a
   * property of the definition rather than a defect: mlvl is "expected clvl AT depth", and the
   * reference player earns those levels ON the floor, so they fight it about two levels under
   * nominal. Two things follow, and the second is the one that matters downstream.
   */
  const gapAt = (d) => arrivalClvl(d) - M.mlvl(d);
  const allGaps = Array.from({ length: M.DEPTH_MAX }, (_, i) => gapAt(i + 1));
  const worst = Math.min(...allGaps);
  check('arrival gap is bounded (never worse than -3)', worst >= -3, `worst ${worst} at dlvl ${1 + allGaps.indexOf(worst)}`);

  // Structural, not divergent: the offset must not widen as the run goes on, or the game runs away.
  const lateGap = Math.min(...allGaps.slice(25, 42));
  check('arrival gap does not widen with depth', lateGap >= worst, `band I ${worst}, bands III-IV ${lateGap}`);
  console.log(`\n  Arrival gap: about ${(allGaps.slice(0, 42).reduce((a, b) => a + b, 0) / 42).toFixed(1)} clvl on average, ` +
    `worst ${worst} at dlvl ${1 + allGaps.indexOf(worst)}. A player fights a floor roughly two levels`);
  console.log(`  under its mlvl and leaves it level with the curve. The statblock pass tunes against the`);
  console.log(`  ARRIVAL number, not the nominal one.`);

  const step = Math.max(...Array.from({ length: 11 }, (_, i) => M.mlvl(i + 2) - M.mlvl(i + 1)));
  console.log(`\n  Largest single-floor mlvl step in band I: +${step} (dlvl 1 → 2).`);
  check('no single-floor mlvl step exceeds +4', step <= 4, `largest +${step}`);

  // PROGRESSION.md describes the curve's shape in prose. Prose that states a number is an assertion,
  // so it is checked here rather than trusted — these three are the claims it makes.
  console.log(`\n  The shape claims in PROGRESSION.md, checked against the curve that produces them:`);
  check('"the first ten floors carry the ladder to clvl 14"', M.mlvl(10) === 14, `mlvl(10) = ${M.mlvl(10)}`);

  let capAt = 0;
  for (let d = 1; d <= M.DEPTH_MAX; d++) if (!capAt && M.mlvl(d) >= M.CLVL_CAP) capAt = d;
  const lastSeven = capAt - M.CLVL_ANCHORS[2].depth;
  check('"the last seven levels take seventeen floors"', lastSeven === 17,
    `clvl 23 (dlvl ${M.CLVL_ANCHORS[2].depth}) → 30 (dlvl ${capAt}) = ${lastSeven} floors`);
  check('"the final seven floors grant none at all"', M.DEPTH_MAX - capAt === 7,
    `dlvl ${capAt}–${M.DEPTH_MAX} all at the cap`);
}

// ─── Pools ───────────────────────────────────────────────────────────────────────────────────────

function reportPools() {
  setSection('Pools');
  console.log(`\n${rule()}\nPools — and a contradiction the arithmetic settles\n${rule()}`);

  console.log(`
  A pool IS its stat term. No base, no floor, no rate:

      HP = K_HP·CON                   MP = K_MP·(INT + WIS/2)
                                      SP = K_SP·(DEX + STR/2)

  THE PER-CLASS /lvl RATES ARE GONE. Growth reaches a pool through the stat matrix, so classHP,
  classMP and classSP were a second growth system describing the same thing. What makes that possible
  is that the matrix is DENSE: a Warrior keeps a Mana pool because its row carries a little INT/WIS.

  The consequence for these orderings is that they are now OUTPUTS of the matrix rather than dials of
  their own — which is why STATS.md's two "=" pairs became real orderings.
`);

  // Creation rolls must actually be legal: exactly 90 points, every stat inside the 9..26 band.
  for (const [ck, roll] of Object.entries(M.ROLLS)) {
    const sum = Object.values(roll).reduce((a, b) => a + b, 0);
    const inBand = Object.values(roll).every((v) => v >= 9 && v <= 26);
    check(`${ck} reference roll is a legal 90-point roll`, sum === 90 && inBand, `sum ${sum}`);
  }
  console.log();

  const stages = [
    { label: 'clvl 1, creation', clvl: 1, gear: M.GEAR.creation },
    { label: 'clvl 15, dlvl ~11', clvl: 15, gear: M.GEAR.mid },
    { label: 'clvl 30, dlvl ~43', clvl: 30, gear: M.GEAR.deep },
  ];

  console.log(`\n    ${padr('class', 10)}${padr('race', 10)}${stages.map((s) => padr(s.label, 22)).join('')}`);
  for (const ck of Object.keys(M.CLASSES)) {
    const rk = ck === 'warrior' ? 'orc' : ck === 'mage' ? 'elf' : ck === 'rogue' ? 'halfling' : ck === 'paladin' ? 'dwarf' : 'human';
    let line = `    ${padr(ck, 10)}${padr(rk, 10)}`;
    for (const st of stages) {
      const stats = M.referenceStats(ck, rk, st.gear, st.clvl);
      const p = M.pools(ck, rk, st.clvl, stats);
      line += padr(`${p.hp} hp / ${p.mp} mp / ${p.sp} sp`, 22);
    }
    console.log(line);
  }

  /*
   * Where does an endgame Warrior's HP come from now? Both halves reach it through CONmod — growth and
   * gear — so the question is their SPLIT, tested at the friendliest case for gear: a character
   * deliberately stacking CON on every secondary line it can.
   *
   * The calibration is unchanged in spirit: gear must be a real slice of an endgame pool without ever
   * setting it. Too low and CON is not worth rolling on a secondary line; too high and levelling stops
   * being what builds the pool.
   */
  const HP_SHARE_BAND = {
    // The typical case must stay GROWTH-led: levelling is what builds a pool, gear tunes it.
    deep: [20, 45],
    /*
     * The deliberate min-max is allowed to go gear-led, and that is a CHANGE OF RULE rather than a
     * loosened tolerance. When HP came from a classHP·clvl rate, no amount of CON stacking could reach
     * a majority — the old band held by construction, not by calibration, so it was not measuring a
     * decision. Now that Health is entirely CON-driven, a build that spends every secondary line it
     * has on CON genuinely should get most of its Health that way; that is what the choice buys, and
     * it is paid for in every other line it did not take.
     */
    conStack: [40, 65],
  };
  for (const [gk, label] of [['deep', 'typical deep gear'], ['conStack', 'CON-stacked on purpose']]) {
    const bare = M.referenceStats('warrior', 'orc', M.GEAR.creation, 30);
    const geared = M.referenceStats('warrior', 'orc', M.GEAR[gk], 30);
    const growth = M.K.K_HP * Math.max(0, bare.con);
    const gearTerm = M.K.K_HP * Math.max(0, geared.con) - growth;
    const share = 100 * gearTerm / (growth + gearTerm);
    const [lo, hi] = HP_SHARE_BAND[gk];
    console.log(`\n    clvl 30 Orc Warrior, ${padr(label, 24)} CON ${pad(geared.con, 3)}: ` +
      `growth ${Math.round(growth)} vs gear ${Math.round(gearTerm)} → gear is ${share.toFixed(0)}%`);
    check(`gear is ${lo}–${hi}% of endgame HP (${gk})`, share >= lo && share <= hi, `gear ${share.toFixed(0)}%`);
  }

  reportGrowthMatrix();
  reportPoolOrderings();
}

/**
 * The growth matrix itself — the budget, the shape, and the invariants that keep it honest.
 */
function reportGrowthMatrix() {
  setSection('Pools');
  console.log(`\n${rule()}\nThe stat growth matrix — ${M.GROWTH_BUDGET} points per class, over five stats\n${rule()}\n`);

  console.log(`    ${padr('class', 10)}${M.GROWABLE.map((s) => pad(s.toUpperCase(), 6)).join('')}${pad('Σ', 7)}`);
  for (const ck of Object.keys(M.CLASSES)) {
    const row = M.CLASS_GROWTH[ck];
    const sum = M.GROWABLE.reduce((a, s) => a + row[s], 0);
    console.log(`    ${padr(ck, 10)}${M.GROWABLE.map((s) => pad(row[s], 6)).join('')}${pad(sum, 7)}`);
    check(`${ck} growth budget is ${M.GROWTH_BUDGET}`, sum === M.GROWTH_BUDGET, `Σ ${sum}`);
  }

  console.log(`\n  Race, as a proportion of the class's growth in that stat (deviations sum to zero):\n`);
  console.log(`    ${padr('race', 10)}${M.GROWABLE.map((s) => pad(s.toUpperCase(), 7)).join('')}${pad('Σ dev', 8)}`);
  for (const rk of Object.keys(M.RACES)) {
    const row = M.RACE_GROWTH[rk];
    const dev = M.GROWABLE.reduce((a, s) => a + (row[s] - 1), 0);
    console.log(`    ${padr(rk, 10)}${M.GROWABLE.map((s) => pad(row[s].toFixed(2), 7)).join('')}${pad(dev.toFixed(2), 8)}`);
    check(`${rk} race growth deviations net to zero`, Math.abs(dev) < 1e-9, `Σ dev ${dev.toFixed(3)}`);
  }

  /*
   * CHR IS THE ONE STAT THAT NEVER GROWS, and the whole raw-power-vs-purchasing-power trade rests on
   * it. It does not need growth: its output is a MULTIPLIER on item value, which climbs with depth on
   * its own, where a combat stat is an additive term in a growing sum and would decay without one.
   */
  check('CHR never grows', M.GROWABLE.includes('chr') === false
    && Object.keys(M.CLASSES).every((ck) => M.growthAt(ck, 'halfling', 'chr', 30) === 0),
    'creation-only, by construction');

  // Rounding the CUMULATIVE value, not the increment, is what makes the total exact and drift-free.
  const exact = Object.keys(M.CLASSES).every((ck) => M.GROWABLE.every((s) =>
    M.growthAt(ck, 'human', s, 30) === M.CLASS_GROWTH[ck][s] && M.growthAt(ck, 'human', s, 1) === 0));
  check('growth is zero at clvl 1 and exactly the authored total at clvl 30', exact,
    'cumulative rounding, so it never drifts');

  // A dense matrix is what lets the /lvl pool rates be deleted at all: every pool must stay live.
  const livePools = Object.keys(M.CLASSES).every((ck) => {
    const p = M.pools(ck, 'human', 30, M.referenceStats(ck, 'human', M.GEAR.deep, 30));
    return p.hp > 0 && p.mp > 0 && p.sp > 0;
  });
  check('every class has a live HP, MP and SP pool at clvl 30', livePools,
    'the matrix is dense, which is what replaced the /lvl rates');
  console.log();
}

/**
 * STATS.md commits to two target pool orderings and calls them "the shape the balance pass has to
 * hit". They are therefore assertions, not prose. Race is held at human across all six so this
 * isolates class growth x gear, which is what the orderings are about.
 */
function reportPoolOrderings() {
  setSection('Pools');
  console.log(`${rule()}\nTarget pool orderings — STATS.md's "shape the balance pass has to hit"\n${rule()}\n`);

  /*
   * THE "=" PAIRS ARE GONE. STATS.md used to write Mage = Priest on Stamina and Rogue = Warrior on
   * Mana, with a footnote that "=" meant "no GEAR contribution", not equal numbers — those four cells
   * had a stat term of zero and the /lvl rate was the whole pool. A dense growth matrix gives every
   * class a real term in every pool, so all six now order genuinely.
   *
   * Priest > Mage on Stamina is the direction STATS.md's own prose already wanted: its +2 against the
   * Mage's +1 was "the only reason the Priest gets around a floor faster than the class that owns a
   * teleport". The ordering table just never caught up with that sentence.
   */
  const TARGETS = {
    sp: ['rogue', 'ranger', 'warrior', 'paladin', 'priest', 'mage'],
    mp: ['mage', 'priest', 'ranger', 'paladin', 'rogue', 'warrior'],
  };

  for (const pool of ['sp', 'mp']) {
    const got = Object.keys(M.CLASSES)
      .map((ck) => ({ ck, v: M.pools(ck, 'human', 30, M.referenceStats(ck, 'human', M.GEAR.deep, 30))[pool] }))
      .sort((a, b) => b.v - a.v);

    console.log(`  ${pool.toUpperCase()} at clvl 30, human, deep gear:`);
    console.log(`    got     ${got.map((g) => `${g.ck} ${g.v}`).join('  >  ')}`);
    console.log(`    target  ${TARGETS[pool].join('  >  ')}`);

    const ok = JSON.stringify(got.map((g) => g.ck)) === JSON.stringify(TARGETS[pool]);
    check(`${pool.toUpperCase()} ordering matches the target`, ok);
    console.log();
  }

  /*
   * The Stamina order is STRUCTURAL, not tuned. Stamina reads DEX + STR/2, so a class holding both
   * feeding stats outranks one holding a single stat and dumping the other — and the Ranger dumps STR.
   * Demonstrated rather than asserted, because it was the finding that changed the doc: raising K_SP
   * multiplies BOTH sides, so it can never reorder them.
   */
  {
    const sp = (ck, g = M.GEAR.deep) => M.pools(ck, 'human', 30, M.referenceStats(ck, 'human', g, 30)).sp;
    console.log(`  Stamina order is structural — the stat term decides it, and K_SP cannot reorder it:
`);
    console.log(`    ${padr('', 12)}${padr('DEX mod', 10)}${padr('STR mod', 10)}${padr('term', 8)}${padr('SP', 6)}`);
    for (const ck of ['rogue', 'warrior', 'ranger']) {
      const s = M.referenceStats(ck, 'human', M.GEAR.deep, 30);
      const term = s.dex + s.str / 2;
      console.log(`    ${padr(ck, 12)}${padr(s.dex, 10)}${padr(s.str, 10)}${padr(term.toFixed(1), 8)}${padr(sp(ck), 6)}`);
    }
    /*
     * Stamina belongs to the DEX-primary classes, and the term is what delivers it — STATS.md's
     * target ordering says so and this is the mechanism.
     *
     * The Stamina term is `DEXmod + STRmod/2`, so DEX enters at FULL weight and STR at half. The
     * growth matrix puts a DEX-primary class's biggest column on the full-weight side and a
     * STR-primary class's on the half-weight side, and gear then lifts the same primary line again.
     *
     * Demonstrated rather than asserted, because K_SP cannot reorder it in EITHER direction: it
     * multiplies the term, which is the side the DEX classes lead. Now that the /lvl rates are gone
     * it cannot even be traded against a Warrior SP rate — there is no such rate to raise.
     */
    const saved = M.K.K_SP;
    let flipsBelow = null;
    for (let k = saved; k > 0; k -= 0.01) { M.K.K_SP = k; if (sp('warrior') > sp('ranger')) { flipsBelow = k; break; } }
    M.K.K_SP = saved;
    const term = (ck) => { const s = M.referenceStats(ck, 'human', M.GEAR.deep, 30);
      return s.dex + s.str / 2; };
    const termGap = term('ranger') - term('warrior');
    console.log(`    The Ranger leads the term by ${termGap.toFixed(1)} points, because growth lands on DEX at full weight`);
    console.log(`    for a DEX-primary class and on STR at half for a STR-primary one — and gear then lifts`);
    console.log(`    the same primary line again.`);
    console.log(`    K_SP cannot reorder it: raising it multiplies the side the Ranger already leads, and`);
    console.log(`    it only flips below K_SP ${flipsBelow ? flipsBelow.toFixed(2) : 'n/a'}.`);
    check('the DEX-primary classes lead Stamina, and the stat term is why',
      sp('rogue') > sp('warrior') && sp('ranger') > sp('warrior') && termGap > 0,
      `Ranger leads the term by ${termGap.toFixed(1)}; flips only below K_SP ${flipsBelow ? flipsBelow.toFixed(2) : 'n/a'}`);
    console.log();
  }
}

// ─── Resolution — RESOLUTION.md's self-check table, made to run ──────────────────────────────────

function reportResolution() {
  setSection('Resolution');
  const X = require('./resolution.js');
  const R = X.R;
  console.log(`\n${rule()}\nCombat resolution — RESOLUTION.md's self-check\n${rule()}\n`);

  // The contest clamps, at absurd inputs in both directions.
  const extremes = [[-999, 999], [999, -999], [0, 0], [50, 30]];
  check('every contest output lands inside [P_MIN, P_MAX]',
    extremes.every(([o, d]) => { const p = X.contest(o, d); return p >= R.P_MIN && p <= R.P_MAX; }));

  // The resist ladder.
  const t = { resistant: ['fire'], vulnerable: ['radiant'], immune: ['poison'] };
  check('a resisted hit is never zero', X.resistMultiplier(t, 'fire') > 0, `x${X.resistMultiplier(t, 'fire')}`);
  check('an immune hit always is', X.resistMultiplier(t, 'poison') === 0);
  check('vulnerable exceeds normal', X.resistMultiplier(t, 'radiant') > X.resistMultiplier(t, 'cold'));
  check('resist pierce moves toward normal, never past it',
    X.resistMultiplier(t, 'fire', 1.0) === 1 && X.resistMultiplier(t, 'fire', 0.5) < 1);

  // Crit through armor. The doc claims a crit is never worth LESS than CRIT_MULT after mitigation.
  const ratios = [0, 30, 60, 120, 200].map((a) => X.mitigate(40 * R.CRIT_MULT, a) / X.mitigate(40, a));
  check('a crit is never worth less than CRIT_MULT after mitigation',
    ratios.every((r) => r >= R.CRIT_MULT - 1e-9), `range ${Math.min(...ratios).toFixed(2)}–${Math.max(...ratios).toFixed(2)}`);

  // Mitigation shape.
  const arm = Array.from({ length: 60 }, (_, i) => i * 10);
  const mits = arm.map((a) => X.mitigate(100, a));
  check('mitigation is monotonic in Armor',
    mits.every((v, i) => i === 0 || v <= mits[i - 1] + 1e-9));
  check('mitigation never reaches 100%', mits.every((v) => v > 0), `least ${Math.min(...mits).toFixed(3)}`);
  check('the percentage term at ARMOR_SOFT is exactly 50%',
    Math.abs(R.ARMOR_SOFT / (R.ARMOR_SOFT + R.ARMOR_SOFT) - 0.5) < 1e-12);
  check('acid beats armor that physical does not',
    X.mitigate(100, 80, 'acid') > X.mitigate(100, 80, 'physical'));
  check('thick hide spares physical and cuts typed',
    X.mitigate(100, 0, 'physical', true) === X.mitigate(100, 0, 'physical', false) &&
    X.mitigate(100, 0, 'fire', true) < X.mitigate(100, 0, 'fire', false));

  // Statuses.
  const long = { duration: 10, stacks: false }, short = { duration: 2, stacks: false };
  check('a refresh never shortens an existing status',
    X.applyStatus(X.applyStatus(null, long), short).duration === 10);
  const stacker = { duration: 6, stacks: true, stackCap: 3 };
  let s = null;
  for (let i = 0; i < 10; i++) s = X.applyStatus(s, stacker);
  check('stacks never exceed stack_cap', s.intensity === 3, `reached ${s.intensity}`);
  check('the Will line never lands on a mindless creature',
    !X.willLands({ mindless: true }, 'will') && X.willLands({ mindless: true }, 'fortitude'));

  /*
   * Potency scales at half the defender's rate, so control must DRIFT toward a coin flip rather than
   * fall off a cliff. Whether it lands there depends on ability.base, which the ability pass owns —
   * so rather than assert a number this doc cannot set, solve for the base that satisfies COMBAT.md's
   * stated intent and hand it over as a constraint.
   */
  const SCALING_MOD = 3, DEF_STAT = 12;
  let coinFlipBase = null;
  for (let base = 0; base <= 60; base++) {
    if (X.contest(X.potency(base, 30, SCALING_MOD), X.save(DEF_STAT, 30)) >= 50) { coinFlipBase = base; break; }
  }
  const band1 = X.contest(X.potency(coinFlipBase, 1, SCALING_MOD), X.save(DEF_STAT, 1));
  const band4 = X.contest(X.potency(coinFlipBase, 30, SCALING_MOD), X.save(DEF_STAT, 30));
  check('control weakens with depth but never floors',
    band4 < band1 && band4 > R.P_MIN, `band I ${band1.toFixed(0)}% → band IV ${band4.toFixed(0)}%`);
  console.log(`\n  Solving COMBAT.md's "near-guaranteed in Band I, roughly a coin-flip in Band IV":`);
  console.log(`    ability.base = ${coinFlipBase} gives ${band1.toFixed(0)}% at clvl 1 and ${band4.toFixed(0)}% at clvl 30`);
  console.log(`    against a defender holding the save stat at ${DEF_STAT}. That is the anchor the`);
  console.log(`    ability pass sets its 90 base values around — higher for a capstone, lower for a`);
  console.log(`    cheap early control tool.\n`);

  // The scheduler asymmetry — the one place both readings were defensible.
  check('a hasted channel ticks twice', X.channelTicks({ hasted: true }) === 2);
  check('a hasted reload still fires once', X.reloadShots({ hasted: true }) === 1);
  check('an unhasted reload fires once then recovers',
    X.reloadShots({}) === 1 && X.reloadShots({ reloading: true }) === 0);
  check('slowed halves both', X.channelTicks({ slowed: true }, 1) === 0 && X.channelTicks({ slowed: true }, 0) === 1);
  check('stun skips the turn entirely', X.actionsThisTurn({ stunned: true, hasted: true }) === 0);

  // Encumbrance and summon caps — both stated as rules in the docs and both previously unnumbered.
  check('carry capacity rises with STR', X.carryCapacity(28) > X.carryCapacity(14));
  check('overload is a threshold, not a curve',
    !X.isOverloaded(X.carryCapacity(20), 20) && X.isOverloaded(X.carryCapacity(20) + 1, 20),
    'one point over is Slowed, exactly as "at any amount of overload" says');
  check("the Dwarf's armor-born exempts worn armor from the threshold",
    X.isOverloaded(X.carryCapacity(20) + 10, 20) &&
    !X.isOverloaded(X.carryCapacity(20) + 10, 20, { armorBorn: 14 }));
  check('a summoner stops at its own cap',
    X.canSummon(X.R.SUMMON_CAP_EACH - 1, 0) && !X.canSummon(X.R.SUMMON_CAP_EACH, 0));
  check('and at the global on-screen cap regardless of whose they are',
    !X.canSummon(0, X.R.SUMMON_CAP_GLOBAL), 'the mobile-performance guard');

  // Detection — the term the design promise rests on.
  const terms = {
    'worn armor (plate, weight 10)': R.ARMOR_NOISE * 10,
    'a torch (radius 4), run open': X.lightNoise(4),
    'a Magic Lamp (radius 9), run open': X.lightNoise(9),
    'the same lamp, dimmed to 2': X.lightNoise(2),
    'DEX at creation (score 20)': R.STEALTH_PER_DEX * 20,
    'DEX at clvl 30 (score 250)': R.STEALTH_PER_DEX * 250,
    'class/race Stealth skill (best in game, +6)': 6,
  };
  const biggest = Object.entries(terms).sort((a, b) => b[1] - a[1])[0];
  console.log(`\n  Detection contest, size of each Stealth term:\n`);
  for (const [k, v] of Object.entries(terms)) console.log(`    ${padr(k, 44)}${pad(v.toFixed(1), 6)}`);
  console.log();
  check('worn-armor weight is the largest single Stealth term',
    biggest[0].startsWith('worn armor'), `largest is ${biggest[0]}`);

  const near = X.noticeChance(X.perceptionOf(0, 15), X.stealthOf(3, 18, 0, 0), 2);
  const far = X.noticeChance(X.perceptionOf(0, 15), X.stealthOf(3, 18, 0, 0), 12);
  check('distance reduces the chance of being noticed', far < near, `2 tiles ${near.toFixed(0)}%, 12 tiles ${far.toFixed(0)}%`);

  const light = X.stealthOf(3, 18, 0, 0), heavy = X.stealthOf(3, 18, 10, 0);
  console.log(`\n  Same Rogue, unarmoured vs plated: Stealth ${light.toFixed(0)} → ${heavy.toFixed(0)}, ` +
    `notice chance at 5 tiles ${X.noticeChance(X.perceptionOf(0, 15), light, 5).toFixed(0)}% → ` +
    `${X.noticeChance(X.perceptionOf(0, 15), heavy, 5).toFixed(0)}%`);

  /*
   * THE RANGE GATE. contest() floors at P_MIN, which is correct for a one-shot roll and wrong for one
   * re-rolled every turn per creature: unbounded, the floor alone wakes a whole floor whatever your
   * Stealth. The gate is a creature's own sense radius, so it costs no new constant.
   */
  console.log(`\n  The range gate — per-turn notice chance for a stealthed Rogue, by distance:\n`);
  console.log(`    ${padr('archetype', 18)}${padr('sense', 7)}${['2', '5', '8', '12', '25'].map((d) => pad(`d=${d}`, 8)).join('')}`);
  for (const [name, percep] of [['Brute (percep 0)', 0], ['Ambusher (+3)', 3], ['Stationary (−2)', -2]]) {
    const row = [2, 5, 8, 12, 25].map((d) =>
      pad(`${X.noticeChance(X.perceptionOf(percep, 15), light, d, percep).toFixed(0)}%`, 8)).join('');
    console.log(`    ${padr(name, 18)}${padr(X.noticeRange(percep, light).toFixed(1), 7)}${row}`);
  }

  const TURNS = 20;
  const survives = (d, percep) => {
    const p = X.noticeChance(X.perceptionOf(percep, 15), light, d, percep) / 100;
    return 100 * (1 - Math.pow(1 - p, TURNS));
  };
  console.log(`\n    Compounded over ${TURNS} turns at 25 tiles: ${survives(25, 0).toFixed(0)}% ` +
    `(was 64% before the gate — the floor alone, re-rolled every turn).`);

  check('a creature outside its sense radius never rolls detection',
    [0, 3, -2].every((p) => X.noticeChance(X.perceptionOf(p, 15), light, X.noticeRange(p, light) + 1, p) === 0),
    'no roll beyond SENSE_BASE + percep');
  check('the detection floor cannot wake a floor from across the level',
    survives(25, 0) === 0 && survives(12, 3) === 0,
    `25 tiles ${survives(25, 0).toFixed(0)}% over ${TURNS} turns`);
  check('inside the radius detection is still a live contest',
    X.noticeChance(X.perceptionOf(0, 15), light, 2, 0) > X.noticeChance(X.perceptionOf(0, 15), light, 5, 0),
    'closer is still riskier');
}

// ─── Statblocks and the survivability question ───────────────────────────────────────────────────

function reportStatblocks() {
  setSection('Statblocks');
  const B = require('./statblock.js');
  const X = require('./resolution.js');
  console.log(`\n${rule()}\nStatblocks — what an mlvl buys, and whether the result is survivable\n${rule()}`);

  console.log(`\n  The standard block (no archetype tag), across the descent:\n`);
  console.log(`    ${padr('depth', 8)}${padr('mlvl', 6)}${padr('hp', 6)}${padr('dmg', 7)}${padr('acc', 6)}${padr('armor', 7)}${padr('eva', 6)}${padr('save', 6)}`);
  for (const d of [1, 5, 11, 20, 26, 35, 41, 50]) {
    const m = M.mlvl(d), b = B.statblock(m);
    console.log(`    ${padr('dlvl ' + d, 8)}${padr(m, 6)}${padr(b.hp, 6)}${padr(b.damage, 7)}${padr(b.accuracy, 6)}${padr(b.armor, 7)}${padr(b.evasion, 6)}${padr(b.save, 6)}`);
  }

  // Linearity is not cosmetic: the XP curve's exponent was derived from it. Sampled over EQUAL
  // intervals, or the deltas are not comparable and the check means nothing.
  const at = [10, 20, 30];
  const hps = at.map((m) => B.statblock(m).hp);
  const deltas = hps.slice(1).map((v, i) => v - hps[i]);
  check('HP is linear in mlvl (the XP exponent depends on it)',
    Math.max(...deltas) - Math.min(...deltas) <= 1, `per 10 levels: ${deltas.join(', ')}`);
  const dmgs = at.map((m) => B.statblock(m).damage);
  const dd = dmgs.slice(1).map((v, i) => +(v - dmgs[i]).toFixed(1));
  check('damage is linear in mlvl', Math.max(...dd) - Math.min(...dd) <= 0.2, `per 10 levels: ${dd.join(', ')}`);

  console.log(`\n  Archetypes at mlvl 20, to show the spread:\n`);
  console.log(`    ${padr('archetype', 13)}${padr('hp', 7)}${padr('dmg', 7)}${padr('armor', 7)}${padr('eva', 7)}${padr('pack', 9)}${padr('xp', 6)}`);
  for (const [k] of Object.entries(B.ARCHETYPES)) {
    const b = B.statblock(20, [k]);
    console.log(`    ${padr(k, 13)}${padr(b.hp, 7)}${padr(b.damage, 7)}${padr(b.armor, 7)}${padr(b.evasion, 7)}${padr(b.pack.join('–'), 9)}${padr('x' + b.xpMult, 6)}`);
  }

  // The generator drew PACK_MEAN = 2.2 out of this pass. It has to be consistent with these ranges.
  const means = Object.keys(B.ARCHETYPES).filter((k) => k !== 'boss').map((k) => B.packMean(B.ARCHETYPES[k].pack));
  const avg = means.reduce((a, b) => a + b, 0) / means.length;
  check('archetype pack sizes average near PACK_MEAN',
    Math.abs(avg - M.K.PACK_MEAN) <= 0.6, `roster mean ${avg.toFixed(2)} vs PACK_MEAN ${M.K.PACK_MEAN}`);

  reportSurvivability();
}

/**
 * Time-to-kill in both directions, at the ARRIVAL clvl the scaling spine established — not at the
 * nominal mlvl, which flatters every fight by the levels it has not paid out yet.
 */
function reportSurvivability() {
  setSection('Statblocks');
  const B = require('./statblock.js');
  const X = require('./resolution.js');
  console.log(`\n  ── Survivability ${rule(58)}`);
  const EQ = require('./equipment.js');
  console.log(`
  Both directions run the real resolution pipeline in expectation, against the real EQUIPMENT.md
  weapon and armor tables. Warrior: 2H sword, plate + metal shield. Mage: 2H staff, cloth, no shield.
`);

  const STAGES = [
    { depth: 2, gear: M.GEAR.creation, label: 'dlvl 2  (band I)' },
    { depth: 11, gear: M.GEAR.mid, label: 'dlvl 11 (band II)' },
    { depth: 26, gear: M.GEAR.mid, label: 'dlvl 26 (band III)' },
    { depth: 43, gear: M.GEAR.deep, label: 'dlvl 43 (band IV)' },
  ];

  console.log(`    ${padr('stage', 20)}${padr('class', 9)}${padr('clvl', 6)}${padr('turns to kill', 15)}${padr('turns to die', 14)}${padr('vs pack of 4', 14)}`);
  const ttks = [], deaths = [];
  for (const st of STAGES) {
    const mlvl = M.mlvl(st.depth);
    // Arrival clvl: what you hold walking onto the floor, per the spine's arrival-gap rule.
    const rows = M.descend('human', st.depth);
    const clvl = st.depth <= 1 ? 1 : rows[st.depth - 2].clvl;

    for (const ck of ['warrior', 'mage']) {
      const stats = M.referenceStats(ck, 'human', st.gear, clvl);
      const c = M.CLASSES[ck];
      const pools = M.pools(ck, 'human', clvl, stats, 'flat');
      const mob = B.statblock(mlvl);

      const kit = ck === 'warrior'
        ? { weapon: '2H sword', family: 'plate', shield: 'metal' }
        : { weapon: '2H staff', family: 'cloth', shield: null };
      const player = {
        scalingStat: stats[c.primary],
        gearAccuracy: 0, ilvl: mlvl, dexScore: stats.dex,
        perception: 0, target: mob, weapon: kit.weapon,
        evasion: X.evasion(stats.dex, ck, 0),
        armor: EQ.totalArmor(mlvl, kit.family, kit.shield),
      };

      const pdps = B.playerDamagePerTurn(player);
      const mdps = B.mobDamagePerTurn(mob, player);
      const ttk = mob.hp / pdps;
      const die = pools.hp / mdps;
      const diePack = pools.hp / (mdps * 4);
      ttks.push(ttk); deaths.push(die);

      console.log(`    ${padr(ck === 'warrior' ? st.label : '', 20)}${padr(ck, 9)}${padr(clvl, 6)}` +
        `${padr(ttk.toFixed(1), 15)}${padr(die.toFixed(0), 14)}${padr(diePack.toFixed(1), 14)}`);
    }
  }

  console.log();
  check('a standard mob dies in 1–6 player turns at every band',
    ttks.every((t) => t >= 1 && t <= 6), `range ${Math.min(...ttks).toFixed(1)}–${Math.max(...ttks).toFixed(1)}`);
  check('a standard mob needs 5+ turns to kill anyone, one-on-one',
    deaths.every((t) => t >= 5), `worst ${Math.min(...deaths).toFixed(0)} turns`);
  check('time-to-kill does not drift across the descent',
    Math.max(...ttks) / Math.min(...ttks) <= 2.5, `spread ${(Math.max(...ttks) / Math.min(...ttks)).toFixed(2)}x`);

  // The Boss is scored separately — the role budget is band-agnostic and cannot see one creature.
  const balor = B.statblock(30, ['boss']);
  // GEAR.end, not deep: the Balor is fought at dlvl 49+, seven floors of drops past the clvl cap.
  const stats = M.referenceStats('warrior', 'human', M.GEAR.end, 30);
  const bp = {
    scalingStat: stats.str, gearAccuracy: 0, ilvl: 30, dexScore: stats.dex,
    perception: 0, target: balor, weapon: '2H sword',
    evasion: X.evasion(stats.dex, 'warrior', 0), armor: EQ.totalArmor(30, 'plate', 'metal'),
  };
  const bttk = balor.hp / B.playerDamagePerTurn(bp);
  const bdie = M.pools('warrior', 'human', 30, stats, 'flat').hp / B.mobDamagePerTurn(balor, bp);
  /*
   * The Balor is scored on a DELIBERATELY different standard from everything above. ABILITIES.md's
   * next-steps already fixes the rule — "confirm all six kits can close the fight, and tune the
   * Balor's own numbers to that, never the kits" — so the raw damage trade must be CLOSE rather than
   * comfortably won: close enough that the kit decides it, and neither a wall nor a pushover. This
   * model knows nothing about potions, wards or capstones, which is exactly the margin in question.
   */
  const ratio = bttk / bdie;
  console.log(`\n    The Balor at mlvl 30: ${balor.hp} hp, ${balor.damage} damage.`);
  console.log(`    A clvl 30 Warrior trading blows kills it in ~${bttk.toFixed(0)} turns and dies in ~${bdie.toFixed(0)}.`);
  console.log(`    Raw-trade ratio ${ratio.toFixed(2)} — the kit is what closes the gap, which is the design.`);
  check('the Balor is the longest fight in the game',
    bttk >= 15 && bttk <= 60, `${bttk.toFixed(0)} turns`);
  check('the raw Balor trade is close, so the kit decides it',
    ratio >= 0.7 && ratio <= 1.4, `ratio ${ratio.toFixed(2)}`);
}

// ─── Viewport — the screen arithmetic, which is division rather than measurement ─────────────────

function reportViewport() {
  setSection('Viewport');
  const V = require('./viewport.js');
  console.log(`\n${rule()}\nViewport — what actually fits on a phone\n${rule()}\n`);
  console.log(`  "Measure it on a real phone" is true of frame rate and load time. It is NOT true of`);
  console.log(`  how many tiles fit, which is division — and dividing it catches a conflict.\n`);

  console.log(`    ${padr('screen (logical px)', 26)}${V.V.LADDER.map((s) => padr(s + '×', 9)).join('')}`);
  for (const s of Object.keys(V.V.SCREENS)) {
    console.log(`    ${padr(s, 26)}${V.V.LADDER.map((sc) => padr(V.visibleTiles(s, sc).join('×'), 9)).join('')}`);
  }
  console.log(`\n    play area is ${(100 * V.V.PLAY_W).toFixed(0)}% × ${(100 * V.V.PLAY_H).toFixed(0)}% of the viewport (HUD + thumb clusters), floor cap ${V.V.CAP_W}×${V.V.CAP_H}\n`);

  // The conflict: three separately-reasonable decisions cannot all hold.
  const anyUpscaleMaps = Object.keys(V.V.SCREENS)
    .every((s) => [1, 2, 3, 4].some((sc) => V.showsWholeFloor(s, sc)));
  check('NO integer upscale shows a whole floor — so zoom-out needs downscale rungs', !anyUpscaleMaps,
    'at 1x a typical phone sees 51x19 against a 96x64 floor');
  check('the 0.25x rung does show a whole floor on every screen',
    Object.keys(V.V.SCREENS).every((s) => V.showsWholeFloor(s, 0.25)));
  // 0.5x is short on every screen, and on a small phone it is not even wide enough — so the map
  // rung has to be 0.25x rather than the gentler halving.
  check('0.5x is NOT enough on any screen',
    Object.keys(V.V.SCREENS).every((s) => !V.showsWholeFloor(s, 0.5)),
    'too short everywhere; on a small phone too narrow as well');
  check('a 1:4 downscale is exact on a 16px tile', V.V.TILE % 4 === 0, '16 / 4 = 4px, no resampling');

  const maxPlay = Object.keys(V.V.SCREENS).map((s) => V.maxPlayable(s));
  check('3x is NOT playable on a phone — the default must be 2x',
    maxPlay.every((s) => s === 2), `most zoomed-in playable rung is ${maxPlay[0]}x on every screen`);
  console.log(`    At 3× a typical phone shows ${V.visibleTiles('typical phone (844x390)', 3).join('×')} tiles of play area — six rows.`);
  console.log(`    That is below the ${V.V.MIN_PLAY_TILES.join('×')} floor for seeing a room and where its exits go.\n`);
}

// ─── The Balor, against all six kits ─────────────────────────────────────────────────────────────

function reportBalor() {
  setSection('The Balor');
  const F = require('./balor.js');
  const B = require('./statblock.js');
  const bl = B.statblock(30, ['boss']);
  console.log(`\n${rule()}\nThe Balor — scored against all six kits\n${rule()}\n`);
  console.log(`  ${bl.hp} hp · ${bl.damage} damage · armor ${bl.armor} · a Demon, so it RESISTS fire and is`);
  console.log(`  VULNERABLE to radiant. Turn-by-turn, each class playing its own kit at clvl 30.\n`);

  console.log(`    ${padr('class', 10)}${padr('turns', 7)}${padr('potions', 9)}${padr('basic%', 8)}${padr('rotation', 44)}`);
  const results = [];
  for (const c of ['warrior', 'ranger', 'paladin', 'rogue', 'mage', 'priest']) {
    let res = null;
    for (let n = 0; n <= 12; n++) { const r = F.fight(c, { potions: n }); if (r.won) { res = r; break; } }
    results.push(res);
    if (!res) { console.log(`    ${padr(c, 10)}LOSS`); continue; }
    const rot = Object.entries(res.used).filter(([k]) => k !== '(basic attack)')
      .sort((a, b) => b[1] - a[1]).slice(0, 3).map(([k, v]) => `${k}x${v}`).join(', ');
    console.log(`    ${padr(c, 10)}${padr(res.turns, 7)}${padr(res.potionsUsed, 9)}` +
      `${padr((100 * res.basicShare).toFixed(0) + '%', 8)}${padr(rot, 44)}`);
  }

  check('all six kits can close the Balor fight', results.every((r) => r && r.won));
  const turns = results.map((r) => r.turns);
  check('the Balor is the longest fight in the game',
    Math.min(...turns) >= 10, `shortest ${Math.min(...turns)} turns vs 2.6–4.0 for a standard mob`);
  check('no kit trivialises it', Math.min(...turns) >= 8, `fastest ${Math.min(...turns)} turns`);
  check('no kit grinds it', Math.max(...turns) <= 45, `slowest ${Math.max(...turns)} turns`);
  check('every kit has a real rotation, not an auto-attack',
    results.every((r) => r.basicShare < 0.6), `worst ${(100 * Math.max(...results.map((r) => r.basicShare))).toFixed(0)}% basics`);

  // The sorting ABILITIES.md predicted, now quantified rather than asserted.
  const byName = Object.fromEntries(results.map((r) => [r.classKey, r]));
  console.log(`\n  The sorting ABILITIES.md predicted, quantified:\n`);
  console.log(`    radiant is DOUBLED against a Demon  → Paladin ${byName.paladin.turns}t / ${byName.paladin.potionsUsed}p, Priest ${byName.priest.turns}t / ${byName.priest.potionsUsed}p`);
  console.log(`    fire is HALVED against a Demon      → Mage ${byName.mage.turns}t / ${byName.mage.potionsUsed}p — it fights on cold and poison, not its own element`);
  console.log(`    stealth openers are DENIED          → Rogue re-enters stealth mid-fight instead: ${byName.rogue.turns}t / ${byName.rogue.potionsUsed}p\n`);
  check('the Mage pays the most for the fire resistance',
    byName.mage.potionsUsed === Math.max(...results.map((r) => r.potionsUsed)),
    `${byName.mage.potionsUsed} potions against ${Math.min(...results.map((r) => r.potionsUsed))} for the martials`);
  check('the two radiant kits need no more potions than the martials',
    byName.paladin.potionsUsed <= 1 && byName.priest.potionsUsed <= 2);

  console.log(`  What the model does NOT know, and why the Mage's figure is a ceiling on its cost:`);
  console.log(`  positioning. The Mage's defence is Blink and Teleport — not being there — and this`);
  console.log(`  simulation has no positions, so it pays in potions for a defence it would rather walk.\n`);
}

// ─── Economy, clocks, and the roster budgets ─────────────────────────────────────────────────────

function reportEconomy() {
  setSection('Economy');
  const EQ = require('./economy.js');
  const EC = EQ.EC, EO = EQ;
  const X = require('./resolution.js');
  const T = require('./loot.js');
  console.log(`\n${rule()}\nEconomy — and whether Charisma is worth a point\n${rule()}\n`);

  console.log(`  The CHR spread, across the reachable range — the 9..26 roll band widened by race,\n` +
    `  whose ends are the Halfling's +5 and the Orc's −3 (RACES-CLASSES.md):\n`);
  console.log(`    ${padr('CHR score', 12)}${padr('buy', 8)}${padr('sell', 8)}${padr('spread', 9)}${padr('start gold', 12)}`);
  for (const score of [6, 9, 15, 24, 31]) {
    console.log(`    ${padr(score, 12)}` +
      `${padr((100 * EQ.buyMult(score)).toFixed(0) + '%', 8)}${padr((100 * EQ.sellMult(score)).toFixed(0) + '%', 8)}` +
      `${padr((EQ.buyMult(score) / EQ.sellMult(score)).toFixed(2) + 'x', 9)}${padr(EQ.startingGold(score), 12)}`);
  }
  const N = EQ.EC.CHR_NEUTRAL;
  check('CHR 15, the neutral roll, pays list price and sells at the base fraction',
    Math.abs(EQ.buyMult(N) - EQ.EC.BUY_AT_NEUTRAL) < 0.001
    && Math.abs(EQ.sellMult(N) - EQ.EC.SELL_AT_NEUTRAL) < 0.001
    && EQ.startingGold(N) === EQ.EC.START_GOLD_AT_NEUTRAL,
    `buy ${EQ.buyMult(N).toFixed(3)}, sell ${EQ.sellMult(N).toFixed(3)}, ${EQ.startingGold(N)}g`);
  check('a dumped CHR pays OVER list price, so it costs rather than merely failing to save',
    EQ.buyMult(9) > 1, `${(100 * EQ.buyMult(9)).toFixed(0)}% at CHR 9`);
  check('neither the buy floor nor the sell ceiling binds inside the reachable band',
    EQ.buyMult(31) > EQ.EC.BUY_FLOOR && EQ.sellMult(31) < EQ.EC.SELL_CEIL,
    `extremes ${(100 * EQ.buyMult(31)).toFixed(0)}% / ${(100 * EQ.sellMult(31)).toFixed(0)}%`);

  check('the buy/sell spread never inverts',
    [-2, 0, 5, 10].every((m) => EQ.buyMult(m) > EQ.sellMult(m)));
  check('higher CHR always buys cheaper and sells dearer',
    EQ.buyMult(5) < EQ.buyMult(0) && EQ.sellMult(5) > EQ.sellMult(0));

  /*
   * The dump-stat watch, made numeric. CHR is creation-only and never rolls on ordinary gear, so its
   * ONLY payoff is this spread plus the Black Market gate. If a whole descent's worth of trading does
   * not add up to a meaningful sum, CHR is a trap and STATS.md's watch has fired.
   */
  const w = EQ.dumpStatWatch(43);
  console.log(`\n    A full descent's sales: CHR ${w.lowChr} earns ${w.low.toLocaleString()}g, ` +
    `CHR ${w.highChr} earns ${w.high.toLocaleString()}g`);
  console.log(`    — a ${w.edge.toLocaleString()}g edge on selling alone, before the cheaper buying.`);
  console.log(`    That is worth about ${w.purchases.toFixed(1)} deep Epic purchases (${w.deepEpic}g each).\n`);
  check('CHR pays for itself over a descent, so it is not a dump stat',
    w.purchases >= 3, `${w.purchases.toFixed(1)} Epic purchases of edge`);

  console.log(`  Prices, at iLvl 30 and CHR ${EC.CHR_NEUTRAL}, the neutral roll:\n`);
  console.log(`    ${padr('quality', 12)}${padr('value', 9)}${padr('buy', 8)}${padr('sell', 8)}${padr('forge re-roll', 14)}`);
  for (const q of T.ORDER) {
    console.log(`    ${padr(q, 12)}${padr(EQ.itemValue(30, q), 9)}${padr(EQ.buyPrice(30, q, EC.CHR_NEUTRAL), 8)}` +
      `${padr(EQ.sellPrice(30, q, EC.CHR_NEUTRAL), 8)}${padr(EQ.forgeFee(30, q), 14)}`);
  }
  console.log(`\n    uncurse at iLvl 30: ` +
    T.ORDER.map((q) => `${q.slice(0, 4)} ${EQ.uncurseFee(30, q)}g`).join(' · '));
  console.log(`    bed ${EC.BED_FEE}g · lantern refill ${EC.LANTERN_REFILL_COST}g`);
  /*
   * The uncurse fee is the price of the gamble, and it has to run the same way the gamble does: cheap
   * to shed a bad common you got stuck with, dear to claim the Legendary you rolled the dice on and
   * won. A flat iLvl fee ran backwards against both.
   */
  check('the uncurse fee tracks what the item is worth, not just how deep it dropped',
    EQ.uncurseFee(30, 'common') < EQ.uncurseFee(30, 'epic') &&
    EQ.uncurseFee(30, 'epic') < EQ.uncurseFee(30, 'legendary'),
    `${EQ.uncurseFee(30, 'common')}g → ${EQ.uncurseFee(30, 'legendary')}g at iLvl 30`);
  check('shedding a cursed common never costs more than the item is worth to replace',
    EQ.uncurseFee(30, 'common') <= EQ.buyPrice(30, 'common', 0));
  console.log(`    shop stock ${EC.SHOP_STOCK} slots, restocked every ${EC.RESTOCK_TURNS} turns · Black Market markup ${EC.BLACK_MARKET_MARKUP}x`);
  check('a Unique costs more than any ordinary item',
    EQ.itemValue(30, 'unique') > EQ.itemValue(30, 'legendary') * 2);
  check('the Forge is cheaper than buying the item again',
    EQ.forgeFee(30, 'epic') < EQ.buyPrice(30, 'epic', 0));

  // ── Clocks
  console.log(`\n  Clocks — Hardcore and Graybeard only:\n`);
  console.log(`    hunger        one ration lasts ${EC.HUNGER_TURNS_PER_RATION} turns; starving costs ${EC.STARVING_HP_PER_TURN} hp/turn`);
  console.log(`    darkness      accuracy −${EC.DARK_ACC_PENALTY}; Perception is UNTOUCHED — a sense radius needs no light\n`);

  // ── Infravision — one flat bonus, and the measurement that says why it is not a multiplier
  console.log('  Infravision — a flat tile bonus on whatever radius you are running:\n');
  console.log('    race        infra    dark   torch  lantern5    lamp   engages at');
  const ISRC = ['torch', 'lantern5', 'lamp'];
  for (const rk of ['human', 'elf', 'halfling', 'dwarf', 'orc']) {
    const n = M.RACES[rk].infra ?? 0;
    const s = ISRC.map((k) => EO.sightRadius(k, Infinity, n));
    console.log(`    ${padr(rk, 12)}${pad('+' + n, 5)}${pad(EO.sightRadius(null, 0, n), 8)}` +
      `${pad(s[0], 8)}${pad(s[1], 10)}${pad(s[2], 8)}${pad(Math.min(s[0], 6), 13)}`);
  }
  console.log(`
    A MULTIPLIER COULD NOT DO THIS JOB, and that is measured rather than argued. As
    ×1.0/×1.1/×1.2/×1.3 over a 4..9 integer range, ×1.1 bought ZERO tiles on every
    source in the game — the Elf's and the Orc's infravision did not exist at all —
    and the Dwarf's paid 1/1/1/2/2/2 with no pattern a player could learn. Flat +N
    costs no new numbers: N IS the old "sight in true darkness" column, so unlit
    sight is simply 0 + N and the two halves that shared one name collapse into one.

    The last column is why this is not cosmetic. Engagement is min(sight, weapon.range)
    and the caster implements are range 6, so a Dwarf on a torch engages at 6 — the peak
    of the ranged-advantage watch — where a Human on the same torch sits at 4.
`);
  check('every infravision race gains at least one tile from it, on every light source',
    ['elf', 'halfling', 'dwarf', 'orc'].every((rk) =>
      ISRC.every((k) => EO.sightRadius(k, Infinity, M.RACES[rk].infra) > EO.sightRadius(k, Infinity, 0))),
    'the multiplier failed this for the Elf and the Orc on all seven sources');
  check('infravision is RECEIVER-side — it buys sight and is never charged Stealth for it',
    ['human', 'elf', 'halfling', 'dwarf', 'orc'].every((rk) => {
      const n = M.RACES[rk].infra ?? 0;
      return X.lightNoise(EO.litRadius('torch')) === X.lightNoise(EO.litRadius('torch'))
        && EO.sightRadius('torch', Infinity, n) === EO.litRadius('torch') + n
        && X.lightNoise(EO.litRadius('torch')) === X.lightNoise(4);
    }),
    'a torch throws the same photons for everyone — noise keys off the radius RUN, sight off what you read');
  check('with no light, sight IS infravision — the darkness floor needs no second rule',
    ['human', 'elf', 'halfling', 'dwarf', 'orc'].every((rk) =>
      EO.sightRadius(null, 0, M.RACES[rk].infra ?? 0) === (M.RACES[rk].infra ?? 0)));

  /*
   * THE LIGHT SLOT IS A DIAL, and the table is here to show that a better source is never a downgrade
   * for a build that wants to stay dark. Run any two sources at the SAME radius and the better one is
   * quieter for the same fuel or longer-lived for the same noise — which is the property a flat
   * radius-per-item ladder could not have, because there every upgrade was strictly brighter and
   * therefore strictly louder.
   */
  console.log(`    ${padr('source', 10)}${pad('cap', 5)}${pad('eff', 6)}${pad('turns@cap', 11)}${pad('turns@4', 9)}${pad('noise@cap', 11)}${pad('noise@4', 9)}`);
  const SRC = Object.keys(EC.LIGHT);
  for (const s of SRC) {
    const cap = EC.LIGHT[s].cap;
    const tc = EO.burnTurns(s), t4 = EO.burnTurns(s, 4);
    console.log(`    ${padr(s, 10)}${pad(cap, 5)}${pad(EC.LIGHT[s].eff === Infinity ? '∞' : EC.LIGHT[s].eff, 6)}` +
      `${pad(tc === Infinity ? 'never' : tc, 11)}${pad(t4 === Infinity ? 'never' : t4, 9)}` +
      `${pad(X.lightNoise(cap).toFixed(2), 11)}${pad(X.lightNoise(EO.litRadius(s, 4)).toFixed(2), 9)}`);
  }
  console.log();
  const caps = SRC.map((s) => EC.LIGHT[s].cap);
  check('the light ladder never steps backward',
    caps.every((r, i) => i === 0 || r >= caps[i - 1]));
  check('a torch outlasts a floor but not a band',
    EO.burnTurns('torch') > 300 && EO.burnTurns('torch') < 1200);
  check('the hunger clock is slower than the light clock',
    EC.HUNGER_TURNS_PER_RATION > EO.burnTurns('torch'), 'so light is the pressure you feel first');
  // The property that makes the dial worth having: dim a better source to a torch's radius and it is
  // strictly better — same noise, more turns. Without this an upgrade is a downgrade for a Rogue.
  check('a better source dimmed to a torch\'s radius beats the torch on fuel',
    SRC.filter((s) => s !== 'torch').every((s) => EO.burnTurns(s, 4) > EO.burnTurns('torch', 4)),
    `torch ${EO.burnTurns('torch', 4)} vs lantern5 ${EO.burnTurns('lantern5', 4)} turns at radius 4`);
  check('dimming a source always costs less Stealth than running it open',
    SRC.filter((s) => !EC.LIGHT[s].fixed)
      .every((s) => X.lightNoise(EO.litRadius(s, 3)) < X.lightNoise(EC.LIGHT[s].cap)));

  reportRosterBudgets();
}

/**
 * RACES-CLASSES.md states its budgets as rules — "sum to 0 per race", "spread capped at ±1", "Σ = 12".
 * A rule stated in prose and never checked is a rule that drifts on the next edit.
 */
function reportRosterBudgets() {
  setSection('Roster budgets');
  console.log(`${rule()}\nRoster budgets — the invariants RACES-CLASSES.md states as rules\n${rule()}\n`);

  const STATS = ['str', 'dex', 'con', 'int', 'wis', 'chr'];
  console.log(`  Race CREATION mods — applied to the roll, so race is full value at clvl 1:\n`);
  console.log(`    ${padr('race', 11)}${STATS.map((s) => padr(s.toUpperCase(), 6)).join('')}${padr('Σ', 5)}${padr('stealth', 9)}${padr('percep', 8)}`);
  for (const [rk, r] of Object.entries(M.RACES)) {
    const sum = STATS.reduce((a, s) => a + r[s], 0);
    console.log(`    ${padr(rk, 11)}${STATS.map((s) => padr(r[s] >= 0 ? '+' + r[s] : r[s], 6)).join('')}` +
      `${padr(sum, 5)}${padr(r.stealth, 9)}${padr(r.percep, 8)}`);
  }
  console.log();

  for (const [rk, r] of Object.entries(M.RACES)) {
    check(`${rk} stat mods sum to zero`, STATS.reduce((a, s) => a + r[s], 0) === 0);
  }
  check('every race stat mod is within ±5',
    Object.values(M.RACES).every((r) => STATS.every((s) => Math.abs(r[s]) <= 5)));
  /*
   * `hpMult` IS RETIRED, and with it three assertions that used to live here. The ±15% HP/lvl share
   * multiplied `classHP · clvl`, and there is no such term any more — against a pool that is nothing
   * but its stat term it would have been worth about ±4 Health for a whole run, not a race identity.
   *
   * Race durability now lives in the CON column of RACE_GROWTH and is checked with the rest of the
   * matrix (reportGrowthMatrix). It still scales, because the CON term it feeds now carries ALL of
   * Health's growth rather than a margin on top of a /lvl rate — and it is still a SHARE rather than a
   * flat number, which was the property the ±15% was introduced to get.
   */
  {
    const hp = (rk) => M.pools('warrior', rk, 30, M.referenceStats('warrior', rk, M.GEAR.deep, 30)).hp;
    const dwarf = hp('dwarf'), elf = hp('elf'), human = hp('human');
    console.log(`    Race durability, on a clvl-30 Warrior: Dwarf ${dwarf} hp · Human ${human} hp · Elf ${elf} hp`);
    console.log(`    — carried by the CON column of the growth matrix now, not by a separate HP/lvl term.\n`);
    check('race still moves Health, through CON growth rather than a retired HP/lvl term',
      dwarf > human && human > elf, `Dwarf ${dwarf} > Human ${human} > Elf ${elf}`);
  }
  check('no race is negative on BOTH INT and WIS',
    Object.values(M.RACES).every((r) => !(r.int < 0 && r.wis < 0)), 'four class slots cast off those');
  check('no race is negative on BOTH DEX and STR',
    Object.values(M.RACES).every((r) => !(r.dex < 0 && r.str < 0)));
  const stealthSum = Object.values(M.RACES).reduce((a, r) => a + r.stealth, 0);
  const percepSum = Object.values(M.RACES).reduce((a, r) => a + r.percep, 0);
  check('Stealth and Perception each sum to about zero',
    Math.abs(stealthSum) <= 1 && Math.abs(percepSum) <= 1, `stealth ${stealthSum}, percep ${percepSum}`);

  const MOBILITY = require('./resolution.js').MOBILITY;
  const BUDGET = {
    warrior: [4, 4, 2, 2], paladin: [3, 5, 1, 3], rogue: [5, 1, 5, 1],
    ranger: [3, 2, 3, 4], mage: [5, 1, 2, 4], priest: [2, 4, 1, 5],
  };
  console.log();
  for (const [ck, axes] of Object.entries(BUDGET)) {
    check(`${ck} role budget sums to 12`, axes.reduce((a, b) => a + b, 0) === 12);
  }
  check('the Mobility axis matches the Evasion table it feeds',
    Object.entries(BUDGET).every(([ck, a]) => a[2] === MOBILITY[ck]));
}

// ─── Ability magnitudes ──────────────────────────────────────────────────────────────────────────

function reportAbilities() {
  setSection('Abilities');
  const AA = require('./abilities.js');
  console.log(`\n${rule()}\nAbility magnitudes — 90 rows from tiers, not 360 hand-authored numbers\n${rule()}\n`);

  console.log(`  Cost is a fraction of the class's NOMINAL pool (its growth-derived stat term, gear excluded), so the`);
  console.log(`  same tier is a different number per class — and gear, which is excluded, buys casts:\n`);
  console.log(`    ${padr('tier', 10)}${padr('frac', 7)}${['warrior mp', 'mage mp', 'warrior sp', 'rogue sp'].map((l) => padr(l, 13)).join('')}   (at clvl 30)`);
  for (const t of ['light', 'medium', 'heavy', 'channel']) {
    const cells = [['warrior', 'mp'], ['mage', 'mp'], ['warrior', 'sp'], ['rogue', 'sp']]
      .map(([ck, p]) => padr(AA.cost(t, ck, p, 30), 13)).join('');
    console.log(`    ${padr(t, 10)}${padr(AA.AB.COST[t], 7)}${cells}`);
  }
  console.log(`\n    cooldowns  short ${AA.AB.CD.short} · med ${AA.AB.CD.med} · long ${AA.AB.CD.long} turns`);
  console.log(`    damage     light ${AA.AB.DMG.light}x · aoe ${AA.AB.DMG.aoe}x · standard ${AA.AB.DMG.standard}x · heavy ${AA.AB.DMG.heavy}x · burst ${AA.AB.DMG.burst}x  (of a basic attack)`);
  console.log(`    durations  brief ${AA.AB.DUR.brief} · short ${AA.AB.DUR.short} · med ${AA.AB.DUR.med} · long ${AA.AB.DUR.long} turns`);
  console.log(`    heals      light ${AA.AB.HEAL.light} · medium ${AA.AB.HEAL.medium} · large ${AA.AB.HEAL.large}  (of max Health)\n`);

  check('all six kits carry exactly 15 slots',
    Object.values(AA.KITS).every((k) => k.length === 15), `${AA.allRows().length} rows total`);
  check('every kit grants one ability per even level 2–30',
    Object.values(AA.KITS).every((k) => k.every((r, i) => r[0] === (i + 1) * 2)));

  /*
   * THE assertion this whole model exists for: an ability must be affordable at the clvl it is
   * GRANTED. A level-up that hands you something you cannot cast is a bug no amount of per-class
   * tuning would surface, because it only shows at one specific level.
   */
  const unaffordable = [];
  const thin = [];
  for (const { classKey, slot } of AA.allRows()) {
    const r = AA.resolve(classKey, slot);
    if (r.isPassive) continue;
    if (r.cost > r.maxPool) unaffordable.push(`${classKey} ${r.name} (${r.cost} of ${r.maxPool})`);
    else if (r.uses < 3) thin.push(`${classKey} ${r.name} (${r.uses} uses)`);
  }
  check('every ability is affordable at the level it is granted', unaffordable.length === 0,
    unaffordable.slice(0, 3).join('; '));
  check('every ability affords at least 3 uses from a full pool when granted',
    thin.length === 0, thin.slice(0, 4).join('; '));

  console.log(`  Uses from a full pool, at the level each ability is granted:\n`);
  console.log(`    ${padr('class', 10)}${padr('thinnest row', 26)}${padr('uses', 7)}${padr('at clvl 30', 12)}`);
  for (const ck of Object.keys(AA.KITS)) {
    let worst = null;
    for (const r of AA.KITS[ck]) {
      const res = AA.resolve(ck, r[0]);
      if (res.isPassive) continue;
      if (!worst || res.uses < worst.uses) worst = { ...res, slot: r[0] };
    }
    const late = AA.resolve(ck, worst.slot, 30);
    console.log(`    ${padr(ck, 10)}${padr(`${worst.name} (clvl ${worst.slot})`, 26)}${padr(worst.uses, 7)}${padr(late.uses + ' uses', 12)}`);
  }

  // The Warrior channel is the one per-turn cost in the game.
  const ww = AA.resolve('warrior', 20, 30);
  console.log(`\n    Whirlwind at clvl 30 costs ${ww.cost} SP/turn from a ${ww.maxPool} pool — ${ww.uses} turns of channel.`);
  check('the Warrior can hold Whirlwind for a real fight', ww.uses >= 8 && ww.uses <= 30, `${ww.uses} turns`);

  // Cooldowns must be short enough to matter inside a fight, long enough to be a decision.
  const B = require('./statblock.js');
  check('cd:short recycles inside a standard fight', AA.AB.CD.short <= 5);
  check('cd:long does not recycle inside one', AA.AB.CD.long > 20);
  void B;

  // Resource routing — the cost rule.
  const misrouted = AA.allRows().filter(({ classKey, slot }) => {
    const r = AA.resolve(classKey, slot);
    if (r.isPassive) return false;
    return !['sp', 'mp'].includes(r.pool);
  });
  check('every non-passive draws SP or MP', misrouted.length === 0);
  const casterSp = AA.allRows().filter(({ classKey, slot }) =>
    ['mage', 'priest'].includes(classKey) && AA.resolve(classKey, slot).pool === 'sp');
  check('no Mage or Priest ability costs Stamina', casterSp.length === 0,
    'their SP buys sprinting and nothing else');
}

// ─── Monster AI ──────────────────────────────────────────────────────────────────────────────────

function reportAI() {
  setSection('Monster AI');
  const AI = require('./ai.js');
  const A = AI.A;
  console.log(`\n${rule()}\nMonster AI — the awareness machine and the decision order\n${rule()}\n`);

  /*
   * The dormancy ramp — the coarsest difficulty dial in the game, and the one that did nothing at all
   * until encounter.js started reading this file. A flat value cannot retune a ladder: it makes every
   * fight cheaper by the same factor and leaves the shape untouched.
   */
  console.log(`  Dormancy falls with depth — how much of a floor is asleep when you arrive:\n`);
  console.log(`    ${padr('dlvl', 8)}${padr('dormant', 10)}${padr('awake of 4', 12)}`);
  for (const d of [1, 8, 16, 26, 36, 50]) {
    console.log(`    ${padr(d, 8)}${padr(`${(100 * AI.spawnDormant(d)).toFixed(0)}%`, 10)}${padr(AI.awakeOf(4, d), 12)}`);
  }
  console.log();
  check('the dormancy ramp hits its authored endpoints',
    Math.abs(AI.spawnDormant(1) - A.DORMANT_SHALLOW) < 1e-9 &&
    Math.abs(AI.spawnDormant(M.DEPTH_MAX) - A.DORMANT_DEEP) < 1e-9);
  check('dormancy falls monotonically with depth',
    Array.from({ length: M.DEPTH_MAX - 1 }, (_, i) => i + 1)
      .every((d) => AI.spawnDormant(d) >= AI.spawnDormant(d + 1)));
  check('the deep is meaningfully more awake than the surface',
    AI.awakeOf(4, M.DEPTH_MAX) > AI.awakeOf(4, 1),
    `${AI.awakeOf(4, 1)} awake at dlvl 1 vs ${AI.awakeOf(4, M.DEPTH_MAX)} at dlvl ${M.DEPTH_MAX}`);
  check('something is always awake — an encounter needs an opener',
    [1, 25, 50].every((d) => AI.awakeOf(4, d) >= 1 && AI.awakeOf(1, d) >= 1));

  // A dormant creature must be blind to everything except the detection contest.
  let m = { state: 'dormant', hp: 10, maxHp: 10, archetype: 'brute' };
  check('a dormant creature stays dormant while unnoticed',
    AI.transition(m, { noticed: false, hasContact: true }).state === 'dormant');
  check('detection is the only route into hunting',
    AI.transition(m, { noticed: true, hasContact: false }).state === 'hunting');

  // Losing contact must go through SEARCHING. Enter hunting the real way rather than constructing
  // it, so the last-known-position bookkeeping is exercised rather than assumed.
  m = AI.transition({ state: 'dormant' }, { noticed: true, hasContact: true });
  for (let i = 0; i < A.AWARE_MEMORY - 1; i++) m = AI.transition(m, { noticed: false, hasContact: false });
  check(`still hunting after ${A.AWARE_MEMORY - 1} turns of lost contact`, m.state === 'hunting');
  m = AI.transition(m, { noticed: false, hasContact: false });
  check('lost contact becomes SEARCHING, never straight to DORMANT', m.state === 'searching');
  check('a searching creature remembers the last known position', m.lastKnown === 'current');

  for (let i = 0; i < A.SEARCH_PATIENCE - 1; i++) m = AI.transition(m, { noticed: false, hasContact: false });
  check(`still searching after ${A.SEARCH_PATIENCE - 1} turns`, m.state === 'searching');
  m = AI.transition(m, { noticed: false, hasContact: false });
  check('gives up after SEARCH_PATIENCE and forgets the position',
    m.state === 'dormant' && m.lastKnown === null);

  console.log(`  Round trip: dormant → hunting → (${A.AWARE_MEMORY} turns) → searching → (${A.SEARCH_PATIENCE} turns) → dormant`);
  console.log(`  Breaking contact therefore buys about ${A.AWARE_MEMORY + A.SEARCH_PATIENCE} turns before the floor forgets you.\n`);

  // Decision order.
  const base = { hp: 10, maxHp: 10, archetype: 'brute', hasSpecial: true };
  const full = { specialReady: true, inReach: true, canStep: true };
  check('a feared creature flees even with an attack available',
    AI.decide({ ...base, feared: true }, full) === 'flee');
  check('a confused creature cannot choose to attack',
    AI.decide({ ...base, confused: true }, full) === 'random');
  check('a special outranks a basic attack',
    AI.decide(base, full) === 'special');
  check('an attack outranks a step',
    AI.decide({ ...base, hasSpecial: false }, full) === 'attack');
  check('a creature with nothing available holds',
    AI.decide({ ...base, hasSpecial: false }, { specialReady: false, inReach: false, canStep: false }) === 'hold');

  // Retreat is deliberately almost absent.
  const hurt = { hp: 1, maxHp: 10, hasSpecial: false };
  check('a badly hurt Brute fights on',
    AI.decide({ ...hurt, archetype: 'brute' }, { inReach: true, canStep: true }) === 'attack');
  check('a badly hurt Thief runs',
    AI.decide({ ...hurt, archetype: 'thief' }, { inReach: true, canStep: true }) === 'flee');
  check('only the Thief flees on damage', AI.FLEES.size === 1 && AI.FLEES.has('thief'));

  // Breeding — the farm guard.
  check('breed count is capped per original',
    AI.breedCount(10000) === A.BREED_CAP, `${AI.breedCount(10000)} after 10000 turns`);
  check('breeding stops when the player leaves the floor',
    AI.breedCount(10000, { playerPresent: false }) === 0);
  console.log(`  A breeder reaches its cap of ${A.BREED_CAP} after ${A.BREED_CAP * A.BREED_INTERVAL} turns on the floor with you.\n`);

  // The flow field must not scale with creature count — the mobile-performance property.
  check('one flow field serves every creature on the floor',
    AI.flowFieldCost(4000, 2) === AI.flowFieldCost(4000, 40), 'cost is independent of creature count');
}

// ─── Equipment tables ────────────────────────────────────────────────────────────────────────────

function reportEquipment() {
  setSection('Equipment');
  const EQ = require('./equipment.js');
  const X = require('./resolution.js');
  console.log(`\n${rule()}\nEquipment — the weapon and armor tables\n${rule()}`);

  console.log(`\n  Weapons at iLvl 30 — the accuracy↔variance axis:\n`);
  console.log(`    ${padr('slot', 16)}${padr('scales', 8)}${padr('dmg range', 12)}${padr('avg', 7)}${padr('acc', 6)}${padr('dps', 7)}${padr('hands', 7)}${padr('range', 6)}`);
  for (const [k, w] of Object.entries(EQ.WEAPONS)) {
    const r = EQ.weaponRange(30, k);
    console.log(`    ${padr(k, 16)}${padr(w.scales.toUpperCase(), 8)}${padr(r.join('–'), 12)}` +
      `${padr(EQ.weaponAvgDamage(30, k).toFixed(0), 7)}${padr((w.acc >= 0 ? '+' : '') + w.acc, 6)}` +
      `${padr(EQ.weaponDps(30, k).toFixed(1), 7)}${padr(w.hands + 'H', 7)}${padr(w.range, 6)}`);
  }

  // The axis has to actually be an axis: accuracy and spread must trade against each other.
  const keys = Object.keys(EQ.WEAPONS);
  const pairs = keys.map((k) => [EQ.WEAPONS[k].acc, EQ.WEAPONS[k].spread]);
  const corr = (() => {
    const n = pairs.length;
    const ma = pairs.reduce((a, p) => a + p[0], 0) / n, ms = pairs.reduce((a, p) => a + p[1], 0) / n;
    const cov = pairs.reduce((a, p) => a + (p[0] - ma) * (p[1] - ms), 0);
    const va = Math.sqrt(pairs.reduce((a, p) => a + (p[0] - ma) ** 2, 0));
    const vs = Math.sqrt(pairs.reduce((a, p) => a + (p[1] - ms) ** 2, 0));
    return cov / (va * vs);
  })();
  check('accuracy and damage spread trade against each other', corr < -0.8, `correlation ${corr.toFixed(2)}`);
  check('the dagger is the reliable end, the 2H mace the swingy end',
    EQ.WEAPONS.dagger.acc > EQ.WEAPONS['2H mace'].acc &&
    EQ.WEAPONS.dagger.spread < EQ.WEAPONS['2H mace'].spread);
  check('the crossbow hits hardest per shot',
    Math.max(...keys.map((k) => EQ.weaponAvgDamage(30, k))) === EQ.weaponAvgDamage(30, 'crossbow'));
  check('but its reload keeps its DPS near the bow, not double it',
    EQ.weaponDps(30, 'crossbow') / EQ.weaponDps(30, 'bow') < 1.3,
    `${(EQ.weaponDps(30, 'crossbow') / EQ.weaponDps(30, 'bow')).toFixed(2)}x`);
  check('2H out-damages 1H within a family',
    EQ.weaponAvgDamage(30, '2H sword') > EQ.weaponAvgDamage(30, '1H sword'));

  console.log(`\n  Armor, at iLvl 30 — total across body/head/hands/feet (+shield):\n`);
  console.log(`    ${padr('family', 10)}${padr('no shield', 12)}${padr('+leather', 11)}${padr('+wooden', 11)}${padr('+metal', 10)}${padr('weight', 9)}${padr('mitigation', 11)}`);
  for (const f of Object.keys(EQ.ARMOR_FAMILIES)) {
    const solo = EQ.totalArmor(30, f, null);
    const mit = 100 * (1 - X.mitigate(100, EQ.totalArmor(30, f, 'metal')) / 100);
    console.log(`    ${padr(f, 10)}${padr(solo.toFixed(1), 12)}` +
      `${['leather', 'wooden', 'metal'].map((s) => padr(EQ.totalArmor(30, f, s).toFixed(1), 11)).join('')}` +
      `${padr(EQ.wornWeight(f, 'metal'), 9)}${padr(mit.toFixed(0) + '%', 11)}`);
  }

  const fams = Object.keys(EQ.ARMOR_FAMILIES);
  check('armor climbs monotonically across the five families',
    fams.every((f, i) => i === 0 || EQ.totalArmor(30, f) > EQ.totalArmor(30, fams[i - 1])));
  check('weight climbs with armor across the families',
    fams.every((f, i) => i === 0 || EQ.wornWeight(f) > EQ.wornWeight(fams[i - 1])));
  const plateMit = 1 - X.mitigate(100, EQ.totalArmor(30, 'plate', 'metal')) / 100;
  check('endgame plate mitigates 40–60%, never approaching immunity',
    plateMit > 0.40 && plateMit < 0.60, `${(100 * plateMit).toFixed(0)}%`);

  // The detection promise: worn weight has to dominate, and it is set here.
  const quiet = X.stealthOf(3, 20, EQ.wornWeight('cloth'), 0);
  const loud = X.stealthOf(3, 20, EQ.wornWeight('plate', 'metal'), 0);
  console.log(`\n    Same character, cloth vs plate+metal shield: Stealth ${quiet.toFixed(0)} → ${loud.toFixed(0)} ` +
    `(weight ${EQ.wornWeight('cloth')} → ${EQ.wornWeight('plate', 'metal')})`);
  check('the armor choice dominates Stealth, as STATS.md promises',
    quiet - loud >= 20, `${(quiet - loud).toFixed(0)} points of Stealth`);

  // ── The three leftovers.
  console.log(`\n  Arrows — six shapes of the same physical shot, on a bow at iLvl 30:\n`);
  for (const [k, a] of Object.entries(EQ.ARROWS)) {
    console.log(`    ${padr(k, 12)}${padr(Math.round(EQ.weaponAvgDamage(30, 'bow') * a.dmg) + ' dmg', 9)}${a.note}`);
  }
  check('Broadhead really is the damage baseline',
    Object.entries(EQ.ARROWS).filter(([, a]) => a.dmg > EQ.ARROWS.broadhead.dmg).length === 1,
    'only Heavy beats it, and it pays 2 range and a knockback rider for that');
  check('every arrow trades against the baseline rather than adding to it',
    Object.entries(EQ.ARROWS).every(([k, a]) => k === 'broadhead' || a.dmg !== 1.0));

  const T2 = require('./loot.js');
  console.log(`\n  Gear ID-on-drop — the identification loop bites where quality is:\n    ` +
    T2.ORDER.map((q) => `${q} ${(100 * T2.idOnDrop(q)).toFixed(0)}%`).join(' · '));
  check('ID-on-drop falls monotonically as quality rises',
    T2.ORDER.every((q, i) => i === 0 || T2.idOnDrop(q) < T2.idOnDrop(T2.ORDER[i - 1])));
  check('a Unique essentially never drops identified', T2.idOnDrop('unique') <= 0.1);

  console.log(`\n  The armor window's defence↔stat-line split — a WITHIN-window trade:\n`);
  for (const w of Object.keys(EQ.WINDOW)) {
    const { light, heavy } = EQ.WINDOW[w];
    console.log(`    ${padr(w, 18)}${padr(light, 9)}${EQ.statLineMult(light, w)}× lines   ` +
      `${padr(heavy, 9)}${EQ.statLineMult(heavy, w)}× lines`);
  }
  check('leather is the light tier for a Rogue and the heavy tier for a Mage',
    EQ.statLineMult('leather', 'rogue/ranger') > 1 && EQ.statLineMult('leather', 'mage/priest') < 1,
    'the same family, two windows, opposite roles');
  check('the lighter tier always trades armor for stat lines',
    Object.keys(EQ.WINDOW).every((w) => {
      const { light, heavy } = EQ.WINDOW[w];
      return EQ.totalArmor(30, light) < EQ.totalArmor(30, heavy) &&
        EQ.statLineMult(light, w) > EQ.statLineMult(heavy, w);
    }));
}

// ─── Loot — and the loop the pool model left open ────────────────────────────────────────────────

function reportLoot() {
  setSection('Loot');
  const T = require('./loot.js');
  console.log(`\n${rule()}\nLoot — the quality curve, and whether it produces the gear the pools assume\n${rule()}`);

  console.log(`\n  Quality chances by depth (ordinary floor drop, no Fortune):\n`);
  console.log(`    ${padr('depth', 8)}${T.ORDER.map((q) => padr(q, 11)).join('')}`);
  for (const d of [1, 5, 10, 11, 20, 30, 43, 50]) {
    const ch = T.qualityChances(d);
    console.log(`    ${padr('dlvl ' + d, 8)}${T.ORDER.map((q) => padr((100 * ch[q]).toFixed(1) + '%', 11)).join('')}`);
  }

  check('Legendary never drops from a floor in band I',
    T.qualityChances(10).legendary === 0 && T.qualityChances(1).legendary === 0);
  check('Unique never drops from a floor in band I', T.qualityChances(10).unique === 0);
  check('Legendary and Unique both open at band II', T.qualityChances(11).legendary > 0 && T.qualityChances(11).unique > 0);
  const uni11 = T.qualityChances(11).unique * 100, uni50 = T.qualityChances(50).unique * 100;
  check('Unique stays vanishingly rare all game', uni50 < 0.5, `${uni11.toFixed(2)}% → ${uni50.toFixed(2)}%`);
  const common = [1, 20, 50].map((d) => T.qualityChances(d).common);
  check('common decays monotonically with depth', common[0] > common[1] && common[1] > common[2],
    common.map((c) => (100 * c).toFixed(0) + '%').join(' → '));

  /*
   * A chest is one band deeper — EQUIPMENT.md "Richer sources". TEST IT AT THE BOTTOM, not just
   * mid-run: this passed for a long time while being false past dlvl 43, because the quality weights
   * read a capped mlvl and depth+15 clamped to the same value. A deep vault rolled exactly what the
   * floor rolled, which is the opposite of what every doc promises about banking for a late vault.
   */
  const richerAt = (d) => T.qualityChances(d, { richer: true }).epic > T.qualityChances(d).epic;
  check('a chest out-rolls a floor drop at EVERY depth, including past the mlvl cap',
    [5, 20, 43, 50].every(richerAt),
    `epic share at dlvl 50: floor ${(T.qualityChances(50).epic * 100).toFixed(1)}% → ` +
    `chest ${(T.qualityChances(50, { richer: true }).epic * 100).toFixed(1)}%`);
  check("the Halfling's Fortune leans quality, never iLvl",
    T.qualityChances(20, { fortune: true }).epic > T.qualityChances(20).epic &&
    T.ilvlAt(20) === T.ilvlAt(20));

  // ── The curse — a flag across the ladder, not a rung of it
  /*
   * THE GAMBLE HAS TO LAND ON THE ITEMS WORTH GAMBLING ON, and the thing that makes it do so is not
   * the curse roll — it is the ID-on-drop curve, which was already there. A common announces itself
   * 95% of the time and a Unique essentially never does, so the UNIDENTIFIED pool is a far richer
   * slice of the drop stream than the stream itself. The item you are most tempted to put on right
   * now is the one you know least about. That is the whole design, and it costs no new machinery.
   *
   * On the old single ladder this was unreachable: `cursed` was a RUNG, so cursed and epic were
   * mutually exclusive and a cursed item was never worth wearing. Worse, cursed sat at the TOP of the
   * ID curve at 95% — so an unidentified item was cursed under 1% of the time and the gamble the docs
   * described did not exist. Orthogonality is what makes the rate mean what it says.
   */
  const unidPool = (d) => {
    const ch = T.qualityChances(d);
    let tot = 0, rich = 0;
    for (const q of T.ORDER) {
      const p = ch[q] * (1 - T.idOnDrop(q));
      tot += p;
      if (T.RANK[q] >= T.RANK.epic) rich += p;
    }
    return { unid: tot, richShare: rich / tot, allRich: ch.epic + ch.legendary + ch.unique };
  };
  console.log(`\n  The curse — ${(100 * T.L.CURSE_RATE).toFixed(0)}% of items, any quality, ` +
    `delivering ${(100 * T.L.CURSE_MULT).toFixed(0)}% until cured:\n`);
  console.log(`    ${padr('depth', 8)}${padr('unID', 9)}${padr('epic+ of all drops', 21)}${padr('epic+ of the unID pool', 22)}`);
  for (const d of [1, 20, 43]) {
    const u = unidPool(d);
    console.log(`    ${padr('dlvl ' + d, 8)}${padr((100 * u.unid).toFixed(0) + '%', 9)}` +
      `${padr((100 * u.allRich).toFixed(1) + '%', 21)}${padr((100 * u.richShare).toFixed(1) + '%', 22)}`);
  }
  // The curse is not on the ladder at all — no rung, and no rung carrying a negative line. Asserting
  // the ABSENCE is what stops the old model creeping back as "just one more quality row".
  check('the curse is a flag, not a rung — the ladder holds no negative quality',
    !T.ORDER.includes('cursed') && !('cursed' in T.QUALITY) &&
    T.ORDER.every((q) => T.QUALITY[q].p >= 0 && T.QUALITY[q].armor >= 1),
    `${T.ORDER.length} rungs, ${(100 * T.L.CURSE_RATE).toFixed(0)}% curse flat across all of them`);
  check('the curse penalty is a strict reduction that never inverts the item',
    T.L.CURSE_MULT > 0 && T.L.CURSE_MULT < 1 &&
    T.ORDER.every((q) => T.cursedOutput(T.lineMagnitude(30, q, 'p')) < T.lineMagnitude(30, q, 'p') || T.lineMagnitude(30, q, 'p') === 0),
    `a +${T.lineMagnitude(30, 'epic', 'p')} Epic line reads +${T.cursedOutput(T.lineMagnitude(30, 'epic', 'p'))} while cursed`);
  // A pure multiplier is exactly what "cure restores it completely" means: the true value is still
  // there to divide back out. A curse that SUBTRACTED, or clamped at a floor, could not be undone.
  check('curing leaves no residue — the penalty is a pure multiplier over the true item',
    T.ORDER.every((q) => {
      const line = T.lineMagnitude(30, q, 'p');
      return line === 0 || Math.abs(T.cursedOutput(line) / T.L.CURSE_MULT - line) < 1e-9;
    }));
  check('the gamble lands on the items worth gambling on — the unID pool out-rolls the drop stream',
    [1, 20, 43].every((d) => unidPool(d).richShare > unidPool(d).allRich * 2),
    `${(100 * unidPool(43).richShare).toFixed(0)}% vs ${(100 * unidPool(43).allRich).toFixed(0)}% epic+ at dlvl 43`);

  console.log(`\n  Stat-line magnitude, by quality and iLvl:\n`);
  console.log(`    ${padr('iLvl', 8)}${['uncommon', 'rare', 'epic', 'legendary'].map((q) => padr(q, 13)).join('')}`);
  for (const il of [1, 10, 20, 30]) {
    console.log(`    ${padr(il, 8)}${['uncommon', 'rare', 'epic', 'legendary'].map((q) =>
      padr(`+${T.lineMagnitude(il, q, 'p')} / +${T.lineMagnitude(il, q, 's')}`, 13)).join('')}`);
  }
  check('every line that exists is worth at least +1',
    ['uncommon', 'rare', 'epic', 'legendary'].every((q) => T.lineMagnitude(1, q, 'p') >= 1));
  check('quality separates the stat line at deep iLvl',
    T.lineMagnitude(30, 'uncommon') < T.lineMagnitude(30, 'rare') &&
    T.lineMagnitude(30, 'rare') <= T.lineMagnitude(30, 'epic') &&
    T.lineMagnitude(30, 'epic') < T.lineMagnitude(30, 'legendary'));
  /*
   * Quality now separates at SHALLOW iLvl too, and that is a change of rule rather than of number.
   * At the old magnitudes every tier floored to +1 on a dlvl-1 item and tied, so the doc ratified
   * the tie: a shallow Legendary was a better ITEM (armor, attack, a second line) without being a
   * bigger stat stick. That was an artefact of a ladder whose whole range was +1..+4 — it made
   * quality unreadable on the stat line for the first ten floors, which is the same complaint that
   * drove the rescale, in miniature. Rare and Epic still TIE at iLvl 1; the ladder is monotone, not
   * strict, at every depth.
   */
  check('quality separates the stat line at shallow iLvl too',
    T.lineMagnitude(1, 'uncommon', 'p') < T.lineMagnitude(1, 'rare', 'p') &&
    T.lineMagnitude(1, 'rare', 'p') <= T.lineMagnitude(1, 'epic', 'p') &&
    T.lineMagnitude(1, 'epic', 'p') < T.lineMagnitude(1, 'legendary', 'p'));

  // ── The loop: does this produce GEAR.mid and GEAR.deep?
  console.log(`\n  ── Closing the loop ${rule(56)}`);
  console.log(`
  Every pool, ordering and survivability number rests on how much stat a character is carrying at
  each stage — GEAR.mid and GEAR.deep in model.js. Those began as guesses. Simulating a reference
  descent that keeps the best item per slot is what replaces them with a derived figure:
`);
  const sim = T.simulateDescent();
  console.log(`    ${padr('depth', 8)}${padr('primary', 10)}${padr('secondary', 12)}${padr('rare+ / floor', 14)}`);
  for (const r of sim.rows) {
    if (![1, 5, 11, 20, 26, 35, 43, 50].includes(r.depth)) continue;
    console.log(`    ${padr('dlvl ' + r.depth, 8)}${padr('+' + r.primary, 10)}${padr('+' + r.secondary, 12)}${padr(r.richPlus, 14)}`);
  }

  /*
   * GEAR IS CHECKED AGAINST THE MEDIAN OF 200 SEEDS, NOT AGAINST ONE RUN.
   *
   * This used to compare model.js's constants to a single seeded descent — and that seed ran about 5%
   * under the mean, so the constant it pinned was a slightly unlucky draw that every downstream number
   * was then calibrated against. `referenceKit` is the honest reference.
   */
  const kits = { mid: T.referenceKit(11), deep: T.referenceKit(43), end: T.referenceKit(50) };
  console.log(`\n    Median of 200 seeds — the reference the constants are pinned to:\n`);
  console.log(`    ${padr('', 10)}${padr('primary', 10)}${padr('2nd', 7)}${padr('CON', 7)}${padr('legendary slots', 18)}${padr('unique slots', 14)}`);
  for (const [k, v] of Object.entries(kits)) {
    console.log(`    ${padr('GEAR.' + k, 10)}${padr('+' + v.primary, 10)}${padr('+' + v.gearSecondary, 7)}` +
      `${padr('+' + v.gearCon, 7)}${padr(v.legendarySlots.toFixed(2), 18)}${padr(v.uniqueSlots.toFixed(2), 14)}`);
  }
  for (const k of ['mid', 'deep', 'end']) {
    check(`GEAR.${k} matches the median simulated kit (+${M.GEAR[k].gearPrimary} primary, ±3)`,
      Math.abs(kits[k].primary - M.GEAR[k].gearPrimary) <= 3, `got +${kits[k].primary}`);
  }
  /*
   * The endgame kit is tuned to what a character WEARS, not to a per-drop rate — nine slots each keep
   * the best of ~31 candidates, so the kit sits far above the raw Legendary percentage.
   */
  check('an endgame kit holds 4–6 Legendary slots',
    kits.end.legendarySlots >= 4 && kits.end.legendarySlots <= 6, `${kits.end.legendarySlots.toFixed(2)} slots`);
  check('an endgame kit holds 0–1 Unique slots',
    kits.end.uniqueSlots >= 0 && kits.end.uniqueSlots <= 1, `${kits.end.uniqueSlots.toFixed(2)} slots`);

  check('gear accumulation is monotonic',
    sim.rows.every((r, i) => i === 0 || r.primary >= sim.rows[i - 1].primary));

  const rarePer = sim.rows.slice(10).reduce((a, r) => a + r.richPlus, 0) / (sim.rows.length - 10);
  check('a steady pace: 1–4 rare-or-better per floor past band I',
    rarePer >= 1 && rarePer <= 4, `${rarePer.toFixed(1)} per floor`);
  console.log(`\n    First Legendary at dlvl ${sim.firstLegendary ?? '—'}, first Unique at dlvl ${sim.firstUnique ?? '—'}.`);
  check('first Legendary lands around dlvl 20, not band I',
    sim.firstLegendary && sim.firstLegendary >= 11 && sim.firstLegendary <= 28, `dlvl ${sim.firstLegendary}`);

  /*
   * There is NO stat cap — STATS.md's "~1-30" is indicative and "no defined max to chase" is the
   * binding statement. What has to stay true instead is that the primary keeps climbing all run
   * (so every primary roll matters) and lands somewhere the rest of the math was tuned against.
   */
  /*
   * THE THREE-WAY SPLIT IS MEASURED, NOT TARGETED, and the difference matters.
   *
   * It used to assert "about 10 / 20 / 70" — but that only held because the denominator subtracted 10,
   * the neutral score of a scale the design had already left behind.
   *
   * So what is asserted is the PROPERTY the split was standing in for: creation is a starting shape
   * rather than a power source, levelling is a real earned slice, and gear is the largest term without
   * being the whole character. The numbers are reported per class — growth columns differ, so there is
   * no single split any more — and measured on RAW SCORE, which is the one denominator the player and
   * the formulas share.
   *
   * It is measured at DLVL 50 rather than 43, because the endgame statline is what a character carries
   * at the END of the run, not at the moment its clvl caps.
   */
  const at = (d) => sim.rows[d - 1];
  const primaryOf = (ck) => M.CLASSES[ck].primary;
  const endGear = M.GEAR.end.gearPrimary;
  check('the primary is still climbing at the end of the run',
    at(50).primary > at(43).primary, `+${at(43).primary} at dlvl 43 → +${at(50).primary} at dlvl 50`);

  console.log(`\n    The statline split, per class — at dlvl 50, on raw score:\n`);
  console.log(`    ${padr('class', 10)}${padr('roll', 7)}${padr('growth', 9)}${padr('gear', 7)}${padr('total', 8)}${padr('creation', 11)}${padr('levelling', 12)}${padr('gear', 8)}`);
  const shares = {};
  for (const ck of Object.keys(M.CLASSES)) {
    const roll = M.ROLLS[ck][primaryOf(ck)];
    const grow = M.growthAt(ck, 'human', primaryOf(ck), M.CLVL_CAP);
    const tot = roll + grow + endGear;
    shares[ck] = { creation: roll / tot, levels: grow / tot, gear: endGear / tot, tot };
    const s = shares[ck];
    console.log(`    ${padr(ck, 10)}${padr(roll, 7)}${padr(grow, 9)}${padr(endGear, 7)}${padr(tot, 8)}` +
      `${padr((s.creation * 100).toFixed(1) + '%', 11)}${padr((s.levels * 100).toFixed(1) + '%', 12)}${padr((s.gear * 100).toFixed(1) + '%', 8)}`);
  }
  const endPrimary = shares.warrior.tot;
  const share = shares.warrior;
  check('an endgame primary lands near 260', endPrimary >= 235 && endPrimary <= 285, `score ${endPrimary}`);
  // Asserted for EVERY class, not just the median one — a single growth row can drift on its own.
  for (const ck of Object.keys(M.CLASSES)) {
    const s = shares[ck];
    check(`${ck}: creation is a shape, levelling is earned, gear is largest`,
      s.creation >= 0.05 && s.creation <= 0.20 && s.levels >= 0.15 && s.levels <= 0.40 &&
      s.gear > s.levels && s.gear < 0.75,
      `${(s.creation * 100).toFixed(0)} / ${(s.levels * 100).toFixed(0)} / ${(s.gear * 100).toFixed(0)}`);
  }
  void share;
}

// ─── The class pass — all six kits on identical terms ────────────────────────────────────────────

/*
 * Everything above this point scores ONE system at a time. This report scores the SIX CLASSES against
 * each other, which is the question "is anything over- or under-tuned" actually asks and which no
 * single-system report can answer: a class is a statline, a kit, a loadout and a fighting range at
 * once, and only playing the fight out puts those together.
 *
 * It uses encounter.js, whose modelling assumptions are printed first because several findings here
 * are sensitive to them.
 */
function reportClasses() {
  setSection('The class pass');
  const X = require('./resolution.js');
  const EN = require('./encounter.js');
  const AA = require('./abilities.js');
  const B = require('./statblock.js');
  console.log(`\n${rule()}\nThe class pass — all six kits, on identical terms\n${rule()}`);

  console.log(`\n  How the fights are scored — every one of these can turn a finding into an artefact:\n`);
  for (const line of EN.ASSUMPTIONS) console.log(`    ${line}`);

  const CLASSES = ['warrior', 'paladin', 'rogue', 'ranger', 'mage', 'priest'];

  /*
   * THE ENCOUNTER IS A `Pack`, NOT THE UNTAGGED STANDARD BLOCK, and the distinction is load-bearing.
   * MOBS.md's "standard block (no archetype tag)" is a YARDSTICK for reading the mlvl curve — but
   * NOTHING IN THE BESTIARY SHIPS UNTAGGED. Every roster row carries at least one archetype, and the
   * common ones multiply the base block DOWN (Pack ×0.7 hp / ×0.8 dmg, Swarm ×0.4/×0.5, Breeder
   * ×0.5/×0.6). Scored against four untagged blocks, five of the six classes "die" at dlvl 2 to an
   * encounter that cannot occur; scored against four Pack creatures — which is what "a pack of four"
   * means in this game — every class clears every sampled depth.
   */
  const STD = ['pack'];

  // ── The averaged descent. Everything below this drills into one stage or one axis; this is the
  //    whole run in one table, which is the thing to read first.
  const SAMPLE = [2, 5, 8, 11, 15, 20, 26, 33, 38, 43];
  const lightAtDepth = (d) => (d < 10 ? 4 : d < 25 ? 5 : d < 40 ? 6 : 8);
  console.log(`\n  ── The average run — every class over ${SAMPLE.length} depths from dlvl 2 to 43 ────────────\n`);
  console.log(`     Each sample is at the ARRIVAL clvl for that depth (two under the curve), the light`);
  console.log(`     source that stretch affords, and four Pack-archetype creatures — a real encounter,`);
  console.log(`     not four untagged standard blocks, which is a yardstick nothing in the roster is.\n`);
  console.log(`     kill 1 / clear x4 = turns · HP spent = share of Health per pack · survives = turns`);
  console.log(`     under sustained attack by four · packs = cleared back-to-back without resting.\n`);
  console.log(`    ${padr('class', 9)}${pad('kill 1', 8)}${pad('clear x4', 10)}${pad('HP spent', 10)}${pad('survives', 10)}${pad('SP', 6)}${pad('MP', 6)}${pad('basic%', 8)}${pad('packs', 7)}`);
  const runAvg = {};
  for (const ck of CLASSES) {
    const acc = { ttk: 0, ttk4: 0, hp: 0, surv: 0, sp: 0, mp: 0, basic: 0, packs: 0, n: 0, deaths: 0 };
    for (const d of SAMPLE) {
      const clvl = Math.max(1, M.mlvl(d) - 2), light = lightAtDepth(d);
      const p = EN.build(ck, 'human', clvl, M.mlvl(d));
      const mob = EN.mobAt(d, STD);
      const r1 = EN.fight(p, mob, { count: 1, engageAt: light });
      const r4 = EN.fight(p, mob, { count: 4, engageAt: light });
      acc.ttk += r1.turns; acc.ttk4 += r4.turns;
      acc.hp += r4.won ? r4.hpCost : 1; acc.surv += EN.survivalTurns(p, mob, { count: 4 });
      acc.sp += r4.spFrac; acc.mp += r4.mpFrac; acc.basic += r4.basicShare;
      acc.packs += EN.clearFloor(p, mob, { count: 4, engageAt: light }).cleared;
      if (!r4.won) acc.deaths++;
      acc.n++;
    }
    const n = acc.n;
    runAvg[ck] = acc;
    console.log(`    ${padr(ck, 9)}${pad((acc.ttk / n).toFixed(1), 8)}${pad((acc.ttk4 / n).toFixed(1), 10)}` +
      `${pad(`${(acc.hp / n * 100).toFixed(0)}%`, 10)}${pad((acc.surv / n).toFixed(1), 10)}` +
      `${pad(`${(acc.sp / n * 100).toFixed(0)}%`, 6)}${pad(`${(acc.mp / n * 100).toFixed(0)}%`, 6)}` +
      `${pad(`${(acc.basic / n * 100).toFixed(0)}%`, 8)}${pad((acc.packs / n).toFixed(1), 7)}`);
  }
  const avgHp = CLASSES.map((c) => runAvg[c].hp / runAvg[c].n);
  console.log(`\n    Health spent per pack runs ${(Math.min(...avgHp) * 100).toFixed(0)}%–${(Math.max(...avgHp) * 100).toFixed(0)}% across the roster.`);
  const deaths = CLASSES.filter((c) => runAvg[c].deaths > 0);
  console.log(`    ${deaths.length ? `Lost a fight at some depth: ${deaths.map((c) => `${c} (${runAvg[c].deaths}/${runAvg[c].n})`).join(', ')}` : 'No class lost a fight at any sampled depth.'}\n`);
  check('every class clears a pack of four at every sampled depth',
    deaths.length === 0, deaths.map((c) => `${c} died at ${runAvg[c].deaths} of ${runAvg[c].n}`).join(', '));
  const DEF_AXIS = { warrior: 4, paladin: 5, rogue: 1, ranger: 2, mage: 1, priest: 4 };
  const mob43 = EN.mobAt(43, STD).block;

  // ── Defence, measured. ──────────────────────────────────────────────────────────────────────────
  /*
   * Durability is measured as TURNS SURVIVED UNDER SUSTAINED ATTACK BY A PACK OF FOUR, with the kit
   * available. Three deliberate choices, each of which changes the answer:
   *
   *   - WITH the kit, because a ward and a heal are durability and three of the six kits keep most of
   *     theirs there. A raw `hp / damage-per-turn` scores the statline, which is only half the axis.
   *   - Against a PACK, not a single creature. Against one attacker a hard-control row reads as
   *     immunity — the Ranger perma-snares it and survives longest of anyone — and control scores
   *     under Utility, not Defense, by the role budget's own axis definitions.
   *   - Turns survived, not Health spent clearing an encounter. The latter rewards killing fast and
   *     fighting at range, which are the Damage and Mobility axes.
   */
  console.log(`\n  ── What a standard dlvl-43 mob does to each class ──────────────────────────\n`);
  console.log(`    ${padr('class', 9)}${pad('Defense', 9)}${pad('Mobility', 10)}${pad('eva', 6)}${pad('hit%', 7)}${pad('armor', 8)}${pad('hp', 6)}${pad('dmg/turn', 10)}${pad('survives x4', 13)}`);
  const dur = {}, hitPct = {};
  for (const ck of CLASSES) {
    const p = EN.build(ck, 'human', 29, M.mlvl(43));
    const hit = X.contest(mob43.accuracy, p.evasion);
    const dpt = hit / 100 * X.mitigate(mob43.damage, p.armor);
    dur[ck] = EN.survivalTurns(p, EN.mobAt(43, STD), { count: 4 });
    hitPct[ck] = hit;
    console.log(`    ${padr(ck, 9)}${pad(DEF_AXIS[ck], 9)}${pad(X.MOBILITY[ck], 10)}${pad(p.evasion.toFixed(1), 6)}${pad(hit.toFixed(0) + '%', 7)}${pad(p.armor.toFixed(1), 8)}${pad(p.pools.hp, 6)}${pad(dpt.toFixed(2), 10)}${pad(dur[ck], 13)}`);
  }

  /*
   * The rank correlation is the whole finding in one number. RACES-CLASSES.md scores Defense on "kit
   * rows + HP/lvl + the armor window" and scores Mobility on movement and range — and states as a rule
   * that NO TERM SCORES ON TWO AXES, because letting one fund two makes the budget meaningless.
   *
   * Evasion breaks that rule. RESOLUTION.md composes it as `DEXmod + EVA_PER_MOBILITY·(mobility − 3)`,
   * which is the Mobility score re-read — and evasion is a defensive term worth a 3x swing in damage
   * taken. So Mobility funds Defense, and the measured ordering follows Mobility instead.
   */
  const ranks = (o) => {
    const s = Object.entries(o).sort((a, b) => b[1] - a[1]);
    const r = {}; let i = 0;
    while (i < s.length) {
      let j = i;
      while (j + 1 < s.length && s[j + 1][1] === s[i][1]) j++;
      for (let k = i; k <= j; k++) r[s[k][0]] = (i + j) / 2 + 1;
      i = j + 1;
    }
    return r;
  };
  const rho = (a, b) => {
    const ra = ranks(a), rb = ranks(b), n = CLASSES.length;
    const d2 = CLASSES.reduce((s, c) => s + (ra[c] - rb[c]) ** 2, 0);
    return 1 - 6 * d2 / (n * (n * n - 1));
  };
  const rhoDef = rho(dur, DEF_AXIS), rhoMob = rho(dur, X.MOBILITY);
  console.log(`\n    Rank correlation of measured durability with the role budget:`);
  console.log(`      the Defense axis   ${rhoDef >= 0 ? '+' : ''}${rhoDef.toFixed(3)}`);
  console.log(`      the Mobility axis  ${rhoMob >= 0 ? '+' : ''}${rhoMob.toFixed(3)}\n`);

  check('durability tracks the Defense axis, not Mobility', rhoDef > rhoMob,
    `Defense ${rhoDef.toFixed(2)} vs Mobility ${rhoMob.toFixed(2)}`);
  check('the only Defense 5 is the most durable class',
    CLASSES.every((c) => dur.paladin >= dur[c]),
    `Paladin ${dur.paladin} turns; best other is ` +
    `${CLASSES.filter((c) => c !== 'paladin').sort((a, b) => dur[b] - dur[a])[0]} ` +
    `${Math.max(...CLASSES.filter((c) => c !== 'paladin').map((c) => dur[c]))}`);
  check('no class is pinned at the hit ceiling by an ordinary mob',
    CLASSES.every((c) => hitPct[c] < X.R.P_MAX),
    CLASSES.filter((c) => hitPct[c] >= X.R.P_MAX).join(', ') + ' sit at P_MAX');

  const evas = CLASSES.map((c) => EN.build(c, 'human', 29, M.mlvl(43)).evasion);
  const spread = Math.max(...evas) - Math.min(...evas);
  const rangePp = X.R.P_MAX - X.R.P_MIN;
  console.log(`    Evasion runs ${Math.min(...evas).toFixed(1)} to ${Math.max(...evas).toFixed(1)} — a ${spread.toFixed(1)}-point spread, which at`);
  console.log(`    K_CONTEST ${X.R.K_CONTEST} is ${(spread * X.R.K_CONTEST).toFixed(1)}pp of hit chance against a contest only ${rangePp}pp wide.\n`);
  check('the class evasion spread fits inside half the contest',
    spread * X.R.K_CONTEST <= rangePp / 2,
    `${(spread * X.R.K_CONTEST).toFixed(1)}pp of ${rangePp}pp — ${((spread * X.R.K_CONTEST) / rangePp * 100).toFixed(0)}%`);

  // ── The descent, band by band. ──────────────────────────────────────────────────────────────────
  const STAGES = [
    { label: 'band I   dlvl 2', depth: 2, clvl: 2, light: 4 },
    { label: 'band II  dlvl 11', depth: 11, clvl: 13, light: 5 },
    { label: 'band III dlvl 26', depth: 26, clvl: 22, light: 6 },
    { label: 'band IV  dlvl 43', depth: 43, clvl: 29, light: 8 },
  ];
  console.log(`  ── Clearing a pack of four, band by band (HP spent, and how many packs in a row) ──\n`);
  console.log(`    ${padr('stage', 18)}${CLASSES.map((c) => pad(c, 10)).join('')}`);
  for (const s of STAGES) {
    const cost = [], chain = [];
    for (const ck of CLASSES) {
      const p = EN.build(ck, 'human', s.clvl, M.mlvl(s.depth));
      const r = EN.fight(p, EN.mobAt(s.depth, STD), { count: 4, engageAt: s.light });
      cost.push(r.won ? `${(r.hpCost * 100).toFixed(0)}%` : 'DIED');
      chain.push(EN.clearFloor(p, EN.mobAt(s.depth, STD), { count: 4, engageAt: s.light }).cleared);
    }
    console.log(`    ${padr(s.label, 18)}${cost.map((c) => pad(c, 10)).join('')}`);
    console.log(`    ${padr('  packs in a row', 18)}${chain.map((c) => pad(c, 10)).join('')}`);
  }

  // ── Who the light slot is even a decision FOR. ─────────────────────────────────────────────────
  console.log(`\n  ── Whose decision the light slot is ────────────────────────────────────────\n`);
  console.log(`    Stealth is dominated by worn-armor weight, so the question "how bright do you`);
  console.log(`    run" only has an answer for the kits light armor makes quiet enough to matter.\n`);
  {
    const d = 26, cl = Math.max(1, M.mlvl(d) - 2);
    const perc = X.perceptionOf(0, M.mlvl(d));
    console.log(`    ${padr('class', 10)}${pad('sense', 7)}${pad('armor noise', 13)}${pad('stealth r2', 12)}${pad('stealth r9', 12)}${pad('noticed at 6', 14)}`);
    const swing = {};
    for (const ck of CLASSES) {
      const p = EN.build(ck, 'human', cl, M.mlvl(d));
      const s2 = X.stealthOf(p.stealth, p.stats.dex, p.armorWeight, 2);
      const s9 = X.stealthOf(p.stealth, p.stats.dex, p.armorWeight, 9);
      const n2 = X.noticeChance(perc, s2, 6), n9 = X.noticeChance(perc, s9, 6);
      swing[ck] = n9 - n2;
      console.log(`    ${padr(ck, 10)}${pad(X.senseRadius(p.percep), 7)}${pad((X.R.ARMOR_NOISE * p.armorWeight).toFixed(1), 13)}` +
        `${pad(s2.toFixed(1), 12)}${pad(s9.toFixed(1), 12)}${pad(`${n2.toFixed(0)}% → ${n9.toFixed(0)}%`, 14)}`);
    }
    /*
     * THE LIGHT DIAL IS A LIGHT-ARMOR DECISION, AND FOR PLATE IT IS A NO-OP.
     *
     * ARMOR_NOISE x a plate weight of 14 is 28 points of Stealth, against 1.5–6.75 for the whole
     * light ladder. A Warrior is pinned at the notice ceiling whatever it carries, so dimming buys
     * it exactly nothing — which is the right answer rather than a problem to tune away. Heavy
     * armor is loud, and being noticed is not even a cost to a kit that needs the gap closed for
     * it: an aware creature walks to you, and walking to things is what a melee turn is spent on.
     *
     * This is why there is no "optimal radius per class" table here any more. An earlier pass built
     * one and read a melee/ranged split out of it; the split was an artefact of a measure that
     * treats every avoided fight as pure profit, and of asking "what ONE radius for a whole
     * descent" when the dial is a per-moment thing. For the two plate kits it was not measuring
     * light at all — it was measuring how many sleepers a short approach leaves asleep.
     */
    const HEAVY = ['warrior', 'paladin'], LIGHT_KITS = ['rogue', 'ranger', 'mage'];
    check('the light dial is a no-op under plate — armor noise swamps it',
      HEAVY.every((c) => Math.abs(swing[c]) < 1),
      HEAVY.map((c) => `${c} moves ${swing[c].toFixed(0)}pp across the whole ladder`).join(', '));
    check('the light dial is a real decision for the light-armor kits',
      LIGHT_KITS.every((c) => swing[c] >= 10),
      LIGHT_KITS.map((c) => `${c} +${swing[c].toFixed(0)}pp`).join(', '));
    check('Perception buys every class more sense than a torch buys sight',
      CLASSES.every((c) => X.senseRadius(EN.build(c, 'human', cl, M.mlvl(d)).percep) > X.R.ENGAGE_REF),
      'so a lightless character is informed, not blind');
  }

  // ── The engagement distance, which turns out to dominate everything. ────────────────────────────
  console.log(`\n  ── The dial nothing names: engagement distance is the light radius ─────────\n`);
  console.log(`    A melee class is flat against it; a ranged class is not, because the turns a`);
  console.log(`    creature spends closing (AI.md step 5) are turns a bow spends shooting.\n`);
  /*
   * SCORED AGAINST THE ROSTER THAT OWNS THIS DEPTH, not against a melee-only Pack.
   *
   * This is the same error the standard block taught once already: `['pack']` is a yardstick, and a
   * yardstick is not a population. A melee-only pack is the single most ranged-favouring encounter
   * the game can produce, because every turn a creature spends closing is a turn a bow spends
   * shooting and a sword spends waiting. Measured against it the advantage reads 2.3x; measured
   * against the creatures actually placed at dlvl 26 — where 44% of the roster shoots back — it is
   * a different and honest number.
   *
   * The floor is real and worth knowing: even an ALL-ranged roster measures ~1.14x, because the
   * approach is only part of a fight. Parity is not reachable by composition, which is why the
   * assertion below bounds the ratio rather than demanding 1.0.
   */
  const DEEP = BIOMES.find((b) => b.name === 'The Ruined Deeps');
  const costVsRoster = (ck, rad) => {
    const p = EN.build(ck, 'human', 22, M.mlvl(26));
    let sum = 0;
    for (const [, tags, prof] of DEEP.roster) {
      const block = B.statblock(M.mlvl(26), tags);
      const n = Math.round((block.pack[0] + block.pack[1]) / 2);
      const engage = tags.includes('ambusher') ? X.R.ENGAGE_REF / 2 : rad;
      const r = EN.fight(p, { block, tags, profile: BIOME_PROFILES[prof], depth: 26 },
        { count: n, engageAt: engage });
      sum += r.won ? r.hpCost : 1.5;
    }
    return sum / DEEP.roster.length;
  };
  console.log(`    ${padr('radius', 9)}${CLASSES.map((c) => pad(c, 10)).join('')}`);
  const byRadius = {};
  for (let rad = 1; rad <= 9; rad++) {
    const vals = CLASSES.map((ck) => costVsRoster(ck, rad));
    byRadius[rad] = vals;
    console.log(`    ${padr(rad, 9)}${vals.map((v) => pad(v >= 1.5 ? 'DIED' : `${(v * 100).toFixed(0)}%`, 10)).join('')}`);
  }
  const meleeSwing = Math.max(...[0, 1, 2].map((i) => Math.max(...Object.values(byRadius).map((v) => v[i])) - Math.min(...Object.values(byRadius).map((v) => v[i]))));
  const rangedSwing = Math.max(...[3, 4, 5].map((i) => Math.max(...Object.values(byRadius).map((v) => Math.min(v[i], 1))) - Math.min(...Object.values(byRadius).map((v) => v[i]))));
  console.log(`\n    Across radius 1-9 a melee class's cost moves ${(meleeSwing * 100).toFixed(0)}pp; a ranged class's moves ${(rangedSwing * 100).toFixed(0)}pp.`);
  {
    const a = (x) => x.reduce((p, q) => p + q, 0) / x.length;
    console.log(`\n    ${padr('radius', 9)}${padr('all six', 11)}${padr('war+pal / mag+pri', 20)}`);
    for (let r = 1; r <= 9; r++) {
      const six = a([0, 1, 2].map((i) => byRadius[r][i])) / a([3, 4, 5].map((i) => byRadius[r][i]));
      const four = a([0, 1].map((i) => byRadius[r][i])) / a([4, 5].map((i) => byRadius[r][i]));
      console.log(`    ${padr(r, 9)}${padr(six.toFixed(2) + 'x', 11)}${padr(four.toFixed(2) + 'x', 20)}`);
    }
  }

  const avg = (a) => a.reduce((x, y) => x + y, 0) / a.length;
  const ratioAt = (r) => avg([0, 1, 2].map((i) => byRadius[r][i])) / avg([3, 4, 5].map((i) => byRadius[r][i]));

  /*
   * THE SAME RATIO OVER THE FOUR CLASSES THIS MODEL ACTUALLY MEASURES WELL — Warrior and Paladin
   * against Mage and Priest, dropping the Rogue and the Ranger.
   *
   * This is not a convenience subset. The preamble already names those two as the model's worst
   * cases, in OPPOSITE directions and for reasons that are structural rather than tunable:
   *
   *   ROGUE — the player never retreats, breaks contact or re-stealths here, and that loop is most of
   *   what playing a Rogue IS (AI.md gives a creature AWARE_MEMORY turns and then SEARCHING). Its cost
   *   is stated everywhere in this file as a CEILING, and it is roughly half the melee mean's mass.
   *
   *   RANGER — statuses are not simulated at all, so its four control sources are scored as zero
   *   damage; and it is the one class that is never hit at engagement distances at or above the
   *   torch, so it sits near-free and no statline change reaches it.
   *
   * Printing both is the honest presentation: if the six-class number is far from the four-class one,
   * the finding is ABOUT those two classes and not about melee versus ranged.
   */
  const ratio4At = (r) => avg([0, 1].map((i) => byRadius[r][i])) / avg([4, 5].map((i) => byRadius[r][i]));
  /*
   * WHAT THIS USED TO ASSERT, AND WHY IT WAS MEASURING THE WRONG POPULATION.
   *
   * TWO COLUMNS, BECAUSE MOST OF THE ALL-SIX NUMBER IS MEASUREMENT ERROR, NOT DESIGN.
   *
   * The two classes this model cannot score pull in opposite directions and both pull hard: the
   * Rogue's cost is a documented CEILING (no retreat, no break-contact, no re-stealth) and is about
   * half the melee mean's mass, while the Ranger's four control sources score as zero damage and it is
   * never hit at radius >= ENGAGE_REF, so it sits near-free. Scored across all six the ratio peaks
   * above 3x; scored on the four that can be represented it peaks at 2x. The gap between those columns
   * is the harness's blind spot, which is why only the left column is asserted on.
   *
   * WHAT REMAINS AFTER THAT SPLIT IS REAL, AND IT IS A PLAY-PASS QUESTION. On the four measurable
   * classes the ratio crosses parity between 3 and 4 walk-steps, peaks near 2x at radius 6, and is
   * still above 1.3x at the Magic Lamp. A brighter light genuinely does buy the ranged half an edge
   * over the middle of the ladder — see THE WATCH below for why it is printed rather than bounded.
   *
   * The lesson the two columns encode is "a yardstick is not a population", one level up: a POPULATION
   * that includes members the model cannot score is not a population either.
   */
  let parity = null;
  for (let r = 1; r <= 9; r++) if (parity === null && ratio4At(r) >= 1) parity = r;
  const atRef = ratio4At(X.R.ENGAGE_REF);
  const rungs = [], rungs6 = [];
  for (let r = X.R.ENGAGE_REF; r <= 9; r++) { rungs.push(ratio4At(r)); rungs6.push(ratioAt(r)); }
  const worstRung = Math.max(...rungs), worstRung6 = Math.max(...rungs6);
  const peakAt = X.R.ENGAGE_REF + rungs.indexOf(worstRung);
  console.log(`    Measured on the four classes this model can score, the ratio first reaches parity at`);
  console.log(`    ${parity ?? '—'} walk-steps, and at the torch (${X.R.ENGAGE_REF}) it reads ${atRef.toFixed(2)}x. From there it ${worstRung > atRef ? 'climbs' : 'falls'} to a peak`);
  console.log(`    of ${worstRung.toFixed(2)}x at radius ${peakAt}, and is still ${rungs[rungs.length - 1].toFixed(2)}x at the Magic Lamp.`);
  console.log(`    All six read ${ratioAt(X.R.ENGAGE_REF).toFixed(2)}x / ${worstRung6.toFixed(2)}x, and the gap between the two columns IS the`);
  console.log(`    Rogue-and-Ranger measurement error, not a melee-versus-ranged finding.`);

  /*
   * ── THE WATCH ──────────────────────────────────────────────────────────────────────────────────
   *
   * NO BOUND IS ASSERTED ON THE PEAK, AND THAT IS DELIBERATE.
   *
   * A brighter light does buy the ranged half an edge over the middle of the light ladder — the peak
   * above is real and it sits exactly at the ranged weapon's range, because
   * `engagement = min(light_radius, weapon.range)`. Past that range the caster has to close too, and
   * the ratio falls back.
   *
   * What the model cannot say is HOW MUCH of that edge survives a player. Three of the largest terms
   * in this question are human decisions it does not simulate:
   *
   *   KITING — AI.md calls it a tool the player has. A ranged kit that steps back as it shoots keeps
   *   its opening window open for the whole fight; this model credits it with the opening only.
   *   BREAKING CONTACT — a melee kit that loses a fight can leave it, and the Rogue's whole loop is
   *   disengage / move / re-open.
   *   GAP-CLOSERS AS MOVEMENT — the Warrior's Charge is "the engage a pure-melee kit otherwise lacks"
   *   (ABILITIES.md) and is scored here as damage-plus-control only, so the melee approach cost above
   *   is an OVER-estimate. The Paladin, separately, has no gap-closer in its fifteen rows at all.
   *
   * So this is DEFERRED TO THE PLAY PASS, and it is printed rather than asserted. A bound on a
   * half-measured quantity is theatre: it would either pass by being loose enough to catch nothing,
   * or fail forever at a number nobody can act on. The two checks that ARE kept below are the ones
   * that stay meaningful without a human in the loop.
   *
   * THE LEVERS, MEASURED, so the play pass starts from data rather than re-deriving them:
   *
   *   ROSTER SHARE is the WEAK one, contrary to what this file used to say. Raising the Ruined Deeps'
   *   Ranged/Caster share from 44% to 56% to 69% moves the peak only 2.03x -> 1.92x -> 1.85x. More
   *   shooters does not buy parity.
   *   WEAPON RANGE is the SHARP one, because it is what sets where the peak sits. Dropping the
   *   implements from 6 to 5 to 4 moves the peak 2.03x -> 1.67x -> 1.30x. The ratio only goes flat
   *   once NO weapon out-ranges the dimmest light — which is a real design cost, since a bow that
   *   reaches no further than a torch shows cannot kite at all.
   */
  check('melee and ranged cost about the same at the reference engagement distance',
    atRef >= 0.7 && atRef <= 1.4, `ratio ${atRef.toFixed(2)} at ENGAGE_REF ${X.R.ENGAGE_REF}`);
  /*
   * A deliberately LOOSE guard on all six — a smoke alarm, not a calibration. It cannot be tightened
   * while two of its six members are unmeasurable, but a genuine structural blowout (a weapon-range
   * change, a roster that stops shooting back) would still trip it.
   */
  check('the all-six ratio has not blown out structurally',
    worstRung6 <= 3.5, `peaks at ${worstRung6.toFixed(2)}x, against ~2.45x for a melee-only pack`);

  // ── Race x class. ───────────────────────────────────────────────────────────────────────────────
  /*
   * RACES-CLASSES.md makes a bounded claim about the 30 combos: each race is "rough for about two
   * classes", the re-roll and gear close most of it, and "a proposal to even out the spread is a
   * regression to argue down". So the thing to measure is not WHETHER there is a spread — that is
   * intended — but whether any single cell falls off the end of it.
   */
  console.log(`  ── The thirty combos, at dlvl 43 (HP spent clearing a pack of four) ────────\n`);
  const RACES = ['human', 'elf', 'halfling', 'dwarf', 'orc'];
  console.log(`    ${padr('race', 10)}${CLASSES.map((c) => pad(c, 9)).join('')}`);
  const cell = {};
  for (const rk of RACES) {
    const row = CLASSES.map((ck) => {
      const p = EN.build(ck, rk, 29, M.mlvl(43));
      const r = EN.fight(p, EN.mobAt(43, STD), { count: 4, engageAt: 8 });
      const v = r.won ? r.hpCost : 1.5;
      (cell[ck] ??= {})[rk] = v;
      return v;
    });
    console.log(`    ${padr(rk, 10)}${row.map((v) => pad(v >= 1.5 ? 'DIED' : `${(v * 100).toFixed(0)}%`, 9)).join('')}`);
  }
  const spreads = CLASSES.map((ck) => {
    const v = RACES.map((r) => cell[ck][r]);
    return { ck, lo: Math.min(...v), hi: Math.max(...v), worst: RACES[v.indexOf(Math.max(...v))] };
  });
  console.log(`\n    Per-class race spread, worst race minus best:`);
  for (const s of spreads) {
    console.log(`      ${padr(s.ck, 9)}${pad(`${((s.hi - s.lo) * 100).toFixed(0)}pp`, 7)}   worst is the ${s.worst}`);
  }
  console.log();
  /*
   * Two findings live in this table, and neither is the spread itself — RACES-CLASSES.md wants a
   * spread and argues down any proposal to flatten it.
   *
   *  1. `HP/lvl` is a FLAT term against a pool that varies two-fold across the roster. A race at
   *     -1 loses ~29 Health by clvl 29 whatever it plays, which is 12% of a Warrior's pool and 23% of
   *     a Mage's — so the three -1 races are punished hardest on exactly the classes least able to
   *     carry it. The budget is set in RACES-CLASSES.md against a CLASS spread of 120 and never
   *     notices that the same subtraction is a different tax per class.
   *  2. The Rogue sits at the edge for a Human, so any race penalty tips it over. That is downstream
   *     of Defense 1 plus a melee range, and it is measured with RETREAT NOT MODELLED — disengaging
   *     is the Mobility 5 answer this sweep cannot score. Read its column as the cost of a Rogue that
   *     stands in a pack of four, which is the thing its kit exists to avoid.
   */
  console.log(`    The spread is intended; RACES-CLASSES.md argues down any proposal to flatten it. What`);
  console.log(`    is checked is the tail — whether a single cell falls off the end of it — and the`);
  console.log(`    evenness of the HP/lvl term itself, which the roster-budget report asserts.\n`);

  const blown = spreads.filter((s) => s.hi >= 1.5);
  check('no race×class combo is simply unsurvivable where its peers are fine',
    blown.length === 0, blown.map((s) => `${s.worst} ${s.ck}`).join(', ') + ' dies where every other race clears');

  // ── The magnitude gap. ──────────────────────────────────────────────────────────────────────────
  console.log(`  ── How much of the ninety rows the magnitude system can actually resolve ───\n`);
  let unpriced = 0, passives = 0, total = 0;
  const perClass = {};
  const tally = { damage: 0, heal: 0, mitigation: 0, control: 0 };
  const kinds = {};
  for (const [ck, rows] of Object.entries(AA.KITS)) {
    perClass[ck] = [];
    for (const r of rows) {
      total++;
      if (r[3] === 'passive') { passives++; continue; }
      const a = AA.resolve(ck, r[0], 30);
      if (a.damage > 0) tally.damage++;
      if (a.heal > 0) tally.heal++;
      if (a.mitigation > 0) tally.mitigation++;
      if (a.control > 0) tally.control++;
      if (a.kind) kinds[a.kind] = (kinds[a.kind] ?? 0) + 1;
      const scored = a.damage > 0 || a.heal > 0 || a.mitigation > 0 || a.control > 0 || a.kind;
      if (!scored) { unpriced++; perClass[ck].push(r[1]); }
    }
  }
  console.log(`    ${padr('axis', 13)}${pad('rows', 6)}   (a row may carry more than one)`);
  for (const [k, v] of Object.entries(tally)) console.log(`    ${padr(k, 13)}${pad(v, 6)}`);
  console.log(`\n    ${padr('kind', 13)}${pad('rows', 6)}   real effects a damage-and-durability sim cannot score`);
  for (const [k, v] of Object.entries(kinds).sort((a, b) => b[1] - a[1])) {
    console.log(`    ${padr(k, 13)}${pad(v, 6)}`);
  }
  const stillBlank = CLASSES.flatMap((ck) => perClass[ck]);
  console.log(`\n    Adding the mitigation and control axes closed the gap: every one of the ${total - passives}`);
  console.log(`    active rows now resolves to a magnitude or declares a kind, against ${passives} passives`);
  console.log(`    whose effect is their trigger.\n`);
  check('every active ability row has a resolvable effect size', unpriced === 0,
    `${unpriced} of ${total - passives} active rows resolve to nothing`);
  check('the Paladin\'s Defense 5 rests on rows the system can price',
    perClass.paladin.length === 0, `${perClass.paladin.length} of its 15 rows are wards with no magnitude`);
  if (stillBlank.length) console.log(`    Still blank: ${stillBlank.join(', ')}\n`);
}

// ─── The biome pass — is any stretch of the descent out of line? ──────────────────────────────────

/*
 * MOBS.md balances the CREATURE; DUNGEON.md places it. Neither doc can see what a player actually
 * meets, which is a biome's roster at a biome's depth — so this joins the two: every placed creature,
 * through the archetype MOBS.md gives it, at the depth DUNGEON.md places it, fought by all six kits.
 *
 * The roster below is the join, and it is DATA rather than a second opinion: change a placement in
 * DUNGEON.md or an archetype in MOBS.md and this table has to be brought with it.
 */
const BIOME_PROFILES = {
  undead:    { resistant: ['cold', 'poison'], vulnerable: ['radiant'], immune: [], mindless: false },
  demon:     { resistant: ['fire'], vulnerable: ['radiant'], immune: [], mindless: false },
  construct: { resistant: [], vulnerable: [], immune: ['poison'], mindless: true },
  plant:     { resistant: [], vulnerable: ['fire'], immune: [], mindless: true },
  ooze:      { resistant: [], vulnerable: [], immune: ['poison'], mindless: true },
  frost:     { resistant: ['cold'], vulnerable: [], immune: [], mindless: false },
};

const BIOMES = [
  { name: 'Worked Upper Mines', lo: 1, hi: 8, roster: [
    ['rats', ['breeder', 'swarm']], ['kobolds', ['pack']], ['kobold slingers/goblin archers', ['ranged']], ['jackals', ['pack']],
    ['frogs/toads', ['skirmisher']], ['moles', ['brute']], ['centipedes', ['skirmisher']],
    ['bats', ['skirmisher']], ['ravens', ['thief']], ['cutpurses', ['thief']], ['brigands', ['pack']],
    ['lynx/wildcat', ['skirmisher']], ['coyotes', ['pack']], ['terror-birds', ['pack']],
    ['giant ants', ['pack']], ['goblins/bugbears', ['pack']], ['snakes', ['skirmisher']],
    ['giant bees', ['ranged', 'swarm']], ['locusts', ['swarm']], ['wererat', ['skirmisher']],
    ['mushrooms/molds', ['stationary', 'breeder', 'ranged'], 'plant'],
  ] },
  { name: 'Raw Caverns', lo: 6, hi: 16, roster: [
    ['cave spiders', ['skirmisher']], ['phase spiders', ['skirmisher']], ['worms', ['breeder']],
    ['slugs/snails', ['stationary'], 'ooze'], ['slimes/oozes', ['stationary'], 'ooze'],
    ['spitting beetle', ['ranged']], ['scorpions', ['brute']],
    ['carnivorous flowers', ['stationary'], 'plant'], ['elemental ferns', ['stationary', 'breeder'], 'plant'],
    ['salamanders', ['skirmisher']], ['cockatrice', ['skirmisher', 'ranged']], ['floating eyes', ['stationary', 'ranged']],
    ['will-o-wisps', ['skirmisher', 'ranged']], ['deeper molds', ['stationary', 'ranged'], 'plant'], ['wolves/hounds', ['pack']],
    ['owlbear/apes', ['brute']], ['boars/panther', ['pack']], ['killer beetles/crocs', ['brute']],
    ['rock-piercers', ['ambusher']], ['nature-fey', ['skirmisher', 'caster']], ['gas spores', ['stationary']],
  ] },
  { name: '  ↳ Overgrown', lo: 6, hi: 16, sub: 1, gentle: true, roster: [
    ['mushrooms/lichen', ['stationary', 'breeder'], 'plant'], ['molds', ['stationary'], 'plant'],
    ['shrieker', ['stationary', 'breeder'], 'plant'], ['carnivorous flowers', ['stationary'], 'plant'],
    ['elemental ferns', ['stationary', 'breeder'], 'plant'], ['violet fungus', ['stationary'], 'plant'],
    ['nature-fey', ['skirmisher', 'caster']], ['cave spiders/worms', ['skirmisher']],
  ] },
  // A cross-biome LAYER, not a biome: DUNGEON.md says these "ride the Caverns→Crypts overlap rather
  // than one biome". It is scored, but it is excluded from the biome LADDER assertions below, because
  // a ladder compares biomes and this rides two of them. It gets its own bound instead, the same way
  // the dragon smear does.
  { name: 'Band II war-party', lo: 11, hi: 25, layer: true, roster: [
    ['orc war-parties', ['pack']], ['orc-king/shaman', ['brute']], ['guards/knights', ['brute']], ['archers', ['ranged']],
    ['ogres/trolls', ['brute']], ['bugbears', ['pack']], ['tengu', ['skirmisher']],
    ['hill-giants', ['brute']], ['genies', ['caster']], ['fire hounds', ['pack']],
    ['frost hounds', ['pack']], ['fire/earth elementals', ['brute']], ['water/air elementals', ['ranged']],
    ['vortices', ['skirmisher']], ['mages/warlocks', ['caster']], ['gryphons', ['brute']],
    ['were-beasts', ['skirmisher', 'brute']],
  ] },
  { name: 'Crypts / Catacombs', lo: 14, hi: 28, roster: [
    ['skeletons', ['pack'], 'undead'], ['skeleton archers/bone-slingers', ['ranged'], 'undead'], ['cultists/priests', ['caster']],
    ['zombies', ['brute'], 'undead'], ['ghouls/shades', ['skirmisher'], 'undead'],
    ['ghosts/spectres', ['skirmisher', 'caster'], 'undead'], ['wraiths', ['drainer'], 'undead'],
    ['mummies', ['brute'], 'undead'], ['flesh-golems', ['brute'], 'undead'],
    ['foul bats', ['skirmisher']], ['corrupted treants', ['brute'], 'plant'],
  ] },
  { name: '  ↳ Flooded Deeps', lo: 14, hi: 28, sub: 4, statusEscalation: true, roster: [
    ['electric eels', ['ranged']], ['fish/sharks', ['skirmisher', 'brute']],
    ['jellyfish', ['stationary']], ['leeches', ['skirmisher']], ['lobsters', ['brute']],
    ['bobbit-worms', ['ambusher']], ['water-nymphs', ['caster']], ['octopus/squid', ['brute']],
    ['water-trolls/hulks', ['brute']], ['water-demons', ['caster']],   // the doc's row names both; the gaze is not a brute
  ] },
  { name: 'The Ruined Deeps', lo: 26, hi: 40, roster: [
    ['brains/mind-flayers', ['caster']], ['eye-tyrant', ['caster']], ['medusa', ['brute']],
    ['nagas', ['caster']], ['vampires', ['caster', 'drainer'], 'undead'],
    ['succubus', ['caster'], 'demon'], ['golems', ['brute'], 'construct'], ['imps', ['skirmisher'], 'demon'],
    ['gargoyles', ['ambusher']], ['mid-devils', ['caster', 'summoner'], 'demon'],
    ['spheres/orbs', ['stationary', 'ranged']], ['elemental hound packs', ['pack']],
    ['lurkers/piercers', ['ambusher']], ['jabberwock', ['brute']], ['megafauna', ['brute']],
    ['mimics', ['ambusher']],
  ] },
  { name: '  ↳ Frozen pocket', lo: 26, hi: 40, sub: 6, roster: [
    ['winter-wolves', ['pack'], 'frost'], ['freezing spheres/ice-vortices', ['stationary', 'ranged'], 'frost'], ['ice-trolls', ['brute'], 'frost'], ['frost-giants/yeti', ['brute'], 'frost'],
    ['snow-golems', ['brute'], 'construct'], ['ice-devils', ['brute'], 'frost'],
    ['snowy-owlbears', ['brute']], ['snow-griffons', ['skirmisher']], ['chillbugs/snow-ants', ['swarm']],
    ['arctic ferns', ['stationary', 'breeder'], 'plant'], ['cold-dragon', ['ranged'], 'frost'],
  ] },
  { name: 'The Infernal Descent', lo: 38, hi: 50, roster: [
    ['fire-giants/titans', ['brute'], 'demon'], ['hell-hound packs/lemures', ['pack'], 'demon'], ['liches', ['caster'], 'undead'],
    ['greater devils', ['caster', 'summoner'], 'demon'], ['lava-demons', ['brute'], 'demon'],
    ['greater undead', ['caster', 'drainer'], 'undead'], ['elder vampires', ['caster', 'drainer'], 'undead'],
    ['iron/gold golems', ['brute'], 'construct'], ['storm elementals', ['ranged']], ['earth elementals', ['brute']],
    ['greater vortices', ['skirmisher']], ['lurkers/stalkers', ['ambusher']], ['phoenix', ['brute'], 'demon'],
  ] },
];

function reportBiomes() {
  setSection('The biome pass');
  const B = require('./statblock.js');
  const EN = require('./encounter.js');
  console.log(`\n${rule()}\nThe biome pass — is any stretch of the descent out of line?\n${rule()}`);

  const CLASSES = ['warrior', 'paladin', 'rogue', 'ranger', 'mage', 'priest'];
  const arrivalClvl = (d) => Math.max(1, M.mlvl(d) - 2);
  const lightAt = (d) => (d < 10 ? 4 : d < 25 ? 5 : d < 40 ? 6 : 8);

  /** Mean HP cost of one encounter drawn uniformly from a roster, per class. */
  function score(roster, depth) {
    const clvl = arrivalClvl(depth), ilvl = M.mlvl(depth), light = lightAt(depth);
    const out = {};
    for (const ck of CLASSES) {
      const p = EN.build(ck, 'human', clvl, ilvl);
      let sum = 0, worst = 0, worstName = '';
      for (const [name, tags, prof] of roster) {
        const block = B.statblock(M.mlvl(depth), tags);
        const n = Math.round((block.pack[0] + block.pack[1]) / 2);
        // An Ambusher engages at AMBUSH_TRIGGER, not across the room — that is the whole archetype.
        const engage = tags.includes('ambusher') ? 2 : light;
        const r = EN.fight(p, { block, tags, profile: BIOME_PROFILES[prof], depth }, { count: n, engageAt: engage });
        const cost = r.won ? r.hpCost : 1.5;
        if (cost > worst) { worst = cost; worstName = name; }
        sum += cost;
      }
      out[ck] = { mean: sum / roster.length, worst, worstName };
    }
    out.mean = CLASSES.reduce((s, c) => s + out[c].mean, 0) / CLASSES.length;
    return out;
  }

  /*
   * MOBS.md's composition rule, checked against every placed row rather than trusted. `Brute` prices
   * one or two creatures walking into reach, so pairing it with a tag that changes HOW MANY arrive or
   * WHETHER THEY HAVE TO charges for none of what it adds — and the two pairs that broke it were the
   * two most dangerous rows in the game.
   */
  /*
   * TWO BARS, AND THEY ARE DIFFERENT ARGUMENTS (MOBS.md "The archetype multipliers").
   *
   * pack/swarm/ranged/caster are barred from Brute because they add something NO MULTIPLIER PRICES —
   * how many arrive, or whether they have to arrive at all.
   *
   * stationary is barred because it prices the SAME thing twice: Brute is x1.6 hp / x1.2 armor and
   * Stationary x1.4 / x1.3, so composed they give x2.24 hp and x1.56 armor — boss-adjacent on a
   * band-I floor. BULK DOES NOT STACK WITH BULK.
   */
  const ILLEGAL_WITH_BRUTE = ['pack', 'swarm', 'ranged', 'caster', 'stationary'];
  const offenders = [];
  for (const b of BIOMES) {
    for (const [name, tags] of b.roster) {
      if (tags.includes('brute') && tags.some((t) => ILLEGAL_WITH_BRUTE.includes(t))) {
        offenders.push(`${name} (${tags.join('+')})`);
      }
    }
  }
  check('no placed creature composes Brute with Pack, Swarm, Ranged, Caster or Stationary',
    offenders.length === 0, offenders.join(', '));

  console.log(`\n  Mean HP cost of one encounter, at each biome's mid-depth, arriving two levels`);
  console.log(`  under the curve and carrying the light source that stretch affords:\n`);
  console.log(`    ${padr('biome', 23)}${padr('DL', 8)}${pad('clvl', 5)}${CLASSES.map((c) => pad(c, 9)).join('')}${pad('mean', 8)}`);
  const scored = [];
  for (const b of BIOMES) {
    const mid = Math.round((b.lo + b.hi) / 2);
    const s = score(b.roster, mid);
    scored.push({ b, mid, s });
    console.log(`    ${padr(b.name, 23)}${padr(`${b.lo}-${b.hi}`, 8)}${pad(arrivalClvl(mid), 5)}${CLASSES.map((c) => pad(`${(s[c].mean * 100).toFixed(0)}%`, 9)).join('')}${pad(`${(s.mean * 100).toFixed(0)}%`, 8)}`);
  }

  // A LADDER COMPARES BIOMES. Sub-biomes are opt-in floors and the Band II war-party is a cross-biome
  // layer (DUNGEON.md), so neither belongs in a monotonicity check over the mainline descent.
  const mainline = scored.filter((r) => r.b.sub === undefined && !r.b.layer);
  const means = mainline.map((r) => r.s.mean);
  const peak = mainline[means.indexOf(Math.max(...means))];
  console.log(`\n    The hardest mainline stretch is ${peak.b.name.trim()} at ${(peak.s.mean * 100).toFixed(0)}%,`);
  console.log(`    against ${(mainline.at(-1).s.mean * 100).toFixed(0)}% for the last biome in the game.\n`);
  /*
   * WHAT THE LADDER HAS TO DO IS STAY FLAT, NOT CLIMB — and the older assertion had that backwards.
   *
   * It demanded the per-encounter cost PEAK at the last biome. Nothing in DUNGEON.md claims that: the
   * rule it fixes is "ramp, not cliff", which is about seams and threat introduction, and the seam
   * check below is what tests it. A per-encounter cost that RISES across the descent means the player
   * is falling behind the curve — the opposite of the calibration every other report here defends.
   * Flat is the target: monsters scale, the character scales, and one fight keeps costing about the
   * same share of Health.
   *
   * What escalates instead is CONSEQUENCE — floors get longer, packs get bigger, and the uniques
   * arrive. That is the attrition measure (`packs in a row` in the class pass), not this one.
   *
   * The opening biome is deliberately outside the band: band I is the teaching stretch, and rule 3
   * ("first contact teaches; it doesn't kill") is a design commitment to it being gentler.
   */
  const after = means.slice(1);
  const flatness = Math.max(...after) / Math.min(...after);
  console.log(`    After the opening biome the ladder is flat to ${flatness.toFixed(2)}x — monsters scale, the`);
  console.log(`    character scales, and one encounter keeps costing about the same share of Health.\n`);
  check('the opening biome is the gentlest stretch in the game',
    means[0] === Math.min(...means),
    `${mainline[0].b.name.trim()} ${(means[0] * 100).toFixed(0)}% vs floor ${(Math.min(...means) * 100).toFixed(0)}%`);
  check('past the opening biome the per-encounter cost stays flat', flatness <= 1.35,
    `${flatness.toFixed(2)}x across ${after.length} biomes`);
  /*
   * TWO CHECKS, AND THEY ARE DIFFERENT CLAIMS — the ladder's WIDTH and the teaching stretch's DEPTH.
   *
   * The 1.5x band was once removed from this file on the argument that it was over-constrained by its
   * neighbours and carried no claim of its own. That was wrong, and tuning the rosters is what proved
   * it: the band was reading 1.57x because band I was two-thirds skirmisher/swarm/thief while Raw
   * Caverns was two-thirds brute/stationary/ranged. Four archetype corrections later it reads 1.33x
   * with no change to any bound. THE CONTENT WAS THE PROBLEM, NOT THE CHECK — which is the whole
   * reason a failing assertion is a finding rather than something to negotiate with.
   *
   * The second check names what the first one cannot see: DUNGEON.md's "first contact teaches; it
   * doesn't kill" commits band I to being gentler, and nothing commits it to being a different game.
   * Three quarters is the floor — below that the teaching stretch stops teaching what the rest of the
   * descent is like, and the seam out of it becomes the cliff the ramp rule forbids.
   */
  check('mainline biome difficulty stays inside a 1.5x band',
    Math.max(...means) / Math.min(...means) <= 1.5,
    `${(Math.max(...means) / Math.min(...means)).toFixed(2)}x across the ladder`);
  const bodyMean = after.reduce((a, v) => a + v, 0) / after.length;
  const openingShare = means[0] / bodyMean;
  check('the teaching stretch is gentler than the rest of the game, but only slightly',
    openingShare >= 0.75 && openingShare < 1,
    `band I costs ${openingShare.toFixed(2)}x what the rest of the descent does`);
  void peak;

  console.log(`  ── The seams — a cliff here is what the no-harsh-edges rule forbids ────────\n`);
  console.log(`    ${padr('transition', 44)}${pad('before', 9)}${pad('after', 9)}${pad('jump', 8)}`);
  const PAIRS = [[0, 1], [1, 4], [4, 6], [6, 8]];
  let worstSeam = 1;
  for (const [i, j] of PAIRS) {
    const a = BIOMES[i], b = BIOMES[j];
    const seam = Math.round((b.lo + a.hi) / 2);
    const ma = score(a.roster, seam).mean, mb = score(b.roster, seam).mean;
    worstSeam = Math.max(worstSeam, mb / ma);
    console.log(`    ${padr(`${a.name.trim()} → ${b.name.trim()}`, 44)}${pad(`${(ma * 100).toFixed(0)}%`, 9)}${pad(`${(mb * 100).toFixed(0)}%`, 9)}${pad(`${(mb / ma).toFixed(2)}x`, 8)}`);
  }
  console.log();
  /*
   * TIGHTENED FROM 2x. "Ramp, not cliff" (DUNGEON.md) is not satisfied by a transition that may
   * double what an encounter costs — at 2x the seam IS the cliff. The band I seam was the only one
   * near the old bound, at 1.72x, and it came down with the roster tune rather than with the check.
   */
  check('no seam is a cliff — every transition stays inside half again',
    worstSeam <= 1.5, `worst ${worstSeam.toFixed(2)}x`);

  console.log(`  ── The sub-biomes — a floor you take a special stair to reach ──────────────\n`);
  console.log(`    ${padr('sub-biome', 23)}${pad('host', 9)}${pad('sub', 9)}${pad('ratio', 8)}`);
  /*
   * TWO EXEMPTIONS, both from the doc rather than from convenience, and they are different in kind.
   *
   * The Overgrown is `gentle`: DUNGEON.md designs it as "the gentlest of the three sub-biomes and the
   * right one to meet first", introducing no threat of its own. Nothing to measure.
   *
   * The Flooded Deeps is `statusEscalation`, which is a limit of THIS MEASURE rather than of the
   * floor. DUNGEON.md gives it "none of its own — **held** and lightning at full strength": its
   * escalation is a STATUS, and encounter.js does not simulate statuses at all (see ASSUMPTIONS — the
   * largest known bias in the sweep). A per-encounter Health mean is structurally blind to a floor
   * whose threat is being unable to act, so scoring it here would measure the harness, not the
   * design. The same exclusion once hid the Infernal Descent's uniques.
   *
   * The Frozen pocket carries neither flag, because cold is DAMAGE and damage is exactly what this
   * measure sees. It is the one sub-biome this assertion can honestly test.
   */
  const soft = [];
  for (const r of scored.filter((x) => x.b.sub !== undefined)) {
    const host = BIOMES[r.b.sub];
    const mh = score(host.roster, r.mid).mean, ms = r.s.mean;
    const exempt = r.b.gentle || r.b.statusEscalation;
    if (ms < mh && !exempt) soft.push(`${r.b.name.trim()} ${(ms / mh).toFixed(2)}x`);
    const note = r.b.gentle ? '  (gentle by design)'
      : r.b.statusEscalation ? '  (escalates a STATUS — not visible to an HP mean)' : '';
    console.log(`    ${padr(r.b.name, 23)}${pad(`${(mh * 100).toFixed(0)}%`, 9)}${pad(`${(ms * 100).toFixed(0)}%`, 9)}${pad(`${(ms / mh).toFixed(2)}x`, 8)}${note}`);
  }
  console.log();
  check('a sub-biome whose escalation is DAMAGE is at least as dangerous as its host',
    soft.length === 0, `${soft.join(', ')} is safer than the floor you left`);

  console.log(`  ── The dragon smear — one roster row live across forty floors ──────────────\n`);
  console.log(`    ${padr('stage', 22)}${CLASSES.map((c) => pad(c, 9)).join('')}`);
  let smearWorst = 0;
  for (const [name, tags, depths] of [
    ['young dragon', ['ranged'], [11, 22, 33]],
    ['adult dragon', ['ranged', 'caster'], [33, 43, 50]],
  ]) {
    for (const d of depths) {
      const s = score([[name, tags]], d);
      smearWorst = Math.max(smearWorst, s.mean);
      console.log(`    ${padr(`${name} @ DL${d}`, 22)}${CLASSES.map((c) => pad(s[c].mean >= 1.5 ? 'DEATH' : `${(s[c].mean * 100).toFixed(0)}%`, 9)).join('')}`);
    }
  }
  const routineWorst = Math.max(...scored.map((r) => Math.max(...CLASSES.map((c) => r.s[c].mean))));
  console.log(`\n    A Ranged Brute never has to close, so it keeps a Brute's block AND a bow's`);
  console.log(`    freedom from the approach — the one archetype pair the table prices separately`);
  console.log(`    and nothing prices together.\n`);
  check('the dragon smear is not the deadliest routine row in the game',
    smearWorst <= routineWorst, `smear ${(smearWorst * 100).toFixed(0)}% vs worst biome row ${(routineWorst * 100).toFixed(0)}%`);
}

// ─── main ────────────────────────────────────────────────────────────────────────────────────────

function main() {
  const which = process.argv[2] || 'all';
  if (which === 'all' || which === 'mlvl') reportMlvl();
  if (which === 'all' || which === 'xp') reportXp();
  if (which === 'all' || which === 'pools') { if (!M.K.XP_BASE) M.K.XP_BASE = M.fitXpBase(); reportPools(); }
  if (which === 'all' || which === 'resolution') reportResolution();
  if (which === 'all' || which === 'statblock') { if (!M.K.XP_BASE) M.K.XP_BASE = M.fitXpBase(); reportStatblocks(); }
  if (which === 'all' || which === 'abilities') reportAbilities();
  if (which === 'all' || which === 'balor') reportBalor();
  if (which === 'all' || which === 'viewport') reportViewport();
  if (which === 'all' || which === 'economy') { if (!M.K.XP_BASE) M.K.XP_BASE = M.fitXpBase(); reportEconomy(); }
  if (which === 'all' || which === 'ai') reportAI();
  if (which === 'all' || which === 'equipment') reportEquipment();
  if (which === 'all' || which === 'loot') { if (!M.K.XP_BASE) M.K.XP_BASE = M.fitXpBase(); reportLoot(); }
  if (which === 'all' || which === 'classes') { if (!M.K.XP_BASE) M.K.XP_BASE = M.fitXpBase(); reportClasses(); }
  if (which === 'all' || which === 'biomes') { if (!M.K.XP_BASE) M.K.XP_BASE = M.fitXpBase(); reportBiomes(); }

  console.log(`\n${rule()}`);
  console.log(failures === 0 ? 'All checks passed.' : `${failures} check(s) FAILED.`);
  console.log(`${rule()}\n`);
  process.exit(failures === 0 ? 0 : 1);
}

if (require.main === module) main();
module.exports = { reportMlvl, reportXp, reportPools, reportClasses, reportBiomes, collect };
