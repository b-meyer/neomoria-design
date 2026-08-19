#!/usr/bin/env node
'use strict';
/*
 * encounter.js — one fight engine, every class, any creature, any depth.
 *
 * balor.js already plays a fight out turn by turn, but it plays exactly ONE fight: a clvl 30 human
 * against the end boss. That is the right shape and the wrong scope for the question "is any class
 * over- or under-tuned", which is not answerable from the last room — a class is tuned against the
 * whole descent, and the Balor is the one encounter the docs explicitly say to tune the OTHER way
 * round (MOBS.md, "tune the Balor's own numbers to the kits, never the kits to the Balor").
 *
 * So this generalises that engine along the three axes the balance question needs:
 *
 *   - any class x any race, at any clvl, with stage-appropriate gear and loadout
 *   - any statblock — archetype tags, mlvl, and a resist profile
 *   - any pack size, with AoE rows actually hitting several targets
 *
 * The DOCS REMAIN AUTHORITATIVE. This is a third implementation reading the same tables the other
 * modules read, and where it disagrees with a doc the doc is right until the arithmetic is what
 * proved the doc wrong.
 *
 * THE MODELLING ASSUMPTIONS ARE LISTED IN `ASSUMPTIONS` and printed by the report. They are not
 * hidden, because every one of them is a place a finding could be an artefact rather than a finding.
 */

const M = require('./model.js');
const X = require('./resolution.js');
const B = require('./statblock.js');
const EQ = require('./equipment.js');
const AA = require('./abilities.js');
const AI = require('./ai.js');

// ─── Loadouts ────────────────────────────────────────────────────────────────────────────────────
/*
 * The armor window is a class property (EQUIPMENT.md "Armor system"), so a class wears the same
 * family all run and only the iLvl moves. These match balor.js's endgame loadouts exactly, so the
 * two engines cannot silently disagree about what a class is holding.
 */
const LOADOUT = {
  warrior: { weapon: '2H sword',      family: 'plate',   shield: 'metal' },
  paladin: { weapon: '1H mace',       family: 'plate',   shield: 'metal' },
  rogue:   { weapon: 'dagger',        family: 'leather', shield: null, dualWield: true },
  ranger:  { weapon: 'bow',           family: 'mail',    shield: null },
  mage:    { weapon: '2H staff',      family: 'cloth',   shield: null },
  priest:  { weapon: '2H grand tome', family: 'cloth',   shield: null },
};

/*
 * Gear carried at a given clvl. model.js pins three points off the loot simulation (creation, mid at
 * clvl ~14, deep at clvl 30); a sweep needs the curve between them, so this interpolates linearly
 * rather than stepping, which would put an artificial cliff in the middle of every chart.
 */
function gearAt(clvl) {
  // Read straight off M.GEAR rather than restating it. These three points are loot.js output, and a
  // second copy here silently pinned the whole sweep to the pre-rescale numbers once M.GEAR moved.
  const pts = [
    { clvl: 1,  p: M.GEAR.creation.gearPrimary, s: M.GEAR.creation.gearSecondary, c: M.GEAR.creation.gearCon },
    { clvl: 14, p: M.GEAR.mid.gearPrimary,      s: M.GEAR.mid.gearSecondary,      c: M.GEAR.mid.gearCon },
    { clvl: 30, p: M.GEAR.deep.gearPrimary,     s: M.GEAR.deep.gearSecondary,     c: M.GEAR.deep.gearCon },
  ];
  if (clvl <= pts[0].clvl) return { gearPrimary: 0, gearSecondary: 0, gearCon: 0 };
  const hiIdx = pts.findIndex((q) => q.clvl >= clvl);
  const hi = hiIdx === -1 ? pts[2] : pts[hiIdx];
  const lo = pts[Math.max(0, (hiIdx === -1 ? 2 : hiIdx) - 1)];
  const t = hi.clvl === lo.clvl ? 0 : (clvl - lo.clvl) / (hi.clvl - lo.clvl);
  const lerp = (a, b) => Math.round(a + (b - a) * t);
  return { gearPrimary: lerp(lo.p, hi.p), gearSecondary: lerp(lo.s, hi.s), gearCon: lerp(lo.c, hi.c) };
}

