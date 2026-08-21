# Neomoria — Abilities & Spells

The per-class ability kits. This is a **deliberate turn away from Umoria** — instead of
porting Moria's magic/prayer book tables, we author a **curated, self-contained kit per
class**, each tailored to that class's ethos and designed combat. Built on our own systems:
the Stamina/Mana resources in [STATS.md](STATS.md), the saves / damage types / statuses in
[COMBAT.md](COMBAT.md), and the monster families in [MOBS.md](MOBS.md).

**Design decisions:**
- **Curated per-class kits** — each class has a fixed, hand-designed set that unlocks by
  level. Predictable identity, tight to balance. (Not skill-trees, not loot-learned.)
- **Each class owns its kit — no shared pool.** Every class — martial or caster — has its **own**
  authored kit; there is no shared *Arcane*/*Divine* list that classes draw slices from. Overlapping
  ideas are written **per class, with their own name and flavor** — e.g. the Rogue's **Shadowstep**
  and the Mage's **Blink** are the same "short reposition" idea authored twice, *not* one shared spell.
- **No class is framed by a single school; moves still carry a type.** No class is labelled "the
  arcane caster" or "the divine caster." **Every ability that deals damage names one of the ten
  [damage types](COMBAT.md#damage-types)** (physical, arcane, radiant, fire, cold, lightning, acid,
  poison, necrotic, psychic) — the school lives on the *move*, not the *class*. Elemental resists and
  the radiant-vs-undead bonuses key off those per-move types.
- ***Divine* and *Nature* are flavour labels, not damage types.** They mark where an effect comes
  from, and they appear only on rows that deal **no damage** — wards, heals, buffs, roots. A row that
  deals damage must name a real type from the list above, which is why the Ranger's Thornburst is
  **Physical** and its Snare Trap field is **Cold**: "nature magic" is the *source*, never the type
  a resist is checked against. This is what keeps the promise in
  [How abilities tie the systems together](#how-abilities-tie-the-systems-together) that the kits invent no vocabulary.
- **Every class can finish a run alone.** Neomoria is single-player: there is no party to support, so
  a kit that only enables *someone else* is a kit that cannot win. Every class therefore owns a
  credible kill condition of its own — the Priest's is attrition ([Priest](#priest--healing-wards--radiant-judgment)), not assistance —
  and no ability targets an ally, because the only other friendly body in the game is the Ranger's
  companion ([Summons & companions](COMBAT.md#summons--companions)).
- **Six kits, six playthroughs.** Distinctness is enforced, not hoped for: each class owns a set of
  capabilities no other class gets ([Class exclusivity](#class-exclusivity--what-each-class-alone-owns)) and a distinct **resource rhythm**
  ([Per-class kit summary](#per-class-kit-summary)), on top of the primary/secondary stat split ([Classes](RACES-CLASSES.md#classes)).

**Kit shape.** Every class has exactly **15 ability/passive slots**, granted **one per even
character level** — clvl **2, 4, 6, … 30** (the clvl cap is 30, [Character leveling](PROGRESSION.md#character-leveling),
so 15 even levels = 15 slots exactly). There are no tiers — just a flat one-per-even-level ladder.
The roman-numeral phases used in each class's *Leveling arc* prose ([Warrior](#warrior--the-attrition-engine)–[Priest](#priest--healing-wards--radiant-judgment)) are **narrative beats**
describing the through-line, not a grant mechanic.
- **One slot grants exactly one ability.** No row bundles two moves behind a slash — if two ideas both
  deserve to exist they take two slots, and if they don't, one of them isn't in the kit. This is what
  makes "15 slots" an accounting fact rather than a rough figure.
- **Level-1 baselines are separate** — the 0-MP basic attacks / passives granted at
  level 1 (Rogue **Sneak Attack**, Mage **Magic Missile**, Priest **Holy Bolt**) sit *outside* the
  15 even-level slots. They're a level-1 grant, tied to the equipped implement / class identity
  (see the rows marked *lvl 1 · baseline* and [How abilities tie the systems together](#how-abilities-tie-the-systems-together)), not one of the 15.
- **Capstone lands at clvl 30** — the final even-level slot for every class.

**Kit model — *deepen, don't widen*.** The 15 slots are **not** 15
independent buttons. A class gets a *small* set of core abilities early, and the later slots do
one of two things:
- **Upgrade lines** — a later slot **supersedes** an earlier ability with a stronger version
  (Cleave → Whirlwind; Power Attack → Mortal Strike; Blink → Teleport; Cure Light Wounds → Heal). You
  just re-bind the new one over the old hotkey (see the loadout note below); the old one falls away.
- **Synergy passives** — a slot **comes online as a passive** that amplifies abilities you already
  have (scale the 0-MP basic attack, make bleeds ramp harder, widen what counts as a Sneak Attack
  target…). These need to arrive *after* their targets exist, which is exactly what a paced ladder gives.

So the kit **grows** rather than sprawling — which keeps the five hotkeys meaningful (you are never
picking five out of fifteen equals) and serves each class's *Leveling arc* through-line
([Warrior](#warrior--the-attrition-engine)–[Priest](#priest--healing-wards--radiant-judgment)).

**Pacing rule — never three new actives in a row, from clvl 10 on.** Every ability is castable the
moment it is granted, so no grant is ever *unusable* — but the bar is full from the fifth slot
(**clvl 10**) onward, and an ability that can't earn a hotkey is an ability you reach for through a menu
once a fight rather than one that changes how your turns go. **Before clvl 10 the rule does not apply and
cannot**: the first five grants are what *fill* the bar, so every ladder opens with a run of new actives
by construction. From the fifth slot on, a grant lands in one of two ways: a **supersession or a passive**,
which upgrades the rotation you already have, or a **new active**, which only enters the rotation if you
unbind something for it. Three consecutive new actives is three level-ups that can feel like nothing
happened. Each class therefore carries at least one supersession or passive inside clvl 12–18, and the
two best-paced ladders put a synergy passive earlier still — Rogue **Opportunist** at 10 and Ranger
**Kill Zone** at 12, both of which retroactively upgrade everything the class already owns. That is the
shape to copy when a slot moves.

**And its counterpart — never three in a row that add nothing to the bar.** The rule above bounds one
failure mode; this bounds the mirror, because a run of grants you cannot *see* is the same "nothing
happened" from the other side. There are five kinds of grant and only the last is invisible: a **new
active** (a new button), a **supersession** (a stronger ability you re-bind over the old one), a **group
member** (a new option behind a button you already hold, [Ability groups](#ability-groups--several-kit-slots-one-hotkey)), a
**decision-changing passive** (Opportunist widening what counts as a target, Condemnation letting a DoT
walk the pack), and a **pure multiplier** — a percentage with no new decision behind it. The first four
are all felt on the turn they arrive, so only a pure multiplier counts against this bound. The window it
polices is **clvl 24–28**, where **four of six** ladders grant no new button at all — the exceptions are
the Rogue's **Burst of Speed** and the Mage's **Slow**, both at 24. The four are legitimate, because the
supersessions and group members landing there are substantial, which is why the fix when it drifts is to
re-author the *multipliers* in it rather than reorder the ladder.

**A group member does not count as a new active.** A `mode` or `hotkey-group` row
([Ability groups](#ability-groups--several-kit-slots-one-hotkey)) arrives on a button the class **already has bound**, so it never
competes for the bar and never asks you to unbind anything — the level-up hands you a new option behind
an existing tap rather than a new tap. Every kit uses this at least once, and several rows sit inside
runs of new actives on exactly that basis — the Paladin's **Aura of Warding** (12) joining the oath
button, the Priest's **Remove Curse** (16) joining Absolution, the Warrior's **Bulwark** (18) joining
Stances. Count the ladder without them.

**No capstone costs a new button, and that is an invariant rather than a coincidence.** Four arrive as
group members — the Warrior's **Unstoppable**, the Paladin's **Hammer of Wrath**, the Mage's
**Cataclysm** and the Priest's **Day of Judgment** — and the other two either supersede a row the class
already binds (Rogue **Assassinate** over Backstab) or need no hotkey at all (Ranger **Greater
Companion**, [Ranger](#ranger--ranged-control--the-wild)). A clvl-30 reward that has to win a slot off the four abilities you
already rely on is a reward you might not press, and this is what stops the last grant in the game being
the one you leave in a menu.

**Balancing guide — the role budget.** Each class is tuned toward a fixed **Damage / Defense /
Mobility / Utility** weighting (1–5 per axis, every class summing to 12 — parity by distribution,
not total): see [Classes](RACES-CLASSES.md#classes) *Role budget*. When authoring or upgrading
a kit, keep it inside that shape — an ability that overshoots a class's axis weight is spending
budget it doesn't have. Each class below closes with a **Budget note** recording where its kit sits
against that shape and which lever the balance pass should pull if it drifts.

**Score the budget against the whole kit.** Every ability a class learns is castable (the loadout note
below), so **all 15 slots plus the passives count** toward the shape — there is no power a class
"can't get onto the bar," and nothing is refunded by leaving an ability unbound. What a kit is really
bounded by is **what it can afford and what is off cooldown**, so that is where an overshooting kit gets
corrected: the levers are **MP/SP costs and cooldown tiers**, never slot pressure. Two kits with the
same 15 rows can still sit a whole axis apart — but the reason is their pools and their timers, not how
many buttons they can show.

**Slot pressure is a check on the *authoring*, not a lever on the *score*.** The five hotkeys ask a
different question — *does this class's rotation fit in five taps?* — and a "no" is a signal to
**group** rows onto one button ([Ability groups](#ability-groups--several-kit-slots-one-hotkey)) or to reconsider the ladder, never a reason to
mark the class down. Keeping those two questions apart is what stops the budget drifting into "this
class is weaker because it has more buttons," which would be exactly backwards.

**Now written** ([Magnitudes](#magnitudes--what-every-row-actually-costs-and-does)): mana/stamina costs, damage, cooldowns and durations for all 90 rows. Still deferred:
cooldown turn counts (the *tiers* below are fixed; the numbers behind them are not), and any nudging
of *which* even level a given ability lands on.

One deferred dial is **not** a cooldown tier and is easy to lose between two docs: the **frequency of
the Ranger companion's pounce** ([Ranger](#ranger--ranged-control--the-wild)). It fires on the beast's own timer rather than a
player press, so it is tuned as **monster behaviour** ([MOBS.md](MOBS.md)) and not as a gate in the
vocabulary below — but it is a player-facing control effect, so it belongs to this kit's budget.
It is the only ability in any kit that costs the player neither a turn nor a resource.

> **Loadout — every ability is usable; five of them are hotkeys.** A class can cast **anything it has
> learned**, whenever it likes, from the **ability screen** ([HUD & screens](UI.md#hud--screens)) — which pauses the game
> the way the inventory does, and charges the ability's **normal** turn, resource and cooldown. Nothing
> a class learns is ever locked behind a binding, and no kit slot is ever dead weight.
>
> **That the menu is *power-neutral* is a design decision, not an oversight — and it is what protects
> low-tap play.** Reaching an ability costs taps and nothing else: no penalty for using the screen, and
> **no power to be gained by using it**. If breadth were priced as if only five abilities were reachable,
> menu-diving would become the optimal way to play and micro-management would be *correct* — the opposite
> of what this game is for. So the balance stays in **Mana, Stamina and cooldowns**, where a five-button
> player and a menu-diving player meet the same limits, and any play style in between is equally valid.
>
> **The five bindable slots therefore buy *taps*.** They sit in the 6-button left-thumb cluster beside
> the fixed **0-MP basic attack / weapon swing** ([The combat control cluster](UI.md#the-combat-control-cluster)), and they are where a
> class's **rotation** lives — the things it presses every few turns. You set them **between** fights and
> hardly ever change them mid-fight ([The combat control cluster](UI.md#the-combat-control-cluster)); the basic-attack button strikes at the
> active set's range, so you attack ranged *or* melee without moving. **Weapon-set swap can take one of
> the five** ([Weapon-set swap](EQUIPMENT.md#weapon-set-swap--a-primary-and-a-backup-set)), so for several classes the practical shape is **four
> abilities plus the swap**.
>
> **What the five slots *do* constrain is kit design, not class power.** A kit is authored so that each
> class's **rotation fits on the bar** — because a game meant to be played in few taps cannot have its
> core loop living in a menu. Where a needed tool genuinely can't sit in the reserve, that is a signal to
> **group** it onto an existing button ([Ability groups](#ability-groups--several-kit-slots-one-hotkey)), never to re-price the class as
> weaker. Reactive answers are the case that forces it: you need Restoration the turn you are drained, and
> the fix is Absolution being one button ([Priest](#priest--healing-wards--radiant-judgment)) — a **tap** problem solved with a **tap**
> solution.
>
> Three consequences for kit design, all strengthened rather than weakened by this: (1) a kit **should**
> hold more than five — breadth is the point, and the reserve is where per-floor adaptation comes from,
> whether you reach it through the screen mid-fight or re-bind between fights; (2) **straight upgrades
> are fine** — a later ability may simply supersede an earlier one (Whirlwind over Cleave,
> [Warrior](#warrior--the-attrition-engine)), because the old one stops being worth casting; (3) **which five you carry is a real
> decision without being a power decision** — it decides how many taps your plan costs, which in a
> turn-based game is a tempo and attention cost worth making, not a tax on capability.

---

## Ability anatomy & gating

Every row in the six tables below carries the same five fields, so a kit reads as a spec rather than
prose and the balance pass inherits a defined system instead of a pile of adjectives.

| Field | What it says |
|---|---|
| **Lvl** | The even clvl that grants it (or `1 · baseline`) |
| **Ability** | Its name. Names are **class-owned** — a shared idea gets a per-class name (Shadowstep / Blink), and no ability is named after the bare system effect it produces |
| **Effect** | What it does, in the vocabulary of [COMBAT.md](COMBAT.md) |
| **Cost · gate** | What it spends, and what else holds it back (below) |
| **Type / hook** | Its COMBAT damage/effect type, the save it contests, and its **hook** into the rest of the kit (below) |

**Two hook markers, and the difference is load-bearing.** `⤴ X` means this **supersedes X** — X falls
away and you re-bind the successor in its slot. `↳ X` means it **builds on X** — both stay live and
worth binding, because the newer one is a different shape rather than a bigger version. A cone is not
a strict upgrade of a precise bolt (cones clip on walls, [Targeting, range & line of sight](COMBAT.md#targeting-range--line-of-sight)); a
`cd:long` nuke does not replace the `cd:short` ring it grew out of. The distinction is what the *Live
actives* count in [Per-class kit summary](#per-class-kit-summary) is built from — marking a `↳` as `⤴` would erase an ability
the class genuinely still casts, and understate both the kit's real breadth and how much of it is
competing for the five hotkeys.

**When the two tests disagree, "still worth casting" decides.** The marker has a *shape* test and a
*worth-casting* test, and a row can pass one and fail the other — a strictly bigger version of an
ability, granted on a **longer cooldown tier**, is the same shape and still leaves the original worth
keeping. Those go to `↳`, because the *Live actives* count exists to measure what a class really casts,
not how many ideas its ladder contains. **A successor that raises the tier is the standard case**: the
predecessor becomes the cheap, frequent option and the successor the window you save — which is why the
Priest keeps both rungs of its ward line and its radiance line, the Ranger keeps an instant root beside a
placed trap, the Paladin keeps a `cd:short` throw beside a `cd:long` detonation, and the Mage keeps an
untimed blast beside the erasure it grew into.

**A `↳` two-rung line is what earns a group.** Both rungs stay live, they answer the same question at two
tiers, and you are never casting both on one turn — so they share one button and keep their own timers
([Ability groups](#ability-groups--several-kit-slots-one-hotkey)). It is the most common shape in the roster, and it is why the *Live
actives* and *Buttons* columns diverge as much as they do ([Per-class kit summary](#per-class-kit-summary)).

**The exception is a successor that makes its predecessor pointless rather than cheaper**, which takes
`⤴` however alike the two look. The Priest's **Heal** is that case: Spirit Shell banks healing past full
as a ward from clvl 14 ([Priest](#priest--healing-wards--radiant-judgment)), so there is no longer any such thing as over-healing a
top-up, and the small heal has nothing left to be better at.

### Cost

Follows the **cost rule** ([Resources](STATS.md#resources--three-first-class-pools)): **martial maneuvers cost SP**;
**spells and non-martial specials cost MP**. A cost never draws a pool its class lacks.

`SP` · `MP` · `SP/turn` (a channel, paid each turn you hold it) · `free` (no pool — the level-1
baselines) · `passive` (always on, never pressed).

### Gate

Two things throttle an ability — **what it costs** and **how often it can fire** — and which one does
the work is a **per-class choice**, not a global default. See [Cooldown density](#cooldown-density--the-third-identity-axis).

| Gate | Meaning |
|---|---|
| `—` | Cost is the only gate |
| `cd:short` / `cd:med` / `cd:long` | Qualitative cooldown tiers. The **tiers are fixed here**; their turn counts are balance-pass |
| `unseen` | Requires you to be unseen ([Skills](STATS.md#skills--stealth--perception-kept) Stealth) |
| `on-hit` / `on-crit` / `on-kill` | A passive that fires on that event |
| `vs bleeding` / `vs low-HP` | Requires that state on the target |
| `needs shield` | Requires a shield in the off-hand ([Loadout](EQUIPMENT.md#loadout--main-hand--off-hand-per-class)) |
| `set:melee` / `set:ranged` | Weapon-conditional — live only with that weapon set active, so swapping sets changes *which abilities work*, not just the weapon ([Weapon-set swap](EQUIPMENT.md#weapon-set-swap--a-primary-and-a-backup-set)). **Worn only where a class genuinely has both kinds of set**, which is the **Rogue** alone: its thrown set turns its stealth openers off, so `set:melee` is the only half of the pair any row carries. A gate that can never fail is not a gate, which is why the Paladin (two melee sets) and the Ranger (two ranged sets) carry none — and why `set:ranged` is defined but unworn, held for a kit that mixes both the other way round |
| `channel` | Repeats once per turn for as long as you hold it ([Turn economy](STATS.md#turn-economy--1-action--1-turn)) |
| `needs implement` | The casters' 0-MP bolt — no wand/staff/tome, no bolt ([Implements](EQUIPMENT.md#implements-wand-staff--tome--how-casters-hold-a-weapon)) |
| `mode` | One of a set of **mutually exclusive persistent states** — only one is ever live, and switching costs a turn plus the set's shared cooldown ([Ability groups](#ability-groups--several-kit-slots-one-hotkey)) |
| `hotkey-group` | Shares one bindable button with its siblings, purely for the tap. Keeps its **own** cooldown ([Ability groups](#ability-groups--several-kit-slots-one-hotkey)) |

**Condition gates spend only the existing vocabulary.** Every state a gate names — *asleep, stunned,
paralyzed, rooted, blinded, feared, confused, bleeding, poisoned, chilled/slowed* — is already in
[Status effects & their saves](COMBAT.md#status-effects--their-saves). This pass adds **no new statuses and no new damage types**; a
kit that needed one would be a kit reaching outside the shared language.

### Cooldown density — the third identity axis

Cooldowns aren't a rare exception applied on top of a resource economy; **which of the two throttles a
class is part of what the class *is***. This sits alongside the primary/secondary stat split
([Classes](RACES-CLASSES.md#classes)) and the resource rhythm ([Per-class kit summary](#per-class-kit-summary)) as the third thing that
makes two kits with similar vocabulary feel unalike.

**Count the timers a class can still be waiting on at clvl 30**, not the rows that were granted with
one. A superseded ability takes its cooldown with it, and a **`mode` set shares a single timer across
its members** — a `hotkey-group` does not ([Ability groups](#ability-groups--several-kit-slots-one-hotkey)), so only the Paladin's oaths
collapse. This is the same live-rows discipline the role budget uses.

| Pacing | Class | Timer rows granted | Live at 30 | Independent timers | What actually limits you |
|---|---|:--:|:--:|:--:|---|
| **Resource-paced** | Warrior | 4 | 4 | **4** | The pool. SP regenerates fast, so a maneuver is nearly always *ready* — what you run out of is Stamina, mid-swing |
| **Mixed** | Ranger | 5 | 4 | **4** | Shots are cost-paced; the trap, Thornburst, the heal and the beast are timer-paced. Entangle stays live beside the trap and carries no timer of its own — they share a button but not a sweep — so the class keeps an *untimed* root under everything else |
| **Mixed** | Mage | 6 | 5 | **5** | Bolts are cost-paced; the escapes, the disables and the resist are timer-paced |
| **Mixed** | Rogue | 7 | 6 | **6** | The **blades carry no timer at all** — every point of its damage is cost-paced. The sweeps sit entirely on the disappearances, so what a Rogue waits on is an *exit*, never a kill |
| **Cooldown-paced** | Paladin | 11 | 9 | **7** | Timers, and on the **core**. The oaths are a `mode` set collapsing three rows into one timer, which is why it waits on fewer than its eleven timer rows suggest |
| **Cooldown-paced** | Priest | 10 | 9 | **9** | Timers on almost everything, and **all of them independent** — its three groups share buttons and never cooldowns, and only the heal line retires a sweep. A deep MP pool spent on wards, heals and zones, where cost alone would let it hold all of them up at once. The timer is what makes "which one, now?" a question |

**The tier is about *what* the timers sit on, not how many there are.** The Rogue waits on **six**
independent sweeps against the Paladin's seven and is still resource-paced in the sense that matters:
none of them gate its damage. The Paladin and Priest are cooldown-paced because the timers sit on the wards, heals and auras
that *are* their budget — a Priest at full mana can still be out of answers.

The **Priest is the clear outlier at nine independent timers** — against the Paladin's seven, and it
carries one supersession in fifteen slots to retire one. That
follows from two things at once. Its ladder **retires almost nothing**: both rungs of the ward line and
both of the radiance line stay worth casting, because each successor raises the cooldown tier rather than
replacing its predecessor ([Ability anatomy & gating](#ability-anatomy--gating)), so a granted sweep is a sweep the class waits on
at clvl 30. And its groups share buttons but never cooldowns: the class that owns the game's reactive
answers can bring all of them, and its timers, not its slots and not its mana, decide which one it has
this turn. That is the sharpest expression of cooldown-pacing in the roster, and it makes the
individual tiers behind Cleanse, Remove Curse and Restoration a **first-order balance lever**
([Priest](#priest--healing-wards--radiant-judgment)) rather than a detail behind a group.

Two consequences the balance pass inherits:

- **The cluster shows timers, and for two classes it shows a lot of them.** That is legible state, not
  a UI failure — but it does mean the cooldown treatment has to stay readable with several slots
  sweeping at once ([The combat control cluster](UI.md#the-combat-control-cluster)).
- **Cooldown tiers are a real balance lever for the cooldown-paced classes**, a partial one for the
  Rogue (they price its escapes, never its burst), and a near-dead one for the Warrior, where the SP
  cost and regen rate do the work instead.

---

## Magnitudes — what every row actually costs and does

> **This section pins numbers, on the same terms [GENERATION.md](GENERATION.md) does.** Every constant
> carries a **starting value marked `†`**; the **tiers are the decision, the numbers are scaffolding**,
> and every assertion is checked by the [balance harness](TECH.md#the-balance-harness).

**Ninety abilities × four numbers each would be 360 hand-authored values.** Instead every row carries a
**tier** on each axis and the tier resolves to a number — exactly as a creature carries an
[archetype rather than a statline](MOBS.md#the-archetype-multipliers). Retuning the game is then
retuning six tiers, not hunting through six kit tables.

### Cost is a fraction of the class's *nominal* pool

```
nominal_pool(class, pool, clvl) = the pool the class's own GROWTH gives it at that clvl,
                                  with nothing gear contributes
cost(tier, class, pool, clvl)   = max(1, round(COST[tier] · nominal_pool(…)))
```

| Tier | Fraction | Warrior MP | Mage MP | Warrior SP | Rogue SP |
|---|:--:|:--:|:--:|:--:|:--:|
| **light** | 0.06 † | 2 | 8 | 5 | 8 |
| **medium** | 0.12 † | 3 | 16 | 11 | 15 |
| **heavy** | 0.25 † | 7 | 34 | 22 | 32 |
| **channel** | 0.10 †/turn | 3 | 14 | 9 | 13 |

*(at clvl 30. `nominal_pool` reads the [growth matrix](RACES-CLASSES.md#stat-growth--the-matrix) through
the pool formulas in [Resources](STATS.md#resources--three-first-class-pools) — a pool **is** its stat
term, so there is no per-class `/lvl` rate for it to read.)*

**Two properties are the whole reason cost is not a flat table**, and the first was found by the
harness rather than by review:

- **The same tier is a different number per class, because it is priced against *that class's* pool.**
  A flat table priced for a caster makes the **Warrior unable to cast its own capstone** — Unstoppable
  once came out at 49 MP against a 40 MP pool. The Warrior and Rogue hold deliberately shallow Mana
  pools, so a stance has to be priced against *those*: at clvl 30 a heavy costs the Warrior **7 MP**
  and the Mage **34**, and both are a quarter of what that class actually has.

  > **This is why `nominal_pool` had to be re-based rather than left alone.** It formerly read
  > `POOL_BASE + class.growth[pool] · clvl`; with the per-class rates deleted that expression loses its
  > only per-class term, so every cost would have gone flat **and identical across all six classes** —
  > precisely the failure this bullet exists to prevent. Reading the matrix instead keeps the property
  > and needs no new number.
- **The gear half of the pool is excluded, so gear buys casts.** `nominal_pool` counts only what
  growth gives you, while the *actual* pool also carries what gear adds
  ([Resources](STATS.md#resources--three-first-class-pools)). A Mage that invests in INT therefore gets
  **more casts of the same spell**, which is what makes a casting stat pay twice — for power and for
  endurance.

### The other axes

| Axis | Tiers |
|---|---|
| **Cooldown** | `cd:—` 0 · **`cd:short`** 4 † · **`cd:med`** 10 † · **`cd:long`** 25 † turns |
| **Damage** | `light` 0.6× · `aoe` 0.8× · **`standard` 1.3×** · `heavy` 1.9× · `burst` 2.6× — of a **basic attack** ([Step 2](RESOLUTION.md#step-2--damage)) |
| **DoT tick** | **0.30×** † of a basic attack, per turn, for the row's duration |
| **Duration** | `brief` 2 · `short` 4 · `med` 8 · `long` 15 † turns |
| **Heal** | `light` 0.15 · `medium` 0.30 · `large` 0.50 † — of **max Health** |
| **Mitigation** | `light` 0.10 · `medium` 0.20 · `heavy` 0.35 † — of **incoming damage**, while the ward is up; stacked wards multiply their leftovers and cap at **`MIT_CAP` 0.50** † |
| **Control** | `soft` 0.35 · `hard` 1.00 † — the share of the target's **actions denied**, for the row's duration, if it beats the [save](RESOLUTION.md#landing-one--potency-against-save) |

> **Mitigation and Control were the two missing axes, and their absence was silently un-scoring a third
> of the game.** With only the five above, a row that costs a resource, runs a cooldown and puts up a
> ward resolved to *nothing* — and **32 of the 71 active rows are exactly that shape**. The classes it
> hit are not random: they are the ones whose budget is concentrated on those axes. The **Paladin's
> Defense 5 is five ward rows**, the **Priest's Utility 5** is wards and cleanses, and the **Ranger's
> Utility 4** is snares. Scored without them, the Paladin measured as the *fourth* most durable class
> in the game while holding the roster's only Defense 5; scored with them it is the first, by a factor
> of two ([the class pass](TECH.md#the-balance-harness)).
>
> **Mitigation is a fraction of incoming damage rather than a place in the pipeline**, which is what
> lets a ward compose with the resist ladder and with Armor instead of needing its own step in
> [attack resolution](RESOLUTION.md#attack-resolution--the-five-steps). `MIT_CAP` is the same promise
> [`ARMOR_SOFT`](RESOLUTION.md#step-5--mitigation) makes from the other side: **no stack of wards is
> immunity**, and without it the Paladin holds three at once and arrives at 75% reduction.
>
> **Control is "how much of a turn does this take away", which is the one reading that makes a root, a
> slow and a sleep commensurable** — they differ in *how much*, not in kind. It is also why control is
> scored here and **not** on the Defense axis: taking an enemy's turn away is
> [Utility](RACES-CLASSES.md#role-budget--the-balancing-guide) by the role budget's own definition, and
> measuring durability against a *single* creature let a hard-control row read as outright immunity.

**Some rows are none of the above, and they say so.** A `kind` — `mobility` · `tempo` · `stealth` ·
`buff` · `debuff` · `summon` · `cleanse` — is what a Blink, an Unstoppable, a Vanish or a Remove Curse
carries instead of a magnitude. These are real effects that a damage-and-durability model cannot score,
and naming the kind is how the harness reports *"not modelled"* honestly rather than counting them as
broken rows. **Every one of the 71 active rows now resolves to a magnitude or declares a kind.**

**Damage is a multiple of your basic attack rather than an absolute**, so an ability scales with the
weapon and stat it is used with and never needs its own `iLvl` curve. `cd:short` is deliberately
shorter than a standard fight (**4 turns against 2.6–4.0 to kill**,
[survivability](MOBS.md#what-survivability-actually-measures)) and `cd:long` deliberately longer, which
is what makes the two read as *rotation* and *emergency*.

> **`standard` is 1.3× and not 1.0×, and that floor holds up the whole table.** A basic attack is
> **free**; an ability that costs a resource and lands the same damage is worth nothing, so no damage
> row may be priced at or below a swing. Setting it at 1.0 was caught by
> [the Balor scoring](MOBS.md#the-balor-scored-against-all-six-kits): the Mage and Rogue auto-attacked
> for 90–100% of the fight, because every single-target row they owned was worse than swinging.
>
> **`light` and `aoe` sit below 1.0 deliberately and are not exceptions.** A `light` row's damage is in
> its **DoT**, not its hit — Rend and Envenom are worth a turn for the 0.30×/turn they leave behind,
> which over an 8-turn duration is 2.4 basic attacks on top of the 0.6 they land. And `aoe` is
> **per target** on a row that hits several, so it is correctly *worse* against one.

### The assignment

Cost tier · damage · cooldown · duration, per row. `—` is "not applicable"; passives cost nothing and
are gated by their trigger ([Gate](#gate)).

| # | Warrior | | # | Rogue | |
|:--:|---|---|:--:|---|---|
| 2 | Power Attack | `med` · burst | 2 | Backstab | `med` · burst |
| 4 | Rend | `light` · light · dur 8 | 4 | Poison Blade | `light` · dur 8 · buff |
| 6 | Cleave | `med` · aoe | 6 | Smoke Bomb | `med` · cd 4 · dur 4 · stealth |
| 8 | Shield Bash | `med` · light · dur 2 · ctrl:hard | 8 | Shadowstep | `light` · cd 4 · mobility |
| 10 | Charge | `med` · standard · cd 4 · dur 2 · ctrl:soft | 10 | Opportunist | *passive* |
| 12 | Sunder Armor | `light` · light · dur 8 · debuff | 12 | Caltrops | `med` · cd 4 · dur 8 · ctrl:soft |
| 14 | Deep Wounds | *passive* | 14 | Fan of Blades | `med` · aoe |
| 16 | Taunt | `med` · cd 4 · dur 4 · ctrl:soft | 16 | Envenom | `light` · light · dur 8 |
| 18 | Bulwark | `med` · cd 4 · dur 2 · mit:heavy | 18 | Cloak of Shadows | `med` · cd 10 · dur 2 · stealth |
| 20 | Whirlwind | `channel` · aoe / turn | 20 | Vanish | `med` · cd 25 · dur 2 · stealth |
| 22 | Execute | `heavy` · heavy | 22 | Shadow Dance | *passive* |
| 24 | Mortal Strike | `heavy` · burst · dur 8 | 24 | Burst of Speed | `heavy` · cd 25 · dur 2 · tempo |
| 26 | Bloodthirst | *passive* | 26 | Find the Gap | *passive* |
| 28 | Sudden Death | *passive* | 28 | Shadow Walk | `med` · cd 4 · mobility |
| 30 | Unstoppable | `heavy` · cd 25 · dur 4 · tempo | 30 | Assassinate | `heavy` · burst |

| # | Ranger | | # | Paladin | |
|:--:|---|---|:--:|---|---|
| 2 | Aimed Shot | `med` · standard | 2 | Smite | `med` · standard |
| 4 | Hunter's Mark | `light` · dur 15 · debuff | 4 | Lay on Hands | `med` · cd 10 · heal 0.30 |
| 6 | Multishot | `med` · aoe | 6 | Shield of Faith | `med` · cd 10 · dur 8 · mit:heavy |
| 8 | Entangle | `med` · dur 4 · ctrl:hard | 8 | Aura of Valor | `med` · cd 10 · buff |
| 10 | Animal Companion | `heavy` · cd 25 · summon | 10 | Cleansing Light | `med` · cd 10 · heal 0.30 |
| 12 | Kill Zone | *passive* | 12 | Aura of Warding | `med` · cd 10 · dur 8 · mit:medium |
| 14 | Snare Trap | `med` · cd 4 · dur 8 · ctrl:soft | 14 | Rebuke | `med` · light · cd 4 · dur 4 |
| 16 | Elemental Arrows | `med` · dur 8 · buff | 16 | Hammer of Light | `med` · aoe · cd 4 |
| 18 | Marked Shot | `med` · heavy · dur 15 | 18 | Righteous Fury | *passive* |
| 20 | Cure Wounds | `med` · cd 10 · heal 0.30 | 20 | Aura of Courage | `med` · cd 10 · buff |
| 22 | Thornburst | `med` · aoe · cd 4 · dur 4 | 22 | Consecrate | `med` · light · cd 10 · dur 8 |
| 24 | Volley | `heavy` · aoe | 24 | Aura of Retribution | *passive* |
| 26 | Elemental Mastery | *passive* | 26 | Holy Shield | `med` · cd 10 · dur 8 · mit:medium |
| 28 | Pack Bond | *passive* | 28 | Redemption | *passive* |
| 30 | Greater Companion | `heavy` · cd 25 · summon | 30 | Hammer of Wrath | `heavy` · heavy · cd 25 |

| # | Mage | | # | Priest | |
|:--:|---|---|:--:|---|---|
| 2 | Firebolt | `light` · standard | 2 | Cure Light Wounds | `light` · cd 4 · heal 0.15 |
| 4 | Frost Bolt | `light` · standard · dur 4 | 4 | Bless | *passive* |
| 6 | Blink | `med` · cd 25 · mobility | 6 | Searing Judgment | `med` · light · dur 8 |
| 8 | Sleep | `med` · cd 4 · dur 4 · ctrl:hard | 8 | Cleanse | `light` · cd 4 · cleanse |
| 10 | Poison Cloud | `med` · aoe · dur 8 | 10 | Holy Nova | `med` · aoe · cd 4 · heal 0.15 |
| 12 | Fireball | `heavy` · aoe | 12 | Protection from Evil | `med` · cd 10 · dur 8 · mit:medium |
| 14 | Arcane Barrage | *passive* | 14 | Spirit Shell | *passive* |
| 16 | Chain Lightning | `heavy` · aoe | 16 | Remove Curse | `heavy` · cd 25 · cleanse |
| 18 | Resist Element | `med` · cd 10 · dur 8 · mit:medium | 18 | Turn Undead | `med` · light · cd 4 · dur 4 |
| 20 | Cone of Cold | `heavy` · aoe · dur 4 | 20 | Heal | `heavy` · cd 10 · heal 0.50 |
| 22 | Teleport | `heavy` · cd 25 · mobility | 22 | Restoration | `med` · cd 10 · cleanse |
| 24 | Slow | `med` · cd 4 · dur 4 · ctrl:soft | 24 | Condemnation | *passive* |
| 26 | Arcane Siphon | *passive* | 26 | Divine Conduit | *passive* |
| 28 | Spell Penetration | *passive* | 28 | Sanctuary | `heavy` · cd 25 · dur 2 · mit:heavy |
| 30 | Cataclysm | `heavy` · heavy · cd 10 | 30 | Day of Judgment | `heavy` · heavy · cd 25 |

### The self-check

| Assertion | What its failure looks like without the check |
|---|---|
| Every ability is **affordable at the level it is granted** | A level-up handing you something you cannot cast — visible at exactly one level, and nowhere else |
| Every ability affords **at least 3 uses** from a full pool when granted | A row that is technically castable and practically ornamental |
| All six kits carry exactly 15 slots, one per even level 2–30 | A kit quietly short a rung, or two on the same level |
| Every non-passive draws SP or MP | An ability costing a resource its class does not run on |
| **No Mage or Priest ability costs Stamina** | The `†` claim that their SP buys sprinting and nothing else, silently false |
| The Warrior can hold Whirlwind **8–30 turns** (it holds 25) | The one channel in the game being either free or unusable |
| `cd:short` recycles inside a standard fight and `cd:long` does not | Rotation and emergency reading as the same thing |

**The thinnest row per class**, at the level it arrives — the number the balance pass will move first:

| Class | Thinnest row | Uses when granted | At clvl 30 |
|---|---|:--:|:--:|
| **Warrior** | Unstoppable (30) | 4 | 4 |
| **Rogue** | Burst of Speed (24) | 3 | 4 |
| **Ranger** | Animal Companion (10) | 4 | 7 |
| **Paladin** | Hammer of Wrath (30) | 6 | 6 |
| **Mage** | Teleport (22) | 6 | 10 |
| **Priest** | Remove Curse (16) | 6 | 9 |

*(The Warrior's capstone and the Rogue's tempo spike sit at 3–4 uses by construction: they are the
rows their kits are built to spend everything on. Everything else sits higher because those pools are
what they are — and every one of these rises with gear, since [cost excludes the gear half of the
pool](#cost-is-a-fraction-of-the-classs-nominal-pool).)*

---

## Ability groups — several kit slots, one hotkey

A group shares **one hotkey** among several related rows. It buys no power — every one of those rows was
castable already (the loadout note above) — so what a group is *for* is **taps**: it lets a class whose
kit contains a set of near-neighbours keep its whole rotation under the thumb instead of spending three
of five slots on one idea, or reaching into a menu every time the answer changes.

That makes grouping the design's main tool for holding the tap count down — the tool that turns a
ten-button kit into a seven-button one without deleting a row or re-pricing a class. **Every kit holds at
least one**, and what may and may not be grouped is therefore **a rule rather than a preference**: a
group that swept up unrelated abilities would shrink the tap count by making the picker itself the menu.

**One of the shapes is a mechanic in its own right; the rest are tap savers**, and that difference is
the only thing worth reading off this table:

| Shape | Kit slots | Hotkeys | What it is |
|---|:--:|:--:|---|
| **Parameterized ability** | 1 | 1 | **One ability with an argument** — *which* element to imbue, *which* damage type to resist. The picker chooses a parameter, not a different ability, so it has nothing to do with slots at all |
| **Mode group** | one per mode, each on its own even level | 1 | **A real mechanic: mutually exclusive persistent states.** Only one mode is ever live, whatever you have bound. Switching costs **a full turn** + the incoming mode's resource + the group's **shared cooldown** — and it costs that from the ability screen too, because the exclusivity is a property of the *effect*, not of the button |
| **Hotkey grouping** | one per member | 1 | **Tap saver.** Independent abilities, each with its **own cooldown**, sharing one button and a long-press picker. Nothing about the *effects* or their reachability changes — what changes is that switching between them is a long-press instead of a menu, and that the set costs one slot instead of one each. Legal in exactly **three shapes** (below), each a form of *one question, several answers*; never as a way to fold an unrelated kit onto one button |
| **Weapon-set swap** | none — universal | 1 if bound | A full turn and no resource, bound or reached from the equipment screen. The archetype the mode group is modelled on |

**Kit slots are still not hotkeys.** Every mode and every member costs **one of the 15**, granted on its
own even level ([Character leveling](PROGRESSION.md#character-leveling)). That is what keeps "15 slots" an accounting fact.

**Out of combat, switching is free and instant** — reconfigure between fights at no cost, exactly as
weapon sets do.

**The three shapes a hotkey group may take.** A group is legal when its members answer **one question**.
There are three ways that happens, and every group in the roster is one of them:

| Shape | The question it answers | Where it lands |
|---|---|---|
| **Two rungs of one delivery** | *which tier of this, now?* | Ranger **Snares** · Paladin **Hammers** · Mage **Conflagration** · Priest **Wards** · Priest **Radiance** |
| **Interchangeable answers** | *which flavour of the same job?* | Mage **Bolts** (which element) · Rogue **Shadows** (which way out) |
| **Unrelated, one at a time** | *which of these do I need this turn?* | Priest **Absolution** · Warrior **Stances** |

The first is the most common and falls straight out of the `↳` marker ([Ability anatomy & gating](#ability-anatomy--gating)): a
successor that raises the cooldown tier leaves both rungs live, and two live rungs of one line are a
group by construction. The third is the rarest and the hardest to justify — it is legal only because you
are never having two of its answers at once.

**How many groups a kit gets follows how wide the kit is.** The Ranger holds one and the Priest three,
because a wide axis is a lot of taps and the Priest owns the widest ([Role budget](RACES-CLASSES.md#role-budget--the-balancing-guide)). That is a
consequence, not a licence: a class reaching for a *fourth* has a ladder problem rather than a button
problem, and the answer there is a supersession.

One boundary still worth stating, worked from a real case:

- **Persistent modes only, for the mode group.** A short, reactive button can't be a mode: the Warrior's
  **Bulwark** is a *1-turn* brace, so spending a turn to switch into it would leave nothing to brace
  for. Its **Stances** are therefore a `hotkey-group` and not a `mode` set ([Warrior](#warrior--the-attrition-engine)) — the tempo
  cost that makes the mode group fair is the same thing that makes it wrong here. That is the whole
  difference between the two shapes: a mode is a state you **wear**, a hotkey group is a shelf you
  **reach along**.

> **Where each shape lands in the kits.** The **Paladin's auras** are the game's one **mode group**:
> their exclusivity is a property of the oath rather than of the button, so it holds however you reach
> them ([Paladin](#paladin--durable-smiter)).
>
> The other nine are `hotkey-group`s, and the tap each one saves arrives on a different rhythm. The
> **Priest's Absolution** groups three *unrelated* emergencies — a status, a curse, a drained stat —
> where the tap you save is at the **worst possible moment**: you reach for it the turn the world does
> something to you ([Priest](#priest--healing-wards--radiant-judgment)). The **Warrior's Stances** is that shape read the other way
> round: three unrelated things you *elect* to spend, one at a time, out of the one pool a martial barely
> has ([Warrior](#warrior--the-attrition-engine)). The **Mage's Bolts** groups three *interchangeable* answers to one question,
> *which type does this thing not resist* — where the tap you save recurs **constantly**, because a
> class whose Damage 5 **is** its breadth changes element more often than anything else in the roster
> ([Mage](#mage--elemental-artillery--control)); the **Rogue's Shadows** is that same shape pointed at survival, three ways of not
> being there under one thumb, which is what lets a four-slot kit field a Mobility 5
> ([Rogue](#rogue--stealth-burst--escape)).
>
> The remaining five are **two-rung lines**, and they are most of why the *Buttons* column sits so far
> below *Live actives* ([Per-class kit summary](#per-class-kit-summary)): the Ranger's **Snares**, the Paladin's **Hammers**, the
> Mage's **Conflagration**, and the Priest's **Wards** and **Radiance**. In each, the cheap frequent rung
> and the expensive saved rung answer one question at two tiers, both stay worth casting, and you never
> press both on one turn. The Ranger's is the one that also answers a *reactive* tap — a root cast on the
> thing that just closed cannot be planned for at the stairs any more than a cleanse can
> ([Ranger](#ranger--ranged-control--the-wild)). Rare-but-urgent, frequent-but-routine and two-rungs-of-one-line are all good
> reasons; **no group shares a cooldown, and none adds a point of power to its class.**
>
> **What is deliberately *not* grouped is the rest of the Mage's AoE.** With Fireball and Cataclysm read
> as one placed-blast line, what remains is **Poison Cloud, Cone of Cold and that line** — a lingering
> field, an aimed cone and a tapped blast ([Targeting, range & line of sight](COMBAT.md#targeting-range--line-of-sight)) — three different
> *shapes* answering three different tactical questions, so they compete for slots like everything else.
> That boundary is what keeps the group honest: **one question, several answers** may be grouped; several
> questions may not. It is also why the test is a **shape** test and never a **school** test — the two
> fire spells group, and the fire and the cold do not.

---

## Warrior — the attrition engine

*Stamina-driven, plus a small MP pool for its stances* ([Resources](STATS.md#resources--three-first-class-pools)). Sustained
melee attrition; the baseline martial the mob damage-types are tuned against. Best at reliably
landing heavy hits (mastery = accuracy for big weapons, no extra hits) and martial AoE — no spells,
all pressure.

**How it plays.** Walk in and swing (free weapon attack); Stamina regenerates fast, so a
maneuver is always ready. Open with Power Attack for a burst and Rend to stack a bleed, let the
DoT tick while you keep swinging, and Execute once they drop low. From clvl 24 those two openers collapse
into one — **Mortal Strike** hits harder than Power Attack *and* opens the wound Rend used to, so burst
and bleed become a single press and the freed slot goes to Charge. Your three **Stances** sit under one
thumb ([Ability groups](#ability-groups--several-kit-slots-one-hotkey)) and share the small MP pool, so which one you spend is a
few-times-a-fight decision rather than a rotation. There's no heal button in the kit —
sustain comes from your potion belt ([Class interplay](CONSUMABLES.md#class-interplay)) and, late, from
*killing things that are already bleeding* (Bloodthirst). That's the attrition bargain: the Warrior is
the only class that cannot disengage, so every fight it starts is a fight it has to finish.

**Leveling arc — escalating unstoppability** (the more it's swarmed, the more it feeds; the
deeper it goes, the harder it is to stop). **I** land crushing single hits and open wounds →
**II** learn to punish clusters and stagger (Cleave, Shield Bash) and finally *close the gap*
(Charge) → **III** become an anchor that debuffs what you can't one-shot (Sunder Armor) and
refuses to move (Bulwark, Taunt), while wounds start spreading on their own (Deep Wounds) → **IV** a
grinder that channels a whole-ring spin (Whirlwind), finishes the wounded (Execute), and *feeds on
the bleeding* (Mortal Strike, Bloodthirst, Sudden Death) → **V** *Unstoppable*: ignore stun/slow and
just keep coming.

**Sample loadout.** *Early:* Power Attack · Rend · Cleave · Charge · Shield Bash. *Late:* Whirlwind ·
Execute · Mortal Strike · **Stances** · Charge — the group puts Bulwark, Taunt and Unstoppable behind one
tap, which is what lets the kit's only engage stay on the bar (or bind the weapon swap over Charge to
trade 2H reach for a shield mid-fight, the one class decision that turns `needs shield` on and off).

| Lvl | Ability | Effect | Cost · gate | Type / hook |
|:--:|---------|--------|---|-------------|
| 2 | **Power Attack** | Trade accuracy for a big single hit | `SP` · — | Physical; STR |
| 4 | **Rend** | A savage tear that applies a stacking *bleeding* DoT — each stack ramps the damage; the Warrior's dedicated attrition tool | `SP` · — | Physical; STR |
| 6 | **Cleave** | One strike against the adjacent enemies **in front** (the arc you aim on use, [Targeting, range & line of sight](COMBAT.md#targeting-range--line-of-sight)), not the full ring | `SP` · — | Physical AoE |
| 8 | **Shield Bash** | *Stunned* + knockback | `SP` · `needs shield` | Physical; Fort save |
| 10 | **Charge** | Close to a distant enemy and hit it; target briefly *rooted* on arrival — the engage a pure-melee kit otherwise lacks | `SP` · `cd:short` | Physical; STR; Reflex |
| 12 | **Sunder Armor** | Lower target Armor (stacking debuff) | `SP` · — | Physical debuff |
| 14 | **Deep Wounds** *(passive)* | Bleed stacks ramp harder, and a *bleeding* foe's death **spreads its remaining stacks to the foes adjacent to it** — the more bodies press in, the faster the whole pack rots | `passive` · `on-kill`, `vs bleeding` | Physical; passive · ↳ **the bleed line** |
| 16 | **Taunt** | *(stance)* Force nearby foes to break off and close on you — it **drags a Ranged or Caster foe out of its kiting position** and pins a Summoner to its own summons ([Behavior archetypes](COMBAT.md#behavior-archetypes)); small Armor while holding. The reach a pure-melee kit otherwise has to walk for, and the **first member of the Stances group** | `MP` · `hotkey-group`, `cd:short` | Will save |
| 18 | **Bulwark** | *(stance)* Brace: big Armor + can't be moved, 1 turn | `MP` · `hotkey-group`, `cd:short` | self |
| 20 | **Whirlwind** | **Channeled** 360° spin — **one** attack against **every** adjacent enemy (the whole ring) **each turn** you hold it, sustained as long as you can afford it; the full-ring upgrade of Cleave. **No dead turns: one attack against each adjacent foe per turn, and no weapon-driven extra hits on top** ([Turn economy](STATS.md#turn-economy--1-action--1-turn)) | `SP/turn` · `channel` | Physical AoE · ⤴ **Cleave** |
| 22 | **Execute** | Bonus damage scaling as target HP drops | `SP` · `vs low-HP` | Physical |
| 24 | **Mortal Strike** | A heavier single hit that applies **two stacks** of *bleeding* **with no save** (it has already landed) and *stuns* on a crit — the successor that folds the opener into the burst, so the bleed engine runs off **one** button instead of two | `SP` · — | Physical; STR · ⤴ **Power Attack** · ⤴ **Rend** |
| 26 | **Bloodthirst** *(passive)* | A *bleeding* foe's death restores Stamina and a little Health — the kit's only sustain, and it only pays out on wounds you opened yourself | `passive` · `on-kill`, `vs bleeding` | passive · ↳ **the bleed line** |
| 28 | **Sudden Death** *(passive)* | **Execute fires on any *bleeding* foe, whatever its HP** — the finisher stops waiting on the health bar and starts keying off the wound you opened, though its damage still scales as that bar drops; an Execute **kill refunds its cost** | `passive` · `on-kill`, `vs bleeding` | passive · ↳ **Execute** · ↳ **the bleed line** |
| 30 | **Unstoppable** *(capstone)* | *(stance)* Immune *stun/slow* + **haste** (extra action/turn, [Turn economy](STATS.md#turn-economy--1-action--1-turn)), short duration — the last member of Stances, so the capstone lands on a button the Warrior has held since clvl 16 | `MP` · `hotkey-group`, `cd:long` | self |

> **Charge's *movement* is not scored by the balance harness, and the Warrior's numbers are an
> over-estimate because of it.** The row resolves as damage plus a root; the harness has no positions
> to move through, so the one ability in the kit whose stated purpose is closing contributes nothing to
> closing ([the balance harness](TECH.md#the-balance-harness)). Every measured Warrior approach cost is therefore a
> **ceiling**, exactly as the [Rogue's](#rogue--stealth-burst--escape) are for the mirror-image reason.
> The Paladin is the honest case in that comparison: it carries **no gap-closer at all** and walks the
> whole distance, which is part of why it is the only Defense 5 in the roster.

> **Resource rhythm — SP is the swing, MP is the stance.** Every maneuver costs **Stamina** *except*
> the three **stances** — **Bulwark, Taunt, Unstoppable** — which draw the Warrior's small **MP** pool
> ([Resources](STATS.md#resources--three-first-class-pools)). *Stance* here names something you **spend**, never a state you wear:
> Bulwark braces for a single turn, Taunt is an instant compulsion, and Unstoppable is a short burst of
> immunity. None of them is a `mode` ([Ability groups](#ability-groups--several-kit-slots-one-hotkey)), which is the point of the
> counter-example below. SP also fuels **running**, so a Warrior that sprinted into the room has less SP for
> swings until it regens — a light tension the fast SP regen keeps from feeling punishing. The MP pool
> is small enough that the stances are a few-per-fight decision, never a rotation. It is the most
> **resource-paced** kit in the game ([Cooldown density](#cooldown-density--the-third-identity-axis)) — four of fifteen rows carry a timer,
> so what stops a Warrior is almost always an empty bar, not a sweep.

> **The stances share a button, never a timer — and they are not a mode group.** Bulwark, Taunt and
> Unstoppable are a `hotkey-group` ([Ability groups](#ability-groups--several-kit-slots-one-hotkey)): three of the 15 kit slots behind one
> bindable button and a long-press picker, each keeping its own cooldown and its own MP cost. Making them
> a `mode` set instead would cost a **full turn** to switch between them, and **Bulwark lasts one turn** —
> you would spend the brace bracing for nothing. Modes are for states you hold; the Warrior's are
> reactions you spend, which is exactly why one button and three separate timers is the right shape. This
> is the worked counter-example the mode rule exists for.
>
> They earn a group on the **Absolution** basis rather than the Bolts one — three unrelated answers you
> only ever want one of this turn ([Priest](#priest--healing-wards--radiant-judgment)). What separates the two is which way the urgency
> runs: Absolution answers what the world does to you, Stances answers what you elect to spend. It is
> also the whole reason a bar carrying a channel, a finisher and an engage can still carry a brace, a
> compulsion and a tempo burst.

> **Budget note (4 / 4 / 2 / 2).** Damage and Defense both sit high and both are *conditional*: the
> damage ramps through bleed stacks rather than arriving as burst, and the defense is one
> short-duration stance plus the roster's best HP and the heaviest armor window — not a ward or a
> heal, which is the whole of the gap to the Paladin's 5 ([Paladin](#paladin--durable-smiter)). **It is
> the only class high on two axes and low on two**, which is the shape of a bruiser: everything it owns
> is pointed at the exchange in front of it. Mobility 2 is a single gap-closer (Charge) with **no
> escape**, plus Haste at the capstone — real movement, spent entirely on *reaching* the fight rather
> than leaving it. **Unstoppable is scored here and only here.** It is one row carrying two effects, and
> the **Haste** is the half the budget pays for, because tempo is what the Mobility axis names
> ([Role budget](RACES-CLASSES.md#role-budget--the-balancing-guide)); its *stun/slow immunity* is a rider
> Defense does not count — exactly as the Rogue's **Cloak of Shadows** is a crit enabler whose
> escape-shaped half Mobility does not count ([Rogue](#rogue--stealth-burst--escape)). Letting one row fund
> two axes is what Σ=12 forbids, and a capstone bundling two effects is where that is easiest to do by
> accident. It **sits third for Stamina, behind both skirmishers** — the pool double-weights DEX,
> so the DEX-primary Rogue and Ranger out-carry a STR-primary Warrior no matter how much STR its
> growth column buys ([Resources](STATS.md#resources--three-first-class-pools)). Utility 2 is four narrow tools (Sunder
> Armor, Shield Bash, Charge's root, and Taunt) that all exist to keep something in melee with it.
> Whether it binds the weapon swap is the shield question — and it is a **tempo** question, not a
> forfeit. Every Warrior carries both of its sets, 1H+shield and 2H
> ([Loadout](EQUIPMENT.md#loadout--main-hand--off-hand-per-class)), so Shield Bash is never given up: it is live while the shield set is
> up and one swap-turn away while the 2H set is. `needs shield` is an equipment gate rather than a
> binding one, so what a 2H Warrior pays to bash is a turn, exactly as the Rogue pays a turn to leave its
> thrown set and Backstab again. Binding the swap buys back that turn; spending the fifth hotkey on an
> ability instead is the other side of the same trade. **That trade got cheaper twice in the back half of
> the ladder** — Stances folds three slots into one and Mortal Strike folds two openers into one — which
> is why a clvl-30 Warrior fields nine live actives on seven buttons and can hold Charge, its only
> engage, without giving up the swap.
>
> **Defense 4 is the one axis in the roster with no lever in this doc.** Exactly **one** of its four
> points is kit — **Bulwark**, already on a timer and drawing the shallowest Mana pool in the roster
> ([Resources](STATS.md#resources--three-first-class-pools)) — and the rest is HP and the armor window. Costs and cooldown
> tiers, the levers everywhere else in this doc, cannot reach any of it. If Warrior durability reads as a 5,
> the knobs are its **CON growth column** ([the matrix](RACES-CLASSES.md#stat-growth--the-matrix)) and the **scale/plate window**
> ([Armor system](EQUIPMENT.md#armor-system--the-two-path-defense)), and note that a **Dwarf** Warrior compounds both at once — a race **×1.25 CON** lean on the roster's second-largest CON column
> and armor-born free plate on top ([Races](RACES-CLASSES.md#races)). That stack is deliberately bounded:
> the Dwarf's lean is a PROPORTION of the class's own CON column rather than a flat grant, so it is
> bounded by what the class already chose to buy. Which doc owns which axis is set out in
> [Role budget](RACES-CLASSES.md#role-budget--the-balancing-guide).
>
> **Balance-pass watch — the swarm loop, not the single number.** Damage 4 is the axis most likely to
> read as a 5 in play, and the cause is an interaction rather than any one row: **Whirlwind ×
> Deep Wounds × Bloodthirst** compounds with enemy count. Seed one wound with Mortal Strike and channel
> the ring; the first bleeding foe to fall spreads its remaining stacks to *its* neighbours, so the pack
> rots outward from that one wound faster than you are hitting it; each bleeding death refunds Stamina
> and Health, which pays for the next turn of channel. **The spread is the whole engine** — nothing else
> in the kit applies a bleed to more than one body, which is why the levers sit where they do below. The
> more bodies press in, the more the kit's stated weakness — no heal, cannot disengage —
> stops applying, exactly when it was supposed to bite. It is one of **three** kits built this way
> ([Survival that scales with enemy count](#survival-that-scales-with-enemy-count--the-shared-hazard)). Levers in order: **Deep Wounds' spread**
> (radius, or what fraction of the stacks carry), then **Bloodthirst's payout**. Not the bleed
> stacking itself, which is what defines the class.

---

## Rogue — stealth burst & escape

*Stamina + a small non-caster MP pool (shadow tricks — not arcane/INT).* Open from the dark, delete one target, and always
keep an exit. Sneak Attack is the throughline.

**How it plays.** Approach unseen (Stealth), open with Backstab — the Sneak Attack passive makes
it a crit — then decide: finish, or disappear and re-open. Poison Blade adds a DoT for tankier
targets; Fan of Blades and Caltrops are your answers when a pack closes. You're fragile, so the exits
are survival, not flavor — and each is a *different* flavor of "disappear" (below), which is exactly why
all three sit behind one **Shadows** button ([Ability groups](#ability-groups--several-kit-slots-one-hotkey)): one question, three answers,
and a kit with four free slots cannot spend three of them on getting out. Once **Opportunist** lands, the whole calculus changes: anything you have
disabled — blinded by Smoke Bomb, rooted in Caltrops, asleep, stunned, feared — is a legal Sneak
Attack target, so your crowd control *is* your damage setup.

**Leveling arc — hit-and-run → untouchable predator** (each tier lowers the cost/risk of the
burst until you kill with impunity). **I** one big strike from stealth, then flee → **II** tools
to break away and re-hide (Shadowstep gaps, Smoke Bomb blinds a group) → **III** every disabled foe
becomes a crit target (Opportunist), and you deny pursuit and handle swarms (Caltrops, Fan of Blades,
Envenom) → **IV** re-enter stealth *mid-fight*, guarantee the crit, and **outpace the room** (Cloak of
Shadows, Vanish, Shadow Dance, Burst of Speed) → **V** *Assassinate*: kill on sight, reset, repeat.

**Sample loadout.** *Early:* Backstab · Poison Blade · **Shadows** · weapon swap — the group holds both
early exits, so the fourth slot is free for Caltrops the moment it lands. *Late:* Assassinate ·
**Shadows** · Cloak of Shadows · **Envenom** · weapon swap — Envenom is the whole damage floor against
anything the kit cannot open on, and the group earning back two slots is what puts it on the bar (drop
the swap for Fan of Blades or Burst of Speed if you're committing to one weapon set).

| Lvl | Ability | Effect | Cost · gate | Type / hook |
|:--:|---------|--------|---|-------------|
| 1 · baseline | **Sneak Attack** *(passive)* | Bonus dice vs targets that can't see you — a level-1 grant, *outside* the 15 even-level slots | `passive` · `unseen` | Physical; ties to Stealth |
| 2 | **Backstab** | Melee from stealth: massive crit | `SP` · `unseen`, `set:melee` | Physical; DEX |
| 4 | **Poison Blade** | Coat weapon → *poisoned* on hit | `SP` · — | Poison; Fort save |
| 6 | **Smoke Bomb** | *(shadow)* Blind all adjacent + break line-of-sight and re-enter stealth — peels several foes at once, and the **first member of the Shadows group** | `SP` · `hotkey-group`, `cd:short` | Reflex (environmental blind) |
| 8 | **Shadowstep** | *(shadow)* A short blink to gap-close, escape, or cross a hazard — no stealth by itself (twin of the Mage's Blink) | `MP` · `hotkey-group`, `cd:short` | — |
| 10 | **Opportunist** *(passive)* | Sneak Attack also lands against any foe that **cannot act or cannot see you** — *asleep, stunned, paralyzed, rooted, blinded, feared, confused* — not only foes you are hidden from. Turns every control tool in the kit into a damage setup | `passive` · — | passive · ↳ **Sneak Attack** |
| 12 | **Caltrops** | Scatter spikes over the tiles around you: the first foes into them are *rooted* — pursuit denial that also hands Opportunist a target | `SP` · `cd:short` | Physical; Reflex |
| 14 | **Fan of Blades** | Spray blades at every adjacent foe; spreads *poisoned* to them if Poison Blade is active — the Rogue's answer to a swarm | `SP` · — | Physical AoE; Poison |
| 16 | **Envenom** | The toxin **stacks** instead of refreshing, so each application deepens the DoT — and Fan of Blades spreads the **full stack count**, not a single dose | `SP` · — | Poison; Fort save · ⤴ **Poison Blade** · ↳ **Fan of Blades** |
| 18 | **Cloak of Shadows** | *(offensive setup)* Brief self-*invisibility* that makes the next attack a guaranteed Sneak Attack crit | `MP` · `cd:med` | self |
| 20 | **Vanish** | *(shadow)* Drop aggro and re-enter stealth mid-combat — the single-target reset | `MP` · `hotkey-group`, `cd:long` | self |
| 22 | **Shadow Dance** *(passive)* | The **first strike after leaving stealth cannot miss**, and every stealth tool the Rogue owns — the whole **Shadows** group plus Cloak of Shadows — costs less and recovers faster. The kit's disappearances are its survival, so this is the slot that makes the scarce MP pool stretch | `passive` · — | passive · ↳ **Shadows** · ↳ **Cloak of Shadows** |
| 24 | **Burst of Speed** | Brief **haste** — **2 actions per turn** ([Turn economy](STATS.md#turn-economy--1-action--1-turn)) — so you strike twice, or hit-and-vanish in a single turn; the predator's tempo spike (the Warrior capstone Unstoppable is the only other, [Warrior](#warrior--the-attrition-engine)) | `MP` · `cd:long` | self |
| 26 | **Find the Gap** *(passive)* | Sneak Attack **ignores a portion of the target's Armor**, and a Sneak Attack **kill does not break stealth** — the answer to the armored deep bands a pure-crit kit otherwise stalls against, and the level a room stops being cleared one opener at a time | `passive` · `unseen` | passive · ↳ **Sneak Attack** · ↳ **the stealth tools** |
| 28 | **Shadow Walk** | *(shadow)* Longer range, and arriving **next to a foe that has not noticed you leaves you *unseen*** — the step now sets up its own Backstab | `MP` · `hotkey-group`, `cd:short` | — · ⤴ **Shadowstep** |
| 30 | **Assassinate** *(capstone)* | Execute vs unaware / low-HP foes | `SP` · `set:melee`, `unseen` or `vs low-HP` | Physical · ⤴ **Backstab** |

> **Resource rhythm — MP is the shadow, SP is what leaves your hand.** Everything the Rogue *throws or
> swings* costs **Stamina** (Backstab, Poison Blade, Envenom, Caltrops, Fan of Blades, Assassinate —
> and **Smoke Bomb**, which is a thrown object, not a trick of the shadow); everything it does by
> *not being there* costs its small **MP** pool (Shadowstep, Vanish, Cloak of Shadows, Burst of Speed,
> Shadow Walk). That split is the class's central tension: your blades are cheap and always ready, but
> **your vanishings are rationed**, so the fragile body has a hard ceiling on how many mistakes it can
> walk away from — and Smoke Bomb being the one cheap exit is why it stays the early-game answer long
> after the MP escapes arrive.

> **Caltrops is not a trap.** Trap-**laying** is Ranger-exclusive ([Ranger](#ranger--ranged-control--the-wild)) and stays that
> way: Caltrops is *thrown, resolves immediately, roots only, deals no damage and arms nothing*,
> where the Ranger's **Snare Trap** is *placed, armed, waits for the first arrival, and is a damaging
> chilled field*. Trap **disarming** is DEX-gated for everyone, not a kit ability
> ([DUNGEON.md](DUNGEON.md)).

> **Budget note (5 / 1 / 5 / 1).** The most extreme row in the roster, and deliberately so — **two 5s
> paid for with two 1s**, where every other class spreads its spend. Damage 5 is almost entirely one
> number — the Sneak Attack multiplier — which Opportunist widens, Shadow Dance makes reliable, Find
> the Gap makes land on armor and **Cloak of Shadows buys outright**; nothing here adds a *second*
> damage source. Mobility 5 is **three** distinct disappearances (Smoke Bomb, Shadowstep → Shadow Walk,
> Vanish) plus the game's only non-capstone **Haste**, and it leads the next class by two full points.
> **All three disappearances sit on one button**, which is the only reason a 5 on that axis is fieldable
> by the kit with the fewest free slots in the roster — three escapes against four hotkeys would otherwise
> mean carrying most of the axis in a menu, on the class that needs it the turn it needs it.
> Cloak is deliberately *not* counted under Mobility: it is a crit enabler wearing an escape's clothes,
> and scoring it twice would let one slot fund two axes. **Find the Gap's kill-does-not-break-stealth is
> scored the same way** — it reads as a fourth disappearance and is not one, because it is gated on a kill
> the Damage axis already paid for.
>
> **Balance-pass watch — the ceiling, not just the floor.** The two watches below are both about how thin
> this kit gets when its conditions fail; this one is the other end. **The Rogue is the only class that
> owns both an extra *action* and an extra *attack***, and they sit on different axes, so they multiply:
> Burst of Speed grants a second action ([Turn economy](STATS.md#turn-economy--1-action--1-turn)) and dual-wield swings twice per
> action ([Dual-wield](EQUIPMENT.md#dual-wield--rogue-only)), giving **four attack rolls in one turn** — each rolling Sneak
> Attack's bonus dice, since those are *dice* and so escape dual-wield's once-per-pair limit on the stat
> bonus, the first a guaranteed crit under Cloak of Shadows, and armor partly ignored by Find the Gap.
> The lever is **Burst of Speed's duration** before its cooldown tier: at one turn this is four rolls,
> at three it is twelve. Haste itself cannot be stacked with the potion to push past two actions
> ([Status effects & their saves](COMBAT.md#status-effects--their-saves)).
>
> **The two 1s are instructions, not weaknesses.** Defense 1 means *never author a ward, heal or
> mitigation for this class* — its survival is the escapes, which is why they cost the scarce pool.
> Utility 1 means *its control exists only to feed the burst*: Caltrops and Smoke Bomb set up
> Opportunist, and neither is there to solve a fight. Neither 1 touches the Rogue's ability to finish a
> run alone ([Role budget](RACES-CLASSES.md#role-budget--the-balancing-guide)) — it solos on burst and tempo, which is what the two 5s are for. It is the one class
> with **three** live weapon sets to pick two from ([Loadout](EQUIPMENT.md#loadout--main-hand--off-hand-per-class)), so it usually binds the
> swap and keeps only four abilities on the bar — a tap cost, not a power cost, and its passives —
> three inside the 15, plus the level-1 **Sneak Attack** on top — carry a share of the kit no button
> has to.
>
> **It is also the only kit whose *bound* slots go dark, and it has the fewest of them.** `set:melee`
> takes Backstab and Assassinate offline while the thrown set is up
> ([Weapon-set swap](EQUIPMENT.md#weapon-set-swap--a-primary-and-a-backup-set)), so a Rogue reaching for range is a Rogue whose damage button
> greys out until it swaps back — every other class's bar works whatever set is active. That is the
> tempo price of the third set rather than a defect, but it is the reason the Shadows group matters more
> here than anywhere else: whatever the weapon set, the exits stay live.
>
> **Balance-pass watch — the race that cannot sneak.** The Rogue is the **only class whose primary axis
> is gated by a skill the race matrix swings**: four rows are hard-gated on `unseen` (Sneak Attack,
> Backstab, Find the Gap, Assassinate), and Stealth runs from **+1 on a Dwarf Rogue to +6 on a Halfling
> Rogue** — race −2…+3 on top of the class's +3 ([The race×class matrix](RACES-CLASSES.md#the-raceclass-matrix-rough-values)) — before armor weight is
> counted, and the Rogue's window reaches mail. Every other class's race spread moves *magnitudes*; this
> one moves whether the kit's central condition can be met. **Opportunist** (10) is the designed
> mitigation, since it widens Sneak Attack to any disabled foe, but it arrives after Backstab has been
> the whole kit for four levels. Confirm a Dwarf or Orc Rogue is playable at clvl 2–10; the lever is
> **Opportunist's clvl**, not a floor on Stealth, which would flatten the matrix the run is built on.
>
> **Balance-pass watch — the boss case.** Every one of the Rogue's big numbers is conditional on
> *unseen* or on a disabled target, and a **Boss/Unique** ([Behavior archetypes](COMBAT.md#behavior-archetypes)) is exactly the foe
> likeliest to resist control and to have already noticed you. Against one, Damage 5 falls back to
> Envenom's stacking poison and basic swings, which is the thinnest floor in the game. Confirm the
> Balor fight is winnable on that floor; the levers, in order, are **Assassinate's `vs low-HP`
> branch** (which needs no stealth) and **Cloak of Shadows' cooldown**.

---

## Ranger — ranged control & the wild

*Stamina + moderate Mana (nature magic).* The ranged specialist: control the field, sustain
with nature magic, and fight beside a beast. Its shots are **tap-target** with per-ability range +
line of sight, and Multishot taps several targets ([Targeting, range & line of sight](COMBAT.md#targeting-range--line-of-sight)).

**How it plays.** Kite. Basic shots and Aimed Shot at range, Hunter's Mark on the priority
target, root whatever closes — **Snares** is one button holding both deliveries, the instant cast for
what is already on you and the placed trap for where you want them next — and Multishot the pack, then
shoot the pinned things, because **Kill Zone** makes anything you've stopped moving take more. From
clvl 18 the mark comes free with the shot (Marked Shot), so the rotation collapses to *pin, shoot,
step back*. Once the
companion is out it holds the front line — bodying what reaches you — while you keep shooting;
Cure Wounds keeps you both up. **Firing is free** — no ammo to buy,
count, or run dry ([Weapon system](EQUIPMENT.md#weapon-system)); your off-hand **Arrows** item ([Accessories & light](EQUIPMENT.md#accessories--light)) shapes what
your shots *do*. **There is no melee set and no shield** ([Loadout](EQUIPMENT.md#loadout--main-hand--off-hand-per-class)) — the bow fires
point-blank without penalty ([Range](COMBAT.md#range--per-attack)), and the answer to something adjacent is to *stop it*
(Thornburst, Entangle, the beast), not to draw a sword. Your two sets are **bow and crossbow**, so no
ability ever goes dark on a swap: bind the swap to trade sustained fire for a reload-gated nuke, or
skip it and carry a fifth ability.

**Leveling arc — lone archer → pack-leader who owns the field** (you and the wild grow together).
**I** a marksman picking targets → **II** *gain the beast companion* and start controlling space
(Multishot, Entangle) → **III** the ground becomes a killing floor — what you pin, you punish
(Kill Zone), the trap joins the root under one thumb, and shots transcend the mundane (Snare Trap,
Elemental Arrows) → **IV** the shot itself matures (Marked Shot), you hold the line when pressed
(Cure Wounds, Thornburst) and saturate it (Volley, Elemental Mastery) →
**V** *Greater Companion*: the beast learns to drag things down, so you are no longer the only one on
the field who pins — a pack of two, hunting the way a pack does.

**Sample loadout.** *Early:* Aimed Shot · Hunter's Mark · Multishot · Snares · Animal Companion —
the beast is worth a hotkey at clvl 10 only because there is nothing yet competing for the slot.
*Late:* Marked Shot · Snares · Elemental Arrows · Volley · Thornburst — **the companion comes off
the bar**, because a persistent beast's button does nothing until it dies and the resummon is one menu
away (detail below), and **Hunter's Mark comes off it too**, because Marked Shot applies it. Swap Cure
Wounds in for attrition, or the weapon swap for the crossbow.

| Lvl | Ability | Effect | Cost · gate | Type / hook |
|:--:|---------|--------|---|-------------|
| 2 | **Aimed Shot** | High-accuracy shot, ignores some Evasion | `SP` · — | Physical; DEX |
| 4 | **Hunter's Mark** | Mark target: bonus damage + always sensed | `MP` · — | debuff |
| 6 | **Multishot** | **Tap several targets** (up to the shot count; each within range + LOS, [Targeting, range & line of sight](COMBAT.md#targeting-range--line-of-sight)) | `SP` · — | Physical, multi-target |
| 8 | **Entangle** | *(snare)* Roots enemies in place — the **first member of the Snares group**, and the untimed cast the placed trap never retires | `MP` · `hotkey-group` | Nature; Reflex |
| 10 | **Animal Companion** | Persistent beast ally — auto-AI, resummonable if slain (detail below) | `MP` · `cd:long` | summon |
| 12 | **Kill Zone** *(passive)* | Shots against a foe that is *rooted, entangled* or *chilled/slowed* gain **accuracy and damage** — every control tool in the kit becomes a damage setup, and it lands right after Entangle so it has something to punish from the moment it arrives | `passive` · — | passive · ↳ **the control tools** |
| 14 | **Snare Trap** | *(snare)* Lay a placed trap that **roots** the first foe to reach it inside a biting *chilled/slow* field — the Ranger's field-control tool, and the only trap-**laying** in the game. Ground you own, on a timer, against **Entangle's** untimed root cast on whatever is already on top of you: the trap is where you *want* them, the root is where they *are*, so both stay live and both sit under one thumb | `MP` · `hotkey-group`, `cd:short` | **Cold**; Reflex (root) · Fort (chill) · ↳ **Entangle** |
| 16 | **Elemental Arrows** | Imbue your shots with **one of** fire / cold / lightning for a few turns — you pick the element on the cast ([Ability groups](#ability-groups--several-kit-slots-one-hotkey)). The magic layer *on top of* the **physical** Arrows gear ([Accessories & light](EQUIPMENT.md#accessories--light)); abilities are the sole elemental source | `MP` · — | (chosen element) |
| 18 | **Marked Shot** | The drawn shot perfected: it ignores more Evasion than Aimed Shot did **and lands Hunter's Mark on whatever it hits**, so marking stops being a turn you spend and becomes a property of your opener. Hunter's Mark stays live for the target you want marked *without* shooting it first — through a wall, or before you have a line | `SP` · — | Physical; DEX · ⤴ **Aimed Shot** · ↳ **Hunter's Mark** |
| 20 | **Cure Wounds** *(nature)* | Heal self or the companion | `MP` · `cd:med` | Nature; self |
| 22 | **Thornburst** | Brambles erupt in the ring around you: damage + *slow* — the "get off me", and with no shield to hide behind it is the only one | `MP` · `cd:short` | **Physical** AoE; Reflex (AoE) · Fort (slow) |
| 24 | **Volley** | More targets than Multishot, and each arrow **pierces the tile line behind its target** — saturation rather than selection | `SP` · — | Physical AoE · ⤴ **Multishot** |
| 26 | **Elemental Mastery** *(passive)* | Elemental Arrows imbues **two** elements at once, and the target takes whichever of them it **resists less** — the Ranger's answer to a resist is to *carry the other one* | `passive` · — | passive · ↳ **Elemental Arrows** |
| 28 | **Pack Bond** *(passive)* | The companion shares your **Elemental Arrows** imbue, and its attacks **apply Hunter's Mark** — so the beast marks what it reaches while you mark what you shoot, and between you nothing on the field is unmarked | `passive` · — | passive · ↳ **Animal Companion** · ↳ **Marked Shot** |
| 30 | **Greater Companion** *(capstone)* | The beast matures: it hits harder, and it gains a **pounce** — automatically, on its own timer, it drags a foe down *rooted*. The Ranger stops being the only thing on the field that pins, and everything the beast pins is a Kill Zone target (detail below) | `MP` · `cd:long` | summon; Reflex · ⤴ **Animal Companion** · ↳ **Kill Zone** |

> **Resource rhythm — SP is the bow, MP is the wild.** Shots cost **Stamina** (Aimed Shot → Marked
> Shot, Multishot → Volley); everything nature does costs **Mana** (the roots, the mark, the heal, the
> imbue, the trap, the companion). With a *moderate* MP pool the Ranger can't hold every field-control
> tool up at once, so the fight is a running choice between **controlling the ground and sustaining on
> it** — while the bow itself never stops working. **Balance-pass flag:** eight of fifteen rows draw MP
> on a half-caster's growth (+3, [Classes](RACES-CLASSES.md#classes)); if the pool proves too thin to run the
> companion, the trap and the heal in one fight, the parked +3→+4 lever is the knob
> ([Parked / deferred](STATS.md#parked--deferred)), not moving nature tools onto SP. **Marked Shot moved
> the mark from MP to SP** — it is an `SP` shot that applies an `MP` debuff for free, the same bargain
> the Warrior's Mortal Strike strikes with Rend ([Warrior](#warrior--the-attrition-engine)) — which eases that
> flag by one row and matters most to the race-INT combos that convert worst into Mana
> ([The race×class matrix](RACES-CLASSES.md#the-raceclass-matrix-rough-values)).

> **No melee, no shield — the bow answers everything.** The Ranger is the only class that cannot
> equip a shield: the bow's off-hand is its Arrows ([Accessories & light](EQUIPMENT.md#accessories--light)). A melee fallback would
> turn a third of the kit off and turn nothing on, since every SP maneuver here is a shot. What the
> class has against something adjacent is **Entangle, Snare Trap, Thornburst and a beast in
> the way** — more answers than a shield, and all of them feed Kill Zone. Its two sets are
> **bow ↔ crossbow** ([Weapon-set swap](EQUIPMENT.md#weapon-set-swap--a-primary-and-a-backup-set)) — both ranged, so the swap costs no
> abilities, only the turn.

> **Animal Companion (clvl 10) & Greater Companion (capstone, clvl 30) — detail.** One beast ally at a
> time (a DawnLike Dog/Cat/beast sprite — no from-scratch art, [Art — DawnLike-derived only](DAWNLIKE.md#art--dawnlike-derived-only)). It **follows and fights
> automatically** (targets the Ranger's foe / nearest enemy — no micromanagement, low tap-load on
> mobile), follows through stairs, and **scales with Ranger level** so it stays relevant. If slain
> it's gone but **resummonable on a cooldown** — forgiving, not run-ending. **Persistent means
> persistent**, and the four cases that follow from it are decided, not open:
> - **It survives a reload.** The beast is part of *character status*, which is what the checkpoint
>   stores ([Saves, checkpoints & death](PROGRESSION.md#saves-checkpoints--death)) — so a cold start puts you in a fresh level with
>   your companion, exactly as it does with your gear. A backgrounded phone must never cost a `cd:long`.
> - **It survives town.** It follows the Waystone both ways and stands around the hub doing nothing;
>   there is no dungeon combat in town ([Descent structure](PROGRESSION.md#descent-structure)) so it has no role there, but
>   despawning it would make a supply run cost a resummon.
> - **The cooldown starts when the beast dies, not when it was cast.** Otherwise a beast lost early in a
>   long fight is back before the fight ends and losing it means nothing.
> - **You cannot re-cast it while it lives.** The button greys like any unmet condition
>   ([The combat control cluster](UI.md#the-combat-control-cluster)) — it is not a heal, a recall or a reposition, and making it
>   one would hand the Ranger a second Cure Wounds.
>
> **It never blocks you.** Moving into your own beast **swaps places** with it, one turn, no attack
> ([Bump-to-attack](COMBAT.md#bump-to-attack--moving-into-a-monster-attacks-it)). The alternative — a solid body in a corridor — would let the Ranger's own
> companion cut off the retreat of the class whose entire defense is standing somewhere else.
>
> Because it persists, the
> summon is the clearest case of an ability nobody should bind: it does nothing at all until the beast
> dies, and like everything else it is castable from the ability screen when that happens (the loadout
> note above). Binding it is for the Ranger who expects to lose the beast mid-fight and wants it back
> without opening a menu. That is why the Ranger carries the **lowest reach pressure** in the roster
> despite a wide kit ([Per-class kit summary](#per-class-kit-summary)).
> Obeys the shared summon rules ([Summons & companions](COMBAT.md#summons--companions)): it counts against the summon cap, and
> kills it lands still earn the Ranger normal XP/loot (the no-reward rule applies only to
> *monster*-summoned adds). Arriving mid-game at clvl 10, the companion defines most of the run rather
> than being a late reward. It is also the **only friendly body in the game**, which is why it is the
> only legal target of an "ally" effect anywhere in these kits.
>
> **The capstone is one beast, not two — and what it gains is control, not protection.** Greater
> Companion upgrades this *same* ally: it scales harder, and it gains a **pounce** that knocks a foe
> *rooted* ([Status effects & their saves](COMBAT.md#status-effects--their-saves), Reflex). Three decisions are packed into that, and each
> was the alternative being declined:
> - **Not a second beast.** Two bodies double the AI, the summon cap accounting and the on-screen
>   clutter for a class whose companion is deliberately micromanagement-free.
> - **Not a taunt.** Forced damage-redirection is a **Defense** effect, and the Ranger's Defense 2 is
>   what pays for its Utility 4 ([Budget note](#ranger--ranged-control--the-wild)). Hard redirection also belongs to the
>   Warrior's **Taunt**, which is that kit's only answer to a foe it cannot reach ([Warrior](#warrior--the-attrition-engine)) —
>   a second source would dilute it. A beast that *bodies* what reaches you is already priced in; a
>   beast that *compels* is a different mechanic on an axis this class cannot fund.
> - **Not just a stat bump.** The Ranger's balance lever is *companion scaling* — so if scaling were the
>   whole capstone, the lever and the reward would be the same knob and neither could be tuned without
>   destroying the other. Scaling is the seasoning here; the pounce is the substance.
>
> **It fires on the beast's own cooldown, never on a button.** No new gate, no tap-load, no hotkey — the
> companion stays the one ability nobody has to bind, which is what keeps the Ranger's reach pressure
> lowest in the roster ([Per-class kit summary](#per-class-kit-summary)). And because the beast pins rather than shields, the
> capstone lands on the engine the class already runs on: what it drags down, **Kill Zone** punishes.
>
> **The capstone shares the beast's mortality — it is the only one in the roster an enemy can take
> away.** Every other class's clvl-30 reward is a button that cannot be removed from it; kill the Ranger's
> beast at dlvl 45 and the capstone is gone until the resummon comes off `cd:long`, taking a Kill Zone
> control source with it. That makes the resummon cooldown a **capstone-availability** dial and not only
> the forgiveness dial it reads as at clvl 10 — a tier that is generous mid-run may be the wrong tier for
> a class whose endgame payoff hangs on it.

> **Budget note (3 / 2 / 3 / 4).** **Utility 4 is the top of this kit, above both its Damage and its
> Mobility**, and that ordering is the class: the Ranger hits **four** of the six things the Utility axis
> names — control (Entangle → Snare Trap, Thornburst, and the beast's pounce), a debuff (Hunter's Mark),
> a summon (the only one in the game), and information (the mark's always-sensed). Damage 3 is volume
> (Multishot → Volley), typed imbue, and Kill Zone's multiplier on anything already pinned — real, but
> never per-hit size, and below both glass cannons and the Warrior. **Defense 2:** with no shield and no
> melee set, durability is **one heal and a body in the way** — there is no ward in this kit and there is
> not meant to be one.
>
> **Balance-pass watch — Defense 2 is the thinnest score against its own kit, and it is a deliberate
> purchase.** The kit holds fifteen slots and no more, so **Marked Shot** is paid for out of the
> Defense axis — the ladder cannot otherwise carry a successor to its clvl-2 identity row without
> running five new actives in a
> row ([Ability anatomy & gating](#ability-anatomy--gating)). What sits on the axis is **Cure Wounds** and the beast's
> body, and that may well read as a **1**. Confirm it in play; the lever, in order, is **Cure Wounds'
> cooldown tier** (`cd:med` → `cd:short` restores most of the gap for the price of a tier and no new row),
> then its MP cost. **Re-authoring a ward is the last resort, not the first** — it is the row the ladder
> could not afford, and putting it back re-opens the pacing problem it paid for. Note also that the
> control tools are now doing double duty: with no ward, **Snares and Thornburst are the class's defense
> as much as its Utility**, which is the one place the no-double-scoring rule
> ([Role budget](RACES-CLASSES.md#role-budget--the-balancing-guide)) is under real strain in this kit — they stay scored on
> Utility, and Defense stays 2 rather than borrowing from them.
>
> **Mobility 3 with no repositioning move of its own**, and it still scores above the Warrior and the
> Mage. The points are the **range it fights at by default** and a deep Stamina pool to sprint on — its
> DEX-primary statline makes it one of the two longest-legged classes in the game
> ([Resources](STATS.md#resources--three-first-class-pools)) — which is
> what the axis counts ([Role budget](RACES-CLASSES.md#role-budget--the-balancing-guide)): the Ranger is the one class **never obliged
> to close**. The *enemy's* immobility is not scored here — that is control, and it sits under Utility
> with everything else the class does to the field.
>
> If the companion proves to carry the class rather than complete it, the lever is its scaling, not the
> kit around it — and if **Kill Zone** proves to carry it instead, the lever is that multiplier, since
> every control tool now routes through it.
>
> **Race note.** All four control sources, plus the ward, the heal, the imbue and the companion, are `MP`
> rows, so **Utility 4 is Mana-gated end to end** — and the Ranger's casting stat is INT, the
> double-weighted one ([How they combine](RACES-CLASSES.md#how-they-combine)). That cuts both ways harder here than anywhere
> else: an Elf Ranger fields the widest version of this kit in the game, and a Dwarf or Orc one fields a
> visibly narrower kit than the score implies, on the same fifteen slots.
>
> **Utility 4 is at its ceiling, and the capstone spends the last of it.** Greater Companion's pounce is
> the kit's **fourth** control source (the root line, Thornburst, and now the beast), all of them
> feeding one multiplier. **The root line counts once, not twice**, even though Entangle and Snare Trap
> both stay live ([Ability anatomy & gating](#ability-anatomy--gating)): they apply the same status by two deliveries, so the
> second is reach and convenience rather than new coverage — which is exactly the property that makes
> them a legal **Snares** grouping ([Ability groups](#ability-groups--several-kit-slots-one-hotkey)), and the grouping is the honest expression of
> the scoring rather than a change to it. Confirm in the balance pass that having the
> untimed cast *and* the placed field has not quietly made this a fifth source — if it has, the fix is
> Entangle's cost, since the two-delivery framing is what the ladder is built on. The capstone is *concentration* rather than a new axis —
> it buys nothing on Damage, Defense or Mobility, which is why a **taunting** beast is declined: that
> would be Defense the class cannot fund. But concentration still has a limit, and this is it: no
> further control belongs in this kit. **Utility 5 stays the Priest's alone** ([Role budget](RACES-CLASSES.md#role-budget--the-balancing-guide)) — a
> second owner of the axis would be a regression to argue down, not a number to raise. If the Ranger
> over-performs at 30, trim in this order — **the pounce's frequency**, then **Kill Zone's multiplier**,
> then companion scaling. The pounce is first because it is the only one that fires without the player
> spending anything.
>
> **Balance-pass watch — Elemental Mastery is a free answer to a resist.** From clvl 26 the Ranger
> answers elemental resistance with **no slot cost and no decision** — the imbue simply picks the
> better of two elements. The Mage pays *slots* for the same capability, and the doc is explicit that
> making that breadth cheap would refund the budget Damage 5 is spending ([Mage](#mage--elemental-artillery--control)). The Ranger's
> version is narrower — three elements, on a timed buff, against the Mage's always-on Spell
> Penetration across all of them — which is why it stands; but if the two ever read as equivalent in
> play, this passive is the one to narrow, not the Mage's.

---

## Paladin — durable smiter

*Stamina + moderate Mana (holy power).* Front-line durability plus radiant burst; strongest vs
the Undead/Demon families.

**How it plays.** Wade in and hold the front — you're durable. Weapon swing + Smite for radiant
burst (extra vs undead/demon), Lay on Hands to top yourself off, and **one aura running at all times**
— you pick which before the fight, and changing your mind costs you a turn. Your holy kit spikes
against undead and demons; against everything else you're a sturdy, self-sustaining bruiser that wins
by refusing to fall over. Both its weapon sets are melee, so no ability goes dark on a swap and it
rarely spends a hotkey on one — trading the 2H set for 1H+shield to weather a burst is a once-a-fight
call the equipment screen answers for the same turn ([Weapon-set swap](EQUIPMENT.md#weapon-set-swap--a-primary-and-a-backup-set)). So all five
slots are usually abilities, and because the **aura group** puts three of them behind one button and the
**Hammers** group puts the two throws behind another, those five buttons carry eight.

**Leveling arc — a spark of the divine → an avatar of wrath** (radiance grows personal → outward
→ field-wide). **I** a durable fighter with a holy strike and a self-heal → **II** faith girds
the self — the first oath-aura and a bigger cleansing heal (Aura of Valor, Cleansing Light) → **III**
the light turns *outward* to ward, repel, and throw (Aura of Warding, Rebuke, Hammer of Light) →
**IV** it *radiates* — courage, consecrated ground, and a ward that answers back (Aura of Courage,
Consecrate, Holy Shield) → **V** *Hammer of Wrath*: the thrown light finally detonates.

**Sample loadout.** *Early:* Smite · Lay on Hands · Auras · Shield of Faith. *Late:* Smite · **Auras** ·
**Hammers** · Cleansing Light · Holy Shield — two groups hand back three slots, which is what lets the
kit's clvl-2 identity row and its only heal both stay on the bar (Consecrate and Rebuke are the reserve,
and both are stairs decisions: you know before the fight whether you are holding ground or facing undead).

| Lvl | Ability | Effect | Cost · gate | Type / hook |
|:--:|---------|--------|---|-------------|
| 2 | **Smite** | Bonus **radiant** damage on a weapon strike; **extra vs Undead/Demon** | `SP` · — | Radiant |
| 4 | **Lay on Hands** | Touch heal | `MP` · `cd:med` | Divine; self |
| 6 | **Shield of Faith** | Temp Armor/ward | `MP` · `cd:med` | Divine; self |
| 8 | **Aura of Valor** | *(aura)* +saves and a **flat reduction to incoming damage** while it holds — the oath of standing your ground, the first one sworn, and what makes the group a group. Where Shield of Faith is a ward you spend and re-cast, this is mitigation you simply *wear* | `MP` · `mode`, `cd:med` | Divine; self |
| 10 | **Cleansing Light** | A larger heal that also clears **one *bodily* status** — the **Fortitude** line only ([Status effects & their saves](COMBAT.md#status-effects--their-saves)): poison, disease, bleed, burn, chill, stun, drain. It cannot touch a *mental* one, which is the whole of the martial cut; the general cleanse stays the Priest's ([Priest](#priest--healing-wards--radiant-judgment)) | `MP` · `cd:med` | Divine; self · ⤴ **Lay on Hands** |
| 12 | **Aura of Warding** | *(aura)* Resist necrotic + fear while it holds — the Paladin's cut of the divine ward, delivered as an oath rather than a cast ([Priest](#priest--healing-wards--radiant-judgment) keeps the spell) | `MP` · `mode`, `cd:med` | Divine; self |
| 14 | **Rebuke** | Strike out with the weapon and **drive back** what it touches: knockback + *feared*, extra vs Undead | `SP` · `cd:short` | Radiant; Will |
| 16 | **Hammer of Light** | *(hammer)* **Hurl** your weapon wreathed in light at a foe a few tiles off; it splashes to that foe's neighbours and returns to hand. The first taste of *outward* radiance, the kit's mid-game AoE, the Paladin's **only reach**, and the **first member of the Hammers group** | `SP` · `hotkey-group`, `cd:short` | Radiant AoE · ↳ **Smite** |
| 18 | **Righteous Fury** *(passive)* | Every Nth weapon hit **auto-Smites** for free, and Smite **chains to one adjacent foe** | `passive` · `on-hit` | Radiant; passive · ↳ **Smite** |
| 20 | **Aura of Courage** | *(aura)* Fear immunity + a minor radiant retaliation aura | `MP` · `mode`, `cd:med` | Divine; self |
| 22 | **Consecrate** | Bless the ground: standing in it heals you and burns Undead/Demon | `MP` · `cd:med` | Radiant AoE zone |
| 24 | **Aura of Retribution** *(passive)* | **Whichever** aura is running also **retaliates** against melee attackers and **regenerates Health** — the oath stops being a single effect and becomes a floor under all three | `passive` · — | passive · ↳ **the aura group** |
| 26 | **Holy Shield** | The ward now **reflects a portion of melee damage** back at the attacker and cannot be broken by a single hit | `MP` · `cd:med` | Divine; self · ⤴ **Shield of Faith** |
| 28 | **Redemption** *(passive)* | An **Undead/Demon kill restores Health and Mana** — against its signature families the Paladin refuels by killing | `passive` · `on-kill` | passive |
| 30 | **Hammer of Wrath** *(capstone)* | *(hammer)* The throw **detonates** instead of splashing: a radiant blast several tiles wide on the foe you tap, devastating vs Undead/Demon. **Hammer of Light stays live** — the `cd:short` `SP` throw remains the Paladin's workaday reach, and this is the `cd:long` window you save for a pack, so the two rungs share the thumb and nothing else | `MP` · `hotkey-group`, `cd:long` | Radiant AoE · ↳ **Hammer of Light** |

> **One oath at a time — and changing it costs a turn.** Valor, Warding and Courage are the game's only
> **mode group** ([Ability groups](#ability-groups--several-kit-slots-one-hotkey)): three of the 15 kit slots, one hotkey, and **only ever
> one of them live**. That exclusivity is a property of the *oath*, not of the button — casting a
> different aura from the ability screen drops the one you were wearing exactly as the picker does, and
> costs the same full turn plus the incoming aura's mana plus the group's shared cooldown. So which oath
> you walked in wearing is a real decision, and re-deciding costs you the exchange. Aura of Retribution
> (24) then upgrades **the set**, not one member: the retaliation and the regen ride whichever oath is
> up. This is the one place in the kits where a group is load-bearing mechanics rather than convenience.

> **Resource rhythm — SP is the weapon and the march, MP is the faith.** Three abilities spend
> **Stamina** (Smite, Rebuke, Hammer of Light); the rest of the kit is **Mana** — including
> **Hammer of Wrath**, which supersedes an `SP` throw with an `MP` one. That pool change is the point:
> the early hammer is a *weapon* leaving your hand, the capstone is the *light* detonating, and the
> Paladin's divine effects have always been the faith's to pay for. The Paladin's SP also
> buys *movement*: it is the one class with **no gap-closer and no escape**, so it crosses rooms on
> foot in the heaviest armor in the game, and sprinting is what its Stamina is for
> ([Turn economy](STATS.md#turn-economy--1-action--1-turn)). Its moderate MP is the real constraint — every ward, heal, aura and
> zone competes for the same pool, so a Paladin that pre-buffed heavily has less left to heal with.
> It is **cooldown-paced** ([Cooldown density](#cooldown-density--the-third-identity-axis)): the pool says how much, the timers say how often.

> **Reach instead of mobility.** At Mobility 1 with no dash and no escape, the Paladin's answer to a **Ranged** or
> **Caster** foe that kites is not to catch it — it is **Hammer of Light**, a thrown strike that lets
> it threaten a few tiles out while it walks. That deliberately spends its *Damage* axis rather than
> its Mobility axis, and it is why the class never gets a Charge of its own ([Warrior](#warrior--the-attrition-engine) keeps that).

> **Budget note (3 / 5 / 1 / 3).** **Defense 5, and it is the roster's sole owner of that axis** — the
> ward line that ends in a reflect, the oaths' *worn mitigation and resistance*, the self-heal, the
> zone's *self-healing*, the oath-borne *regeneration and retaliation*, and heal-on-kill. **Every point
> of that 5 is kit.** The
> Paladin shares the scale/plate window with the Warrior ([Armor system](EQUIPMENT.md#armor-system--the-two-path-defense)) and has *less* HP than
> it (+5 against +6, [Classes](RACES-CLASSES.md#classes)), so the gap between Defense 5 and the Warrior's 4 is
> bought entirely with wards, oaths, heals and regeneration — never with armor or hit points. That is
> what makes Mana the only thing gating the axis, and it is why the levers below are costs and tiers.
> It is paid for with Damage 3 (the radiant rider and its auto-proc, both hammers, and the zone's *burn*
> — spiking hard against Undead/Demon and modest against everything else), Utility 3 (Cleansing Light's
> *cleanse*, Rebuke's *fear and knockback*, and the oaths' *save and morale riders*), and
> **Mobility 1: nothing at all**. That 1 is the most literal
> score in the table — the Paladin owns no gap-closer, no dash and no escape, and crosses rooms on foot
> in the heaviest armor in the game. Where the Priest's 1 is a class that never *needs* to move, the
> Paladin's is a class that would dearly like to and cannot.
>
> **Three rows fund two axes each, and they do it by *different riders* — never the same effect twice.**
> An oath's damage reduction and necrotic resistance are Defense; its `+saves`, its fear resistance and
> its fear immunity are Utility. Cleansing Light's healing is Defense; its cleanse is Utility.
> Consecrate's self-heal is Defense; its burn is Damage. That is the **Unstoppable** precedent
> ([Warrior](#warrior--the-attrition-engine)) applied three times, and it is the only legal way a row reaches two axes. Scoring
> *the oath set* under Defense and *the oaths* again under Utility would let one slot fund both, which is
> precisely what Σ=12 forbids ([Role budget](RACES-CLASSES.md#role-budget--the-balancing-guide)).
> **What actually gates that Defense is Mana — up to a point.** Ten live actives — seven
> buttons once the oaths and the hammers collapse — against five hotkeys and rarely a weapon swap to bind,
> so the Paladin ties the Priest for the **loosest fit in the roster**: essentially its whole kit is one
> tap away, and what is left in the menu is two stairs decisions. The limiter is the moderate MP pool
> every ward, heal, aura and zone competes
> for, which is the right place for it — a class whose budget is concentrated in Defense should be able to
> reach all of it and be unable to *afford* all of it at once. The exception is the watch below, where the
> Defense stops being a thing it pays for.
>
> **Race note.** If Mana is the only gate on Defense 5, then **race is a back-door lever on the roster's
> defining Defense score**, because Mana reads `INT + WIS/2` for everyone and the race term alone runs
> from an Elf's +3.5 to a Dwarf's −1.5 — on a class where INT does nothing for spell power
> ([How they combine](RACES-CLASSES.md#how-they-combine)). Tune the axis against a **Dwarf** Paladin rather than a Human one:
> the Human is the average, but the Dwarf is where the 5 has to still hold up.
>
> **Balance-pass watch — surrounded is the best case, and it costs nothing.** Aura of Retribution ×
> Holy Shield × Consecrate × Redemption is the roster's third count-scaling loop and the only one that
> **spends no resource per turn** ([Survival that scales with enemy count](#survival-that-scales-with-enemy-count--the-shared-hazard)): once the oath, the ward and the
> zone are up, attackers are retaliated against and reflected onto, the ground burns them, the oath
> regenerates, and every Undead/Demon death hands back Health *and* Mana — all riding ordinary weapon
> swings. Since Bands III–IV are made of exactly those two families, this is where the class's
> "stand there and out-last it" trade flips from a cost into a reward. Levers in order:
> **Aura of Retribution's regen**, then **Holy Shield's reflect share**, then **Redemption's payout** —
> not Consecrate, which is the kit's only zone and one of its exclusives.
>
> **The SP pool keeps all three of its consumers, and the capstone is why.** The Paladin's Stamina —
> a shallow pool, since its growth goes to STR and CON rather than DEX
> ([the matrix](RACES-CLASSES.md#stat-growth--the-matrix)) — is provisioned for three abilities and sprinting, and **Hammer of
> Wrath does not take one of them away**: the `MP` detonation is a `cd:long` window on top of the
> `cd:short` `SP` throw, not a replacement for it ([Ability anatomy & gating](#ability-anatomy--gating)). So a clvl-30 Paladin still
> spends Stamina on Smite, Rebuke, Hammer of Light and walking, and the flavour still lands — the hammer
> leaving your hand is a weapon, the blast is the light. If the pool nonetheless reads as
> over-provisioned, the lever is the **SP growth rate**, not inventing martial moves the Damage budget
> can't fund.

---

## Mage — elemental artillery & control

*Mana (INT).* Elemental nuking, hard control, and arcane utility — devastating output on a
fragile body. **Blink** is its short reposition (the twin of the Rogue's Shadowstep).

**How it plays.** A glass cannon: huge output, no durability. Lead with the free Magic Missile to
conserve mana, then spend MP on the spell the moment calls for — Firebolt/Fireball to nuke, Frost
Bolt to slow, Sleep to peel one threat, Slow to rob a dangerous one of half its turns — and
Blink/Teleport the instant something reaches you. Manage MP like a second health bar; the free bolt is
your floor when it's empty. **Pick your damage type against the target's resists** — breadth is the
Mage's key, and Resist Element is the one defensive answer it gets. It rarely spends a hotkey on the
weapon swap — the wand-and-shield set buys Armor the staff doesn't, but a Defense-1 class answers
pressure by *leaving* rather than bracing ([Weapon-set swap](EQUIPMENT.md#weapon-set-swap--a-primary-and-a-backup-set)) — so all five hotkeys are spells, and of
all classes it **re-binds them most** — but for *shape*, not for type. **Two slots never move**
([Ability groups](#ability-groups--several-kit-slots-one-hotkey)): **Bolts**, with fire, cold and lightning behind one button so answering a
resist is a long-press and never a trip to a menu, and **Conflagration**, the placed-blast line — Fireball
for every fight, Cataclysm for the room you need gone. The other three go to the shapes the floor is
asking for — the lingering field, the cone, a control, an escape — and that is what changes fight to
fight. Two spells set up two others —
**Frost Bolt into Cone of Cold**, and **Fireball into a Poison Cloud** — so the breadth is a sequence,
not just a picker.

**Leveling arc — cantrip-conserving apprentice → battlefield-erasing archmage** (raw power
outgrows a tiny mana pool). **I** husband MP behind the free bolt, staying alive on a slow
(Firebolt, Frost Bolt) → **II** buy safety with hard control and an escape (Blink, Sleep, Poison
Cloud) → **III** the artillery arrives, the floor stops being a floor, and the storm completes the
elements (Fireball, Arcane Barrage, Chain Lightning) → **IV** you stop dying to what you cast at and
start stealing its turns (Resist Element, Cone of Cold, Teleport, Slow) → **V** *Cataclysm*: mana to
spare, spent to erase the screen.

**Sample loadout.** *Early:* (Magic Missile basic) Bolts · Blink · Sleep · Poison Cloud — the group is
one slot from clvl 2 and grows a second and third member under the same button, so the fifth stays free
until Fireball lands. *Late:* Bolts · **Conflagration** · Cone of Cold · Teleport · Poison Cloud — swap
Slow or Resist Element in for a shape by the fight. The bolts never leave the bar and never need to, and
neither does the blast line: **Conflagration is how the capstone reaches the bar without winning a slot
off anything.**

| Lvl | Ability | Effect | Cost · gate | Type / save |
|:--:|---------|--------|---|-------------|
| 1 · baseline | **Magic Missile** *(basic attack — 0 MP, from lvl 1)* | The Mage's weapon-swing equivalent, baseline from level 1 and *outside* the 15 even-level slots (like the Rogue's Sneak Attack): a reliable low-damage dart, near-auto-hit, **costs no mana**. **Granted by an equipped wand/staff** ([Implements](EQUIPMENT.md#implements-wand-staff--tome--how-casters-hold-a-weapon)) — no implement, no bolt | `free` · `needs implement` | Arcane |
| 2 | **Firebolt** | *(bolt)* Single-target fire. The **first member of the Bolts group**, and the cheap precise answer that **Fireball never retires** — an area is a different question from one body | `MP` · `hotkey-group` | Fire |
| 4 | **Frost Bolt** | *(bolt)* Damage + *chilled/slowed* | `MP` · `hotkey-group` | Cold; **Fort** (the chill — a single-target bolt has no AoE to dodge, [Status effects & their saves](COMBAT.md#status-effects--their-saves)) |
| 6 | **Blink** | Short-range reposition/escape — a reposition-on-a-timer, not a spammable dodge; keeps the fragile Mage's mobility low, matching its role budget | `MP` · `cd:long` | Arcane |
| 8 | **Sleep** | *Asleep* until damaged or disturbed — the hard single-target disable, and the Mage's alone | `MP` · `cd:short` | Will |
| 10 | **Poison Cloud** | Lingering AoE | `MP` · — | Poison; Fort |
| 12 | **Fireball** | *(blast)* Burst AoE, centred on a tile you tap — and it **detonates a Poison Cloud** it overlaps, spending the lingering field for an immediate burst of both types. The **first member of the Conflagration group** | `MP` · `hotkey-group` | Fire; Reflex (AoE) · ↳ **Firebolt** · ↳ **Poison Cloud** |
| 14 | **Arcane Barrage** *(passive)* | Magic Missile fires **additional darts as clvl rises**, and can split them across several targets — the 0-MP floor stays a real weapon at depth 50, not a level-1 relic, and it lands while mana is still the thing the class is short of | `passive` · — | Arcane; passive · ↳ **Magic Missile** |
| 16 | **Chain Lightning** | *(bolt)* Arcs between enemies — tapped like a bolt, so it joins the group and completes it: one member per element the kit can lead with | `MP` · `hotkey-group` | Lightning |
| 18 | **Resist Element** | Temporarily resist **one** damage type — you pick which on the cast ([Ability groups](#ability-groups--several-kit-slots-one-hotkey)). One of the **only three** sources of resistance in the game, alongside the Paladin/Priest wards and potions — no race grants one ([Damage types](COMBAT.md#damage-types)) | `MP` · `cd:med` | self |
| 20 | **Cone of Cold** | Cone damage + *chilled/slowed*, aimed on a cardinal direction — and it hits an **already-*chilled*** foe far harder, so the bolt that slowed one target sets up the cone that clears the rest | `MP` · — | Cold; Reflex (AoE) · **Fort** (chill) · ↳ **Frost Bolt** |
| 22 | **Teleport** | Long-range emergency escape — the superseding successor to Blink, and the only long-range reposition any class gets | `MP` · `cd:long` | Arcane · ⤴ **Blink** |
| 24 | **Slow** | The target *loses actions* — acts every other turn ([Turn economy](STATS.md#turn-economy--1-action--1-turn)). It is the *chilled/slowed* status arriving without the cold, so it contests **Fortitude** rather than Will — which makes it the **one Mage disable that bites the mindless**, where Sleep has no purchase at all ([Status effects & their saves](COMBAT.md#status-effects--their-saves)) | `MP` · `cd:short` | Arcane; **Fort** |
| 26 | **Arcane Siphon** *(passive)* | A **kill refunds Mana**, and a **crit refunds more** — the fragile pool finally has an income, so a good fight pays for the next one | `passive` · `on-kill` / `on-crit` | passive |
| 28 | **Spell Penetration** *(passive)* | Spells **pierce a portion of elemental resistance**, and a foe's resists and vulnerabilities **read on inspect** ([Targeting, range & line of sight](COMBAT.md#targeting-range--line-of-sight)) — the answer for the deep bands where every family resists something, and what turns picking a damage type from a guess into a read | `passive` · — | passive |
| 30 | **Cataclysm** *(capstone)* | *(blast)* Huge delayed AoE — the artillery finish. **Fireball stays the workhorse**: the untimed blast is what you throw every fight and this is the `cd:med` window you save for a room, so the two rungs share the thumb and nothing else | `MP` · `hotkey-group`, `cd:med` | Fire AoE; Reflex · ↳ **Fireball** |

> **Resource rhythm — one pool, and it is also your health bar.** Every Mage ability costs **Mana**
> and nothing costs Stamina, so the Mage is the only class with a *single* combat resource — which is
> exactly why the 0-MP bolt and Arcane Siphon exist. SP does nothing but let it sprint, and the
> roster's shallowest Stamina pool means it can't sprint often ([Resources](STATS.md#resources--three-first-class-pools)).

> **No self-Haste, and no absorbing ward.** The fragile Mage doesn't out-tempo the room and doesn't
> soak: its answers to pressure are **control and escape**, which is the whole reason Defense sits at
> 1. A damage-absorbing shield would contradict that, so the Mage has none — Resist Element cuts one
> *type*, it does not buy hit points.

> **Arcane utility — always known, still costs mana, never a slot:** Detect Monsters · Detect Traps ·
> Detect Treasure · Magic Mapping · Light. These are **information and vision**, they are **MP-costed**
> like everything else the Mage does, and they sit outside the 15 slots because they never win a fight
> — they synergize with Perception ([Skills](STATS.md#skills--stealth--perception-kept)). Item ID is town or a Scroll of
> Identify ([Gear identification](EQUIPMENT.md#gear-identification)), not a spell, and **invisibility is not on this list** —
> going unseen is the Rogue's lane ([Class exclusivity](#class-exclusivity--what-each-class-alone-owns)); the universal Potion of
> Invisibility ([CONSUMABLES.md](CONSUMABLES.md)) is how anyone else gets it.

> **Budget note (5 / 1 / 2 / 4).** Damage 5 is breadth, not size: fire, cold, lightning, poison and
> arcane, in single-target, cone, placed-AoE and chaining shapes, plus penetration for what resists
> them — and two sequences (Frost Bolt → Cone of Cold, Poison Cloud → Fireball) that reward ordering
> the breadth instead of just owning it. Utility 4 is the hard disable, the tempo theft, the resist and
> the information suite — wide, and deliberately **one below the Priest**, whose Absolution holds three
> answers no other class has at all.
>
> **Defense 1 is the sharpest instruction in the table: never give this class a damage-absorbing
> ward.** The doc commits to that already (Resist Element cuts a *type*, it does not buy hit points),
> and the 1 is what keeps a future pass from quietly walking it back. Mobility 2 is two escapes on long
> timers — a real reposition, rationed, on the roster's lowest Stamina. If the Mage feels safe, the
> lever is those cooldown tiers.
>
> **The breadth is mana-expensive, not slot-expensive** — and that has to stay a real cost. The Mage
> simply **has** all five damage types available in every fight, because every spell is castable from the
> ability screen (the loadout note at the top). What prices that breadth is the pool — **one** pool,
> which is also its survival budget, with no Stamina to fall back on and a 0-MP dart as the floor. So the
> lever is the **per-spell MP cost**, and specifically the cost of *switching types* mid-fight rather than
> committing: a Mage that answers every resist should end the fight closer to empty than one that picked
> right the first time. **Arcane Siphon's refund is the second lever**, since it is what pays for a wide
> fight.
>
> **The two groups change the tap count, not the budget.** Fire, cold and lightning still cost **three
> of fifteen slots**, Fireball and Cataclysm **two more**, and every one of them still costs mana per
> cast; what the groups remove is the *reaching* — a long-press instead of a menu, on the question this
> class asks more often than any other asks anything
> ([Ability groups](#ability-groups--several-kit-slots-one-hotkey)). That is a UI answer to a UI problem: the Mage was the highest-tap kit in the
> roster and this is where its taps were. They buy no power and refund no budget, so if answering a resist
> proves too *cheap*, the levers are the per-spell costs above — not the groups.
>
> **Balance-pass watch — the *other* direction, at clvl 6–10.** The cooldown tiers cut both ways, and
> the early Mage is the likeliest viability floor in the roster: the roster's smallest CON column at 6,
> no mitigation, one
> disable (Sleep, single-target) and **one escape on `cd:long`** (Blink), against Band I swarms and
> breeders it cannot yet AoE — Poison Cloud is clvl 10 and Fireball 12
> ([Depth & bands](PROGRESSION.md#depth--bands-50-levels)). Confirm the class is playable before Poison Cloud lands; the lever
> is **Blink's tier**, which can be short early and stretch as Teleport replaces it. **The Bolts group
> eases the *feel* of that stretch without touching its numbers:** a clvl-6 Mage keeps both its bolts and
> both its answers under the thumb at once, so the thinnest window in the roster is at least not also the
> fiddliest. The class is no stronger for it — the viability question above is unchanged.

---

## Priest — healing, wards & radiant judgment

*Mana (WIS).* Keep yourself standing, cleanse what the bestiary inflicts, and burn everything down
with radiant damage that never stops ticking. **Home of Restoration and Remove Curse** — the answers
to drain and curses.

**How it plays.** You have no melee — Holy Bolt (free) and **Searing Judgment** (a radiant DoT) are
your damage, and they work on *anything*, not only the undead. The loop is: put Judgment on the
target, chip with Holy Bolt while it burns, heal through whatever comes back, and reach for
**Absolution** when the world puts something on you that won't wear off. Once **Divine Conduit**
lands, that damage *is* your sustain — a portion of every radiant hit heals you — so offense and
defense stop being separate buttons. Against undead and demons you flip to burst (Turn Undead, Holy
Nova, Day of Judgment). The whole kit reduces to **six buttons, three of them groups** — Judgment, Heal,
**Wards**, **Radiance**, **Absolution** and Turn Undead ([Ability groups](#ability-groups--several-kit-slots-one-hotkey)) — so the widest kit
in the roster is also the one that fits its bar best. **Slow to kill, but it does kill**, and it is
nearly impossible to put down.
Both its sets are tomes, so no ability goes dark on a swap — but tome-and-shield against the grand
tome is soak against power on a class that cannot leave, so whether that trade is worth a hotkey is a
real build call ([Weapon-set swap](EQUIPMENT.md#weapon-set-swap--a-primary-and-a-backup-set)) rather than a settled no.

**Leveling arc — fragile chaplain → unbreakable instrument of judgment** (survival hardens into
offense). **I** a self-heal, a blessing, and the DoT that will kill everything you ever fight
(Cure Light Wounds, Bless, Searing Judgment) → **II** answer what the world inflicts, and stop dying
to swarms (Absolution's cleanse, Holy Nova) → **III** the ward goes up, the overflow of an over-healing
class becomes its armor, and curses come undone (Protection from Evil, Spirit Shell, Remove Curse) →
**IV** *unkillable, and finally dangerous* — the rebuke, a big Heal, drain undone, and a Judgment that
can no longer be shaken off (Turn Undead, Heal, Restoration, Condemnation, Divine Conduit) → **V** the
ward closes completely and the ring grows to fill the screen (Sanctuary, *Day of Judgment*).

**Sample loadout.** *Early:* (Holy Bolt basic) Searing Judgment · Cure Light Wounds ·
Absolution · Radiance — **Bless needs no slot**, since it rides every heal you cast, so the fifth is
free for the tome swap. *Late:* Searing Judgment · Heal · **Radiance** · **Wards** · **Absolution** —
every rung of every line under the thumb, with **Turn Undead** the single reserve and the only genuinely
situational row the class owns. Bind the tome swap over Wards for the shield build's soak.

| Lvl | Ability | Effect | Cost · gate | Type / save |
|:--:|---------|--------|---|-------------|
| 1 · baseline | **Holy Bolt** *(basic attack — 0 MP, from lvl 1)* | The Priest's weapon-swing equivalent, baseline from level 1 and *outside* the 15 even-level slots (like the Rogue's Sneak Attack): a reliable radiant dart, **costs no mana**, that deals **normal radiant damage to any foe** (only *bonus* vs undead/demon) — the Priest's real damage floor, since it has no melee. **Granted by an equipped tome** ([Implements](EQUIPMENT.md#implements-wand-staff--tome--how-casters-hold-a-weapon)) — no implement, no bolt | `free` · `needs implement` | Radiant |
| 2 | **Cure Light Wounds** | Heal | `MP` · `cd:short` | Divine; self |
| 4 | **Bless** *(passive)* | **Every heal you cast also blesses you** — accuracy and saves for a few turns. Not a button: the Priest's survival starts paying for its offense from the fourth slot, twenty-two levels before Divine Conduit makes that literal, and the gate is that you have to spend a heal to get it | `passive` · — | Divine; passive · ↳ **the heal line** |
| 6 | **Searing Judgment** | Radiant fire settles on one foe and **burns for several turns** — **no undead gate, it works on anything**. The Priest's kill condition: slow, unavoidable, and it keeps working while you heal | `MP` · — | Radiant DoT |
| 8 | **Cleanse** | *(absolution)* Clear **one** status from yourself — bodily or mental, any of them ([Status effects & their saves](COMBAT.md#status-effects--their-saves)). The **general** cleanse; every other class that cleanses gets a narrower cut | `MP` · `hotkey-group`, `cd:short` | Divine; self |
| 10 | **Holy Nova** | *(radiance)* A radiant burst in the ring around you that **damages every adjacent foe and heals you** — the swarm answer a no-melee class otherwise never gets, it has to arrive before the first breeders do ([Depth & bands](PROGRESSION.md#depth--bands-50-levels)), and it is the **first member of the Radiance group** | `MP` · `hotkey-group`, `cd:short` | Radiant AoE |
| 12 | **Protection from Evil** | *(ward)* Resist necrotic + fear — the head of the Priest's ward line, one of the game's three sources of resistance ([Damage types](COMBAT.md#damage-types)), and the **first member of the Wards group** | `MP` · `hotkey-group`, `cd:med` | Divine; self |
| 14 | **Spirit Shell** *(passive)* | Healing past full **converts to a temporary ward** instead of being wasted, and every heal also **clears one *bodily* status** (the Fortitude line) — the overflow of an over-healing class becomes its armor. The *mental* half stays Cleanse's alone, so the heal line never absorbs the group member the kit is built around | `passive` · — | passive · ↳ **the heal line** |
| 16 | **Remove Curse** | *(absolution)* Clears **every** curse on you — worn or carried — restoring each item to its true quality. The only ability in the game that does; the scroll matches it, the Temple does one item for gold ([The curse](EQUIPMENT.md#the-curse--a-flag-on-any-item)) | `MP` · `hotkey-group`, `cd:long` | Divine |
| 18 | **Turn Undead** | A radiant rebuke that drives what it catches away — *feared*, plus damage; both extra vs Undead | `MP` · `cd:short` | Radiant; Will |
| 20 | **Heal** | A large heal that also clears several *bodily* statuses. It **retires Cure Light Wounds** rather than sitting above it: from Spirit Shell onward, healing past full banks as a ward, so there is no such thing as over-healing a top-up and nothing left for the small one to be better at | `MP` · `cd:med` | Divine; self · ⤴ **Cure Light Wounds** |
| 22 | **Restoration** | *(absolution)* Cure the temporary stat-*drained* debuff — the answer to Wraith drain (XP is never drained) | `MP` · `hotkey-group`, `cd:med` | Divine |
| 24 | **Condemnation** *(passive)* | Searing Judgment **cannot be cleansed**, and a foe that dies still burning **passes the remaining burn to an adjacent foe** — the sentence outlives the condemned | `passive` · — | Radiant; passive · ↳ **Searing Judgment** |
| 26 | **Divine Conduit** *(passive)* | Holy Bolt grows with clvl and **chains to a second foe**; and **a portion of all radiant damage you deal heals you**. Offense stops being separate from survival | `passive` · `on-hit` | Radiant; passive · ↳ **Holy Bolt** |
| 28 | **Sanctuary** | *(ward)* The ward closes completely: a no-attack bubble and a big ward, short duration, **carrying the necrotic + fear resistance forward** so a bubbled Priest never drops out of the game's three resistance sources. What Protection from Evil turns aside for a stretch, this shuts out for a moment — so the `cd:med` ward stays the one you *wear*, this is the one you *spend*, and the two rungs share the thumb and nothing else | `MP` · `hotkey-group`, `cd:long` | Divine; self · ↳ **Protection from Evil** |
| 30 | **Day of Judgment** *(capstone)* | *(radiance)* The ring grown to fill the screen: a huge radiant AoE centred on you, devastating vs Undead/Demon. **Holy Nova stays live** — the `cd:short` ring is what feeds Divine Conduit turn after turn, and this is the `cd:long` window, so again the two rungs share one button | `MP` · `hotkey-group`, `cd:long` | Radiant AoE · ↳ **Holy Nova** |

> **Absolution is one button — the three undoings — and each keeps its own timer.** Cleanse, Remove
> Curse and Restoration are a **hotkey grouping** ([Ability groups](#ability-groups--several-kit-slots-one-hotkey)): three of the 15 kit
> slots behind one bindable button and a long-press picker, because they answer three *unrelated*
> emergencies — a status, a curse, a drained stat — and you are only ever having one of them right now.
> They share the **button** and nothing else: **no shared cooldown**, because the three undo unrelated
> things and a shared timer would mean being cursed had spent your answer to being drained.
>
> **The grouping matters because these three are *reactive*.** You cast them the turn the world does
> something to you, never on a schedule — which is the one case a reserve cannot solve, because there is
> no moment beforehand at which you knew which of the three you would need. Every other class's off-bar
> tools are situational and can be planned for at the stairs; these cannot. Without the grouping a Priest
> would either pre-commit three of five slots to cover all three emergencies, leaving nothing for the kit
> that kills, or open a menu at the worst moment in the fight. One button is the cheaper answer to a
> **tap** problem — it adds no power, and reaching any member from the ability screen still costs exactly
> what casting it costs.
>
> **It is one of two groupings in the game that hold *unrelated* things, and the only one that answers
> the world rather than the player.** Most groups are two rungs of one line or a set of interchangeable
> parameters ([Ability groups](#ability-groups--several-kit-slots-one-hotkey)); Absolution puts three *unrelated* answers to three
> questions behind one button, and is legal only because you are never having two of them at once. The
> Warrior's **Stances** is the other ([Warrior](#warrior--the-attrition-engine)), and what separates them is which way the
> urgency runs: a stance is something you decide to spend, where a cleanse, an uncursing and a
> restoration are things the world decides for you on a turn you did not choose. No other class owns
> three unrelated emergency answers at all, which is why no third grouping of *this* shape exists.
>
> **What a *mental* cleanse can and cannot reach.** Cleanse is the game's only cleanse that touches the
> **Will** line ([Class exclusivity](#class-exclusivity--what-each-class-alone-owns)), but two of those statuses cannot be cleansed by anyone,
> including the Priest: ***asleep*** and ***paralyzed*** stop you acting at all, so there is no turn in
> which to cast it, and ***charmed*** may spend your turn for you. Its real reach is *confused*,
> *feared* and *magical blind*. **Gaze-paralyze has no cure anywhere in the game** — floating eyes are a
> Band II threat ([Depth & bands](PROGRESSION.md#depth--bands-50-levels)) answered by the **Will save alone**, for every class. That is
> deliberate, not a gap to fill with a fourth Absolution member; it is stated here so Utility 5 is not
> read as blanket immunity to the status table.

> **Resource rhythm — one pool, spent on both jobs at once.** Like the Mage, everything the Priest
> does costs **Mana** — but unlike the Mage it is spending that one pool on *killing and staying
> alive simultaneously*, which is the whole tension of the class. Divine Conduit is what eventually
> resolves it: once damage heals you, the two jobs collapse into one spend. It is the most
> **cooldown-paced** kit in the game ([Cooldown density](#cooldown-density--the-third-identity-axis)) — a deep pool, and timers deciding
> which of its many answers is available this turn.

> **Why it can win alone.** The Priest is the class most at risk of being a support kit in a game with
> no one to support, so its damage is deliberately *not* undead-gated: Holy Bolt does normal radiant
> damage to anything, Searing Judgment burns anything, Holy Nova clears a ring of anything. The
> anti-undead material (Turn Undead, Day of Judgment) is a **spike on top of** a kit that
> already kills, not the only way it kills. Its cost is speed and a single damage type — a Priest
> takes longer to kill than any other class, and a radiant-resistant foe is a genuine problem for it
> in a way it never is for the Mage's five types. Whether the bestiary actually charges that second
> cost is a balance-pass question ([Budget note](#priest--healing-wards--radiant-judgment)); the first one it charges every fight.
>
> **Judgment is the kill condition, so it gets a ladder.** Searing Judgment lands at clvl 6 and is
> still the thing that kills the Balor — **Condemnation** (24) makes it unshakeable and lets it walk
> the pack, and **Divine Conduit** (26) turns its every tick into healing. A class whose whole offense
> is one slow burn cannot have that slot stop scaling at clvl 6.
>
> **Four lines, not fifteen buttons — and three of them keep both rungs.** Judgment is one, and it
> deepens by passive rather than by a second rung. The **ward line** runs Protection from Evil →
> Sanctuary and the **radiance line** runs Holy Nova → Day of Judgment; in both the successor raises the
> cooldown tier rather than retiring its predecessor, so the fast cheap rung stays live beside the slow
> deep one and the two share a button ([Ability anatomy & gating](#ability-anatomy--gating)). The **heal line** is the exception
> and the kit's one supersession: Heal retires Cure Light Wounds outright, because Spirit Shell makes
> over-healing impossible and so leaves the small heal nothing to be better at. That is what makes this
> the widest kit in the roster while still *deepening* rather than sprawling — the breadth is a handful
> of lines, not fifteen unrelated ideas — and it is also why the class waits on more independent timers
> than any other ([Cooldown density](#cooldown-density--the-third-identity-axis)). The rows that stay discrete are Turn Undead and
> the three Absolution answers, which are discrete precisely because the emergencies they undo are
> unrelated.

> **Divine utility — always known, still costs mana, never a slot:** Detect Evil · Light · Sense
> Surroundings. *(Town recall isn't a spell — everyone uses the bound **Waystone**,
> [Descent structure](PROGRESSION.md#descent-structure). **Consecrate** is not on this list: it is the Paladin's clvl-22
> ability ([Paladin](#paladin--durable-smiter)) and belongs to exactly one class.)*

> **Budget note (2 / 4 / 1 / 5).** **Utility 5, and the Priest is the roster's sole owner of that
> axis** — Absolution is the general cleanse plus the game's only Restoration and Remove Curse, three
> answers no other class has *at all*, on top of Bless and the divine ward. That sole ownership is the
> whole point of the row: the Priest is not "a class with a lot of tools," it is the class the world's
> effects are authored against.
>
> **Race note.** Utility 5 is Mana-gated end to end, and the Priest's own casting stat feeds the pool at
> **half** weight ([How they combine](RACES-CLASSES.md#how-they-combine)) — so the axis is widest on an **Elf** Priest and
> narrowest on the **Dwarf** the class otherwise suits best, on a spread race alone moves by five points
> of stat term. And with the Halfling's WIS −1 the Priest now has a rough combo of its own
> ([The race×class matrix](RACES-CLASSES.md#the-raceclass-matrix-rough-values)), which it did not before: confirm that a Halfling Priest still
> reaches the Absolution answers on schedule, since those are the rows the bestiary is authored against
> and no other class carries them.
>
> **Damage 2 is the honest number, and it is not a weakness.** The doc's own line is *"slow to kill, but
> it does kill"* — one damage type, no burst outside the capstone, no stun anywhere in the kit, and a
> DoT that is deliberately slow. Read it as the instruction it is: **this class solos by outlasting, so
> never author burst for it.** Defense 4 is a heal line, a ward line closing into a bubble, an armor
> built out of overheal and damage-as-healing — deep, and correctly one below the Paladin, who owns the
> axis and buys it with wards rather than with armor or HP. **Mobility 1:** no
> reposition, no escape, no haste, no kiting tool, and the second-shallowest Stamina pool, so it sprints
> least too — the one class that never needs to move, because it wins by not dying where it stands.
> **Watch in the balance pass:** Searing
> Judgment + Condemnation + Divine Conduit + a chaining Holy Bolt is the combination that could push
> Damage past 2 — the levers are the DoT's tick rate, then Condemnation's spread, then the Conduit's
> conversion share.
>
> **Balance-pass watch — the single damage type is not currently a cost.** Damage 2 is priced on the
> assumption that one type is a real liability, but the bestiary does not yet charge for it: the only
> creature in the game that resists **radiant** is the rare adult radiant-dragon
> ([The roster](MOBS.md#the-roster-by-dawnlike-family)), while **Undead** (Bands I–IV) and **Demons** (III–IV) are *vulnerable* to
> it — so the Priest hits a vulnerability across most of the back half of the descent and a resistance
> almost nowhere. Confirm whether the stated trade is real in play. If it is not, the lever is **radiant
> resistance somewhere in Band III/IV**, not the DoT's tick rate: taking the tick rate down punishes a
> class that is already the slowest killer, where a resistant family makes the cost the doc claims it is
> already paying. **Two candidates are already in those bands and already radiant-themed** — the
> **Celestials** (angel/archon/dark-angel, III–IV) and the **Phoenix** (IV), both of which *deal* radiant
> and neither of which currently resists it ([The roster](MOBS.md#the-roster-by-dawnlike-family)). Giving the resistance to something
> that already carries the theme costs no new design, where inventing a radiant-resistant family would.
>
> **And watch the swarm loop on the *other* axis.** Holy Nova is `cd:short` and hits the whole ring;
> Divine Conduit heals a share of **all** radiant damage; Spirit Shell turns the overflow into a ward.
> Together they scale with **enemy count** — the more bodies adjacent, the more the Priest heals past
> full and the thicker the ward it wears. It is one of **three** kits built this way
> ([Survival that scales with enemy count](#survival-that-scales-with-enemy-count--the-shared-hazard)) and the same shape of problem in each: an
> interaction, not a row, and invisible to any lever applied to a single ability. The lever here is
> **the Conduit's conversion share on AoE specifically**, ahead of Holy Nova's cooldown.
>
> **What Utility 5 buys, concretely.** Every ability is castable and each Absolution member runs its own
> timer ([Ability groups](#ability-groups--several-kit-slots-one-hotkey)), so the Priest can answer a status, a curse and a drain in
> three consecutive turns if the world hands it all three. **That is the intended reading of the
> score** — so confirm in the balance pass that the Band III drain-and-curse bands still threaten a
> class that can do that. The lever is the individual cooldown tiers behind Cleanse, Remove Curse and
> Restoration, which is why those tiers are a first-order dial rather than a detail behind a group.

---

## Per-class kit summary

| Class | Resource rhythm | Paced by | Binds the swap? | Identity in one line |
|-------|-------------|---|---|----------------------|
| **Warrior** | SP is the swing, MP is the stance | resource | build choice | Sustained melee attrition; reliable heavy hits (accuracy mastery, no extra hits) & best martial AoE |
| **Rogue** | MP is the shadow, SP is what leaves your hand | mixed | usually | Stealth burst, escape, single-target assassination |
| **Ranger** | SP is the bow, MP is the wild | mixed | optional | Ranged control + nature sustain + beast companion |
| **Paladin** | SP is the weapon and the march, MP is the faith | cooldown | situational | Durable radiant smiter, strongest vs Undead/Demon |
| **Mage** | One pool, and it is also your health bar | mixed | rarely | Elemental artillery + hard control + arcane utility; fragile |
| **Priest** | One pool, spent on killing and surviving at once | cooldown | build choice | Radiant attrition, absolution, wards, anti-undead spike |

No class "draws from" a shared list — every row above is a self-contained kit ([Warrior](#warrior--the-attrition-engine)–[Priest](#priest--healing-wards--radiant-judgment)).
Three of these columns are design constraints rather than flavor text, and together they are what
make two classes with similar vocabulary feel unalike: the **rhythm** (which pool you run dry),
what **paces** you ([Cooldown density](#cooldown-density--the-third-identity-axis) — whether the limiter is the pool or the timer), and whether
the kit spends one of its five **hotkeys** on the weapon swap at all. They sit on top of the
primary/secondary stat split ([Classes](RACES-CLASSES.md#classes)).

**What each class fields, and what it keeps on the bar.** Every class fields **everything** — the
*Live actives* column is what it can cast at clvl 30, and the role budget is scored against that plus the
passives (the loadout note above). *Buttons* is that number after any groups collapse, *Hotkeys* is how
much sits under the thumb, and the gap is the **reserve**. The last column is the one that matters for a
game built on few taps: **how often you need something that is not on the bar** — and how expensive that
need is, which depends entirely on *when* it arrives:

The **Passives** column counts passives **inside the 15 slots**. The three level-1 baselines sit outside
it and are not counted anywhere in this table — so the Rogue's **Sneak Attack** is a fourth passive it
really has, exactly as the Mage's **Magic Missile** and the Priest's **Holy Bolt** are actives they really
cast. Counting them in one column and not the other is what made the Rogue look like the roster's most
passive-heavy kit when the band is in fact 3–4 across all six.

| Class | Live actives | ⤴ | Passives | Buttons | Hotkeys | Reserve | Reach pressure — how often you want something off the bar |
|---|:--:|:--:|:--:|:--:|:--:|:--:|---|
| **Warrior** | 9 | 3 | 3 | **7** (Stances collapse) | 4–5 (swap is a build choice) | 2–3 | **Low.** Stances hands back two slots and Mortal Strike folds two openers into one, so **Charge** — its only engage — and **Taunt**, its only answer to a foe that kites, both reach the bar. What is left in the menu is Sunder Armor and Shield Bash, and a Warrior in its 2H set has already given the second up to an equipment gate |
| **Rogue** | 9 | 3 | 3 | **7** (Shadows collapse) | 4 (all but always binds the swap) | 3 | **Moderate, and structural.** Seven buttons against four slots is still the tightest ratio in the roster, because a third weapon set makes the swap near-mandatory rather than a choice. Shadows is what pays for **Envenom**, which its own boss-case watch names as the whole damage floor against a foe it cannot open on — and this is also the only kit whose *bound* slots go dark, since `set:melee` greys Assassinate the moment the thrown set is up |
| **Ranger** | 9 | 3 | 3 | **8** (Snares collapse) | 5 (companion needs no hotkey) | 3 | **Low, with one exception.** The beast needs no hotkey, **Marked Shot** folds Hunter's Mark into the rotation from clvl 18, and **Snares** puts both root deliveries under one thumb. The exception is **Cure Wounds** — the whole of a Defense 2, wanted the turn you are hurt rather than the turn you planned for it, and the one row the class would group if it had a second rung to group it with |
| **Paladin** | 10 | 2 | 3 | **7** (oaths and hammers collapse) | 5 | 2 | **Low.** Two groups hand back three slots, so **Smite** and **Cleansing Light** — the clvl-2 identity row, and the only heal *and* only cleanse — both stay bound. The reserve is Consecrate and Rebuke, and both are stairs decisions: you know before a fight whether you are holding ground or facing undead |
| **Mage** | 11 | 1 | 3 | **8** (Bolts and Conflagration collapse) | 5 | 3 | **High, but cheap.** Bolts settles the *element* question and Conflagration the *blast* one; what still changes is which of the remaining **shapes** it carries — and shape is a property of the floor, so it re-binds at the stairs rather than mid-fight. **Sleep** is the exception that isn't cheap: a hard disable is wanted when something dangerous closes, which is not a stairs decision |
| **Priest** | 10 | 1 | **4** | **6** (Absolution, Wards and Radiance collapse) | 5 | 1 | **Lowest, off the roster's highest active count.** Three groups and one supersession take the widest kit in the roster down to six buttons, so every rung of every line sits under the thumb and the sole reserve is **Turn Undead** — a spike against two families you can see coming. The reactive tools that made this the worst fit are a long-press away rather than a menu deep |

**The ⤴ column is the only lever on the first one.** Every kit holds exactly **12 active-type rows** —
the Priest 11, since it spends a fifteenth slot on a fourth passive — so `live actives = active rows −
supersessions`, with nothing else in the ladder able to move it. Grouping then decides how many *buttons*
those live actives cost. Read the two columns together: a kit that reads wide is a kit that either
retired little or grouped little, and those are the two places to look before anything is called
overloaded.

**Reach pressure is about *timing*, not size.** A large reserve of situational tools costs nothing — a
menu is exactly what a situational tool is for — while a single *reactive* row in the menu is expensive
every time it is wanted. So the fix is never a smaller kit and always a **group**, which does not so much
shrink the reserve as change *what is in it*: the rows you need on the world's schedule come onto the
bar, and the rows you choose at the stairs stay behind. The **Priest** is the worked case in both
directions — it held the worst pressure in the roster and now holds the least, on the same fifteen
slots, because the three lines it could never plan around collapsed onto three buttons.

**Read the column against each class's own sample loadout, not against the reserve size.** These ratings
were once set from the reserve alone, and read a class as comfortable while its own *Late* loadout left a
reactive tool in the menu — the Rogue's Envenom, the Paladin's Cleansing Light, the Warrior's Charge.
Where the tool genuinely cannot come off the bar the answer is a **group**, which is where four of the
roster's ten came from; where it can, the rating has to say so. A rating that disagrees with the loadout
beside it is the loadout's evidence, not the rating's.

**Where pressure is unavoidable, the answer is a group, not a smaller kit.** Absolution exists precisely
because the Priest's reserve is the kind you cannot plan around, Bolts because the Mage's question recurs
every few turns, Snares because the Ranger's root is wanted on the turn something closes, and Shadows
because a four-slot kit cannot spend three slots on getting out
([Ability groups](#ability-groups--several-kit-slots-one-hotkey)). None adds power — every one of them cuts taps, which is the
actual problem being solved. The rest is the interface pass's job to make cheap, and never a reason to
narrow a kit.

---

## Survival that scales with enemy count — the shared hazard

Three kits hold a loop in which **being surrounded makes them stronger**, and each was found separately,
inside its own budget note. At three instances that is a pattern rather than a quirk, so it is stated
once here: **a fourth is a design regression to argue down, not a synergy to celebrate.**

| Class | The loop | Spends per turn? | Race amplifier | First lever |
|---|---|:--:|---|---|
| **Warrior** | Whirlwind × Deep Wounds × Bloodthirst — one seeded wound spreads outward through the ring as bodies fall, and every bleeding death refunds Stamina and Health | **yes** — an `SP/turn` channel | **Orc** — Berserk ramps melee damage as HP drops, and being surrounded at low HP is the loop's own shape ([Races](RACES-CLASSES.md#races)) | Deep Wounds' spread |
| **Priest** | Holy Nova × Divine Conduit × Spirit Shell — the ring takes radiant, a share of that heals you, and the overflow past full becomes a ward | **yes** — `MP` per Nova | *none sharp* — a deeper HP pool delays the overflow Spirit Shell banks, so the durable races dampen this loop rather than feed it | the Conduit's conversion share on AoE |
| **Paladin** | Aura of Retribution × Holy Shield × Consecrate × Redemption — attackers are retaliated against and reflected onto, the ground burns them, each Undead/Demon death refunds Health *and* Mana, and the oath regenerates throughout | **no** | **Dwarf** — armor-born free plate and a **×1.25 CON** growth lean on the one loop that already pays you for standing still | Aura of Retribution's regen |
| **Mage** | AoE × Arcane Siphon — a **resource** variant, not a survival one: more bodies means more Mana income, but nothing in it keeps the Mage alive | **yes** — `MP` per cast | **Elf** — INT +5 and a **×1.30** growth lean deepen the pool the Siphon is refunding into | Arcane Siphon's refund |

**A race amplifier is a reason to check a loop in play, never a reason to re-price a row.** Race is
scored nowhere in the role budget and has no lever anywhere in this doc
([Role budget](RACES-CLASSES.md#role-budget--the-balancing-guide)), so if an Orc Warrior's version of the swarm loop reads a whole point
above a Human's, the answer is the levers in the last column — not a change to Berserk, which is
carrying four other classes' worth of identity for that race.

**Two properties make the shape dangerous, and no lever applied to a single row can see either.** It
**compounds with enemy count**, so it is invisible in a duel and decisive in a breeder room. And it
**inverts the stated weakness** of whichever class holds it — the Warrior's "no heal, cannot disengage"
and the Paladin's "no splash until clvl 16, so stand there and out-last it" are both priced as costs
that stop applying at exactly the moment they were meant to bite.

**The Paladin's is the one to check first, because it is the only one that spends nothing.** The other
two hold a channel or re-cast a spell every turn, so a pool throttles them. Once the Paladin's oath,
ward and zone are up, the retaliation, the reflect, the regeneration and the refuel all ride its
ordinary weapon swings — which sits badly with the claim that Mana is the only thing gating its
Defense 5 ([Paladin](#paladin--durable-smiter)).

---

## Class exclusivity — what each class alone owns

Six classes have to be six *playthroughs*, and the kits above are close enough in vocabulary that
distinctness has to be **written down and enforced**, not assumed. Each capability below belongs to
exactly one class; adding it to a second is a design regression, not a buff.

| Class | Owns exclusively |
|-------|------------------|
| **Warrior** | **Channels** (Whirlwind) · **bleed-stacking** · **forced targeting** (Taunt) — the only ability in the game that compels a foe to attack you, and the only reach a pure-melee kit has besides Charge · the only kit with **neither an escape nor a heal button** — the attrition bargain ([Class interplay](CONSUMABLES.md#class-interplay)) |
| **Rogue** | **Entering and re-entering stealth** as a class ability · the **Sneak Attack** crit condition · **armor-piercing** · **dual-wield**'s extra strike ([Dual-wield](EQUIPMENT.md#dual-wield--rogue-only)) |
| **Ranger** | The **companion** — and, at the capstone, the only **status applied by something other than the player** ([Summons & companions](COMBAT.md#summons--companions)) · **trap-laying** · **bow/crossbow + the Arrows off-hand**, the only class that is *always* at range and the only one that can never carry a shield ([Loadout](EQUIPMENT.md#loadout--main-hand--off-hand-per-class)) · **two-element** imbue |
| **Paladin** | **Auras** — and the only **mode group** in the game ([Ability groups](#ability-groups--several-kit-slots-one-hotkey)) · **consecrated ground**, the only zone that *benefits whoever stands in it* · the **reflecting** ward · **heal-on-holy-kill** |
| **Mage** | **Sleep** — the only *lasting* single-target removal (stuns elsewhere are brief) · the **widest damage-type spread**, five types against every other kit's one or two · **resist penetration** · the **tap-a-tile placed-AoE** shape ([Targeting, range & line of sight](COMBAT.md#targeting-range--line-of-sight)) · **long-range Teleport** |
| **Priest** | **General** status cleansing — the only cleanse in the game that reaches a **mental** status, everyone else's being the Fortitude line · **Remove Curse** · **Restoration** (the drain answer) — the three together are the only **grouping of *unrelated* answers** in the game, the Mage's Bolts being a grouping of interchangeable ones ([Ability groups](#ability-groups--several-kit-slots-one-hotkey)) · **damage-as-healing** · the **radiant DoT** |

Three standing scarcity rules the kits are held to, stated here as rules rather than left as
incidental facts:

- **Haste has exactly three sources** — the Rogue's **Burst of Speed**, the Warrior capstone
  **Unstoppable**, and the universal **Haste potion** ([Turn economy](STATS.md#turn-economy--1-action--1-turn)). Nothing else in
  the game grants an extra action, and no fourth class gets one.
- **Resistance has exactly three sources** — the Mage's **Resist Element**, the
  divine wards (the Priest's **Protection from Evil → Sanctuary** and the Paladin's **Aura of
  Warding**), and
  **potions** ([Damage types](COMBAT.md#damage-types)). Never gear, and never a fourth class. **No race
  grants one**, and the two that look like they might do something else: the Elf's **fey-mind** resists
  the *Will line*, which is a save and not a damage type, and the Orc's **thick hide** is a flat
  mitigation layer sitting outside the resist tiers entirely ([Races](RACES-CLASSES.md#races)). Every
  source of damage-type resistance in the game is therefore **temporary and spent**, which is what makes
  a resistant band a real problem rather than a gear check.
- **Three of the ten damage types have no player source at all** — **acid**, **necrotic** and
  **psychic** are the world's to deal and never a kit's ([Damage types](COMBAT.md#damage-types)). Across all six
  kits what the player fields is **physical, fire, cold, lightning, poison, radiant and arcane**, and the
  Mage covers five of those seven. Stated as a decision rather than left as an omission: it is why the
  anti-armor type is something you *suffer* rather than something you *bring*, why armor-piercing had to
  be authored as a Rogue passive instead, and why the Priest's single type is a narrower corner of the
  table than "one of ten" makes it sound.
- **Placed AoE is the Mage's shape, and the two lookalikes are not it** — the Ranger's **Snare Trap**
  is *laid and armed* on a tile you stand beside and waits for an arrival, and the Paladin's
  **Consecrate** blesses the ground *under you*. Neither is the Mage's **tap any tile in LOS and it
  detonates now**, which stays exclusive ([Targeting, range & line of sight](COMBAT.md#targeting-range--line-of-sight)).

Where two classes deliberately share an *idea*, they do not share the mechanic:

| Shared idea | How each class gets it |
|---|---|
| Short reposition | Rogue **Shadowstep** (MP, sets up stealth at 28) · Mage **Blink** (upgrades to long-range Teleport) |
| Healing | Paladin **Lay on Hands** (self, one cleanse) · Ranger **Cure Wounds** (self or companion) · Priest **Cure Light Wounds → Heal** (the full line, plus Spirit Shell and Conduit) |
| Radiance, divided between two classes | The Paladin and Priest are the roster's nearest neighbours, so they share **no ability name at all** — and the ideas are split by *effect*, not just by delivery. **Smite** is the Paladin's alone, an `SP` weapon rider; the Priest's radiant damage is a **DoT** instead. Self-buffing splits by axis *and* by shape: the Paladin's **Aura of Valor** is worn mitigation on a Defense-5 class, cast and re-cast; the Priest's **Bless** is accuracy on a class that needs to land the burn, and it is not a cast at all — it rides the heal line as a passive. Warding splits by shape: an always-on **oath** (Aura of Warding) against the head of a **ward line** that closes into a bubble (Protection from Evil → Sanctuary). Repelling the undead is the Paladin's **Rebuke** (a weapon blow with knockback) against the Priest's **Turn Undead** (a cast). And the two capstones diverge again: **Hammer of Wrath** detonates on a foe you tap at range, **Day of Judgment** erupts from where the Priest stands |
| Rooting a foe | Rogue **Caltrops** (thrown, instant, root only) · Ranger **Entangle** (cast, untimed, on whatever is already on you) **and Snare Trap** (placed, timed, damages — the two stay live side by side, [Ability anatomy & gating](#ability-anatomy--gating)) — and at the Ranger's capstone a flavour that is nobody else's: a root the **player does not cast at all**, applied by the beast on its own timer ([Ranger](#ranger--ranged-control--the-wild)) |
| Answering a resist | Mage **Spell Penetration** (punch through it) · Ranger **Elemental Mastery** (carry the element it resists less) |
| A ring of damage around you | Warrior **Whirlwind** (channelled, physical) · Rogue **Fan of Blades** (poison spread) · Ranger **Thornburst** (slows) · Priest **Holy Nova** (heals you) |
| Damage over time | Warrior **Rend → Mortal Strike** (physical, *stacking*, and the only one that spreads on a kill) · Rogue **Poison Blade → Envenom** (poison, weapon-coated) · Mage **Poison Cloud** (poison, lingering ground) · Priest **Searing Judgment** (radiant, single-target, and the only one that becomes *uncleansable*) |
| Shoving a foe off you | Warrior **Shield Bash** (`needs shield`, adds *stunned*, Fortitude) · Paladin **Rebuke** (a radiant weapon blow, adds *feared*, Will, extra vs Undead). Two knockbacks, and they contest **different saves** — which is what keeps them from being one effect on two classes: the Warrior shoves a body, the Paladin breaks a nerve |
| Refuelling on a kill | Warrior **Bloodthirst** (SP + HP, only on a *bleeding* kill) · Mage **Arcane Siphon** (MP, any kill) · Paladin **Redemption** (HP + MP, only on an Undead/Demon kill) |
| Turning your own control into damage | Rogue **Opportunist** (a disabled foe becomes a Sneak Attack target) · Ranger **Kill Zone** (a pinned foe takes more from every shot). Same lesson learned twice — a control kit needs a reason its control is *offense* — but one keys off a **crit condition** and the other off **accuracy and damage on a ranged hit**. **Twice, and deliberately not four times:** the **Warrior**'s control (Sunder Armor, Taunt, Shield Bash's stun, Charge's root) feeds no multiplier at all, because at Utility 2 it exists to keep something in melee with it rather than to make the melee hit harder; and the **Mage**, the roster's other control class, is excluded because Damage 5 is already spent — its bridge is **spell-to-spell sequencing** (Frost Bolt → Cone of Cold, Poison Cloud → Fireball) rather than control-to-damage, which buys the same payoff out of the axis that can afford it. A third owner of this pattern would need an axis with room for it |

---

## How abilities tie the systems together
- **Every ability names a resource and a gate** ([Ability anatomy & gating](#ability-anatomy--gating)) → the three-pool economy
  ([Resources](STATS.md#resources--three-first-class-pools)) is the moment-to-moment decision, and **which of cost or cooldown
  actually limits you is a class trait** ([Cooldown density](#cooldown-density--the-third-identity-axis)), not a global default.
- **Breadth is free to *reach* and never free to *use* — and the "free to reach" is deliberate.** Every
  ability a class owns is castable from the ability screen for its normal turn and cost (the loadout note
  above), so the five hotkeys buy **taps** rather than power. That is a design choice with a purpose:
  price breadth as if only five abilities were reachable and menu-diving becomes optimal play, which
  makes micro-management *correct* in a game built to avoid it. So the thing a wide kit actually pays is
  **its pool**, and what the five slots buy is a **cheaper turn** — which is why the resource rhythms and
  [Cooldown density](#cooldown-density--the-third-identity-axis) carry the balance while **grouping**
  ([Ability groups](#ability-groups--several-kit-slots-one-hotkey)) carries the tap count. What still costs **a full action** is changing a
  persistent *state*: swapping weapon sets and changing an aura ([Turn economy](STATS.md#turn-economy--1-action--1-turn)), because there
  the exclusivity is in the effect rather than the button.
- **Every ability carries a COMBAT `type`/status** → saves matter (a Priest's Turn Undead vs
  Will, a Mage's Fireball vs Reflex) and elemental resists gate damage. **The type lives on
  the move, not the class** — there are no per-class arcane/divine spell lists.
- **The kits invent no vocabulary.** Every status, save and damage type named above already exists in
  [COMBAT.md](COMBAT.md); nothing in this doc required adding a term to the shared language.
- **Each class's identity shows up early** — the Rogue's passive Sneak Attack, the
  Paladin's Smite, the Priest's Searing Judgment — so the matrix and the kit are one design. **And it
  keeps scaling:** every class's signature has a later slot pointed at it (Deep Wounds, Opportunist,
  Kill Zone, Righteous Fury, Arcane Barrage, Condemnation), because a defining ability that stops
  growing at clvl 6 stops being the identity by clvl 20.
- **The pure casters get a 0-MP basic attack from level 1** — baseline, *outside* the 15
  even-level slots, exactly like the Rogue's Sneak Attack. The Mage's **Magic Missile** and the
  Priest's **Holy Bolt** ([Mage](#mage--elemental-artillery--control)/[Priest](#priest--healing-wards--radiant-judgment)) cost no mana and stand in for the weapon-swing the martials rely on. It's
  **granted by the equipped implement** — Mage wand/staff, Priest tome (
  [Implements](EQUIPMENT.md#implements-wand-staff--tome--how-casters-hold-a-weapon), which owns the mechanic): *no implement, no bolt*, mirroring "no weapon, no swing." So a
  correctly-equipped caster is never helpless at 0 mana, but a disarmed one is. Both bolts get a
  late passive (**Arcane Barrage**, **Divine Conduit**) so the floor scales with the run instead of
  becoming a level-1 relic.
  - **The martials need no equivalent, and the asymmetry is worth stating.** A Warrior's floor is its
    weapon, and a caster's implement scales its bolt by the same mechanism
    ([Implements](EQUIPMENT.md#implements-wand-staff--tome--how-casters-hold-a-weapon)), so *gear* covers both. What the two late passives
    add is **shape** rather than size — Arcane Barrage splits the dart across targets, Divine Conduit
    chains it and turns it into healing — which is what keeps a 0-MP action worth spending a *turn* on
    beside spells that have grown through fifteen slots. No row in any martial kit points at the free
    swing, because a swing that got bigger is all a swing needs to be.
- **Weapon-conditional abilities key off the active set** (`set:melee` / `set:ranged`), so binding the
  weapon swap changes *which abilities are live*, not just the weapon
  ([Weapon-set swap](EQUIPMENT.md#weapon-set-swap--a-primary-and-a-backup-set)) — and it is worn only where a class genuinely has both kinds
  of set. The **Rogue** is the real case: reaching for the thrown set to hit something out of reach
  costs it **Backstab and Assassinate** until it swaps back. The Paladin's two sets are both melee and
  the Ranger's are both ranged, so neither carries the gate; the Warrior's build fork is a shield, so
  its gate is `needs shield`.
- **Restoration / Cleanse / Remove Curse exist because the bestiary threatens with drain,
  disease, and curses** — the answers are authored alongside the threats, live in the
  **Priest kit ([Priest](#priest--healing-wards--radiant-judgment))**, and share one button (**Absolution**) so a reactive answer is one
  tap away instead of a menu deep. That is a tap saving rather than a power one — but it is the tap that
  lands at the worst moment in a fight, on the one class whose reserve cannot be planned for at the
  stairs, which is what makes it the grouping the game most needs.
- **No ability targets an ally**, because there are none — the single-player rule at the top of this
  doc. The Ranger's companion is the sole exception in the game, and only its own class's abilities
  reach it ([Summons & companions](COMBAT.md#summons--companions)).
- **Slot order (the even-level ladder) encodes each class's *own* arc**, not a shared template.
  Every class has a distinct through-line — Warrior *escalating unstoppability*, Rogue *hit-and-run
  → untouchable predator*, Ranger *lone archer → pack-leader*, Paladin *a spark of the divine → an
  avatar of wrath*, Mage *cantrip-conserving apprentice → battlefield-erasing archmage*, Priest
  *fragile chaplain → unbreakable instrument of judgment* — and each even level's ability is placed
  to serve it, capstone at clvl 30. The **How it plays / Leveling arc / Sample loadout** blocks per
  class ([Warrior](#warrior--the-attrition-engine)–[Priest](#priest--healing-wards--radiant-judgment)) spell out the turn-to-turn loop, the clvl-2→30 progression, and a concrete
  five-button loadout at each stage.
- **A kit's answer to a threat arrives before the threat does — with one written exception.** The band
  table ([Depth & bands](PROGRESSION.md#depth--bands-50-levels)) is the schedule the ladders are written against: elemental
  resists from Band II, so the type-breadth and the imbue land there; drain and curses in Band III,
  which is where Restoration and Remove Curse are timed to. Swarms and breeders start in **Band I**,
  and the multi-target answers are timed to it — Warrior **Cleave** and Ranger **Multishot** at clvl 6,
  Rogue **Smoke Bomb** at 6 (a group peel before Fan of Blades at 14), Mage **Poison Cloud** and Priest
  **Holy Nova** at 10.
  - **The Paladin is the deliberate exception:** its first splash is **Hammer of Light at clvl 16**, so
    it crosses all of Band I with single-target Smite and nothing else. That is the trade its budget
    already describes — Defense 5 and the heaviest armor in the game mean the answer to being
    surrounded is to *stand there and out-last it*, and the alternative was displacing Lay on Hands,
    Shield of Faith or the first oath, all of which the Defense budget needs earlier. Confirm in the
    balance pass that a Band I breeder room is survivable, not fast, on that basis.
  - **Three rows sit on the edge, and the band anchors are what make them visible.** Grants are on clvl
    and threats are on dlvl, so the claim above is only checkable against the expected-clvl curve
    ([Expected clvl at depth](PROGRESSION.md#expected-clvl-at-depth--the-band-anchors)). Read against it the schedule holds — except that
    the Priest's **Restoration** (clvl 22) lands around dlvl 24 against drainers from dlvl 26, and the
    Ranger's **Elemental Arrows** (clvl 16) lands around dlvl 14, three floors *after* elemental resists
    start mattering. Both are close enough that a shift in the XP curve flips them; neither is a reason
    to move a slot before the curve is real.
  - **The third is a different case and should not be read as late.** The Mage's **Resist Element**
    (clvl 18 ≈ dlvl 18) arrives well into Band II, whose young dragons and elementals start *dealing*
    elemental damage from dlvl 11. But the schedule above is about a kit's answer to a **threat**, and
    the Band II threat named there is elemental **resistance** — monsters shrugging *your* damage —
    which the Bolts group answers in full by clvl 16, on time. Resist Element answers the other
    direction, and a Defense 1 class's answer to being hit is to not be there
    ([Mage](#mage--elemental-artillery--control)); the resist is a spike-mitigation it is glad to have, never the thing keeping it
    alive. Confirm in the balance pass that a Band II breath weapon is survivable without it.

## Next steps

1. ~~First-cut **cost/level/damage numbers**~~ — **done**, as a tier system rather than 360 authored
   values ([Magnitudes](#magnitudes--what-every-row-actually-costs-and-does)): every row carries a cost,
   damage, cooldown and duration tier, the `cd:short`/`cd:med`/`cd:long` turn counts are set, and the
   harness asserts every ability is affordable at the level it is granted. **What remains is the
   per-class *feel* pass** — moving individual rows between tiers once there is a build to play, which
   is the part that genuinely needs one ([Resources](STATS.md#resources--three-first-class-pools)).
   - **Start with the three classes whose budget rests entirely on costs and timers.** The
     **Paladin's Defense 5**, the **Priest's Utility 5** and the **Mage's Damage 5** each reach the fight
     in full — every ability is castable (the loadout note above), and slot pressure is a check on
     authoring rather than a balance lever, so **costs and cooldown tiers have to do all of it**. These
     three axes are where that shows first. It is not a coincidence that these three classes hold **seven
     of the game's ten** ability groups between them ([Ability groups](#ability-groups--several-kit-slots-one-hotkey)) — the Priest three, the
     Paladin two, the Mage two: a wide axis is a lot of taps, and the groups are what keep it playable.
     They buy no power, so they change nothing here. The other three — the Warrior's **Stances**, the
     Rogue's **Shadows** and the Ranger's **Snares** — answer *reactive* taps on narrower kits instead.
   - **The per-class interaction watches are named in the budget notes, not here** — Warrior's bleed
     loop, Priest's Holy Nova loop and radiant cost, Mage's early floor, Rogue's boss floor and stealth
     spread, Ranger's Kill Zone concentration, Paladin's Band I swarm case. Each records its own lever
     and trim order.
   - **Score the Balor fight separately from the role budget.** The budget is band-agnostic by design
     — it says where a class *spends*, not how it fares against one creature — but the run ends on a
     single scripted foe, and that foe is a **Demon: resistant to fire, vulnerable to radiant**
     ([The roster](MOBS.md#the-roster-by-dawnlike-family)). So the kits do not arrive at it evenly: the Paladin's and Priest's
     capstones are vulnerability-multiplied and the Paladin's is specced "devastating vs Undead/Demon"
     outright, the **Mage's Fire capstone is resisted** by the thing it exists to erase, and the
     **Rogue's conditions are denied** by a Boss/Unique that has already noticed it and resists control.
     That sorting puts the two lowest-scored Damage classes on top and a Damage 5 at the bottom, which
     Σ=12 cannot see. **This is now scored rather than pending** — all six close the fight at 12–26
     turns, the Mage pays 2 potions for the fire resistance and everyone else pays 0–1, and the Balor's
     numbers were set to that ([The Balor, scored against all six kits](MOBS.md#the-balor-scored-against-all-six-kits)).
     The kits were not touched, per the rule.
2. **Item design** pass — weapons/armor tables that the martial kits and proficiencies key off.

## References
- [COMBAT.md](COMBAT.md) — damage types, statuses & saves these abilities target, and the
  [VFX sprite-role map](COMBAT.md#vfx-sprite-role-map) that decides what each of them looks like — a lookup on
  an ability's **type and shape**, so no kit row owns a sprite and moving one costs no art
- [STATS.md](STATS.md) — resources, save formula, combat pipeline
- [MOBS.md](MOBS.md) — the monster families these abilities are tuned against
- [RACES-CLASSES.md](RACES-CLASSES.md) — the classes & their matrix values (the [stat growth matrix](RACES-CLASSES.md#stat-growth--the-matrix), [Classes](RACES-CLASSES.md#classes), the role budget)
- [PROGRESSION.md](PROGRESSION.md) — tier → clvl breakpoints ([Character leveling](PROGRESSION.md#character-leveling))
- [UI.md](UI.md) — the ability screen ([HUD & screens](UI.md#hud--screens)), the five hotkeys, the group picker, and the button
  states the gates drive ([The combat control cluster](UI.md#the-combat-control-cluster))
- [PLAN.md](PLAN.md)
