# Neomoria — Mobs (breadth pass)

The monster design at the **breadth** level: *which* creatures exist, grouped into threat
archetypes and depth bands. The **shared combat vocabulary** (damage types, resistances,
statuses, saves, behaviors) that both monsters and races/classes speak now lives in
[COMBAT.md](COMBAT.md); the roster below is tagged in its terms.

**Deliberately deferred** (per [Lineage](VISION.md#lineage--what-we-keep-from-umoria-and-where-we-diverge), [Open questions & deferred work](PLAN.md#open-questions--deferred-work)): exact stats (HP, damage, to-hit,
AC), drop tables, and spawn weights. Those wait for the player power curve (the classes pass
+ balance pass). This doc decides the *cast and its shape*, not its numbers.

Content is **DawnLike-driven** ([Art — DawnLike-derived only](DAWNLIKE.md#art--dawnlike-derived-only)): the tileset's creature families
([DAWNLIKE.md](DAWNLIKE.md)) are the scaffold. We keep Umoria's touchstones (floating-eye
gaze, breeders, molds, wraith drain, orc war-parties, the Balor) and *expand* where DawnLike
gives us more — a **dragon per damage type**, elemental hound packs, giant/troll/ogre/genie
tiers, a demon-lord pantheon and the Four Horsemen — drawing on DawnLike's ~630 **distinct**
creature sprites (real art per variant, not recolors of one base).

---

## Shared combat vocabulary → [COMBAT.md](COMBAT.md)

The **shared combat vocabulary** — damage types & resistances, status effects **and the save
that resists each**, behavior archetypes, and the summon/companion rules — has **graduated to
its own doc, [COMBAT.md](COMBAT.md)**, so monsters and player races/classes read from one
authority (this was flagged for extraction when the classes were written).

Quick index of what moved:
- **Damage types** (Physical/Fire/Cold/Lightning/Acid/Poison/Necrotic/Radiant/Arcane/Psychic) →
  [Damage types](COMBAT.md#damage-types). Player resistances come from race + temporary effects, never gear.
- **Status effects + their saves** (poisoned, bleeding, held vs paralyzed, blinded, charmed,
  drained, cursed, …) → [Status effects & their saves](COMBAT.md#status-effects--their-saves), with the definitive status→save table.
- **Damage resistance vs status-effect saves** (two independent axes) → [Damage resistance and status-effect saves are two independent axes](COMBAT.md#damage-resistance-and-status-effect-saves-are-two-independent-axes).
- **Behavior archetypes** (Brute/Skirmisher/Pack/Caster/Summoner/Breeder/…) →
  [Behavior archetypes](COMBAT.md#behavior-archetypes) — the tags used on every creature in [the roster](#the-roster-by-dawnlike-family) below.
- **Saves** (Fortitude/Reflex/Will) → [Saves](COMBAT.md#saves--fortitude--reflex--will).
- **Summons & companions** (no XP/loot from adds, hard caps, despawn-with-summoner) →
  [Summons & companions](COMBAT.md#summons--companions).

The roster below ([Depth bands](#depth-bands)–[What this pass expands beyond Umoria](#what-this-pass-expands-beyond-umoria)) speaks this vocabulary — every damage type, status, and archetype
tag it uses is defined in [COMBAT.md](COMBAT.md).

---

## Depth bands

Neomoria keeps Umoria's **deep single dungeon** shape: **50 levels**, Balor recurring past
DL49. The authoritative band table — level ranges and the character of threats per band — is
**[Depth & bands](PROGRESSION.md#depth--bands-50-levels)**; in this pass creatures are placed by *band*, not exact
level. The four bands (plus the boss) are the placement axis:

- **I — Upper Mines** · **II — Deep Mines** · **III — The Deeps** · **IV — The Descent**
- **Boss** — the **Balor**, recurring past DL49 ([The roster](#the-roster-by-dawnlike-family))

> **No harsh edges — threats ramp, they don't cliff.** Placement above is *by band*, but bands are
> only the **coarse** grouping; the finer, soft-edged **biome ladder** is what a player actually
> descends through, and it avoids type/status walls at the seams. Three coupled rules do it —
> **overlapping biomes**, **one new damage-type/status at a time**, and **telegraphed first contact**
> (weakened tutorial variants) — with softening as the *ramp*, not a guaranteed counter (answers are
> race/class + consumable stopgaps; coverage is deliberately incomplete). Elemental damage arrives
> early (**band II**, ~DL11–18 — [Depth & bands](PROGRESSION.md#depth--bands-50-levels)), not held to the deeps. The full rule and the
> first-seen-depth ledger are the authority in
> [DUNGEON.md](DUNGEON.md#no-harsh-edges--the-threat-introduction-rule); exact depths/frequencies are
> **balance-pass** numbers ([Next steps](#next-steps-after-this-pass)).

---

## Statblocks — what an `mlvl` buys

> **This section pins numbers, on the same terms [GENERATION.md](GENERATION.md) does.** Every constant
> carries a **starting value marked `†`** — the value the balance pass overwrites. The **formulas are
> the decision; the table is scaffolding.** Notation is
> [GENERATION.md's](GENERATION.md#notation); every assertion is checked by the
> [balance harness](TECH.md#the-balance-harness).

**A creature's identity is its row in [the roster](#the-roster-by-dawnlike-family); every one of its
numbers is `mlvl(depth)` through an archetype multiplier.** No creature carries a hand-authored
statline, which is what lets a 476-strong bestiary
([Sprite-role map](#sprite-role-map-tile-bindings)) be balanced by tuning fifteen constants instead of
fifteen hundred numbers.

### The base block

```
hp       = HP_BASE   + HP_PER_LEVEL   · mlvl        // HP_BASE = 6 †,  HP_PER_LEVEL = 2.3 †
damage   = DMG_BASE  + DMG_PER_LEVEL  · mlvl        // DMG_BASE = 1.5 †, DMG_PER_LEVEL = 0.6 †
accuracy = ACC_BASE  + ACC_PER_LEVEL  · mlvl        // ACC_BASE = 0 †,  ACC_PER_LEVEL = 0.35 †
armor    =             ARMOR_PER_LEVEL · mlvl       // ARMOR_PER_LEVEL = 0.7 †
evasion  = EVA_BASE  + EVA_PER_LEVEL  · mlvl        // EVA_BASE = 0 †,  EVA_PER_LEVEL = 0.15 †
save     = SAVE_BASE + mlvl · POTENCY_LEVEL         // SAVE_BASE = 1 †
percep   = PERC_BASE + archetype.percep             // PERC_BASE = 0 †
```

**Every one of these is *linear* in `mlvl`, and that is forced rather than chosen.** The XP curve's
`XP_KILL_EXP = 2` was derived from the claim that a mob's HP and damage both scale linearly, making its
threat — and so its worth — quadratic ([The XP curve](PROGRESSION.md#the-xp-curve)). Make either
superlinear and the XP exponent upstream is wrong. The harness asserts the linearity for that reason.

`save` uses the same shape as any defender in a contest
([Landing one](RESOLUTION.md#landing-one--potency-against-save)); `SAVE_BASE = 1` is what a creature
would have from holding a save stat at 12, so a monster needs no stat block behind its saves.

| Depth | `mlvl` | HP | Damage | Accuracy | Armor | Evasion | Save |
|---|:--:|:--:|:--:|:--:|:--:|:--:|:--:|
| dlvl 1 | 1 | 8 | 2.1 | 0.4 | 0.7 | 0.2 | 2 |
| dlvl 5 | 10 | 29 | 7.5 | 3.5 | 7.0 | 1.5 | 11 |
| dlvl 11 | 15 | 41 | 10.5 | 5.3 | 10.5 | 2.3 | 16 |
| dlvl 20 | 20 | 52 | 13.5 | 7.0 | 14.0 | 3.0 | 21 |
| dlvl 26 | 23 | 59 | 15.3 | 8.0 | 16.1 | 3.5 | 24 |
| dlvl 35 | 27 | 68 | 17.7 | 9.5 | 18.9 | 4.1 | 28 |
| dlvl 41 | 29 | 73 | 18.9 | 10.1 | 20.3 | 4.4 | 30 |
| dlvl 50 | 30 | 75 | 19.5 | 10.5 | 21.0 | 4.5 | 31 |

### The archetype multipliers

Each [behavior archetype](COMBAT.md#behavior-archetypes) is a set of multipliers on that base block,
plus a pack range and an XP multiplier. **A creature may carry more than one tag** — the roster tags
several as e.g. Skirmisher/Brute — and multipliers **compose by product**, so a Skirmisher Brute is
tougher than a Skirmisher and less tough than a Brute. **Not every pair is legal**, and the one rule
governing that is below the table.

| Archetype | HP | Dmg | Armor | Eva | Pack | XP | Percep |
|---|:--:|:--:|:--:|:--:|:--:|:--:|:--:|
| **Brute** | ×1.6 | ×1.3 | ×1.2 | ×0.5 | 1–2 | ×1 | 0 |
| **Skirmisher** | ×0.7 | ×0.9 | ×0.7 | ×1.8 | 1–3 | ×1 | +2 |
| **Pack** | ×0.7 | ×0.8 | ×1.0 | ×1.1 | **3–6** | ×1 | +1 |
| **Ranged** | ×0.8 | ×1.0 | ×0.8 | ×1.0 | 1–3 | ×1 | +2 |
| **Caster** | ×0.7 | ×1.2 | ×0.7 | ×1.0 | 1–2 | ×1.2 | +1 |
| **Summoner** | ×0.8 | ×0.7 | ×0.9 | ×1.0 | 1 | ×1.5 | +1 |
| **Breeder** | ×0.5 | ×0.6 | ×0.8 | ×1.0 | 2–4 | ×1 | −1 |
| **Stationary** | ×1.4 | ×1.2 | ×1.3 | **×0** | 1–2 | ×1 | −2 |
| **Ambusher** | ×1.0 | ×1.5 | ×1.1 | ×0.8 | 1 | ×1.2 | +3 |
| **Drainer** | ×0.9 | ×0.9 | ×0.9 | ×1.2 | 1–2 | ×1.2 | +1 |
| **Thief** | ×0.6 | ×0.5 | ×0.8 | ×1.6 | 1–2 | ×0.8 | +2 |
| **Swarm** | ×0.4 | ×0.5 | ×0.6 | ×1.3 | **5–10** | ×0.5 | 0 |
| **Passive** | ×0.8 | ×0.3 | ×0.8 | ×1.0 | 1–3 | ×0.5 | −1 |
| **Boss/Unique** | **×14** | ×0.9 | ×1.5 | ×1.0 | 1 | ×10 | +4 |

> **Composition has one rule, and it exists because two of the columns are not statline at all.**
> Multipliers compose by product, which is correct for anything that is genuinely a *statline* lean.
> But **`Pack` and `Swarm` change how many arrive**, and **`Ranged` and `Caster` change whether they
> have to arrive at all** — a creature with reach never spends the turns crossing the room that
> [the decision procedure](AI.md#the-decision-procedure) makes every melee creature spend. Neither of
> those is in any multiplier, so composing them with **`Brute` — the bulk tag, priced against one or
> two of them walking into reach** — charges for none of what it adds. Therefore:
>
> **`Brute` does not compose with `Pack`, `Swarm`, `Ranged` or `Caster`. A creature is bulky, or it is
> numerous, or it has reach — it picks one.**
>
> **Nor with `Stationary`, and that half is a different argument.** The four above are barred because
> they add something no multiplier prices. `Stationary` is barred because it prices the *same* thing
> twice: both are **bulk** tags — `Brute` is ×1.6 HP / ×1.2 armor, `Stationary` ×1.4 / ×1.3 — so
> composed they give **×2.24 HP and ×1.56 armor**, which is boss-adjacent on a band-I floor. Measured,
> the one row that did it (`Slugs / snails`) cost **70%** of a character's Health at dlvl 7 against
> 43% for the next-worst thing in its biome, and it was the single largest term in the band I → band
> II difficulty cliff. **Bulk does not stack with bulk.**
>
> This is not a tidy-up. Measured, the two pairs that broke it were the **two most dangerous rows in
> the game**: a `Pack`+`Brute` orc war-party cost **137%** of a band-II character's Health against
> 46–61% for every other row on its layer, and the `Ranged`+`Brute` dragon was lethal to three of the
> six kits for thirty floors ([the biome pass](TECH.md#the-balance-harness)). Splitting them puts both
> back inside the band. The rows this rebinds are listed with their families below — an orc war-party
> is `Pack` and its **orc-king** is the `Brute`, which is what the roster already says it is.

Four of these carry a design promise rather than a flavour, and are worth reading closely:

- **Stationary evasion is exactly zero**, not merely low. A mold cannot dodge, and expressing that as a
  multiplier of 0 rather than a small number means the [95% hit ceiling](RESOLUTION.md#the-contest--one-shape-three-uses)
  is the only thing between you and a guaranteed hit — which is the correct feel for attacking a wall.
- **Pack and Swarm pay for their numbers in the block.** A Swarm creature is at 0.4 HP and 0.5 damage
  precisely because five to ten of them arrive at once; the *encounter* is the balanced unit, not the
  creature. This is what stops [`n_spawns`](GENERATION.md#the-spawn-budget) counting encounters and
  meaning creatures.
- **Ambusher buys damage, not durability** (×1.5 damage, ×1.0 HP). An ambush is an opening burst you
  walked into, not a tougher fight — and its Perception +3 is what makes it an ambush rather than
  something you saw first.
  - **Its ×1.5 is only paid if it opens inside [`AMBUSH_TRIGGER`](AI.md#constants), and that coupling
    lives in two docs.** Every other creature spends turns crossing the room
    ([the decision procedure](AI.md#the-decision-procedure)), and a creature that has to walk at you
    has already given you its opening burst for free. Scored at an ordinary
    [engagement distance](RESOLUTION.md#engagement-distance--the-dial-that-was-setting-melee-against-ranged)
    the Ambusher measured as the **third-least dangerous archetype in the table** — 8% of a
    character's Health against a Caster's 50% — and at its own trigger distance it more than doubles,
    to 19%. **The statblock cannot express this**, because reach is behaviour and this table is
    numbers; so it is stated here, and the harness scores Ambushers at `AMBUSH_TRIGGER` rather than at
    the light radius.
- **Boss/Unique is deep HP and *below-average* damage**, ×14 and ×0.9, which reads backwards until you
  see who it has to be survivable for. A boss's threat has to come from **length**, because damage
  scaled to challenge a plated Warrior kills a Mage in six turns — and the Mage is a class that must be
  able to finish the game. Length is a threat every class experiences the same way; burst is not. The
  numbers come straight out of [the Balor scoring](#the-balor-scored-against-all-six-kits).

  > **The HP multiplier is the dial that answers a stronger character, and it is the only one that
  > should be.** Every time the player's endgame statline has moved — a deeper growth column, a bigger
  > gear line — the fix here has been **length**, never damage. A boss tuned to threaten plate by
  > hitting harder kills a Mage before its rotation finishes; a boss tuned by hitting *longer* costs
  > every class the same number of turns to out-trade. That is why this row's damage sits **below** the
  > roster average while its Health sits an order of magnitude above it.
- **There is no speed multiplier, and there cannot be one.** COMBAT.md describes the Brute as
  "slow-ish" and the Skirmisher as "fast", but there is **no variable-speed energy race**
  ([Turn economy](STATS.md#turn-economy--1-action--1-turn)) — every actor takes one action per turn.
  Those words are **statblock shape and movement behaviour**, not tempo: a Brute is durable and cannot
  dodge (×1.6 HP, ×0.5 evasion) and marches straight in; a Skirmisher is evasive and fragile (×0.7 HP,
  ×1.8 evasion) and does not. Giving either a standing tempo edge would reintroduce the energy race by
  the back door, which is why the AI pass owns the *approach* and this table owns the *numbers*.

### XP, and the rule that stops every farm

`xp_award` from [the scaling spine](PROGRESSION.md#the-xp-curve) is multiplied by the archetype's
column above. Two multipliers are doing exploit-prevention rather than flavour: **Swarm ×0.5**, so
clearing a swarm is not worth more than the brute beside it merely for having more bodies, and
**Passive ×0.5**, so townsfolk and herbivores are not an XP source worth walking back for.

> **The no-reward rule generalises, and it should.** [Summons & companions](COMBAT.md#summons--companions)
> already says a summoned creature yields **no XP and no loot**. A **Breeder's offspring** are the same
> exploit wearing a different hat — a creature that multiplies is an infinite XP source if each copy
> pays out. So the rule is stated once, on the general fact rather than on the mechanic:
>
> **A creature the generator did not place is worth no XP and no loot.**
>
> That covers summoned adds and bred offspring in one sentence, needs no per-archetype exception, and
> leaves the Ranger's companion untouched — the player still earns normally for kills it lands, because
> the rule is about what *died*, not about what killed it.

### The telegraph — what `WEAKENED` multiplies

[GENERATION.md](GENERATION.md#the-telegraph-rule-made-mechanical) flags a first-contact creature
`WEAKENED` and describes it as "short duration, low save-DC". Concretely:

```
WEAKENED:  hp × 0.6 †,  damage × 0.6 †,  potency − 4 †
```

The **potency** term is the point of it. A tutorial variant exists so the *first* time a status lands on
you it is survivable and legible ([the threat-introduction rule](DUNGEON.md#no-harsh-edges--the-threat-introduction-rule));
cutting only its HP would teach you nothing about the status.

### Constants

| Constant | Value | Constant | Value |
|---|:--:|---|:--:|
| `HP_BASE` / `HP_PER_LEVEL` | **6 / 2.3** † | `DMG_BASE` / `DMG_PER_LEVEL` | **1.5 / 0.6** † |
| `ACC_BASE` / `ACC_PER_LEVEL` | **0 / 0.35** † | `ARMOR_PER_LEVEL` | **0.7** † |
| `EVA_BASE` / `EVA_PER_LEVEL` | **0 / 0.15** † | `SAVE_BASE` | **1** † |
| `PERC_BASE` | **0** † | `WEAKENED` hp / dmg / potency | **×0.6 / ×0.6 / −4** † |

### The self-check

| Assertion | What its failure looks like without the check |
|---|---|
| HP and damage are linear in `mlvl` | The XP curve's exponent silently wrong, and the whole levelling rate with it |
| A standard mob dies in **1–6** player turns at every band | Fights that are trivial at one depth and a slog at another |
| A standard mob needs **5+** turns to kill anyone, one-on-one | A single wandering monster being a credible death |
| Time-to-kill does not drift more than **2.5×** across the descent | Combat pacing quietly changing character between bands |
| Archetype pack sizes average near `PACK_MEAN` | The generator's spawn budget meaning something other than it says |
| The Balor is the longest fight in the game | An anticlimactic end boss |
| The raw Balor trade sits between **0.7× and 1.4×** | A last fight decided by arithmetic rather than by your kit |

### The Balor, scored against all six kits

**The last fight is scored on a different standard from everything else, and the rule comes from
[ABILITIES.md](ABILITIES.md#next-steps): *tune the Balor's own numbers to the kits, never the kits to
the Balor.*** That is now done rather than deferred — the harness plays the fight out turn by turn,
each class running its own [magnitudes](ABILITIES.md#magnitudes--what-every-row-actually-costs-and-does)
at clvl 30 against the real [resolution pipeline](RESOLUTION.md#attack-resolution--the-five-steps).

**The Balor: 1,050 HP, 17.6 damage, Armor 31.5** — and, as a Demon, **resistant to fire and vulnerable
to radiant** ([Demons](#demons--demon)).

| Class | Turns | Potions | Rotation |
|---|:--:|:--:|---|
| **Warrior** | 13 | 0 | Power Attack ×11, Mortal Strike ×2 |
| **Ranger** | 18 | 0 | Marked Shot ×18 |
| **Paladin** | 18 | 0 | Smite ×11, Rebuke ×4, Consecrate ×2 |
| **Rogue** | 20 | 0 | Backstab ×8, Smoke Bomb ×5, Envenom ×3 |
| **Mage** | 21 | **1** | Frost Bolt ×12, Cone of Cold ×5, Poison Cloud ×3 |
| **Priest** | 23 | 0 | Turn Undead ×6, Holy Nova ×4, Searing Judgment ×3 |

**All six close it**, at 13–23 turns against 2.3–3.5 for a standard mob — so it is unambiguously the
longest fight in the game without being a wall for anyone.

**Trading raw blows, a clvl-30 Warrior kills it in ~36 turns and dies in ~46 — a ratio of 0.79.** That
is the number the Health multiplier is set against: close enough that the fight is genuinely decided by
the kit rather than by the statline, which is what the table above is showing.

**The sorting ABILITIES.md predicted is confirmed, and it is now a number instead of a worry:**

- **Radiant is doubled**, so the Paladin and Priest fight the Demon with their whole kit and spend no
  potions at all — the only two classes of which that is true alongside the martials.
- **Fire is halved**, so the **Mage fights on cold and poison and never casts its own element** — its
  Fire capstone is the worst button it owns here. It pays **1 potion**, more than any other class,
  which is exactly the cost the type chart was always going to impose.
- **Stealth openers are denied** by a boss that has already noticed you — so the Rogue's answer is the
  **stealth re-entry loop** (Smoke Bomb / Cloak / Vanish → Backstab), not its openers. It works, and it
  is the most button-dense rotation in the table.

> **Two things the scoring assumes, and they cut in the Mage's favour.** It allows a stock of **Greater
> healing potions**, because consumables are a core system and hoarding them for the last room is
> correct play — the Mage has no heal in its kit at all. And it has **no positions**, so the Mage pays
> in potions for a defence it would rather *walk*: Blink and Teleport are its mitigation
> ([Mage](ABILITIES.md#mage--elemental-artillery--control)). Its 1 potion is therefore a **ceiling on
> the cost**, not an estimate of it.

### What survivability actually measures

The harness runs both directions of a fight through the real
[resolution pipeline](RESOLUTION.md#attack-resolution--the-five-steps) at each band, and the result is
the pass's main finding: **a standard mob dies in 2.3–3.5 turns from Band I to Band IV** — a 1.55× spread
across fifty floors — while a Warrior survives 26–38 turns against one and a Mage 8–16.

Three things about how it is measured matter more than the numbers:

- **It is run at the *arrival* clvl, never the nominal `mlvl`.** A player walks onto a floor holding
  what they left the floor above with, about two levels under the curve
  ([the arrival gap](PROGRESSION.md#mlvldepth--and-why-it-is-a-square-root)). Scoring at the nominal
  number flatters every fight by exactly the levels it has not paid out yet.
- **The pack column is where the danger actually is.** The same Mage that survives a lone mob for eight
  turns survives **four** of them for 2.1 — which is the whole reason the
  [surrounded-makes-you-stronger loops](ABILITIES.md#survival-that-scales-with-enemy-count--the-shared-hazard)
  are watched as carefully as they are, and why Band I breeders are a real threat to a Paladin with no
  splash until clvl 16.
- **The player's weapon dice are the load-bearing assumption, and they do not exist yet.** They live in
  the harness as a provisional profile until [EQUIPMENT.md](EQUIPMENT.md#damage-profile--accuracy-vs-variance)
  sets them. `ARMOR_PER_LEVEL` was cut by nearly half during this pass purely to hold the time-to-kill
  band, so **the mob armor constant and the weapon table have to be set together** — the same coupling
  [`ARMOR_SOFT` already carries](RESOLUTION.md#deferred--what-the-balance-pass-decides).

---

## The roster (by DawnLike family)

Each family maps to a DawnLike character sheet (see DAWNLIKE.md). Representative creatures
listed with **archetype**, **damage/resist theme**, and **band**. Ranks and elemental variants come
from **distinct sprites**, not tints — the creature sheets spend their columns on separate species
([Design implications](DAWNLIKE.md#design-implications-for-neomoria) #2), so every mob is `as-is`
([Sprite-role map](#sprite-role-map-tile-bindings)).

> **This is the *available roster* (the menu) — the single source of truth for what each creature
> *is*** (archetype, damage/theme, band). *Which* of this cast is **placed** into the dungeon —
> biome + ~DL window + which **type / status effect** it introduces — is the **spawn placement** in [DUNGEON.md](DUNGEON.md),
> which references creatures here rather than re-describing them. Spawn *weights/numbers* remain the
> [Next steps](#next-steps-after-this-pass) pass. So: **MOBS = available, DUNGEON = picked-so-far.**

### Mob scaling — `mlvl(depth)`

**A mob's numbers come from `mlvl(depth)`, its identity from the row in the tables below.** `mlvl` is the
depth→power index defined in [Character leveling](PROGRESSION.md#character-leveling): it tracks the
**clvl a player is *expected* to hold at that depth**, so it runs **1–30** like clvl and iLvl. HP, damage
and to-hit come from `mlvl`; nothing in this doc's roster carries a number.

This is why the roster tables list **archetype, damage/theme and band** and nothing else — those are the
things `mlvl` can't supply. Two consequences shape how to read them:

- **The same creature is genuinely harder deeper in its own window.** A naga at DL12 and DL26 are one
  roster entry at two `mlvl`s — which is exactly what the
  [young & adult stages](#young--adult-stages--one-mob-two-sprites) make visible.
- **Difficulty is one dial, shared with loot.** `iLvl = clamp(mlvl(depth) + variance, 1, 30)`
  ([Item Level](EQUIPMENT.md#item-level-ilvl)), so threat and reward move together by construction rather
  than needing to be balanced against each other.

**`mlvl` scales a mob; it doesn't decide which mobs you meet.** Variety across the descent comes from
**placement** — each biome's signature roster cross-fades in and tapers out over its depth window
([DUNGEON.md](DUNGEON.md#no-harsh-edges--the-threat-introduction-rule)). That is also what keeps scaling
from flattening the bestiary: a band-I creature's frequency has tapered to nothing long before the deep
floors, so there is no such thing as a deep rat to scale. **Bands and biomes are the primary variety
engine; the young/adult sprites are a read-out on top of it, not a substitute for it.**

The `mlvl` **curve itself** — the actual HP/damage/to-hit numbers per level, and the archetype
multipliers on top of them — is [Statblocks](#statblocks--what-an-mlvl-buys).

### Vermin — `Rodent` + `Pest`
Early-game fodder, disease and poison, the classic **breeders**.
| Creature | Archetype | Damage / theme | Band |
|----------|-----------|----------------|------|
| Rats, mice | Breeder, Swarm | Physical; disease | I |
| Rabbits, squirrels | Passive/Swarm | — | I |
| Moles | Brute (small) | Physical (burrow flavor) | I |
| Giant ants | Pack | Physical | I–II |
| Giant bees / wasps | Ranged, Swarm | Poison sting | I–II |
| Spiders | Skirmisher | Poison; *entangle* (web) | I–III |
| Scorpions | Brute (small) | Poison | II |
| Killer beetles | Brute | Physical (armored) | II–III |
| Centipedes | Skirmisher | Poison | I–II |
| Lice / fleas | Breeder, Swarm | Physical; disease | I |
| Worms / worm masses | Breeder | Physical / acid / poison (distinct sprites) | I–III |
| Slugs / snails | Stationary | Acid | I–II |
| Lightning bugs (arc/grid/spark-bug) | Swarm | **Lightning** (minor) | II |
| Spitting beetle · assassin bug | Ranged | Acid spit / poison | II–III |
| Phase spider | Skirmisher (blink) | Poison; teleports | III |
| Shelob · scorpius | Brute (boss) | Poison | III–IV |
| Locust | Swarm | Physical (devouring swarm) | I–II |
| Rust-monster · disintegrator | Skirmisher | Acid (armor-shred flavor) | II |
| Wererat *(lycanthrope)* | Skirmisher | Physical; disease | I–II |

### Oozes — `Slime`
Slow **stationary/creeping** blobs; acid shreds **Armor** ([Defense](STATS.md#defense--armor-vs-evasion-and-the-stealth-cost-of-weight)) rather than corroding gear — there's no durability system; some engulf. (The **molds** — brown/green/red/yellow/lichen/violet-fungus — live on this sheet too, filed under Fungal below.)
| Creature | Archetype | Damage / theme | Band |
|----------|-----------|----------------|------|
| Slimes / jellies | Stationary | Acid / poison (distinct color sprites) | I–III |
| Oozes | Stationary | Acid | II–III |
| Puddings | Breeder(split on hit) | Acid | III |
| Gelatinous cube | Brute | Acid; *paralyze/engulf* | III |

### Fungal — `Plant` (+ molds on `Slime`)
**Stationary** hazards; spores cause status; a couple of mobile plant-brutes. `Plant` also carries
a full **elemental-fern life-cycle** (spore → sprout → adult) that doubles as a slow breeder.
| Creature | Archetype | Damage / theme | Band |
|----------|-----------|----------------|------|
| Molds *(on `Slime`)* | Stationary | Poison spore; *confused* | I–III |
| Mushroom patches · shrieker | Stationary, Breeder | Poison/confusion spores; shrieker *alarms* | I–II |
| Carnivorous flowers · devil-snare | Stationary | *Entangle* + physical | II |
| Elemental ferns (arctic/blazing/swamp/dungeon) | Stationary, Breeder | Cold/Fire/Poison by species; grow spore→sprout→adult | II–III |
| Treants / shamblers | Brute | Physical (high HP); vuln **fire** | III |
| Demon-tree · evil-tree (corrupted treants) | Brute (boss) | Physical + necrotic/fire | III–IV |

### Beasts — `Quadraped` + `Cat` + `Dog`
Natural fauna: chargers, pouncers, and **pack hunters** (incl. **elemental hounds** — fire/frost
and shock all have dedicated sprites). A light **lycanthrope** thread runs cross-band.
| Creature | Archetype | Damage / theme | Band |
|----------|-----------|----------------|------|
| Jackals, coyotes, dingoes | Pack | Physical | I |
| Wolves, wargs | Pack | Physical | II |
| Hounds | Pack | Physical | II–III |
| **Elemental hounds** — hell-hound (fire) · winter-wolf (cold) · cogdog (shock) | Pack | Fire/Cold/Lightning | II–III |
| Cerberus (deep hell-hound boss) | Brute (boss) | Fire | III–IV |
| Foxes | Skirmisher/Pack | Physical | I–II |
| Cats → bobcat/lynx/panther/tiger/lion | Skirmisher (pounce) | Physical; *bleeding* (rend) | I–III |
| Were-beasts (wolf/jackal/cat/tiger) *(lycanthrope)* | Skirmisher/Brute | Physical; disease | II–III |
| Boars, bulls | Pack (charge) | Physical; *bleeding* (gore) | II–III |
| Megafauna (mastodon, mumak, baluchitherium, titanothere) | Brute (charge) | Physical (heavy) | III–IV |
| Unicorns (black = corrupt) · leocrotta · wumpus | Skirmisher/Brute | Physical; unicorn horn | II–IV |
| Bears *(→ `Misc` owlbear — no bear sprite)* | Brute | Physical | II |
| Deer, cattle, horses, camels | Passive | — | I–II |

### Birds — `Avian`
Flying, **erratic** movers; some innately **hasted** (an extra action — [Status effects & their saves](COMBAT.md#status-effects--their-saves) /
[Turn economy](STATS.md#turn-economy--1-action--1-turn)), with a marquee flyer in the gryphon.
| Creature | Archetype | Damage / theme | Band |
|----------|-----------|----------------|------|
| Hawks / eagles / falcons | Skirmisher | Physical | I–II |
| Ravens / crows *(no corvid sprite → substitute)* | Thief | Physical (steals) | I–II |
| Bats | Skirmisher (erratic) | Physical; some disease/drain | I–II |
| Vampire-bat · werebat | Skirmisher (erratic) | Necrotic drain / disease | II–III |
| Owls | Skirmisher | Physical | I–II |
| **Gryphons** (+ snow-griffon) | Brute (flying) | Physical | II–III |
| **Phoenix** (boss bird) | Brute (flying) | **Fire** + Radiant; reignites | IV |
| Arctic birds (snowy-owl, arctic-tern) | Skirmisher | Physical *(frozen pocket)* | III |

### Reptiles & Dragons — `Reptile`
Serpents, lizards, and the star asset: **one dragon per [COMBAT.md](COMBAT.md) damage type** —
each a **distinct DawnLike drake/wyrm sprite** (not a recolor), with a **young and an adult sprite**
(no ancient tier). A dragon is **one mob, not two**: the young sprite renders shallow and the adult
deep, the same [young & adult stage](#young--adult-stages--one-mob-two-sprites) model the rest of the
bestiary uses. Dragons aren't tied to one biome — they're a **cross-band smear**, young ~DL 11–33 and
adult ~DL 33–50 with the crossover band around **~DL 30–35** ([DUNGEON.md](DUNGEON.md)).
| Creature | Archetype | Damage / theme | Band |
|----------|-----------|----------------|------|
| Snakes | Skirmisher | Poison | I–II |
| Lizards / salamanders | Skirmisher | Physical / **fire** (salamander) | I–II |
| Frogs / toads | Skirmisher (leap) | Physical / poison | I |
| Crocodiles | Brute | Physical | II |
| Turtles | Brute (tanky, high AC) | Physical | II |
| **Nagas** (black/golden/guardian/red/white) | Caster *(the guardian-naga rank is the Brute)* | Poison / physical; some cast | II–III |
| **Cockatrice · pyrolisk** | Skirmisher (gaze) | Petrify gaze · fire gaze | II–III |
| **Dragons** (one per damage type) | Ranged (breath); **+ Caster once adult** | its type — young is the telegraphed weak breath, adult is stronger and **resists its own type** | II–IV |

**The 10-dragon roster (by damage type):** Fire · Cold · Lightning · Acid · Poison · Necrotic ·
Radiant *(rare — radiant is normally player-side)* — plus a **Physical** bracket of three combat
roles: `physical-dragon-balanced` (brute), `-offense` (glass-cannon), `-defensive` (tanky). Each is
**one roster entry with a young and an adult sprite**, used **as-is** —
so 10 mobs off 20 sprites, not 20 mobs. Cold-dragon also seeds the Crypts' [frozen pocket](DUNGEON.md);
necrotic-dragon overlaps the Crypts thematically. Arcane & Psychic have **no** dragon (owned by
mage-casters / aberrations); the unmapped drakes (firedrake, sanddrake, glendrake, icewyrm,
wyvern) are **shelved**.

### Aquatic — `Aquatic`
Water-level flavor; the signature family of the **Flooded Deeps** branch ([DUNGEON.md](DUNGEON.md)).
(Frogs live on this sheet, not `Reptile`; snails live on `Pest`, not here.)
| Creature | Archetype | Damage / theme | Band |
|----------|-----------|----------------|------|
| Fish / sharks (barracuda, piranha, stonefish, great-white, tiger) | Skirmisher/Brute | Physical | I–III |
| Electric eels | Ranged | **Lightning** | II |
| Octopus / squid · **kraken** (boss) | Brute (grab) | Physical; *held* | II–III |
| Jellyfish · man-o-war | Stationary/drift | Poison; *paralyze* | II |
| Leech | Skirmisher | Necrotic drain | II–III |
| Lobster | Brute | Physical | II |
| Bobbit-worm | Ambusher | Physical (burst) | II–III |
| Water-nymphs (river/sea/bog) | Caster | Charm / cold | II–III |

### People & Humanoids — `Humanoid`
The widest family — carries every archetype; classic Umoria orc/kobold/person threats.
| Creature | Archetype | Damage / theme | Band |
|----------|-----------|----------------|------|
| Townsfolk — farmers, civilians, beggars/drunkards | Passive | — flavor/NPCs; harmless town ambiance | town |
| Petty thieves *(parked)* | Thief | **Pickpocket gold**, then flee; drop the stolen gold on death (recoverable) — **parked with day/night** ([Utilities](TOWN.md#utilities)) | town |
| Kobolds *(on `Misc`)* | Pack (weak) | Physical | I |
| Goblins / hobgoblins · bugbears | Pack | Physical | I–II |
| Orcs / uruks / olog-hai (war-parties) | Pack | Physical | II |
| **Orc-king · orc-shaman** (war-party leaders) | Brute / Caster | Physical | II |
| Guards / soldiers / knights | Brute | Physical | II–III |
| Brigands | Pack | Physical | I–II |
| Cutpurses | Thief | Physical (steals) | I–II |
| Apprentices / mages / warlocks | Caster | Arcane / Fire / Cold bolts; blink; summon | II–IV |
| Priests / cultists | Caster | Necrotic / heals allies; *fear/charm/curse* | II–III |
| Archers / crossbowmen | Ranged | Physical (missiles) | II |
| Dwarves / elves | Brute / Skirmisher | Physical (+ some casters) | II–III |
| Lizardmen *(→ reuse a `Reptile` sprite)* | Pack | Physical / poison | II |
| Ogres (+ ogre-lord/-king) · minotaur · medusa | Brute (medusa = petrify gaze) | Physical; medusa petrify | II–III |
| Trolls (troll, rock-troll; ice-/water-troll in pockets) | Brute (regenerator) | Physical; regen | II–III |
| Tengu | Skirmisher (blink) | Physical; teleports | II–III |
| Giants — hill/stone/ettin/cyclops | Brute | Physical (**★ Stun** on big hits) | III |
| Elemental giants — fire/frost/storm; titan; **surtur** (boss) | Brute *(the storm-giant is the Caster)* | Fire/Cold/Lightning; titan multi | III–IV |
| Genies — djinn (air/lightning), dao (earth), marid (water) | Caster | Lightning/Physical/Cold; cast | III–IV |
| Mind-flayers (+ master-mind-flayer) | Caster | **Psychic**; *confused* | III–IV |
| Celestials — angel/archon/dark-angel/weeping-angel (rare, corrupted) | Caster *(the archon is the Brute)* | **Radiant** | III–IV |
| Nature-fey — nymphs, sprites, satyr, centaurs, leprechaun | Skirmisher/Caster | Physical; charm *(Overgrown)* | I–III |

> **Town flavor (DL0).** The `town`-band rows are surface-hub flavor, appearing **only in town** and
> never a dungeon threat. In the initial design the townsfolk are **static** harmless ambiance
> (farmers/civilians/beggars/drunkards). The **petty thieves** row is **parked** — it belongs to the
> deferred **day/night** idea (night-only pickpockets); see [Utilities](TOWN.md#utilities).

### Aberrations — `Misc` + `Elemental`
Odd threats built around gimmicks. Note the split: **floating-eyes, mimics, gas-spores** are on
the `Elemental` sheet; `Misc` holds the **hybrid brutes and gaze-bosses** (kobolds live here too).
| Creature | Archetype | Damage / theme | Band |
|----------|-----------|----------------|------|
| **Floating eyes** *(on `Elemental`)* | Stationary | Gaze → *paralyze* (don't melee blind!) | II |
| Mimics *(on `Elemental`; small/large/giant)* | Ambusher (as chest/item) | Physical | II–III |
| Gas spores *(on `Elemental`)* | Stationary | explodes → elemental on death | II |
| Brains / mind-things | Caster | **Psychic**; *confused* | III |
| **Eye-tyrant · evil-eye** (beholders) | Caster (multi-gaze) | Psychic / arcane; gaze | III–IV |
| Owlbear · snowy-owlbear · ape / carnivorous-ape | Brute | Physical | II–III |
| Umber-hulk | Brute (burrow) | Physical; **confusion gaze** | III |
| Terror-bird | Pack | Physical | I–II |
| Gargoyle · winged-gargoyle | Ambusher (as statue) | Physical (stony); resist phys | III |
| Jabberwock · vorpal-jabberwock (bosses) | Brute (boss) | Physical (vorpal) | III–IV |
| Ratzilla · rodent-of-unusual-size | Brute (giant-vermin boss) | Physical | II–III |

### Elementals & Constructs — `Elemental`
Elemental damage/immunities and **tanky, mindless constructs** (immune to poison/psychic).
| Creature | Archetype | Damage / theme | Band |
|----------|-----------|----------------|------|
| Fire / earth elementals | Brute | Fire / Physical; immune own element | II–IV |
| Water / air elementals | Ranged | Cold / Lightning; immune own element | II–IV |
| Elemental vortices (fire/ice/steam/dust/energy) | Skirmisher (mobile hazard) | elemental; roams | III–IV |
| Will-o-wisps *(`wisp` on `Undead`)* | Skirmisher (erratic) | Lightning; hard to hit | II–III |
| Spheres / orbs (flaming/freezing/shocking) | Stationary/Ranged | elemental bolts | II–III |
| **Golems** — material ladder clay→stone→iron→gold/crystal/glass (+ snow/flesh) | Brute (very tanky) | Physical; immune poison/psychic; some vuln lightning | III–IV |
| Piercers (rock/iron/glass) | Ambusher (ceiling drop) | Physical | II–III |
| Lurkers / stalkers / invisible-creature | Ambusher (invisible) | Physical | III–IV |

### Undead — `Undead`
Necrotic, **drain**, disease, curses; broadly **resist cold/poison, vulnerable to radiant**.

> **The undead are animate, not mindless — they can be routed.** They take **no** Will-line immunity
> (that belongs to constructs, oozes and molds — [Status effects & their saves](COMBAT.md#status-effects--their-saves)), so *feared* lands on them
> like any other save. This is load-bearing rather than incidental: the Paladin's **Rebuke** and the
> Priest's **Turn Undead** are both specced *extra vs Undead* ([Paladin](ABILITIES.md#paladin--durable-smiter)/[Priest](ABILITIES.md#priest--healing-wards--radiant-judgment)), so
> a blanket undead fear-immunity — the genre default — would silently delete the only control either
> class owns, against the family it was written for. Stated here so a later pass doesn't add it.
| Creature | Archetype | Damage / theme | Band |
|----------|-----------|----------------|------|
| Skeletons (+ fire/plague/shadow variants) | Pack *(the skeleton-champion rank is the Brute)* | Physical; resist cold/poison; vuln radiant + blunt | I–III |
| Zombies (race/size ranks: giant-, ettin-) | Brute (slow) | Physical; *diseased*; resist poison | II–III |
| Ghouls · shades / spirits | Skirmisher (pass walls) | Necrotic; *fear*; partial phys-immune | II–III |
| Ghosts / spectres | Skirmisher (pass walls) | Necrotic; *fear*; partial phys-immune | III |
| **Wraiths** (+ barrow-wight, nazgul) | Drainer | Necrotic; **temporarily drains stats** (no XP loss) | III–IV |
| Mummies (race/size ranks) | Brute | Physical; *diseased/cursed* | III |
| Vampires (+ vampire-lord, **vlad-the-impaler** boss) | Caster/Drainer | Necrotic; life-drain; *charm*; summon bats | IV |
| **Liches** (+ archlich, demilich, **wizard-of-yendor** boss) | Caster (boss-ish) | Necrotic/Arcane; summon; drain | IV |
| **Four Horsemen** — death, famine, pestilence, war (uniques) | Boss | Necrotic / disease / physical | IV |
| Wisp (will-o-wisp) · meathead (flesh brute) · dark-one | Skirmisher / Brute | Lightning / physical / necrotic | II–IV |

### Demons — `Demon`
Fire-themed fiends; **resist fire, vulnerable radiant**; home of the end-boss.
| Creature | Archetype | Damage / theme | Band |
|----------|-----------|----------------|------|
| Imps / quasits | Skirmisher | Fire; blink | II–III |
| Lemure / manes (lesser demons) | Brute | Fire | III |
| Devils — barbed / bone / horned / erinys / vrock / hezrou | Caster/Summoner | Fire/Necrotic; summon | III–IV |
| Elemental fiends — ice-devil (cold), lava-demon (fire) | Brute | Cold / Fire by species; immune own element | III–IV |
| Water-demon | Ranged | Cold / Fire / physical | III–IV |
| Succubus / incubus | Caster | Necrotic; **charm** | III–IV |
| **Demon-lords** — asmodeus, orcus, demogorgon, baalzebub, yeenoghu, juiblex, dispater, geryon, marilith, nalfeshnee, pit-fiend, cthulhu | Boss (uniques) | Fire/Necrotic/multi; summon | IV |
| **The Balor** | **Boss/Unique** | Fire + physical; **kill = win, run ends** (no drop) | Boss |

> **The Balor is the one reserved homage** ([Vision](VISION.md#vision)–[Lineage](VISION.md#lineage--what-we-keep-from-umoria-and-where-we-diverge)). **Art:** it is
> **`Demon_balor`** — DawnLike's own `balrog` sprite, the largest/most imposing fiend on the sheet,
> carried over under the renamed vocabulary (the balrog→balor call). *Not* a placeholder and *not*
> from-scratch art. Its **presence** comes from a full-screen **red tint /
> shader** that washes the screen as it nears (mobile-cheap, zero art), not a bespoke sprite.
> **Killing it ends the run as a victory**, and it drops **nothing** — a drop would be pointless
> when the run ends ([Drop sources](EQUIPMENT.md#drop-sources), [Depth & bands](PROGRESSION.md#depth--bands-50-levels)). **Its
> numbers are set and scored** — 1,050 HP, 17.6 damage, resistant to fire and vulnerable to radiant,
> against all six kits ([The Balor](#the-balor-scored-against-all-six-kits)). What remains is its
> **script**: the phases and special actions a Boss/Unique carries beyond its statblock
> ([Archetype behaviours](AI.md#archetype-behaviours)).
>
> **The Balor is also the Platino hiding place.** Name your character **`Platino`** and it renders with
> `Reptile_platino` — a silver winged dragon — instead of `Demon_balor`, with *nothing else changed*:
> same stats, same red tint, same victory. That is how the tileset's licence term ("hide him very well")
> is satisfied; the full rule, trigger and rationale live in
> [The Platino easter egg](DAWNLIKE.md#the-platino-easter-egg--name-yourself-platino-and-the-balor-wears-his-skin).

---

## What we're consciously dropping / substituting

Per the not-1:1 stance, only creatures with **genuinely no DawnLike sprite** are dropped:
**Quylthulg** and **Harpy**, plus three we cover by substitute — **ravens/crows** (no corvid
sprite → a thieving stand-in), **bears** (→ `Misc` owlbear), and **lizardmen** (→ reuse a
`Reptile` sprite). **Naga, Yeti, Umber Hulk, Xorn, Troll, Medusa, Cockatrice, and Owlbear** all
have **dedicated sprites** (see [DAWNLIKE.md](DAWNLIKE.md)) and are in the roster. The dropped
*roles* still survive via those substitutes.

> **Dropped *roles* and excluded *sprites* are different tallies.** The two above are creatures the
> roster wanted and the tileset can't supply. The **105 excluded sprites**
> ([Sheet bindings](#sheet-bindings-by-family)) are the reverse — art the tileset supplies that no
> rostered creature needs: farm and zoo filler, NetHack joke content that can't carry its own name in
> Moria vocabulary, the five shelved drakes, and **orphaned young stages** — an `X-young` sprite whose adult
> is itself excluded, which is art for a mob that doesn't exist (**32 of the 105** are these — 25 on
> `Avian`, 5 shelved drakes, 2 on `Pest`). Each one
> records its reason in `manifest.csv`, so re-admitting a sprite is a one-line change
> in `mobs.js` rather than a re-litigation.
>
> Note that young sprites are **no longer excluded as a class** — the 49 whose adult *is* bound became
> [young stages](#young--adult-stages--one-mob-two-sprites) instead.

## What this pass expands beyond Umoria
- **A dragon per damage type** (10 — the elements plus physical/necrotic/radiant) as **distinct**
  drake/wyrm sprites, young + adult, no recolor and no ancient tier.
- **Giant / troll / ogre / genie tiers**, a **demon-lord pantheon** + the **Four Horsemen** as
  deep uniques, and **gaze-aberrations** (mind-flayers, beholders, medusa).
- **Elemental hound packs** — fire (hell-hound) / frost (winter-wolf) / shock (cogdog), all as-is.
- **Construct tier** — golem **material ladder** (clay→stone→iron→gold/crystal/glass), plus
  elemental vortices, piercers, and lurkers/stalkers.
- **Richer natural fauna** (cats, beasts, birds, a lycanthrope thread) fleshing out the bands.

---

## Next steps (after this pass)

**No creature's HP, damage, armor or XP is authored, so none of it is on this list.** Every one of those
is `mlvl(depth)` through an [archetype multiplier](#the-archetype-multipliers)
([Statblocks](#statblocks--what-an-mlvl-buys)) — tuning them means moving a multiplier, not filling a
table. What is genuinely per-creature, and outstanding:

1. **Spawn weights** — how often each creature wins its slot. [GENERATION.md](GENERATION.md#deferred--what-phase-0-and-the-balance-pass-decide)
   fixes how a creature is *chosen*; this is the roster's own number. *(Pack sizes are **not** here —
   they are a property of the [behaviour archetype](#the-archetype-multipliers).)*
2. **Drop tables**, alongside [LOOT.md's](LOOT.md#deferred--what-the-balance-pass-decides) drop volume.
3. **Action cadence** per creature — normal / innately hasted / slowed, there being no continuous speed
   stat ([Turn economy](STATS.md#turn-economy--1-action--1-turn)).
4. **The per-creature special-action roster** — *which* bolt a Caster casts, *which* drain a Drainer
   uses. Data rather than design; the archetype tag is what the AI reads ([AI.md](AI.md#deferred)).

---

## Sprite-role map (tile bindings)

Binds each [The roster](#the-roster-by-dawnlike-family) creature to a DawnLike **sprite** — the *tile* half of the
dual `tile + glyph` record ([Display modes](UI.md#display-modes--tile--classic-glyph)). Because content is **DawnLike-driven**, families ≈ sheets,
so the roster is a natural 1:1 for the cast.

> **This pass is landed, per sprite, and every mob is `as-is`.** The bindings are stamped into
> `manifest.csv`'s `disposition`/`role` columns by **`mobs.js`**, the authored binding table for the 15
> creature sheets ([the working space](DAWNLIKE.md#the-dawnlike-working-space)). Of the **630**
> distinctly-named creature sprites, **476 bind** as `role = mob/<name>`, **49** more bind as [young stages](#young--adult-stages--one-mob-two-sprites) of those mobs, and **105** stay `unused` with
> a written reason; all **1,050** files (two frames each) ship straight from `named/`, and `verify`
> passes them as indexed DB16.
>
> **There are no mob recolors and no mob edits.** The two cases this doc had pencilled in as recolors
> both turned out to own their art — `Dog_cogdog` for the shock hound, the soldier ranks for missile
> troops — so the whole family reduces to as-is plus a handful of substitutes. Nothing here needs the
> palette pipeline that equipment's tier ladders use.
>
> There is no row/column step: sprites are referenced **by filename** and the shipping atlas is packed
> from the ship set, so *we* assign the cell coordinates ([the working space](DAWNLIKE.md#the-dawnlike-working-space)).
> Sheet inventory = [Characters](DAWNLIKE.md#characters-monsters--player).

**Fit legend:** **As-is** (use directly) · **Substitute** (reuse a near sprite under another name; no
true match). Recolor and edit appear nowhere in this map — see the note above.

### Sheet bindings (by family)

Counts are **distinct sprites** (each is 2 frames), as stamped by `mobs.js`. "Excluded" rows stay
`unused` and carry their reason in the manifest's `role` column.

| [The roster](#the-roster-by-dawnlike-family) family | DawnLike sheet(s) | Mobs | [Young](#young--adult-stages--one-mob-two-sprites) | Excluded | Notes |
|-----------|-------------------|:--:|:--:|:--:|-----|
| **Vermin** | `Rodent0/1` (rats, mice, squirrels, moles, wererat, rust-monster) · `Pest0/1` (ants, bees/wasps, spiders incl. shelob/phase-spider, scorpions, beetles, centipedes, worms, slugs, snails, lightning-bugs) | 54 | 2 | 2 | *snails live on `Pest`, not `Aquatic`*; the lice/fleas row is covered by the grub/fly sprites |
| **Oozes** | `Slime0/1` (slimes, jellies, oozes, puddings, gelatinous-cube, **molds**) | 17 | 0 | 0 | whole sheet binds; *gelatinous-cube present (no substitute); **molds are here, not `Plant`*** |
| **Fungal** | `Plant0/1` (element ferns w/ spore→sprout→adult stages, shrubs/trees, devil-snare, shrieker, demon-/evil-tree treants) | 32 | 0 | 0 | whole sheet binds. Ferns are **arctic/blazing/swamp/dungeon**; *maelstrom* and *blizzard* are tree/shrub lines, not ferns. *molds are on `Slime`* |
| **Beasts** | `Dog0/1` (jackals, wolves, hounds, foxes, hell-hound, winter-wolf, **cogdog**, cerberus, were-canines) · `Cat0/1` (bobcat→lion, weretiger) · `Quadruped0/1` (boars, cattle, horses, camels, unicorns, megafauna) | 72 | 16 | 1 | *no bear sprite → `Misc` owlbear*; **all three elemental hounds are as-is**; the 16 young forms are [stages](#young--adult-stages--one-mob-two-sprites) (15 farm fauna + the winter-wolf), and the one exclusion is a surplus *third* horse stage |
| **Birds** | `Avian0/1` (hawks/eagles, owls, gryphons, bats incl. vampire-bat, phoenix, arctic birds) | 16 | 12 | 53 | the sheet is mostly waterfowl/zoo birds outside the roster, so it drops hardest; *no corvid → `nighthawk` stands in for ravens/crows* (picked on palette, not name — it is slate/navy with no light tones, where `cormorant` is a pale orange-beaked seabird) |
| **Reptiles & Dragons** | `Reptile0/1` (snakes, lizards, salamander, crocodiles, turtles, nagas, cockatrice/pyrolisk, the **10 damage-type dragons**) | 37 | 18 | 10 | **10 dragon mobs off 20 sprites** — one roster entry each, young + adult stage, as-is; no recolor, no ancient tier. Holds the **Platino** easter-egg; `komodo-dragon` doubles as the lizardman stand-in; the 5 unmapped drakes are shelved |
| **Aquatic** | `Aquatic0/1` (fish, sharks, eels, octopus/kraken, jellyfish/man-o-war, nymphs, leech, lobster, **frog**) | 22 | 0 | 4 | *frog lives here, not `Reptile`*; excluded = whales/dolphin/platypus |
| **People & Humanoids** | `Humanoid0/1` (townsfolk, orcs/uruks/olog-hai, goblins/hobgoblins, guards/soldiers/knights, mages/priests/cultists, dwarves/elves, **giants, trolls, ogres, genies, mind-flayers, medusa, minotaur, yeti, celestials, fey/nymphs**) | 93 | 0 | 15 | *kobolds are on `Misc`; no lizardman sprite → reuse `Reptile`*; `soldier` doubles as archers/crossbowmen; excluded = the Keystone Kops, quest-leaders and modern one-offs |
| **Aberrations** | `Misc0/1` (owlbear, umber-hulk, jabberwock, gargoyles, apes, terror-bird, **kobolds**, ratzilla) | 21 | 1 | 5 | *floating-eye / mimics / gas-spore are on `Elemental`, not here*; `owlbear` doubles as the bear stand-in |
| **Elementals & Constructs** | `Elemental0/1` (fire/water/earth/air elementals, vortices, spheres/orbs, **golem material ladder**, floating-eye, mimics, gas-spore, eye-tyrant, piercers, lurkers/stalkers) | 38 | 0 | 7 | *will-o-wisp = `wisp` on `Undead` (or black-/yellow-light here)*; excluded = the 6 golems outside the committed ladder |
| **Undead** | `Undead0/1` (skeletons incl. fire/plague/shadow, race/size zombies+mummies, ghosts/shades/spirits, wraiths/barrow-wight/nazgul, vampires, liches/archlich/demilich, ghoul, `wisp`, **Four Horsemen**, vlad, wizard-of-yendor) | 44 | 0 | 1 | the roster's race/size ranks are exactly how the sheet spends its columns, so it binds near-whole |
| **Demons** | `Demon0/1` (imps/quasits, lemure/manes, devils barbed/bone/horned/ice, erinys/vrock/hezrou, succubus/incubus, elemental fiends, **demon-lord pantheon**, **Balor**) | 30 | 0 | 7 | **Balor = `Demon_balor`, as-is + red-tint shader**; *gargoyles are on `Misc`*; excluded = uniques outside the committed pantheon |
| **TOTAL** | 15 creature sheets | **476** | **49** | **105** | 630 distinct sprites · **1,050 shipping files** |

### Young & adult stages — one mob, two sprites

**49 sprites are bound as young stages rather than as creatures.** DawnLike ships a young form for many
of its animals, and the cheap use for them isn't a new roster entry: it's **one mob whose sprite changes
with depth**. Meet a naga at the shallow end of its range and it's a hatchling; meet it deep and it's the
full-grown thing. Same roster row, same name in monster recall — the art grows up. It costs no design
surface and makes the descent legible at a glance.

Every stage sprite is named `X-young` for the mob `X`, so the pairing is carried by the name itself:
`role = mob-young/<adult>` in `manifest.csv`, and `mobs.js` derives the adult by stripping the suffix
rather than consulting a table. It **refuses to bind a young stage whose adult isn't itself bound** — a
young form of a creature that doesn't exist is always a mistake.

| Sheet | Stages | Young forms of |
|---|--:|---|
| **Reptile** | 18 | the **10 damage-type dragons** (below) · the 5 **nagas** (black/golden/guardian/red/white) · **cockatrice** · **pyrolisk** · **crocodile**. The richest group by far: nagas and both gaze-attackers span **bands II–III**, so all have room to mature — and a *young* petrify/fire gaze is a telegraph in its own right |
| **Quadruped** | 15 | the passive fauna — boar, bull, goats, sheep, horses, pigs, hog, dairy-cow, deer. Least depth signal of any group (a lamb says nothing about danger), but the natural stock for **town/surface ambiance**, where a mixed-age herd beats clones |
| **Avian** | 12 | **griffon** + **snow-griffon** (the marquee band II–III flyers, and the ones this earns its keep on) · **phoenix** · eagles, osprey, condor, nighthawk, owls, arctic-tern, cave-swift |
| **Pest** | 2 | **long-worm** · **purple-worm** — worms span **bands I–III**, the widest range on the sheet |
| **Dog** | 1 | **winter-wolf** |
| **Misc** | 1 | **terror-bird** |

**The dragons use this same mechanism.** One roster entry per damage type, young sprite shallow and adult
sprite deep — not two creatures. They're the one case where the stage carries a **delta beyond the art**:

| | Young | Adult |
|---|---|---|
| Archetype | Ranged (breath) + Brute | **+ Caster** |
| Damage | its type, weaker | its type, stronger |
| Resistance | — | **resists its own type** |

That delta is a property of the single roster entry — "this mob gains casting and self-resistance once
it's mature" — not a reason to be a second monster. **Everything else on the list has an empty delta**
and is a pure art swap. One mechanism, one optional delta, and the dragons stopped costing 10 extra
roster rows to say what a stage already says.

> **The crossover DL is per-mob data, not a global rule** — because it doesn't always apply. A mob needs
> a depth range wide enough to split before "young early, adult late" means anything: the dragons
> (~DL 11–50) and `long-worm` (I–III) have room to spare, the nagas and griffons (II–III) work well, but
> **`crocodile` (II), `arctic-tern` (III) and `phoenix` (IV) are single-band** and have nothing to divide.
> Those keep their young sprite bound — it ships either way — while the spawn data gives them no
> crossover and they render adult-only.
>
> Make the crossover a **soft band rather than a hard line**: young below it, adult above, **both in
> between**. The dragons already want that (their windows deliberately overlap ~DL 30–35 —
> [DUNGEON.md](DUNGEON.md)), and it suits every other stage too, since a clean switch at one depth reads
> as a content change rather than as growth. One optional band per mob, set in the **balance pass**
> alongside spawn weights ([Next steps](#next-steps-after-this-pass)).

> **Why the art swap tracks real difficulty.** The stages aren't cosmetic-only: **`mlvl(depth)` scales
> the mob** ([Mob scaling](#mob-scaling--mlvldepth) below), so an adult naga met deep genuinely *is*
> harder than the young one met shallow — same roster entry, higher `mlvl`. The sprite is the honest
> read-out of that, which is what makes it worth showing. Stage **deltas** (the dragons' `+Caster` and
> self-resistance) sit on top as a discrete change in kind, where `mlvl` supplies the change in degree.

### Modifications & adjustments (the non–as-is cases)

Everything that isn't a clean 1:1, and the fix (preferred order **as-is → recolor → edit →
substitute**, [Art — DawnLike-derived only](DAWNLIKE.md#art--dawnlike-derived-only)):

| Case | Why it's not 1:1 | Adjustment |
|------|------------------|-----------|
| **Elemental hounds** | all three have dedicated sprites — hell-hound (fire), winter-wolf (cold), **cogdog** (shock) | **As-is** for all three. The shock hound was expected to need a tint; `Dog_cogdog` (+ `big-`/`little-`) exists outright, so no recolor is authored |
| **Dragon roster** — 10 dragons, each young + adult | drawn from `Reptile`'s 14-species drake/wyrm ladder ([DAWNLIKE.md](DAWNLIKE.md#characters-monsters--player)), each species shipping a young and an adult sprite | **As-is** — a distinct sprite per damage type (7 elemental/typed + a 3-role Physical bracket balanced/offense/defensive = 10), each **one mob with a [young stage](#young--adult-stages--one-mob-two-sprites)**; **no recolor, no ancient tier** |
| **Golem tiers** (clay→stone→iron→gold/crystal/glass…) | a full material ladder of **distinct** golem sprites | **As-is** — material rank by which sprite, not a tint |
| **Gelatinous cube** | present as its own `Slime` sprite | **As-is** |
| **Lice / fleas** | no micro-sprite | **Substitute** the Pest flies/grub row (or drop — minor) |
| **Gas spore** | present as its own `Elemental` sprite | **As-is**; death burst = `Effect0/1` |
| **Mimic** | needs disguised + revealed states | **Dual sprite:** `Chest0/1` (closed) while disguised → `Elemental` mimic (small/large/giant) when triggered |
| **Archers / crossbowmen** | no missile-troop sprite of their own | **Substitute** — `Humanoid_soldier` as-is carries the role too; the sheet has seven soldier/guard ranks, so a tinted variant buys nothing |
| **Enemy Elf / Halfling** *(as monsters)* | `Humanoid` depicts elves + small folk | **As-is** — the `Humanoid` sheet's elves + hobbit cover enemy/NPC folk directly |
| **Named uniques & bosses** (yeti, demon-lords, Four Horsemen, kraken, jabberwock, vlad, wizard-of-yendor) | dedicated sprites exist on their sheets | **As-is** — surface as roster uniques; exact mechanics → balance pass |
| **Bears · ravens/crows · lizardmen** | no dedicated sprite | **Substitute** — owlbear (`Misc`) · a thieving base sprite · a `Reptile` for lizardmen |

### Notes

- **Two halves, one record.** These tile bindings pair with an **ASCII glyph + palette color** for
  the optional classic-glyph mode ([Display modes](UI.md#display-modes--tile--classic-glyph)) — assigned in **[Glyph bindings](#glyph-bindings-the-ascii-half)** below.
- **Platino easter-egg (license term) — placed.** `Reptile_platino_0/1` is bound `as-is` and ships in
  the atlas unconditionally; its **hiding place is the Balor**, gated on naming your character
  `Platino` ([The Platino easter egg](DAWNLIKE.md#the-platino-easter-egg--name-yourself-platino-and-the-balor-wears-his-skin)).
  The separate **credit** obligation — **DragonDePlatino + DawnBringer** — is still outstanding and
  belongs to `CREDITS.md` ([License](DAWNLIKE.md#license--cc-by-40-corroborated-three-ways)).
- **Player sprites are out of scope here** — the hero's own art is a per-class `Commissions` figure
  ([player sprite-role map](RACES-CLASSES.md#player-sprite-role-map)), not the monster map.

### Glyph bindings (the ASCII half)

The companion to [Sheet bindings](#sheet-bindings-by-family) for the optional **classic-glyph mode** ([Display modes](UI.md#display-modes--tile--classic-glyph); the bundled DawnLike
monospace fonts back it — [GUI & fonts](DAWNLIKE.md#gui--fonts)). Lineage-faithful (Umoria/Angband):
**case = size/rank** (`d` young dragon vs `D` great dragon), and **color disambiguates** creatures
that share a glyph — drawn from the **same DawnBringer 16 palette** as the tiles, so both render
modes stay consistent. First pass; glyphs/colors are tunable.

> **These glyphs are baked tiles, not text.** `glyphbake.js` renders printable ASCII into 94 16×16
> tiles ([glyphbake.js](DAWNLIKE.md#the-pack-step--six-sheets-and-an-index)), so a glyph
> binding resolves to a tile like a sprite binding does. Two consequences for this table. **Case is safe
> to lean on** — the tiles are aligned on the font's em box, so `d` really is shorter than `D` and the
> rank encoding survives into the art. And **color is free**: the tiles are white and tinted at runtime,
> so adding a color costs no asset. Roles are symbolic rather than literal (`d` → `glyph/lc-d`, `D` →
> `glyph/uc-d`, `#` → `glyph/hash`) because `A`/`a` would collide on a case-insensitive filesystem.
>
> **Terrain has its glyph half too** ([DUNGEON.md](DUNGEON.md#glyph-bindings-the-ascii-half)). Still owed:
> **items, equipment, consumables and classes** ([the day-one rule](TECH.md#architecture)) — and the item
> vocabulary is the one that will squeeze hardest, since it wants most of the remaining punctuation.

**Lowercase — lesser / smaller**

| Glyph | Represents | Color use |
|:--:|------------|-----------|
| `a` | ants, bees, wasps | ant red/black · bee yellow |
| `b` | bats | brown; foul bats darker |
| `c` | centipedes | red / yellow |
| `d` | young dragons | **damage type:** red-fire, white-cold, blue-lightning, black-acid, green-poison, dark-necrotic, gold-radiant, grey-physical |
| `e` | floating eyes · brains/mind-things · floating orbs, spheres and gas spores | eye teal · brain purple · orb by element |
| `f` | felines (lynx→lion) | coat |
| `g` | golems | **material:** clay-brown, stone-grey, iron-steel |
| `h` | demi-human foes (dwarves, elves) | by kin |
| `i` | tiny vermin (lice, fleas) | white |
| `j` | jellies/slimes/oozes/puddings · jellyfish | acid green/black · poison purple · jellyfish cyan |
| `k` | kobolds · goblins/hobgoblins | kobold brown · goblin green |
| `l` | lizardmen | green |
| `m` | molds · carnivorous flowers · mushroom patches | spore color |
| `o` | orcs (war-parties) | green / grey |
| `p` | people — guards, knights, mages, priests, cultists, archers, brigands | **role:** steel warrior, blue mage, white priest, dark cultist |
| `q` | quadrupeds (bears, boars, rhinos, elephants, deer, cattle, horses, camels) | natural |
| `r` | rodents (rats, mice, moles, rabbits, squirrels) | brown / grey |
| `s` | skeletons | white / grey |
| `t` | townsfolk (farmers, civilians, beggars) | white |
| `u` | lesser demons (imps, quasits, demons, gargoyles) | red; gargoyle grey |
| `w` | worms / worm masses | **type:** physical pink, acid grey, poison green |
| `z` | undead corpses — zombies · mummies | zombie green · mummy dark-yellow |

**Uppercase — greater / bigger**

| Glyph | Represents | Color use |
|:--:|------------|-----------|
| `A` | birds (hawks, eagles, owls, ravens, ducks, chickens) | plumage |
| `B` | **the Balor** — the reserved Umoria homage, in its authentic Moria glyph | red |
| `C` | canines (jackals, wolves, hounds, foxes, hyenas) | coat |
| `D` | adult dragons | **damage type** (as `d`) |
| `E` | elementals · will-o-wisps | **element:** fire-red, frost-white, storm-blue, earth-brown; wisp yellow |
| `G` | ghosts / spectres | pale / translucent |
| `H` | gryphons (hybrid flyers) | gold / brown |
| `J` | snakes | green / brown |
| `K` | beetles (killer beetles) | armored grey |
| `L` | liches | by rank |
| `M` | mimics — revealed (*disguised* = its chest/item glyph) | brown |
| `R` | reptiles & amphibians (lizards, salamanders, frogs, crocodiles, turtles) | salamander red |
| `S` | arachnids (spiders, scorpions) | purple / black |
| `T` | treants / shamblers | green / brown |
| `U` | greater demons (devils) | red / black |
| `V` | vampires | red / black |
| `W` | wraiths | dark |
| `Z` | elemental hounds | **element:** red / white / blue |

**Symbols**

| Glyph | Represents | Color use |
|:--:|------------|-----------|
| `;` | aquatic swimmers — fish · sharks · eels · octopus · snails | eel yellow · shark grey |

> **This table gave up all three of its symbol rows as the other domains were bound**
> ([terrain](DUNGEON.md#glyph-bindings-the-ascii-half), [items](EQUIPMENT.md#glyph-bindings-the-ascii-half)).
> It was explicitly a first pass, and in each case the other side's claim was the stronger one — a symbol
> that names an *item class* or a *terrain feature* earns its mark more than a monster class does, because
> monsters have 52 letters to themselves and nothing else does:
> - **`~` → `;`** for aquatic swimmers. This table already flagged `~` as overlapping water terrain. `;` is
>   no consolation prize: it is NetHack's own glyph for eels and sea monsters.
> - **`*` → folded into `e`** for floating orbs and gas spores. `*` is Umoria's *mineral vein carrying
>   treasure*, a mined-for-gold mechanic. Orbs merge into `e` cleanly — floating eyes and floating spheres
>   are one silhouette — and the alternative `O` would have read as "great orc" under this table's own
>   case = rank rule, since `o` is orcs.
> - **`,` → folded into `m`** for mushroom patches. `,` is the **food** glyph in both Umoria and Angband,
>   and the hunger clock is a live mechanic. `m` was already "molds · carnivorous flowers", so a stationary
>   fungal creature was arguably in the wrong row to begin with.
>
> Net effect: **creatures own the 52 letters, and symbols went to terrain and items** — with exactly one
> exception, `;` above, kept because NetHack's sea-monster convention is worth more than a tidy rule. That
> near-separation is why nothing is claimed twice across the four domains; the single shared mark is `&`,
> and that one is deliberate ([why](EQUIPMENT.md#glyph-bindings-the-ascii-half)).

> **The Balor keeps its authentic Moria glyph `B`** (red) as a deliberate homage — in Moria/Umoria
> the Balrog is `B` (and `U` is the Umber Hulk) — so the common **birds move to `A`** to clear it.
> The rest of the scheme is Angband-flavored, but the marquee boss wears its lineage.
>
> **Shared-glyph disambiguation is by color** (the classic scheme): `e` eye vs brain, `j` ooze vs
> jellyfish, `z` zombie vs mummy, `u` imp vs gargoyle, `k` kobold vs goblin, and the `d`/`D`/`Z`/`E`/`g`
> element-or-material families. Case carries rank (`d`→`D` dragons, `u`→`U` demons). **Troll's glyph
> `T` is free** (dropped, [What we're consciously dropping / substituting](#what-were-consciously-dropping--substituting)), reused for Treant; a **yeti** (if it earns keep, [What we're consciously dropping / substituting](#what-were-consciously-dropping--substituting)) would take `Y`.

## References
- [COMBAT.md](COMBAT.md) — the shared combat vocabulary (damage types, statuses, saves, archetypes) this roster is tagged in
- [VISION.md](VISION.md) — the design philosophy this roster is drawn under · [PLAN.md](PLAN.md) — the build sequence
- [DAWNLIKE.md](DAWNLIKE.md) — tileset inventory & the creature families this draws on
- [The Moria Manual](https://gmoria.nongnu.org/moria.html) — Umoria lineage reference
