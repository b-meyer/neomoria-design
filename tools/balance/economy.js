#!/usr/bin/env node
'use strict';
/*
 * economy.js — the executable mirror of TOWN.md's economy and CONSUMABLES.md's clocks.
 *
 * The one thing worth checking here is not any single price: it is whether CHARISMA IS WORTH A POINT.
 * CHR is creation-only and never rolls on ordinary gear, so its whole value is the buy/sell spread and
 * the Black Market gate. STATS.md flags it as a dump-stat risk to watch. This makes that watchable.
 */

const M = require('./model.js');
const T = require('./loot.js');

const EC = {
  // Item value: the same two dials that make the item, priced.
  VAL_BASE: 6, VAL_PER_ILVL: 2.2,
  VAL_QUALITY: { common: 1.0, uncommon: 1.8, rare: 3.2, epic: 5.5, legendary: 10, unique: 25 },

  /*
   * The CHR spread, read off the RAW SCORE like every other stat. The three BASE constants are each
   * the value the line takes at CHR 0 — an unreachable score, which is the price of stating an
   * intercept honestly rather than hiding it inside a subtracted neutral. What they are CHOSEN for is
   * the value at CHR 15, the neutral roll: buy 1.000, sell 0.350, 300 starting gold.
   *
   * The per-point coefficients are much smaller than the combat stats', and deliberately: CHR is
   * CREATION-ONLY, so its whole range is the 9..26 roll band widened by race, where every other stat
   * picks up a growth column and a gear line on top.
   */
  BUY_BASE: 1.195, BUY_PER_CHR: 0.013,     // each point of CHR knocks 1.3pp off the buy price
  SELL_BASE: 0.221, SELL_PER_CHR: 0.0086,  // and adds 0.86pp to the sell fraction
  BUY_FLOOR: 0.70, SELL_CEIL: 0.60,        // guards; neither binds anywhere in the reachable band

  START_GOLD_BASE: 105, START_GOLD_PER_CHR: 13,

  // The design promise the three BASEs above are chosen to hit, stated as numbers so it is checkable
  // rather than implied. TOWN.md "The price formula" pins this row.
  CHR_NEUTRAL: 15, BUY_AT_NEUTRAL: 1.000, SELL_AT_NEUTRAL: 0.350, START_GOLD_AT_NEUTRAL: 300,

  /*
   * Services.
   *
   * THE UNCURSE FEE KEYS OFF VALUE, NOT iLvl. At a flat `60 + 8·iLvl` the Temple charged the same 300g
   * to unstick a common as to free a Unique, which made unsticking junk punitive and claiming a
   * jackpot a steal — the fee ran backwards against the only decision it governs. Keyed off value it
   * is a progressive sink: 40g to shed a bad common, 720g to claim a Unique you gambled on and won.
   * The floor exists because a shallow common is worth less than the priest's time.
   */
  UNCURSE_MULT: 0.40, UNCURSE_FLOOR: 40,
  FORGE_FEE_MULT: 0.60,                    // re-rolling an item costs 60% of its value
  BED_FEE: 15,

  // Stock
  SHOP_STOCK: 12, RESTOCK_TURNS: 400,      // a shop's slots, and how often it redraws
  BLACK_MARKET_MARKUP: 2.5,
  STASH_SLOTS: 40,

  // Clocks — Hardcore only (Casual has neither)
  HUNGER_TURNS_PER_RATION: 900,
  STARVING_HP_PER_TURN: 0.5,
  LANTERN_REFILL_COST: 25,
  /*
   * A LIGHT SOURCE IS A DIAL, NOT A FIXED RADIUS.
   *
   * `cap` is the brightest it will go; `eff` is how far a unit of fuel stretches. You choose the
   * radius you run at, and both costs scale with that choice — Stealth by
   * LIGHT_NOISE_PER_RADIUS (RESOLUTION.md) and fuel by the burn below.
   *
   * This is what stops a better lamp from being a DOWNGRADE for the classes that want to stay dark.
   * At a flat penalty every upgrade was strictly better and the light slot held no decision; with a
   * dial, a Magic Lamp turned down to 3 is quieter AND longer-lived than a torch at 4, while the same
   * lamp opened to 9 is the brightest and loudest thing in the game. The Rogue and the Ranger buy the
   * same item and run it differently, which is the whole point.
   *
   * The torch has no dial — it is a burning stick, and being the one fixed rung is what makes it the
   * baseline the other sources are read against.
   */
  LIGHT: {
    torch:    { cap: 4, eff: 1.0, fixed: true },
    lantern1: { cap: 5, eff: 2.0 },
    lantern2: { cap: 6, eff: 2.7 },
    lantern3: { cap: 6, eff: 3.5 },
    lantern4: { cap: 7, eff: 4.2 },
    lantern5: { cap: 8, eff: 5.0 },
    lamp:     { cap: 9, eff: Infinity },      // the Unique: the fuel clock stops, the noise does not
  },
  FUEL_UNITS: 2400,                            // a full tank; turns = FUEL_UNITS · eff / radius
  // DARKNESS DOES NOT TOUCH PERCEPTION, and the deleted constant is why the rule needs saying.
  // DARK_PERCEP_PENALTY was 6 against a SENSE_BASE of 6 — wired up it would have taken a Warrior to
  // ZERO tiles of sense in the dark, contradicting STATS.md's "a sense radius … needs no light" and
  // CLAUDE.md's "a dark character is informed, not blind". It was never consumed, only printed, which
  // is the only reason it survived. Swinging at what you cannot SEE is still worse: that is the
  // accuracy term, and vision is the thing darkness takes.
  DARK_ACC_PENALTY: 4,

  // Consumable magnitudes, as fractions of the relevant pool
  POTION_HEAL: { minor: 0.25, standard: 0.45, greater: 0.70, full: 1.0 },
  POTION_MANA: { minor: 0.25, standard: 0.45, greater: 0.70 },
};

