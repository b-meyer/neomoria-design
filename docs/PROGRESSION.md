# Neomoria — Dungeon Depth, Descent & Leveling

The keystone that several other systems were waiting on: how deep the dungeon goes, how the
hero levels, and how descent works. Ties [MOBS.md](MOBS.md) depth bands, [ABILITIES.md]
(ABILITIES.md) ability slots, [STATS.md](STATS.md) growth, and [EQUIPMENT.md](EQUIPMENT.md) gear
together.

## Decisions

- **Dungeon depth: 50 levels** — full Umoria lineage. A deep, marathon descent; **per-level
  checkpointing** ([Descent structure](#descent-structure)) makes it multi-session-friendly on mobile — quit anywhere and resume at
  your current depth.
- **Levels regenerate on revisit** (Moria-style) — *not* persistent. Lighter saves for the
  web target, discourages farming a single floor, classic feel.
- **Stats come from three places and no others: the roll, a per-class growth matrix, and equipped
  gear** ([Where a statline comes from](STATS.md#where-a-statline-comes-from--the-roll-the-matrix-the-gear)). There are **no permanent stat
  potions** and no stat points to spend — levelling grants stats from an authored budget rather than
  from a choice ([the matrix](RACES-CLASSES.md#stat-growth--the-matrix)). *(Charisma is the exception —
  creation-only, and the one stat that neither grows nor rolls on gear; [The six stats](STATS.md#the-six-stats).)*
- **Max character level: 30, decoupled from dungeon depth.** The XP curve is **non-linear**
  (fast early, tapering) and tuned so you approach the cap **late** — target **clvl 30 ≈ dlvl
  40–45**, not dlvl 30; past it, power comes from gear and stat-items, not more levels. Full
  model in [Character leveling](#character-leveling).
- **Save model: one checkpoint per character, written on level entry** —
  no mid-level save; reloads regenerate the level; death overwrites the checkpoint immediately
  (Hardcore/Graybeard → dead, Casual → town). Sense-a-death reload is tolerated. Full model in [Descent structure](#descent-structure).

> The **XP table and the scaling curve are written** ([The scaling spine](#the-scaling-spine--mlvl-and-the-xp-curve));
> every constant carries a provisional `†` value. Regen rates remain balance-pass placeholders.

---

## Depth & bands (50 levels)

Surface **town** (DL 0) → 50 dungeon levels → the Balor. This table is the **authoritative band
definition**; [Depth bands](MOBS.md#depth-bands) places creatures by these bands and [DUNGEON.md](DUNGEON.md)
overlays the finer, soft-edged biome ladder on top:

| Band | Levels | Character of threats |
|------|--------|----------------------|
| **I — Upper Mines** | 1–10 | Vermin, weak humanoids, first breeders. Mostly physical; poison intro. |
| **II — Deep Mines** | 11–25 | Orc/beast war-parties, first undead, young dragons (all types), minor elementals. Elemental resists start mattering. |
| **III — The Deeps** | 26–40 | Drainers, curses, adult dragons, demons, golems, elemental hound packs. |
| **IV — The Descent** | 41–50 | Liches, greater demons, demon-lords & Four Horsemen, adult dragons (all types), greater undead. Endgame. |
| **Boss** | ~49+ (recurring) | **The Balor** — kill it to **win**; the run then **ends (victory)**, no drop. Numbers scored against all six kits ([The Balor](MOBS.md#the-balor-scored-against-all-six-kits)); script open. |

> Bands are the **coarse** difficulty grouping; a **finer, soft-edged biome ladder** overlays
> them ([DUNGEON.md](DUNGEON.md)) so threats **cross-fade** at the seams instead of switching at band
> edges — the no-cliff threat-introduction rule lives in [DUNGEON.md](DUNGEON.md) / [Depth bands](MOBS.md#depth-bands).

---

## Character leveling

- **Cap: clvl 30, decoupled from dungeon depth.** The XP curve is deliberately **non-linear**:
  you **level quickly in the early floors**, and the cost-to-next **tapers steeply** later, so
  you approach the cap **late** — the target is **clvl 30 ≈ dlvl 40–45**, *not* dlvl 30. Past the
  cap, the last floors (~46–50) advance on **gear + stat-items** only. The curve is shaped to the
  *depth you're expected to be at*, never pegged 1:1 to dlvl. *(The XP table is [below](#the-xp-curve).)*
- **Monster power is pegged to *expected clvl-at-depth*, not to dlvl.** A floor's threats scale
  to the character level a player is *expected* to have reached at that depth (from the curve
  above), so "dlvl 20" doesn't mean "level-20 monsters" — it means "monsters tuned for whatever
  clvl the curve puts you at by dlvl 20." Difficulty then tracks the player's real power curve
  instead of the raw depth number. *(What an `mlvl` buys a monster is [Statblocks](MOBS.md#statblocks--what-an-mlvl-buys); the XP award is [below](#the-xp-curve).)*

  **That peg is `mlvl(depth)`** — the one depth→power index the whole game reads, defined here and
  consumed downstream: it **scales the mob** ([Mob scaling](MOBS.md#mob-scaling--mlvldepth)) and it
  sets drop quality (`iLvl = clamp(mlvl(depth) + variance, 1, 30)` —
  [Item Level](EQUIPMENT.md#item-level-ilvl)). Because it tracks clvl, it shares clvl's ceiling:
  **`mlvl` runs 1–30**, the same range as clvl and iLvl, so all three axes line up instead of needing
  conversion. It is a **single function of depth**, not a per-monster stat — a monster's own identity is
  its archetype, damage type and placement window; `mlvl` is the dial that says how hard that identity
  hits on *this* floor. In [TECH.md](TECH.md) it lives in `progression.gd` with the XP curve, since the
  two are the same curve read from different ends.

  **It makes diving a real wager.** `mlvl` follows the *expected* clvl, not yours. Dive faster than the
  curve and the floor out-levels you; grind a floor and you out-level it. That is the risk/reward of
  depth pressure ([The clock / descent pressure](#the-clock--descent-pressure)) expressed as arithmetic,
  with no separate difficulty knob needed.

  `mlvl` says how hard a floor's threats hit; it has nothing to say about *which* threats appear. That is
  **placement** — biome rosters and depth windows, which cross-fade and taper — and it belongs to
  [DUNGEON.md](DUNGEON.md#no-harsh-edges--the-threat-introduction-rule).
- **Per level you gain:** a slice of your class's **stat growth matrix**
  ([the matrix](RACES-CLASSES.md#stat-growth--the-matrix)) — which is what raises HP, Mana and Stamina,
  since each pool is its stat term ([Resources](STATS.md#resources--three-first-class-pools)) — plus improving saves and
  Stealth/Perception, and — on **even** levels — **one new ability** (below).
- **You do not *choose* where those stats go** — the matrix is authored per class, so there is no
  allocation step ([Stat advancement](#stat-advancement)).

### Expected clvl at depth — the band anchors

`mlvl(depth)` is *expected clvl at depth*, so the curve joining the two axes has to be pinned somewhere
or nothing downstream can be checked against it. **These five anchors are that curve's fixed points**;
interpolating between them is [the spine's square-root law](#mlvldepth--and-why-it-is-a-square-root), and the XP table that produces it is [below](#the-xp-curve).

| Depth | Band | Expected clvl |
|:--:|---|:--:|
| dlvl 1 | **I — Upper Mines** | 1 |
| dlvl 11 | **II — Deep Mines** | ~15 |
| dlvl 26 | **III — The Deeps** | ~23 |
| dlvl 41 | **IV — The Descent** | ~29 |
| dlvl ~43 | — | **30 (cap)** |

The shape is the non-linear one described above, and the [spine](#the-scaling-spine--mlvl-and-the-xp-curve) makes it exact: **the first ten
floors carry the ladder to clvl 14 — very nearly half of it** — while the last seven levels take
seventeen floors, and the final seven floors grant none at all. Three things read off these anchors:

- **`mlvl(depth)`** — mob scaling ([Mob scaling](MOBS.md#mob-scaling--mlvldepth)) and drop quality
  (`iLvl`, [Item Level](EQUIPMENT.md#item-level-ilvl)), plus the defender's level term in every save contest
  ([Resolving a contest](COMBAT.md#resolving-a-contest--offense-vs-defense-one-shape)).
- **Whether a kit's answer really arrives before its threat** — the schedule the ability ladders are
  written against ([How abilities tie the systems together](ABILITIES.md#how-abilities-tie-the-systems-together)). Against these anchors the ladders hold, with
  two rows sitting on the edge, recorded there rather than here.
- **The capstone's real landing point.** clvl 30 arrives around **dlvl 43** — *three floors inside*
  Band IV, not before it. A capstone is the tool you finish the endgame with, not the one you enter it
  with.

### Abilities → character level
Each class has **15 ability/passive slots**, granted **one per even character level** across the
30-level cap ([ABILITIES.md](ABILITIES.md)) — a per-level grant, not banded tiers:

| Even clvl | 2 | 4 | 6 | 8 | 10 | 12 | 14 | 16 | 18 | 20 | 22 | 24 | 26 | 28 | 30 |
|:--:|:--:|:--:|:--:|:--:|:--:|:--:|:--:|:--:|:--:|:--:|:--:|:--:|:--:|:--:|:--:|
| Slot | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 | 15 |

- **15 even levels (2→30) = 15 slots exactly.** The **capstone** is always the clvl-30 slot.
- **Level-1 baselines are separate** — the pure casters' 0-MP basic attack (Mage Magic Missile,
  Priest Holy Bolt) and the Rogue's Sneak Attack passive are granted at level 1, *outside* the 15
  ([How abilities tie the systems together](ABILITIES.md#how-abilities-tie-the-systems-together)).
- **Odd levels** grant no ability — just the HP/Mana/Stamina/saves growth above.

One new ability every two levels — steady, and the capstone lands right at the cap, a few floors into
the endgame band ([Expected clvl at depth](#expected-clvl-at-depth--the-band-anchors)). **All six kits are filled** — no slot is open ([ABILITIES.md](ABILITIES.md)); only the
magnitudes behind them are outstanding.

- **Every slot is usable the moment it is granted.** All 15 are castable from the **ability screen**
  ([HUD & screens](UI.md#hud--screens)) for their normal turn and cost; the **five bindable buttons are hotkeys**, holding the
  rotation you press without opening a menu ([ABILITIES.md](ABILITIES.md) loadout callout). So a level-up
  never grants something you cannot use — at worst it grants something that doesn't earn a hotkey and
  waits in the reserve until a floor calls for it.
  Every kit spends several of the 15 on the modes or members of an
  **[ability group](ABILITIES.md#ability-groups--several-kit-slots-one-hotkey)** that shares one button, and some spend them across two or
  three such groups; the even-level ladder is unaffected, since every mode and member still costs one of
  the 15 and arrives on its own level. Four classes take their **capstone** that way — it arrives as a
  new option behind a button they have held since the mid-game, rather than as a sixth thing to bind.

---

## The scaling spine — `mlvl` and the XP curve

> **This section pins numbers, on the same terms [GENERATION.md](GENERATION.md) does.** The rest of the
> bible defers numbers to the balance pass because a number without a playable build is a guess. A
> *curve* is different: `mlvl(depth)` is read by mob scaling, drop quality and every save contest, so
> until it has a shape none of the three can be checked against anything. Every constant below carries
> a **starting value marked `†`** — the value Phase 0 measures and the balance pass overwrites. The
> **formulas are the decision; the constants are scaffolding.** Changing a `†` is a balance edit, not a
> design one.
>
> **Notation is [GENERATION.md's](GENERATION.md#notation)** — same primitives, same `←`, same `†`.

### `mlvl(depth)` — and why it is a square root

```
mlvl(depth) = clamp(round(1 + K_MLVL · √(depth − 1)), 1, 30)      // K_MLVL = 4.43 †
```

**The exponent is derived from the anchors, not chosen.** Writing the curve as `1 + a·(depth−1)^p` and
solving it at two of the five [anchors](#expected-clvl-at-depth--the-band-anchors) — `a·10^p = 14` at
dlvl 11, `a·40^p = 28` at dlvl 41 — gives `4^p = 2`, so **`p = ½` exactly**, and `a = 14/√10 = 4.427`.
The remaining three anchors are then a *prediction* of that fit rather than an input to it, and all
three land: dlvl 1 → 1, dlvl 26 → 23, dlvl 43 → 30. A square-root law is what the band anchors were
already describing; this only names it.

Two properties fall out, and both are load-bearing elsewhere:

- **The cap lands at dlvl 43** — three floors *inside* Band IV, which is what
  [the capstone note](#expected-clvl-at-depth--the-band-anchors) claims. The last seven floors grant no
  levels at all, so the endgame runs on gear alone.
- **The curve is steepest at the very top.** `mlvl` jumps **+4** from dlvl 1 to dlvl 2, its largest
  single-floor step anywhere — the fast end of the XP table and the steep end of this curve are one
  fact seen from two sides.

> **You fight a floor about two levels under its `mlvl`, and every downstream pass has to know that.**
> `mlvl` is *expected clvl **at** depth*, but a player earns those levels **on** the floor — so they
> arrive holding what they left the floor above with, and leave level with the curve. Against the
> reference descent that **arrival gap** is a near-constant **−2** from Band I to Band IV, worst at
> **−3 on dlvl 2**, and it does **not** widen with depth. It is a property of the definition rather
> than a defect, and it is the tension the descent is supposed to have: the floor is always slightly
> ahead of you until you clear it.
>
> The consequence is a rule for the statblock pass ([Mob scaling](MOBS.md#mob-scaling--mlvldepth)):
> **tune a monster against the clvl a player *arrives* at, not against the nominal `mlvl`.** Reading the
> nominal number as the player's power flatters every fight by exactly the levels that fight has not
> paid out yet — and dlvl 2, the sharpest case, is also the floor where a new character has the least
> to absorb a mistake with.

### The XP curve

```
xp_to_next(clvl) = round(XP_BASE · clvl ^ XP_EXP)                 // XP_BASE = 23 †, XP_EXP = 3
xp_total(clvl)   = Σ xp_to_next(1 … clvl − 1)
xp_award(m)      = round(XP_KILL · m ^ XP_KILL_EXP) · race.xp     // XP_KILL = 10 †, XP_KILL_EXP = 2
```

`race.xp` is **1.10 †** for the Human's *Fast learner* and 1.0 for everyone else — the roster's one XP
hook, and a perk rather than a tax on anyone ([Races](RACES-CLASSES.md#races)).

**The two exponents are the design; `XP_BASE` is the only fitted number.** They are not free:

- **`XP_KILL_EXP = 2`** — a mob's HP and its damage both scale linearly in `mlvl`
  ([Mob scaling](MOBS.md#mob-scaling--mlvldepth)), so the *threat* it represents, and therefore its worth,
  is quadratic.
- **`XP_EXP = 3`** follows from the other two. Kills are worth `mlvl²` and `mlvl ∝ √depth`, so XP earned
  per floor grows about linearly in depth and cumulative XP grows as `depth²`. Wanting `clvl ∝ √depth`
  means `depth ∝ clvl²`, so cumulative XP must grow as `clvl⁴` — and `Σ k³ ≈ L⁴/4`. **The cubic
  level cost is what the square-root scaling law forces.**

`XP_BASE` is then fitted so the reference descent reaches the cap where the anchors say it does. One
free parameter, five anchors, and it lands within **±1 clvl at every one of them**.

#### The reference descent — the yardstick the fit is against

A fixed, deliberately dull model of a run, so that "expected clvl at depth" means something checkable.
It is **not** a claim about how anyone plays:

```
kills(depth)  = packs(depth) · PACK_MEAN · KILL_RATE       // PACK_MEAN = 2.2 †, KILL_RATE = 0.70 †
xp(depth)     = kills(depth) · xp_award(mlvl(depth))
```

`packs(depth)` is [GENERATION.md's spawn budget](GENERATION.md#the-spawn-budget), which is already
denominated in `mlvl`. `PACK_MEAN` settles the pack size that doc explicitly
[defers to this pass](GENERATION.md#deferred--what-phase-0-and-the-balance-pass-decide); `KILL_RATE`
says a player fights most of what it meets and walks past the rest.

**One floor per depth is the model, and that is the point.** A player who clears two floors at a depth
out-levels the curve; one who dives past floors falls behind it. `mlvl` follows the *expected* clvl, not
yours, which is exactly what makes diving a wager rather than a difficulty setting
([Character leveling](#character-leveling)).

### Constants

| Constant | Value | What it is |
|---|:--:|---|
| `K_MLVL` | **4.43** † | Coefficient of the square-root scaling law. Fixed by the anchors, not free |
| `XP_EXP` | **3** | Level-cost exponent. Forced by `XP_KILL_EXP` and the √ law |
| `XP_KILL_EXP` | **2** | Kill-worth exponent. Forced by mob HP and damage both being linear in `mlvl` |
| `XP_BASE` | **23** † | The one fitted constant — sets where the cap lands |
| `XP_KILL` | **10** † | Scale only; only `XP_KILL : XP_BASE` is meaningful |
| `race.xp` | **1.10** † | The Human's *Fast learner*; 1.0 for every other race |
| `PACK_MEAN` | **2.2** † | Mean creatures per spawn point |
| `KILL_RATE` | **0.70** † | Share of a floor's spawns the reference player kills |

### The self-check

Asserted by the [balance harness](TECH.md#the-balance-harness), the same way the generator asserts its
own floor invariants ([The self-check](GENERATION.md#the-self-check)). Each guards something that
otherwise fails silently — a curve that looks plausible and puts the player two bands out of step:

| Assertion | What its failure looks like without the check |
|---|---|
| `mlvl` reproduces all five band anchors | Every downstream system tuned against a curve nobody agreed to |
| `mlvl` is monotonic over dlvl 1–50 | A floor that is easier than the one above it |
| The cap is first reached at dlvl 43 | A capstone that arrives before the endgame band, or after the run ends |
| No single-floor `mlvl` step exceeds +4 | A difficulty cliff inside a ladder whose whole rule is that it has none |
| The reference descent hits every anchor ±1 clvl | An XP table and a threat curve that quietly disagree |
| The arrival gap never exceeds −3, and does not widen with depth | A difficulty curve that runs away from the player instead of tracking them |
| The cap is not reached before Band IV | Thirty floors of a game with nothing left to earn |

### What this spine does *not* settle

- **Pool growth per level.** The `HP`/`MP`/`SP` formulas are [STATS.md's](STATS.md#resources--three-first-class-pools)
  and a pool **is** its stat term — no base, no floor, no per-class rate — so what is open is the
  coefficient — a balance-pass value rather than a decision ([the balance pass](PLAN.md#phase-2--the-slice-biomes-12-and-the-balance-pass)).
- **What an `mlvl` actually buys a monster** — HP, damage, to-hit, Armor, saves — is
  [Statblocks](MOBS.md#statblocks--what-an-mlvl-buys), denominated in this curve. `xp_award` above is
  the flat rate; the **per-archetype multiplier** on top of it lives there too, alongside the rule that
  a creature the generator did not place is worth nothing at all.

---

## Stat advancement

The progression-relevant point: **a level-up grants stats, from an authored per-class budget rather
than from a choice.** Levelling gives saves, Stealth/Perception, abilities
([Character leveling](#character-leveling)) and a slice of the class's **150-point growth matrix**
([the matrix](RACES-CLASSES.md#stat-growth--the-matrix)) — which is where the three pools come from too,
since a pool is now its stat term and nothing else ([Resources](STATS.md#resources--three-first-class-pools)). Every other stat
point is equipped gear, and Charisma neither grows nor rolls.

**There is nothing to allocate.** The matrix is fixed per class, so two characters of the same class
level identically; what differs is the roll they started from and the gear they found. That is
deliberate — it keeps the free unlimited re-roll a question of shape rather than a race to a maximum
([Scale](STATS.md#scale--the-score-is-the-number)).

The full model — the three-way split, no permanent stat potions, and the *temporary* stat-drain
(cured by Restoration; **XP is never drained**) — is the authority in
**[Item power](EQUIPMENT.md#item-power--quality--item-level)**. See also [The six stats](STATS.md#the-six-stats) (CHR creation-only).

---

## Difficulty modes — Casual, Hardcore & Graybeard

**Chosen at character creation, fixed for the run.** This is the authoritative statement of the split;
every other doc's per-mode item or screen behaviour hangs off it.

| Mode | Permadeath | Attrition clocks | Presentation |
|---|---|---|---|
| **Casual** | **No** — death drops the current dive's loot and returns you to town; character, level and stashed gear kept | **Neither.** Food heals only; light never runs out, a better source just reveals more tiles | Toggleable |
| **Hardcore** | **Yes** — death ends the run. **The default and the "real" way to play** | **Both on.** Food heals *and* feeds; light burns down and must be refuelled | Toggleable |
| **Graybeard** | Yes — inherits every Hardcore rule | Both on | **Classic-glyph locked on** for the run, no toggle back |

- **Graybeard inherits every Hardcore rule**, so wherever a rule in any doc says "Hardcore" it also binds
  Graybeard; it adds only the render lock. Since rendering is **visual-only**, Graybeard is **not
  mechanically harder** than Hardcore — it is the old-school badge (play as the graybeards did, no tile
  crutch), tracked as its own score/legacy distinction.
- **Graybeard rides on the classic-glyph toggle**, which is a **secondary-priority goal** and the project's
  explicit scope-reduction lever ([Display modes](UI.md#display-modes--tile--classic-glyph)). If that
  toggle is deferred, **Graybeard defers with it.**
- **All three modes win the same way** — killing the Balor ends the run as a victory
  ([Saves, checkpoints & death](#saves-checkpoints--death)).

Where the consequences land: death and checkpoint handling →
[Saves, checkpoints & death](#saves-checkpoints--death); the two clocks →
[The clock / descent pressure](#the-clock--descent-pressure); the per-mode item behaviour →
[Food & the hunger clock](CONSUMABLES.md#food--the-hunger-clock-food-flesh) and
[Light & vision](CONSUMABLES.md#light--vision-light); Casual's town respawn → [TOWN.md](TOWN.md).

---

## Descent structure

- **Stairs** down (and up) on each level; the classic `>` / `<`.
- **Regenerating levels:** leaving a floor and returning generates a **fresh** layout,
  monsters, and loot. No persistent state to sync — good for the web save format ([Technology](TECH.md)),
  and it means you can't clear-and-stash; you can re-dive for another roll, but you can't
  farm a known-good floor in place.
- **Trap-doors / shafts** can drop you down a level unexpectedly (fast, dangerous descent).
- **Waystone** — a **bound, unloseable** item every character carries (our "hearthstone").
  Recalls you **town ↔ deepest level reached** on a **cooldown**, with no consumables to
  stock — so you can never be stranded in the deeps and never re-walk floors after a supply
  run. Guarded so it's *travel, not a panic button*: using it **channels for a few turns**
  (broken if you take a hit), then goes on **cooldown** before reuse — it can't dodge a lethal
  blow. **Replaces Word of Recall entirely** (no recall scrolls). *(Name **locked: Waystone**
  — chosen over "Hearthstone" for trademark clearance; cooldown/channel lengths are tuning.)*
- **Town (DL 0):** shops, restock, sell loot, **ID/uncurse**, the **Forge** (stat re-roll), your
  **Home** (a **stash** to shed weight + a **bed** that heals to full), **no dungeon
  combat** (just flavor townsfolk) — the safe hub between dives. Full model → [TOWN.md](TOWN.md).

### Saves, checkpoints & death

One simple model, shared by all three modes (Casual / Hardcore / Graybeard — [Difficulty modes](#difficulty-modes--casual-hardcore--graybeard)):
- **One checkpoint per character** — no multiple slots, no mid-level saving.
- **Checkpoint on level entry.** Entering a level writes the checkpoint: your **character
  status + current depth + which stair you took to get here**, *not* the level layout. Because levels
  **regenerate** (above), reloading drops you at the same depth in a **freshly generated** level — you can't
  reload the same layout twice.
  - **The stair you took is the third field, and it is not layout.** Taking a
    [sub-biome stair](DUNGEON.md#stairs--vertical-movement) makes the next floor a sub-biome instead of the
    mainline floor, so depth alone no longer says *which biome* you are standing in
    ([Stage 1](GENERATION.md#stage-1--biome-and-sub-biome-access)). Without it a reload on a flooded floor
    would hand you a dry catacomb — regenerating the layout is the deal, silently undoing a route you chose
    is not. It is a single enum, so the save stays as light as the rest of this model.
- **No mid-level save.** A **full reload** (process killed / relaunch) resumes at the **start of
  your current depth** in a new layout; progress made *within* the current level (its loot, its
  XP) is not preserved across a reload.
- **Mobile background/suspend — pause only (decided).** Backgrounding the app **pauses/freezes the
  live session in memory** while it stays alive — it is **not** a resumable save. Whenever the game
  is **not running** (process killed, relaunched, or a cold start), it **always** returns to
  **character select** and loads the checkpoint (current depth) into a **freshly generated** level —
  there is **no same-layout resume**. Only that the pause itself behaves cleanly is a **Phase-0
  validation** ([Phase 0](PLAN.md#phase-0--viability-gate--sim-skeleton) / [Phase 0 viability gate & open technical questions](TECH.md#phase-0-viability-gate--open-technical-questions)), not an open design decision.
- **Death overwrites the checkpoint immediately** — a *resolved* death can't be reloaded away:
  - **Hardcore & Graybeard:** the checkpoint becomes **dead** — permadeath, run over. (Graybeard =
    Hardcore rules + locked classic-glyph presentation, [Difficulty modes](#difficulty-modes--casual-hardcore--graybeard) / [Display modes](UI.md#display-modes--tile--classic-glyph); identical death handling.)
  - **Casual:** the checkpoint becomes **back in town**, with the current dive's loot dropped
    (character + level kept) — the no-permadeath consequence ([Difficulty modes](#difficulty-modes--casual-hardcore--graybeard)).
- **Victory is terminal too — killing the Balor ends the run (win).** Reaching DL49+ and killing
  the **Balor** ([The roster](MOBS.md#the-roster-by-dawnlike-family)) ends the run as a **victory** (victory screen); the
  checkpoint resolves to **completed**, mirroring how death resolves it to dead/town. The Balor
  drops **nothing** (the run's over — [Drop sources](EQUIPMENT.md#drop-sources)); the run is recorded to
  score/legacy ([Lineage](VISION.md#lineage--what-we-keep-from-umoria-and-where-we-diverge)). All three difficulty modes win the same way.
- **Save-scum is intentionally tolerated (within limits).** A player who *senses* a lethal blow
  can quit before it resolves and reload — landing back at the current level's entry in a new
  layout, having **lost that level's progress**. Accepted trade: it's mostly a **casual game
  with no global leaderboard**, and "reload costs you the whole level" is real friction, not a
  free undo. Only an *already-resolved* death is final. **This is a deliberate design choice, kept
  — not a loophole to close:** since a not-running game always cold-starts at the current depth in a
  **fresh** level (the pause-only model above), quitting before a death resolves simply costs that
  level's progress — consistent with every other cold start, and buying little on a leaderboard-free game.

---

## The clock / descent pressure

No hard turn limit. Pressure is **soft and resource-based**, and both attrition clocks are
**Hardcore-only** (and therefore also on in **Graybeard**, which inherits every Hardcore rule —
[Difficulty modes](#difficulty-modes--casual-hardcore--graybeard)):
- **Hunger** (Hardcore/Graybeard) — food depletes over turns → starvation if ignored.
- **Light fuel** (Hardcore/Graybeard) — light sources burn down and must be refuelled → darkness
  (costs to-hit; Perception is untouched — you stay informed and go blind) if they run dry.
- **Casual** has **neither** clock. The per-mode item behavior (food heals-only vs heals-and-
  feeds; light unlimited vs fuelled) is the authority in [Food & the hunger clock](CONSUMABLES.md#food--the-hunger-clock-food-flesh)
  (food) / [Light & vision](CONSUMABLES.md#light--vision-light) (light); the mode split itself is [Difficulty modes](#difficulty-modes--casual-hardcore--graybeard).

So in **Casual** the only anti-grind pressure is **level regeneration** ([Descent structure](#descent-structure) — you can't farm a
floor in place); **Hardcore** stacks the food/light "keep moving" squeeze on top; **Graybeard**
adds nothing mechanical beyond Hardcore — its extra is the **locked classic-glyph presentation**
([Display modes](UI.md#display-modes--tile--classic-glyph)), a purist challenge, not a rules change.

---

## How this unblocks the other docs
- **[MOBS.md](MOBS.md)** depth bands are fixed at 50 levels.
- **[ABILITIES.md](ABILITIES.md)** now grants 15 abilities per class, one per even clvl ([Character leveling](#character-leveling)).
- **Dungeon generation** (rooms, corridors, stair/trap-door rules, **depth-themed biomes**
  coupling wall-set ↔ mob-family ↔ band) — **system designed** in [DUNGEON.md](DUNGEON.md) (gen
  pipeline, per-biome generator modes, stairs, vaults, connectivity), with every constant given a
  provisional value in [GENERATION.md](GENERATION.md); only the measured ones wait on hardware.

## Deferred / next steps
1. ~~**XP table** and monster XP-by-depth~~ — **done** ([The XP curve](#the-xp-curve), [Statblocks](MOBS.md#statblocks--what-an-mlvl-buys)).
2. **Stat-gain item rates** and caps (balance pass).
3. **Dungeon-generation numbers:** floor sizes, feature frequencies, and per-biome params — the
   layout *system* is designed ([DUNGEON.md](DUNGEON.md)); these are its balance/perf dials.
4. **Food/light rates** and the starvation/darkness penalties.

## References
- [MOBS.md](MOBS.md) · [ABILITIES.md](ABILITIES.md) · [STATS.md](STATS.md) ·
  [EQUIPMENT.md](EQUIPMENT.md) · [RACES-CLASSES.md](RACES-CLASSES.md) · [PLAN.md](PLAN.md)