/** A fully-kitted character: stats, pools, armor, evasion, and what one basic swing is worth. */
function build(classKey, raceKey, clvl, ilvl) {
  const kit = LOADOUT[classKey];
  const w = EQ.WEAPONS[kit.weapon];
  const stats = M.referenceStats(classKey, raceKey, gearAt(clvl), clvl);
  const pools = M.pools(classKey, raceKey, clvl, stats, 'flat');

  // The WEAPON decides the scaling stat, not the class (STATS.md "Combat & damage pipeline").
  const scalingStat = stats[w.scales];
  const percep = (M.CLASSES[classKey].percep ?? 0) + (M.RACES[raceKey].percep ?? 0);
  const stealth = (M.CLASSES[classKey].stealth ?? 0) + (M.RACES[raceKey].stealth ?? 0);
  const critRate = X.critChance(stats.dex, percep) / 100;

  let rawBasic = EQ.weaponAvgDamage(ilvl, kit.weapon) + scalingStat * X.R.DMG_PER_STAT;
  rawBasic *= (1 - critRate) + critRate * X.R.CRIT_MULT;
  if (kit.dualWield) rawBasic *= 1 + X.R.OFFHAND_MULT;   // the Rogue's off-hand strike
  if (w.everyOtherTurn) rawBasic /= 2;                   // the crossbow's reload turn, amortised

  return {
    classKey, raceKey, clvl, ilvl, kit, weapon: w, stats, pools, scalingStat, percep, stealth, critRate,
    accuracy: X.R.PROF_MASTERED + X.R.ACC_PER_STAT * scalingStat + w.acc,
    evasion: X.evasion(stats.dex, classKey, 0),
    armor: EQ.totalArmor(ilvl, kit.family, kit.shield),
    armorWeight: EQ.wornWeight(kit.family, kit.shield),
    rawBasic,
  };
}

/** Can this character open the fight unseen? The detection contest decides it, not the class name. */
function opensUnseen(p, mob, mlvl, { distance = 7, litRadius = 4 } = {}) {
  const perc = X.perceptionOf(mob.percep, mlvl);
  const sth = X.stealthOf(p.stealth, p.stats.dex, p.armorWeight, litRadius);
  return X.noticeChance(perc, sth, distance) < 50;
}

/**
 * THE SHARE OF A FLOOR'S PACKS YOU ACTUALLY FIGHT — the measure the sweep never had.
 *
 * Every cost in this file is per ENCOUNTER, and that quietly assumes the encounter happens. It does
 * not: you sense a pack at `senseRadius` (Perception, and it needs no light), and if it has not
 * sensed you back, you route around it. So what a floor costs is
 *
 *     packs on the floor  x  P(it notices you)  x  Health per pack
 *
 * and the middle term is where the light ladder is finally priced. Running a lamp wide open buys
 * shooting range and buys it with Stealth, so the bright build fights most of the floor while the
 * dark one picks its fights. A per-encounter mean cannot see that trade at all — it is why the light
 * ladder read as a pure ranged buff, since the ranged half's whole advantage is per-encounter and its
 * whole cost is per-floor.
 *
 * A pack you have NOT sensed is one you can walk into, so the roll happens at the smaller of your
 * sense radius and the distance at which you would have passed it.
 */
function engagedShare(p, mobSpec, { litRadius = 4, passAt = 6 } = {}) {
  const perc = X.perceptionOf(mobSpec.block.percep ?? 0, mobSpec.mlvl);
  const sth = X.stealthOf(p.stealth, p.stats.dex, p.armorWeight, litRadius);
  const sensed = X.senseRadius(p.percep) >= passAt;
  // Unsensed packs are walked into: you never got the chance to route around them.
  if (!sensed) return 1;
  return X.noticeChance(perc, sth, passAt) / 100;
}

// ─── The fight ───────────────────────────────────────────────────────────────────────────────────

