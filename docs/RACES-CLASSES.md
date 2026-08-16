# Neomoria — Races & Classes (comparison + breadth pass)

Starting the player-character design the same way we did mobs: **compare Umoria's roster to
what DawnLike depicts**, decide the cast, and design against the shared combat vocabulary in
[COMBAT.md](COMBAT.md) — *not* the exact numbers yet.

**Deferred** (per [Lineage](PLAN.md#lineage--what-we-keep-from-umoria-and-where-we-diverge), [Open questions & deferred work](PLAN.md#open-questions--deferred-work)): per-race stat modifiers, per-class ability
lists / spell schools, XP curves, and race×class restriction tables. This pass decides
*which races and classes exist* and *what art backs them*.

Per the not-1:1 stance ([Vision](PLAN.md#vision)–[Lineage](PLAN.md#lineage--what-we-keep-from-umoria-and-where-we-diverge)): Umoria sets the *shape*, DawnLike offers the *art*, and
we deviate where DawnLike gives us something better.

---

## The two rosters

**Umoria** — 8 races × 6 classes, with restrictions (e.g. a Half-Troll can't be a Paladin):
- Races: Human, Half-Elf, Elf, Halfling, Gnome, Dwarf, Half-Orc, Half-Troll
- Classes: Warrior, Mage, Priest, Rogue, Ranger, Paladin

**DawnLike** — two kinds of player art:
- **`Player0/1` sheet** (120 cells / 77 distinct single-tile avatars, map-style): race-flavored
  looks — the races present are **human, dwarf, orc, goblin, kobold** (verified against
  `image_names.tsv`, [Playable races & classes](DAWNLIKE.md#playable-races--classes)); "6 playable
  races, 8–16 classes each." **Not the player's source** ([Decisions](#decisions)).
- **`Commissions/` figures** (directional, animated, with separable clothing layers):
  **Warrior, Mage, Paladin, Rogue, Engineer** + a `Template` for authoring more, and an
  `Icons` sheet.

> **Art-style note (important).** Every `Commissions/*.png` is **64×64 = a 4×4 grid of 16×16
> frames** — small **directional, animated walk-cycle** sprites that fit the tile map natively (not
> oversized portrait art), each with a separate **`* Clothes` overlay** layer (the Warrior even
> ships a `Warrior Clothes Back.png` for rear-facing). So the Commissions figures **are the in-map
> player** — one directional figure **per class** — and `Player0/1` is *not* the player's source
> (it's freed for NPCs/townsfolk). **Class is carried by the map sprite; race by stats + the
> character-select label/portrait + HUD** — see [Decisions](#decisions).

---

## Classes — Umoria vs DawnLike

Each class is annotated with its role in the [COMBAT.md](COMBAT.md) combat vocabulary
(damage types it deals, behaviors it counters).

| Umoria class | In-map figure (Commissions) | Status | Notes / combat role |
|--------------|-----------------------------|:------:|---------------------|
| **Warrior** | `Warrior` (as-is) | ✅ | Pure physical melee/ranged; no magic. The baseline the mob damage-types are tuned against. |
| **Mage** | `Mage` (as-is) | ✅ | Arcane/elemental caster (Fire/Cold/Lightning/Arcane bolts, utility). Fragile. |
| **Rogue** | `Rogue` (as-is) | ✅ | Skirmisher: stealth, lockpicking, theft, light weapons; a few MP-fueled tricks (no arcane). Counters ambushers/thieves. |
| **Paladin** | `Paladin` (as-is) | ✅ | Warrior + **Radiant** (holy) — strong vs Undead/Demon families. Priest-lite melee hybrid. |
| **Priest** | **`Mage` reskin** (warm robe + bald head) | ✅ | The one edit: recolor the Mage's robe to orange/brown and swap the hood for a bald head ([sprite-role map](#player-sprite-role-map)). Role: Radiant + heal/buff/cure; the anti-Undead caster. |
| **Ranger** | **`Engineer`** (as-is stand-in) | ✅ | Adopts the Engineer figure unedited (a tinkerer look, accepted for now). Role: ranged physical + light nature magic; the Ranged specialist. |

**DawnLike class NOT in Umoria:**
| DawnLike class | Disposition |
|----------------|-------------|
| **Engineer** | Its detailed figure is **adopted as the Ranger's in-map sprite** (as-is). Engineer is not a playable class itself — the *figure* fills the Ranger art slot; the tinkerer/gadgeteer *class* concept stays parked. |

**Takeaway:** all 6 classes have a 16×16 directional in-map figure. Four are Commissions figures used
**as-is** (Warrior, Mage, Rogue, Paladin); **Ranger reuses the `Engineer` figure** as-is; **Priest is
the single art edit** — a `Mage` body under `Template`'s head, in a black cassock with a gold cross
([how it is built](#the-priest-figure--how-it-is-built)). No from-scratch art. Class is shown by the map sprite;
race is not (see [Decisions](#decisions)).

---

## Races — Umoria vs DawnLike

> **The art column does not gate the *player*.** The in-map player is a per-class figure and
> **race is not rendered as a player sprite** ([Decisions](#decisions)), so a race with "no player
> tile" (Halfling, Half-Troll) costs the player nothing. The table is kept as the **roster-selection reasoning** (which Umoria races have a
> DawnLike identity worth carrying) and still governs *enemy/NPC* depictions of these folk on the
> `Humanoid` sheet ([MOBS.md](MOBS.md)).

| Umoria race | DawnLike art | Status | Notes |
|-------------|--------------|:------:|-------|
| **Human** | Player tiles ✅ | ✅ | The baseline; tall/short generic humanoids exist. |
| **Elf** | Player/Humanoid ✅ | ✅ | Elf-flavored humanoids available. |
| **Half-Elf** | ✅ (human/elf blend) | ✅ | Reuse human or elf avatar; it's a stat blend, not a distinct look. |
| **Dwarf** | Player tiles ✅ | ✅ | Explicit playable dwarf (short, bearded). |
| **Half-Orc** | Player/Humanoid ✅ | ✅ | Orc avatar exists. |
| **Halfling** | ⚠️ (short humanoid) | ⚠️ | Reuse a short/small humanoid; no dedicated "halfling." |
| **Gnome** | ⚠️ (short humanoid) | ⚠️ | Same — reuse a small humanoid; no distinct gnome. |
| **Half-Troll** | ❌ | ❌ | No troll-proportioned *player* avatar (player art is human-scale). Substitute a large/green `Humanoid`/ogre sprite, or **drop** in favor of a DawnLike-native brute race. |

**DawnLike races NOT in Umoria (divergence opportunities):**
| DawnLike race | Opportunity |
|---------------|-------------|
| **Lizardman** | Explicit playable art. A reptilian race (poison resist? natural armor?) — good flavor, DawnLike-native. |
| **Kobold** | Explicit playable art. A small, weak-but-numerous underdog race — fun hard-mode identity. |

**Takeaway:** 5 of 8 Umoria races map cleanly (Human, Elf, Half-Elf, Dwarf, Half-Orc);
Halfling/Gnome collapse to "small humanoid" looks; **Half-Troll is the one real art gap**.
Meanwhile DawnLike hands us **Lizardman and Kobold** as native playable races Umoria never
had.

---

## Decisions

**Races (5):** **Human, Elf, Halfling, Dwarf, Orc.**
- Dropped from Umoria: **Half-Elf, Gnome, Half-Troll**.
- We use plain **Orc** (Umoria's lineage race is "Half-Orc"; we take the full-orc name/look —
  DawnLike has an explicit playable orc).

**Classes (6, Umoria's exact set):** **Warrior, Mage, Priest, Rogue, Ranger, Paladin.**
- No additions; **Engineer** and DawnLike-native races (Lizardman/Kobold) are **parked**,
  not adopted (available later if we ever want them).

**Restrictions: NONE — any race may be any class.** Full 5 × 6 = **30 combinations**.
- This is a **deliberate divergence** from Umoria, which restricted combos (e.g. Half-Troll
  couldn't be Paladin). We drop the restriction table as a QoL simplification.

**Art approach — one directional figure per class.** The in-map player is a single **16×16
directional `Commissions` figure keyed to class** (6 figures — the full [sprite-role
map](#player-sprite-role-map) below). **Race is *not* rendered as a player sprite** — it lives in
the stats, the character-select **label/portrait**, and the HUD name line.

Rationale: a purpose-drawn 16×16 class figure reads fine at a glance (robed mage vs. plated
warrior vs. hooded rogue), so class is worth showing; and it's **6 existing figures** (5 as-is +
1 reskin) vs. up to 30 race×class combos. Trade-off accepted: you can't tell a **Dwarf** Warrior
from an **Orc** Warrior by the map tile, since the tile shows class, not race. A non-issue
single-player — race is your own known choice, shown at character select and on the HUD.

> **`Player0/1`'s Elf/Halfling gap doesn't affect the player.** That sheet lacks dedicated **Elf**
> and **Halfling** tiles, but the player never sources from it (it draws the per-class `Commissions`
> figure), so the gap is irrelevant here. `Player0/1` is **freed** for NPC/townsfolk use, and its
> elf/hobbit gap only ever mattered for *enemy* depictions, which come off the `Humanoid` sheet
> anyway ([MOBS.md](MOBS.md)).

**No art gaps.** Every class maps to a 16×16 figure — four as-is, Ranger reusing `Engineer` as-is, and
Priest built from two of them — with **no from-scratch art** and no pending sprite-source questions.
Full sources in the [sprite-role map](#player-sprite-role-map).

---

## The race×class matrix (rough values)

Concrete starting numbers for the two-layer system in [STATS.md](STATS.md). **All values are
rough and tunable** — set for *identity and relative feel*, not balance. Final tuning is the
balance pass.

### Races
Stat mods feed creation scores; `HP/lvl` is the `raceHP` term in the HP formula; Stealth/Perc
are baseline leans (added to class growth in [Classes](#classes)). Infra in feet. **CHR is creation-only** (not
gear-boosted — [The six stats](STATS.md#the-six-stats)).

> **Every axis here is budgeted, and the budgets are not the same size.** Sizing them by what each axis
> actually moves is the whole point: a race stat mod is worth about **one modifier point** and is ~10%
> of an endgame score once gear lands ([Scale & modifier](STATS.md#scale--modifier)), while **`HP/lvl` multiplies by thirty
> levels** and no gear can grant it. Budgeting the stat mods alone would police the smallest lever in
> the table and leave the largest free.
>
> | Axis | Budget | Why |
> |---|---|---|
> | **Stat mods** | **sum to 0 per race**, each within **±3** | Creation is a fixed **60-point** roll ([Scale & modifier](STATS.md#scale--modifier)); net-zero is what keeps every race on the same 60. Small in effect, but a real job |
> | **`HP/lvl`** | **spread capped at ±1**, summing to 0 | ×30 levels and gear-unreachable, so a spread of 2 is already a **60 HP** swing against a total *class* spread of 120. Every further point hands race another quarter of the game's durability range |
> | **Stealth / Percep** | sum to ~0 | Run-long: skills grow by level, not gear, so a roster that leans positive inflates every character against the floors |
> | **Infravision** | one-directional, magnitude kept small | Nobody sits below baseline, so it is inflation by construction (defined below) |
> | **Intrinsics** | **exactly two per race**, on **different systems**, **at least one spanning the run** | Stops "one intrinsic" covering both fey-mind and a Perception nudge, and stops a race's whole identity expiring |
> | **CHR** | its own line — priced high, not as a dump | The **only** stat gear never touches ([The six stats](STATS.md#the-six-stats)), so it is a run-long economic multiplier the player cannot buy back |
>
> **Two composition rules bound how lopsided a race may be.** **No race is negative on both INT and
> WIS** — those are the casting stats for *four* class slots (Mage, Priest, Ranger-2nd, Paladin-2nd),
> so a race dumping both is rough for four classes at once. And **no race is negative on both DEX and
> STR**, for the same reason on the martial side. Each race lands rough for about two classes, which is
> the intended difficulty spread (below) rather than a hole.
>
> **What races own, and what they never touch.** Race lives in the space the class kits cannot reach:
> **saves, encumbrance, the light clock, skills, permanent mitigation, and the economy.** Across all
> six kits exactly two rows touch saves, nothing touches encumbrance or the clocks, and permanent
> damage mitigation does not exist ([ABILITIES.md](ABILITIES.md)). Races therefore never carry damage
> multipliers, wards, mobility abilities or damage-type resistance — the Orc's **Berserk** is the one
> damage-side intrinsic in the roster, and it is melee-only and paid for with risk.

| Race | STR | DEX | CON | INT | WIS | CHR | Σ | HP/lvl | Infra | Stealth | Percep | Owns | Intrinsics |
|------|:--:|:--:|:--:|:--:|:--:|:--:|:--:|:--:|:--:|:--:|:--:|---|------------|
| **Human** | 0 | 0 | 0 | 0 | 0 | 0 | 0 | +0 | — | 0 | 0 | *all three, shallowly* | **Even-tempered** — **+1 to Fortitude, Reflex *and* Will**: no lean, and no hole either. **Fast learner** — **+X% XP** (levels quicker, felt most **early**; not an XP tax on anyone else, [Character leveling](PROGRESSION.md#character-leveling)) |
| **Elf** | −3 | +1 | −2 | **+3** | +1 | 0 | 0 | −1 | 30 | +1 | +2 | **Will** | **See invisible.** **Fey-minded** — immune to magical **Sleep**, strong resist vs **charm / confusion / fear** (magnitudes → balance pass). The mind-defense race — but **magical blind, gaze-paralyze, and psychic *damage* still land** |
| **Halfling** | −3 | **+3** | −2 | 0 | −1 | **+3** | 0 | −1 | 40 | **+3** | 0 | **Reflex** | **Lucky** — +Reflex saves. **Fortune** — the **quality roll** on drops leans richer ([The quality ladder](EQUIPMENT.md#the-quality-ladder)); luck expressed on loot rather than on a second save |
| **Dwarf** | +2 | −1 | +1 | −2 | +1 | −1 | 0 | **+1** | 50 | −2 | +1 | **Fortitude** | **Stout** — +Fortitude saves; the stonecunning eye for secret doors and stonework rides its Percep. **Armor-born** — worn-armor weight is exempt from the carry→Slowed threshold ([Turn economy](STATS.md#turn-economy--1-action--1-turn)), so it wears the heaviest armor unpenalized |
| **Orc** | **+3** | 0 | +1 | −2 | **0** | −2 | 0 | **+1** | 30 | −1 | −2 | *none — the control magnet* | **Thick hide** — flat 10% reduction vs all **typed (non-physical)** damage (the 9 elemental/magical types — [Damage types](COMBAT.md#damage-types); **physical hits full**); a flat mitigation layer, not a COMBAT resist tier. **Berserk** — **melee** damage scales with missing HP, up to +25% near death |
| | | | | | | | | **Σ 0** | | **+1** | **+1** | | |

**Per-race identity (rationale):**
- **Human** — the **true baseline**, and *even* rather than empty. Flat on every stat and every skill,
  it carries **two** perks like everyone else and they sit at opposite ends of the run: the XP edge
  pays early, and **+1 to all three saves** pays late, when control density is highest. That pairing is
  the whole design — see the watch below.
- **Elf** — the frail, slight **arcane** race: top INT (**+3**, and INT is double-weighted for Mana),
  keen-eyed (WIS +1, Percep +2), paid for with **STR −3**, CON −2 and −1 HP/lvl. Its **fey-minded**
  intrinsic is its second pillar and the reason it owns **Will**.
- **Halfling** — **glass-nimble**: the DEX +3 / Stealth +3 signature and a **+Reflex** luck save on a
  frail body (CON −2, HP/lvl −1). **STR −3 means it carries the least in the game** — the small-folk
  drawback is priced in the statline, not waived by an intrinsic. Its second perk is **Fortune**, the
  same luck pointed at the loot table, and its **CHR +3** makes it the roster's merchant outright. It
  pays for that in **WIS −1**: quick, lucky and impulsive rather than considered — the one race the
  Priest's own stat is short on, and the reason the Priest is no longer a class every race plays
  equally well (below).
- **Dwarf** — the **defensive wall**, now built where gear cannot amplify it: **HP/lvl +1**,
  **armor-born** free heavy armor, and **Stout** on the Fortitude line. CON sits at only +1 because
  race CON barely moves HP at all — `CONmod` is added **once** while `raceHP` multiplies by level, so a
  race CON line is worth about a single hit point. Pays in DEX −1, INT −2 and Stealth −2.
- **Orc** — the **offensive brute**: STR +3, **Berserk**'s damage ramp, and **Thick hide** (typed
  mitigation), carried on the roster's **worst saves** — the only race that owns none. **WIS is 0, not
  negative**: a race down on both INT and WIS is rough for four classes at once, and the Orc was the
  only one doing it. Out-hits everything; gets crowd-controlled.

> **Save niches — every save has exactly one owner, and exactly one race owns none.**
> **Elf = Will · Halfling = Reflex · Dwarf = Fortitude · Orc = none (the control magnet) · Human =
> +1 across all three, owning none of them outright.** One owner per line is what stops two races
> sharing a single weakness while a whole save column goes unanswered — the Dwarf and the Orc are both
> STR heavies and would otherwise both read as "a strong body you crowd-control." **Stout** is what
> separates them, and the payoff is pointed: the Fortitude line
> holds the statuses with **no cure item** — *stunned* above all ([DUNGEON.md](DUNGEON.md#no-harsh-edges--the-threat-introduction-rule)) — so the
> Dwarf becomes the race that simply endures what nobody can cleanse.
>
> **Control stays a live threat to everyone, because owning one save leaves you exposed on two.** The
> Elf still eats *stunned* and *rooted*; the Dwarf still eats *feared* and *charmed*; and the
> **Halfling** is the most exposed of any of them on **Will**, since it is the one race carrying a
> negative there on top of owning a different line. The Elf's
> **fey-mind** is deliberately bounded — Sleep immunity + strong resist vs charm/confusion/fear, but
> **magical blind, gaze-paralyze, and psychic *damage* still land** — so the best caster isn't
> blanket-safe. *(Dials: narrow to charm/sleep/confusion, or widen to a general +Will.)* And the
> **Human's +1 is broad and shallow** against three narrow-and-deep owners: it never hard-counters a
> threat, it just never has a hole either, which is what "baseline" should mean.

> **Balance-pass watch (Human) — watch the *pair*, not the XP number.** The XP edge pays into a
> **capped** resource, and clvl 30 arrives around **dlvl 43**
> ([Expected clvl at depth](PROGRESSION.md#expected-clvl-at-depth--the-band-anchors)) — so on its own it would be spent before the last seven
> floors, and no magnitude of it could reach them. **Even-tempered** is what covers that stretch: saves
> matter *more* as control density rises with depth. The Human is therefore balanced as a front-loaded
> perk plus a back-loaded one, and tuning either in isolation will read wrong.

> **Infravision is light affinity, not darkvision.** It does two things: it grants a **small sight
> radius in true darkness**, and
> it **multiplies the radius of any light source you carry** ([Light & vision](CONSUMABLES.md#light--vision-light)) — the same torch
> reaches further for a Dwarf than for a Human.
>
> | Race | Infra | Sight in true darkness | Light radius |
> |---|:--:|:--:|:--:|
> | **Human** | — | 0 | **×1.0** — the baseline |
> | **Elf** · **Orc** | 30 | 1 tile | ×1.1 |
> | **Halfling** | 40 | 2 tiles | ×1.2 |
> | **Dwarf** | 50 | 3 tiles | ×1.3 |
>
> Three properties this is designed around. It **matters in lit play**, not only in the dark, which is
> what makes it worth having at all — classic darkvision is dead weight for anyone carrying a lamp. The
> darkness radius is the **Hardcore safety net**: when fuel runs out ([The clock / descent pressure](PROGRESSION.md#the-clock--descent-pressure)) a Dwarf
> still sees three tiles where a Human sees none. And **the Human's blank is `×1.0`, not a hole** —
> it is the reference point every other race is measured against, which is exactly the identity its flat
> statline is built on.
>
> **Vision is a gate, not a range.** Seeing further never extends an ability's reach: a ranged attack
> still needs its target *within that ability's own range* ([Targeting, range & line of sight](COMBAT.md#targeting-range--line-of-sight)), so no race
> out-ranges another. **Balance-pass dial:** a *multiplier* compounds with light-source upgrades, so a
> better lantern is worth more to a Dwarf than to a Human — deliberate, and the thing to watch. If it
> compounds too hard, switch to a flat **`+N` tiles** and the identity survives intact.

> **Dwarf vs Orc — defense vs offense (the split, made sharp).** Both are STR heavies, but they
> diverge hard, and **neither buys its durability with CON any more**. **Dwarf** survives through
> **HP/lvl +1, free heavy armor (armor-born) and Stout on the Fortitude line** — the soak wall that
> holds a line and shrugs the poison, disease, bleed and stun that nothing else answers; its cost is
> DEX −1, INT −2, Stealth −2 and **no guard on Will**, so it can still be feared or charmed off its
> feet. **Orc** shrugs a **flat 10% off all *typed* (non-physical) damage** —
> elements, poison, necrotic, magic — but takes **physical in full**, and kills through **STR +3 +
> Berserk** that ramps as it bloodies. Its cost is the **worst saves in the roster** — the only race
> owning none — so it's a **control magnet**: fear/charm/stun it before Berserk snowballs, or it
> runs you over. Percep −2 also means it walks into ambushes the Dwarf spots. Note Thick hide is a
> *scaling* defense — near-dead weight in the physical early game, increasingly relevant as the
> elemental/caster/undead bands deepen (matching the "resists start mattering" curve, [Depth bands](MOBS.md#depth-bands)).
> The two now sit **level on raw HP** (both HP/lvl +1, CON +1) and split on *how* they refuse to die:
> the Dwarf through armor and the Fortitude line, the Orc through typed mitigation and killing faster.
> That's the split working as intended — Dwarf outlasts, Orc out-hits.
>
> **Why the Dwarf's durability sits in `HP/lvl` and not in CON.** `CONmod` is added to Health **once**,
> while `raceHP` multiplies by level ([Resources](STATS.md#resources--three-first-class-pools)) — so across thirty levels a single
> point of `HP/lvl` is worth about thirty times what a point of race CON is. Putting the Dwarf's
> tankiness in
> **HP/lvl, armor-born and Stout** rather than in CON also stops it compounding with gear, since CON is
> the universal secondary line every class can chase ([Smart loot](EQUIPMENT.md#smart-loot--class-aware-rolls-a-soft-bias-not-a-filter)) and `HP/lvl` is
> something no item can grant. Same tank, shaped instead of flat.
>
> *(Balance-pass flags: the Orc **10% / 25% magnitudes** and whether **Berserk** wants
> a counterweight (physical, the bulk of front-line threat, is unmitigated). And to be explicit: the
> Dwarf's dropped poison-**resist** / blind-immunity are **intentional, not gaps to fill** — **Stout**
> gives it a strong Fortitude *save* vs poison, which is the answer the design wants; hard-countering a
> whole damage type is a design
> smell, so poison stays a universal save-and-antidote threat. Tracked in [Open questions & deferred work](PLAN.md#open-questions--deferred-work)-C.)*

> **Anti-synergy is the point — and the balance pass's job is not to flatten it.** Every one of the 30
> combos is legal ([Decisions](#decisions)), and the matrix deliberately makes some of them harder than others.
> A race whose penalty lands on a class's **primary** is a challenge run; a race whose penalty lands on
> a stat that class was dumping anyway is nearly free. That is a *design output*, not drift — so a
> proposal to even out the spread is a regression to argue down, not a fix.
>
> **The bound is roughly two classes per race**, which the composition rules above enforce:
>
> | | Human | Elf | Halfling | Dwarf | Orc |
> |---|:--:|:--:|:--:|:--:|:--:|
> | **Rough for** | 0 | 2 | ~2.5 | ~2.5 | ~1.5 |
> | | — | Warrior · Paladin | Warrior · Paladin · *(Priest via WIS −1)* | Mage · Ranger · *(Rogue via Stealth −2)* | Mage |
>
> **The magnitudes are uneven by primary stat, and that is the second half of the same design.** A race
> penalty runs to **−3 on STR**, **−2 on INT**, and only **−1 on DEX and WIS** — so a Warrior or Paladin
> faces roughly three times the headwind a Rogue or Ranger does from the worst race for it, and the
> **Priest** faces the least of anyone. That falls out of the composition rules rather than being chosen
> class by class: STR is the stat the two small-folk races both dump to pay for what they are, while WIS
> is the stat no race can dump far without violating the INT/WIS rule. It is worth recording rather than
> re-derived in the balance pass, because the obvious "fix" — flattening it — would cost the Elf and the
> Halfling the −3 that *is* their frailty.
>
> **Three things keep "hard" from becoming "unplayable."** The **re-roll is free**, so a race penalty on
> your primary is something you roll against rather than accept — an Orc Mage chases INT to 15 where an
> Elf reaches 20, which is a real gap and not a wall. **Gear closes most of it**, since a race mod is
> ~10% of an endgame score ([Scale & modifier](STATS.md#scale--modifier)). And **every class can finish the game alone**
> regardless of race ([ABILITIES.md](ABILITIES.md)) — that guarantee lives in the kits and is not
> negotiable against this table.
>
> **The one thing to actually watch** is a penalty that lands on a *gate* rather than a magnitude: the
> Dwarf and Orc's **Stealth** against the Rogue, whose four biggest rows are hard-gated on `unseen`
> ([Rogue](ABILITIES.md#rogue--stealth-burst--escape)). Magnitudes scale down gracefully; gates do not.

### Classes
`HP/lvl`, `MP/lvl`, `SP/lvl` are the three per-level **growth rates** (one per pool); each pool then
adds a **universal stat term** on top — **HP←CON · MP←INT+WIS/2 · SP←DEX+STR/2** (
[Resources](STATS.md#resources--three-first-class-pools)). Class identity lives in the *growth rates*. Stealth/Perc are class growth leans. Each class's identity per [The race×class matrix](STATS.md#the-raceclass-matrix); the
`Weapons` column is the main-hand/off-hand loadout — full detail (and the weapon-set swap) in
[Loadout](EQUIPMENT.md#loadout--main-hand--off-hand-per-class)–[Weapon-set swap](EQUIPMENT.md#weapon-set-swap--a-primary-and-a-backup-set). Armor windows (cloth/leather casters · leather/mail
skirmishers · scale/plate heavies) are in [Armor system](EQUIPMENT.md#armor-system--the-two-path-defense), whose material *tiers* are cosmetic ([Material tiers](EQUIPMENT.md#material-tiers--cosmetic-sprite-ladders)) — whose two ends are
canonized as the **twelve builds** (light/offense · heavy/defense per class) in
[The twelve builds](EQUIPMENT.md#the-twelve-builds--canonical-names-for-the-two-ends).

| Class | Primary / Secondary | HP/lvl | MP/lvl | SP/lvl | Weapons | Stealth | Percep | Identity (short) |
|-------|-------|:--:|:--:|:--:|---------|:--:|:--:|---------------|
| **Warrior** | STR / DEX | +6 | +1† | +5 | All melee; 1H+shield / 2H | −1 | 0 | Weapon mastery (accuracy for heavy weapons; no extra hits) |
| **Mage** | INT / WIS | +2 | +6 | +1† | Wand+shield / 2H staff | +1 | +1 | Full arcane; best with arcane implements; fragile |
| **Priest** | WIS / INT | +3 | +6 | +2† | Tome+shield / 2H grand tome (no melee) | 0 | +1 | Full divine; heal/buff/cure |
| **Rogue** | DEX / STR | +4 | +2† | +4 | Finesse; shield / dual-wield / thrown | +3 | +3 | Sneak attack while unseen |
| **Ranger** | DEX / INT‡ | +4 | +3‡ | +4 | Bow **and** crossbow, each + Arrows off-hand — **no melee, no shield** | +2 | +2 | Ranged specialist; nature magic |
| **Paladin** | STR / WIS‡ | +5 | +3‡ | +4 | Blunt/axe; 1H+shield / 2H | −2 | 0 | Radiant smite vs Undead/Demon |

> **Growth-rate values are starting points (balance pass).** The `/lvl` numbers set each pool's
> class shape — full casters take the high MP/lvl (+6), half-casters half (+3‡), and a small
> non-caster MP pool for Warrior and Rogue (+1/+2†); SP/lvl mirrors it inverted (martials high,
> casters low). Actual magnitudes, plus each class's **own damage / resource-cost pass**, are tuned
> later ([Next steps](#next-steps), [Resources](STATS.md#resources--three-first-class-pools)).
>
> **Growth answers "how much does this kit spend?"; gear answers "how big is the pool?"** These rates
> are set from **kit demand** — the Warrior's `SP +5` is nine Stamina abilities including a channel;
> the Ranger's `+4` is three shots and some running — and they are *not* the lever for the
> **[target pool orderings](STATS.md#resources--three-first-class-pools)**, which gear delivers once it dominates. Do not read this column as a
> ranking of pool size: a class can spend heavily from a shallow pool, and the Warrior does exactly
> that. **The one case where growth *is* the ranking** is a pool a class draws nothing into from its
> stats — Mage/Priest Stamina, Warrior/Rogue Mana — where gear contributes zero and the `/lvl` rate is
> the entire pool ([Resources](STATS.md#resources--three-first-class-pools)).

> **Primary / Secondary stats.** Every class has a **primary** stat (its defining stat) and a
> **secondary** it also leans on. Gear rolls a **primary** stat line and (at rare+) a **secondary
> line = the class's secondary stat *or* CON** — armor's build dimension (
> [Armor system](EQUIPMENT.md#armor-system--the-two-path-defense)/[Smart loot](EQUIPMENT.md#smart-loot--class-aware-rolls-a-soft-bias-not-a-filter)). **CON is no class's primary/secondary** — it's the *universal* survivability option on
> that secondary line, so any class can still gear HP. **‡ Half-casters (Ranger/Paladin):** their
> **secondary *is* their casting stat** (INT/WIS), which is why they take the **same** MP/lvl growth,
> sitting between the non-casters and the full casters (+3 against +6, [Classes](#classes)) — enough to cast,
> deliberately short of a full caster ([The race×class matrix](STATS.md#the-raceclass-matrix)); every other class's secondary is a
> non-casting support stat.
>
> **Equal growth, unequal pools — and that is deliberate.** Mana weights **INT at twice WIS**
> ([Resources](STATS.md#resources--three-first-class-pools)), so of the two half-casters the **Ranger** (INT) converts gear into Mana at
> twice the rate of the **Paladin** (WIS) and ends up with the deeper pool despite identical growth.
> That is not a defect to patch with a growth bump: it falls out of the stat design, it holds at any
> coefficient, and it is the intended order ([Resources](STATS.md#resources--three-first-class-pools)). The Paladin's compensation is a
> **larger HP pool** (+5 against the Ranger's +4) and heavy armor, not more Mana.

> **† A pool no gear can reach — growth is the whole of it.** Four cells are marked: **Warrior and Rogue
> Mana**, and **Mage and Priest Stamina**. In each case the class invests **nothing** in the two stats
> that feed that pool ([Resources](STATS.md#resources--three-first-class-pools)) — Warrior/Rogue hold no INT or WIS, Mage/Priest hold no DEX or
> STR — so the stat contribution is **zero**, gear can neither deepen nor differentiate them, and the
> `/lvl` rate *is* the pool. These four numbers are therefore the only growth rates that directly set a
> pool's size rather than describing its spend, and each is fixed purely by **kit demand**. It is also
> why these pairs sit together at the bottom of their orderings without being identical.
>
> **The Mana half (Warrior & Rogue).** Neither is Stamina-only — each has a **small MP pool** (Warrior
> stances: Bulwark/Taunt/Unstoppable — [Warrior](ABILITIES.md#warrior--the-attrition-engine); Rogue shadow tricks), so every class runs on
> HP/MP/SP, just weighted differently. They take the **lowest MP/lvl growth** (Warrior +1, Rogue +2), and
> the Rogue's is higher because it has five shadow tools to the Warrior's three stances; the pair sit at
> the bottom of the Mana ordering without being identical. A small flat pool for stances/tricks, and both
> kits stay **Stamina-weighted** (few moves cost MP). Exact size, plus the per-class cost pass, is a
> **balance-pass** call — kept small so it gates a few moves per fight, never approaching a caster's reserve.
>
> **The Stamina half (Mage & Priest).** Neither spends Stamina on anything: **no ability in either kit
> costs SP** ([Mage](ABILITIES.md#mage--elemental-artillery--control)/[Priest](ABILITIES.md#priest--healing-wards--radiant-judgment)), so the pool buys **sprinting and nothing else**. Kit demand is
> therefore near-zero for both, which is why they take the two lowest SP/lvl rates and sit at the bottom
> of the Stamina ordering. The Priest's +2 against the Mage's +1 is the whole of the difference in how
> often either can run — and it is the only reason the Priest gets around a floor faster than the class
> that owns a teleport ([Role budget](#role-budget--the-balancing-guide)).

#### Role budget — the balancing guide

The target **role weights** each class is tuned toward, on a **1–5** scale across four axes. This
is the yardstick for the ability kits ([ABILITIES.md](ABILITIES.md)) and the [class growth numbers](#classes):
a class's abilities, damage, and durability should add up to *this* shape.

> **These are emphasis, not capability — and never a floor.** A score says *where a class's design
> budget goes*, so Rogue Defense 1 means "author no wards, heals or mitigation for it," **not** "the
> Rogue dies easily." **Every class can finish the game alone** ([ABILITIES.md](ABILITIES.md)) — that
> guarantee lives in the kits and is not negotiable against this table, which only decides *which
> tools* each class solos with. Read a low axis as an instruction to the author, never as a hole in
> the character.

The axes:

- **Damage** — raw offensive output (single-target + AoE).
- **Defense** — durability: HP, armor, wards, self-heal, damage mitigation.
- **Mobility** — **positional freedom**: repositioning, gap-close / escape, tempo (Haste), the range
  you fight at by default, and how often your Stamina lets you sprint ([Resources](STATS.md#resources--three-first-class-pools)).
- **Utility** — control, buffs / debuffs, cleanses, summons, information, non-combat tools.

| Class | Damage | Defense | Mobility | Utility | Σ | Reads as |
|-------|:--:|:--:|:--:|:--:|:--:|---|
| **Warrior** | 4 | 4 | 2 | 2 | 12 | Hits hard, takes hits. No footwork, few tricks |
| **Paladin** | 3 | **5** | **1** | 3 | 12 | The wall — never author movement for it |
| **Rogue** | **5** | **1** | **5** | **1** | 12 | Burst and escape, *nothing else* |
| **Ranger** | 3 | 2 | 3 | 4 | 12 | The control specialist that fights at range, and is fragile for it |
| **Mage** | **5** | **1** | 2 | 4 | 12 | Artillery and answers, on a body that must never be hit |
| **Priest** | 2 | 4 | **1** | **5** | 12 | The recovery class, and the slowest killer in the game |

> **Parity by design (Σ = 12).** Every class spends the **same total budget (12)** — no class is
> flatly stronger; identity is the *distribution*, not the sum. This mirrors the **net-zero stat
> parity** used for races ([Races](#races)): shape, not total, defines the class. Practical rule for the kit
> passes: an ability that would push a class *above* its axis weight (e.g. giving the Mage real
> Defense, or the Rogue heavy Utility) is spending budget it doesn't have — trade it against
> another axis or leave it out. Values are rough and tunable; the parity convention is the fixed part.
>
> **Twelve is the neutral point, and that is why it is the total.** Four axes on a 1–5 scale put the
> midpoint at exactly 4 × 3 = 12, so every point a class spends *above* 3 is paid for by a point *below*
> it — a true trade rather than a discount. It also keeps the whole scale usable: across the 24 cells
> above, the values 1–5 appear **5 / 5 / 4 / 5 / 5** times. A higher total pushes the mean up and strands
> the bottom of the scale (at Σ=15 the mean is 3.75, no class can score 1 at all without carrying two
> 5s, and 21 of 24 cells would sit at 3–5), which turns a five-point scale into a three-point one and
> makes "this class does not do X" unsayable.
>
> **Each axis has an owner, and that is the point of the shape.** **Defense 5 — Paladin. Mobility 5 —
> Rogue. Utility 5 — Priest.** Only **Damage** doubles up, on the Rogue and the Mage, which is the
> correct pairing: they are the two glass cannons, separated by shape (conditional single-target burst
> against typed ranged breadth) rather than by score. If a second class ever wants a 5 on Defense,
> Mobility or Utility, that is a design regression to argue down, not a number to raise.
>
> **Score it against the whole kit — all 15 slots plus the passives.** Every ability a class learns is
> castable from the **ability screen** ([HUD & screens](UI.md#hud--screens)); the five bindable buttons are **hotkeys**, so
> they decide what a class presses without opening a menu, not what it can do
> ([ABILITIES.md](ABILITIES.md) loadout callout). There is therefore no power that "can't reach the bar,"
> and no budget refunded by leaving an ability unbound — a deliberate choice, since pricing breadth as if
> only five abilities were reachable would make menu-diving the optimal way to play. What actually bounds
> a kit is **what it can afford and what is off cooldown**, which is where an overshooting axis gets
> corrected: the levers are **MP/SP costs and cooldown tiers**. The Paladin's Defense 5 and the Priest's
> Utility 5 are real because the abilities exist and are reachable — what stops either class holding all
> of it at once is its Mana. **The five slots are a separate question**, answered in kit authoring rather
> than here: a class whose rotation won't fit gets its rows **grouped onto one button**
> ([Ability groups](ABILITIES.md#ability-groups--several-kit-slots-one-hotkey)), which cuts taps and changes no score.
>
> **But not every axis scores on kit alone — so not every axis is corrected from the same doc.** Two of
> the four count structural terms as well, which means a drifting score sometimes has its lever in another
> file. Stating the basis per axis is what keeps the yardstick checkable:
>
> | Axis | What it scores | What it deliberately doesn't | Where the lever lives |
> |---|---|---|---|
> | **Damage** | kit rows — per-hit size, AoE shape, type breadth, damage multipliers | weapon dice (universal), the Stealth *skill* (already scored as the Rogue's crit condition) | [ABILITIES.md](ABILITIES.md) — costs & cooldown tiers |
> | **Defense** | kit rows (wards, heals, mitigation) **+ `HP/lvl` + the armor window** | — | ABILITIES for the kit rows; **[Classes](#classes)** for `HP/lvl`; **[Armor system](EQUIPMENT.md#armor-system--the-two-path-defense)** for the window |
> | **Mobility** | movement abilities, Haste, **the range you fight at**, **sprint capacity (the SP *pool*)** | the *enemy's* immobility — that is control, and it scores under Utility | ABILITIES for the abilities; **[Loadout](EQUIPMENT.md#loadout--main-hand--off-hand-per-class)** for default range; the SP pool for sprint |
> | **Utility** | control, buffs/debuffs, cleanses, summons, information, kit-granted non-combat tools | Stealth/Perception *values* — matrix growth, not kit, and scored on whichever axis the kit spends them on | ABILITIES — costs & cooldown tiers |
>
> **No term scores on two axes.** This is the general form of a rule the kits already apply case by case:
> the Rogue's Cloak of Shadows is a crit enabler and is *not* also counted as an escape, and its Stealth
> is the Sneak Attack condition and is *not* also counted as Utility, because letting one slot fund two
> axes would make Σ=12 meaningless ([Rogue](ABILITIES.md#rogue--stealth-burst--escape)).
>
> **The Warrior is the case this table exists for.** Its **Defense 4** is two kit rows plus the roster's
> best HP and the heaviest armor window, so costs and cooldown tiers — the levers named above — cannot
> reach most of it. The knobs are `HP/lvl` and the armor window, in two other docs, and a **Dwarf**
> Warrior compounds both ([Races](#races)).
>
> **The kits are audited against this table.** Each class in [ABILITIES.md](ABILITIES.md) closes with a
> **Budget note** recording where its kit sits on the four axes and which lever the balance pass
> should pull if it drifts — so the yardstick is checkable per class rather than asserted once here.
> Several axes were bought straight out of it: the Mage has **no damage-absorbing ward** (Defense 1
> funds control and escape instead), the Paladin has **no gap-closer and no escape whatsoever**
> (Mobility 1 buys reach — a thrown strike — rather than a dash), and the Ranger has **no shield and no
> melee set** (Defense 2 pays for the Utility 4 control suite).
>
> **Mobility means your own positional freedom, not stopping other things.** Control — roots, slows,
> snares — is scored under **Utility**, where the axis definition puts it, even when its *effect* is
> that nothing catches you. What Mobility *does* count, beyond movement abilities, is **the range you
> fight at** and **how often you can sprint** — which is what makes all six scores derivable from one
> rule rather than case-by-case:
>
> | Class | Movement abilities | Default range | Sprint capacity | Mobility |
> |---|---|---|---|:--:|
> | **Rogue** | three disappearances + a Haste spike | melee | **high** | **5** |
> | **Ranger** | none | **ranged, always** | **high** | 3 |
> | **Warrior** | Charge, and Haste at the capstone | melee | mid | 2 |
> | **Mage** | Blink → Teleport, both on long timers | ranged | **lowest** | 2 |
> | **Paladin** | none | melee | mid | **1** |
> | **Priest** | none | ranged | low | **1** |
>
> **Sprint capacity is the SP *pool*, not the `SP/lvl` column in [Classes](#classes)** — the two do not rank the
> same way, because the pool's stat term is DEX-weighted and puts the **DEX-primary** classes (Rogue,
> Ranger) ahead of the STR-primary Warrior despite its higher growth ([Resources](STATS.md#resources--three-first-class-pools)).
>
> Three rows are worth reading twice. The **Rogue** leads the next class by two full points, which is
> what sole ownership of an axis should look like. The **Warrior** sits level with the **Mage** by two
> different routes: the Warrior owns real movement — a gap-closer *and* a Haste capstone — but must
> still close to fight and does not out-sprint the skirmishers; the Mage owns the game's only
> long-range teleport but rations it to a `cd:long` timer on the smallest Stamina pool in the game.
> Both are ways of being *nearly* stuck. And the **Ranger** scores above both while owning no
> reposition at all, because it is the one class **never obliged to close** — the freedom is in the
> range, not in a button.

### How they combine
Final value = **race + class** (+ stat mod + per-level growth). Examples at a glance:
- **Orc Warrior** — STR +3 (race) on Warrior's +6 HP/lvl & +5 Stam, with **Berserk** turning the
  Warrior's no-heal attrition bargain into a ramp: the beefy front-line brute that hits hardest when
  it is nearly dead. Stealth −2 (race −1 + class −1): forget sneaking. Owns no save, so the answer to
  it is control, not damage.
- **Halfling Rogue** — DEX +3 (race) + Rogue: Stealth **+6** (race +3 + class +3) → the
  archetypal sneak-attacker; glass-nimble (CON −2 & HP/lvl −1 on Rogue's +4) — hits from the
  dark, can't take a hit back. **STR −3 means it carries almost nothing**, so the loot it hauls out is
  a real decision, and **Fortune** means the loot it does find rolls a shade richer.
- **Dwarf Priest** — WIS +1 (race) + Priest: a durable healer (HP/lvl +1, armor-born, **Stout**) whose
  high WIS already gives solid Will on its own — hard to knock off its heals from either direction,
  since Stout covers the Fortitude line and its Priest WIS covers Will. Pays with INT −2, and the
  Priest's Mana leans on INT at twice the weight of WIS ([Resources](STATS.md#resources--three-first-class-pools)) — so it heals
  through more and casts less often.
- **Elf Mage** — INT **+3** (race) + full arcane: top spell power *and* the roster's deepest Mana pool,
  but STR −3 / CON −2 plus the Mage's
  rock-bottom +2 HP/lvl ([Classes](#classes)) make it glass. Fey-minded shrugs the charm/confusion/fear that would
  break a cast, and see-invisible helps vs ghosts — but it still dies to raw damage, its real check.
- **Human anything** — no dump stat, no lean anywhere, and **two** perks that cover opposite ends of
  the run: the fast-learner XP edge early, **+1 to every save** late. The true baseline — never the
  best answer to a floor, never without one either.

> **Race INT quietly moves three headline budget scores.** Mana weights **INT at twice WIS for everyone**
> ([Resources](STATS.md#resources--three-first-class-pools)) — the formula is universal, not per class — so the two WIS-casters convert
> their *own* casting stat into pool at half rate. An **Elf Paladin** (INT +3, WIS +1) therefore carries
> a materially deeper Mana pool than a **Dwarf Paladin** (INT −2, WIS +1) — the race term alone runs from
> **+3.5 to −1.5** — despite INT doing nothing for
> a Paladin's spell power. That matters more than it looks: the Paladin's **Defense 5**, the Priest's
> **Utility 5** and the Ranger's **Utility 4** ([Role budget](#role-budget--the-balancing-guide)) are all gated by Mana and
> nothing else ([ABILITIES.md](ABILITIES.md)) — the Ranger belongs on that list because every one of its
> four control sources, plus its ward, its heal, its imbue and its companion, is an `MP` row. So race INT
> is a back-door lever on three headline scores, two of them the axes the roster's ownership rests on. It
> is the sharpest case of the matrix making some combos stronger than others, and like the rest it is
> intended flavor — but it belongs in the balance pass's field of view rather than being discovered there.
>
> **The two half-casters spend almost the same and fail differently.** Their splits are one row apart —
> the Paladin runs **9 `MP` / 3 `SP` / 3 passives**, the Ranger **8 `MP` / 4 `SP` / 3 passives**, the
> difference being Marked Shot moving the mark onto the bow ([Ranger](ABILITIES.md#ranger--ranged-control--the-wild)).
> The Paladin's shallower pool makes
> it the more *sensitive* to a race INT swing, while the Ranger has the thinner **floor** once the pool
> empties: a dry Paladin still has Smite, Rebuke, plate and the roster's second-best HP, where a dry
> Ranger has its shots and a Kill Zone with nothing pinned. Sensitivity and consequence point at
> different classes, and the balance pass needs both — though note the Ranger's floor is **shots that
> still mark**, since Marked Shot carries the debuff on an `SP` row that a dry pool cannot switch off.

> **The XP edge compounds against the depth curve.** `mlvl(depth)` pegs a floor's threats to the clvl a
> player is *expected* to have reached ([Character leveling](PROGRESSION.md#character-leveling)), so a Human that levels
> faster is running slightly **ahead of the curve the floor was tuned to** — the perk is a small power
> gain, not only a convenience. It is worth most to the two kits that assemble slowest: the **Paladin**,
> which crosses all of Band I with no AoE at all, and the **Priest**, whose first passive lands at clvl
> 14 ([ABILITIES.md](ABILITIES.md)). Fold that into the Human balance-pass watch above rather than
> tuning the XP magnitude against the flat statline alone.

> **No race×class restrictions** ([Decisions](#decisions)). Every one of the 30 combos is legal; the matrix makes
> some obviously stronger than others, which is the intended flavor, not a wall.

---

## Player sprite-role map

The in-map player avatar for each class. Every figure is a DawnLike `Commissions/` sheet —
**64×64 = a 4×4 grid of 16×16 cells = 4 facings × 4 walk-frames** (verified against the alpha:
rows 1/2 are mirror-image side profiles, rows 0/3 share the front/back silhouette). The exact
facing/frame row-order — and whether a class needs a separate `Clothes Back` (the `Warrior` ships
one) — is pinned at Godot **atlas-import** time, the same deferral
[DAWNLIKE.md](DAWNLIKE.md#the-dawnlike-working-space) applies to cell indices. Files are split
one PNG per cell, `{Class}_{class}-{n|s|e|w}[_0|_1|2|3].png`, 16 per class. Upstream ships six —
**Engineer, Mage, Paladin, Rogue, Template, Warrior**, all in `named/` — and **no Priest and no
Ranger**. Ranger borrows `Engineer`; the Priest is built, and its 16 cells are in `generated/` with
`origin=edit` rows, like every other sprite we authored. What is *not* carried is the layered authoring
art (the `.ase` files and the `{Class} Clothes.png` layers); those live only in
`original/DawnLike_181/Commissions/` in the DawnLikeAtlas clone
([Re-sourcing the upstream art](DAWNLIKE.md#re-sourcing-the-upstream-art--rare-and-from-two-places)), and in the end the Priest did not need them.

### The Priest figure — how it is built

**Done.** `edits.js` authors all 16 cells from the `Mage`, and it needed no new tooling beyond one
generalisation and one new op. The figure is a **black cassock with a white collar and hem and a gold
pectoral cross**, over `Template`'s bare head. Three findings shaped it, and none is obvious from
looking at the sprites:

- **The Mage cannot be recoloured into a second figure.** Its face is an **undrawn black void** inside
  the cowl, so a recolor-only Priest is the same silhouette in a different colour, with no face in
  either. Something had to replace the head — which is what makes this an edit and not a spec row.
- **`Template` is the donor, and it lines up exactly.** It is the one `Commissions` sheet no class
  claims, and it draws a bare face-on head in the **same eight rows and the same columns** as the
  Mage's cowl, in every facing. So the swap is rect-for-rect with no rescaling and no seam. The head
  band is rows `dy`–`dy+7` where `dy` is 0 in frames `_0`/`2` and 1 in `_1`/`3` — on **both** sheets,
  so one offset covers the walk bob. Only the column span varies, and only by facing: **four rects for
  sixteen cells.** The clear is wider than the graft in profile, because the Mage's hood is drawn with
  a peak trailing behind the head that a bare head has no counterpart for.
- **Black is the only robe colour that works.** DB16 holds five warm tones; a brown or russet cassock
  wants four of them and a face needs three, so a warm robe and a skin-toned head cannot coexist in
  this palette — grafting a face onto a russet robe flattens the whole head into one tone. Black is
  drawn entirely from the greys, which leaves the entire warm run free for skin. It also means the
  Mage's `#dfefd7` — already at the shoulders and as a band across the feet — becomes **clerical white
  for free**, simply by being left out of the repaint. That trim is what keeps the figure legible once
  the robe goes dark; checked against `#140c1c`, `#452434`, `#4d494d` and `#757161` grounds.

**The cross is grown, not measured.** The Mage already holds a red tome at chest height — and it sits
somewhere different in each of the sixteen cells, because it swings with the walk. So `edits.js` gained
a `cross` op that grows a Latin cross out of whatever pixels carry the tome's colour: stem one pixel
past each end, arms one pixel out from the top row's shoulders. It self-aligns, so no cell needs
measuring and the cross cannot drift out of register with the arm holding it. It also gets the views
right for free — the arms only appear where the tome is at least two pixels wide, which is the front
views, so in profile the cross stays a bar seen edge-on, and from behind, where there is no tome at
all, nothing is drawn. The op works in the colour it finds; the `repaint` that follows turns it gold,
which keeps geometry and colour in separate steps.

**Two pipeline changes it required**, both of which stand on their own:

- **Ops now run geometry-first** — `clear`, `despeckle`, `graft`, `cross`, then colour (`fill`,
  `repaint`, `checker`), then `draw`. `graft` used to run last, which meant a grafted head could not be
  repainted by the pass that repaints the body under it. No previous edit combined the two, and all
  nine earlier outputs are byte-identical after the reorder.
- **`graft` appends palette entries** instead of throwing when a source colour is missing from the
  destination. `#d3aa9a` — Template's light skin — is not in the Mage's palette, and rejecting it was
  never the right guard: DB16-membership is, and `verify` already enforces that on the output.

Two constraints from the original plan still hold and should not be "optimised" away:

- **All figure sprites are palette-indexed (colortype 3) and DB16-only**, like the item sheets, so
  `recolor` applies unchanged and `verify` can prove the result.
- **Grafts key on colour, never on palette index.** Each cell has its own `PLTE` ordering — Template's
  hair is index 3 in `-s_0` and index 7 in `-s_1` — so index-based copying scrambles it.

> **Retuning the costume is cheap.** The cassock ramp and the cross colour are one `CASSOCK` map in
> `edits.js`; changing a shade is a one-line edit and a re-run. The shape decisions — hood removed, hair
> kept, cross grown from the tome — are the parts that cost anything to revisit.

> **The `* Clothes` file is an authoring layer, not a runtime gear system.** Each class ships a
> `{Class} Clothes.png` holding **only that class's one outfit** (the robe/armor, same 4×4 layout),
> to composite with the base body into the finished figure. There is **one clothing design per
> class** — *not* an armor ladder — so **equipped gear is never painted onto the in-map sprite**;
> the avatar shows **class only** (no gear, no race). Gear reads through its inventory item sprite +
> stats + HUD ([EQUIPMENT.md](EQUIPMENT.md)). The split is an authoring convenience upstream used and
> we do not: the Priest was built by editing the **composed** cells, so the layers were never needed.

| Class | Figure | Treatment |
|-------|--------|-----------|
| **Warrior** | `Warrior` | as-is — the only class with a separate `Clothes Back` layer upstream |
| **Mage** | `Mage` | as-is |
| **Paladin** | `Paladin` | as-is |
| **Rogue** | `Rogue` | as-is |
| **Ranger** | `Engineer` | **as-is** (the Engineer figure stands in) |
| **Priest** | `Priest` — built from `Mage` + `Template` | **edit** ([above](#the-priest-figure--how-it-is-built)) |

The Priest's body carries no weapon, and neither does any other figure: the tome/shield ride the gear
layer ([Loadout](EQUIPMENT.md#loadout--main-hand--off-hand-per-class)) and are never painted on the avatar. The one
exception is the Mage's held tome, which the Priest reuses as the anchor its pectoral cross grows from.

**Ranger note.** `Engineer` reads as a tinkerer/gadgeteer, not an archer; **accepted as-is** for
now (a true stand-in). A later earth-tone/quiver recolor is a possible follow-up — explicitly not
done in this pass.

**Facing is cosmetic.** The directional walk-cycle turns the sprite to its last movement
direction for flavor only; it does **not** give the player a mechanical facing — combat stays
aim-on-use / facing-agnostic ([COMBAT.md](COMBAT.md#targeting-range--line-of-sight)).

---

## Next steps
1. ~~**Abilities** — the per-class Mana/Stamina button lists~~ — **done.** Six curated kits, 15 slots
   each, every ability carrying a cost and a gate ([ABILITIES.md](ABILITIES.md)) — and (like the stat
   overhaul) **diverging from Umoria** rather than copying its spell tables. Each kit is audited
   against its [role budget](#role-budget--the-balancing-guide) and against what the other five own
   ([Class exclusivity](ABILITIES.md#class-exclusivity--what-each-class-alone-owns)).
2. ~~**Priest reskin**~~ — **done.** All 16 cells are authored by `edits.js` and bound `as-is`
   ([how it is built](#the-priest-figure--how-it-is-built)); the other five figures are stamped as-is. The whole
   [sprite-role map](#player-sprite-role-map) is closed, and with it the project's last drawing task.
3. Tune the [race](#races) and [class](#classes) numbers in the **balance pass** once playable.
   *(A first parity pass is done — race stat mods net to 0, [Races](#races); magnitudes still open.)*

## References
- [PLAN.md](PLAN.md) · [COMBAT.md](COMBAT.md) (combat vocabulary) · [MOBS.md](MOBS.md) (bestiary) · [DAWNLIKE.md](DAWNLIKE.md) (art inventory)
- [STATS.md](STATS.md) — the stats/resources/combat system these races & classes plug into
  (6 stats: STR/DEX/CON/INT/WIS + CHR, the creation-only economy stat)
- [The Moria Manual](https://gmoria.nongnu.org/moria.html) — Umoria races/classes reference
