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
- **Stats from equipped gear only** — no automatic per-level stat gains and **no permanent
  stat potions**. Per-level growth is HP / Mana / Stamina / saves / abilities; the **five
  combat stats** (STR/DEX/CON/INT/WIS) rise solely through equipped gear with +stat properties
  ([Item power](EQUIPMENT.md#item-power--quality--item-level)). Higher stats come from better gear. *(Charisma is the exception — creation-only,
  never gear-boosted; [The six stats](STATS.md#the-six-stats).)*
- **Max character level: 30, decoupled from dungeon depth.** The XP curve is **non-linear**
  (fast early, tapering) and tuned so you approach the cap **late** — target **clvl 30 ≈ dlvl
  40–45**, not dlvl 30; past it, power comes from gear and stat-items, not more levels. Full
  model in [Character leveling](#character-leveling).
- **Save model: one checkpoint per character, written on level entry** —
  no mid-level save; reloads regenerate the level; death overwrites the checkpoint immediately
  (Hardcore/Graybeard → dead, Casual → town). Sense-a-death reload is tolerated. Full model in [Descent structure](#descent-structure).

> Numbers (XP table, stat-potion rates, regen rates) are **balance-pass** placeholders.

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
| **Boss** | ~49+ (recurring) | **The Balor** — kill it to **win**; the run then **ends (victory)**, no drop *(mechanics deferred; [Descent structure](#descent-structure))*. |

> Bands are the **coarse** difficulty grouping; a **finer, soft-edged biome ladder** overlays
> them ([DUNGEON.md](DUNGEON.md)) so threats **cross-fade** at the seams instead of switching at band
> edges — the no-cliff threat-introduction rule lives in [DUNGEON.md](DUNGEON.md) / [Depth bands](MOBS.md#depth-bands).

---

## Character leveling

- **Cap: clvl 30, decoupled from dungeon depth.** The XP curve is deliberately **non-linear**:
  you **level quickly in the early floors**, and the cost-to-next **tapers steeply** later, so
  you approach the cap **late** — the target is **clvl 30 ≈ dlvl 40–45**, *not* dlvl 30. Past the
  cap, the last floors (~46–50) advance on **gear + stat-items** only. The curve is shaped to the
  *depth you're expected to be at*, never pegged 1:1 to dlvl. *(XP table → balance pass.)*
- **Monster power is pegged to *expected clvl-at-depth*, not to dlvl.** A floor's threats scale
  to the character level a player is *expected* to have reached at that depth (from the curve
  above), so "dlvl 20" doesn't mean "level-20 monsters" — it means "monsters tuned for whatever
  clvl the curve puts you at by dlvl 20." Difficulty then tracks the player's real power curve
  instead of the raw depth number. *(Monster level / XP-by-depth → balance pass, [Next steps](MOBS.md#next-steps-after-this-pass).)*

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
- **Per level you gain:** HP, Mana, Stamina (via the class/race growth in
  [The race×class matrix](RACES-CLASSES.md#the-raceclass-matrix-rough-values) + [Resources](STATS.md#resources--three-first-class-pools)), improving saves and
  Stealth/Perception, and — on **even** levels — **one new ability** (below).
- **You do *not* gain stat points per level** — see [Stat advancement](#stat-advancement-equipped-gear-only).

### Expected clvl at depth — the band anchors

`mlvl(depth)` is *expected clvl at depth*, so the curve joining the two axes has to be pinned somewhere
or nothing downstream can be checked against it. **These five anchors are that curve's fixed points**;
interpolating between them is a balance-pass job, as is the XP table that produces it.

| Depth | Band | Expected clvl |
|:--:|---|:--:|
| dlvl 1 | **I — Upper Mines** | 1 |
| dlvl 11 | **II — Deep Mines** | ~15 |
| dlvl 26 | **III — The Deeps** | ~23 |
| dlvl 41 | **IV — The Descent** | ~29 |
| dlvl ~43 | — | **30 (cap)** |

The shape is the non-linear one described above — **more than half the ladder is climbed inside Band I**,
and the last seven levels take the remaining thirty floors. Three things read off these anchors:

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

## Stat advancement (equipped gear only)

The progression-relevant point: **a level-up never touches your stats.** Leveling gives HP /
Mana / Stamina, saves, Stealth/Perception, and abilities ([Character leveling](#character-leveling)) — the five combat stats rise
**only** through equipped gear, and Charisma is fixed at creation.

The full model — *higher stats come from better gear*, no permanent stat potions, and the *temporary*
stat-drain (cured by Restoration; **XP is never drained**) — is the authority in
**[Item power](EQUIPMENT.md#item-power--quality--item-level)**. See also [The six stats](STATS.md#the-six-stats) (CHR creation-only).

---

## Descent structure

- **Stairs** down (and up) on each level; the classic `>` / `<`.
- **Regenerating levels:** leaving a floor and returning generates a **fresh** layout,
  monsters, and loot. No persistent state to sync — good for the web save format ([Technology](PLAN.md#technology)),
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

One simple model, shared by all three modes (Casual / Hardcore / Graybeard — [Quality-of-life features](PLAN.md#quality-of-life-features)):
- **One checkpoint per character** — no multiple slots, no mid-level saving.
- **Checkpoint on level entry.** Entering a level writes the checkpoint: your **character
  status + current depth**, *not* the level layout. Because levels **regenerate** (above),
  reloading drops you at the same depth in a **freshly generated** level — you can't reload the
  same layout twice.
- **No mid-level save.** A **full reload** (process killed / relaunch) resumes at the **start of
  your current depth** in a new layout; progress made *within* the current level (its loot, its
  XP) is not preserved across a reload.
- **Mobile background/suspend — pause only (decided).** Backgrounding the app **pauses/freezes the
  live session in memory** while it stays alive — it is **not** a resumable save. Whenever the game
  is **not running** (process killed, relaunched, or a cold start), it **always** returns to
  **character select** and loads the checkpoint (current depth) into a **freshly generated** level —
  there is **no same-layout resume**. Only that the pause itself behaves cleanly is a **Phase-0
  validation** ([Open questions & deferred work](PLAN.md#open-questions--deferred-work)-A / [Phase 0 viability gate & open technical questions](TECH.md#phase-0-viability-gate--open-technical-questions)), not an open design decision.
- **Death overwrites the checkpoint immediately** — a *resolved* death can't be reloaded away:
  - **Hardcore & Graybeard:** the checkpoint becomes **dead** — permadeath, run over. (Graybeard =
    Hardcore rules + locked classic-glyph presentation, [Quality-of-life features](PLAN.md#quality-of-life-features) / [Art & tileset](PLAN.md#art--tileset); identical death handling.)
  - **Casual:** the checkpoint becomes **back in town**, with the current dive's loot dropped
    (character + level kept) — the no-permadeath consequence ([Quality-of-life features](PLAN.md#quality-of-life-features)).
- **Victory is terminal too — killing the Balor ends the run (win).** Reaching DL49+ and killing
  the **Balor** ([The roster](MOBS.md#the-roster-by-dawnlike-family)) ends the run as a **victory** (victory screen); the
  checkpoint resolves to **completed**, mirroring how death resolves it to dead/town. The Balor
  drops **nothing** (the run's over — [Drop sources](EQUIPMENT.md#drop-sources)); the run is recorded to
  score/legacy ([Lineage](PLAN.md#lineage--what-we-keep-from-umoria-and-where-we-diverge)). All three difficulty modes win the same way.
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
[Quality-of-life features](PLAN.md#quality-of-life-features)):
- **Hunger** (Hardcore/Graybeard) — food depletes over turns → starvation if ignored.
- **Light fuel** (Hardcore/Graybeard) — light sources burn down and must be refuelled → darkness
  (wrecks Perception and to-hit) if they run dry.
- **Casual** has **neither** clock. The per-mode item behavior (food heals-only vs heals-and-
  feeds; light unlimited vs fuelled) is the authority in [Food & the hunger clock](CONSUMABLES.md#food--the-hunger-clock-food-flesh)
  (food) / [Light & vision](CONSUMABLES.md#light--vision-light) (light); the mode split itself is [Quality-of-life features](PLAN.md#quality-of-life-features).

So in **Casual** the only anti-grind pressure is **level regeneration** ([Descent structure](#descent-structure) — you can't farm a
floor in place); **Hardcore** stacks the food/light "keep moving" squeeze on top; **Graybeard**
adds nothing mechanical beyond Hardcore — its extra is the **locked classic-glyph presentation**
([Art & tileset](PLAN.md#art--tileset)), a purist challenge, not a rules change.

---

## How this unblocks the other docs
- **[MOBS.md](MOBS.md)** depth bands are fixed at 50 levels.
- **[ABILITIES.md](ABILITIES.md)** now grants 15 abilities per class, one per even clvl ([Character leveling](#character-leveling)).
- **Dungeon generation** (rooms, corridors, stair/trap-door rules, **depth-themed biomes**
  coupling wall-set ↔ mob-family ↔ band) — **system designed** in [DUNGEON.md](DUNGEON.md) (gen
  pipeline, per-biome generator modes, stairs, vaults, connectivity); numbers deferred to the
  balance/perf pass.

## Deferred / next steps
1. **XP table** and monster XP-by-depth (balance pass).
2. **Stat-gain item rates** and caps (balance pass).
3. **Dungeon-generation numbers:** floor sizes, feature frequencies, and per-biome params — the
   layout *system* is designed ([DUNGEON.md](DUNGEON.md)); these are its balance/perf dials.
4. **Food/light rates** and the starvation/darkness penalties.

## References
- [MOBS.md](MOBS.md) · [ABILITIES.md](ABILITIES.md) · [STATS.md](STATS.md) ·
  [EQUIPMENT.md](EQUIPMENT.md) · [RACES-CLASSES.md](RACES-CLASSES.md) · [PLAN.md](PLAN.md)
