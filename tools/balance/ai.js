#!/usr/bin/env node
'use strict';
/*
 * ai.js — the executable mirror of AI.md.
 *
 * The state machine and the decision procedure, small enough to assert against. What this catches is
 * the class of bug that reads perfectly in prose: a transition that skips SEARCHING, a breeder with no
 * effective cap, a decision order that lets a feared creature decide to attack anyway.
 */

const DEPTH_MAX = 50;                     // AI.md ramps dormancy across the whole descent

const A = {
  // Dormancy is a FUNCTION OF DEPTH, not a scalar — see spawnDormant() below.
  DORMANT_SHALLOW: 0.85, DORMANT_DEEP: 0.20,
  ALARM_DELAY: 2,
  WANDER_CHANCE: 0.15,
  SEARCH_PATIENCE: 8, AWARE_MEMORY: 10,
  FLEE_THRESHOLD: 0.20,
  PACK_ALARM_RADIUS: 6, CASTER_CAST_CHANCE: 0.5, AMBUSH_TRIGGER: 2,
  BREED_INTERVAL: 12, BREED_CAP: 8,
};

/**
 * The share of generator-placed creatures that begin DORMANT, by depth — AI.md "Awareness".
 *
 * This is the difficulty dial the balance pass reaches for first, and it was doing nothing before:
 * `encounter.js` did not require this file at all, so every measured fight assumed all four creatures
 * hunting and coordinated from turn 0. The awareness state machine was asserted in isolation and had
 * zero effect on a single number in the class or biome pass.
 *
 * It SCALES because a flat value cannot change the ladder's shape — it makes every fight cheaper by
 * the same factor and leaves the difficulty peak exactly where it was. Ramping it is also the honest
 * reading of the fiction: the upper mines are half-asleep and nothing in the Infernal Descent is.
 * The consequence worth knowing is that STEALTH'S VALUE CHANGES SHAPE over a run — early it buys you
 * free approaches, late it is the only way to pick which fight you take.
 *
 * Linear in depth rather than in mlvl: mlvl is front-loaded by its square root, which would spend the
 * whole ramp inside band I and leave bands II and III flat.
 */
function spawnDormant(depth) {
  const t = Math.max(0, Math.min(1, (depth - 1) / (DEPTH_MAX - 1)));
  return A.DORMANT_SHALLOW + (A.DORMANT_DEEP - A.DORMANT_SHALLOW) * t;
}



/**
 * How many of a placed group are already hunting when the fight opens. At least one — something has
 * to notice you, or there is no encounter to score.
 */
const awakeOf = (count, depth) => Math.max(1, Math.round(count * (1 - spawnDormant(depth))));

const STATES = ['dormant', 'hunting', 'searching'];

/** Only these two ever retreat. Everything else fights to the death — a tap-count decision. */
const FLEES = new Set(['thief']);

/**
 * One transition step. `noticed` is the outcome of the detection contest, which this file does NOT
 * re-implement — RESOLUTION.md owns it and statblock/resolution already assert it.
 */
function transition(m, { noticed, hasContact }) {
  const s = { ...m };
  if (s.state === 'dormant') {
    if (noticed) { s.state = 'hunting'; s.lastKnown = 'current'; s.lostFor = 0; }
    return s;
  }
  if (s.state === 'hunting') {
    if (hasContact) { s.lastKnown = 'current'; s.lostFor = 0; return s; }
    s.lostFor = (s.lostFor ?? 0) + 1;
    // Contact is lost -> SEARCHING, never straight back to DORMANT. Breaking line of sight buys
    // time, it does not reset the encounter.
    if (s.lostFor >= A.AWARE_MEMORY) { s.state = 'searching'; s.searchedFor = 0; }
    return s;
  }
  // searching
  if (noticed) { s.state = 'hunting'; s.lastKnown = 'current'; s.lostFor = 0; return s; }
  s.searchedFor = (s.searchedFor ?? 0) + 1;
  if (s.searchedFor >= A.SEARCH_PATIENCE) { s.state = 'dormant'; s.lastKnown = null; }
  return s;
}

/** The ordered decision list. Returns the FIRST action that applies. */
function decide(m, ctx) {
  if (m.feared) return 'flee';
  if (m.confused) return 'random';
  if (m.charmed) return 'switch-sides';
  if (m.hp / m.maxHp < A.FLEE_THRESHOLD && FLEES.has(m.archetype)) return 'flee';
  if (ctx.specialReady && m.hasSpecial) return 'special';
  if (ctx.inReach) return 'attack';
  if (ctx.canStep) return 'step';
  return 'hold';
}

/** Breeding: capped per original, and gated on the player being present. */
function breedCount(turns, { playerPresent = true } = {}) {
  if (!playerPresent) return 0;
  return Math.min(A.BREED_CAP, Math.floor(turns / A.BREED_INTERVAL));
}

/**
 * The flow field is ONE BFS per player move, shared by every creature. Modelled here only to assert
 * that property — the cost must not scale with creature count.
 */
function flowFieldCost(nCells, nCreatures) {
  void nCreatures;                 // deliberately unused: that IS the assertion
  return nCells;
}

module.exports = { A, DEPTH_MAX, STATES, FLEES, spawnDormant, awakeOf, transition, decide, breedCount, flowFieldCost };
