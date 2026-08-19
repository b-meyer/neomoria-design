#!/usr/bin/env node
'use strict';
/*
 * abilities.js — the executable mirror of ABILITIES.md's magnitude system.
 *
 * 90 abilities x four numbers each would be 360 hand-authored values. Instead each row carries a
 * TIER on each axis and the tier resolves to a number, the same way a creature carries an archetype
 * rather than a statline. The valuable assertion this buys: every ability must be AFFORDABLE at the
 * clvl it is granted, which is not something you can eyeball across six kits.
 */

const M = require('./model.js');

const AB = {
  /*
   * Cost is a fraction of the class's NOMINAL pool — what its own GROWTH gives it at that clvl — and
   * NOT of the pool it actually has. That distinction is the whole design:
   *
   *   - Costs scale with the pool the CLASS was given, so a Warrior's MP stance is priced against the
   *     Warrior's small MP pool and a Mage's spell against the Mage's deep one. An absolute table
   *     cannot serve both: priced for the Mage, the Warrior cannot afford its own capstone.
   *   - The GEAR half of the pool is excluded, so GEAR BUYS CASTS. A deeper pool from gear is more
   *     uses of the same ability, which is what makes investing in a casting stat pay twice.
   *
   * THIS USED TO READ `POOL_BASE + CLASSES[c][pool] * clvl`. The per-class /lvl rates are gone — growth
   * reaches a pool through the stat matrix now — so it reads the matrix instead. Left as it was, every
   * cost would have gone flat AND identical across all six classes, which is precisely the failure the
   * first bullet exists to prevent.
   */
  COST: { light: 0.06, medium: 0.12, heavy: 0.25, channel: 0.10, passive: 0 },
  // Cooldowns, in turns. `cd:—` means no cooldown; cost is the whole limiter.
  CD: { none: 0, short: 4, med: 10, long: 25 },
  /*
   * Damage, as a multiple of the character's basic attack.
   *
   * `standard` is 1.3 and NOT 1.0, which is the floor the whole table rests on: a basic attack is
   * FREE, so an ability that costs a resource and lands the same damage is worth nothing. At 1.0 the
   * boss simulation showed the Mage and Rogue auto-attacking for 90-100% of the fight, because every
   * single-target row they owned was priced at or below just swinging.
   *
   * `light` and `aoe` stay below 1.0 on purpose and are not exceptions to that: `light` rows are DoT
   * appliers whose damage is in the tick, and `aoe` is per-target on a row that hits several.
   */
  DMG: { none: 0, light: 0.6, standard: 1.3, aoe: 0.8, heavy: 1.9, burst: 2.6 },
  /*
   * A damage row with a duration leaves a DoT ticking this fraction of a BASIC ATTACK per turn —
   * flat, not a share of the applier's own hit. Sharing off the hit would make a big burst row's
   * rider bleed harder than a dedicated bleed tool, which inverts what Rend is for.
   */
  DOT_TICK: 0.30,
  // Durations, in turns.
  DUR: { none: 0, brief: 2, short: 4, med: 8, long: 15 },
  // Heals, as a fraction of max Health.
  HEAL: { none: 0, light: 0.15, medium: 0.30, large: 0.50 },
  /*
   * MITIGATION and CONTROL — the two axes the tier table was missing, and the reason 32 of the 71
   * active rows used to carry a price and a timer with no effect size at all. The classes whose whole
   * budget sits on those axes are exactly the ones that were unscoreable: the Paladin's Defense 5 is
   * five ward rows, the Priest's Utility 5 is wards and cleanses, and the Ranger's Utility 4 is snares.
   *
   * Mitigation is a FRACTION OF INCOMING DAMAGE while the ward is up, which is what lets it compose
   * with the resist ladder and armor instead of needing a place in the pipeline
   * (RESOLUTION.md "Step 5"). Control is the SHARE OF THE TARGET'S ACTIONS DENIED, which is the one
   * reading that makes a root, a slow and a sleep commensurable: they differ in how much of a turn
   * they take, not in kind.
   */
  MIT: { none: 0, light: 0.10, medium: 0.20, heavy: 0.35 },
  CTRL: { none: 0, soft: 0.35, hard: 1.00 },
  /*
   * Stacked wards multiply their leftovers rather than adding, and the total is capped. Without the
   * cap the Paladin holds three wards at once and arrives at 75% reduction, which is the
   * `no amount of armor is immunity` rule (RESOLUTION.md "Step 5") broken from the other side.
   */
  MIT_CAP: 0.50,
};

/*
 * What a row IS, for the rows that are neither damage, heal, ward nor control. These are real
 * abilities with real effects that a damage-and-durability simulation cannot score — stating the kind
 * is how the harness reports "not modelled" honestly instead of counting them as broken.
 */
