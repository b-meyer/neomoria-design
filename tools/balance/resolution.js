#!/usr/bin/env node
'use strict';
/*
 * resolution.js — the executable mirror of RESOLUTION.md.
 *
 * Same contract as model.js: the DOC is authoritative, this is a second implementation, and its job is
 * to make the doc's self-check table into something that actually runs. Every constant here carries the
 * doc's `†` meaning.
 */

const { clamp } = require('./model.js');

// ─── Constants — RESOLUTION.md "Constants" ───────────────────────────────────────────────────────

const R = {
  K_CONTEST: 3, P_MIN: 5, P_MAX: 95,
  /*
   * EVERY STAT COEFFICIENT IS SIZED AGAINST THE ENDGAME STATLINE, NOT AGAINST A STAT'S RAW MAGNITUDE.
   * That is the rule, and it is the only thing that has to hold when the statline moves.
   *
   * A stat is now its raw score (model.js), and an endgame primary runs about 260 — so a coefficient
   * here is roughly a hundredth of what a coefficient against a small modifier would be. The absolute
   * size means nothing on its own; what means something is the PRODUCT at clvl 30 with deep gear,
   * because that product is what the balance pass tuned and what every survivability, Balor and
   * encounter number in the harness reads.
   *
   * So whenever the statline changes shape — a new growth rule, a bigger gear line — these are
   * rescaled by the ratio the endgame primary moved, and every measured outcome stays where the
   * balance pass left it. Skip that and the effect is not subtle: a 21% rise in damage and accuracy
   * against monster HP that did not move lands almost entirely on SHORT fights, which is exactly
   * where a ranged kit's free approach shots dominate.
   */
  ACC_PER_STAT: 0.059, POTENCY_PER_STAT: 0.059, SAVE_PER_STAT: 0.066, STEALTH_PER_DEX: 0.0629,
  PROF_MASTERED: 4, PROF_PRACTISED: 1, PROF_UNTRAINED: -4,
  EVA_PER_DEX: 0.0311, EVA_PER_MOBILITY: 1,
  DMG_PER_STAT: 0.0886,
  CRIT_BASE: 5, CRIT_PER_DEX: 0.0629, CRIT_PER_PERC: 0.5, CRIT_CAP: 50, CRIT_MULT: 1.5,
  RESIST_MULT: 0.5, VULN_MULT: 1.5,
  ARMOR_FLAT: 0.10, ARMOR_SOFT: 60, ARMOR_FLOOR: 0.20,
  ACID_PIERCE: 0.60, THICK_HIDE: 0.10, MIN_HIT: 1,
  POTENCY_LEVEL: 1.0, DOT_PER_STACK: 1.0,
  PERC_BASE: 10, STEALTH_BASE: 10, PERC_PER_LEVEL: 0.5,
  ARMOR_NOISE: 2.0, DISTANCE_FALLOFF: 1.5, AWARE_MEMORY: 10,
  // Perception is a SENSE RADIUS in tiles — STATS.md "Skills": "passive detection radius each turn …
  // this is your information economy". It was a crit coefficient and nothing else until now.
  SENSE_BASE: 6,
  // NOISE IS THE LOUD END OF STEALTH, AND IT ONLY EVER WIDENS THE REACH — it never narrows it.
  // Stealth is already spent inside the contest via DISTANCE_FALLOFF; letting a high score ALSO shrink
  // the gate spends it twice and makes a quiet build flatly unreachable past a couple of tiles, which
  // measured as the light dial going dead for the very kits it exists for. Only negative stealth moves
  // the gate, so the guard keeps its floor and loudness keeps its consequence.
  REACH_PER_NOISE: 0.25,
  // Carrying light costs Stealth IN PROPORTION TO THE RADIUS YOU ARE RUNNING, not a flat penalty:
  // a lamp turned up is a brighter beacon. 0.75/tile reproduces the old flat 3 at a torch's 4.
  LIGHT_NOISE_PER_RADIUS: 0.75,
  // The reference engagement distance — see RESOLUTION.md "Engagement distance". 4 is the torch's
  // radius, and it is also where melee and ranged encounter costs measure at parity.
  ENGAGE_REF: 4,
  OFFHAND_MULT: 0.6,
  // Carry capacity. Overload is a THRESHOLD, not a curve: STATS.md says Slowed applies "at any amount
  // of overload, not only at severe", so there is nothing to interpolate — you are over or you are not.
  CARRY_BASE: 40, CARRY_PER_STR: 0.505,
  // Summon caps (COMBAT.md). Two of them, and the global one is the mobile-performance guard.
  SUMMON_CAP_EACH: 4, SUMMON_CAP_GLOBAL: 12,
};