const HEAL_AT = 0.45;        // heal when below this fraction of max Health (balor.js's threshold)
const POTION_HEAL = 0.70;    // a Greater healing potion (CONSUMABLES.md)
const AOE_TARGETS = 3;       // how many creatures an `aoe` row is credited with hitting
const ENGAGE_AT = 7;         // walk-steps between the two sides when the encounter opens
const MOB_RANGE = 6;         // the reach of a Ranged or Caster creature; everything else is 1

/*
 * THE APPROACH IS NOT A DETAIL — it is where the role budget's Mobility axis is actually paid out.
 *
 * AI.md's decision procedure is an ordered list whose step 4 is "if player in reach of an attack" and
 * whose step 5 is "step along the flow field", at one tile per turn. So a melee creature crossing the
 * gap spends turns doing nothing, and a class that fights at range gets those turns for free. That is
 * exactly what RACES-CLASSES.md says the Mobility axis scores — "the range you fight at" — so a sweep
 * that opens every fight in melee deletes a budgeted axis for three of the six classes.
 *
 * What is deliberately NOT modelled is KITING, which AI.md calls "a tool the player has": a ranged
 * class that has been closed to stays closed to here. That is the conservative direction — it credits
 * ranged classes with their opening only, never with the whole fight.
 */
const mobReach = (tags) => (tags.includes('ranged') || tags.includes('caster') ? MOB_RANGE : 1);

/** Which kit rows the character has actually LEARNED — ABILITIES.md grants one per even clvl. */
function learnedRows(classKey, clvl, raceKey) {
  return AA.KITS[classKey]
    .filter((r) => r[0] <= clvl)
    .map((r) => {
      const a = AA.resolve(classKey, r[0], clvl, raceKey, gearAt(clvl));
      // An `aoe` damage tier IS the AoE flag — ABILITIES.md prices the tier per-target precisely
      // because the row hits several. Nothing else marks it, so nothing else has to.
      return { ...a, isAoe: r[4] === 'aoe', slot: r[0] };
    })
    .filter((a) => !a.isPassive);
}

/**
 * Play out one encounter: a built character against `count` copies of a statblock.
 *
 * Returns turns taken, whether it won, the fraction of Health left, and what it spent — which is the
 * comparison currency, because a class that wins every fight at 10% Health is not tuned the same as
 * one that wins at 80%.
 */
