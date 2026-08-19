#!/usr/bin/env node
'use strict';
/*
 * statblock.js — the executable mirror of MOBS.md "Statblocks".
 *
 * A monster's identity is its row in the roster (archetype, damage theme, band). Its NUMBERS are all
 * a function of mlvl(depth) times an archetype multiplier. This file is that function.
 *
 * The doc is authoritative; this is a second implementation whose job is to answer the one question
 * no amount of prose can: is the result survivable?
 */

const X = require('./resolution.js');

// ─── Base block — linear in mlvl ─────────────────────────────────────────────────────────────────
/*
 * LINEAR, not quadratic, and that is forced rather than chosen: the XP curve's XP_KILL_EXP = 2 was
 * justified by "HP and damage both scale linearly in mlvl, so threat is quadratic"
 * (PROGRESSION.md, The XP curve). Make either of these superlinear and the XP exponent is wrong.
 */
const S = {
  HP_BASE: 6, HP_PER_LEVEL: 2.3,
  DMG_BASE: 1.5, DMG_PER_LEVEL: 0.6,
  ACC_BASE: 0, ACC_PER_LEVEL: 0.35,
  ARMOR_PER_LEVEL: 0.7,
  EVA_BASE: 0, EVA_PER_LEVEL: 0.15,
  SAVE_BASE: 1,                       // equivalent to holding the save stat at 12
  PERC_BASE: 0,
  WEAKENED_HP: 0.6, WEAKENED_DMG: 0.6, WEAKENED_POTENCY: -4,
};

// ─── Archetypes — COMBAT.md "Behavior archetypes" ────────────────────────────────────────────────
/*
 * hp/dmg/armor/eva are multipliers on the base block. `xp` multiplies the kill award. `pack` is the
 * inclusive size range a spawn point resolves to.
 *
 * NOTE ON SPEED: COMBAT.md describes Brute as "slow-ish" and Skirmisher as "fast". There is no
 * variable-speed energy race in this game (STATS.md, Turn economy), so neither can be speed. They are
 * expressed here as STATBLOCK shape and belong to AI.md as movement behaviour — a Brute is durable and
 * cannot dodge, a Skirmisher is evasive and fragile.
 */
const ARCHETYPES = {
  brute:       { hp: 1.6, dmg: 1.3, armor: 1.2, eva: 0.5, xp: 1.0, pack: [1, 2], percep: 0 },
  skirmisher:  { hp: 0.7, dmg: 0.9, armor: 0.7, eva: 1.8, xp: 1.0, pack: [1, 3], percep: +2 },
  pack:        { hp: 0.7, dmg: 0.8, armor: 1.0, eva: 1.1, xp: 1.0, pack: [3, 6], percep: +1 },
  ranged:      { hp: 0.8, dmg: 1.0, armor: 0.8, eva: 1.0, xp: 1.0, pack: [1, 3], percep: +2 },
  caster:      { hp: 0.7, dmg: 1.2, armor: 0.7, eva: 1.0, xp: 1.2, pack: [1, 2], percep: +1 },
  summoner:    { hp: 0.8, dmg: 0.7, armor: 0.9, eva: 1.0, xp: 1.5, pack: [1, 1], percep: +1 },
  breeder:     { hp: 0.5, dmg: 0.6, armor: 0.8, eva: 1.0, xp: 1.0, pack: [2, 4], percep: -1 },
  stationary:  { hp: 1.4, dmg: 1.2, armor: 1.3, eva: 0.0, xp: 1.0, pack: [1, 2], percep: -2 },
  ambusher:    { hp: 1.0, dmg: 1.5, armor: 1.1, eva: 0.8, xp: 1.2, pack: [1, 1], percep: +3 },
  drainer:     { hp: 0.9, dmg: 0.9, armor: 0.9, eva: 1.2, xp: 1.2, pack: [1, 2], percep: +1 },
  thief:       { hp: 0.6, dmg: 0.5, armor: 0.8, eva: 1.6, xp: 0.8, pack: [1, 2], percep: +2 },
  swarm:       { hp: 0.4, dmg: 0.5, armor: 0.6, eva: 1.3, xp: 0.5, pack: [5, 10], percep: 0 },
  passive:     { hp: 0.8, dmg: 0.3, armor: 0.8, eva: 1.0, xp: 0.5, pack: [1, 3], percep: -1 },
  /*
   * HP 10 -> 14 across two passes, and both times the fix was LENGTH rather than damage.
   *
   * The growth matrix raised the Warrior's Health with its CON column, and correcting the gear
   * reference (dlvl 50 rather than 43, median rather than one unlucky seed) raised its damage — so a
   * Warrior began out-trading the Balor outright. dmg stays BELOW average at 0.9 because a boss that
   * hits hard enough to threaten plate kills a Mage in six turns, and every class has to be able to
   * finish the game (MOBS.md).
   */
  boss:        { hp: 14, dmg: 0.9, armor: 1.5, eva: 1.0, xp: 10.0, pack: [1, 1], percep: +4 },
};