const KIND = ['mobility', 'tempo', 'stealth', 'buff', 'debuff', 'summon', 'cleanse'];

/** The pool a class's own growth gives it at this clvl, ignoring everything gear adds. */
const nominalPool = (classKey, pool, clvl) => M.nominalPools(classKey, clvl)[pool];

const cost = (tier, classKey, pool, clvl) =>
  tier === 'passive' ? 0 : Math.max(1, Math.round(AB.COST[tier] * nominalPool(classKey, pool, clvl)));

/*
 * The 90 rows. Format: [slot, name, pool, costTier, dmgTier, cdTier, durTier, healTier, tags?]
 * `pool` is which resource it draws — the cost rule is that an ability costs the resource its class
 * actually runs on (STATS.md): martial maneuvers SP, spells and non-martial specials MP.
 *
 * `tags` carries what the Balor scoring needs and nothing else: the damage TYPE, so a resistance or
 * vulnerability can be applied, and the conditions a row needs to fire at all.
 */
const KITS = {
  warrior: [
    [2,  'Power Attack',   'sp', 'medium',  'burst',    'none',  'none',  'none', {type:'physical'}],
    [4,  'Rend',           'sp', 'light',   'light',    'none',  'med',   'none', {type:'physical'}],
    [6,  'Cleave',         'sp', 'medium',  'aoe',      'none',  'none',  'none', {type:'physical'}],
    [8,  'Shield Bash',    'sp', 'medium',  'light',    'none',  'brief', 'none', {type:'physical',ctrl:'hard'}],
    [10, 'Charge',         'sp', 'medium',  'standard', 'short', 'brief', 'none', {type:'physical',ctrl:'soft'}],
    [12, 'Sunder Armor',   'sp', 'light',   'light',    'none',  'med',   'none', {type:'physical',kind:'debuff'}],
    [14, 'Deep Wounds',    '—',  'passive', 'none',     'none',  'none',  'none'],
    [16, 'Taunt',          'mp', 'medium',  'none',     'short', 'short', 'none', {ctrl:'soft'}],
    [18, 'Bulwark',        'mp', 'medium',  'none',     'short', 'brief', 'none', {mit:'heavy'}],
    [20, 'Whirlwind',      'sp', 'channel', 'aoe',      'none',  'none',  'none', {type:'physical'}],
    [22, 'Execute',        'sp', 'heavy',   'heavy',    'none',  'none',  'none', {type:'physical',vsLowHp:true}],
    [24, 'Mortal Strike',  'sp', 'heavy',   'burst',    'none',  'med',   'none', {type:'physical'}],
    [26, 'Bloodthirst',    '—',  'passive', 'none',     'none',  'none',  'none'],
    [28, 'Sudden Death',   '—',  'passive', 'none',     'none',  'none',  'none'],
    [30, 'Unstoppable',    'mp', 'heavy',   'none',     'long',  'short', 'none', {kind:'tempo'}],
  ],
  rogue: [
    [2,  'Backstab',        'sp', 'medium',  'burst',    'none',  'none',  'none', {type:'physical',unseen:true}],
    [4,  'Poison Blade',    'sp', 'light',   'none',     'none',  'med',   'none', {kind:'buff'}],
    [6,  'Smoke Bomb',      'sp', 'medium',  'none',     'short', 'short', 'none', {grantsUnseen:true,kind:'stealth'}],
    [8,  'Shadowstep',      'mp', 'light',   'none',     'short', 'none',  'none', {kind:'mobility'}],
    [10, 'Opportunist',     '—',  'passive', 'none',     'none',  'none',  'none'],
    [12, 'Caltrops',        'sp', 'medium',  'none',     'short', 'med',   'none', {ctrl:'soft'}],
    [14, 'Fan of Blades',   'sp', 'medium',  'aoe',      'none',  'none',  'none', {type:'physical'}],
    [16, 'Envenom',         'sp', 'light',   'light',    'none',  'med',   'none', {type:'poison'}],
    [18, 'Cloak of Shadows','mp', 'medium',  'none',     'med',   'brief', 'none', {grantsUnseen:true,kind:'stealth'}],
    [20, 'Vanish',          'mp', 'medium',  'none',     'long',  'brief', 'none', {grantsUnseen:true,kind:'stealth'}],
    [22, 'Shadow Dance',    '—',  'passive', 'none',     'none',  'none',  'none'],
    [24, 'Burst of Speed',  'mp', 'heavy',   'none',     'long',  'brief', 'none', {kind:'tempo'}],
    [26, 'Find the Gap',    '—',  'passive', 'none',     'none',  'none',  'none'],
    [28, 'Shadow Walk',     'mp', 'medium',  'none',     'short', 'none',  'none', {kind:'mobility'}],
    [30, 'Assassinate',     'sp', 'heavy',   'burst',    'none',  'none',  'none', {type:'physical',unseen:true}],
  ],
  ranger: [
    [2,  'Aimed Shot',        'sp', 'medium',  'standard', 'none',  'none',  'none', {type:'physical'}],
    [4,  "Hunter's Mark",     'mp', 'light',   'none',     'none',  'long',  'none', {kind:'debuff'}],
    [6,  'Multishot',         'sp', 'medium',  'aoe',      'none',  'none',  'none', {type:'physical'}],
    [8,  'Entangle',          'mp', 'medium',  'none',     'none',  'short', 'none', {ctrl:'hard'}],
    [10, 'Animal Companion',  'mp', 'heavy',   'none',     'long',  'none',  'none', {kind:'summon'}],
    [12, 'Kill Zone',         '—',  'passive', 'none',     'none',  'none',  'none'],
    [14, 'Snare Trap',        'mp', 'medium',  'none',     'short', 'med',   'none', {ctrl:'soft'}],
    [16, 'Elemental Arrows',  'mp', 'medium',  'none',     'none',  'med',   'none', {kind:'buff'}],
    [18, 'Marked Shot',       'sp', 'medium',  'heavy',    'none',  'long',  'none', {type:'physical'}],
    [20, 'Cure Wounds',       'mp', 'medium',  'none',     'med',   'none',  'medium'],
    [22, 'Thornburst',        'mp', 'medium',  'aoe',      'short', 'short', 'none', {type:'physical'}],
    [24, 'Volley',            'sp', 'heavy',   'aoe',      'none',  'none',  'none', {type:'physical'}],
    [26, 'Elemental Mastery', '—',  'passive', 'none',     'none',  'none',  'none'],
    [28, 'Pack Bond',         '—',  'passive', 'none',     'none',  'none',  'none'],
    [30, 'Greater Companion', 'mp', 'heavy',   'none',     'long',  'none',  'none', {kind:'summon'}],
  ],
  paladin: [
    [2,  'Smite',              'sp', 'medium',  'standard', 'none',  'none',  'none', {type:'radiant'}],
    [4,  'Lay on Hands',       'mp', 'medium',  'none',     'med',   'none',  'medium'],
    [6,  'Shield of Faith',    'mp', 'medium',  'none',     'med',   'med',   'none', {mit:'heavy'}],
    [8,  'Aura of Valor',      'mp', 'medium',  'none',     'med',   'none',  'none', {kind:'buff'}],
    [10, 'Cleansing Light',    'mp', 'medium',  'none',     'med',   'none',  'medium'],
    [12, 'Aura of Warding',    'mp', 'medium',  'none',     'med',   'med',   'none', {mit:'medium'}],
    [14, 'Rebuke',             'sp', 'medium',  'light',    'short', 'short', 'none', {type:'radiant'}],
    [16, 'Hammer of Light',    'sp', 'medium',  'aoe',      'short', 'none',  'none', {type:'radiant'}],
    [18, 'Righteous Fury',     '—',  'passive', 'none',     'none',  'none',  'none'],
    [20, 'Aura of Courage',    'mp', 'medium',  'none',     'med',   'none',  'none', {kind:'buff'}],
    [22, 'Consecrate',         'mp', 'medium',  'light',    'med',   'med',   'none', {type:'radiant'}],
    [24, 'Aura of Retribution','—',  'passive', 'none',     'none',  'none',  'none'],
    [26, 'Holy Shield',        'mp', 'medium',  'none',     'med',   'med',   'none', {mit:'medium'}],
    [28, 'Redemption',         '—',  'passive', 'none',     'none',  'none',  'none'],
    [30, 'Hammer of Wrath',    'mp', 'heavy',   'heavy',    'long',  'none',  'none', {type:'radiant'}],
  ],
  mage: [
    [2,  'Firebolt',          'mp', 'light',   'standard', 'none',  'none',  'none', {type:'fire'}],
    [4,  'Frost Bolt',        'mp', 'light',   'standard', 'none',  'short', 'none', {type:'cold'}],
    [6,  'Blink',             'mp', 'medium',  'none',     'long',  'none',  'none', {kind:'mobility'}],
    [8,  'Sleep',             'mp', 'medium',  'none',     'short', 'short', 'none', {ctrl:'hard'}],
    [10, 'Poison Cloud',      'mp', 'medium',  'aoe',      'none',  'med',   'none', {type:'poison'}],
    [12, 'Fireball',          'mp', 'heavy',   'aoe',      'none',  'none',  'none', {type:'fire'}],
    [14, 'Arcane Barrage',    '—',  'passive', 'none',     'none',  'none',  'none'],
    [16, 'Chain Lightning',   'mp', 'heavy',   'aoe',      'none',  'none',  'none', {type:'lightning'}],
    [18, 'Resist Element',    'mp', 'medium',  'none',     'med',   'med',   'none', {mit:'medium'}],
    [20, 'Cone of Cold',      'mp', 'heavy',   'aoe',      'none',  'short', 'none', {type:'cold'}],
    [22, 'Teleport',          'mp', 'heavy',   'none',     'long',  'none',  'none', {kind:'mobility'}],
    [24, 'Slow',              'mp', 'medium',  'none',     'short', 'short', 'none', {ctrl:'soft'}],
    [26, 'Arcane Siphon',     '—',  'passive', 'none',     'none',  'none',  'none'],
    [28, 'Spell Penetration', '—',  'passive', 'none',     'none',  'none',  'none'],
    [30, 'Cataclysm',         'mp', 'heavy',   'heavy',    'med',   'none',  'none', {type:'fire'}],
  ],
  priest: [
    [2,  'Cure Light Wounds',   'mp', 'light',   'none',     'short', 'none',  'light'],
    [4,  'Bless',               '—',  'passive', 'none',     'none',  'none',  'none'],
    [6,  'Searing Judgment',    'mp', 'medium',  'light',    'none',  'med',   'none', {type:'radiant'}],
    [8,  'Cleanse',             'mp', 'light',   'none',     'short', 'none',  'none', {kind:'cleanse'}],
    [10, 'Holy Nova',           'mp', 'medium',  'aoe',      'short', 'none',  'light', {type:'radiant'}],
    [12, 'Protection from Evil','mp', 'medium',  'none',     'med',   'med',   'none', {mit:'medium'}],
    [14, 'Spirit Shell',        '—',  'passive', 'none',     'none',  'none',  'none'],
    [16, 'Remove Curse',        'mp', 'heavy',   'none',     'long',  'none',  'none', {kind:'cleanse'}],
    [18, 'Turn Undead',         'mp', 'medium',  'light',    'short', 'short', 'none', {type:'radiant'}],
    [20, 'Heal',                'mp', 'heavy',   'none',     'med',   'none',  'large'],
    [22, 'Restoration',         'mp', 'medium',  'none',     'med',   'none',  'none', {kind:'cleanse'}],
    [24, 'Condemnation',        '—',  'passive', 'none',     'none',  'none',  'none'],
    [26, 'Divine Conduit',      '—',  'passive', 'none',     'none',  'none',  'none'],
    [28, 'Sanctuary',           'mp', 'heavy',   'none',     'long',  'brief', 'none', {mit:'heavy'}],
    [30, 'Day of Judgment',     'mp', 'heavy',   'heavy',    'long',  'none',  'none', {type:'radiant'}],
  ],
};

