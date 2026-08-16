# Neomoria — Stats, Resources & Combat (system design)

A ground-up overhaul of Moria's character system, designed to **tie directly into the
gameplay loop**: every stat has a job you feel each turn. Keeps what we liked from Moria
(the stat lineage, Stealth, Perception, the race×class modifier matrix); discards the rest
(the `18/100` scale, the sprawling 1–10 skill grid, race hit-dice, XP penalties, and
race×class restrictions).

Designed against the shared combat vocabulary in [COMBAT.md](COMBAT.md) (damage types,
resistances, statuses, saves, behaviors) and the locked roster in
[RACES-CLASSES.md](RACES-CLASSES.md).

> **Numbers are a tunable starting point, not final.** Formulas below use placeholder
> coefficients (marked `k`, `coef`, `factor`) to be set in the balance pass once the game is
> playable. This doc fixes the *system shape*, not the balance.

---

## What changed from Moria

| Kept | Cut / replaced |
|------|----------------|
| Core stat lineage (STR/DEX/CON/INT/WIS) **+ Charisma** ([The six stats](#the-six-stats)) | Moria's Charisma haggling minutiae → refocused as a clean **economy stat** |
| Stealth & Perception as real skills | The 1–10 skill grid (disarm/device/search/bows/throw/save) → folded into stats & saves |
| Race×class modifier matrix | `18/100` percentile scale → clean linear + modifier |
| Stat-driven combat | Race hit-dice → linear HP; race/class XP penalties → dropped; race×class restrictions → dropped (any race, any class) |

---

## Scale & modifier

- **Stat score:** clean linear, ~**1–30**. Creation range ≈ **6–17**; scores climb from there only
  through **equipped gear** (no permanent stat gains — [Item power](EQUIPMENT.md#item-power--quality--item-level)). There is no
  defined "max" to chase — where a score lands is an emergent consequence of race/class/build/gear.
- **Creation: a fixed 60-point roll, re-rollable without limit.** Character creation distributes
  **exactly 60 points** across the six stats, each landing in the **6–17** band, and you may
  **re-roll as many times as you like** before committing — the Umoria convention, kept. There is
  **no point allocation**: you choose a *roll*, not a spend. **Race modifiers apply on top** of the
  accepted roll ([The race×class matrix](RACES-CLASSES.md#the-raceclass-matrix-rough-values)), which is why race mods are
  held to a net of zero — that convention is what keeps every race on the same 60.
  *(Numbers are ballpark; the creation *system* is fixed.)*

  > **The fixed total is what makes re-rolling interesting.** Because the pool doesn't vary, a
  > re-roll is a question of **shape, never of size**: a high primary always means something else is
  > low. That is the tradeoff the screen is for. A *variable* total would not survive unlimited
  > re-rolls — a patient player simply rolls until they see the maximum, so the range would collapse
  > into an impatience tax rather than a stake.
  >
  > **Two consequences the balance pass inherits.** A 6–17 band spans **five modifier points of pure
  > luck**, against roughly **one** from a race mod — so at creation your roll out-swings your race
  > three or four times over. And a bad roll on a class primary is not something the player has to
  > live with, because the re-roll is free — which is why no stat floor or clamp is needed anywhere,
  > and why race modifiers can stay expressive at ±3 without generating an unplayable character.
- **Modifier** (what every formula uses):

  ```
  mod = (stat − 10) / 2      (round down)
  → stat 10 = +0, 14 = +2, 18 = +4, 20 = +5, 6 = −2
  ```

  Gentle by choice: over a ~30-floor descent this keeps item bonuses from exploding. Swap to
  `mod = stat − 10` if we later want stats to swing harder — a knob, not a redesign.

  > **Gear ends up dominating, and that is deliberate.** Deep gear can carry **+10 or more on a
  > single stat line** ([Item power](EQUIPMENT.md#item-power--quality--item-level)), so a score that started at 6–17 finishes the descent
  > in the mid-20s or better. Two things follow. **Creation decides the early game** — the roll and
  > the race mod together are most of your statline through Band I, which is also where most of the
  > clvl ladder is climbed ([Expected clvl at depth](PROGRESSION.md#expected-clvl-at-depth--the-band-anchors)). And **a race stat mod is a
  > *starting* differentiator, not a run-long one** — roughly one modifier point, which is a real
  > slice of a creation score and ~10% of an endgame one. Race identity that has to survive to dlvl
  > 50 therefore lives in the axes gear cannot reach — `HP/lvl`, intrinsics, Stealth/Perception,
  > infravision, and **CHR** ([Races](RACES-CLASSES.md#races)) — not in the five combat stats.

---

## The six stats

Five **combat** stats (STR/DEX/CON/INT/WIS), each with an **active** (offense/utility) and a
**passive** (defense) hook, plus **Charisma** — the one **non-combat** stat, owning the economy.

| Stat | Active | Passive | Owns this loop moment |
|------|--------|---------|-----------------------|
| **STR** | Damage & accuracy for *heavy* weapons; force doors; power maneuvers | Carry capacity → over it = **Slowed** ([Turn economy](#turn-economy--1-action--1-turn)); feeds **Stamina** (with DEX, [Resources](#resources--three-first-class-pools)) | Big hits; don't overload on loot |
| **DEX** | Accuracy; *finesse/ranged* damage; **crit chance** | **Evasion** (dodge); **Reflex** save; feeds **Stamina** (with STR, [Resources](#resources--three-first-class-pools)) | Hit/miss/dodge — every fight |
| **CON** | — | Max **Health**; HP regen; **Fortitude** save | Staying alive; poison/disease/drain |
| **INT** | *Arcane* spell power; feeds **Mana** (with WIS, [Resources](#resources--three-first-class-pools)); faster identify | — | Arcane damage & utility |
| **WIS** | *Divine* spell power; feeds **Mana** (with INT, [Resources](#resources--three-first-class-pools)) | **Will** save (fear/confuse/charm/gaze/psychic) | Divine casting + mental defense |
| **CHR** | Shop **buy/sell prices**; starting gold; *(later: intimidation / summon potency)* | — | Town economy — how far your gold goes |

> **CHR is creation-only — never rolls on *ordinary* gear.** Unlike the five combat stats (which climb
> through equipped gear, [Scale & modifier](#scale--modifier) / [Item power](EQUIPMENT.md#item-power--quality--item-level)), Charisma is fixed at character creation
> (**race + the roll you accept**, [Scale & modifier](#scale--modifier)) and stays put all run. That's what makes it a real
> tradeoff: keep a roll that seated points in CHR for better prices, or take the roll that stacked
> them in combat stats and get "robbed blind"
> at shops — with no +CHR loot to buy your way out (bar the rare **Unique Crown**, which trades armor
> for CHR — [Uniques & named items](EQUIPMENT.md#uniques--named-items)). The axis is **power-now vs. purchasing-
> power-later**: low CHR is stronger early but leaves gearing to luck-of-the-drop, high CHR is
> a touch weaker early but reliably buys the gear it wants all run and unlocks the Black Market
> ([The Charisma economy](TOWN.md#the-charisma-economy)). CHR staying a live choice **depends on shop stock remaining
> competitive with drops the whole game** ([Stock model](TOWN.md#stock-model--randomized--restocked--depth-scaled)) — that's the guard against CHR
> becoming a dump-stat trap, to be watched in the balance pass. Its concrete effects are now
> designed in [TOWN.md](TOWN.md); the price/gold numbers are the balance pass ([Parked / deferred](#parked--deferred)).
>
> **With a fixed 60-point roll, the tradeoff runs through the roll and through your race — there is no
> allocation to spend.** The pool is fixed, so a roll that seats a high primary has seated it *somewhere
> else's* points, and CHR is the stat most often paying: you can chase a high primary or a high CHR, not
> reliably both. That keeps the axis live without a spend step.
>
> **And it makes CHR the one stat where race is the dominant lever.** Every other race stat mod is
> ~10% of an endgame score once gear lands ([Scale & modifier](#scale--modifier)); **CHR never decays**, because no ordinary
> gear touches it. So a race's CHR line is a run-long economic multiplier that the player cannot buy
> back — the reason the spread runs from the **Halfling's +3 to the Orc's −2**
> ([Races](RACES-CLASSES.md#races)), and the reason *power-now vs purchasing-power-later* reads as much
> like a **race** identity as a build one.

---

## Resources — three first-class pools

| Resource | Max (starting formula) | Governs | Regen cadence |
|----------|------------------------|---------|---------------|
| **Health (HP)** | `base + (classHP + raceHP) × level + CONmod` | Death at 0 | Slow (rest / potions / regen) |
| **Mana (MP)** | `base + (classMP × level) + (INTmod + WISmod/2)` | Spells (INT arcane / WIS divine) **+ non-martial specials** (e.g. Warrior stances) | Medium (rest / restore) |
| **Stamina (SP)** | `base + (classSP × level) + (DEXmod + STRmod/2)` | **Martial active abilities + running** ([Turn economy](#turn-economy--1-action--1-turn)) | **Fast** (a few turns) — a rhythm resource |

- **Every pool = a per-class *growth rate* × level + a *stat term*.** The growth rates
  (`classHP` / `classMP` / `classSP`) are per class — the three `/lvl` columns in
  [Classes](RACES-CLASSES.md#classes) — and carry **class identity**. The **stat terms are
  universal**: **HP ← CON**, **MP ← INT + WIS/2** (mental pair), **SP ← DEX + STR/2** (physical
  pair). Stats scale each pool *on top of* the growth.

  > **`INT + WIS/2` is a contribution *ratio*, not literal arithmetic.** It says the first stat
  > contributes **twice as much** as the second — the actual coefficient in front of it is a
  > balance-pass number and is **not** 1. Read these as weightings; do not compute pool sizes from
  > them and conclude that growth outweighs gear.

- **Gear dominates; growth distinguishes.** The intended calibration is that a character's pools are
  mostly a product of what it has **equipped** ([Stat advancement](PROGRESSION.md#stat-advancement-equipped-gear-only)), with the `/lvl` rates
  separating classes at the margin rather than setting the totals. Setting that coefficient is a
  balance-pass job; the two orderings below are what it has to produce.
- **Pool size and pool *pressure* are different questions.** The `/lvl` rates are set from **kit
  demand** — what a class spends — while the orderings below are about what it *has*. The Warrior is
  the worked example: the roster's highest `SP/lvl` because nearly every ability it owns costs Stamina
  and one of them is a channel, yet only third-deepest in Stamina because the pool double-weights DEX
  and the Warrior is STR-primary. A class can spend heavily out of a shallow pool, and that one does.
- **CON does not feed Stamina — opportunity cost, not a penalty.** SP is physical prowess
  (DEX + STR/2); spend points on CON instead and you buy **HP + Fortitude** ([The six stats](#the-six-stats)). You choose which
  pool your points grow.
- **Casting stat = spell *power*, not pool size.** **INT** (Mage/Ranger) / **WIS** (Priest/Paladin)
  drives spell **damage/healing** ([The six stats](#the-six-stats)); the MP *pool* scales with **INT + WIS/2 for everyone** on
  top of the class MP/lvl growth. So a caster invests its casting stat for power *and* takes the
  high MP/lvl growth for a deep pool — a Priest's WIS feeds MP at half, but its large MP/lvl growth
  carries the pool.
- **Non-casters still have MP — a small pool.** Warrior (+1) and Rogue (+2) take the **lowest MP/lvl
  growth** and invest no INT/WIS, so their MP is a small flat pool for **stances / tricks**
  ([Warrior](ABILITIES.md#warrior--the-attrition-engine)/[Rogue](ABILITIES.md#rogue--stealth-burst--escape)), never a caster's reserve.
- **Stamina** is the fast **exertion** pool: martial buttons (power attack, cleave, shield-bash,
  aimed shot, shove) **and running** — each **sprint** costs SP (one cost per run down a corridor,
  *not* per tile — [Turn economy](#turn-economy--1-action--1-turn)). Fast regen keeps it a per-few-turns cadence, so a sprint leaves you briefly
  *winded*, not drained for long.
- **Which pool an ability costs follows the class's pool** (the cost rule): **martial maneuvers
  cost SP**; **spells** (casters) and **non-martial specials** (Warrior stances, Rogue tricks) **cost
  MP**. An ability costs the resource its class actually runs on, so a cost never draws a pool the
  class lacks ([How abilities tie the systems together](ABILITIES.md#how-abilities-tie-the-systems-together)).
- **Every class has all three pools and leans differently:** Warrior & Rogue = SP-dominant + a small
  MP pool; Mage/Priest = MP-dominant; Ranger/Paladin = balanced SP+MP. Because **running burns SP**
  (per sprint), low-SP casters can only sprint occasionally before they must walk-and-regen, while
  high-SP Rogues/Rangers/Warriors chain sprints across a level — that's the "who gets around quicker"
  difference (it's *how often you can sprint*, not extra turns: a sprint is still 1 tile/turn, [Turn economy](#turn-economy--1-action--1-turn)).
- **Target pool orderings — the shape the balance pass has to hit.** Roughly, not to the point:

  | Pool | Deepest → shallowest |
  |---|---|
  | **Stamina** | **Rogue > Ranger > Warrior > Paladin > Mage = Priest** |
  | **Mana** | **Mage > Priest > Ranger > Paladin > Rogue = Warrior** |

  Most of this falls straight out of the stat design once gear dominates, because each pool
  double-weights one stat: a class whose **primary** is the heavy stat outranks one that holds it as a
  **secondary**, which in turn outranks one holding only the light stat. Three consequences are worth
  stating because they are *not* free:

  - **`=` means "no *gear* contribution," not "identical numbers."** Mage and Priest have neither DEX nor
    STR; Rogue and Warrior have neither INT nor WIS. Smart loot rolls a class's **primary, secondary or
    CON** ([Smart loot](EQUIPMENT.md#smart-loot--class-aware-rolls-a-soft-bias-not-a-filter)), and for those pairs the feeding stats are none of the three — so gear
    contributes **zero**, and they sit together at the bottom of that ordering
    because nothing can lift either of them, not because the two rates match. Each rate is still set by
    **kit demand**: the Rogue's Mana growth exceeds the Warrior's because it has five shadow tools to
    the Warrior's three stances.

    > **But the pool is *not* the `/lvl` rate alone — race is in it, and on these four cells race is the
    > only thing that ever will be.** The stat term is universal and reads **race modifiers**, which are
    > not gear ([Races](RACES-CLASSES.md#races)): `INT + WIS/2` runs from the **Elf's +3.5 to the Orc's −2**,
    > and `DEX + STR/2` from the **Halfling's and Orc's +1.5 to the Elf's −0.5**. Everywhere else in the game a race
    > advantage is a head start that gear washes out; **here it never washes out**, because gear never
    > arrives. That makes these four the sharpest expression of race in the design — and it is
    > **intended**, not a leak to plug: it is why an Elf Warrior wears its stances more freely than an Orc
    > one, and why a Halfling Mage sprints more often than a Dwarf one.
    >
    > **Balance-pass note:** the coefficient in front of `INT + WIS/2` therefore does double duty — it
    > sets pool sizes *and* it sets how large the permanent race gap is on the four pools nothing else
    > can differentiate. Set it knowing that.
  - **`Ranger > Warrior` on Stamina is a constraint on *gear*, not on growth.** The Ranger earns
    `2 × DEX` from its primary line; the Warrior earns `1 × STR` from its primary plus `2 × DEX` from
    its secondary. The Ranger only stays ahead if the **primary stat line rolls more than twice the
    secondary line** ([Item power](EQUIPMENT.md#item-power--quality--item-level)). If the gear pass ever narrows that gap, this ordering
    inverts and no growth rate will save it.
  - **`Ranger > Paladin` on Mana is intended, and is why the two half-casters share a growth rate.**
    Both hold their casting stat on the secondary line, but the Ranger's is **INT** (double-weighted)
    and the Paladin's is **WIS** (single), so the Ranger converts gear into Mana twice as efficiently
    at any coefficient. The Paladin is compensated in **HP and armor**, not Mana
    ([Classes](RACES-CLASSES.md#classes)).

- **Read the pool, not the `/lvl` column**, whenever the question is who covers ground, who casts
  longest, or who swings longest before running dry — the growth rates alone do not rank the pools.
- **Damage and resource costs are tuned *per class*, not from one global table.** Each class gets its
  **own balance pass** for ability damage and MP/SP costs — tuned to keep the playing field even
  (cf. the Σ=12 role-budget parity, [Classes](RACES-CLASSES.md#classes)) *and* to sharpen each
  class's identity through its resource rhythm. Exact numbers → that pass.

---

## Saves — Fortitude / Reflex / Will

Moria's saving-throw mess collapses into the modern trio, each derived from one stat. The
**authoritative status→save mapping and the save formula now live in 
[Status effects & their saves](COMBAT.md#status-effects--their-saves) / [Saves](COMBAT.md#saves--fortitude--reflex--will)** (the shared-vocabulary doc), so the bestiary and the stat sheet read from one table.

| Save | Stat | Domain |
|------|------|--------|
| **Fortitude** | CON | bodily |
| **Reflex** | DEX | positional |
| **Will** | WIS | mental |

*(This table owns only the **stat → save** derivation. **Which statuses each save guards against**
— plus the **Held-vs-Paralyzed** and **environmental-vs-magical blind** splits, the mindless Will-line
immunity, and the **contest** a save is one half of (`Potency` against `Save`, the same shape as
Accuracy against Evasion) — is the authoritative table in
[Status effects & their saves](COMBAT.md#status-effects--their-saves) / [Saves](COMBAT.md#saves--fortitude--reflex--will) / [Resolving a contest](COMBAT.md#resolving-a-contest--offense-vs-defense-one-shape).)*

---

## Skills — Stealth & Perception (kept)

The two skills that gate the pre-combat loop. Both come from the **race×class matrix** ([The race×class matrix](#the-raceclass-matrix)):
race sets a baseline lean, class sets the growth.

- **Stealth** — whether/when monsters notice you and how close you get. Enables avoiding
  fights and the Rogue **sneak attack**. Reduced by heavy armor weight (ties to [Defense](#defense--armor-vs-evasion-and-the-stealth-cost-of-weight)).
- **Perception** — passive detection radius each turn for traps, secret doors, hidden/
  invisible/ambushing monsters (mimics, gargoyles), and item awareness. This is your
  information economy; low Perception = walking into gaze/ambush blind.

---

## Combat & damage pipeline

**Weapon type decides the scaling stat and its damage/accuracy profile** — this is the "modern,
weapon-based damage" core.

| Weapon type | Scales | Feel |
|-------------|--------|------|
| Heavy (2H sword, maul, battleaxe) | **STR** | Big, wide dice; lower accuracy; big crits |
| Finesse/light (dagger, rapier, gladius) | **DEX** | Small, tight dice; high accuracy; crit-friendly |
| Ranged (bow, crossbow) | **DEX** | Range + accuracy profile (bow accurate/light, crossbow harder/wider) |
| Arcane implement / spell | **INT** | Element & effect by spell |
| Divine implement / spell | **WIS** | Radiant / heal / smite by prayer |

**Per-attack resolution:**

```
1. HIT?      hitChance = clamp( 50 + (Accuracy − Evasion)·k , 5%, 95% )
               Accuracy = classProficiency + scalingStatMod + gear
               Evasion  = DEXmod + classEvasion + gear − armorWeight
2. DAMAGE    dmg = weaponDice + scalingStatMod·coef + classBonus
3. CRIT      if crit (chance from DEX + Perception): dmg ×= critMult
4. TYPE      apply COMBAT damage type → target resist / immune / vulnerable multiplier
5. MITIGATE  dmg −= Armor (flat, then %) ; apply to HP
```

- **One attack per turn** — every weapon resolves **a single attack roll** per action; there is
  **no "blows per attack"** and no per-weapon attack speed. Weapons differ by **damage dice,
  accuracy, crit, hands, and scaling stat** ([Turn economy](#turn-economy--1-action--1-turn), [Weapon system](EQUIPMENT.md#weapon-system)/[Damage profile](EQUIPMENT.md#damage-profile--accuracy-vs-variance)), never by how
  many hits they land. The only per-turn extra attacks are the Rogue's **dual-wield** off-hand strike
  ([Dual-wield](EQUIPMENT.md#dual-wield--rogue-only)) and **Haste** ([Turn economy](#turn-economy--1-action--1-turn)).
- **Damage type:** martial hits are always **Physical** (no elemental brands on gear —
  [Item power](EQUIPMENT.md#item-power--quality--item-level)); typed damage comes only from **spells and a few class abilities**
  (e.g. the Paladin's radiant smite). Spells carry their own type, and the target's resist/vuln from MOBS
  families does the rest (e.g. radiant vs undead/demons, fire vs treants).
- **The scaling stat also drives status Potency** — the offensive half of a save contest, which resolves
  through the same shape as the hit roll ([Resolving a contest](COMBAT.md#resolving-a-contest--offense-vs-defense-one-shape)). A Warrior's Shield Bash stun
  therefore keys off **STR** and a Mage's Sleep off **INT**, so a martial's control scales on the same
  stat as its damage and **no class applies statuses off a stat it doesn't invest in**.

---

## Defense — Armor vs Evasion, and the stealth cost of weight

A deliberate build fork that makes gear choices matter:

| Path | Source | Effect | Cost |
|------|--------|--------|------|
| **Armor** | Heavier gear (STR/CON builds) | Flat (then %) damage reduction — *reliable* | **Loud → wrecks Stealth** (below); and trades away **stat rolls** ([Armor system](EQUIPMENT.md#armor-system--the-two-path-defense)) |
| **Evasion** | Light gear + **DEX** | Chance to avoid the hit entirely — *swingy* | No mitigation when it fails; scales with DEX |

Tank (soak) vs dodge (avoid) are both viable, but the **main, most-felt difference between heavy
and light armor is Stealth**, not the mitigation math: heavy plate **clatters**, so monsters
**notice you from farther away** — a wider **detection range**, waking sleepers and pulling aggro
sooner — while light gear lets you **approach unseen** and set up the Rogue's Sneak Attack
([Rogue](ABILITIES.md#rogue--stealth-burst--escape)). Detection is your **Stealth** vs a monster's **Perception**,
and **armor weight is the biggest Stealth term**.

**Evasion is pure DEX — armor never lowers it.** Heavy-armor wearers end up low-evasion simply
because they're **low-DEX STR builds**, not because of a rule; a high-DEX character can't cheat
into plate-plus-dodge, since plate's weight overloads a non-STR build → **Slowed** ([Turn economy](#turn-economy--1-action--1-turn)). Going
*lighter within your armor window*, meanwhile, buys **bigger rolls of your primary stat** in place
of armor ([Armor system](EQUIPMENT.md#armor-system--the-two-path-defense)) — the within-window pull that makes casters *want* cloth,
not just tolerate it. It is **not** a game-wide lever: out-of-window armor rolls another window's
stat on its **primary** line ([Skills](#skills--stealth--perception-kept) Pull) *and* is the wrong weight for you, so a martial can't shed
plate for caster power, nor a caster don plate for anything worth the encumbrance. *(The rare+
**secondary** line is a separate, class-based dimension — your secondary stat or CON — [Armor system](EQUIPMENT.md#armor-system--the-two-path-defense).)*

> **Encumbrance is a separate axis.** *Worn-armor* weight drives **Stealth** (above); *total
> carried* weight over your **STR carry capacity** is a different penalty — **Slowed** ([Turn economy](#turn-economy--1-action--1-turn)). You
> can wear light armor and still be Slowed if you overload on loot.

---

## Turn economy — 1 action = 1 turn

**Baseline: every actor takes one action per turn**, player and monster alike, on a single
shared clock. There is **no variable-speed energy race** where a faster actor slips in extra
turns (the traditional roguelike model) — Neomoria uses a simple, readable turn loop instead. "For
the most part, 1 action = 1 turn."

**The two exceptions to the 1:1 rhythm:**
- **Haste** — a temporary effect granting an **extra action that turn** (act twice). It is *not*
  a passive stat; it comes only from **abilities + the Haste potion**: the Rogue's **Burst of Speed** (2
  actions/turn, short duration — [Rogue](ABILITIES.md#rogue--stealth-burst--escape)) and the Warrior capstone
  **Unstoppable**'s haste ([Warrior](ABILITIES.md#warrior--the-attrition-engine)), plus the universal **Haste potion** ([CONSUMABLES.md](CONSUMABLES.md)).
  Those three are the **only** sources in the game ([Class exclusivity](ABILITIES.md#class-exclusivity--what-each-class-alone-owns)).
  Out-tempoing the room is now something you *activate*, not something you passively out-stat.
- **Slowed** — the inverse: the target **loses actions** (acts every other turn), from the
  *Chilled/Slowed* status; ***Stunned*** and ***Paralyzed*** are the harder "skip the turn
  entirely" versions ([Status effects & their saves](COMBAT.md#status-effects--their-saves)).

> **Multi-turn actions — reload & channel (never a dead turn, never a wind-up).** Some actions span
> more than one turn, but the **1 action = 1 turn** rule holds, there's **no wind-up** (nothing fires
> "next turn"), and you **never** land more than **one attack per turn**:
> - **Reload** — a heavy weapon **fires immediately**, then spends the **next** turn recovering. The
>   **crossbow** shoots this turn and draws back next ([Weapon system](EQUIPMENT.md#weapon-system)) — one shot
>   every other turn, but the hit lands *now*, not after a delay.
> - **Channel** — a sustained ability that repeats **once per turn** for as long as you hold it
>   (typically **SP per turn**, your choice how long), e.g. the Warrior's **Whirlwind**
>   ([Warrior](ABILITIES.md#warrior--the-attrition-engine)): it strikes every adjacent enemy **once each turn** it's active.
>   No dead turns; still capped at one attack per turn.

> **No weapon grants extra hits.** Weapons resolve **one attack per turn** — there's no "blows per
> attack" and no per-weapon attack speed ([Combat & damage pipeline](#combat--damage-pipeline), [Weapon system](EQUIPMENT.md#weapon-system)/[Damage profile](EQUIPMENT.md#damage-profile--accuracy-vs-variance)). The *only* ways
> to act or strike more than once in a turn are **Haste** (an ability granting an extra *action*) and
> the Rogue's **dual-wield** off-hand attack ([Dual-wield](EQUIPMENT.md#dual-wield--rogue-only)) — both explicit,
> named sources, never a hidden weapon stat. Only **Haste/Slow** change how many *actions* you get.

**What STR and DEX cash out to (not speed):**
- **DEX** — accuracy, finesse/ranged damage, **crit chance**, **Evasion**, **Reflex**. Unlike
  Umoria, DEX does **not** drive *base-speed / attacks-per-turn / blows-per-attack* (there is no
  energy system); Rogue tempo comes from **Burst of Speed**, and its extra swing from **dual-wield**
  ([Dual-wield](EQUIPMENT.md#dual-wield--rogue-only)).
- **STR / encumbrance** — carrying **over your STR carry capacity** applies **Slowed** (act every
  other turn — [Status effects & their saves](COMBAT.md#status-effects--their-saves)), for as long as you're over and at *any* amount of
  overload, **not** only at "severe." It's a deliberate **combat** cost: hauling extra loot has to
  actually hurt, so **more loot never means the same fight** — drop weight to clear it. (Threshold/
  curve → balance pass.)

**Running is not tempo either** — a **sprint** is still 1 tile/turn; it just costs SP **per
sprint** ([Resources](#resources--three-first-class-pools), [Quality-of-life features](PLAN.md#quality-of-life-features)), never granting extra actions.

---

## The race×class matrix

Two stacking layers, **no restrictions, no XP tax** (both cut — the one XP hook is a small
**Human**-only XP *bonus*, a perk rather than a penalty on anyone else; [Races](RACES-CLASSES.md#races)):
- **Race** → stat modifiers · HP lean · infravision · intrinsics · Stealth/Perception baseline.
- **Class** → primary/secondary-stat emphasis · HP/Mana/Stamina growth · weapon proficiencies ·
  Stealth/Perception growth · **the abilities that give each class its identity**.

The **concrete rough values live in [The race×class matrix](RACES-CLASSES.md#the-raceclass-matrix-rough-values)** (the roster
doc). This section just names the formula terms (`raceHP`, `classHP`, `classMP`,
`classSP`) those tables feed.

**Each class's identity (layered on the shared math):**
| Class | Identity |
|-------|-------|
| Warrior | Weapon mastery = accuracy that negates the heavy-weapon accuracy penalty (reliable big hits, **no extra hits**); Cleave/Whirlwind AoE; highest Stamina |
| Mage | Full arcane (INT); best with arcane implements; fragile |
| Priest | Full divine (WIS); heals/buffs/cures; Tome implement only (no melee weapon) |
| Rogue | **Sneak attack** (bonus dice while unseen — ties to Stealth); lockpicking (trap *disarming* is DEX-gated, not class-locked); a few MP-fueled tricks (no arcane) |
| Ranger | Ranged specialist; half arcane (INT, nature); bow **and** crossbow, no melee set |
| Paladin | Half divine (WIS); **radiant smite vs Undead/Demon** (MOBS families); durable |

> **"Identity" is a design lens, not a mechanic.** There's no *Identity* stat, panel, or label in
> the game — a class's identity should be **self-evident from how it plays** (its ethos and kit,
> [ABILITIES.md](ABILITIES.md)), never spelled out for the player. The word is just how these docs
> talk about what sets a class apart.

---

## Parked / deferred

- **Charisma economy tuning** — Charisma is now a **first-class stat** ([The six stats](#the-six-stats)), but its concrete
  effects (the shop buy/sell **price formula**, **starting gold**, and any
  intimidation/summon-potency hooks) are designed in [TOWN.md](TOWN.md) and tuned in the
  **balance pass**. The stat and its creation-only tradeoff exist; the numbers don't yet.
  **Dump-stat-risk watch:** CHR is economy-only by design, so its whole value rests on shop stock
  staying competitive with drops and the buy/sell spread being steep enough to feel — if the
  balance pass finds CHR being universally dumped, the levers are the price-spread magnitude, the
  Black Market gate, or promoting one of the parked intimidation/summon-potency hooks.
  One more guard sits in the **Black Market's ceiling:** it is the only shop that can roll a
  **Unique** ([Uniques are Black-Market-only](TOWN.md#uniques-are-black-market-only)), so high CHR buys *access to a rung gold otherwise
  can't reach* on top of the price break. The odds are deliberately very low, so this is a reason to
  value CHR rather than a reliable payout.
- **CHR on gear — *only* the Unique Crown.** CHR never rolls on ordinary gear (keeps the economy
  tradeoff real and avoids tedious town-vs-combat gear swaps). The sole exception is the
  **Unique-only Crown**, which trades armor for **+CHR** (
  [Uniques & named items](EQUIPMENT.md#uniques--named-items)), worn full-time so it causes no swapping, and rare enough (a Unique drop) that it's a
  late-game bonus outlet — not a reliable substitute for the creation-time CHR choice.
- **Half-caster weighting (Ranger/Paladin) — balance lever.** Every class has a primary/secondary
  ([Classes](RACES-CLASSES.md#classes)); these two are the ones whose **secondary stat *is*
  a casting stat** — Ranger DEX/INT, Paladin STR/WIS — so they take **half a full caster's MP/lvl
  growth** (+3 vs +6, [Classes](RACES-CLASSES.md#classes)). That keeps the caster side
  deliberately below the martial primary (DEX/STR). If playtesting wants it more **co-equal**, the
  knob is raising that MP/lvl (~+3 → +4) in the balance pass. The structure is fixed; only its
  *weight* is tunable.
- **Exact numbers** — all coefficients, per-race stat mods, per-class growth curves, and the
  race×class matrix values → the **balance pass** (needs a playable build).

---

## Next steps
1. Fill the **race×class matrix** with concrete modifier values (stat mods, HP/MP/SP growth,
   Stealth/Perception baselines, intrinsics).
2. ~~Define each class's **ability list** (the Stamina/Mana buttons)~~ — **done.** All six kits are
   authored to 15 slots with an explicit cost and gate per ability ([ABILITIES.md](ABILITIES.md)); only
   the magnitudes are outstanding, in each class's own damage/cost pass.
3. Spec the **weapon-type table** (dice, accuracy, crit, hands, range, scaling — the accuracy↔variance axis, [Combat & damage pipeline](#combat--damage-pipeline)/EQUIPMENT [Damage profile](EQUIPMENT.md#damage-profile--accuracy-vs-variance)) and **armor table** (Armor value +
   weight) — bridges to the item design and the DawnLike item sheets.
4. Lock the **turn model** (1 action = 1 turn; Haste/Slow the only exceptions) with the tech design.

## References
- [COMBAT.md](COMBAT.md) — the shared combat vocabulary (damage types, statuses, saves) these systems hook into
- [MOBS.md](MOBS.md) — the monster roster tagged in that vocabulary
- [RACES-CLASSES.md](RACES-CLASSES.md) — the locked 5-race / 6-class roster
- [PLAN.md](PLAN.md) — project plan