/** A creature may carry more than one tag; multipliers compose by taking the product. */
function statblock(mlvl, tags = [], { weakened = false } = {}) {
  const tagList = Array.isArray(tags) ? tags : [tags];
  const mul = (k) => tagList.reduce((acc, t) => acc * (ARCHETYPES[t]?.[k] ?? 1), 1);
  const add = (k) => tagList.reduce((acc, t) => acc + (ARCHETYPES[t]?.[k] ?? 0), 0);

  const hp = (S.HP_BASE + S.HP_PER_LEVEL * mlvl) * mul('hp') * (weakened ? S.WEAKENED_HP : 1);
  const dmg = (S.DMG_BASE + S.DMG_PER_LEVEL * mlvl) * mul('dmg') * (weakened ? S.WEAKENED_DMG : 1);

  return {
    hp: Math.max(1, Math.round(hp)),
    damage: Math.max(1, Math.round(dmg * 10) / 10),
    accuracy: Math.round((S.ACC_BASE + S.ACC_PER_LEVEL * mlvl) * 10) / 10,
    armor: Math.round((S.ARMOR_PER_LEVEL * mlvl) * mul('armor') * 10) / 10,
    evasion: Math.round((S.EVA_BASE + S.EVA_PER_LEVEL * mlvl) * mul('eva') * 10) / 10,
    save: S.SAVE_BASE + mlvl * X.R.POTENCY_LEVEL + (weakened ? S.WEAKENED_POTENCY : 0),
    percep: S.PERC_BASE + add('percep'),
    xpMult: mul('xp'),
    // The widest range among the tags the creature actually carries. Falling back to the default
    // when a tag DOES specify one silently un-solos the Boss, whose whole point is that it is alone.
    pack: (() => {
      const specified = tagList.map((t) => ARCHETYPES[t]?.pack).filter(Boolean);
      if (!specified.length) return [1, 2];
      return specified.reduce((w, p) => (p[1] > w[1] ? p : w));
    })(),
  };
}

const packMean = (range) => (range[0] + range[1]) / 2;

// ─── Time-to-kill, both directions ───────────────────────────────────────────────────────────────
/*
 * The one question prose cannot answer. Both sides run the real RESOLUTION.md pipeline in expectation
 * (hit chance x average damage), not a simulation — the variance is not what is in doubt.
 *
 * Both sides now read REAL tables: the weapon profile and the player's armor come from equipment.js
 * rather than the placeholders this model was first propped against.
 */
const EQ = require('./equipment.js');

function playerDamagePerTurn(p) {
  const w = EQ.WEAPONS[p.weapon];
  // ACC_PER_STAT was missing here while encounter.js and balor.js both carried it, so the scaling stat
  // entered accuracy at ~13x its intended weight and every player attack clamped to P_MAX at every
  // depth. Time-to-kill, the survivability table and the Balor's raw trade all read this.
  const acc = X.R.PROF_MASTERED + X.R.ACC_PER_STAT * p.scalingStat + w.acc + p.gearAccuracy;
  const hit = X.contest(acc, p.target.evasion) / 100;
  let dmg = EQ.weaponAvgDamage(p.ilvl, p.weapon) + p.scalingStat * X.R.DMG_PER_STAT;
  const critRate = X.critChance(p.dexScore, p.perception) / 100;
  dmg *= (1 - critRate) + critRate * X.R.CRIT_MULT;
  const perShot = hit * X.mitigate(dmg, p.target.armor);
  return w.everyOtherTurn ? perShot / 2 : perShot;      // the crossbow's reload turn
}

function mobDamagePerTurn(mob, p) {
  const hit = X.contest(mob.accuracy, p.evasion) / 100;
  return hit * X.mitigate(mob.damage, p.armor);
}

module.exports = { S, ARCHETYPES, statblock, packMean, playerDamagePerTurn, mobDamagePerTurn };