function fight(p, mobSpec, { count = 1, potions = 0, maxTurns = 400, startUnseen = false,
  engageAt = ENGAGE_AT, startHp = null, startPool = null, allAwake = false } = {}) {
  const mob = mobSpec.block;
  const profile = mobSpec.profile ?? { resistant: [], vulnerable: [], immune: [], mindless: false };
  const reach = mobReach(mobSpec.tags ?? []);
  /*
   * VISION GATES RANGE. CONSUMABLES.md's light ladder runs radius 4 (torch) to 9 (Magic Lamp), and
   * COMBAT.md is explicit that vision is a gate on targeting. You cannot open on something you cannot
   * see, so the engagement distance is the light radius — NOT the weapon's range, which is longer than
   * the radius for most of the run (a bow reaches 7; a torch shows 4).
   */
  const myRange = Math.min(p.weapon.range, engageAt);
  let distance = engageAt;

  const all = learnedRows(p.classKey, p.clvl, p.raceKey);
  const rows = all.filter((a) => a.damage > 0);
  const heals = all.filter((a) => a.heal > 0);
  const stealthers = all.filter((a) => a.grantsUnseen);
  // Wards and control rows. A row can carry a ward or a snare AND damage (Shield Bash, Charge), so
  // this overlaps `rows` deliberately — the chooser values each mode separately and picks one.
  const defensive = all.filter((a) => a.mitigation > 0 || a.control > 0);

  const hitRate = X.contest(p.accuracy, mob.evasion) / 100;
  /** One landed blow of `mult` basic attacks of `type`, through resistance and mitigation. */
  const blow = (mult, type) => {
    const typed = p.rawBasic * mult * X.resistMultiplier(profile, type ?? 'physical');
    return hitRate * X.mitigate(typed, mob.armor, type ?? 'physical');
  };

  const mobDpt = X.contest(mob.accuracy, p.evasion) / 100 * X.mitigate(mob.damage, p.armor);

  const alive = Array.from({ length: count }, () => mob.hp);
  /*
   * AWARENESS — AI.md's dormancy, which until now no measured fight modelled at all.
   *
   * Most of a placed group is asleep when you arrive, and the share falls with depth
   * (ai.js spawnDormant). The ones that are awake open the fight; the rest join at ALARM_DELAY
   * intervals, which is the encounter-scale reading of PACK_ALARM_RADIUS — the fight itself is the
   * alarm. A dormant creature is a legal TARGET the whole time (that is the payoff for arriving
   * unseen); it simply does not act until it joins.
   *
   * `allAwake` opts out, and survivalTurns() uses it: that measure exists to score sustained
   * incoming damage, so handing it a dormancy discount would measure something else entirely.
   */
  const depth = mobSpec.depth ?? AI.DEPTH_MAX;
  const awake = allAwake ? count : AI.awakeOf(count, depth);
  const joins = Array.from({ length: count }, (_, i) =>
    (i < awake ? 0 : AI.A.ALARM_DELAY * (i - awake + 1)));
  /*
   * Wards and control, the two axes ABILITIES.md gained in this pass. A ward reduces incoming damage
   * while it is up; control denies a share of one creature's actions. Both are tracked to a turn
   * number rather than a counter, so a refresh takes the longer of the two exactly as
   * RESOLUTION.md's stacking rule says.
   */
  const wards = {};                                        // name -> { mit, until }
  const held = Array.from({ length: count }, () => ({ frac: 0, until: 0 }));
  const mitNow = (t) => Math.min(AA.AB.MIT_CAP,
    1 - Object.values(wards).reduce((acc, w) => acc * (w.until > t ? 1 - w.mit : 1), 1));
  /** A control row still has to beat the save — the same contest every status runs. */
  const controlLands = (a) =>
    X.contest(X.potency(13, p.clvl, p.scalingStat), mob.save) / 100;
  // Chaining: an encounter can open on whatever the last one left, which is how a floor is scored.
  let myHp = startHp ?? p.pools.hp;
  const pool = { sp: startPool?.sp ?? p.pools.sp, mp: startPool?.mp ?? p.pools.mp };
  const openPool = { sp: pool.sp, mp: pool.mp };
  const ready = {}, dots = {}, used = {};

  let turn = 0, unseen = startUnseen, potionsLeft = potions, healsCast = 0;
  const living = () => alive.reduce((n, h) => n + (h > 0 ? 1 : 0), 0);
  /** Focus fire: the most-damaged living target, so overkill is not wasted. */
  const focus = () => {
    let best = -1;
    for (let i = 0; i < alive.length; i++) if (alive[i] > 0 && (best < 0 || alive[i] < alive[best])) best = i;
    return best;
  };

  /** Creatures out of reach spend their turn closing, one tile (AI.md, decision procedure step 5). */
  const stepMobs = () => { if (distance > reach) distance = Math.max(reach, distance - 1); };

  for (; turn < maxTurns && living() > 0 && myHp > 0; turn++) {
    // Nothing that cannot reach you can hurt you — the whole payout of fighting at range. What does
    // reach you is reduced by any ward that is up, and by whatever share of its turn control took.
    const reaching = alive.reduce((s, hp, i) =>
      s + (hp > 0 && turn >= joins[i] ? 1 - (held[i].until > turn ? held[i].frac : 0) : 0), 0);
    const incoming = (distance <= reach ? mobDpt * reaching : 0) * (1 - mitNow(turn));

    // ── Heal when the pool is low enough that the next exchange matters.
    if (myHp < p.pools.hp * HEAL_AT) {
      const h = heals.filter((a) => (ready[a.name] ?? 0) <= turn && pool[a.pool] >= a.cost)
        .sort((a, b) => b.heal - a.heal)[0];
      if (h) {
        pool[h.pool] -= h.cost;
        if (h.cooldown > 0) ready[h.name] = turn + h.cooldown;
        myHp = Math.min(p.pools.hp, myHp + p.pools.hp * h.heal) - incoming;
        used[h.name] = (used[h.name] ?? 0) + 1; healsCast++;
        stepMobs(); continue;
      }
      if (potionsLeft > 0) {
        potionsLeft--;
        myHp = Math.min(p.pools.hp, myHp + p.pools.hp * POTION_HEAL) - incoming;
        used['(potion)'] = (used['(potion)'] ?? 0) + 1;
        stepMobs(); continue;
      }
    }

    // ── Re-enter stealth when a gated burst is worth more than the turn it costs.
    if (!unseen) {
      const gated = rows.filter((a) => a.unseen && pool[a.pool] >= a.cost);
      const bestGated = Math.max(0, ...gated.map((a) => blow(a.damage, a.type)));
      if (bestGated > blow(1, 'physical') * 1.5) {
        const s = stealthers.find((a) => (ready[a.name] ?? 0) <= turn && pool[a.pool] >= a.cost);
        if (s) {
          pool[s.pool] -= s.cost;
          if (s.cooldown > 0) ready[s.name] = turn + s.cooldown;
          used[s.name] = (used[s.name] ?? 0) + 1;
          unseen = true; myHp -= incoming;
          stepMobs(); continue;
        }
      }
    }

    // ── Out of your own reach: close the gap. A melee class walks into the fight, and the turns it
    //    spends walking are the ones a bow spends shooting.
    if (distance > myRange) {
      distance = Math.max(1, distance - 1);
      used['(closing)'] = (used['(closing)'] ?? 0) + 1;
      myHp -= incoming;
      stepMobs(); continue;
    }

    // ── Pick the highest-value action. Value counts the DoT tail and the AoE spread, because both
    //    are the whole reason those rows exist: comparing immediate single-target damage alone would
    //    rank a Cleave below a basic swing in a room full of things.
    const nAoe = Math.min(living(), AOE_TARGETS);
    /*
     * Damage PREVENTED counts the same as damage DEALT. That equivalence is what lets a ward and a
     * snare be compared against a swing at all — and without it the chooser would never press either,
     * which is exactly the state the kits were scored in before mitigation and control had magnitudes.
     */
    const rawIncoming = mobDpt * living();
    const candidates = [];
    for (const a of defensive) {
      if ((ready[a.name] ?? 0) > turn) continue;
      if (pool[a.pool] < a.cost) continue;
      if (a.mitigation > 0) {
        if ((wards[a.name]?.until ?? 0) > turn) continue;              // already up; do not re-cast
        const gain = Math.min(AA.AB.MIT_CAP, 1 - (1 - mitNow(turn)) * (1 - a.mitigation)) - mitNow(turn);
        candidates.push({ a, value: gain * rawIncoming * a.duration, mode: 'ward' });
      } else if (a.control > 0) {
        const t = focus();
        if (t < 0 || held[t].until > turn) continue;
        const targets = a.isAoe ? nAoe : 1;
        candidates.push({ a, value: a.control * mobDpt * targets * a.duration * controlLands(a), mode: 'control' });
      }
    }
    let best = null, bestValue = blow(1, 'physical');
    for (const a of rows) {
      if ((ready[a.name] ?? 0) > turn) continue;
      if (pool[a.pool] < a.cost) continue;
      if (a.unseen && !unseen) continue;
      if (a.vsLowHp && alive[focus()] > mob.hp * 0.3) continue;
      const spread = a.isAoe ? nAoe : 1;
      const immediate = blow(a.damage, a.type) * spread;
      const dotLeft = a.duration > 0 && (dots[a.name]?.until ?? 0) <= turn
        ? blow(AA.AB.DOT_TICK, a.type) * a.duration : 0;
      const value = immediate + dotLeft;
      if (value > bestValue) { bestValue = value; best = a; }
    }
    // A ward or a snare wins the turn only if it prevents more than the best attack would deal.
    const bestDef = candidates.sort((x, y) => y.value - x.value)[0];
    if (bestDef && bestDef.value > bestValue) {
      const a = bestDef.a;
      pool[a.pool] -= a.cost;
      if (a.cooldown > 0) ready[a.name] = turn + a.cooldown;
      used[a.name] = (used[a.name] ?? 0) + 1;
      if (bestDef.mode === 'ward') {
        wards[a.name] = { mit: a.mitigation, until: turn + a.duration };
      } else {
        const targets = a.isAoe ? nAoe : 1;
        let done = 0;
        for (let i = 0; i < alive.length && done < targets; i++) {
          if (alive[i] <= 0) continue;
          held[i] = { frac: a.control * controlLands(a), until: turn + a.duration };
          done++;
        }
      }
      myHp -= incoming;
      stepMobs(); continue;
    }

    // ── Resolve it against the target list.
    const perTarget = best ? blow(best.damage, best.type) : blow(1, 'physical');
    if (best) {
      pool[best.pool] -= best.cost;
      if (best.cooldown > 0) ready[best.name] = turn + best.cooldown;
      used[best.name] = (used[best.name] ?? 0) + 1;
      if (best.unseen) unseen = false;                 // the strike spends the stealth
      if (best.duration > 0) dots[best.name] = { perTurn: blow(AA.AB.DOT_TICK, best.type), until: turn + best.duration };
    } else {
      used['(basic attack)'] = (used['(basic attack)'] ?? 0) + 1;
    }

    if (best?.isAoe) {
      let hit = 0;
      for (let i = 0; i < alive.length && hit < nAoe; i++) if (alive[i] > 0) { alive[i] -= perTarget; hit++; }
    } else {
      const t = focus();
      if (t >= 0) alive[t] -= perTarget;
    }
    // A DoT ticks on the focus target only — the conservative reading, since a DoT is single-target
    // unless the row spreads it, and the two rows that spread are the Warrior's and the Rogue's.
    for (const d of Object.values(dots)) {
      if (d.until > turn) { const t = focus(); if (t >= 0) alive[t] -= d.perTurn; }
    }
    myHp -= incoming;
    stepMobs();
  }

  return {
    turns: turn,
    won: living() === 0 && myHp > 0,
    hpLeft: Math.max(0, myHp), maxHp: p.pools.hp,
    poolLeft: { sp: Math.max(0, pool.sp), mp: Math.max(0, pool.mp) },
    hpFrac: Math.max(0, myHp) / p.pools.hp,
    hpCost: ((startHp ?? p.pools.hp) - Math.max(0, myHp)) / p.pools.hp,
    spSpent: openPool.sp - pool.sp, mpSpent: openPool.mp - pool.mp,
    spFrac: p.pools.sp ? (openPool.sp - pool.sp) / p.pools.sp : 0,
    mpFrac: p.pools.mp ? (openPool.mp - pool.mp) / p.pools.mp : 0,
    basicShare: (used['(basic attack)'] ?? 0) / Math.max(1, turn),
    potionsUsed: potions - potionsLeft, healsCast, used,
  };
}

