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

## Scale — the score is the number

- **Stat score:** clean linear, running to roughly **260** on a class primary by the end of a run.
  Creation range ≈ **9–26**; scores climb from there through **levelling** and **equipped gear**
  ([Where a statline comes from](#where-a-statline-comes-from--the-roll-the-matrix-the-gear)). There is no defined "max" to chase — where a score lands is an
  emergent consequence of race/class/build/gear.

  > **Nothing clamps the score, and that is the point.** A cap would make the last floors' primary
  > rolls dead weight on the one stat your class is built around. **What bounds power is the size of
  > the coefficients**, not a limit on the score.
- **Creation: a fixed 90-point roll, re-rollable without limit.** Character creation distributes
  **exactly 90 points** across the six stats, each landing in the **9–26** band, and you may
  **re-roll as many times as you like** before committing — the Umoria convention, kept. There is
  **no point allocation**: you choose a *roll*, not a spend. **Race modifiers apply on top** of the
  accepted roll ([The race×class matrix](RACES-CLASSES.md#the-raceclass-matrix-rough-values)), which is why race mods are
  held to a net of zero — that convention is what keeps every race on the same 90.
  *(Numbers are ballpark; the creation *system* is fixed.)*

  > **The fixed total is what makes re-rolling interesting.** Because the pool doesn't vary, a
  > re-roll is a question of **shape, never of size**: a high primary always means something else is
  > low. That is the tradeoff the screen is for. A *variable* total would not survive unlimited
  > re-rolls — a patient player simply rolls until they see the maximum, so the range would collapse
  > into an impatience tax rather than a stake.
  >
  > **Two consequences the balance pass inherits.** A 9–26 band spans **seventeen modifier points of
  > pure luck**, against ten from the widest race mod — so at creation your roll out-swings your race
  > by under two to one. And a bad roll on a class primary is not something the player has to
  > live with, because the re-roll is free — which is why no stat floor or clamp is needed anywhere,
  > and why race modifiers can stay expressive at ±5 without generating an unplayable character.
- **There is no modifier — every formula reads the raw score.**

  ```
  STR 24 enters the damage term as 24. STR 250 enters it as 250.
  ```

  Nothing is subtracted, nothing is divided and nothing is rounded: a stat is a real number all the
  way through the math, and it rounds only when it is displayed. **15 is still the neutral score** —
  the value a stat you neither invested in nor dumped lands on — but that is a fact about the
  [creation roll](#scale--the-score-is-the-number), not a term in any formula.

  > **A subtracted neutral is an intercept, and every formula already owns its intercepts.**
  > `k · (stat − 15)` is `k · stat − 15k`, and that trailing `−15k` is not a stat term at all. It is a
  > constant, and each formula already carries its constant under its own name — `CRIT_BASE`,
  > `CARRY_BASE`, `STEALTH_BASE`, `PERC_BASE`, `PROF_MASTERED`, the contest's `50`
  > ([Constants](RESOLUTION.md#constants)). Keeping both spends two parameters on one degree of freedom and
  > makes the second one invisible, because it is the only one with no name.
  >
  > **A divisor was the same redundancy again, and it lost the odd point on top.** Every formula that
  > consumes a stat already carries its own coefficient — `DMG_PER_STAT`, `ACC_PER_STAT`, `K_HP`,
  > `K_MP`, `K_SP`, `CRIT_PER_DEX`, `EVA_PER_DEX`, `CARRY_PER_STR` — so `k · (stat−10)/2` and
  > `(k/2) · (stat−10)` are one expression with its free parameter counted twice. What the `floor` on
  > top *did* do was **discard the odd point**, so roughly half of all small upgrades resolved to
  > literally nothing — the mechanism behind "every item is +1 or +2 and none of them matter".
  >
  > **The gain is one number-space instead of two.** A score is what the player reads, what race and
  > gear modify, and what the formulas eat. There is nothing to translate between, and no neutral that
  > can go stale when the scale moves — which is what every drift bug this system has had was made of.

  The bound on power is the **coefficients**, not the score's shape — each one is sized against the
  endgame statline below rather than against the raw magnitude it multiplies, which is why they read
  as small numbers. What is tuned is always the *product* at clvl 30.

---

## Where a statline comes from — the roll, the matrix, the gear

A class primary finishes a full descent near **260**, and the three sources split it like this:

| Source | Share | At clvl 30 | What it is |
|---|:--:|:--:|---|
| **Creation** | **9%** | the roll, ~24 in your primary | the *shape* you chose |
| **Levelling** | **22%** | the class's own growth column, +58 on a Warrior's STR | what you *earned* |
| **Equipped gear** | **69%** | ~+178 on the primary line | what you *found* |

**Those shares are measured, not targeted, and that distinction matters.** They fall out of the
growth matrix and the loot curve; the [balance harness](TECH.md#the-balance-harness) reports them per
class and holds each to a band rather than to a figure. The row above is the mean of the six, and the
spread behind it is real:

| Class | Creation | Levelling | Gear |
|---|:--:|:--:|:--:|
| Paladin | 10% | 17% | 74% |
| Priest | 10% | 20% | 71% |
| Ranger | 9% | 21% | 69% |
| Warrior | 9% | 22% | 69% |
| Rogue | 9% | 24% | 67% |
| Mage | 9% | 27% | 64% |

**No setting hits a tidy `10 / 20 / 70` on every class, and chasing one would flatten the matrix.**
Creation is the same +24 for everybody, so a class's share of it moves only when its *other* two
sources do; levelling is 150 points spread by archetype, so the class that concentrates hardest
(the Mage, +74 INT) necessarily earns the biggest levelling slice and the class that spends most of
its budget off its primary (the Paladin, whose points go to CON) the smallest. Equalising the three
shares means equalising the growth columns, which is the one thing the matrix exists to vary.

What the split is really promising is three properties, and those are what the harness checks:

- **Creation is a starting shape, not a power source.** The 90-point roll decides *where* you are
  strong; it never decides *how* strong — under a tenth of the line on every class.
- **Levelling is a real earned slice.** A fifth to a quarter of the line, and — unlike gear — it is
  the same for every character of a class, so it can be designed against rather than hoped for.
- **Gear is the largest single source without being the whole character.** More than twice levelling
  on every class, and under three-quarters of the total on every class.

### Levelling grants stats, from a per-class matrix

**Each class has an authored growth budget of 150 points, spread across the five growable stats and
accumulated over the thirty levels** ([the matrix](RACES-CLASSES.md#stat-growth--the-matrix)). It
replaces an older rule that granted `+1` to the class primary per level, and it removes three
carve-outs that rule needed to work — *CON never grows*, *the secondary never grows*, *only the
primary grows* — each of which existed only because growth was flat and additive on a single line.

Three properties are load-bearing:

- **Growth is independent of the roll.** Every character of a class grows identically, so the free
  unlimited re-roll ([Scale](#scale--the-score-is-the-number)) stays a question of **shape**. Growth
  proportional to the roll was considered and rejected for exactly this reason: it turns "re-roll for
  a better shape" into "re-roll until 26 or fall permanently behind", which would make the one
  genuinely interesting screen in character creation into a patience test.
- **Equal budget, different distribution.** Every class spends the same 150 — parity by shape, the
  same convention as the [role budget's Σ = 12](RACES-CLASSES.md#role-budget--the-balancing-guide) and
  the net-zero race mods. **CHR never grows**, which is why the budget is over five stats and not six.
- **The matrix is dense.** Every class grows every stat, including ones its archetype ignores, and
  that is what lets the per-class pool rates be deleted entirely ([Resources](#resources--three-first-class-pools)):
  a Warrior keeps a Mana pool because its row carries a little INT and WIS.

**Gear still dominates the primary line, and is meant to.** A deep stat line carries **+8 to +30**
depending on quality ([The quality ladder](EQUIPMENT.md#the-quality-ladder)) — a range wide enough that quality is readable on the stat
line at every depth, which at a narrower scale it was not.

**Race reaches the statline twice, and the two halves do different jobs**
([Races](RACES-CLASSES.md#races)): a **creation mod** applied to the roll, so race is full value at
clvl 1 and you see your stats shift when you pick one; and a **proportional growth mod** on the
matrix, so the advantage widens over a run instead of washing out. The growth half is a multiplier
rather than a flat number precisely so it cannot go stale when magnitudes move — and so it lands
hardest on the stat a class actually lives on.

> **The early game is the cost of this split, and it is measurable.** At clvl 1 you hold the roll and
> nothing else — growth is zero at level 1 by construction — so an opening character is its creation
> shape at full magnitude and no more. **The roll IS the early pool**: a CON of 24 is 57 Health and
> there is nothing else in the term. What makes the opening survivable rather than merely thin is that **most
> of a shallow floor is asleep** ([Awareness](AI.md#awareness--the-state-a-creature-is-in)): dormancy
> is the dial that pays for a weak statline, and it is why band I reads as the teaching stretch.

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
> through equipped gear, [Scale](#scale--the-score-is-the-number) / [Item power](EQUIPMENT.md#item-power--quality--item-level)), Charisma is fixed at character creation
> (**race + the roll you accept**, [Scale](#scale--the-score-is-the-number)) and stays put all run. That's what makes it a real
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
> **With a fixed 90-point roll, the tradeoff runs through the roll and through your race — there is no
> allocation to spend.** The pool is fixed, so a roll that seats a high primary has seated it *somewhere
> else's* points, and CHR is the stat most often paying: you can chase a high primary or a high CHR, not
> reliably both. That keeps the axis live without a spend step.
>
> **And it makes CHR the one stat where race is the dominant lever.** Every other race creation mod is
> about **2%** of an endgame score once gear lands ([Scale](#scale--the-score-is-the-number)), which is why race also
> reaches those five through the growth column; **CHR has neither a growth column nor a gear line**, so
> its creation mod is the whole of race's reach and it never decays. A race's CHR line is a run-long
> economic multiplier the player cannot buy back — the reason the spread runs from the
> **Halfling's +5 to the Orc's −3**
> ([Races](RACES-CLASSES.md#races)), and the reason *power-now vs purchasing-power-later* reads as much
> like a **race** identity as a build one.

---

## Resources — three first-class pools

| Resource | Max | Governs | Regen cadence |
|----------|-----|---------|---------------|
| **Health (HP)** | `K_HP · CON` | Death at 0 | Slow (rest / potions / regen) |
| **Mana (MP)** | `K_MP · (INT + WIS/2)` | Spells (INT arcane / WIS divine) **+ non-martial specials** (e.g. Warrior stances) | Medium (rest / restore) |
| **Stamina (SP)** | `K_SP · (DEX + STR/2)` | **Martial active abilities + running** ([Turn economy](#turn-economy--1-action--1-turn)) | **Fast** (a few turns) — a rhythm resource |

| Constant | Value | Constant | Value |
|---|:--:|---|:--:|
| `K_HP` | **2.364** † | `K_MP` | **1.080** † |
| `K_SP` | **1.049** † | | |

> **A pool IS its stat term. There is no base, no floor and no per-class `/lvl` rate** — three
> constants, a guard and a whole second growth system, all gone, and the statement gets shorter rather
> than longer: **Health is Constitution, Mana is the mental pair, Stamina is the physical pair.**
>
> `classHP`, `classMP` and `classSP` went first. Growth reaches a pool through the
> [stat growth matrix](RACES-CLASSES.md#stat-growth--the-matrix), so a second per-class growth system
> describing the same thing was redundant: a class that grows CON grows Health, and saying so twice
> meant tuning it twice. The three coefficients are correspondingly larger than they were, because
> they now carry **all** of a pool's growth rather than a margin on top of a rate.
>
> **The dense matrix is what makes that possible.** Every class grows every stat, so no pool is ever
> stranded: a Warrior keeps Mana because its row carries a little INT and WIS, and a Mage keeps
> Stamina the same way. A sparse matrix would have left those four pools frozen for the whole run,
> and with no base underneath them they would have been frozen at nothing.
>
> **CON carries the entire Defense axis now, and the matrix's CON column is spread accordingly.** When
> Health came from a `/lvl` rate that ran 6 down to 2, CON only tuned it; with the rate gone, the
> class spread *is* the CON column. It reads against the
> [role budget's Defense scores](RACES-CLASSES.md#role-budget--the-balancing-guide) — Paladin 58,
> Warrior 52, Priest 30, Ranger 20, Rogue 12, Mage 6 — and getting that spread too narrow measures
> straight through as a roster-wide balance error rather than as a Health problem.
>
> **The bases and the floor both went with the modifier, and neither is missed.** `HP_BASE` existed to
> undo a subtracted neutral: against `stat − 15` a level-1 character's term was small or negative, so a
> flat base was what stood in for the early pool. Reading the raw score, a creation roll of CON 24 *is*
> the early pool. The `max(0, …)` floor was the same story — it stopped a dumped stat producing a
> negative modifier, and **a raw score cannot go negative**, so the guard has nothing left to guard.
>
> **What that changes is real, not cosmetic.** A dumped stat now contributes *a little* instead of
> exactly nothing, which is what a stat feeding a pool should mean — a Warrior has some Mana because it
> has some INT, not because a floor was generous to it.
>
> Constants carry [GENERATION.md's `†`](GENERATION.md#notation): a starting value Phase 0 measures and
> the balance pass overwrites, verifiable on the [balance harness](TECH.md#the-balance-harness).

- **Every pool is a *stat term* and nothing else, and the terms are universal**: **HP ← CON**,
  **MP ← INT + WIS/2** (mental pair), **SP ← DEX + STR/2** (physical pair). Class identity reaches a
  pool through the [growth matrix](RACES-CLASSES.md#stat-growth--the-matrix) — a class that wants deep
  Mana buys INT and WIS with its 150 points — rather than through a rate of its own.

  > **`INT + WIS/2` is a contribution *ratio*, not literal arithmetic.** It says the first stat
  > contributes **twice as much** as the second — the actual coefficient in front of it is a
  > balance-pass number and is **not** 1. Read these as weightings; do not compute pool sizes from
  > them and conclude anything about the growth-versus-gear split.

- **Growth sets the pool; gear tunes it — roughly two-fifths of an endgame pool is gear.** Both halves
  now reach a pool through the *same* stat, so the split is a calibration rather than a
  structural guarantee: a Warrior's Health is **39% gear** on a typical deep kit. A build that
  deliberately spends every secondary line it has on CON can push that past half — and *should*, since
  that is what the choice buys and it is paid for in every line it did not take. The old shape made
  that unreachable by construction, which meant the ratio was not measuring a decision at all.
- **Pool size and pool *pressure* are different questions.** A class's growth column is set from
  **kit demand** — what it spends — while the orderings below are about what it *has*. The Warrior is
  the worked example: nearly every ability it owns costs Stamina and one of them is a channel, yet it
  is only third-deepest in Stamina because the pool double-weights DEX and the Warrior is STR-primary.
  A class can spend heavily out of a shallow pool, and that one does.
- **CON does not feed Stamina — opportunity cost, not a penalty.** SP is physical prowess
  (DEX + STR/2); spend growth on CON instead and you buy **HP + Fortitude** ([The six stats](#the-six-stats)). The matrix is
  where that choice is made, once, per class.
- **Casting stat = spell *power* and pool depth at once.** **INT** (Mage/Ranger) / **WIS**
  (Priest/Paladin) drives spell **damage/healing** ([The six stats](#the-six-stats)), and the MP pool scales with
  **INT + WIS/2 for everyone**. So a caster's growth column buys both, which is what makes investing
  in a casting stat pay twice — for how hard a spell hits and for how many you get
  ([ability costs](ABILITIES.md#cost-is-a-fraction-of-the-classs-nominal-pool)).
- **Non-casters still have MP — a small pool.** Warrior and Rogue spend almost none of their 150 on
  INT or WIS (8 and 8 · 19 and 10), so their Mana is a shallow pool for **stances / tricks**
  ([Warrior](ABILITIES.md#warrior--the-attrition-engine)/[Rogue](ABILITIES.md#rogue--stealth-burst--escape)), never a caster's reserve. It is shallow because the matrix says so,
  not because a rate was set low.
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
  | **Stamina** | **Rogue > Ranger > Warrior > Paladin > Priest > Mage** |
  | **Mana** | **Mage > Priest > Ranger > Paladin > Rogue > Warrior** |

  Most of this falls out of the stat design, because each pool double-weights one stat: a class whose
  **primary** is the heavy stat outranks one that holds it as a **secondary**, which in turn outranks
  one holding only the light stat. The rest falls out of how each class spends its
  [growth budget](RACES-CLASSES.md#stat-growth--the-matrix). Two consequences are worth stating because
  they are *not* free:

  - **Both orderings are now genuine, and neither has a tie in it.** They used to read
    `Mage = Priest` on Stamina and `Rogue = Warrior` on Mana, with a footnote explaining that `=` meant
    *no gear contribution* rather than equal numbers: those four classes invested in neither feeding
    stat, the term floored at zero, and the `/lvl` rate was the whole pool. With the rates deleted and
    the matrix dense, every class has a real term in every pool, so all six order honestly.

    > **Priest > Mage on Stamina is the direction this doc's own prose already wanted.** It said the
    > Priest's rate "is the only reason the Priest gets around a floor faster than the class that owns
    > a teleport" — a claim the ordering table then contradicted with a tie. The matrix settles it:
    > the Priest spends 18 growth on DEX to the Mage's 10.
    >
    > **These four cells are also no longer the least race-sensitive numbers in the design.** Race
    > reaches them now, because it scales the growth column that feeds them
    > ([Races](RACES-CLASSES.md#races)) — a Dwarf Warrior's Mana genuinely differs from an Elf
    > Warrior's, where before every race landed on the same number.
  - **The Ranger sits *above* the Warrior on Stamina, and the stat term is what puts it there.**
    Stamina double-weights DEX, the Ranger holds DEX as its primary, and its growth column spends 55
    points there — so the Ranger collects on the full-weight side of the term while the Warrior's 58
    points of STR land on the half-weight `STR/2`. Gear then lifts the same primary line again.
    **A DEX-first class having the deepest rhythm resource is the intent**, not an accident of tuning:
    Stamina funds martial actives and running, and those are the things a Rogue and a Ranger do most.
    `K_SP` cannot reorder it in either direction, because it multiplies the side the DEX classes
    already lead — and there is no longer a Warrior `SP/lvl` rate to trade against it.

    > **Pool depth and "who covers ground" are the different questions this doc already separates.** A
    > deeper Stamina pool does not make the Warrior the class that gets around: nearly every ability it
    > owns costs Stamina and one of them is a channel, so its pool is **spoken for**, while the Ranger
    > spends on three shots and running. The Ranger still sprints more often — on **spare** Stamina,
    > which is the quantity that actually answers the question, and the reason the role budget gives it
    > Mobility 3 to the Warrior's 2 ([Role budget](RACES-CLASSES.md#role-budget--the-balancing-guide)).
  - **`Ranger > Paladin` on Mana is intended, and the stat weighting is what delivers it.** Both hold
    their casting stat on the secondary line, but the Ranger's is **INT** (double-weighted) and the
    Paladin's is **WIS** (single), so the Ranger converts the same growth — and the same gear — into
    Mana twice as efficiently at any coefficient. The Paladin is compensated in **HP and armor**: it
    holds the roster's largest CON column at 58 ([the matrix](RACES-CLASSES.md#stat-growth--the-matrix)).

- **Read the pool, not the growth column**, whenever the question is who covers ground, who casts
  longest, or who swings longest before running dry — a class's spend and a class's depth are
  different quantities, and the matrix sets one while the stat weighting decides the other.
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
- **Perception** — a **sense radius in tiles**, `SENSE_BASE + Perception`
  ([Constants](RESOLUTION.md#constants)), inside which you know a creature is there each turn: traps,
  secret doors, hidden/invisible/ambushing monsters (mimics, gargoyles), and item awareness. This is
  your information economy; low Perception = walking into gaze/ambush blind.

  > **Sensing is not seeing, and that separation is the whole information layer.** A sense radius
  > needs **no light**, works in darkness, and does **not** let you target — targeting is gated by
  > vision ([Targeting, range & line of sight](COMBAT.md#targeting-range--line-of-sight)), and
  > [Light & vision](CONSUMABLES.md#light--vision-light) is explicit that seeing further never extends
  > an ability's reach. So a high-Perception character walks a floor **informed** and still has to
  > close, or light up, to act on what it knows.
  >
  > **This is what makes a lightless build playable, and it is why the Rogue's Perception is the
  > highest in the roster.** "Play smart" needs information; without a sense radius the only way to
  > see was to carry a light, and carrying a light is exactly what a Rogue cannot afford. Every class
  > senses further than a torch lights, so *nobody* is blind in the dark — they are just unable to
  > shoot what they can sense.
  >
  > **It also decides how much of a floor you fight** — you route around what you sense unless it
  > senses you back. That is a real saving and it is **not** free: the share of a floor you engage is
  > your kill rate, so a build that skips half a floor levels slower and arrives under-levelled
  > ([Expected clvl at depth](PROGRESSION.md#expected-clvl-at-depth--the-band-anchors)). Avoidance is paid in XP, which is what stops
  > "sneak past everything" from being a strategy rather than a tool.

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

**Per-attack resolution** — the five steps below are the *shape*; the pseudocode behind each, and every
constant it spends, is [RESOLUTION.md](RESOLUTION.md#attack-resolution--the-five-steps):

```
1. HIT?      hitChance = clamp( 50 + (Accuracy − Evasion)·k , 5%, 95% )
               Accuracy = classProficiency + scalingStat·coef + gear
               Evasion  = DEX·coef + classEvasion + gear − armorWeight
2. DAMAGE    dmg = weaponDice + scalingStat·coef + classBonus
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
stat on its **primary** line (the [Pull](EQUIPMENT.md#armor-system--the-two-path-defense)) *and* is the wrong weight for you, so a martial can't shed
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
  actually hurt, so **more loot never means the same fight** — drop weight to clear it. The capacity
  formula, and why this is a threshold rather than a curve, are
  [Encumbrance](RESOLUTION.md#encumbrance-and-the-two-summon-caps).

**Running is not tempo either** — a **sprint** is still 1 tile/turn; it just costs SP **per
sprint** ([Resources](#resources--three-first-class-pools), [Quality-of-life features](PLAN.md#quality-of-life-features)), never granting extra actions.

---

## The race×class matrix

Two stacking layers, **no restrictions, no XP tax** (both cut — the one XP hook is a small
**Human**-only XP *bonus*, a perk rather than a penalty on anyone else; [Races](RACES-CLASSES.md#races)):
- **Race** → creation stat modifiers · a proportional lean on stat growth · infravision · intrinsics ·
  Stealth/Perception baseline.
- **Class** → primary/secondary-stat emphasis · its **stat growth column** · weapon proficiencies ·
  Stealth/Perception growth · **the abilities that give each class its identity**.

The **concrete values live in [The race×class matrix](RACES-CLASSES.md#the-raceclass-matrix-rough-values)** (the roster
doc). This section just names the terms those tables feed: the two race tables, and each class's row
of the [growth matrix](RACES-CLASSES.md#stat-growth--the-matrix).

**Each class's identity (layered on the shared math):**
| Class | Identity |
|-------|-------|
| Warrior | Weapon mastery = accuracy that negates the heavy-weapon accuracy penalty (reliable big hits, **no extra hits**); Cleave/Whirlwind AoE; the deepest Health in the roster bar the Paladin |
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

- **Charisma economy tuning** — the price formula, starting-gold curve and fees are now written
  ([The price formula](TOWN.md#the-price-formula)); what stays parked is the
  **intimidation / summon-potency** hooks, which remain unbuilt rather than untuned.
  **Dump-stat-risk watch — answered on paper, still worth watching in play.** CHR is economy-only by
  design, so its whole value rests on the buy/sell spread and the Black Market gate. Across a full
  descent, selling is worth about **5,800g more at CHR 24 than at CHR 9** — about thirteen and a half deep Epic
  purchases ([the watch, answered](TOWN.md#the-dump-stat-watch-answered)) — so it is not a trap at the
  current constants. If the balance pass moves them, re-derive that figure; if CHR is still being
  universally dumped, the levers are the price-spread magnitude, the Black Market gate, or promoting
  one of the parked hooks.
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
  a casting stat** — Ranger DEX/INT, Paladin STR/WIS — so they spend real but minority growth on it
  (Ranger 38 INT, Paladin 34 WIS against a full caster's 74 and 50,
  [the matrix](RACES-CLASSES.md#stat-growth--the-matrix)). That keeps the caster side deliberately
  below the martial primary. If playtesting wants it more **co-equal**, the knob is moving points into
  that column in the balance pass. The structure is fixed; only its *weight* is tunable.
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
