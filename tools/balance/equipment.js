#!/usr/bin/env node
'use strict';
/*
 * equipment.js — the executable mirror of EQUIPMENT.md's weapon and armor tables.
 *
 * These replace the two PROVISIONAL assumptions the survivability model was propped against: a
 * made-up weapon damage profile and a made-up player armor value. Both were flagged in MOBS.md as
 * the load-bearing gap; this closes it.
 */

const E = {
  // Weapon damage. The 2H martial baseline is damageMult 1.0.
  DMG_BASE: 3, DMG_PER_ILVL: 0.8,
  // Armor. Slot shares sum to 1.0 for a shield user.
  ARM_BASE: 2, ARM_PER_ILVL: 0.85,
};

/**
 * The accuracy<->variance axis (EQUIPMENT.md "Damage profile"). `spread` is the half-width of the
 * damage range as a fraction of the average: the reliable end is tight, the swingy end is wide.
 *
 * `hands` and `range` are the properties RESOLUTION.md's targeting reads. `everyOtherTurn` is the
 * crossbow's reload, which is why its per-shot damage is the highest in the game and its DPS is not.
 */
const WEAPONS = {
  'dagger':        { scales: 'dex', mult: 0.55, acc: +3, spread: 0.20, hands: 1, range: 1 },
  'finesse sword': { scales: 'dex', mult: 0.65, acc: +2, spread: 0.25, hands: 1, range: 1 },
  '1H sword':      { scales: 'str', mult: 0.75, acc: +1, spread: 0.30, hands: 1, range: 1 },
  '2H sword':      { scales: 'str', mult: 1.00, acc: -2, spread: 0.45, hands: 2, range: 1 },
  '1H axe':        { scales: 'str', mult: 0.80, acc:  0, spread: 0.35, hands: 1, range: 1 },
  '2H axe':        { scales: 'str', mult: 1.05, acc: -3, spread: 0.50, hands: 2, range: 1 },
  '1H mace':       { scales: 'str', mult: 0.78, acc:  0, spread: 0.30, hands: 1, range: 1 },
  '2H mace':       { scales: 'str', mult: 1.10, acc: -4, spread: 0.55, hands: 2, range: 1 },
  'bow':           { scales: 'dex', mult: 0.70, acc: +2, spread: 0.25, hands: 2, range: 7 },
  'crossbow':      { scales: 'dex', mult: 1.50, acc: -2, spread: 0.45, hands: 2, range: 9, everyOtherTurn: true },
  'thrown':        { scales: 'dex', mult: 0.60, acc: +1, spread: 0.35, hands: 2, range: 4 },
  '1H wand':       { scales: 'int', mult: 0.65, acc: +1, spread: 0.25, hands: 1, range: 6 },
  '2H staff':      { scales: 'int', mult: 0.95, acc: -1, spread: 0.40, hands: 2, range: 6 },
  '1H tome':       { scales: 'wis', mult: 0.65, acc: +1, spread: 0.25, hands: 1, range: 6 },
  '2H grand tome': { scales: 'wis', mult: 0.95, acc: -1, spread: 0.40, hands: 2, range: 6 },
};

/** Armor families — the five windows, plus the three shield classes. */
const ARMOR_FAMILIES = {
  cloth:   { mult: 0.35, weight: 1, window: 'mage/priest' },
  leather: { mult: 0.55, weight: 3, window: 'mage/priest · rogue/ranger' },
  mail:    { mult: 0.80, weight: 5, window: 'rogue/ranger' },
  scale:   { mult: 1.05, weight: 7, window: 'warrior/paladin' },
  plate:   { mult: 1.35, weight: 10, window: 'warrior/paladin' },
};

const SHIELDS = {
  leather: { mult: 0.55, weight: 1 },
  wooden:  { mult: 0.85, weight: 2 },
  metal:   { mult: 1.25, weight: 4 },
};

/** Share of a character's total armor each slot carries. Sums to 1.0 with a shield. */
const ARMOR_SLOTS = { body: 0.45, head: 0.15, hands: 0.10, feet: 0.10, shield: 0.20 };