/**
 * How many turns the character survives under sustained attack, WITH its kit.
 *
 * This is the honest measure of the role budget's Defense axis, and it is not the same as the raw
 * `hp / damage-per-turn` a statline gives: a ward, a heal and a snare are all durability, and three
 * of the six kits keep most of theirs there. It is also not the same as HP spent clearing a pack —
 * that rewards killing fast and fighting at range, which are Damage and Mobility, not Defense.
 *
 * The target cannot be killed, so nothing here is credited to offence.
 */
function survivalTurns(p, mobSpec, { count = 1, engageAt = 1 } = {}) {
  const immortal = { ...mobSpec, block: { ...mobSpec.block, hp: 1e9 } };
  return fight(p, immortal, { count, engageAt, maxTurns: 600, allAwake: true }).turns;
}

/**
 * Chain encounters until the character dies or runs the floor out. This is the ATTRITION measure, and
 * it is the one that separates a class that wins every fight cheaply from one that wins every fight
 * at 80% of its Health — a distinction a single fight cannot see.
 *
 * With no regen authored (see ASSUMPTIONS), pools carry forward and never refill, so this is a
 * deliberate LOWER bound on how far a class gets between rests, not a claim about floor length.
 */
function clearFloor(p, mobSpec, { count = 4, maxEncounters = 40, potions = 0, engageAt = ENGAGE_AT } = {}) {
  let hp = p.pools.hp, pool = { sp: p.pools.sp, mp: p.pools.mp };
  let cleared = 0, turns = 0, potionsLeft = potions;
  for (let i = 0; i < maxEncounters; i++) {
    const r = fight(p, mobSpec, { count, engageAt, startHp: hp, startPool: pool, potions: potionsLeft });
    turns += r.turns;
    potionsLeft -= r.potionsUsed;
    if (!r.won) return { cleared, turns, diedOn: cleared + 1, hpFrac: 0, pool };
    hp = r.hpLeft; pool = r.poolLeft;
    cleared++;
    if (hp <= 0) return { cleared, turns, diedOn: cleared, hpFrac: 0, pool };
  }
  return { cleared, turns, diedOn: null, hpFrac: hp / p.pools.hp, pool };
}

