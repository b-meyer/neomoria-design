# Neomoria — Combat Vocabulary (shared system)

The **shared language** that both monsters ([MOBS.md](MOBS.md)) and player races/classes
([RACES-CLASSES.md](RACES-CLASSES.md), [ABILITIES.md](ABILITIES.md)) speak: damage types,
resistances, status effects, the saves that resist them, behavior archetypes, and the summon
rules. Extracted from the original `MOBS.md` [Shared combat vocabulary](MOBS.md#shared-combat-vocabulary--combatmd) and `STATS.md` [Saves](STATS.md#saves--fortitude--reflex--will) so there is **one authority**
for "which save resists which status" and for the damage/resist model, rather than half of it in each.

The **character-side combat math** that *consumes* this vocabulary — the per-attack resolution
pipeline, Armor vs Evasion, and the turn economy (1 action = 1 turn) — stays in [Combat & damage pipeline](STATS.md#combat--damage-pipeline)–[Turn economy](STATS.md#turn-economy--1-action--1-turn),
because it's stat-formula-driven. This doc defines the *terms*; STATS spends them.

> **This doc fixes the *vocabulary and the mappings*, not the coefficients.** What each term resolves
> to numerically — what `resistant` multiplies by, how a status lands and how long it lasts, how
> `Accuracy`, `Evasion` and `Potency` are composed — is
> [RESOLUTION.md](RESOLUTION.md), which is the algorithm this vocabulary is spent by. Per-ability
> magnitudes are [ABILITIES.md's](ABILITIES.md#magnitudes--what-every-row-actually-costs-and-does)
> ([Open questions & deferred work](PLAN.md#open-questions--deferred-work)).

---

## Damage types

A tractable set — enough for meaningful resist/vulnerability play without Angband's sprawl.

| Type | Flavor | Typical sources |
|------|--------|-----------------|
| **Physical** | Slash/pierce/blunt (one type; weapon flavor is cosmetic) | Almost everything with a body; the **physical-dragon** bracket (king/sphinx/hydra) |
| **Fire** | Burning | Fire-dragon, demons, salamanders, fire hounds |
| **Cold** | Frost/freezing | Cold-dragon, frost hounds/giants, wraiths, yeti |
| **Lightning** | Shock | Lightning-dragon, electric eels, will-o-wisps, storm elementals |
| **Acid** | Corrosive — reduces/ignores target **Armor** (the anti-armor type) | Oozes/jellies, acid-dragon, some insects |
| **Poison** | Toxin (often applies *poisoned* status) | Snakes, spiders, scorpions, molds, poison-dragon |
| **Necrotic** | Life-drain / decay | Undead, wraiths, liches, vampires, necrotic-dragon |
| **Radiant** | Holy / searing light — **anti-undead, anti-demon** | Player priest/paladin, a few celestial-ish foes, the rare radiant-dragon |
| **Arcane** | Raw magical force | Mage-casters, magic missiles, some constructs |
| **Psychic** | Mind assault (can apply *confused/feared*) | Floating eyes, brains/mind-flayers/beholders, some casters |

Each entity has, per type, one of: **normal / resistant (reduced) / immune / vulnerable
(extra)**. For **monsters** this is an innate trait; for the **player**, resistances come from
**temporary effects only — potions, the Mage's Resist Element spell, and the divine
wards (the Priest's Protection from Evil → Sanctuary and the Paladin's Aura of Warding)** — *not* from
gear (items carry only attack/armor/stats — [Item power](EQUIPMENT.md#item-power--quality--item-level)),
and **not from race**: no race intrinsic grants damage-type resistance, the Elf's fey-mind being a
*Will-line* defense and the Orc's thick hide a flat mitigation layer outside the resist tiers
([Races](RACES-CLASSES.md#races)). That list is
closed and enumerated in [Class exclusivity](ABILITIES.md#class-exclusivity--what-each-class-alone-owns).

---

## Status effects & their saves

Every status is resisted by exactly one **save** ([Saves](#saves--fortitude--reflex--will)) — the mapping is authoritative here.
A few statuses are applied **on-hit with no save** by a specific ability (e.g. a Warrior Mortal
Strike that *has already landed* applies *bleeding*); the save column is what gates the status
when it **is** save-contested (a caster's Confusion, a gaze Paralyze, a poison sting).

| Status | Effect (rough) | Resisting save |
|--------|----------------|:--------------:|
| **Poisoned** | Damage over time | Fortitude |
| **Diseased** | Lingering stat/HP sap (zombies, mummies) | Fortitude |
| **Bleeding** | Physical DoT (rend/gore — big cats, boars; Warrior **Rend → Mortal Strike**) | Fortitude |
| **Burning** | Fire damage over time | Fortitude |
| **Chilled / Slowed** | **Loses actions** — acts every other turn (inverse of Haste; [Turn economy](STATS.md#turn-economy--1-action--1-turn)). From a Chill effect (save), or from **carrying over capacity** (no save — clear it by dropping weight) | Fortitude |
| **Stunned** | Miss turns / reduced accuracy | Fortitude |
| **Drained** | Stat loss — **temporary**; never XP | Fortitude |
| **Held / Rooted / Entangled** | Can't move (web, grab, caltrops) — a **physical** restraint | **Reflex** |
| **Blinded — environmental** | Smoke/dust/sand cloud obscures vision (Rogue Smoke Bomb) | **Reflex** |
| **Feared** | Forced to flee | Will |
| **Confused** | Random movement / miscast | Will |
| **Charmed** | Can't attack the charmer, may act against your side; ends on damage/expiry (vampires, cultists) | Will |
| **Asleep** | Incapacitated until damaged or a nearby disturbance wakes it (Sleep spell; some casters) | Will |
| **Paralyzed — gaze / magical hold** | Skip turns (floating-eye gaze; hold magic) — a **magical** lock | **Will** |
| **Blinded — magical / flash** | No FOV / can't read scrolls (gaze, radiant flash) | **Will** |
| **Psychic** | Mind assault; can apply the *confused/feared* status effect | Will |
| **Cursed** | A worn item is locked and delivers 75% until cured — mummies/wraiths, or a cursed drop | **— (no save)** |

> **Two deliberate splits** — one status name, two saves, because the *cause* differs:
> - **Held vs Paralyzed.** A *physical* restraint you can dodge — web, ooze grab, caltrops,
>   the Ranger's Entangle — rolls **Reflex**. A *magical/gaze* lock — a floating eye's gaze, a
>   hold spell — rolls **Will**. Same "skip turns" feel, different defense.
> - **Blinded, environmental vs magical.** A *physical obscurant* (the Rogue's Smoke Bomb, a
>   dust cloud) is dodged/averted with **Reflex**. A *magical/flash* blind (gaze, a radiant
>   burst) is resisted with **Will**.
>
> **Cursed is a property of an item, not of you**, which is why it is the one row here with no save
> and no duration. A monster curse attack applies the **same flag a cursed drop carries** to a piece
> you are wearing — identical lock, identical 75%, identical cure. The answer is **Remove Curse**
> (Priest spell / scroll / Temple), and it restores the item completely
> ([The curse](EQUIPMENT.md#the-curse--a-flag-on-any-item), [Priest](ABILITIES.md#priest--healing-wards--radiant-judgment)).
>
> **The mindless are immune to the whole Will line.** Constructs, oozes, molds and anything else
> without a mind cannot be *feared, confused, charmed, put to sleep, magically blinded* or given the
> *psychic* status — there is no mind for those to act on. This is a **save** immunity and stays
> independent of damage-type immunity ([Damage resistance and status-effect saves are two independent axes](#damage-resistance-and-status-effect-saves-are-two-independent-axes)): a golem is
> immune to psychic *damage* and to the Will line **separately**, and a fleshy psychic-resistant
> creature is immune to neither. Two consequences the kits inherit: the Mage's **Sleep** — its only
> lasting single-target removal ([Class exclusivity](ABILITIES.md#class-exclusivity--what-each-class-alone-owns)) — has no purchase on the golem ladder
> or the oozes, and the Paladin's **Rebuke** and Priest's **Turn Undead** are dead against the same
> families. Both are deliberate holes in Band III–IV coverage, not gaps to patch.
>
> **Tempo — Haste / Slowed.** These are the *only* effects that break the **1 action = 1 turn**
> baseline ([Turn economy](STATS.md#turn-economy--1-action--1-turn)): **Slowed** (above) costs the target actions; **Haste** —
> a *buff*, so it's not in this debuff table — grants an **extra action**, from exactly three sources:
> the Rogue's **Burst of Speed**, the Warrior capstone **Unstoppable**, and the Haste potion
> ([Warrior](ABILITIES.md#warrior--the-attrition-engine)/[Rogue](ABILITIES.md#rogue--stealth-burst--escape), [Class exclusivity](ABILITIES.md#class-exclusivity--what-each-class-alone-owns)). *Stunned / Paralyzed* are the total-skip
> end of the same axis.
>
> **Haste does not stack — two actions is the ceiling.** A second source arriving while one is live
> **refreshes the duration** instead of granting a third action, so a Rogue drinking the potion under
> **Burst of Speed**, or a Warrior under **Unstoppable**, still acts twice. Without this the one class
> that owns both an extra *action* and an extra *attack* ([Dual-wield](EQUIPMENT.md#dual-wield--rogue-only)) could stack a
> third of the former on top.

### Damage resistance and status-effect saves are two independent axes

A damage type's *resistance* cuts the **damage**; any *status effect* it carries is resisted
**separately** by the matching **save** ([Saves](#saves--fortitude--reflex--will)). Resistance never substitutes for the save, or
vice versa.

- Example — a **Fireball**: **Fire** resistance reduces its damage *and* a **Reflex** save
  dodges the AoE — **both** roll.
- **Psychic** is where this matters most: psychic *resistance* cuts the damage (mindless
  constructs are **immune**), while its *confused/feared* status effect is gated by a **Will** save.
  So a golem takes no psychic damage but a psychic-resistant fleshy creature can still be
  confused if it fails Will.

---

## Behavior archetypes

The *tactical role* a monster plays. Every creature entry in [The roster](MOBS.md#the-roster-by-dawnlike-family) is tagged
with one or more. This table names them; **[MOBS.md](MOBS.md#the-archetype-multipliers) gives each one
its numbers and [AI.md](AI.md#archetype-behaviours) says what it actually does on its turn.**

| Archetype | Behavior |
|-----------|----------|
| **Brute** | High HP/damage, can't dodge, marches straight at you |
| **Skirmisher** | Evasive and fragile; erratic, hit-and-run, pounces |
| **Pack** | Weak alone, hunts in groups, coordinates |
| **Ranged** | Attacks from distance (arrows, spit, breath) |
| **Caster** | Spells: bolts, buffs, debuffs, blink |
| **Summoner** | Calls reinforcements ([Summons & companions](#summons--companions)) |
| **Breeder** | Multiplies if not killed fast (worms, lice, mice) |
| **Stationary** | Doesn't move; dangerous adjacent or at range (molds, some eyes) |
| **Ambusher** | Disguised/hidden until triggered (mimics, gargoyles) |
| **Drainer** | *Temporarily* saps stats (wraiths, some undead) — never XP |
| **Thief** | Steals gold/items then flees (cutpurses, magpies) |
| **Swarm** | Many weak bodies at once |
| **Passive** | Won't attack unprovoked (herbivores, townsfolk) |
| **Boss/Unique** | Named, scripted, high threat (the Balor) |

> **No archetype is faster or slower than any other, and none can be.** Every actor takes one action
> per turn ([Turn economy](STATS.md#turn-economy--1-action--1-turn)) — a standing tempo edge would be the
> variable-speed energy race this design retired. "Marches at you" and "hit-and-run" are **approach
> behaviours**, and durability-versus-evasiveness is the **statblock**
> ([Statblocks](MOBS.md#statblocks--what-an-mlvl-buys)); the only things that move a creature off the
> 1:1 rhythm are the Haste and Slow effects available to everyone.

---

## Saves — Fortitude / Reflex / Will

The modern trio, each derived from one stat, each the resist mechanism for a slice of the
status table ([Status effects & their saves](#status-effects--their-saves)).

| Save | Stat | Resists ([Status effects & their saves](#status-effects--their-saves)) |
|------|------|--------------|
| **Fortitude** | CON | poisoned, diseased, bleeding, burning, chilled/slowed, stunned, drained — bodily debilitation |
| **Reflex** | DEX | traps, dragon breath / AoE, area spells, **held/rooted/entangled**, **environmental blind** — positional/dodge |
| **Will** | WIS | feared, confused, charmed, asleep, **paralyzed (gaze/magical hold)**, **magical blind**, psychic — mental defense |

### Resolving a contest — offense vs defense, one shape

Everything contested in combat resolves through the **same form**, so there is one thing to learn and
one place to tune it — the coefficients are [RESOLUTION.md's](RESOLUTION.md#the-contest--one-shape-three-uses):

```
chance = clamp( 50 + (offense − defense)·k , 5%, 95% )
```

| Contest | Offense | Defense | Decides |
|---|---|---|---|
| **Hit** | **Accuracy** | **Evasion** | whether the blow lands — both sides composed in [Combat & damage pipeline](STATS.md#combat--damage-pipeline) |
| **Status** | **Potency** = `abilityBase + clvl·(s/2) + k·scalingStat` | **Save** = `k·saveStat + level·s` | whether the status sticks |

**Both contests name both sides, and that is the point.** A contest with an undefined half cannot be
tuned or reasoned about, which is why status **Potency** is spelled out here exactly as Accuracy is in
the pipeline. Its `scalingStat` is **the stat the ability already scales off**
([Combat & damage pipeline](STATS.md#combat--damage-pipeline)): **STR/DEX** for a martial maneuver, **INT/WIS** for a spell. So no
class applies statuses off a stat it doesn't invest in, and a martial's control keys off the same
stat as its damage.

**The attacker's level term is deliberately *half* the defender's.** Both sides scale, so control
never falls off a cliff — but the defender scales faster, so a status that is near-guaranteed in
Band I is roughly a **coin-flip** in Band IV: the "resists start mattering" curve the depth bands
assume ([Depth bands](MOBS.md#depth-bands)). The two alternatives were both declined and are worth stating so
they don't get re-derived: a **flat** Potency takes control past a coin-flip to a floor (it kills the
Rogue's Opportunist engine and the Warrior's Taunt outright, [Rogue](ABILITIES.md#rogue--stealth-burst--escape)/[Warrior](ABILITIES.md#warrior--the-attrition-engine)), and a **full
mirror** of the defender's term removes the curve altogether.

**A monster's `level·s` reads `mlvl(depth)`** ([Character leveling](PROGRESSION.md#character-leveling)) — so diving ahead of
the expected clvl makes your *own* control land worse, on the same wager depth pressure already runs
on, with no separate difficulty dial.

---

## Summons & companions

Both monsters (the **Summoner** archetype, [Behavior archetypes](#behavior-archetypes)) and the player (the Ranger's **Animal
Companion**, [Ranger](ABILITIES.md#ranger--ranged-control--the-wild)) can put extra bodies on the field. Shared rules
keep that from breaking the XP curve or a mobile framerate:

- **Summoned creatures yield no XP and no loot.** Killing something a Summoner called gives
  **nothing** — only the summoner itself is worth a reward. This kills the summoner-as-farm
  exploit and protects the XP curve ([Character leveling](PROGRESSION.md#character-leveling)). *(Exception: the
  Ranger still earns normal XP/loot for kills their **companion** lands — the no-reward rule is
  about killing summoned **adds**, not about who deals the blow.)*
- **Hard caps.** Each summoner has a cap on **simultaneous active summons**, plus a **global
  on-screen summon cap** — a summoner at its cap stops summoning until a slot frees. Protects
  mobile performance and prevents unwinnable floods. *(Both cap numbers: [Encumbrance and the two summon caps](RESOLUTION.md#encumbrance-and-the-two-summon-caps).)*
- **Adds despawn with their summoner.** A monster's summoned reinforcements **vanish when the
  summoner dies** (and/or time out on a duration) — so a Summoner is a priority target: drop it
  and its swarm clears.
- **All summons reuse existing DawnLike sprites** (beasts, bats, imps…) — no from-scratch art
  ([Art — DawnLike-derived only](DAWNLIKE.md#art--dawnlike-derived-only)).
- **One summon applies a status, and only one.** The Ranger's companion at **Greater Companion**
  (clvl 30) pounces to apply *rooted*, contested by **Reflex** like any other physical restraint
  ([Status effects & their saves](#status-effects--their-saves)). It fires on the beast's own timer, not a player action — the sole
  case in the game of a status landing without the player casting anything
  ([Ranger](ABILITIES.md#ranger--ranged-control--the-wild)). Monster-summoned adds carry their own attacks and confer no such
  effect on their summoner.

---

## Targeting, range & line of sight

> **The player has no persistent facing.** How an attack picks *who it hits* is chosen **at the moment
> of use**, and the picker depends on the attack's **shape**: you **tap a target** for single- and
> multi-target ranged attacks, and you **aim a direction** (highlight the movement arrows) for
> line / cone / arc AoE. Melee is just movement ([Bump-to-attack](#bump-to-attack--moving-into-a-monster-attacks-it)). Nothing is stored between turns; turning is a
> non-concept, so it never costs an action. **Targeting is armed first** — you press an attack or
> ability before the tap/aim interface appears; a **plain tap on an enemy just inspects it** (its
> monster-recall entry), never attacks. The touch side of this is [Input model](UI.md#input-model)/[The combat control cluster](UI.md#the-combat-control-cluster).
>
> *The player **sprite** does turn to face its last movement direction (the directional walk-cycle,
> [player sprite-role map](RACES-CLASSES.md#player-sprite-role-map)) — but that facing is **purely
> cosmetic**. It stores nothing and grants nothing; targeting is still armed-then-aimed as above.*

### Targeting by shape
| Shape | How you aim | Examples |
|-------|-------------|----------|
| **Melee (adjacent)** | move / bump into the foe — no aim UI ([Bump-to-attack](#bump-to-attack--moving-into-a-monster-attacks-it)) | basic melee, most melee maneuvers |
| **Single-target ranged** | **tap the enemy** (needs LOS + within range) | bow shot, Magic Missile, Fire Bolt, Holy Bolt |
| **Multi-target ranged** | **tap each mob** you want, up to the shot count | Ranger **Multishot** ([Ranger](ABILITIES.md#ranger--ranged-control--the-wild)) |
| **Placed AoE** | **tap a tile** — the blast centres there (LOS to the tile) | e.g. Fireball ([Mage](ABILITIES.md#mage--elemental-artillery--control)) |
| **Directional AoE (line / cone / arc)** | **aim a direction** (the **4 cardinal** dirs) via the arrows | Cleave, Cone of Cold; Whirlwind is all-around (no aim) |

*"Front arc" and similar wording in the kits just means **the arc/line you aim on use** — no stored
facing is implied.*

### Target lock — the ranged loop
- **Arm, then tap an enemy → lock + fire.** Press the basic-attack button or a ranged ability to turn
  on targeting, then tap the target. While a target is locked, **the basic-attack button re-fires that
  same target** — fast repeat, no re-aiming (the ranged "kite" loop).
- **Long-press → always retarget.** A long-press switches the lock to another enemy at any time — the
  deliberate opt-out (e.g. focus a new threat *before* your current target dies). A quick tap never
  switches the lock by accident; only a long-press does.
- The lock **auto-clears** when the target **dies or leaves LOS**; the next tap locks a fresh one.

### Range — per attack
Every attack carries a **range** in tiles: melee = 1 (adjacent); ranged varies by weapon / ability
(a longbow reaches farther than a thrown dagger, a bolt farther than a touch spell). You can only
target something **within** that attack's range. Range is a **data property** of the weapon / ability
— exact values are balance-pass ([EQUIPMENT.md](EQUIPMENT.md), [ABILITIES.md](ABILITIES.md),
[Next steps](MOBS.md#next-steps-after-this-pass)).

**There is no minimum range and no point-blank penalty.** A bow, crossbow or bolt spell fires at an
**adjacent** foe exactly as well as at a distant one — accuracy is Accuracy vs Evasion and nothing
else ([Combat & damage pipeline](STATS.md#combat--damage-pipeline)). **Bump-to-attack** on a ranged set therefore resolves as a
point-blank shot, not a pommel strike ([Bump-to-attack](#bump-to-attack--moving-into-a-monster-attacks-it)). This is what lets the
**Ranger** carry no melee weapon at all ([Loadout](EQUIPMENT.md#loadout--main-hand--off-hand-per-class)): a foe that closes the gap costs
it position and tempo, never its ability to shoot.

### Line of sight
- **Targeted attacks require LOS.** You can only tap an enemy (or tile) that is **currently visible in
  your FOV** — no shooting through walls, and no firing at remembered-but-unseen monsters. LOS uses the
  same visibility as the FOV / lighting system (FOV in [DUNGEON.md](DUNGEON.md); rendering side
  [Rendering & camera](TECH.md#rendering--camera)).
- **Directional AoE clips on obstacles.** A cone / line / cleave **stops at walls** (occlusion-aware)
  — you can't catch enemies around a corner or through a wall. Consistent with the LOS rule above.

### Positioning that still holds
- **Backstab is stealth-based** — Backstab / Sneak Attack / Assassinate key off being **unseen**
  ([Rogue](ABILITIES.md#rogue--stealth-burst--escape)), **not** position, so they work under this model unchanged.
- **Monster facing — none.** Monsters are **facing-agnostic**, like the player.
  **Position never grants a damage bonus and there is no flanking** — combat edge comes from **stealth**
  (unseen), kiting, chokepoints, and resource/ability play, not geometry. (A surround/flank bonus was
  considered and declined to keep combat lean and symmetric.)

---

## Bump-to-attack — moving into a monster attacks it

**Moving into a tile occupied by a hostile monster does *not* move you — it makes a basic
attack against that monster instead.** This is the classic **Umoria / roguelike default** and
it is **on** in Neomoria: you never step onto the mob or waste the turn; the move input is read
as an attack, and your character holds its position. Walking into an adjacent enemy is the
primary way to melee.

- **Same attack as the basic-attack button.** Bump-to-attack and the on-screen **basic-attack**
  button ([The combat control cluster](UI.md#the-combat-control-cluster)) trigger the *same* 0-cost basic attack, with the **active
  weapon set** ([Weapon-set swap](EQUIPMENT.md#weapon-set-swap--a-primary-and-a-backup-set); for pure casters the implement's Magic
  Missile / Holy Bolt, [Mage](ABILITIES.md#mage--elemental-artillery--control)–[Priest](ABILITIES.md#priest--healing-wards--radiant-judgment)). Bump is the *movement-driven*
  trigger (engage by walking in); the button is the *tap-driven* one, and is how you attack a
  **non-adjacent** target (a ranged shot) or strike **without moving**.
- **Only hostiles trigger it.** Moving into a **companion or neutral** does not attack — you **swap
  places** with it (one turn, no attack), so you can't accidentally hit your own beast and it can never
  block your retreat in a corridor ([Summons & companions](#summons--companions), [Ranger](ABILITIES.md#ranger--ranged-control--the-wild)).
- **No confirmation by default** — hostile tile = attack, no prompt, to keep the loop fast. Any
  guard for edge cases (e.g. a fleeing quest NPC) is a **controls-pass** detail.

---

## VFX sprite-role map

Binds the DawnLike **Effect** sheet — the combat and spell visuals — the way
[Sprite-role map](MOBS.md#sprite-role-map-tile-bindings) binds creatures and
[Sprite-role map](EQUIPMENT.md#sprite-role-map--every-slots-art) binds gear. It lives here rather than in
[ABILITIES.md](ABILITIES.md) because it is built out of two things this doc already owns and nothing
else: a **[damage type](#damage-types)** and a **[targeting shape](#targeting-by-shape)**.

**The binding is a cross-product, not a list of abilities.** The other passes answer *which sprite is
this creature*; this one answers *what does an ability look like*, and the sheet is not organized by
ability — it is organized by **element × delivery shape**. Every kit row already names both
([Ability anatomy & gating](ABILITIES.md#ability-anatomy--gating)), so an ability's visual is **looked up** rather than authored:

> `vfx = f(damage type, delivery shape)`

That is what lets 145 sprites cover all six kits and the whole monster roster without one sprite
being spoken for by one ability — and it means a balance-pass change to *which* ability a class gets
costs no art at all.

> **This pass is landed, per sprite.** The bindings are stamped into `manifest.csv`'s
> `disposition`/`role` columns by **`effects.js`** ([the working space](DAWNLIKE.md#the-dawnlike-working-space)). Of the **154**
> distinctly-named effect sprites, **145 bind** under `role = fx/<shape>-<element or status>` and **9**
> stay `unused` with a written reason. They pack to their own **`effects`** sheet
> ([The pack step](DAWNLIKE.md#the-pack-step--six-sheets-and-an-index)) — a fifth domain, because an effect is not a thing in the
> world but what a damage type looks like when it is delivered.

### The element axis — what colour it is

Ten beam families for the ten [damage types](#damage-types), and the fit is closer than it looks.
**Physical needs no projectile of its own**, because a shot draws its `Ammo` sprite in flight; the
kinetic beam takes the lines that are not arrows — the Ranger's Volley piercing the tile line behind
its target, the Paladin's hurled hammer. And the sprite named for *sleep* is a stack of `z`s, which
is a **mind** effect rather than a sleep-only one, so it carries Psychic: the type no player ability
deals and every floating eye and mind flayer does.

| Damage type | Beam (in flight) | Burst (3×3 blast) | Hex (persistent) | Flare (on impact) |
|---|---|---|---|---|
| **Physical** | `beam-physical` | `burst-physical` | `hex-bleeding` † | `flare-impact` |
| **Fire** | `beam-fire` | `burst-fire` | `hex-burning` | `flare-fire` |
| **Cold** | `beam-cold` | `burst-cold` | `hex-chilled` | `flare-cold` |
| **Lightning** | `beam-lightning` | — | — | — |
| **Acid** | `beam-acid` | — | — | — |
| **Poison** | `beam-poison` | `burst-poison` | `hex-poisoned` † | — (it lingers as a `cloud-*`) |
| **Necrotic** | `beam-necrotic` | `burst-necrotic` | — | — |
| **Radiant** | `beam-radiant` | `burst-radiant` | `hex-blessed` | `flare-radiant` |
| **Arcane** | `beam-arcane` | `burst-arcane` | — | `flare-arcane` |
| **Psychic** | `beam-psychic` | — | `hex-confused` | `flare-terror` |

† The two the sheet had no art for — see [The two authored hexes](#the-two-authored-hexes).

**Three types have no blast, and it is survivable rather than a hole.** No player ability deals acid
or psychic at all, and the only lightning in any kit is the Mage's Chain Lightning, which arcs between
tapped targets as a *bolt* and never blasts ([Mage](ABILITIES.md#mage--elemental-artillery--control)). What is left wanting one is **dragon
breath** — one dragon per damage type ([The roster](MOBS.md#the-roster-by-dawnlike-family)) — and breath is a cone, so it draws as a
fan of that type's beam segments under the shape rule below. If a real blast is ever wanted for those
three, it is a **recolor** of the radiant and poison bursts, not new art.

### The shape axis — how it is drawn

One recipe per [targeting shape](#targeting-by-shape), so the shape that decides how you *aim* also
decides how it *reads*.

| Shape | Recipe |
|---|---|
| **Melee** | one `flare-*` on the target tile, one tick |
| **Single-target ranged** | `beam-*` segments laid along the path, then a `flare-*` on impact |
| **Multi-target ranged** | one beam path per tapped target (Multishot, Volley, Chain Lightning) |
| **Placed AoE** | a `mark-blast` on the tapped tile, then the nine `burst-*` pieces |
| **Directional AoE** | beam segments along the aimed cardinal; a cone is the three forward burst pieces. **Clips at walls**, like the attack itself |
| **All-around** | the **eight outer burst pieces with no centre** — Whirlwind, Holy Nova, Thornburst and Fan of Blades are the ring without the middle |
| **Lingering field** | a `cloud-*` (airborne) or a `sigil-*` (on the ground), tiled over the field for its duration |
| **Persistent status** | a `hex-*` on the creature, for as long as the status lasts |

Two properties of the art make those recipes work, and both are easy to get backwards:

- **A beam tile fills its cell edge to edge and tiles with the next one**, and the family carries four
  orientations — two axis-aligned and two diagonal. Those are not decoration: targeting **taps an
  enemy** rather than aiming a cardinal ([Targeting, range & line of sight](#targeting-range--line-of-sight)), so the path from caster to
  target steps in any of eight directions and needs all four.
- **A burst is radius-1 and does not scale.** Its nine pieces are rays firing outward from the centre,
  not an autotile patch, so they assemble into exactly one 3×3 blast. A bigger blast is a design
  decision with an art cost, not a parameter.

### What overrides the lookup

The rows where the generic answer would be flavourless. Everything not listed here is the
cross-product above.

| Sprite role | What it plays |
|---|---|
| `cloud-smoke` | Rogue **Smoke Bomb** — and the *environmental* half of [blinded](#status-effects--their-saves) |
| `cloud-poison` | Mage **Poison Cloud** |
| `cage` | Ranger **Entangle**. A coil that wraps the eight tiles around a victim and leaves the middle empty, so the creature shows through — which is why it is the one compass family with no centre piece |
| `mark-blast` | The telegraph a **delayed** blast needs on the turn before it lands (Mage **Cataclysm**), doubling as the placed-AoE aim reticle |
| `mark-quarry` | Ranger **Hunter's Mark** |
| `mark-summon` | Ranger **Animal Companion** on arrival |
| `mark-shadow` | What the Rogue leaves **behind** on a **Vanish**, **Shadow Walk** or **Cloak of Shadows**. Its second frame is almost entirely dark, so it pulses *out* — the afterimage of someone no longer there, which is the opposite half of the pair below |
| `sigil-aura-*` | The Paladin's three oaths. They are a `mode` set ([Ability groups](ABILITIES.md#ability-groups--several-kit-slots-one-hotkey)), so exactly one is ever live and the floor under the Paladin has to say which — three sigils for three states |
| `sigil-consecration` | Paladin **Consecrate**, Priest **Sanctuary** |
| `hex-warded` | Every ward: Shield of Faith, Spirit Shell, Resist Element, Bulwark |
| `hex-rooted` | Rogue **Caltrops**, Ranger **Snare Trap** |
| `flare-arcane` | Also the **arrival** end of every reposition — Shadowstep, Blink, Teleport, and the far end of the two Rogue exits above — because a warp is what all of them look like. Named for the element rather than for the blink, so that no one ability reads as owning it |
| `flare-whirlwind` | Warrior **Whirlwind**, and *haste* wherever it is granted ([Turn economy](STATS.md#turn-economy--1-action--1-turn)) |

### Hexes are the monster half; the HUD is the player half

**A `hex-*` exists to answer "which of the twelve things in this room is burning", which no HUD can.**
The *player's* own statuses are icons in the persistent HUD ([HUD & screens](UI.md#hud--screens)), off a different sheet
entirely — so the two halves of status display never compete, and three statuses in
[Status effects & their saves](#status-effects--their-saves) correctly have **no hex at all**: *drained*, *charmed* and *cursed* are
player-side only. A monster is never the one whose stats are sapped, whose loyalty turns, or whose
equipment locks.

#### The two authored hexes

The sheet was two short, and both gaps sat on a **class engine** rather than on decoration — which is
why they were worth closing. The Warrior's Deep Wounds spreads bleed stacks off a dying bleeder to
*its* neighbours ([Warrior](ABILITIES.md#warrior--the-attrition-engine)) and the Rogue's Fan of Blades spreads the full Envenom stack
([Rogue](ABILITIES.md#rogue--stealth-burst--escape)): both ask you to **read a pack for wounds**, which you cannot do if wounds
are invisible.

They are **recolors, not hand edits**, and that distinction is load-bearing: a recolor cannot touch a
sprite's pixels, only its palette, so the shape has to already be right — and in both cases it is. A
mass with droplets falling out of it is, in reds, dripping blood; a rising wisp is, in greens, venom.
That keeps [DAWNLIKE.md](DAWNLIKE.md)'s *art to author — none* true, because nothing here was drawn.

#### *Asleep* costs no art at all

**A sleeping creature stops animating.** Every creature has a two-frame idle on a global swap
([Rendering & camera](TECH.md#rendering--camera)); *asleep* simply halts it, so the thing visibly stops breathing. No other
status uses stillness, the cue is unmissable at any zoom, and it needs no sprite — which matters
because *asleep* is the Mage's only lasting single-target removal and **breaks on damage**
([Mage](ABILITIES.md#mage--elemental-artillery--control)), so mistaking a sleeper for an active foe is a wasted turn at best.

### How a status reads in classic-glyph mode — the examine screen

**Settled, and settled as a parity question rather than an art one.** A `hex-*` is a tile drawn *over*
a creature and a glyph grid has no room for one, so **classic-glyph mode does not get the hex** —
colour cannot stand in for it either, the glyph scheme having already spent colour on disambiguation
([Glyph bindings](MOBS.md#glyph-bindings-the-ascii-half)).

That is allowed because parity is **obtainable in both modes, not glanceable in both**
([Design principles](UI.md#design-principles)). Tapping any creature opens its [examine](UI.md#examine--one-screen-both-modes)
entry in either mode, and that entry lists every status on it. Tile mode keeps the fast path; glyph
mode pays one tap, which is the difficulty the purist presentation exists for. The consequence for
this doc is a floor, not a caveat: **a status that cannot be named on the examine screen is not
implemented**, whatever hex it has.

**Reduced-motion** ([Accessibility](UI.md#accessibility)) closed with it, because it wanted the same answer. A hex
is animated and the examine screen is static, so every effect here is already skippable without taking
information with it — no third treatment had to be invented.

---

## References
- [MOBS.md](MOBS.md) — the roster that speaks this vocabulary (families, bands, [The roster](MOBS.md#the-roster-by-dawnlike-family) creature tags)
- [STATS.md](STATS.md) — the combat math that consumes it (pipeline [Combat & damage pipeline](STATS.md#combat--damage-pipeline), Armor/Evasion [Defense](STATS.md#defense--armor-vs-evasion-and-the-stealth-cost-of-weight), turn economy [Turn economy](STATS.md#turn-economy--1-action--1-turn))
- [ABILITIES.md](ABILITIES.md) — class kits whose effects use these types/statuses/saves
- [RACES-CLASSES.md](RACES-CLASSES.md) — race intrinsics (save leans, the Orc's flat typed mitigation — but no damage-type resistance)
- [EQUIPMENT.md](EQUIPMENT.md) — the curse flag & Remove Curse; gear carries no resistances
- [VISION.md](VISION.md) — the design philosophy · [PLAN.md](PLAN.md) — the build sequence