const weaponAvgDamage = (ilvl, key) =>
  (E.DMG_BASE + E.DMG_PER_ILVL * ilvl) * WEAPONS[key].mult;

/** Damage-per-turn, which is where the crossbow's reload shows up. */
const weaponDps = (ilvl, key) =>
  weaponAvgDamage(ilvl, key) / (WEAPONS[key].everyOtherTurn ? 2 : 1);

const weaponRange = (ilvl, key) => {
  const avg = weaponAvgDamage(ilvl, key), s = WEAPONS[key].spread;
  return [Math.max(1, Math.round(avg * (1 - s))), Math.round(avg * (1 + s))];
};

/** Total armor a character carries, given a family, a shield class and an item level. */
function totalArmor(ilvl, family, shield = null) {
  const base = E.ARM_BASE + E.ARM_PER_ILVL * ilvl;
  let sum = 0;
  for (const [slot, share] of Object.entries(ARMOR_SLOTS)) {
    if (slot === 'shield') {
      if (shield) sum += base * SHIELDS[shield].mult * share;
    } else {
      sum += base * ARMOR_FAMILIES[family].mult * share;
    }
  }
  return sum;
}

/** Worn-armor weight, which is the dominant term in the detection contest. */
const wornWeight = (family, shield = null) =>
  ARMOR_FAMILIES[family].weight + (shield ? SHIELDS[shield].weight : 0);

/*
 * The six Arrow effects (EQUIPMENT.md "Accessories & light"). They shape the PHYSICAL shot only — no
 * elements, no statuses — so every one of them is a trade against Broadhead's flat damage.
 */
const ARROWS = {
  broadhead:  { dmg: 1.00, acc: 0, crit: 0, range: 0, armorPierce: 0,    note: 'no modifier — the baseline' },
  bodkin:     { dmg: 0.90, acc: 0, crit: 0, range: 0, armorPierce: 0.50, note: 'ignores half the target Armor' },
  penetrator: { dmg: 0.85, acc: 0, crit: 0, range: 0, armorPierce: 0,    pierceLine: 0.6, note: 'hits the tile line behind, at falloff' },
  longflight: { dmg: 0.85, acc: 0, crit: 0, range: +3, armorPierce: 0,   note: '+3 range' },
  precision:  { dmg: 0.85, acc: +3, crit: +8, range: 0, armorPierce: 0,  note: '+3 accuracy, +8 crit' },
  heavy:      { dmg: 1.20, acc: 0, crit: 0, range: -2, armorPierce: 0,   knockback: 1, note: '+20% damage, −2 range, knockback 1' },
};

/*
 * The armor window's defence-versus-stat-lines split (EQUIPMENT.md "Armor system"). It is a
 * WITHIN-WINDOW trade, which is why it is keyed on the tier a family occupies for a given class and
 * not on the family alone: leather is the light tier for a Rogue and the heavy tier for a Mage.
 */
const WINDOW = {
  'mage/priest':      { light: 'cloth',   heavy: 'leather' },
  'rogue/ranger':     { light: 'leather', heavy: 'mail' },
  'warrior/paladin':  { light: 'scale',   heavy: 'plate' },
};
const STAT_LINE_MULT = { light: 1.30, heavy: 0.80 };

/** How much stat-line budget a family carries for a given class window. */
function statLineMult(family, window) {
  const w = WINDOW[window];
  if (!w) return 1;
  if (w.light === family) return STAT_LINE_MULT.light;
  if (w.heavy === family) return STAT_LINE_MULT.heavy;
  return 1;   // out-of-window: no bonus either way, and the wrong stat besides
}

module.exports = { E, WEAPONS, ARMOR_FAMILIES, SHIELDS, ARMOR_SLOTS, ARROWS, WINDOW, STAT_LINE_MULT,
  weaponAvgDamage, weaponDps, weaponRange, totalArmor, wornWeight, statLineMult };