const MOBILITY = { warrior: 2, paladin: 1, rogue: 5, ranger: 3, mage: 2, priest: 1 };

// ─── The contest ─────────────────────────────────────────────────────────────────────────────────

const contest = (offense, defense) =>
  clamp(50 + (offense - defense) * R.K_CONTEST, R.P_MIN, R.P_MAX);

/*
 * Both terms carry a coefficient, and the DEX one is the reason. DEX is a PRIMARY line for two
 * classes and unreachable for three, so at 1:1 it grew into a 22-point spread by clvl 30 — 66pp of
 * hit chance inside a 90pp contest, which pinned the Paladin and Priest at P_MAX and made the
 * Mobility score the best predictor of durability in the game. At 0.5 the spread is 11 points, and
 * measured durability tracks the Defense axis instead (reports.js `classes`).
 */
const evasion = (dexScore, classKey, gear = 0) =>
  R.EVA_PER_DEX * dexScore + R.EVA_PER_MOBILITY * (MOBILITY[classKey] - 3) + gear;

// ─── Damage ──────────────────────────────────────────────────────────────────────────────────────

function resistMultiplier(target, type, pierce = 0) {
  if (target.immune?.includes(type)) return 0;
  if (target.vulnerable?.includes(type)) return R.VULN_MULT;
  if (target.resistant?.includes(type)) return 1 - (1 - R.RESIST_MULT) * (1 - pierce);
  return 1;
}

function mitigate(dmg, armor, type = 'physical', thickHide = false) {
  const a = armor * (1 - (type === 'acid' ? R.ACID_PIERCE : 0));
  const flat = R.ARMOR_FLAT * a;
  const pct = a / (a + R.ARMOR_SOFT);
  let out = Math.max(dmg * R.ARMOR_FLOOR, dmg - flat) * (1 - pct);
  if (type !== 'physical' && thickHide) out *= (1 - R.THICK_HIDE);
  return out;
}

const critChance = (dexScore, perception) =>
  clamp(R.CRIT_BASE + R.CRIT_PER_DEX * dexScore + R.CRIT_PER_PERC * perception, 0, R.CRIT_CAP);

// ─── Statuses ────────────────────────────────────────────────────────────────────────────────────

const potency = (base, level, scalingStat) => base + level * (R.POTENCY_LEVEL / 2) + R.POTENCY_PER_STAT * scalingStat;
const save = (statScore, level, bonus = 0) => R.SAVE_PER_STAT * statScore + level * R.POTENCY_LEVEL + bonus;

/** RESOLUTION.md "Stacking" — refresh takes the LONGER duration; stacks are capped. */
function applyStatus(existing, source) {
  if (!existing) return { duration: source.duration, intensity: 1 };
  if (source.stacks) {
    return {
      duration: source.duration,
      intensity: Math.min(existing.intensity + 1, source.stackCap),
    };
  }
  return { duration: Math.max(existing.duration, source.duration), intensity: existing.intensity };
}

/** The Will line is an immunity for the mindless, resolved BEFORE the contest, not as a huge save. */
const willLands = (target, saveKind) => !(saveKind === 'will' && target.mindless);

// ─── Detection ───────────────────────────────────────────────────────────────────────────────────

const perceptionOf = (percepSkill, mlvl) => R.PERC_BASE + percepSkill + mlvl * R.PERC_PER_LEVEL;

/**
 * SENSING IS NOT SEEING, and the separation is the whole information layer.
 *
 * Perception gives a radius in tiles inside which you know a creature is there — through darkness,
 * and without carrying anything that gives you away. It does NOT let you target: COMBAT.md's rule is
 * that vision gates targeting, and CONSUMABLES.md is explicit that seeing further never extends an
 * ability's range. So a high-Perception character walks a floor informed and still has to close, or
 * light up, to act on what it knows.
 *
 * That is what makes a lightless build playable at all, and it is why the Rogue's Perception is the
 * highest in the roster: "play smart" needs information, and information had no mechanism.
 */
const senseRadius = (percepSkill) => Math.max(1, R.SENSE_BASE + percepSkill);

/** Stealth lost for the radius you are currently running. A dimmed lamp is a quieter one. */
const lightNoise = (radius) => R.LIGHT_NOISE_PER_RADIUS * radius;


const stealthOf = (stealthSkill, dexScore, armorWeight, litRadius = 0) =>
  R.STEALTH_BASE + stealthSkill + R.STEALTH_PER_DEX * dexScore
  - R.ARMOR_NOISE * armorWeight - lightNoise(litRadius);