const itemValue = (ilvl, quality) =>
  Math.round((EC.VAL_BASE + EC.VAL_PER_ILVL * ilvl) * EC.VAL_QUALITY[quality]);

const buyMult = (chr) => Math.max(EC.BUY_FLOOR, EC.BUY_BASE - EC.BUY_PER_CHR * chr);
const sellMult = (chr) => Math.min(EC.SELL_CEIL, EC.SELL_BASE + EC.SELL_PER_CHR * chr);

const buyPrice = (ilvl, quality, chr) => Math.round(itemValue(ilvl, quality) * buyMult(chr));
const sellPrice = (ilvl, quality, chr) => Math.round(itemValue(ilvl, quality) * sellMult(chr));

const startingGold = (chr) => Math.max(0, Math.round(EC.START_GOLD_BASE + EC.START_GOLD_PER_CHR * chr));

/** The radius a source is running at — its cap unless you have dialled it down. A torch has no dial. */
const litRadius = (source, want = Infinity) => {
  const s = EC.LIGHT[source];
  return s.fixed ? s.cap : Math.max(1, Math.min(s.cap, want));
};

/**
 * Turns of fuel at a chosen radius. Brighter burns faster, and a better source stretches the same
 * fuel further — which is what makes an upgrade an upgrade even for a build that runs it dimmed.
 */
/**
 * WHAT YOU SEE = the radius the source is running, PLUS your race's flat infravision.
 *
 * Infravision is RECEIVER-side and light noise is EMITTER-side, which is why this is not the number
 * stealthOf() reads: a Dwarf's torch throws exactly as many photons as anyone else's, it is the Dwarf
 * that reads them further. So infravision is sight you are not charged Stealth for — bounded at +3,
 * gear-unreachable, and one of the few axes race owns outright.
 *
 * With no light at all this returns the race's infravision alone, which IS the old "sight in true
 * darkness" column. That is the merge: one number, and the Hardcore fuel-out floor falls out of it.
 */
const sightRadius = (source, want, infra = 0) =>
  (source == null ? 0 : litRadius(source, want)) + infra;

const burnTurns = (source, radius = litRadius(source)) =>
  EC.LIGHT[source].eff === Infinity ? Infinity
    : Math.round(EC.FUEL_UNITS * EC.LIGHT[source].eff / litRadius(source, radius));

const uncurseFee = (ilvl, quality) =>
  Math.max(EC.UNCURSE_FLOOR, Math.round(itemValue(ilvl, quality) * EC.UNCURSE_MULT));
const forgeFee = (ilvl, quality) => Math.round(itemValue(ilvl, quality) * EC.FORGE_FEE_MULT);

/**
 * What a full descent to a given depth is worth if you sell everything you do not keep. The reference
 * descent's item count comes from the spawn budget; most of it is common/uncommon, which is what makes
 * "the floor produces sellable weight rather than only upgrades" a real income rather than a phrase.
 */
function descentIncome(maxDepth, chr) {
  let gold = 0;
  for (let d = 1; d <= maxDepth; d++) {
    const n = Math.round(4 + 0.20 * M.mlvl(d));
    const ch = T.qualityChances(d);
    const ilvl = T.ilvlAt(d);
    for (const [q, p] of Object.entries(ch)) gold += n * p * sellPrice(ilvl, q, chr);
  }
  return Math.round(gold);
}

/*
 * THE DUMP-STAT WATCH LIVES HERE, not in the reporters, because it had TWO implementations and they
 * disagreed: reports.js scored CHR 8 → 17 and page.js scored CHR 12 → 26 while hard-coding a
 * conclusion ("nearly twelve deep Epic purchases") that it never computed. The docs then cited both —
 * TOWN.md carried one figure and STATS.md the other. One exported function is the fix.
 *
 * THE ENDPOINTS ARE BOTH INSIDE THE 9..26 CREATION BAND and race-neutral. CHR 8 was not reachable
 * without a race penalty, which made the old low end incoherent against the band it was sampling.
 */
const CHR_DUMP = 9;      // you kept a roll that seated nothing here
const CHR_INVEST = 24;   // you kept a roll that did — the same shape choice as any other stat

function dumpStatWatch(maxDepth = 43) {
  const low = descentIncome(maxDepth, CHR_DUMP), high = descentIncome(maxDepth, CHR_INVEST);
  const deepEpic = buyPrice(30, 'epic', CHR_DUMP);
  return {
    lowChr: CHR_DUMP, highChr: CHR_INVEST,
    low, high, edge: high - low, deepEpic, purchases: (high - low) / deepEpic,
  };
}

module.exports = { EC, itemValue, buyMult, sellMult, buyPrice, sellPrice, startingGold, litRadius, sightRadius, burnTurns,
  uncurseFee, forgeFee, descentIncome, CHR_DUMP, CHR_INVEST, dumpStatWatch };