/** Resolve one row at the clvl it is granted (or any other clvl). */
function resolve(classKey, slot, clvl = slot, race = 'human', gear = null) {
  const row = KITS[classKey].find((r) => r[0] === slot);
  const [, name, pool, costTier, dmgTier, cdTier, durTier, healTier, tags] = row;
  const g = gear ?? (clvl <= 10 ? M.GEAR.creation : clvl <= 22 ? M.GEAR.mid : M.GEAR.deep);
  const pools = M.pools(classKey, race, clvl, M.referenceStats(classKey, race, g, clvl), 'flat');
  const c = pool === '—' ? 0 : cost(costTier, classKey, pool, clvl);
  return {
    name, pool, costTier, cost: pool === '—' ? 0 : c,
    maxPool: pool === '—' ? 0 : pools[pool],
    uses: pool === '—' ? Infinity : Math.floor(pools[pool] / Math.max(1, c)),
    damage: AB.DMG[dmgTier], cooldown: AB.CD[cdTier], duration: AB.DUR[durTier],
    heal: AB.HEAL[healTier], isPassive: costTier === 'passive',
    mitigation: AB.MIT[tags?.mit ?? 'none'], control: AB.CTRL[tags?.ctrl ?? 'none'],
    mitTier: tags?.mit ?? null, ctrlTier: tags?.ctrl ?? null, kind: tags?.kind ?? null,
    type: tags?.type ?? null, unseen: !!tags?.unseen, vsLowHp: !!tags?.vsLowHp,
    grantsUnseen: !!tags?.grantsUnseen,
  };
}

const allRows = () =>
  Object.entries(KITS).flatMap(([ck, rows]) => rows.map((r) => ({ classKey: ck, slot: r[0], name: r[1] })));

module.exports = { AB, KIND, KITS, cost, resolve, allRows };
