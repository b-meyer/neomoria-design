# Neomoria — Loot Generation

> **Status: algorithm drafted; every constant provisional.** [EQUIPMENT.md](EQUIPMENT.md) fixes *what
> an item is* — the slots, the quality ladder, the armor families, the material tiers, what a stat line
> means. This doc is the **algorithm that produces one**: the quality roll, the item level, the stat-line
> magnitudes, the smart-loot bias, and where drops come from. The same split
> [DUNGEON.md and GENERATION.md](GENERATION.md#what-this-doc-owns-and-what-it-does-not) use.

> **This doc pins numbers.** Every constant carries a **starting value marked `†`** — the value the
> balance pass overwrites. The **formulas are the decision; the table is scaffolding.** Notation is
> [GENERATION.md's](GENERATION.md#notation); every assertion is checked by the
> [balance harness](TECH.md#the-balance-harness).

## What this doc owns, and what it does not

| Owned here | Owned elsewhere |
|---|---|
| The quality roll and how it shifts with depth | The six rungs and what each means — [The quality ladder](EQUIPMENT.md#the-quality-ladder) |
| The curse roll, its rate and its multiplier | What a curse *does* — [The curse](EQUIPMENT.md#the-curse--a-flag-on-any-item) |
| `iLvl`, and the stat-line magnitudes it drives | That items carry attack, armor and +stat and nothing else — [Item power](EQUIPMENT.md#item-power--quality--item-level) |
| The smart-loot bias, as a probability | That the bias is a bias and not a filter — [Smart loot](EQUIPMENT.md#smart-loot--class-aware-rolls-a-soft-bias-not-a-filter) |
| How many items a floor yields, and from where | Where they are physically placed — [Placement rules](GENERATION.md#placement-rules) |
| What a descent actually accumulates | What the accumulated stats then do — [Resources](STATS.md#resources--three-first-class-pools), [RESOLUTION.md](RESOLUTION.md) |

---

## Item level

```
iLvl = clamp(mlvl(depth) + rand(g, -2, +3), 1, 30)
```

Straight from [GENERATION.md](GENERATION.md#placement-rules), restated here because it is the input to
every magnitude below. **`iLvl` is the power budget and quality is the multiplier on it** — the two
dials [EQUIPMENT.md](EQUIPMENT.md#item-power--quality--item-level) multiplies together.

The variance is deliberately **asymmetric** (`−2 … +3`): a floor can hand you something a little better
than its depth more often than something worse, which is what makes descending feel like it pays out
without the quality roll having to carry all of it.

**`iLvl` caps at 30 and the stat scale does not.** The cap is real here because `iLvl` tracks `mlvl`,
which caps with clvl ([The scaling spine](PROGRESSION.md#the-scaling-spine--mlvl-and-the-xp-curve)) — the
last seven floors stop raising item power, exactly as they stop raising character level.

---

## The quality roll

Six weights, drawn proportionally. **Common decays with depth and everything above it climbs** — the
mechanism behind [EQUIPMENT.md's](EQUIPMENT.md#quality-roll-shifts-richer-with-depth) "shifts richer with
depth":

```
w_common     = max(0, W_COMMON_BASE − W_COMMON_DECAY · mlvl)     // 100 †, 2.2 †
w_uncommon   = W_UNCOMMON_BASE + W_UNCOMMON_GROW · mlvl          // 30 †, 1.0 †
w_rare       = W_RARE_BASE     + W_RARE_GROW     · mlvl          // 8 †,  1.0 †
w_epic       = W_EPIC_BASE     + W_EPIC_GROW     · mlvl          // 1 †,  0.6 †

if depth ≥ BAND_II_DEPTH:                                        // 11 † — band II and deeper
    w_legendary = W_LEG_GROW · (mlvl − mlvl(BAND_II_DEPTH) + 1)   // 0.45 †
    w_unique    = lerp(W_UNIQUE_LO, W_UNIQUE_HI, (depth − 11) / 39)   // 0.1 → 0.3 †
else:
    w_legendary = w_unique = 0

quality ← pick(g, w)
```

**Legendary and Unique are depth-*gated*, not merely rare** — the weight is exactly zero in band I
rather than very small, because "neither drops in band I" is a rule and a rule enforced by a small
probability is not enforced ([The quality ladder](EQUIPMENT.md#the-quality-ladder)).

| Depth | Common | Uncommon | Rare | Epic | Legendary | Unique |
|---|:--:|:--:|:--:|:--:|:--:|:--:|
| dlvl 1 | 70.2% | 22.2% | 6.5% | 1.1% | — | — |
| dlvl 10 | 47.9% | 30.4% | 15.2% | 6.5% | — | — |
| dlvl 11 | 46.0% | 30.9% | 15.8% | 6.9% | 0.31% | 0.07% |
| dlvl 20 | 37.4% | 33.4% | 18.7% | 8.7% | 1.8% | 0.14% |
| dlvl 30 | 29.2% | 35.6% | 21.4% | 10.4% | 3.2% | 0.22% |
| dlvl 43 | 21.4% | 37.8% | 23.9% | 12.0% | 4.5% | 0.32% |
| dlvl 50 | 18.4% | 38.6% | 24.9% | 12.6% | 5.0% | 0.37% |

Two properties of that table are load-bearing:

- **Common never reaches zero.** At dlvl 50 it is still near a fifth of drops, which is what keeps
  [the overlap rule](EQUIPMENT.md#why-it-scales-smoothly) meaningful: a high-`iLvl` common still rivals
  a shallow rare, so the floor keeps producing sellable weight rather than only upgrades.
- **Unique stays vanishingly rare from end to end** — 0.07% to 0.37%. It is a **0.1 → 0.6 weight** on
  the one curve, with no per-run limit and no lockout ([Uniques & named items](EQUIPMENT.md#uniques--named-items)),
  and the reason that is safe is that the weight is tiny rather than that a counter forbids it.
- **Legendary is the rung the endgame kit is built out of.** It reaches 5% of floor drops by dlvl 50,
  which over nine slots and the last stretch of the descent is what seats the
  [four-to-six Legendary slots](#closing-the-loop--what-a-descent-actually-accumulates) a finished
  character wears. Both weights are set from that outcome rather than from the drop rate reading well.

**Nothing on this curve is a bad item.** Every rung is something you would wear, and they differ only
in how much they give — which is why the curse is not on this curve at all ([The curse roll](#the-curse-roll)).

### The curse roll

```
cursed  = chance(CURSE_RATE)                                     // 0.15 †  — after quality, independent of it
output  = normal × CURSE_MULT   while the curse holds            // 0.75 †
```

**The curse is a flag over the ladder, not a rung of it** ([The curse](EQUIPMENT.md#the-curse--a-flag-on-any-item)). It is rolled after
quality and independently of it, so a Legendary is exactly as likely to be cursed as a common, and
depth changes neither number. While it holds, the item cannot be unequipped and delivers `CURSE_MULT`
of everything the quality and `iLvl` dials produced. Curing multiplies by nothing — **the true item is
still there to divide back out**, which is what "curing restores it completely" means arithmetically.

**A subtractive penalty could not do this job.** A flat `−N` would swamp a shallow item and vanish
against a deep one, and it could not be undone without storing what the item was before. A multiplier
is reversible by construction, so a cursed item never needs a second stat model shadowing it.

**The gamble concentrates itself on the good items, and nothing here makes it do so.**
[Identification on drop](#identification-on-drop) already falls as quality rises, so the *unidentified* pool is a much richer
slice of the drop stream than the stream is:

| Depth | Unidentified | Epic+ of all drops | Epic+ of the unID pool |
|---|:--:|:--:|:--:|
| dlvl 1 | 12% | 1.1% | **5.7%** |
| dlvl 20 | 24% | 10.6% | **27.9%** |
| dlvl 43 | 30% | 16.8% | **35.7%** |

The item you are most tempted to put on unidentified is the one most likely to be excellent, and it
carries the same flat 15% as everything else. That is the whole design, and it costs no machinery
beyond the ID curve that was already there.

### Richer sources — chests and vaults

```
quality_roll(depth + RICHER_OFFSET)                              // RICHER_OFFSET = 15 † ≈ one band
```

A chest or vault rolls its quality **one band deeper** than the floor it sits on
([Richer sources](EQUIPMENT.md#richer-sources--one-band-deeper-and-that-is-the-whole-rule)) — implemented as
an offset to the *depth the weights are evaluated at*, not as a separate table, so there is one quality
curve in the game and chests simply read it further along. **This is also the only way a band-I player
sees a Legendary**, since a dlvl 10 chest evaluates at dlvl 25.

> **The weights read `mlvl` *uncapped*, and only the weights do.** `iLvl` clamps at 30 because item
> **power** is meant to stop climbing when character level does ([Item level](#item-level)) — but
> **quality** is the other dial and nothing asks it to stop. Clamping both made the offset a no-op over
> the last seven floors: `depth + 15` mapped to the same capped `mlvl`, so a dlvl-50 vault rolled
> *precisely* what the floor beside it rolled, and the richer-source rule silently stopped existing
> exactly where the game most promises it. The uncapped tail is also the whole of what
> [EQUIPMENT.md's "band V"](EQUIPMENT.md#richer-sources--one-band-deeper-and-that-is-the-whole-rule)
> ever meant: the stretch a band-IV rich source shifts into and no floor occupies. The **Unique**
> lerp is the one rung that still clamps, so its stated `0.1 → 0.3` range stays literally true.

### The Halfling's Fortune

```
w_rare, w_epic, w_legendary, w_unique  ×= HALFLING_FORTUNE       // 1.5 †
```

Applied to the **quality weights only, never to `iLvl`** — the distinction
[EQUIPMENT.md](EQUIPMENT.md#the-quality-ladder) draws deliberately. `iLvl` is the depth treadmill every
character rides; the quality roll is the luck layer on top, and a luck intrinsic should touch luck.

---

## Stat lines

```
line(iLvl, quality, which) = max(1, round( QUALITY[quality][which] · (LINE_BASE + LINE_PER_ILVL · iLvl) ))
                                                          // LINE_BASE = 6.75 †, LINE_PER_ILVL = 0.33 †
```

| Quality | Primary mult | Secondary mult | Lines |
|---|:--:|:--:|:--:|
| **Common** | — | — | 0 |
| **Uncommon** | 0.5 | — | 1 |
| **Rare** | 0.75 | 0.4 | 2 |
| **Epic** | 1.0 | 0.6 | 2 |
| **Legendary** | 1.4 | 0.9 | 2 |
| **Unique** | 1.8 | 1.2 | 2 (hand-designed) |

| iLvl | Uncommon | Rare | Epic | Legendary | Unique |
|---|:--:|:--:|:--:|:--:|:--:|
| 1 | +4 | +5 / +3 | +7 / +4 | +10 / +6 | +13 / +8 |
| 10 | +5 | +8 / +4 | +10 / +6 | +14 / +9 | +18 / +12 |
| 20 | +7 | +10 / +5 | +13 / +8 | +19 / +12 | +24 / +16 |
| 30 | **+8** | **+12 / +7** | **+17 / +10** | **+23 / +15** | **+30 / +20** |

**A stat line is a number you can read, and it has to be.** Every formula reads the raw score, with
nothing subtracted, divided or rounded ([Scale](STATS.md#scale--the-score-is-the-number)), so **every point of a stat moves every derived
number** — there is no odd point to be thrown away, and no upgrade that resolves to nothing. That is
what lets a line be a *legible* +17 rather than an inscrutable +2.

> **Quality separates on the stat line at every depth, and that is a change of rule.** A dlvl-3
> Legendary is a bigger stat stick than the Rare beside it (+7 against +4), *as well as* a better
> item — more armor, more attack, a second line where the Rare has one. The older design had every
> tier tie at `+1` on a shallow item and ratified the tie, but that was an artifact of a ladder whose
> whole range was `+1..+4`: it made quality unreadable on the stat line for the first ten floors.
> Quality still buys **breadth and magnitude of attack/armor** and `iLvl` still buys stat size —
> [EQUIPMENT.md's](EQUIPMENT.md#why-it-scales-smoothly) "quality buys breadth more than raw
> attack/armor" holds — but the stat line is no longer silent about which tier you are holding.

### Identification on drop

```
P(identified) = clamp(ID_BASE − ID_PER_RANK · qualityRank, 0.05, 1)      // 0.95 †, 0.18 †
```

| Common | Uncommon | Rare | Epic | Legendary | Unique |
|:--:|:--:|:--:|:--:|:--:|:--:|
| 95% | 77% | 59% | 41% | 23% | **5%** |

**The chance falls as quality rises, so the identification loop bites exactly where it is interesting**
([Gear identification](EQUIPMENT.md#gear-identification)). A plain iron sword is obviously a plain iron
sword; a Legendary is not, and a Unique essentially never announces itself. That also makes the ID
altar and the Scroll of Identify worth their gold *late*, rather than being a tax on every common drop
you step over in Band I.

**This curve is also what aims the curse**, though it says nothing about curses. Because the good
rungs are the quiet ones, the unidentified pool skews rich — and the curse rides every rung at the
same flat rate ([The curse roll](#the-curse-roll)). So the temptation and the risk arrive on the same item, and the
identification services are worth their gold for two reasons at once rather than one.

### Smart loot — the bias as a number

```
if chance(g, PRIMARY_LINE_RATE):  primary line ← the character's class primary   // 0.6 †
else:                             primary line ← a random stat
secondary line ← the class secondary  or  CON        // an even split
```

**`PRIMARY_LINE_RATE = 0.6` is what "a soft bias, not a filter" means as a number**
([Smart loot](EQUIPMENT.md#smart-loot--class-aware-rolls-a-soft-bias-not-a-filter)). Two in five drops
still roll someone else's stat — which is what keeps the shops worth visiting, gives the trade-and-sell
loop something to trade, and stops the floor feeling like a vending machine.

---

## Drop sources and volume

```
n_items  = round(ITEM_BASE + ITEM_GROWTH · mlvl(depth))          // 4 †, 0.20 † — GENERATION.md
n_chests = rand(g, 0, 2)                                          // GENERATION.md
```

Both belong to [the spawn budget](GENERATION.md#the-spawn-budget) and are restated here only because
they set the volume the accumulation below runs on. **Monsters do not drop items** as a separate
channel — [Drop sources](EQUIPMENT.md#drop-sources) puts loot on the floor and in containers, and
treasure is **gold on pickup**, never an item ([CONSUMABLES.md](CONSUMABLES.md)).

---

## Closing the loop — what a descent actually accumulates

**This is the point of the pass.** Every pool size, pool ordering and survivability figure elsewhere in
the bible rests on *how much stat a character is carrying at a given depth*. Until this doc existed,
that was a stated assumption. Simulating a reference descent — one floor per depth, keeping the best
item per slot across **9 stat-bearing slots** (weapon, shield, body, head, hands, feet, two rings,
amulet) — derives it instead:

| Depth | Primary | Secondary | Rare-or-better per floor |
|---|:--:|:--:|:--:|
| dlvl 1 | +9 | +3 | 1 |
| dlvl 5 | +36 | +18 | 2 |
| dlvl 11 | **+69** | +16 | 2 |
| dlvl 20 | +115 | +68 | 5 |
| dlvl 26 | +121 | +72 | 1 |
| dlvl 35 | +139 | +84 | 5 |
| dlvl 43 | +153 | +95 | 7 |
| dlvl 50 | **+178** | +57 | 4 |

**The reference is the median of 200 seeded descents, read at dlvl 50, not at dlvl 43.** Both of those
matter and both were once wrong. A single seed lands anywhere in a wide band — the one this table was
first pinned to sat 5% under the mean — and the run does not stop when the character stops levelling:
**seven more floors of iLvl-30 drops follow the level cap**, and the primary is still climbing
through all of them. The bolded row is what the rest of the bible computes against.

| At dlvl 50 | Primary | Secondary | CON | Legendary slots | Unique slots |
|---|:--:|:--:|:--:|:--:|:--:|
| median kit | **+178** | +57 | +57 | **4.9** | **0.5** |

**A finished character wears four to six Legendaries and about half a Unique**, which is the outcome
the [quality weights](#the-quality-roll) are tuned to rather than a consequence of them. One Unique
across a whole descent is a story; two is a different game, and nine slots of Legendary is the
difference between a kit you assembled and a kit you were handed.

Those bold figures are the numbers [STATS.md's](STATS.md#resources--three-first-class-pools) pools,
[MOBS.md's](MOBS.md#what-survivability-actually-measures) survivability model and every stat-derived
term in [RESOLUTION.md](RESOLUTION.md) are computed against. **They are now derived rather than
assumed**, which is the difference between a bible whose numbers are consistent and one whose numbers
merely look consistent.

### Gear is the largest single source, and the ladder is legible at every depth

A class-shaped roll starts its primary at **24** and the class's growth column adds **+58** on a
Warrior's STR, so **+178 of gear finishes the run near 260** — gear is **69%** of that, against 22%
from levelling and 9% from the roll
([Where a statline comes from](STATS.md#where-a-statline-comes-from--the-roll-the-matrix-the-gear)). Those shares are *measured*, not targeted:
what the design holds to is that gear is the biggest term without being the whole character, and that
nothing caps it — so **every primary roll matters all run**, including the last one on dlvl 50.

**A single stat line spans +8 to +30 at depth** — Uncommon 8, Rare 12, Epic 17, Legendary 23, Unique
30 — so quality is readable *on the stat line* rather than only on armor and attack. At a narrower
scale it was not: the whole ladder fit inside `+1..+4`, Rare and Epic were identical, and every tier
floored to the same `+1` on a shallow item. **`LINE_BASE` carries most of a shallow line and
`LINE_PER_ILVL` the growth**, which is what keeps early gear tracking the threat curve — a flatter
split let gear fall to half the curve through Band I, because the old `max(1, …)` floor had been
quietly propping shallow items up.

The bound on power is therefore **the size of the coefficients** ([Constants](RESOLUTION.md#constants)), not a ceiling on
the score.

### Pacing

- **A meaningful upgrade every floor or two.** Past band I a floor yields **3.3 rare-or-better items**
  on average, against 9 stat-bearing slots — so most floors improve something, and no floor replaces
  your kit.
- **First Legendary around dlvl 17**, from a floor drop; earlier from a chest, which rolls a band
  deeper.
- **A Unique is not something to plan around.** At 0.07–0.37% a full descent expects about half of one, and
  the reliable route to one is the Black Market ([Uniques are Black-Market-only](TOWN.md#uniques-are-black-market-only)) —
  which is what makes CHR's endgame payoff real rather than notional.

---

## Constants

| Constant | Value | Constant | Value |
|---|:--:|---|:--:|
| `W_COMMON_BASE` / `DECAY` | **100 / 2.2** † | `W_UNCOMMON_BASE` / `GROW` | **30 / 1.0** † |
| `W_RARE_BASE` / `GROW` | **8 / 1.0** † | `CURSE_RATE` / `CURSE_MULT` | **0.15 / 0.75** † |
| `W_EPIC_BASE` / `GROW` | **1 / 0.6** † | `W_LEG_GROW` | **0.45** † |
| `W_UNIQUE_LO` / `HI` | **0.1 / 0.6** † | `BAND_II_DEPTH` | **11** |
| `RICHER_OFFSET` | **15** † | `HALFLING_FORTUNE` | **1.5** † |
| `LINE_BASE` / `LINE_PER_ILVL` | **6.75 / 0.33** † | `PRIMARY_LINE_RATE` | **0.6** † |
| `ID_BASE` / `ID_PER_RANK` | **0.95 / 0.18** † | `STAT_SLOTS` | **9** |
| `ITEM_BASE` / `ITEM_GROWTH` | **4 / 0.20** † | | |

---

## The self-check

| Assertion | What its failure looks like without the check |
|---|---|
| Legendary and Unique have **zero** weight in band I | A rule enforced by a small probability, which is not enforced |
| Both open at band II | A tier gated out of the game by an off-by-one |
| Unique stays under 0.5% at every depth | The rarest tier becoming ordinary somewhere deep |
| Common decays monotonically with depth | Loot that stops shifting richer partway down |
| A chest out-rolls a floor drop **at every depth, including past the `mlvl` cap** | Containers being worth no more than the floor around them — which was true past dlvl 43 while the check only sampled mid-run |
| Fortune moves quality and never `iLvl` | A luck intrinsic quietly becoming a power intrinsic |
| The curse is a flag — the ladder holds no negative rung | The old model creeping back as "just one more quality row" |
| The curse penalty never inverts the item | A curse that makes an item worse than not having one |
| The penalty is a pure multiplier | A curse that cannot be fully undone, so "cure restores it" quietly stops being true |
| The unID pool out-rolls the drop stream on Epic+ | A gamble that lands on items nobody wanted to gamble on |
| The uncurse fee tracks value, not depth | A fee that is punitive on junk and a bargain on jackpots |
| Every line that exists is worth at least +1 | Uncommons that roll a line worth nothing |
| Quality separates the stat line at deep `iLvl` | A ladder whose top three rungs are identical |
| A shallow Legendary is **not** a bigger stat stick than a shallow Rare | Band I trivialised by one lucky chest |
| Simulated gear matches `GEAR.mid` / `GEAR.deep` / `GEAR.end` within ±3 | Every pool and survivability number in the bible resting on a wrong assumption |
| An endgame kit holds **4–6 Legendary** and **0–1 Unique** slots | Drop weights tuned to read well rather than to seat a kit |
| Gear accumulation is monotonic | A descent that can make you weaker |
| 1–4 rare-or-better per floor past band I | A loot pace that is either a drought or a flood |
| The primary is still climbing from dlvl 43 to 50 | The seven post-cap floors being dead weight |

---

## Deferred — what the balance pass decides

- **Every `†` constant**, as ever.
- **Attack and armor magnitude per `iLvl` and quality.** This doc sets the **stat** lines; the
  attack/armor half is [EQUIPMENT.md's](EQUIPMENT.md#damage-profile--accuracy-vs-variance) table, and it
  is the load-bearing gap — three constants elsewhere are currently propped against a provisional
  weapon profile living in the harness.
- ~~**The armor-family defense↔stat-line split**~~ — **done**, and keyed on the tier a family occupies
  *for your class* rather than on the family ([the split](EQUIPMENT.md#the-defencestat-line-split)).
- **Prices**, which are [TOWN.md's](TOWN.md) — an item's gold value is a function of `iLvl` and quality
  and belongs with the buy/sell spread rather than here.
- **The 43 Unique designs' own numbers** ([Uniques & named items](EQUIPMENT.md#uniques--named-items)); they are
  hand-designed by definition and only their *drop weight* is set here.

## References
- [EQUIPMENT.md](EQUIPMENT.md) — what an item *is*: slots, [the quality ladder](EQUIPMENT.md#the-quality-ladder), armor families, [item power](EQUIPMENT.md#item-power--quality--item-level)
- [PROGRESSION.md](PROGRESSION.md) — [`mlvl(depth)`](PROGRESSION.md#the-scaling-spine--mlvl-and-the-xp-curve), which `iLvl` tracks
- [GENERATION.md](GENERATION.md) — [the spawn budget](GENERATION.md#the-spawn-budget) and [placement](GENERATION.md#placement-rules) that put loot on the floor
- [STATS.md](STATS.md) — what the accumulated stats do: [the modifier](STATS.md#scale--the-score-is-the-number), [the pools](STATS.md#resources--three-first-class-pools)
- [TOWN.md](TOWN.md) — the other half of the economy: prices, stock, and the Black Market's Uniques
