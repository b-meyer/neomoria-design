# Neomoria — Combat Resolution

> **Status: algorithm drafted; every constant provisional.** [STATS.md](STATS.md) fixes *what* the
> combat system is — the stats it reads, the five-step shape of an attack, the Armor/Evasion fork — and
> [COMBAT.md](COMBAT.md) fixes the *vocabulary* it spends: damage types, statuses, saves, archetypes.
> This doc is the **algorithm**: the pseudocode behind each step, the formula behind each term, and one
> constant table covering all of it.

> **This doc pins numbers, on the same terms [GENERATION.md](GENERATION.md) does.** An algorithm with
> unbound constants cannot be implemented, and Phase 0 cannot measure what does not run. Every constant
> carries a **starting value marked `†`** — the value the balance pass overwrites. The **formulas are
> the decision; the table is scaffolding.** Changing a `†` is a balance edit, not a design one.
>
> **Notation is [GENERATION.md's](GENERATION.md#notation)** — same primitives, same `←`, same `†`. Every
> assertion below is checked by the [balance harness](TECH.md#the-balance-harness).

## What this doc owns, and what it does not

| Owned here | Owned elsewhere |
|---|---|
| The attack pipeline, its step order, and the pseudocode for each step | That there *are* five steps and what they are called — [Combat & damage pipeline](STATS.md#combat--damage-pipeline) |
| What `resistant` / `immune` / `vulnerable` multiply by | Which creature is which, per type — [Damage types](COMBAT.md#damage-types), [MOBS.md](MOBS.md) |
| How a status lands, how long it lasts, and whether it stacks | Which save resists which status — [Status effects & their saves](COMBAT.md#status-effects--their-saves) |
| The composition of `Accuracy`, `Evasion`, `Potency` and the proficiency table | That a contest names both halves — [Resolving a contest](COMBAT.md#resolving-a-contest--offense-vs-defense-one-shape) |
| The **detection** contest — Stealth against Perception | That detection gates stealth play at all — [Skills](STATS.md#skills--stealth--perception-kept), [Defense](STATS.md#defense--armor-vs-evasion-and-the-stealth-cost-of-weight) |
| The turn scheduler, and what Haste does to a channel | That 1 action = 1 turn and what breaks it — [Turn economy](STATS.md#turn-economy--1-action--1-turn) |
| What an attack costs and what it hits | How you *aim* it — [Targeting, range & line of sight](COMBAT.md#targeting-range--line-of-sight) |

**Clean-room.** The algorithm below is our own, derived from how the design plays rather than from any
GPL source ([Licensing & IP](LICENSING.md)).

---

## The contest — one shape, three uses

Everything contested resolves through the same form, so there is one thing to learn and one place to
tune ([Resolving a contest](COMBAT.md#resolving-a-contest--offense-vs-defense-one-shape)):

```
contest(offense, defense) = clamp(50 + (offense − defense) · K_CONTEST, P_MIN, P_MAX)
                                                  // K_CONTEST = 3 †, P_MIN = 5 †, P_MAX = 95 †
```

| Contest | Offense | Defense | Decides |
|---|---|---|---|
| **Hit** | [`Accuracy`](#step-1--hit) | [`Evasion`](#step-1--hit) | whether the blow lands |
| **Status** | [`Potency`](#landing-one--potency-against-save) | [`Save`](#landing-one--potency-against-save) | whether the status sticks |
| **Detection** | [`Perception`](#detection--stealth-against-perception) | [`Stealth`](#detection--stealth-against-perception) | whether a creature notices you |

**Detection is the third contest, and naming it here is the point.** COMBAT.md states the principle
that *a contest with an undefined half cannot be tuned or reasoned about*, then spells out both halves
of Hit and Status. Detection was left as a sentence — "your Stealth against a monster's Perception" —
with neither side composed, while carrying the Rogue's entire engine, the **main felt difference**
between heavy and light armor, and the auto-explore disturb interrupt. It gets the same treatment as
the other two [below](#detection--stealth-against-perception).

**`P_MIN` and `P_MAX` are why no build is ever locked out.** A 5% floor means the weakest attacker can
still hurt the deepest creature, and a 95% ceiling means no amount of Evasion makes anything
untouchable — the same reason the [save contest scales both sides](COMBAT.md#resolving-a-contest--offense-vs-defense-one-shape).

---

## Attack resolution — the five steps

```
resolve_attack(attacker, defender, weapon, ability):
    // 1 — HIT
    if not chance(g, contest(accuracy(attacker, weapon, ability),
                             evasion(defender)) / 100):
        return MISS

    // 2 — DAMAGE
    dmg ← roll_dice(g, weapon.dice) + scaling_stat(attacker, weapon) · DMG_PER_STAT + ability.bonus

    // 3 — CRIT
    if chance(g, crit_chance(attacker) / 100):
        dmg ← dmg · CRIT_MULT

    // 4 — TYPE
    dmg ← dmg · resist_multiplier(defender, ability.type)
    if dmg == 0: return IMMUNE                       // an immunity ends the attack; no status either

    // 5 — MITIGATE
    dmg ← mitigate(defender, dmg, ability.type)

    apply_damage(defender, max(MIN_HIT, round(dmg)))
    if ability.status: try_status(attacker, defender, ability)      // a landed hit, then a separate roll
    return HIT
```

**Order is load-bearing at two places.** Crit multiplies **before** resistance and mitigation, so
**armor never blunts a crit — it slightly sharpens it.** Because the flat mitigation term is a fixed
subtraction, it costs the larger hit proportionally less: at Armor 60 a `×1.5` crit lands as `×1.59`
after mitigation, and at Armor 120 as `×1.71`. That is the right direction for a build that spent DEX
on it, and it is why crit sits at step 3 rather than at the end. And a **type immunity returns early**, so an immune target
takes no status from a typed attack either; the two axes are otherwise
[independent](COMBAT.md#damage-resistance-and-status-effect-saves-are-two-independent-axes), and this
is the one place they meet.

### Step 1 — Hit

```
accuracy(a, weapon, ability) = PROF[a.class][weapon.category]
                             + ACC_PER_STAT · scaling_stat(a, weapon)  // ACC_PER_STAT = 0.059 †
                             + weapon.accuracy                  // the accuracy↔variance profile
                             + a.gear_accuracy
                             + ability.accuracy

evasion(d)                   = EVA_PER_DEX · DEX(d) + EVA_PER_MOBILITY · (d.mobility − 3)
                               + d.gear_evasion              // EVA_PER_DEX = 0.0311 †, EVA_PER_MOBILITY = 1 †
```

**Evasion is DEX plus a class term, and armor never enters it**
([Defense](STATS.md#defense--armor-vs-evasion-and-the-stealth-cost-of-weight)). Heavy-armor wearers end
up low-evasion because they are low-DEX builds, not because of a rule.

**The class term is the role budget's Mobility axis, re-read** — it is not a new number to author.
Mobility already means *positional freedom* on a 1–5 scale summing to a fixed budget
([Role budget](RACES-CLASSES.md#role-budget--the-balancing-guide)), and 3 is its neutral point, so
`(mobility − 3)` is a signed lean that costs the roster nothing and cannot drift from the budget it is
read out of:

| Class | Mobility | `classEvasion` |
|---|:--:|:--:|
| **Rogue** | 5 | **+2** |
| **Ranger** | 3 | 0 |
| **Warrior** | 2 | −1 |
| **Mage** | 2 | −1 |
| **Paladin** | 1 | **−2** |
| **Priest** | 1 | **−2** |

> **Both terms carry a coefficient below 1, and that is a balance-pass correction rather than a taste
> pick.** At `EVA_PER_DEX = 1` and `EVA_PER_MOBILITY = 2` the class spread reached **22 points by clvl
> 30** — `66pp` of hit chance inside a contest only `90pp` wide — because **DEX is a primary line for
> two classes and unreachable for three**: gear lifts the Rogue's and Ranger's evasion all run and
> never touches the Paladin's, Priest's or Mage's. Three consequences, all measured
> ([the class pass](TECH.md#the-balance-harness)):
>
> - The **Paladin and Priest sat pinned at `P_MAX`** — an ordinary mob of their own band could not miss
>   them, which is the [floor and ceiling](#the-contest--one-shape-three-uses) doing the opposite of its
>   job.
> - **Mobility became the best predictor of durability in the game** (rank correlation `+0.66`) while
>   the **Defense axis predicted nothing** (`−0.06`) — so the Rogue, on `Defense 1`, out-lasted the
>   Paladin, holding the roster's only `Defense 5`. That is the role budget's own
>   [no term scores on two axes](RACES-CLASSES.md#role-budget--the-balancing-guide) rule being broken by
>   this formula: Mobility was funding Defense.
> - At `0.5 / 1` the spread is **11 points**, nothing reaches `P_MAX`, and the correlations invert to
>   `+0.63` on Defense and `0.00` on Mobility.
>
> **The identity survives the shrink** because it is carried by the *sign*, not the magnitude: the
> Rogue is still the hardest class in the game to hit and the Paladin still the easiest. What it no
> longer does is decide the Defense ordering.

*The Mage sitting at −2 is correct rather than a mistake: its answer to being hit is
**not to be there** ([Mage](ABILITIES.md#mage--elemental-artillery--control)), which is range and Blink,
not dodging.*

#### Weapon proficiency

`PROF` is three tiers, not fifteen numbers. Which tier a class holds for a weapon category falls out of
the loadout and primary-weapon tables it already has
([Class primary weapons](EQUIPMENT.md#class-primary-weapons), [Loadout](EQUIPMENT.md#loadout--main-hand--off-hand-per-class)):

| Tier | Value | Meaning |
|---|:--:|---|
| **Mastered** | **+4** † | The class's own weapons |
| **Practised** | **+1** † | Usable, no edge |
| **Untrained** | **−4** † | Usable — nothing is class-locked — and visibly wrong for you |

| Class | Mastered | Practised | Untrained |
|---|---|---|---|
| **Warrior** | sword · axe · mace (1H and 2H) | dagger · finesse | bow · crossbow · thrown · implements |
| **Rogue** | dagger · finesse · thrown | sword (1H) | 2H anything · bow · crossbow · implements |
| **Ranger** | bow · crossbow | dagger | all melee · implements |
| **Paladin** | mace · axe | sword | dagger · finesse · ranged · implements |
| **Mage** | arcane implement (wand · staff) | dagger | everything else |
| **Priest** | divine implement (tome · grand tome) | mace | everything else |

Three things this table has to satisfy, and does:

- **Axes count as both sword and mace**, so a Warrior's mastery *and* a Paladin's Smite both reach them
  ([Weapon slots](EQUIPMENT.md#weapon-slots--their-historical-variants)) — the crossover is a property of
  the axe rows, not a merged category.
- **The Priest holds no melee proficiency at all** ([Class primary weapons](EQUIPMENT.md#class-primary-weapons)) — its
  practised mace is the historical warrior-priest's blunt weapon and still leaves it the worst melee in
  the game, because its damage is the WIS-scaled Holy Bolt off the tome.
- **The Warrior's weapon mastery is not in this table.** Mastery is an *accuracy bonus that negates the
  heavy-weapon accuracy penalty* ([Damage profile](EQUIPMENT.md#damage-profile--accuracy-vs-variance)) — it
  reads `weapon.accuracy`, cancelling the swingy end's malus, so the Warrior lands big hits reliably
  without ever gaining *extra* hits. It is an ability, not a proficiency rung.

### Step 2 — Damage

```
dmg = roll_dice(g, weapon.dice) + scaling_stat(a, weapon) · DMG_PER_STAT + ability.bonus
                                                                   // DMG_PER_STAT = 0.0886 †
```

`scaling_stat` is **the stat the weapon scales**, read as a raw score, which is a property of the weapon type
and not of the class ([Combat & damage pipeline](STATS.md#combat--damage-pipeline)): STR for heavy, DEX for
finesse and ranged, INT for arcane implements, WIS for divine. The **dice** are the weapon's
accuracy↔variance profile and belong to [EQUIPMENT.md](EQUIPMENT.md#damage-profile--accuracy-vs-variance).

### Step 3 — Crit

```
crit_chance(a) = CRIT_BASE + CRIT_PER_DEX · DEX(a) + CRIT_PER_PERC · perception(a)
                                     // CRIT_BASE = 5 †, CRIT_PER_DEX = 0.0629 †, CRIT_PER_PERC = 0.5 †
crit_chance(a) = clamp(crit_chance(a), 0, CRIT_CAP)                          // CRIT_CAP = 50 †
```

**Crit has no defensive counterpart, and that is deliberate.** It is the one step in the pipeline that
is not a contest — nothing rolls to avoid being critted. Adding a defence here would mean a fourth
number on every creature to express something the Evasion contest already expresses, and it would blunt
the DEX build's whole payoff. `CRIT_CAP` is what keeps that from running away.

The **Perception** term is the odd one and is worth keeping: it is the only place Perception touches
combat math ([Skills](STATS.md#skills--stealth--perception-kept)), and it reads as *seeing the opening* —
which is also why the same skill finds traps and secret doors.

### Step 4 — Damage type

The four tiers COMBAT.md names, as numbers:

| Tier | Multiplier | Notes |
|---|:--:|---|
| **Normal** | **×1.0** | |
| **Resistant** | **×0.5** † | Halved, never zero — a resisted element is still a live answer |
| **Vulnerable** | **×1.5** † | |
| **Immune** | **×0** | Returns early; carries no status either |

**Resistance is a multiplier and never a threshold**, which is what lets the Mage's *Spell Penetration*
pierce "a portion of" it ([Mage](ABILITIES.md#mage--elemental-artillery--control)) rather than needing a
special case:

```
resist_multiplier(d, type):
    if type in d.immune:      return 0
    if type in d.vulnerable:  return VULN_MULT
    if type in d.resistant:   return 1 − (1 − RESIST_MULT) · (1 − a.resist_pierce)
    return 1
```

`resist_pierce` is 0 for everything except that one passive.

### Step 5 — Mitigation

```
mitigate(d, dmg, type):
    armor ← d.armor · (1 − (ACID_PIERCE if type == acid else 0))       // ACID_PIERCE = 0.60 †
    flat  ← ARMOR_FLAT · armor                                          // ARMOR_FLAT = 0.10 †
    pct   ← armor / (armor + ARMOR_SOFT)                                // ARMOR_SOFT = 60 †
    dmg   ← max(dmg · ARMOR_FLOOR, dmg − flat) · (1 − pct)              // ARMOR_FLOOR = 0.20 †
    if type ≠ physical and d has thick_hide:  dmg ← dmg · (1 − THICK_HIDE)   // THICK_HIDE = 0.10 †
    return dmg
```

**"Flat, then %" is two jobs, not one number applied twice.** The flat subtraction is what makes chip
damage negligible against a wall of plate; the percentage is what scales, and it **soft-caps** — `armor
/ (armor + ARMOR_SOFT)` approaches 1 without reaching it, so **no amount of armor is immunity** and the
5% hit floor is never the only thing keeping a fight alive. `ARMOR_FLOOR` stops the flat term alone from
zeroing a small hit before the percentage even applies.

- **Acid is the anti-armor type** ([Damage types](COMBAT.md#damage-types)) and this is where that lives —
  it strips 60% of the target's Armor before either term, which is a large edge against a plated foe and
  nothing at all against an unarmoured one.
- **The Orc's thick hide is a separate layer, after the tiers, exactly as its intrinsic says**
  ([Races](RACES-CLASSES.md#races)): a flat 10% against the nine non-physical types, **not** a resist
  tier, so it stacks with a potion's resistance rather than overlapping it, and physical hits pass
  through it untouched.

---

## Status effects

### Landing one — Potency against Save

```
potency(a, ability) = ability.base + level(a) · (POTENCY_LEVEL / 2) + POTENCY_PER_STAT · scaling_stat(a, ability)
save(d, which)      = SAVE_PER_STAT · stat(d, SAVE_STAT[which]) + level(d) · POTENCY_LEVEL + d.save_bonus
                                                     // POTENCY_LEVEL = 1.0 †, POTENCY_PER_STAT = 0.059 †, SAVE_PER_STAT = 0.066 †
lands = chance(g, contest(potency(a, ability), save(d, ability.save)) / 100)
```

`level` reads **clvl** for the player and **`mlvl(depth)`** for a monster
([The scaling spine](PROGRESSION.md#the-scaling-spine--mlvl-and-the-xp-curve)), which is what makes
diving ahead of the curve land your own control worse with no separate difficulty dial.

**The attacker's level term is deliberately half the defender's** — both sides scale, so control never
falls off a cliff, but the defender scales faster and a status near-guaranteed in Band I is roughly a
coin-flip in Band IV ([Resolving a contest](COMBAT.md#resolving-a-contest--offense-vs-defense-one-shape)).

> **That intent solves to a number, and it is the anchor the ability pass needs.** "Near-guaranteed in
> Band I, a coin-flip in Band IV" is only checkable once `ability.base` has a value, so solving the
> contest at both ends against a defender holding its save stat at 12 gives
>
> ```
> ability.base ≈ 13  →  94% at clvl 1,  50% at clvl 30
> ```
>
> **That is the centre of the 90-row distribution, not a value every row takes**: a capstone buys a
> higher base, a cheap early control tool a lower one, and the spread around 13 is exactly the lever
> that says which. Without the anchor, ninety independently-guessed bases have no reason to produce
> the curve COMBAT.md promises.

**Some statuses skip this roll entirely.** An ability that applies a status *on a hit that has already
landed* — the Warrior's Mortal Strike applying *bleeding* — has already passed the Hit contest, and
rolling twice would price one ability against two defences. The kit row says which
([Ability anatomy & gating](ABILITIES.md#ability-anatomy--gating)); the `save` column in
[the status table](COMBAT.md#status-effects--their-saves) is what gates a status when it *is*
save-contested.

### Duration

**Duration is a fixed property of the ability, and Potency decides only whether the status lands.** The
contest is a yes/no, so a control ability's strength is authored in one place — its row — rather than
emerging from two numbers multiplied together.

The alternative, scaling duration with the margin by which the save was beaten, was declined: it doubles
the tuning surface and lets a deep caster's Sleep run near-permanently against a weak save, which is the
one outcome [the halved level term](#landing-one--potency-against-save) exists to prevent.

```
duration(ability) = ability.duration                    // in turns, on the kit row
```

Two durations are **not** authored per ability, because they end on an event instead of a clock:

- ***Asleep*** ends on damage or a nearby disturbance ([Status effects & their saves](COMBAT.md#status-effects--their-saves)).
- ***Charmed*** ends on damage or expiry, whichever comes first.

### Stacking

**Re-applying a status refreshes its duration and leaves its intensity alone — unless the ability says
it stacks.** That default is what the kits already assume: the Rogue's Envenom is specified as stacking
*"instead of refreshing"*, which only means something if refresh is what everything else does.

```
apply_status(d, status, source):
    existing ← d.status[status]
    if existing is none:            d.status[status] ← new(source.duration, intensity 1)
    else if source.stacks:          existing.intensity ← min(existing.intensity + 1, source.stack_cap)
                                    existing.duration  ← source.duration        // and refresh
    else:                           existing.duration  ← max(existing.duration, source.duration)
```

The four stacking rows in the game, all of them authored deliberately and all on the two classes whose
identity is attrition ([Warrior](ABILITIES.md#warrior--the-attrition-engine), [Rogue](ABILITIES.md#rogue--stealth-burst--escape)):

| Ability | Class | What stacks |
|---|---|---|
| **Rend** | Warrior | *bleeding* — each stack ramps the DoT |
| **Mortal Strike** | Warrior | *bleeding*, two stacks at once, no save |
| **Sunder Armor** | Warrior | an Armor debuff |
| **Envenom** | Rogue | *poisoned* — each application deepens the DoT |

**A refresh takes the longer of the two durations, never the newer one.** Refreshing to the incoming
value would let a short cheap application cut a long expensive one short, which makes spamming the
cheap tool actively counterproductive — a trap rather than a decision.

**`stack_cap` is what keeps the two spread mechanics bounded.** The Warrior's Deep Wounds spreads a
dying bleeder's remaining stacks to its neighbours and the Rogue's Fan of Blades spreads the full
Envenom stack, so without a cap a large enough pack is an exponential engine — which is exactly the
[survival-scales-with-enemy-count hazard](ABILITIES.md#survival-that-scales-with-enemy-count--the-shared-hazard)
those kits are already watched for.

### The tick

```
tick_statuses(actor):                        // once per turn, at the start of the actor's turn
    for s in actor.status:
        if s.is_dot:  apply_damage(actor, s.dot_base · s.intensity · DOT_PER_STACK)
        s.duration ← s.duration − 1
        if s.duration ≤ 0:  remove(s)                                   // DOT_PER_STACK = 1.0 †
```

**A DoT ticks on its victim's turn, not the attacker's**, so a *Slowed* creature bleeds at half rate and
a *hasted* one bleeds twice — tempo affects damage over time the same way it affects everything else,
with no special case. It also means a DoT applied to something that never gets another turn does
nothing, which is the correct reading of a kill.

### The mindless

Constructs, oozes, molds and anything else without a mind are **immune to the entire Will line** as a
*save* immunity, independent of damage-type immunity
([Status effects & their saves](COMBAT.md#status-effects--their-saves)):

```
if ability.save == will and d.mindless:  return NO_EFFECT      // before the contest, not a 95% miss
```

Resolving it as an immunity rather than an enormous save is what keeps the
[5% floor](#the-contest--one-shape-three-uses) from leaking a 1-in-20 Sleep onto a golem.

---

## Detection — Stealth against Perception

The third contest. It runs **once per turn per creature
that has not yet noticed you *and* has you inside its sense radius**, and its offense is the
*monster's*:

```
sense(p)       = SENSE_BASE + p.percep                            // tiles, needs no light
noise(p)       = max(0, −stealth(p))                              // loudness IS negative Stealth
reach(m, p)    = max(1, SENSE_BASE + m.percep + REACH_PER_NOISE · noise(p))  // REACH_PER_NOISE = 0.25 †
perception(m)  = PERC_BASE + m.percep + mlvl(depth) · PERC_PER_LEVEL     // PERC_PER_LEVEL = 0.5 †
stealth(p)     = STEALTH_BASE + p.stealth + STEALTH_PER_DEX · DEX(p) − ARMOR_NOISE · worn_armor_weight
                 − LIGHT_NOISE_PER_RADIUS · lit_radius(p)      // the radius you CHOSE to run

if walk_distance(m, p) > reach(m, p):  noticed = false          // no roll at all — the gate
else: noticed = chance(g, contest(perception(m) − DISTANCE_FALLOFF · walk_distance(m, p),
                                  stealth(p)) / 100)
```

**There is one detection system and noise is part of it, not beside it.** *Noise* is not a second
channel with its own radius and its own roll — it is simply **the loud end of `stealth(p)`**, the same
score armor weight and light radius already feed. Its one mechanical job is to **widen the reach at
which the one contest runs**: a clanking, brightly-lit character is entitled to be noticed from further
away than a creature's passive sense would otherwise carry. Everything that governs *whether* it is
noticed is the contest below, unchanged.

**Loudness widens the gate; quiet never narrows it, and that asymmetry was measured rather than
assumed.** Stealth is already spent inside the contest through `DISTANCE_FALLOFF`, so letting a high
score shrink the gate as well spends it twice. Built that way, a Rogue's reach collapsed to **1.8
tiles** — no roll ran at six, and *the light dial went dead for exactly the kits it exists for*, every
one of them at `+0pp`. A guard has to keep its floor. Only the loud end may move it.

**The gate is the load-bearing line, and it costs exactly one constant.** `SENSE_BASE + m.percep` is
where it sits for a silent character — the same radius the player senses at, read from the other side —
and `REACH_PER_NOISE` is the only thing the whole noise question adds. Without the gate the contest's
[`P_MIN` floor](#the-contest--one-shape-three-uses) applies at every distance on the floor, and a 5%
chance re-rolled every turn is not a floor: a light-armour Rogue **twenty-five tiles away** is noticed
64% of the time within twenty turns, so roughly one creature per turn wakes on a thirty-creature floor
whatever its Stealth. That would silently retire `spawn_dormant`, which AI.md calls
[the coarsest difficulty dial in the game](AI.md#awareness--the-state-a-creature-is-in). `P_MIN` is
right for a **one-shot** contest — it is what stops a build being locked out of hitting or being hit —
and wrong for one re-rolled every turn; bounding the *range* rather than the *floor* fixes it without
weakening the guarantee anywhere else.

**The two radii are deliberately asymmetric, and that asymmetry is the stealth layer.** Yours is
automatic and **fixed** — inside it you simply know, whatever you are wearing. A creature's is neither:
it has to beat your **Stealth** to convert sensing into hunting, and *how far out it even gets to try*
is set by how loud you are. So the quiet character shrinks the encounter to the contest alone, while the
loud one hands creatures both a wider reach and a worse roll — one decision, one consequence, rather
than two systems that happen to agree. So a high-Perception character usually senses a creature before that creature is even entitled
to roll, which is what makes *route around it* the real option
[STATS.md promises](STATS.md#skills--stealth--perception-kept) rather than a description of luck.

Four terms and each is carrying a stated design promise:

- **`ARMOR_NOISE` is the biggest single term** — `ARMOR_NOISE = 2.0 †` against a plate weight of ~10
  swamps everything else. This is the whole point: STATS.md says the **main, most-felt difference
  between heavy and light armor is Stealth, not the mitigation math**
  ([Defense](STATS.md#defense--armor-vs-evasion-and-the-stealth-cost-of-weight)), and a number that did
  not dominate would make that sentence false.
  - The **Dwarf's armor-born** intrinsic exempts worn armor from the *carry* threshold
    ([Races](RACES-CLASSES.md#races)) — **not** from this term. A Dwarf in plate is unencumbered and
    still loud, which is why its Stealth line is −2 and its identity is enduring rather than sneaking.
- **`DISTANCE_FALLOFF` is measured in walk-steps, not straight-line** — `DISTANCE_FALLOFF = 1.5 †`. The
  same choice [`SAFE_RADIUS` makes](GENERATION.md#placement-rules), and for the same reason: a creature
  one tile away through a wall is not looking at you.
- **`LIGHT_NOISE_PER_RADIUS` is what stops the light slot being free stealth, and what makes it a
  choice.** Carrying a lit torch through a dark floor is not sneaking. It scales with the **radius you
  chose to run**, not with the item you own — a lamp turned up is a brighter beacon — which is what
  gives the [light dial](CONSUMABLES.md#a-light-source-is-a-dial-not-a-fixed-radius) its trade and stops a better lamp from
  being a downgrade for a build that wants to stay dark.
- **`SENSE_BASE` is the other half, and it is why running dark is playable at all.** Perception gives
  a radius in tiles inside which you *know* a creature is there, with no light and no noise
  ([Perception](STATS.md#skills--stealth--perception-kept)). It never permits targeting — vision still gates that — so the
  informed-but-dark character has to close or light up to act. Every class senses further than a torch
  lights, which is what makes "route around it" a real option rather than a description of luck.
  - **It is also the gate's base.** One number sets how far either side is aware of the other when you
    are silent; `REACH_PER_NOISE` is what a loud character adds on top, and the contest decides what the
    creature does about it.
- **Perception scales on `mlvl`**, so deep creatures are harder to sneak past on the same curve
  everything else reads ([The scaling spine](PROGRESSION.md#the-scaling-spine--mlvl-and-the-xp-curve)).

**Noticing is one-way and sticky.** A creature that has noticed you stays aware until it loses you for
`AWARE_MEMORY = 10 †` turns, so stealth is a *state you enter and lose*, not a coin flip re-rolled every
turn at your back. The behaviour that hangs off the aware flag — what a creature then *does* — is the AI
pass, not this doc.

**A searching creature runs this same contest, and that is the whole of "it hears you."** Having lost
you, it walks toward your last known position and re-rolls exactly the above each turn; winning refreshes
that position to where you actually are ([Awareness](AI.md#awareness--the-state-a-creature-is-in)). So a
plate Warrior with a lantern up cannot break contact by stepping round a corner — a wide reach and a bad
roll follow it — while a cloth Rogue running dark keeps the creature searching where they *were*. No
separate mechanism does this; it falls out of one reach and one contest.

**What the Rogue's engine reads.** Backstab, Sneak Attack and Assassinate all key off being **unseen**
rather than off position ([Rogue](ABILITIES.md#rogue--stealth-burst--escape)) — meaning `not m.aware`, per
creature, so a Rogue can be unseen by one foe and not another. There is no flanking and no facing
([Targeting, range & line of sight](COMBAT.md#targeting-range--line-of-sight)); this flag is the entire
condition.

---

## Engagement distance — the dial that was setting melee against ranged

**How far apart the two sides start is a balance constant, and until this pass nothing named it.** It
falls out of two rules that were each written in a different doc and never read together:

- **Vision gates targeting** — an attack needs its target *visible* and in range
  ([Targeting, range & line of sight](COMBAT.md#targeting-range--line-of-sight)), and what you can see
  is your **light radius**, which runs **4 to 9** across the ladder
  ([Light radius](CONSUMABLES.md#light-radius--the-ladder)).
- **A creature out of reach spends its turn closing**, one tile, because that is step 5 of the
  [decision procedure](AI.md#the-decision-procedure) and there is no variable speed
  ([Turn economy](STATS.md#turn-economy--1-action--1-turn)).

So the turns a melee creature spends walking are turns a bow spends shooting, and **the number of them
is set by the light radius** rather than by anything in the kits:

```
engagement_distance = min(light_radius, weapon.range)        // ENGAGE_REF = 4 †
free_shots          ≈ engagement_distance − creature.reach
```

**Measured, this is the largest single lever on class balance in the game** — a melee class's cost
climbs steadily with the radius while a ranged class's falls, because the turns one spends walking are
turns the other spends shooting ([the class pass](TECH.md#the-balance-harness)):

Scored against the roster that actually holds dlvl 26 — **not** against a melee-only pack, which is
the most ranged-favouring encounter the game can produce and is a yardstick rather than a population.
Two columns, because **two of the six classes cannot be scored by this model at all**:

| Engagement distance | Warrior + Paladin vs Mage + Priest | All six |
|---|:--:|:--:|
| 1 — already in melee | 0.63 — ranged is far *worse* | 0.97 |
| 3 | 0.90 | 1.39 |
| **4 — torch**, the shallowest rung there is | **1.28** | 1.99 |
| 6 — Lantern III | **1.99** — the peak | 3.22 |
| 9 — Magic Lamp | 1.37 | 2.33 |

**`ENGAGE_REF = 4` is the reference the balance pass scores at**, and parity falls just under it —
between 3 and 4 walk-steps, on the classes this model can measure. **Past the torch the ratio climbs**,
peaking near **2×** at radius 6 before falling back to **1.37×** at the Magic Lamp.

> **The peak sits at the ranged weapon's range, and that is the mechanism.** Engagement is
> `min(light_radius, weapon.range)`, so every extra tile of light buys a ranged kit another free shot
> **until the weapon runs out of reach** — the Mage and Priest carry a staff and a grand tome at range
> **6**, and 6 is exactly where the column peaks. Past it they have to close too, and the ratio falls
> back. Nothing flattens this except settings under which no weapon out-ranges the dimmest light.
>
> **This is deferred to the play pass, and the harness prints it rather than bounding it.** Three of
> the largest terms in the question are decisions a person makes and the model does not simulate:
> **kiting** (which AI.md calls a tool the player has — a ranged kit that steps back as it shoots keeps
> its window open for the whole fight, where this model credits it with the opening only), **breaking
> contact**, and **gap-closers as movement**. A bound on a quantity measured that partially would
> either be loose enough to catch nothing or fail forever at a number nobody can act on.
>
> **The two levers, measured, so the play pass does not have to re-derive them.** The biomes'
> [Ranged/Caster share](DUNGEON.md#per-biome-rosters) is the **weak** one: taking the Ruined Deeps from
> 44% to 69% shooters moves the peak only `2.03×` → `1.85×`. **Weapon range is the sharp one**,
> because it is what decides where the peak lands: implements at 6 → 5 → 4 move it `2.03×` → `1.67×`
> → `1.30×`. Range is not free to cut, though — a bow reaching no further than a torch shows cannot
> kite at all, which trades one player tool for another.
>
> **What the split into two columns settles is how *much* of the number is real.** Scored across all
> six classes the ratio peaks above `3×`; scored on the four the model can represent, at `2×`. The
> difference is entirely the harness's blind spot, so the left column is the only one asserted on.

**The left column is the honest one, and the gap between the columns is a measurement error rather
than a design finding.** The two classes it drops are the harness's own worst cases, failing in
*opposite* directions ([the class pass](TECH.md#the-balance-harness)):

- **Rogue** — the model never retreats, breaks contact or re-stealths, and that loop is most of what
  playing a Rogue *is* ([AWARE_MEMORY, then SEARCHING](AI.md#awareness--the-state-a-creature-is-in)).
  Its cost is stated everywhere as a **ceiling**, and it is roughly half the melee mean's mass.
- **Ranger** — **statuses are not simulated**, so its four control sources score as zero damage; and it
  is never hit at engagement distances at or above the torch, so it sits near-free and no statline
  change reaches it.

**The melee half has a blind spot too, and it cuts the other way.** The Warrior's
[Charge](ABILITIES.md#warrior--the-attrition-engine) is *"the engage a pure-melee kit otherwise lacks"* and the harness
scores it as damage-plus-control only — **its movement is not modelled**, so the Warrior's approach
cost above is an **over**-estimate in the same way the Rogue's is. The Paladin is the honest case:
**it has no gap-closer in its fifteen rows at all**, and walks the whole distance.

Three consequences worth holding on to:

- **The light ladder is a combat dial, not only an exploration one** — every rung buys the classes
  that fight at range a longer shooting window and the melee half nothing, up to the weapon's reach.
  That coupling is real and measured; what it is *worth* against a player who kites and breaks contact
  is what the play pass decides.
- **What the roster is made of moves the *level* of this, but barely moves its *slope*.** A melee-only
  pack measures `2.45×`; a Ranged pack `1.14×`; a Caster pack `0.91×`, which favours melee — a wide
  spread. Yet raising a real biome's [Ranged/Caster share](DUNGEON.md#per-biome-rosters) from 44% to 69%
  moves the peak only `2.03×` → `1.85×`, because the approach is only part of a fight and the
  shooters shoot the melee kit as well. **More shooters does not buy parity**, which is the opposite of
  what this doc assumed before it was measured.
- **The remaining uncertainty is the model's, not the design's.** Closing it means teaching the harness
  to simulate statuses and to model break-contact — a real addition to `encounter.js`, not a tuning
  pass. Until then, findings that lean on the Rogue or the Ranger are floors and ceilings, never
  estimates.

> **The size of this finding has been wrong twice, in the same way both times, and that is the lesson.**
> First it was scored against MOBS.md's **untagged standard block** — a yardstick for reading the `mlvl`
> curve, when **nothing in the bestiary ships untagged**. Corrected to a real roster, it was then scored
> across **all six classes**, two of which the model cannot represent. *A yardstick is not a population*,
> and **a population containing members you cannot measure is not a population either**. What survives
> both corrections is the table above: smaller than either bad measurement said, and not zero.

---

## The turn scheduler

```
take_turn(actor):
    tick_statuses(actor)                              // DoTs and expiry first — a DoT can kill here
    if actor.stunned or actor.paralyzed or actor.asleep:  return
    if actor.slowed and (turn_index is odd):              return       // acts every other turn

    actions ← 1 + (1 if actor.hasted else 0)
    for i in 1 … actions:
        if actor.reloading:  actor.reloading ← false; continue          // the recovery turn
        act(actor)
```

**One action is one turn, and exactly three things bend it**
([Turn economy](STATS.md#turn-economy--1-action--1-turn)):

| Effect | Does what | Sources |
|---|---|---|
| **Haste** | +1 action this turn | Rogue **Burst of Speed** · Warrior **Unstoppable** · **Haste potion** — and no others |
| **Slowed** | acts every other turn | the *Chilled/Slowed* status, or carrying over capacity |
| **Stunned / Paralyzed / Asleep** | skips the turn entirely | the harder end of the same axis |

**Haste does not stack — two actions is the ceiling.** A second source arriving while one is live
refreshes the duration instead of granting a third, which is the
[status refresh rule](#stacking) doing its ordinary job rather than a special case.

### Multi-turn actions

**Reload** and **channel** both span turns without ever breaking the one-attack-per-turn rule, and the
two interact with Haste in *opposite* ways — which is worth stating because both readings are defensible
until one is written down:

- **Reload fires now and recovers next turn.** A hasted crossbow user therefore **shoots and reloads in
  the same turn**, coming out even: the second action is consumed by the recovery, so Haste converts a
  crossbow from one-shot-every-other-turn into one-shot-every-turn. It does **not** grant two shots.
- **Channel repeats once per turn for as long as it is held**, costing its resource each turn. A hasted
  channel **ticks twice**, because each action independently re-triggers it — and this is the one place
  Haste and a channel multiply. It is the Warrior's Whirlwind under Unstoppable
  ([Warrior](ABILITIES.md#warrior--the-attrition-engine)), which is intended: the capstone's whole
  promise is that the attrition engine runs faster.
- **Slowed halves both**, by the same mechanism and with no separate rule.

> **The asymmetry is the design, not an oversight.** A reload is *recovery* — dead time that an extra
> action can pay off — while a channel is *output*, which an extra action multiplies. Reading them the
> same way either gives the crossbow two shots a turn (breaking one-attack-per-turn) or makes the
> Warrior capstone do nothing for the ability it was built around.

### Encumbrance, and the two summon caps

```
carry_capacity(STR) = CARRY_BASE + CARRY_PER_STR · STR             // 40 †, 0.505 †
overloaded          = (carried − armor_born_exempt) > capacity
can_summon(mine, on_field) = mine < SUMMON_CAP_EACH and on_field < SUMMON_CAP_GLOBAL   // 4 †, 12 †
```

| STR | 8 | 14 | 20 | 28 | 35 |
|---|:--:|:--:|:--:|:--:|:--:|
| **Capacity** | 32 | 56 | 80 | 112 | 136 |

**Overload is a *threshold*, not a curve**, and that is [STATS.md's](STATS.md#turn-economy--1-action--1-turn)
wording doing the work: *Slowed* applies "at **any** amount of overload, not only at severe", so there
is nothing to interpolate — one point over and you act every other turn. The **Dwarf's armor-born**
intrinsic subtracts worn-armour weight before the comparison ([Races](RACES-CLASSES.md#races)), which is
why it can wear plate unencumbered and still be [loud](#detection--stealth-against-perception).

**Two summon caps, because they guard different things** ([Summons & companions](COMBAT.md#summons--companions)):
the **per-summoner** cap keeps one creature from flooding the field, and the **global on-screen** cap is
the mobile-performance guard — it binds no matter whose summons they are.

### Dual-wield

The Rogue's off-hand strike is the only other source of an extra *attack*
([Dual-wield](EQUIPMENT.md#dual-wield--rogue-only)) and it resolves as a **second full
[attack pipeline](#attack-resolution--the-five-steps)** at `OFFHAND_MULT = 0.6 †` damage, rolling its own
hit and its own crit. A hasted, dual-wielding Rogue therefore lands **four** attacks in a turn — two
actions × two weapons — which is the intended ceiling and the reason
[Haste is capped at two actions](COMBAT.md#status-effects--their-saves).

---

## Constants

| Constant | Value | What it does |
|---|:--:|---|
| `K_CONTEST` | **3** † | Percentage points per point of offense−defense, in every contest |
| `P_MIN` / `P_MAX` | **5 / 95** † | The floor and ceiling no build escapes |
| `PROF` mastered / practised / untrained | **+4 / +1 / −4** † | Weapon proficiency tiers |
| `EVA_PER_DEX` | **0.0311** † | Evasion per point of DEX — held low so a gear-fed primary line cannot own the Defense ordering |
| `ACC_PER_STAT` | **0.059** † | Accuracy per point of the weapon's scaling stat |
| `POTENCY_PER_STAT` / `SAVE_PER_STAT` | **0.059 / 0.066** † | Status potency and save per point of the governing stat |
| `STEALTH_PER_DEX` | **0.0629** † | Stealth per point of DEX |
| `EVA_PER_MOBILITY` | **1** † | Evasion per point of role-budget Mobility off neutral |
| `DMG_PER_STAT` | **0.0886** † | Damage per point of the weapon's scaling stat |
| `CRIT_BASE` | **5** † | Base crit chance, in percent |
| `CRIT_PER_DEX` / `CRIT_PER_PERC` | **0.0629 / 0.5** † | Crit chance per point of DEX / per Perception |
| `CRIT_CAP` | **50** † | Crit chance ceiling |
| `CRIT_MULT` | **1.5** † | Crit damage multiplier, applied before resistance |
| `RESIST_MULT` / `VULN_MULT` | **0.5 / 1.5** † | The resist ladder |
| `ARMOR_FLAT` | **0.10** † | Flat damage subtracted per point of Armor |
| `ARMOR_SOFT` | **60** † | Armor at which percentage mitigation reaches 50% |
| `ARMOR_FLOOR` | **0.20** † | Floor on the flat step, as a fraction of the incoming hit |
| `ACID_PIERCE` | **0.60** † | Armor stripped by acid before mitigation |
| `THICK_HIDE` | **0.10** † | The Orc's flat layer against non-physical damage |
| `MIN_HIT` | **1** † | A landed hit always does at least this |
| `POTENCY_LEVEL` | **1.0** † | Save per level; Potency takes half of it |
| `DOT_PER_STACK` | **1.0** † | DoT damage multiplier per stack |
| `PERC_BASE` / `STEALTH_BASE` | **10 / 10** † | Detection contest baselines |
| `PERC_PER_LEVEL` | **0.5** † | Monster Perception per `mlvl` |
| `ARMOR_NOISE` | **2.0** † | Stealth lost per point of worn-armor weight — the dominant term |
| `LIGHT_NOISE_PER_RADIUS` | **0.75** † | Stealth lost per tile of the light radius you are running |
| `SENSE_BASE` | **6** † | Tiles either side senses the other at, before Perception &mdash; needs no light, does not permit targeting, and **gates whether the detection contest rolls at all** |
| `DISTANCE_FALLOFF` | **1.5** † | Perception lost per walk-step of separation |
| `ENGAGE_REF` | **4** † | The reference [engagement distance](#engagement-distance--the-dial-that-was-setting-melee-against-ranged) the balance pass scores at — the torch, the dimmest light in the game |
| `AWARE_MEMORY` | **10** † | Turns a creature stays aware after losing you |
| `OFFHAND_MULT` | **0.6** † | Rogue off-hand strike damage, as a fraction |
| `CARRY_BASE` / `CARRY_PER_STR` | **40 / 0.505** † | Carry capacity — over it is *Slowed* |
| `SUMMON_CAP_EACH` / `_GLOBAL` | **4 / 12** † | Simultaneous summons, per summoner and on screen |

---

## The self-check

Asserted by the [balance harness](TECH.md#the-balance-harness), in the same spirit as the generator's
[floor invariants](GENERATION.md#the-self-check). Each guards something that otherwise fails silently —
a fight that resolves, renders and plays wrong:

| Assertion | What its failure looks like without the check |
|---|---|
| Every contest output lands inside `[P_MIN, P_MAX]` | A build that literally cannot be hit, or cannot hit |
| No class is *pinned at* `P_MAX` by an ordinary mob of its own band | The floor and ceiling doing the opposite of their job — a class that cannot be missed |
| The class evasion spread fits inside half the contest's range | Evasion quietly becoming the largest defensive term and re-ordering Defense |
| Measured durability tracks the **Defense** axis, not **Mobility** | One role-budget axis funding another, which makes Σ = 12 meaningless |
| A resisted hit is never zero, and an immune hit always is | An "answer" that is not one, or an immunity that leaks |
| A crit is never worth *less* than `CRIT_MULT` after mitigation | A crit build that stops working exactly where it should pay off |
| Mitigation is monotonic in Armor, and never reaches 100% | Armor stacking into invulnerability at some unnoticed threshold |
| The percentage term at `ARMOR_SOFT` is exactly 50% | The soft-cap curve silently retuned by an unrelated edit |
| A status that is not save-contested never rolls a save | One ability priced against two defences |
| A refresh never shortens an existing status | Spamming the cheap application making things worse |
| Stacks never exceed `stack_cap` | Deep Wounds or Fan of Blades going exponential in a breeder room |
| The Will line never lands on a mindless creature | A 1-in-20 Sleep on a golem, from the 5% floor |
| A hasted channel ticks twice; a hasted reload still fires once | The Warrior capstone doing nothing, or the crossbow doubling |
| Worn-armor weight is the largest single term in the detection contest | The stated heavy-vs-light tradeoff quietly not existing |
| Detection uses walk distance, never straight-line | Being spotted through a wall |
| A creature outside its sense radius does not roll detection at all | `P_MIN` re-rolled every turn waking the whole floor, and `spawn_dormant` silently retired |
| Melee and ranged cost the same at `ENGAGE_REF` | The reference the whole class pass is scored at being the wrong place to stand |
| *(watched, not asserted)* how far a brighter light widens the ranged advantage — printed every run, peaking `1.99×` at radius 6 | Nothing, yet: it is [deferred to the play pass](#engagement-distance--the-dial-that-was-setting-melee-against-ranged), because kiting and break-contact are unmodelled and a bound on a half-measured quantity is theatre |

---

## Deferred — what the balance pass decides

The formulas above are the design. What is still open is genuinely not decidable on paper:

- **Every `†` constant**, as ever.
- **`weapon.dice` and `weapon.accuracy` per slot and variant** — the accuracy↔variance axis is
  [EQUIPMENT.md's](EQUIPMENT.md#damage-profile--accuracy-vs-variance) to fill, and this doc only says how
  the numbers are spent.
- **Per-ability `base`, `bonus`, `duration` and `stack_cap`** — 90 rows, and the last pass in the
  sequence, because a kit is tuned against monsters and gear rather than in a vacuum
  ([Next steps](ABILITIES.md#next-steps)).
- **A monster's `armor`, `evasion`, `save_bonus` and `percep`** — the statblock pass
  ([Mob scaling](MOBS.md#mob-scaling--mlvldepth)), denominated in `mlvl`.
- **`ARMOR_SOFT` against the armor values that actually ship.** It is written as a constant, but if
  endgame armor lands far from it the curve is in the wrong place — the two have to be set together.

One thing is parked rather than deferred: **partial resistance tiers**. A ladder finer than
resistant/immune/vulnerable was considered and left out; three tiers and a pierce term cover every case
the bestiary and the kits ask for, and a fourth rung would need authoring on all ten types × every
family.

## References
- [STATS.md](STATS.md) — the system this is the algorithm for ([pipeline](STATS.md#combat--damage-pipeline), [Defense](STATS.md#defense--armor-vs-evasion-and-the-stealth-cost-of-weight), [Turn economy](STATS.md#turn-economy--1-action--1-turn))
- [COMBAT.md](COMBAT.md) — the vocabulary it spends: [damage types](COMBAT.md#damage-types), [statuses and saves](COMBAT.md#status-effects--their-saves), [archetypes](COMBAT.md#behavior-archetypes)
- [PROGRESSION.md](PROGRESSION.md) — [`mlvl(depth)`](PROGRESSION.md#the-scaling-spine--mlvl-and-the-xp-curve), the level term every contest reads
- [EQUIPMENT.md](EQUIPMENT.md) — weapon dice, accuracy profiles, armor values, the Rogue's off-hand
- [ABILITIES.md](ABILITIES.md) — the kit rows that supply `base`, `duration` and the four stack rules
- [GENERATION.md](GENERATION.md) — the [notation](GENERATION.md#notation) and the self-check convention
