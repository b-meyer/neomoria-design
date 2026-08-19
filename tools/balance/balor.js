#!/usr/bin/env node
'use strict';
/*
 * balor.js — scoring the last fight against all six kits.
 *
 * ABILITIES.md fixes the rule this exists to serve: "confirm all six kits can close the fight, and
 * tune the Balor's own numbers to that — never the kits, whose budgets are set against the whole
 * descent rather than its last room." It also predicts the SORTING without being able to quantify it:
 * the Balor is a Demon, resistant to fire and vulnerable to radiant, so the Paladin's and Priest's
 * capstones are multiplied, the Mage's fire capstone is resisted by the thing it exists to erase, and
 * the Rogue's conditions are denied by a Boss that has already noticed it.
 *
 * This is a turn-by-turn simulation rather than a DPS estimate, because cooldowns and a finite pool
 * only bite over a real fight length.
 */

const HEAL_AT = 0.45;        // heal when below this fraction of max Health
const POTION_HEAL = 0.70;    // a Greater healing potion (CONSUMABLES.md)

const M = require('./model.js');
const X = require('./resolution.js');
const B = require('./statblock.js');
const EQ = require('./equipment.js');
const AA = require('./abilities.js');

/** Per-class endgame loadout — weapon, armor family, shield. */
const LOADOUT = {
  warrior: { weapon: '2H sword',      family: 'plate',   shield: 'metal' },
  paladin: { weapon: '1H mace',       family: 'plate',   shield: 'metal' },
  rogue:   { weapon: 'dagger',        family: 'leather', shield: null, dualWield: true },
  ranger:  { weapon: 'bow',           family: 'mail',    shield: null },
  mage:    { weapon: '2H staff',      family: 'cloth',   shield: null },
  priest:  { weapon: '2H grand tome', family: 'cloth',   shield: null },
};

/** The Balor: a Demon (MOBS.md) — resists fire, vulnerable to radiant. */
const BALOR = { resistant: ['fire'], vulnerable: ['radiant'], immune: [], mindless: false };

function loadClass(classKey, clvl = 30) {
  const kit = LOADOUT[classKey];
  const c = M.CLASSES[classKey];
  const stats = M.referenceStats(classKey, 'human', M.GEAR.end, 30);   // dlvl 50 — the Balor is fought at 49+
  const pools = M.pools(classKey, 'human', clvl, stats, 'flat');
  const mob = B.statblock(30, ['boss']);

  const scalingStat = stats[c.primary];
  const acc = X.R.PROF_MASTERED + X.R.ACC_PER_STAT * scalingStat + EQ.WEAPONS[kit.weapon].acc;
  const hitRate = X.contest(acc, mob.evasion) / 100;
  const critRate = X.critChance(stats.dex, 0) / 100;

  let raw = EQ.weaponAvgDamage(30, kit.weapon) + scalingStat * X.R.DMG_PER_STAT;
  raw *= (1 - critRate) + critRate * X.R.CRIT_MULT;
  if (kit.dualWield) raw *= 1 + X.R.OFFHAND_MULT;      // the Rogue's off-hand strike

  return { classKey, kit, stats, pools, mob, hitRate, rawBasic: raw, clvl };
}

/** One landed blow of `mult` basic attacks of `type`, through resist and mitigation. */
function blow(p, mult, type) {
  const typed = p.rawBasic * mult * X.resistMultiplier(BALOR, type ?? 'physical');
  return p.hitRate * X.mitigate(typed, p.mob.armor, type ?? 'physical');
}

/**
 * Simulate the fight. Each turn the player takes the highest-damage action available, respecting
 * cooldowns and the pool. Conditions the Balor denies are filtered out up front.
 */