/** A creature to fight: an archetype tag list at a depth, plus an optional resist profile. */
function mobAt(depth, tags = [], profile = null, opts = {}) {
  const m = M.mlvl(depth);
  return { block: B.statblock(m, tags, opts), tags, mlvl: m, depth, profile };
}

const ASSUMPTIONS = [
  'AWARENESS IS MODELLED: most of a placed group is dormant when the fight opens and the share falls',
  'with depth (AI.md spawn_dormant), so sleepers join at ALARM_DELAY intervals rather than all at',
  'once. A dormant creature is a legal target throughout — it just does not act. This is the single',
  'largest lever on what an encounter costs, and until this pass no measured fight applied it at all.',
  'Regen is unset in the docs (STATS.md leaves the rates as balance-pass placeholders), so every',
  'fight runs from full pools and nothing refills mid-encounter. Within a 3-12 turn fight that is a',
  'second-order effect — but it does mean SUSTAIN ACROSS A FLOOR is not scored here at all.',
  'An `aoe` row is credited with hitting 3 targets. ABILITIES.md prices `aoe` per-target and never',
  'fixes a count; every AoE class is credited identically, so it cannot favour one kit over another.',
  'STATUSES ARE NOT SIMULATED. Control — Sleep, Entangle, Slow, Taunt, Fear — is scored as zero',
  'damage, which systematically UNDER-rates the Utility classes (Ranger, Mage, Priest). Findings',
  'against those three are floors, not estimates. This is the largest known bias in the sweep.',
  'The player never retreats, never breaks contact, and never re-stealths mid-fight. AGGRO DROP IS',
  'THE LARGEST UNMODELLED PLAYER TOOL: AI.md gives a creature AWARE_MEMORY turns and then SEARCHING,',
  'so disengaging, moving, and re-opening is a real loop — and it is most of what "playing a Rogue',
  'well" means. Every Rogue finding here is therefore a CEILING on its cost, not an estimate.',
  'The light radius is scored as ONE setting held for a whole descent. The dial is meant to be a',
  'per-moment choice — dim to travel, open up to fight — so a single-fight score sees half of it,',
  'and a static optimum over a monotone cost lands at a corner of the range by construction.',
  'The player never retreats and spends no consumable but the healing potions explicitly allowed.',
  'ENGAGEMENT DISTANCE IS THE LIGHT RADIUS, because vision gates targeting (COMBAT.md) and the light',
  'ladder runs 4 to 9 (CONSUMABLES.md). No doc pins a typical one, and the melee-versus-ranged',
  'balance is more sensitive to this single number than to anything in the kits — so it is swept',
  'rather than assumed, and the sweep is the finding.',
  'Stealth is read as a flat race+class lean: STATS.md says class sets the skill GROWTH, but no',
  'growth rate is authored anywhere, so a level term cannot be applied without inventing one.',
];

module.exports = { LOADOUT, gearAt, build, opensUnseen, engagedShare, learnedRows, fight, survivalTurns, clearFloor, mobAt,
  ASSUMPTIONS, AOE_TARGETS, HEAL_AT, ENGAGE_AT, MOB_RANGE, mobReach };
