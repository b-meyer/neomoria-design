# Neomoria — Build Plan

**This doc is the build sequence for the `neomoria` game repo.** Not the design — the design is the rest
of this bible, and [VISION.md](VISION.md) is its north star. This is the order the code gets written in,
what each stage delivers, and how you know a stage is finished.

> **The design is done enough to build.** Every core system has a breadth pass in its topic doc, every
> formula is written, and every constant carries a provisional value. What is *not* done is anything that
> needs a player: the constants themselves, and the per-class feel of the six kits. Those open at
> [Phase 2](#phase-2--the-slice-biomes-12-and-the-balance-pass) and close across
> [Phase 3](#3a--the-rest-of-the-content), by design — they cannot be answered on paper, and guessing at
> them now is wasted work. **A slice at dlvl 1–10 reaches clvl 14, so it can only play half of a kit.**

> **How to read a phase.** Each one ends with a **named exit criterion**, and every exit criterion up to
> Phase 3 is *something playable on a phone in a browser*. That is not a slogan: if a feature cannot be
> made to work well on mobile web, it is cut or redesigned rather than shipped desktop-only
> ([VISION.md](VISION.md#vision)). A phase is over when its exit is met, not when its task list is empty.

> **One hard prerequisite, and it is not a design task: a Godot install and a real mid-range phone.**
> Phase 0's whole deliverable is a build running acceptably on that phone, and its scaffold —
> `project.godot`, `export_presets.cfg`, the web/PWA shell, CI — is version-specific configuration that
> cannot be validated without both. The parts of Phase 0 that need neither are already done: `LICENSE` and
> `CREDITS.md` are written in the game repo, and `dawnlike/packed/` is ready to vendor.

The three-repo split this plan operates inside is
[VISION.md](VISION.md#three-repos-and-this-is-the-design-one). The engineering model every phase is built
against — architecture, the sim boundary, the rendering and camera model, the platform constraints — is
[TECH.md](TECH.md); the engine reference the scaffold is built *to* — the pinned Godot version, the
project settings, the export preset and the idioms — is [GODOT.md](GODOT.md).

---

## Phase 0 — Viability gate & sim skeleton

**This phase is a kill gate on the engine choice, and that is its point.** Nothing in Phase 1 starts until
it passes. Do not build gameplay here — a gate you have already built past cannot send you back.

**The renderer is not gameplay, and it is the thing under test.** A gate has to be able to fail for the
right reason, and every number this phase measures is a *rendering* number — so the tile renderer, the
camera and the scale ladder are Phase 0's deliverable rather than Phase 1's. The sunk cost that rule
guards against is small here: `packed/` and `index.json` are engine-neutral, so a failed gate loses the
Godot binding and nothing else.

**Build:**
- The Godot project skeleton on the **pinned version**, scaffolded to
  [Project layout](TECH.md#project-layout) and configured to
  [GODOT.md](GODOT.md#the-version--godot-47x). The
  `sim/` ↔ `presentation/` / `input/` / `ui/` split is **enforced at the top level**, not merely intended:
  `sim/` physically cannot see the outer layers ([Architecture](TECH.md#architecture)). Getting this wrong
  in Phase 0 is what makes the classic-glyph toggle expensive later instead of free.
- `LICENSE` (MIT) and `CREDITS.md` — both already written; commit them with the skeleton
  ([LICENSING.md](LICENSING.md)).
- **Vendor `dawnlike/packed/`** into `assets/tilesets/dawnlike/`, then build the composed `TileSet`
  resource from `index.json` and the `Theme` / `StyleBoxTexture` set from its `panels` section. No cell
  indices need pinning by hand — `index.json` already maps all 4,208 sprite names to their `(sheet, cell)`
  ([the pack step](DAWNLIKE.md#the-pack-step--six-sheets-and-an-index)).
- **CI exporting the web build and auto-deploying it, from day one.** Phone playtesting is the point of
  every later phase, so the deploy path exists before the first feature does
  ([Deployment & CI](TECH.md#deployment--ci)).
- Deterministic RNG, and the core turn loop — **1 action = 1 turn**
  ([Turn economy](STATS.md#turn-economy--1-action--1-turn)).
- **Tile rendering, the follow camera, and clamped pinch zoom with zoom-out doubling as the map**
  ([Rendering & camera](TECH.md#rendering--camera), [HUD & screens](UI.md#hud--screens)). None of it is
  throwaway: it is the renderer every floor in Phase 1 draws through.
- **The stress fixture — and it uses the real sprites, because this project has no placeholder art.** A
  committed static floor at `CAP` size, drawn from the composed `TileSet`, populated to the worst-case
  entity count, with the player as its real `player/<class>` sprite. Landscape-locked, driven by touch.
  **A movable `@` on a hand-made map would pass this gate for the wrong reason:** the load under test is
  a full screen of tiles at `2×` with a FOV recompute behind it, and a toy map exercises neither.

**Exit — and it is a hardware question, not a code one:** load time, frame rate, touch latency, audio
unlock, PWA install and background-pause are all acceptable on a **real mid-range phone**. The full gate is
[Phase 0 viability gate & open technical questions](TECH.md#phase-0-viability-gate--open-technical-questions).
**If it fails, revisit the engine — not the target** (a lightweight web/JS engine, or a custom
Canvas/WebGL stack; all MIT-compatible).

**Measure while you are here**, because these are the numbers no amount of paper could settle:
- Frame rate and load time at each rung of the scale ladder — `0.25× · 0.5× · 1× · 2× · 3×`, default `2×`,
  map rung `0.25×`. *Which* rungs exist is settled arithmetic; how they perform is not
  ([The scale ladder](TECH.md#the-scale-ladder--and-the-conflict-that-sets-it)).
- **The tile budget** — how many drawn tiles and entities the frame budget affords at each rung. That is
  the ceiling the floor-size `base` / `growth` / `CAP` dials are then chosen under, and it is a render
  question the fixture answers directly. **What Phase 0 cannot measure is the cost of *generating* a
  floor that size:** `SMOOTH_ITER` and the pipeline's own budget need the generator, so they belong to
  [1a](#1a--the-floor) ([Deferred](GENERATION.md#deferred--what-phase-0-and-the-balance-pass-decide)).
- That the **background pause behaves cleanly**. The behaviour is decided — backgrounding is an in-memory
  pause, and any cold start loads a *fresh* current-depth level, never a same-layout resume. Only the
  validation is outstanding ([Persistence & save format](TECH.md#persistence--save-format)).

---

## Phase 1 — The engine

The whole game engine, in three sub-stages. Each ends playable on a phone, and the order is a dependency
order rather than a preference: **the floor before the fight, and the fight before the economy that prices
it.**

### 1a — The floor

- The generation pipeline: every stage, the three per-biome generator modes, depth-scaled sizing,
  rooms/vaults/rubble, stairs and trap-doors, and the **connectivity invariant**
  ([DUNGEON.md](DUNGEON.md#layout-generation) for what a floor is, [GENERATION.md](GENERATION.md) for how
  one is built).
- **Regenerating levels, not persistent ones** — leaving and returning generates a fresh layout, monsters
  and loot ([Descent structure](PROGRESSION.md#descent-structure)).
- **The town's DL0 seeded assembly** lands here, with the generator that owns it — the town as a *place*
  you can walk. Its economy is 1c.
- FOV and light radius, including the light source as a **dial** (`cap` + `eff` per source) and Perception
  as a **sense radius** that carries no light and never permits targeting.
- The biome terrain families through **Phase 0's renderer** — [terrain is bound](DAWNLIKE.md#the-terrain-pass--families-not-sprites)
  down to the autotiling family, so a floor draws straight from `index.json` with no art pass in front of it.
- **Every entity carries both a tile ref and an ASCII glyph+colour from the start**, even though only
  tiles render. This is cheap now and is what keeps the classic-glyph toggle a Phase 3 atlas switch
  instead of a second renderer ([Display modes](UI.md#display-modes--tile--classic-glyph)).
- Auto-explore and corridor-run.

**Exit:** descend a stack of generated floors, and walk the town, on a phone — with **`SMOOTH_ITER` and
the floor-size `base` / `growth` / `CAP` dials measured against the frame budget Phase 0 established.**
Generation runs on the stair-transition beat and the organic mode is the only stage whose cost is not
linear in cell count, so this is the stage where a size dial gets its value
([Deferred](GENERATION.md#deferred--what-phase-0-and-the-balance-pass-decide)).

### 1b — The character and the fight

- **Character creation:** 5 races × 6 classes, any combination, with the **free unlimited re-roll**. Race
  reaches the statline twice — a flat creation mod and a proportional growth mod
  ([RACES-CLASSES.md](RACES-CLASSES.md)).
- The six stats as **raw scores — there is no modifier**, no subtracted neutral and no divisor; every
  formula reads the score directly. The three pools, each of which **is its stat term** and nothing else —
  no base, no floor, no per-class rate ([Resources](STATS.md#resources--three-first-class-pools)).
- **Levelling as the per-class stat matrix:** an authored 150 points across the five growable stats,
  accumulated so the total is exact and never drifts
  ([Stat growth](RACES-CLASSES.md#stat-growth--the-matrix)).
- The full resolution pipeline — the contest, the damage pipeline, resist tiers, crit, armor, statuses,
  detection and the scheduler ([RESOLUTION.md](RESOLUTION.md)).
- **Monster statblocks derived, never authored:** every number a creature has is `mlvl(depth)` through an
  [archetype multiplier](MOBS.md#the-archetype-multipliers), so no creature carries a hand-written
  statline ([Statblocks](MOBS.md#statblocks--what-an-mlvl-buys)).
- Monster behaviour: the awareness state machine (dormant → hunting → searching) on **one shared flow
  field per floor**, per-archetype behaviour, breeding caps ([AI.md](AI.md)). Note that `spawn_dormant` is
  the coarsest difficulty dial in the game — `0.85` at dlvl 1 to `0.20` at dlvl 50 — so it wants to be
  right early.
- The XP curve and levelling to clvl 30
  ([the scaling spine](PROGRESSION.md#the-scaling-spine--mlvl-and-the-xp-curve)).
- The outcome-parameterised `run_end_screen`, and the checkpoint model — one per character, written on
  level entry ([Saves, checkpoints & death](PROGRESSION.md#saves-checkpoints--death)).

**Exit:** fight, level and die on a generated floor.

### 1c — Items, abilities, and the economy

- Inventory and equipment: the slots, the main-hand/off-hand loadout windows, and the weapon-set swap
  ([EQUIPMENT.md](EQUIPMENT.md)).
- **The loot roller:** one weighted quality curve for every tier including Unique — no side channel and no
  hand placement — plus `iLvl`, the primary+secondary stat line, smart-loot bias, drop volume, and
  identification on drop ([LOOT.md](LOOT.md)).
- **The curse as an independent flat flag over any quality**, not a rung of the ladder: it can ride a
  Legendary, locks the slot, delivers `0.75×` until cured, and the cure restores the item completely — so a
  curse costs gold and tempo, never the item ([The curse](EQUIPMENT.md#the-curse--a-flag-on-any-item)).
- Consumables, and the two **Hardcore-only** attrition clocks — hunger and light fuel
  ([CONSUMABLES.md](CONSUMABLES.md), [Difficulty modes](PROGRESSION.md#difficulty-modes--casual-hardcore--graybeard)).
- **The ability system:** all six kits on the even-clvl ladder, every row's cost, gate, magnitude, cooldown
  and duration ([Magnitudes](ABILITIES.md#magnitudes--what-every-row-actually-costs-and-does)); the
  five-button loadout with ability groups behind a long-press picker; and the **ability screen**, from which
  every ability a class owns is castable for the same turn and cost
  ([The combat control cluster](UI.md#the-combat-control-cluster)).
- **Then the town economy** — and only now, because it prices against a loot stream that has to exist
  first: five shops + Home, the CHR price formula, depth-scaled randomised restock, the ID altar, uncurse
  (a fee keyed to **value**, not `iLvl`), the Forge, the stash and the bed
  ([TOWN.md](TOWN.md), [The price formula](TOWN.md#the-price-formula)).
- The Waystone — bound, unloseable, town ↔ deepest-reached on a cooldown
  ([Descent structure](PROGRESSION.md#descent-structure)).

**Exit: the full loop.** Descend, loot, return, spend, descend.

---

## Phase 2 — The slice: biomes 1–2, and the balance pass

**The first phase whose exit criterion is a judgement rather than a checklist**, and the reason the whole
build is sequenced this way. It is a vertical slice at shallow depth, played, and then tuned.

**Note the unit: biomes, not bands.** A band is a difficulty grouping; the authored package is the
biome — a wall set, floor, decor and mob family, together. Band I is dlvl 1–10, but **Worked Upper
Mines** runs 1–8 and **Raw Caverns** runs 6–16, spanning I→II. Shipping only band I would never exercise
the **seam** — the single transition depth drawn once per run from inside that overlap — so the slice is
both biomes plus the **Overgrown** sub-biome hanging off the second
([the biome ladder](DUNGEON.md#preliminary-biome-ladder)).

**Build:**
- Biome packages 1 and 2 in full, plus Overgrown, plus the seam machinery. **Ship them one at a time here
  too** — Worked Upper Mines played on its own first, then Raw Caverns and the seam between them — which
  is the same cadence [3a](#3a--the-rest-of-the-content) runs on. **But the slice is not done at one
  biome:** the two are the two generator modes (Structured and Organic), the seam only exists with both,
  and Overgrown hangs off the second, so a one-biome Phase 2 would defer the Organic mode, the seam and
  the whole sub-biome mechanic to 3a untested. **The packages ship whole; the played slice stops at
  dlvl 10.** Raw Caverns runs to 16, but the seam is drawn from inside the 6–10
  overlap and that is what the slice exists to exercise. **That boundary is also what keeps Uniques out of
  Phase 2:** they are band II and deeper, never band I, so a dlvl 1–10 slice needs none and the naming
  pass stays a [3a](#3a--the-rest-of-the-content) gate rather than a Phase 2 one.
- The band I and early band II roster. **Every creature carries an archetype** — the untagged standard
  block is a yardstick for the `mlvl` curve, not a population, and measuring against it invents deaths at
  dlvl 2 and hides a large ranged advantage ([Depth bands](MOBS.md#depth-bands)).
- The threat-introduction ramp: one new damage type or status at a time, telegraphed on first contact
  ([no harsh edges](DUNGEON.md#no-harsh-edges--the-threat-introduction-rule)).

**Then the balance pass, which starts here and runs through Phase 3.** Every constant in the bible carries
[GENERATION.md's `†`](GENERATION.md#notation) — *the value Phase 0 measures and the balance pass
overwrites* — and none of it has met a player. The **formulas and the rules are the decisions; the numbers
are scaffolding**, and the whole constant table should be expected to move.

The tool for it already exists and is not game code: `tools/balance/` holds **228 assertions** across the
scaling spine, resolution, statblocks, AI, loot, equipment, abilities, the economy and the cross-system
class/biome scoring ([The balance harness](TECH.md#the-balance-harness)). Two rules govern using it:

- **A failing assertion is a finding, not a crash** — it means a doc claims something the arithmetic does
  not support, and **the fix belongs upstream in the doc.** The docs are authoritative; when the two
  disagree the harness is the bug, except where the harness is what proved the doc wrong.
- **A green run is internal consistency, not balance.** It proves the docs agree with their own arithmetic
  and with each other. It cannot prove any of it is fun. Do not treat a passing assertion as a tuning
  result, and **never close a finding by weakening its assertion** — every finding closed properly so far
  changed a *rule*.

**The two things the bible explicitly deferred to a play pass open here** — the second closes here, the
first only half:
1. **The per-class feel pass — its first half, and only its first half.** Moving individual ability rows
   between tiers is a judgement about how a class feels in the hand, and the structural half is already
   done ([Next steps](ABILITIES.md#next-steps)). But **dlvl 1–10 carries the ladder to clvl 14**
   ([the band anchors](PROGRESSION.md#expected-clvl-at-depth--the-band-anchors)) — about half of each
   kit's 15 rows. The capstones have no build to play until [3a](#3a--the-rest-of-the-content), and that
   is where the rest of this pass lands.
2. **The light-radius ranged-advantage watch** — printed every run with **no bound on it**, because three
   of its largest terms (kiting, breaking contact, gap-closers as movement) are player decisions the model
   does not simulate. Do not add a bound; measure it in play
   ([Engagement distance](RESOLUTION.md#engagement-distance--the-dial-that-was-setting-melee-against-ranged)).

Also worth re-deriving in play: **the CHR dump-stat watch**. On paper a full descent's selling is worth
~5,800g more at CHR 24 than at CHR 9, so CHR is not a trap at these constants — but if the balance pass
moves them, that is the figure to check ([the dump-stat watch](TOWN.md#the-dump-stat-watch-answered)).

**Exit:** dlvl 1–10 is **fun**, and the harness is green against the retuned constants.

---

## Phase 3 — Scale out and ship

### 3a — The rest of the content

**One biome at a time, and each one played before the next lands.** Phase 2 establishes the method — ship
a package, play it, tune it, harness green — and 3a is that method repeated, not a content dump with a
single tune bolted on the end. Three things force the cadence: a **seam** is only testable against the
biomes on either side of it, the ladder's flatness is a **comparative** measure that moves every time a
package lands ([the biome ladder](DUNGEON.md#preliminary-biome-ladder)), and a biome that plays wrong is
diagnosed from its own signature cell rather than through three biomes' worth of interference
([the parameter table](GENERATION.md#the-biome-parameter-table)).

**The unit is a host and its sub-biome together, never one then the other.** A sub-biome is a branch off
the **host's own stair table** — a second stair beside the ordinary one, which makes the *next* floor the
sub-biome — so its rate is a host parameter, and its transition room is defined entirely by *differing*
from the host on the ground or on a layer above it
([the parameter table](GENERATION.md#the-biome-parameter-table)). Neither reads correctly with only one
side in the build, and adding the pocket after tuning the host changes the host's floor mix and voids
half that tune. Phase 2 ships Overgrown with Raw Caverns for the same reason.

The order is the descent's own, and each step carries the roster its depth range needs
([Depth & bands](PROGRESSION.md#depth--bands-50-levels)):

1. **Crypts / Catacombs** (dlvl 14–28) **and The Flooded Deeps**, with the rest of **band II**. Host and
   pocket run *different* generator modes here — Structured against Organic — which is the sharpest case
   for shipping them as one package. The Flooded escalates a **status** (`held`) rather than damage, so
   the harness's danger check is structurally blind to it and play is the only instrument that reads it.
2. **The Ruined Deeps** (26–40) **and the Frozen pocket**, with **band III**. The third generator mode,
   *Structured (irregular)*, first runs here — neither Phase 2 biome uses it, and both host and pocket
   are on it.
3. **The Infernal Descent** (38–50) with **band IV**. The only mainline biome with no sub-biome — all
   three hang off biomes 2, 3 and 4.

The band II **war-party is a cross-biome layer, not a biome** — counting it as one makes it look like the
difficulty peak, which it is not.

**Then what a finished ladder makes possible, and only then:**
- Uniques and named items — 47 designs, band II and deeper, never band I, no per-run limit and no
  lockout, Black-Market-only in town ([Uniques & named items](EQUIPMENT.md#uniques--named-items)).
  **Not gated on the naming pass**: an unnamed design ships as `Unique {Slot}` on its slot's t5 sprite,
  so the rung is droppable and tunable before a single name exists.
- **The Balor.** Its statblock is settled and scored against all six kits; its fight script is not.
  **Gated on the script pass** below. The standing rule: a boss is tuned by **length**, and only by
  length — its answer to a stronger player statline has always been its HP multiplier and never its
  damage, which sits *below* the roster average
  ([The Balor](MOBS.md#the-balor-scored-against-all-six-kits)).
- Win and lose conditions, the score/legacy record, and the full descent to DL50.

**Exit:** a complete run — town to the Balor — is playable end to end on a phone, **and the deep half is
tuned rather than merely reachable.** Phase 2 played dlvl 1–10 at clvl 1–14; bands III–IV, the capstone
ability rows and the boss have met no player before this, so the balance pass and the tail of the
per-class feel pass both close here. *Playable end to end* is a completeness claim, and it is not the
whole exit.

### 3b — Polish and release

- **The classic-glyph toggle, and Graybeard with it.** This is the project's **explicit
  scope-reduction lever**: planned, but the thing that gets cut if the schedule needs it. It stays cheap
  because the alphabet is already baked as 94 tiles and every binding is done, so it is an **atlas
  switch, not a second renderer** ([Display modes](UI.md#display-modes--tile--classic-glyph)). If it
  slips, [Graybeard](PROGRESSION.md#difficulty-modes--casual-hardcore--graybeard) slips with it.
- **Audio** — undesigned, and deliberately last. The game is **fully playable muted**, so sound is polish
  rather than a requirement; any source must be permissively licensed ([LICENSING.md](LICENSING.md)).
- The accessibility pass, and onboarding — the tutorial overlay plus contextual help
  ([Accessibility](UI.md#accessibility), [Onboarding](UI.md#onboarding)).
- Seed sharing and daily challenge runs, which also feed the tail of the balance pass.
- Packaging, store pages, 1.0 — and **authoring the public wiki** in its own repo: a player-facing guide,
  mechanics reference and bestiary distilled from this bible, and not authoritative over it
  ([VISION.md](VISION.md#three-repos-and-this-is-the-design-one)).

---

## Open questions & deferred work

Everything not settled, grouped by the *kind* of open it is. **No design decisions are open** — the ones
that would otherwise live here are recorded in their topic docs.

### Design debts that gate a phase

Two passes are still design work, not build work, and each gates the content that needs it:

1. **The Balor's script** *(gates 3a)*. Locked: an existing DawnLike **Demon** sprite, a full-screen
   **red-tint** presence on approach, **killing it ends the run (victory)**, **no drop**, the name, and
   the numbers — 900 HP, 17.6 damage, fire-resistant and radiant-vulnerable, scored against all six kits
   ([The Balor](MOBS.md#the-balor-scored-against-all-six-kits)). Undesigned: the **phases and special
   actions** a Boss carries beyond its statblock ([Archetype behaviours](AI.md#archetype-behaviours)).
2. **Unique naming** *(no longer gates 3a)*. The catalogue is locked at **47 designs — every equipment
   slot carries one** — and an unnamed design now ships as `Unique {Slot}` on its slot's t5 sprite, so
   the rung is droppable and tunable before a single name exists
   ([Uniques & named items](EQUIPMENT.md#uniques--named-items)). What is left is a **polish pass**: the
   proper names (only the **Magic Lamp** is finished), the 15 weapon Unique sprites, and renaming the
   five amulet pieces — two of which are another game's artifact and cannot ship under the sprite's name
   ([Deferred / next steps](EQUIPMENT.md#deferred--next-steps)).

And one art pass, which gates **1c** rather than 3a — **and it is far smaller than its headline number:**

3. **The loot binding pass.** The open ledger counts **291 sprites**, but most of that count gates nothing
   ([Binding passes still open](DAWNLIKE.md#binding-passes-still-open--291-sprites)): the 119 item-sheet
   leftovers are *an audit* of surplus on sheets equipment already bound, the 12 `Template` figures are
   deliberately unbound (a donor plays no in-game role), and 35 of the loot-and-tools set — `Tool` and
   `Music` — are art no system wants. **What actually gates 1c is ~63 `manifest.csv` stamps** (`Money` as
   floor-pickup treasure, `Key` as the consumable) **plus the Waystone's single sprite pick**, the one item
   in the game with no bound art. **Nothing in [1a](#1a--the-floor) or
   [1b](#1b--the-character-and-the-fight) is waiting on art at all** — terrain, monsters, the player
   figures, effects, the interface and all of equipment are bound. **Corpses are cut**, so the 62
   `Flesh` sprites are a documented exclusion rather than a pending pass: nothing in the design reads a
   corpse, and a body left on the floor implies a persistence a
   [regenerating level](PROGRESSION.md#descent-structure) does not have. Two town fixtures do still want
   art — the **Waystone**, which needs an inventory icon *and* a town anchor, and the **Forge**, which
   DawnLike has no sprite for at all ([the town's open art](TOWN.md#deferred--next-steps)).

### What genuinely needs a playable build, and only these

- **The per-class feel pass** and **the light-radius ranged-advantage watch** —
  [Phase 2](#phase-2--the-slice-biomes-12-and-the-balance-pass).
- **Frame rate and load time on a real mid-range phone**, plus `SMOOTH_ITER` against the frame budget —
  [Phase 0](#phase-0--viability-gate--sim-skeleton). Genuinely hardware questions. *How many tiles fit* was
  not one, and is settled.
- **Engine viability itself** — the highest-priority open item in the project, and the one that overrides
  everything. Not answerable on paper. It is answered by starting Phase 0.

### The numbers pass — done on paper

Every formula is written and every constant carries a provisional `†` value, so **nothing in the build is
blocked on a design decision**. The Godot work can be Godot work.

| Area | Where |
|---|---|
| `mlvl(depth)`, XP curve, XP award, pool growth | [the scaling spine](PROGRESSION.md#the-scaling-spine--mlvl-and-the-xp-curve) |
| Contest, damage pipeline, resist tiers, crit, armor, statuses, detection, scheduler | [RESOLUTION.md](RESOLUTION.md) |
| Monster statblocks, archetype multipliers, pack sizes, XP multipliers | [Statblocks](MOBS.md#statblocks--what-an-mlvl-buys) |
| Monster behaviour, awareness, pathing, breeding caps | [AI.md](AI.md) |
| Quality curve, `iLvl`, stat lines, smart-loot bias, drop volume, ID-on-drop | [LOOT.md](LOOT.md) |
| Weapon dice/accuracy, armor values, shield classes, arrows, the defence↔line split | [weapon](EQUIPMENT.md#the-weapon-table) / [armor](EQUIPMENT.md#the-armor-table) tables |
| Every ability's cost, damage, cooldown and duration | [Magnitudes](ABILITIES.md#magnitudes--what-every-row-actually-costs-and-does) |
| CHR price formula, starting gold, fees, stock, markup | [The price formula](TOWN.md#the-price-formula) |
| Hunger, light fuel, radii, potion magnitudes | [The clocks and the magnitudes](CONSUMABLES.md#the-clocks-and-the-magnitudes) |
| Race and class budgets | [the matrix](RACES-CLASSES.md#the-raceclass-matrix-rough-values) |
| The Balor, scored against all six kits | [The Balor](MOBS.md#the-balor-scored-against-all-six-kits) |
| The tile-scale ladder and the map rung | [The scale ladder](TECH.md#the-scale-ladder--and-the-conflict-that-sets-it) |
| Generation: pipeline formulas and the per-biome constant table | [GENERATION.md](GENERATION.md) |

*(Day/night is **parked**, not a pending number — [Utilities](TOWN.md#utilities).)*

---

## Current state — start here

- **The design bible is complete enough to build against.** Every core system has a breadth pass in its
  topic doc; [VISION.md](VISION.md#the-bible--one-doc-per-area) indexes them. All *numbers* are
  provisional and belong to [Phase 2](#phase-2--the-slice-biomes-12-and-the-balance-pass).
- **This repo holds decisions and art, never game code.** The design bible in `docs/`, the tileset working
  space in `dawnlike/`, and the invariant checks plus the balance harness in `tools/`. The game code is
  the `neomoria` repo, which has none yet.
- **The art is finished and committed, and the hand-off is `packed/`.** Six sheets plus `index.json`
  holding all **4,208** shipping sprites in 191 KB, with every name mapped to its `(sheet, cell)` and the
  ten UI nine-patch blocks in the index's `panels` section — precisely what the Godot atlas and Theme
  steps need. `named/` and `generated/` are the decision-making reference; `packed/` is the shipping form
  ([the pack step](DAWNLIKE.md#the-pack-step--six-sheets-and-an-index)).
- **The next move is Phase 0**, and it is waiting on a machine rather than on a decision — **not on art.**
  Every sprite Phase 0 and Phase 1a draw is bound and packed, so the gate runs on the real tileset from
  the first commit. In parallel, the three design debts above can be closed from this repo; the **loot
  binding pass** is the one with a deadline, but only its ~63 stamps and the Waystone pick, and only
  by 1c.
- **Before committing anything here, run the checks** — they are cheap and each catches a class of error
  that leaves no trace in a diff. `README.md` lists them.
