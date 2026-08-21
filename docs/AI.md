# Neomoria — Monster AI

> **Status: designed; every constant provisional.** This is the pass that turns
> [the fourteen behavior archetypes](COMBAT.md#behavior-archetypes) from a tactical *label* into a
> decision procedure. [MOBS.md](MOBS.md#statblocks--what-an-mlvl-buys) gives a creature its numbers and
> [COMBAT.md](COMBAT.md#behavior-archetypes) gives it a tag; this doc says what it **does on its turn**.

> **This doc pins numbers.** Every constant carries a **starting value marked `†`**. The **formulas are
> the decision; the table is scaffolding.** Notation is [GENERATION.md's](GENERATION.md#notation); every
> assertion is checked by the [balance harness](TECH.md#the-balance-harness).

## What this doc owns, and what it does not

| Owned here | Owned elsewhere |
|---|---|
| A creature's turn: the decision procedure and its priority order | That it *gets* one action per turn — [Turn economy](STATS.md#turn-economy--1-action--1-turn) |
| Awareness — the state machine, and what a creature does before it notices you | The **detection contest** itself — [Detection](RESOLUTION.md#detection--stealth-against-perception) |
| Pathing, and the one data structure that makes it cheap on a phone | The floor it paths across — [GENERATION.md](GENERATION.md) |
| What each archetype actually *does* — pack coordination, breeding, ambush, theft | What each archetype *is* — [Behavior archetypes](COMBAT.md#behavior-archetypes) |
| Retreat, and why almost nothing retreats | The *feared* status, which is a different thing — [Status effects & their saves](COMBAT.md#status-effects--their-saves) |
| Summon and breed caps as a running count | The summon *rules* — [Summons & companions](COMBAT.md#summons--companions) |

---

## Awareness — the state a creature is in

Three states, and the transitions between them are the whole stealth layer:

```
DORMANT  ──notices you──▶  HUNTING  ──loses you for AWARE_MEMORY turns──▶  SEARCHING
   ▲                          ▲                                                │
   └──────────────────────────┴────────── gives up after SEARCH_PATIENCE ───────┘
```

| State | What it does on its turn |
|---|---|
| **Dormant** | Nothing, or an idle wander at `WANDER_CHANCE`. Rolls [detection](RESOLUTION.md#detection--stealth-against-perception) once per turn — but **only while you are inside its sense radius**; further out it does not roll at all |
| **Hunting** | Knows where you are. Runs the [decision procedure](#the-decision-procedure) |
| **Searching** | Lost you. Moves to your **last known position**, re-rolling [detection](RESOLUTION.md#detection--stealth-against-perception) each turn — a win refreshes that position to where you actually are — then wanders near it for `SEARCH_PATIENCE` turns |

```
spawn_dormant(depth) = DORMANT_SHALLOW + (DORMANT_DEEP − DORMANT_SHALLOW) · (depth−1)/(DEPTH_MAX−1)
                            // DORMANT_SHALLOW = 0.85 †, DORMANT_DEEP = 0.20 †
ALARM_DELAY     = 2 †       // turns before a dormant pack-mate joins a fight already in progress
WANDER_CHANCE   = 0.15 †    // a dormant creature's chance of an idle step
SEARCH_PATIENCE = 8 †       // turns spent searching before returning to dormant
AWARE_MEMORY    = 10 †      // RESOLUTION.md — turns of lost contact before hunting becomes searching
```

**Most of a floor is asleep when you arrive, and that is what makes stealth a strategy rather
than a stat.** A floor where everything is already hunting reduces Stealth to a damage-avoidance stat;
a floor that is mostly dormant makes the Rogue's approach, the Halfling's `+3`, and the choice between
cloth and plate into route-planning decisions. It is also why *asleep* costs no art — a dormant
creature simply stops animating ([*Asleep* costs no art at all](COMBAT.md#asleep-costs-no-art-at-all)).

> **Dormancy falls with depth, and it is the coarsest difficulty dial in the game.** Five of six
> creatures are asleep in the upper mines and one in five is asleep at the bottom. Three things follow.
>
> **Stealth changes shape over a run rather than being flat.** Early it buys free approaches and lets
> you skip most of a floor; late it stops being an escape and becomes the only way to *choose* which
> fight you take, because the floor is awake either way.
>
> **How many creatures fight you at once is the difficulty curve.** Dropping one creature from a pack
> of four roughly halves what the encounter costs — a far stronger lever than any statblock
> coefficient — so this constant, not the `mlvl` curve, is what sets how a stretch of the descent
> actually feels. `ALARM_DELAY` is the encounter-scale reading of `PACK_ALARM_RADIUS` below: once a
> fight starts, the fight *is* the alarm, and sleepers join a couple of turns apart rather than all at
> once.
>
> **A flat value could not do this job.** It makes every fight cheaper by the same factor and leaves
> the shape of the ladder exactly where it was; only a ramp changes which stretch of the game is
> hardest. It is linear in **depth** rather than in `mlvl`, because `mlvl`'s square root would spend
> the whole ramp inside band I and leave bands II and III flat.

> **`SEARCHING` exists so that breaking contact is a real tactic and not a reset button.** Without it,
> stepping out of line of sight would flip a creature straight back to dormant and the Rogue's Vanish
> would be strictly better than it should be; with it, you have bought about eight turns of a creature
> looking in the wrong place ([Rogue](ABILITIES.md#rogue--stealth-burst--escape)). The **last known
> position** is the whole mechanism — a creature searches where you *were*, which is what makes moving
> after you break contact matter.
>
> **What decides whether moving is *enough* is the same detection contest that noticed you in the first
> place**, re-rolled each turn against your current position
> ([Detection](RESOLUTION.md#detection--stealth-against-perception)). **There is no separate noise
> model, and there is no room for one:** loudness is the low end of `stealth(p)`, armor weight and light
> radius already feed it, and being loud widens the *reach* at which that contest runs. So a plate
> Warrior with a lantern up cannot break contact by turning a corner, and a cloth Rogue running dark
> keeps the creature looking at empty floor — out of one score, not two systems.

---

## The decision procedure

Every hunting creature runs the same ordered list and takes the **first** action that applies. One
list, checked top to bottom, is what keeps the AI debuggable and cheap:

```
take_turn(m):
    1. if m.controlled            → obey the status (feared: flee · confused: random · charmed: switch sides)
    2. if m.hp / m.max_hp < FLEE_THRESHOLD and m.flees   → retreat along the flow field
    3. if m.archetype has a ready special and it applies → use it        (see the archetype table)
    4. if player in reach of an attack                   → attack
    5. if m can close the distance                       → step along the flow field
    6. otherwise                                          → hold position
```

**Statuses outrank everything**, which is what makes control abilities worth their slot: a *feared*
creature does not get to decide it would rather attack. **Specials outrank the basic attack**, so a
caster casts rather than trading blows, and a summoner calls before it swings.

### Reach, not melee

Step 4 says *in reach of an attack*, not *adjacent* — a Ranged or Caster creature's reach is its
attack's range, and it will use it from distance rather than closing
([Range](COMBAT.md#range--per-attack)). The consequence worth stating: **a ranged creature that you have
closed to melee with does not step away to re-open the gap.** There is no minimum range and no
point-blank penalty ([no minimum range](COMBAT.md#range--per-attack)), so it simply shoots you at range 1,
and kiting is a tool the *player* has rather than a dance both sides perform.

---

## Pathing — one flow field for the whole floor

**Every hunting creature on the floor shares a single distance field**, recomputed once per player move
rather than per creature:

```
flow_field(floor, player_pos):
    BFS outward from the player across passable cells, recording walk-distance
    // one pass per player move, not one per monster
step_toward(m) = the neighbour of m with the lowest field value
```

**This is a mobile-performance decision as much as a design one.** Fifteen packs on a deep floor
([the spawn budget](GENERATION.md#the-spawn-budget)) is thirty-odd creatures; thirty independent
path-searches per turn is exactly the sort of per-turn cost
[TECH.md's performance budget](TECH.md#performance) cannot absorb, while **one flood fill serves all of
them** and costs the same whether two creatures or forty read it. It also gives correct
corridor-and-doorway behaviour for free, because the field flows around walls rather than through them.

Two refinements, both cheap:

- **Searching creatures read a second field** rooted at the player's **last known position**, computed
  only while at least one creature is searching.
- **Retreating creatures read the same field and walk *up* it**, so fleeing needs no separate structure.

**Occupied tiles are passable to the field and blocked to the step.** A creature whose best step is
taken holds position rather than swapping or shoving — so a corridor genuinely bottlenecks a pack, which
is the tactical point of a corridor ([chokepoints](COMBAT.md#positioning-that-still-holds)).

---

## Retreat — and why almost nothing retreats

```
FLEE_THRESHOLD = 0.20 †     // only for archetypes that flee at all
```

**Only the Thief flees on damage, and only the *feared* status makes anything else run.** This is a
deliberate narrowing of a genre default, and the reason is
[a stated design pressure rather than taste](UI.md#the-quality-of-life-set--what-separates-this-from-a-port): **on a phone, fewer taps
is a core design pressure**. A monster that flees at 20% health converts every won fight into a chase —
several extra taps, at the least interesting moment of the fight, on the smallest screen we target.

So the roster splits three ways:

- **The Thief flees by definition** — it steals and runs, and catching it is the *point* of the
  encounter rather than an epilogue to one ([Thief](#archetype-behaviours)).
- **Anything *feared* flees**, because a player spent an ability to make it happen
  ([Status effects & their saves](COMBAT.md#status-effects--their-saves)).
- **Everything else fights to the death.** A cornered wolf does not become a chase sequence.

> **Fleeing creatures do not leave the level or heal.** A Thief that escapes your reach keeps its
> stolen gold and stays on the floor; kill it and the gold drops ([Thief](#archetype-behaviours)). Nothing
> in the game recovers HP by running away, so a fight you have nearly won cannot be un-won by a
> retreat.

---

## Archetype behaviours

The [statblock multipliers](MOBS.md#the-archetype-multipliers) say how hard a creature hits. This says
what it *does*. Ten of the fourteen add a behaviour; four are pure statblock.

| Archetype | Behaviour on its turn |
|---|---|
| **Brute** | *(statblock only)* — closes and hits. Its identity is durability, not tactics |
| **Skirmisher** | *(statblock only)* — evasive and fragile; the erratic feel is its low HP, not a movement rule |
| **Pack** | **Shared alarm** — one member noticing wakes the rest within `PACK_ALARM_RADIUS`. Prefers a step that does **not** stack it behind another member, so a pack spreads across a room instead of forming a conga line |
| **Ranged** | Attacks from its full range and does not close ([above](#reach-not-melee)) |
| **Caster** | Uses a special on `CASTER_CAST_CHANCE` of its turns when one is ready, else attacks |
| **Summoner** | Calls adds while under its cap; will not summon while its cap is full ([Summons & companions](COMBAT.md#summons--companions)) |
| **Breeder** | Splits every `BREED_INTERVAL` turns while under `BREED_CAP` **and while the player is on the floor** |
| **Stationary** | Never moves. Attacks anything in reach; otherwise holds |
| **Ambusher** | Stays **disguised** — rendered as its decoy — until you come within `AMBUSH_TRIGGER` tiles, then acts with a free first strike |
| **Drainer** | Prefers its stat-drain special over a basic attack whenever it is ready |
| **Thief** | Steals on a successful hit, then **flees for the rest of the encounter**; drops what it stole on death |
| **Swarm** | *(statblock only)* — the behaviour is the pack size |
| **Passive** | Never enters hunting from detection alone. Enters it only on **being damaged**, and some never do |
| **Boss/Unique** | Scripted per creature; the Balor is the only one, and its script is [deferred](PLAN.md#open-questions--deferred-work) |

```
PACK_ALARM_RADIUS   = 6 †       BREED_INTERVAL = 12 † turns
CASTER_CAST_CHANCE  = 0.5 †     BREED_CAP      = 8 †  per original breeder
AMBUSH_TRIGGER      = 2 †       THIEF_ESCAPE   = the floor edge is not required; it simply keeps distance
```

Four of these carry a rule rather than a flavour:

- **A Breeder stops breeding when you leave the floor.** Not a performance guard — a **farming** guard.
  Breeding is capped per original creature *and* gated on your presence, so you cannot descend, wait, and
  return to a room full of XP. It composes with the rule that
  [a creature the generator did not place is worth no XP or loot](MOBS.md#xp-and-the-rule-that-stops-every-farm),
  which is the same exploit blocked from the other end.
- **Pack anti-stacking is what makes a pack feel like a pack.** Without it, six creatures follow the
  same flow field down the same corridor and arrive single-file, which reads as a queue rather than a
  hunt — and quietly makes Pack the *easiest* archetype, since a corridor reduces six attackers to one.
- **The Ambusher's free first strike is why its statblock buys damage rather than durability**
  (×1.5 damage, ×1.0 HP). The ambush *is* the opening hit; after it, the creature is ordinary.
- **Passive creatures do not wake on sight, only on damage.** That is what lets townsfolk and herbivores
  share a floor with you without the disturb interrupt firing constantly
  ([Input model](UI.md#input-model)), and it is why the archetype is on the roster at all.

---

## What the AI never does

Stated as a closed list, because each is a genre default that would contradict something already
decided:

- **It never reads the player's position while dormant.** Detection is the only route into hunting, so
  Stealth cannot be bypassed by an omniscient wake-up.
- **It never gains a tempo advantage.** No archetype acts twice or moves faster; a creature gets Haste
  the same way the player does, from an effect ([Turn economy](STATS.md#turn-economy--1-action--1-turn)).
- **It never flanks or gains a position bonus**, because there is none in the game to gain
  ([Positioning that still holds](COMBAT.md#positioning-that-still-holds)).
- **It never targets the Ranger's companion in preference to the player.** The companion is a body on
  the field, not a taunt; monsters attack what is in reach ([Summons & companions](COMBAT.md#summons--companions)).
- **It never retreats to heal, and never leaves the floor.**
- **It never opens a locked door.** Locks are a player problem ([Doors](GENERATION.md#doors)); a
  creature routes around them, which is what makes a locked vault a safe corner.

---

## Constants

| Constant | Value | Constant | Value |
|---|:--:|---|:--:|
| `DORMANT_SHALLOW` / `DORMANT_DEEP` | **0.85 / 0.20** † | `ALARM_DELAY` | **2** † |
| `WANDER_CHANCE` | **0.15** † | `SEARCH_PATIENCE` | **8** † |
| `AWARE_MEMORY` | **10** † | `FLEE_THRESHOLD` | **0.20** † |
| `PACK_ALARM_RADIUS` | **6** † | `CASTER_CAST_CHANCE` | **0.5** † |
| `AMBUSH_TRIGGER` | **2** † | `BREED_INTERVAL` | **12** † |
| `BREED_CAP` | **8** † | | |

---

## The self-check

| Assertion | What its failure looks like without the check |
|---|---|
| A dormant creature never reads the player's position | Stealth silently doing nothing |
| A dormant creature outside its sense radius does not roll detection | The whole floor waking off the contest's 5% floor, whatever your Stealth |
| Dormancy falls monotonically with depth, and hits both authored endpoints | The one dial that retunes the ladder quietly going flat |
| At least one creature of a group is always awake | Encounters that never start |
| Losing contact goes to `SEARCHING`, never straight to `DORMANT` | Breaking line of sight as a free reset |
| A searching creature paths to the **last known** position, not the current one | Omniscience wearing a search animation |
| Statuses outrank every other decision | Control abilities that the AI can decide to ignore |
| Only the Thief and the *feared* ever retreat | Every won fight ending in a chase |
| A fleeing creature never heals and never leaves the floor | A fight that can be un-won |
| Breeding stops when the player leaves the floor | A room farmed for XP by descending and returning |
| Breed count never exceeds `BREED_CAP` per original | An unwinnable floor, or a frame-rate collapse |
| A summoner at its cap does not summon | The same, from the other archetype |
| One flow field serves every creature on the floor | Thirty path-searches a turn on a phone |
| A creature whose step is blocked holds rather than swaps | Corridors failing to bottleneck |
| No archetype takes more than one action per turn | The variable-speed energy race, reintroduced |

---

## Deferred

- **Every `†` constant**, as ever — and the `spawn_dormant` ramp above all, since it sets how much of the game
  stealth is.
- **The per-creature special-action roster.** This doc says a Caster casts and a Drainer drains; *which*
  bolt or drain each of the 476 creatures carries is a content pass, and it is data
  ([MonsterDef](TECH.md#project-layout)) rather than design. The archetype tag is what the AI reads.
- **The Balor's script** — the one Boss/Unique, and [deferred by nature](PLAN.md#open-questions--deferred-work).
- **`REACH_PER_NOISE`** ([Detection](RESOLUTION.md#detection--stealth-against-perception)). The rule is
  settled — a searching creature re-rolls the one detection contest each turn, and loudness widens the
  reach at which it may — but *how much* a loud build gives away is a balance-pass number, and it is the
  one that decides whether breaking contact in plate is hard or impossible.

## References
- [COMBAT.md](COMBAT.md) — [the fourteen archetypes](COMBAT.md#behavior-archetypes) this doc animates, and [the summon rules](COMBAT.md#summons--companions)
- [MOBS.md](MOBS.md) — [the statblock](MOBS.md#statblocks--what-an-mlvl-buys) each archetype multiplies
- [RESOLUTION.md](RESOLUTION.md) — [the detection contest](RESOLUTION.md#detection--stealth-against-perception) the awareness state machine runs on
- [STATS.md](STATS.md) — [Stealth and Perception](STATS.md#skills--stealth--perception-kept), and [the turn economy](STATS.md#turn-economy--1-action--1-turn) no archetype may break
- [GENERATION.md](GENERATION.md) — the floor, [the spawn budget](GENERATION.md#the-spawn-budget), and [the safe arrival radius](GENERATION.md#placement-rules)
- [TECH.md](TECH.md) — [the performance budget](TECH.md#performance) the flow field exists to fit, and `monster_ai.gd` in [the project layout](TECH.md#project-layout)