/**
 * HOW FAR a creature can notice you — its own perception, WIDENED by however loud you are.
 *
 * This is NOT the player's senseRadius read from the other side. That symmetry was the bug: it made a
 * plate-clad character in a lantern's glare undetectable at exactly the same distance as a Rogue
 * running dark, and it left "hearing" with no mechanism, so it had to be bolted on as a second channel
 * beside the contest. There is no second channel: NOISE IS NEGATIVE STEALTH, and widening this reach
 * is the whole of what it does.
 *
 * The asymmetry is deliberate and was measured. Stealth is already spent inside the contest through
 * DISTANCE_FALLOFF; letting a high score shrink the gate as well spends it twice, and the harness
 * caught it immediately — at 0.25/point a Rogue's reach fell to 1.8 tiles, so no roll ran at 6 and
 * "the light dial is a real decision for the light-armor kits" failed with every kit at +0pp. A guard
 * against P_MIN compounding has to keep its floor; only the loud end may move it.
 */
const noticeRange = (percepSkill, stealth) =>
  Math.max(1, R.SENSE_BASE + percepSkill + R.REACH_PER_NOISE * Math.max(0, -stealth));

/**
 * THE RANGE GATE IS LOAD-BEARING, and it is what stops P_MIN waking the whole floor.
 *
 * contest() floors at P_MIN, which is right for a ONE-SHOT roll — it is what guarantees no build is
 * locked out of hitting or being hit. Detection is re-rolled EVERY TURN PER CREATURE, and a 5% floor
 * compounds: unbounded, a light-armour Rogue 25 tiles away is noticed 64% of the time inside twenty
 * turns, so ~1 creature per turn wakes on a 30-creature floor no matter how stealthy it is. That
 * retires spawn_dormant, which AI.md calls the coarsest difficulty dial in the game.
 *
 * Bounding the RANGE rather than the FLOOR fixes it and leaves P_MIN's real job untouched.
 */
const noticeChance = (perc, stealth, walkDistance, percepSkill = 0) =>
  (walkDistance > noticeRange(percepSkill, stealth)
    ? 0
    : contest(perc - R.DISTANCE_FALLOFF * walkDistance, stealth));

/**
 * The walk-distance at which a creature is more likely than not to have noticed you. This is what
 * decides WHO OPENS THE ENCOUNTER, which no measure used before: `opensUnseen` existed, was exported,
 * and was called by nothing, so the whole detection layer changed no scored number anywhere.
 */
function noticeDistance(perc, stealth, maxDistance = 12, percepSkill = 0) {
  for (let d = maxDistance; d >= 1; d--) if (noticeChance(perc, stealth, d, percepSkill) >= 50) return d;
  return 0;
}

// ─── The turn scheduler ──────────────────────────────────────────────────────────────────────────

/**
 * Returns how many times the actor's action fires this turn. The reload/channel asymmetry is the
 * whole reason this is modelled rather than assumed: a hasted reload spends its second action on
 * recovery, a hasted channel spends it on another tick.
 */
function actionsThisTurn(actor, turnIndex = 0) {
  if (actor.stunned || actor.paralyzed || actor.asleep) return 0;
  if (actor.slowed && turnIndex % 2 === 1) return 0;
  return 1 + (actor.hasted ? 1 : 0);
}

function channelTicks(actor, turnIndex = 0) {
  return actionsThisTurn(actor, turnIndex);
}

function reloadShots(actor, turnIndex = 0) {
  let shots = 0, reloading = actor.reloading ?? false;
  for (let i = 0; i < actionsThisTurn(actor, turnIndex); i++) {
    if (reloading) { reloading = false; continue; }
    shots++; reloading = true;
  }
  return shots;
}

/** STATS.md: carrying over your STR capacity applies Slowed, at any amount of overload. */
const carryCapacity = (strScore) => R.CARRY_BASE + R.CARRY_PER_STR * strScore;
const isOverloaded = (carried, strScore, { armorBorn = 0 } = {}) =>
  (carried - armorBorn) > carryCapacity(strScore);

/** COMBAT.md: a summoner at either cap stops summoning until a slot frees. */
const canSummon = (mine, onField) =>
  mine < R.SUMMON_CAP_EACH && onField < R.SUMMON_CAP_GLOBAL;

module.exports = {
  R, MOBILITY, contest, evasion, carryCapacity, isOverloaded, canSummon, resistMultiplier, mitigate, critChance,
  potency, save, applyStatus, willLands,
  perceptionOf, senseRadius, noticeRange, lightNoise, stealthOf, noticeChance, noticeDistance,
  actionsThisTurn, channelTicks, reloadShots,
};