function fight(classKey, { maxTurns = 200, potions = 0 } = {}) {
  const p = loadClass(classKey);
  const all = AA.KITS[classKey].map((r) => AA.resolve(classKey, r[0], p.clvl)).filter((a) => !a.isPassive);
  /*
   * A Boss/Unique has already noticed you, so a stealth-gated row cannot OPEN the fight. It can still
   * fire mid-fight, because the Rogue owns three rows that put it back into stealth — Smoke Bomb,
   * Cloak of Shadows and Vanish. Excluding the unseen rows outright had the Rogue auto-attacking for
   * 85% of the fight while holding the re-entry loop that is its entire boss answer.
   */
  const rows = all.filter((a) => a.damage > 0);
  const heals = all.filter((a) => a.heal > 0);
  const stealthers = all.filter((a) => a.grantsUnseen);

  let bossHp = p.mob.hp, myHp = p.pools.hp;
  const pool = { sp: p.pools.sp, mp: p.pools.mp };
  const ready = {}, dots = {};
  const used = {};
  const mobDpt = X.contest(p.mob.accuracy, X.evasion(p.stats.dex, classKey, 0)) / 100 *
    X.mitigate(p.mob.damage, EQ.totalArmor(30, p.kit.family, p.kit.shield));

  let turn = 0, healsCast = 0, potionsLeft = potions, unseen = false;
  for (; turn < maxTurns && bossHp > 0 && myHp > 0; turn++) {
    /*
     * Heal first if it is the difference between living and not. A sustain class that never heals is
     * not being scored on its kit — and the Priest and Paladin are exactly the two the boss sorting
     * is supposed to favour, so leaving heals out would have flattered the wrong conclusion.
     */
    if (myHp < p.pools.hp * HEAL_AT) {
      const h = heals
        .filter((a) => (ready[a.name] ?? 0) <= turn && pool[a.pool] >= a.cost)
        .sort((a, b) => b.heal - a.heal)[0];
      if (h) {
        pool[h.pool] -= h.cost;
        if (h.cooldown > 0) ready[h.name] = turn + h.cooldown;
        myHp = Math.min(p.pools.hp, myHp + p.pools.hp * h.heal) - mobDpt;
        used[h.name] = (used[h.name] ?? 0) + 1;
        healsCast++;
        continue;
      }
      /*
       * Fall back to a Greater healing potion. Consumables are a core system, not a crutch — a Mage
       * that hoards potions for the last room is playing correctly, and the Mage has NO heal in its
       * kit at all. Scoring the fight without them would demand the Balor be beatable bare-handed by
       * the frailest class, which would make it trivial for the Warrior.
       */
      if (potionsLeft > 0) {
        potionsLeft--;
        myHp = Math.min(p.pools.hp, myHp + p.pools.hp * POTION_HEAL) - mobDpt;
        used['(potion)'] = (used['(potion)'] ?? 0) + 1;
        continue;
      }
    }

    /*
     * Pick the best affordable, off-cooldown action, valued by TOTAL damage the turn buys — the hit
     * plus the DoT it leaves behind. Comparing immediate damage only makes a DoT applier never worth
     * a turn, which had the Rogue auto-attacking through the entire fight while holding the poison
     * kit it is built around.
     */
    /*
     * If a stealth-gated burst is the biggest thing in the kit and we are not unseen, spend the turn
     * getting unseen. That is the Rogue's boss rotation — re-enter, Backstab, repeat — and it is worth
     * a turn only because Backstab is a `burst` row against a basic swing.
     */
    if (!unseen) {
      const gated = rows.filter((a) => a.unseen && pool[a.pool] >= a.cost);
      const bestGated = Math.max(0, ...gated.map((a) => blow(p, a.damage, a.type)));
      if (bestGated > blow(p, 1, 'physical') * 1.5) {
        const s = stealthers.find((a) => (ready[a.name] ?? 0) <= turn && pool[a.pool] >= a.cost);
        if (s) {
          pool[s.pool] -= s.cost;
          if (s.cooldown > 0) ready[s.name] = turn + s.cooldown;
          used[s.name] = (used[s.name] ?? 0) + 1;
          unseen = true;
          myHp -= mobDpt;
          continue;
        }
      }
    }

    let best = null;
    const basic = blow(p, 1, 'physical');
    let bestValue = basic;
    for (const a of rows) {
      if ((ready[a.name] ?? 0) > turn) continue;
      if (pool[a.pool] < a.cost) continue;
      if (a.unseen && !unseen) continue;
      if (a.vsLowHp && bossHp > p.mob.hp * 0.3) continue;
      const immediate = blow(p, a.damage, a.type);
      // A DoT already ticking is worth re-applying only for the tail it adds, so an active one is
      // worth nothing extra — which is what stops the sim spamming a refresh.
      const dotLeft = a.duration > 0 && (dots[a.name]?.until ?? 0) <= turn
        ? blow(p, AA.AB.DOT_TICK, a.type) * a.duration : 0;
      const value = immediate + dotLeft;
      if (value > bestValue) { bestValue = value; best = a; }
    }
    const bestDmg = best ? blow(p, best.damage, best.type) : basic;
    if (best) {
      pool[best.pool] -= best.cost;
      if (best.cooldown > 0) ready[best.name] = turn + best.cooldown;
      used[best.name] = (used[best.name] ?? 0) + 1;
      if (best.unseen) unseen = false;      // the strike spends the stealth
      // A damage row with a duration leaves a DoT behind. Stacking rows deepen it; everything else
      // refreshes (RESOLUTION.md), so the tick is tracked per ability rather than summed blindly.
      if (best.duration > 0) {
        dots[best.name] = { perTurn: blow(p, AA.AB.DOT_TICK, best.type),
          until: turn + best.duration };
      }
    } else {
      used['(basic attack)'] = (used['(basic attack)'] ?? 0) + 1;
    }
    for (const d of Object.values(dots)) if (d.until > turn) bossHp -= d.perTurn;
    bossHp -= bestDmg;
    myHp -= mobDpt;
  }

  return {
    classKey, turns: turn, won: bossHp <= 0,
    hpLeft: Math.max(0, myHp), maxHp: p.pools.hp,
    margin: myHp / p.pools.hp,
    basicShare: (used['(basic attack)'] ?? 0) / turn, healsCast,
    potionsUsed: potions - potionsLeft,
    used,
    bossHp: p.mob.hp,
  };
}

module.exports = { LOADOUT, BALOR, loadClass, blow, fight };
