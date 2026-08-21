# Neomoria — Town & Shops (breadth pass)

The safe hub at the top of the descent and the loop between dives: **sell** loot, **restock**
consumables and gear, **identify** and **uncurse**, **stash** what you're not carrying, then
re-dive via the **Waystone**. This is also the home of the **Charisma economy** (buy/sell prices
+ starting gold — [The six stats](STATS.md#the-six-stats)) and the **free ID altar** ([Gear identification](EQUIPMENT.md#gear-identification)).

**Now written** ([The price formula](#the-price-formula)): prices, the CHR formula, stock size, restock
cadence, and how steeply shop quality tracks depth. This fixes the *shops, the stock model, the
utilities, and the economy structure* — not the numbers.

## Decisions

- **Town = DL 0**, a **safe hub** (no dungeon combat), with a **stable layout** — *not* regenerated
  (unlike dungeon floors, [Descent structure](PROGRESSION.md#descent-structure)), so the player learns it.
- **Shops are always open** in the initial design. *(A flavor **day/night** cycle — night-locked
  shops, swapping townsfolk — is **parked as a potential idea**, not part of the initial design;
  see [Utilities](#utilities).)*
- **Five shops:** General Store, **Smithy** (merged armor + weapons + implements; hosts the
  **Forge**), Magic Shop, Temple, Black Market — plus your **Home** (stash + bed), so the town is
  still **six numbered doors** ([The shops](#the-shops), [Utilities](#utilities)).
- **Stock is randomized + restocked + depth-scaled** ([Stock model](#stock-model--randomized--restocked--depth-scaled)): each shop holds a rotating random
  inventory whose quality ceiling tracks your **deepest level reached**.
- **Utilities:** the **free ID altar** + **uncurse** at the Temple; the **Forge** (stat re-roll)
  at the Smithy; your **Home** holds the **stash** + a **bed** (full heal) ([Utilities](#utilities)).
- **Charisma drives the economy:** buy/sell prices and starting gold ([The Charisma economy](#the-charisma-economy)).

---

## The town hub (DL 0)

The surface level: shops, the altar, your **Home** (stash + bed), and the Waystone anchor. No
dungeon combat and no hunger/light clock pressure (those are dungeon concerns); the only ambient
life is **flavor townsfolk** ([Utilities](#utilities)). You arrive here at character creation,
via the **Waystone** (town ↔ deepest level, [Descent structure](PROGRESSION.md#descent-structure)), by climbing the
DL1 up-stair, and — in **Casual** — on death (dive-loot dropped, stash + character kept, [Difficulty modes](PROGRESSION.md#difficulty-modes--casual-hardcore--graybeard) /
[Descent structure](PROGRESSION.md#descent-structure)).

The between-dives loop the town exists to serve: **sell** what you looted → **buy/restock**
consumables and any upgrade → **ID** unknown gear at the altar → **uncurse** if you got stuck →
**stash** what you don't want to carry → **rest** to full at your bed → **Waystone** back to the deeps.

---

## The shops

**Five shops** behind numbered doors ([Access & layout](#access--layout)), plus your **Home** (door 6, [Utilities](#utilities)). Each sells from its
category out of a rotating, depth-scaled stock ([Stock model](#stock-model--randomized--restocked--depth-scaled)); all prices are CHR-adjusted ([The Charisma economy](#the-charisma-economy)). Shops and
their **in-shop services** (the Forge in the Smithy, the ID altar & uncurse in the Temple) are
**always open** in the initial design. *(A night-lock is parked with the day/night idea — [Utilities](#utilities).)*

| # | Shop | Sells | Notes |
|:-:|------|-------|-------|
| 1 | **General Store** | Food, **light** (torches · lanterns · Oil Flasks), basic potions/scrolls, and misc catch-all | The staples; cheap, reliably stocked basics. The everything-else shop. Light stocking rule below. |
| 2 | **Smithy** | **Armor and weapons** — every slot and category, **incl. caster implements** (wand/staff/tome). Home of the **Forge** ([Utilities](#utilities)) | The merged **Armoury + Weaponsmith**: depth-scaled gear ([Implements](EQUIPMENT.md#implements-wand-staff--tome--how-casters-hold-a-weapon)–[Armor system](EQUIPMENT.md#armor-system--the-two-path-defense)), class primaries, off-weapons, implements — and stat re-rolls at the Forge. |
| 3 | **Magic Shop** | **Scrolls + potions** | The consumable-magic vendor ([CONSUMABLES.md](CONSUMABLES.md)) — the biggest supplier for the martials' "belt is their spellbook" ([Consumables](EQUIPMENT.md#consumables--the-shifted-gap)). |
| 4 | **Temple** | Utilities, not wares: the **free ID altar** + **uncurse** service ([Utilities](#utilities)) | The services hub. May also stock a few holy consumables (blessing/cure). |
| 5 | **Black Market** | Randomized high-rarity items from **any** category | Higher **rare/epic** (occasional legendary) odds than normal shops, at a **steep** CHR-adjusted markup; small stock that rotates fast. The gold sink for the impatient — **and the only shop that can roll a Unique**, at very low odds ([Uniques are Black-Market-only](#uniques-are-black-market-only)). |

Door **6** is your **Home** (stash + bed) — not a shop; see [Utilities](#utilities).

Everything in every shop is **buyable and sellable** ([The Charisma economy](#the-charisma-economy)) — you sell loot at the relevant shop
(gear to the Smithy, consumables to the Magic Shop); the General Store buys the catch-all.
**A cursed item is never junk** — curing it gives you the item at its true quality ([The curse](EQUIPMENT.md#the-curse--a-flag-on-any-item)).

**Light, specifically.** The light slot is a single ladder ordered by fuel
([Light & vision](CONSUMABLES.md#light--vision-light)), and how the General Store stocks it falls straight out of rules
already stated rather than adding new ones:

- **Torches — always in stock.** The floor of the ladder and the cheapest thing in town; you can
  always walk out of the General Store able to see.
- **Lanterns — up to the shop's depth ceiling.** Lantern tiers are cosmetic and ride iLvl bands
  ([Material tiers](EQUIPMENT.md#material-tiers--cosmetic-sprite-ladders)), so **Depth-scaled** ([Stock model](#stock-model--randomized--restocked--depth-scaled)) already governs which
  ones appear: bronze early, and the deep tiers only once you've been deep. No separate rule needed.
- **Oil Flasks — stocked, but only in Hardcore.** Refuelling doesn't exist in Casual, and the flask
  does nothing else, so stocking it there would sell the player a guaranteed-dead item.
- **The Magic Lamp is never here** — it's the light slot's **Unique** ([Light & vision](CONSUMABLES.md#light--vision-light)), so the
  General Store's shelf tops out at lanterns and the Lamp follows the Unique rule instead
  ([Uniques are Black-Market-only](#uniques-are-black-market-only)). No special case.

**Keys are the one thing gold cannot buy.** The General Store's **misc catch-all** ([The shops](#the-shops)) would
otherwise cover them, and it deliberately doesn't: a purchasable key turns every lock into a gold
cost, retiring the Rogue's lockpick and the STR force together ([Keys](CONSUMABLES.md#keys-key)). The Black
Market doesn't reach them either — its stock is *high-rarity* items, and a key is a commodity. So the
key is the **only** item in the game with no price anywhere.

---

## Stock model — randomized + restocked + depth-scaled

Three coupled rules, mirroring the drop model ([Item generation & smart-loot](EQUIPMENT.md#item-generation--smart-loot)) so town gear and dungeon
loot stay on the same power curve:

- **Randomized.** Each shop's inventory is a random draw from its category — not a fixed catalog.
  You browse what happens to be in stock, the classic "what've they got today."
- **Restocked.** Stock refreshes **each time you arrive in town from a dive** (Waystone or
  up-stair). A fresh random roll — you **can't reload for the same stock** (consistent with
  regenerating levels / no mid-level save, [Descent structure](PROGRESSION.md#descent-structure)), so town is a reason to *keep diving
  and coming back*, not a slot machine to scum.
- **Depth-scaled.** A shop's **iLvl and quality ceiling track your deepest level reached** — the
  same band curve as drops ([Quality roll](EQUIPMENT.md#quality-roll-shifts-richer-with-depth)). Early town sells band-I common/uncommon;
  once you've reached the Deeps, shops carry deeper, richer stock. **Shop stock stays competitive
  with dungeon drops the whole game** — depth-scaled so it's never far ahead of your descent and
  never left behind. This is load-bearing for the economy: because gold can always buy gear that
  rivals what you'd find, **Charisma's buying advantage stays live end-to-end** ([The Charisma economy](#the-charisma-economy)) rather than
  going dead once your drops outpace the shops. (The **Black Market** sits **one band deeper** than
  this, the same shift a chest or vault gets — [Richer sources](EQUIPMENT.md#richer-sources--one-band-deeper-and-that-is-the-whole-rule).)

*(How many items per shop, exact restock cadence, and how tightly the ceiling tracks depth are
balance-pass numbers.)*

### Uniques are Black-Market-only

**No ordinary shop ever stocks a Unique.** The General Store, Smithy, Magic Shop and Temple
([The shops](#the-shops)) draw from the six ordinary quality rungs — common through legendary
([The quality ladder](EQUIPMENT.md#the-quality-ladder)) — with their ceiling set by **Depth-scaled** like any other stock.
The **Unique** rung is cut out of that draw entirely.

**The Black Market is the sole exception**, at a **very low roll chance** on top of its already steep
markup and fast-rotating stock. So a Unique on the shelf is a windfall you might happen to catch, not
a rung you can shop through — the same fraction-of-a-percent treatment Uniques get as drops
([Quality roll](EQUIPMENT.md#quality-roll-shifts-richer-with-depth)). It is CHR's top-end payoff ([The Charisma economy](#the-charisma-economy)), not a meaningful
gold sink: at those odds it isn't a route to a build, and the roll chance is a balance-pass dial
([Deferred / next steps](#deferred--next-steps)).

**Mechanically it is a rich source, exactly like a vault.** Black Market stock rolls **one band deeper**
than your deepest level reached ([Richer sources](EQUIPMENT.md#richer-sources--one-band-deeper-and-that-is-the-whole-rule)), which is the whole of "high-rarity stock" — no
bespoke shop table. Two things follow, and the second is the reason to walk in early:

- **At the bottom it rolls off the tail past the last floor** — the stretch of the curve no floor ever
  occupies, and the richest draw in the game
  ([Richer sources](EQUIPMENT.md#richer-sources--one-band-deeper-and-that-is-the-whole-rule)). That is what
  makes a late-run Black Market visit worth banking for.
- **It is the one shop that can beat the band-I Unique gate.** Ordinary drops can't produce a Legendary
  or Unique in the first ten floors ([Uniques & named items](EQUIPMENT.md#uniques--named-items)); the Black Market, rolling a band deeper,
  can — so alongside dungeon chests it is the early game's only route to one. Fitting for **the gold
  sink for the impatient** ([The shops](#the-shops)).

This covers **every** Unique in every slot, so nothing needs naming individually — the **Magic Lamp**
is the light slot's Unique ([Light & vision](CONSUMABLES.md#light--vision-light)) and reaches town by this rule like any
other.

**Keys are the opposite case — no shop at all** ([Keys](CONSUMABLES.md#keys-key)): too cheap and commodity-like
for the Black Market, and deliberately withheld from the General Store.

---

## The Charisma economy

Charisma is the one creation-only stat ([The six stats](STATS.md#the-six-stats)), and **town is where it cashes
out** — its entire job is here:

- **Starting gold** scales with CHR at creation (a high-CHR character starts richer).
- **Buy price** = item base value × a **buy multiplier that falls as CHR rises** (high CHR → you
  pay less).
- **Sell price** = base value × a **sell multiplier that rises with CHR** — but always **below**
  the buy price (the shop's margin), so you can't arbitrage.
- The spread between buy and sell narrows with high CHR and widens with low CHR — a low-CHR
  character is "robbed blind" ([The six stats](STATS.md#the-six-stats)), with **no +CHR gear to buy their way out** — bar the rare
  **Unique Crown**, which trades armor for CHR ([Uniques & named items](EQUIPMENT.md#uniques--named-items)). That's the
  deliberate creation-time tradeoff (crowns are rare Unique drops, not a reliable outlet).
- **The tradeoff** is the creation-time **power-now vs. purchasing-power-later** axis owned by
  [The six stats](STATS.md#the-six-stats) — town is simply where it cashes out: high CHR pays a small early-combat
  price to **buy the gear it wants all run** (shops stay competitive with drops, [Stock model](#stock-model--randomized--restocked--depth-scaled)); low CHR banks
  those points for a stronger early game but leaves gearing to **luck-of-the-drop** and pays a shop
  premium. Neither is a trap.
- The **Black Market** applies the same CHR math over a much steeper base markup — which sharpens
  the tradeoff at the top end: a **low-CHR** character struggles to ever bank enough to use it
  (the markup compounds the poor prices), while a **high-CHR** character gets **real access** to
  its rare/epic stock — **and to the Unique rung no other shop can roll at all**
  ([Uniques are Black-Market-only](#uniques-are-black-market-only)). The Black Market is where high CHR pays off most: the price
  break is the everyday part, and that ceiling is the top end of it.
- The **ID altar is free** (no gold, no CHR — [Gear identification](EQUIPMENT.md#gear-identification)); the **uncurse** service
  *is* a CHR-adjusted gold fee ([Utilities](#utilities)).

**Gold sources:** selling loot (the main one), monster gold drops, floor coins and gems (`Money`
sprites — [DAWNLIKE.md](DAWNLIKE.md)), and chests.

### The price formula

> **This section pins numbers**, on [GENERATION.md's terms](GENERATION.md#notation): every constant
> carries a **starting value marked `†`** and every assertion is checked by the
> [balance harness](TECH.md#the-balance-harness).

```
value(iLvl, quality) = round((VAL_BASE + VAL_PER_ILVL · iLvl) · VAL_QUALITY[quality])   // 6 †, 2.2 †
buy_mult(CHR)        = max(BUY_FLOOR,  BUY_BASE  − BUY_PER_CHR  · CHR)      // 0.70 †, 1.195 †, 0.013 †
sell_mult(CHR)       = min(SELL_CEIL,  SELL_BASE + SELL_PER_CHR · CHR)      // 0.60 †, 0.221 †, 0.0086 †
starting_gold(CHR)   = START_GOLD_BASE + START_GOLD_PER_CHR · CHR           // 105 †, 13 †
```

**An item is priced off the same two dials that made it** — `iLvl` and quality
([Item power](EQUIPMENT.md#item-power--quality--item-level)) — so nothing needs a price list.

The reachable range is the **9–26 roll band** ([Scale](STATS.md#scale--the-score-is-the-number)) widened by
race, whose ends are the Halfling's **+5** and the Orc's **−3** ([Races](RACES-CLASSES.md#races)):

| CHR | Buy | Sell | Spread | Starting gold |
|:--:|:--:|:--:|:--:|:--:|
| **6** *(Orc on the band floor)* | **112%** | 27% | 4.10× | 183 |
| 9 *(the band floor — a dumped roll)* | 108% | 30% | 3.61× | 222 |
| 15 *(neutral)* | **100%** | **35%** | 2.86× | **300** |
| 24 *(an invested roll)* | 88% | 43% | 2.07× | 417 |
| **31** *(Halfling on the band ceiling)* | 79% | 49% | 1.62× | 508 |

**Low CHR pays *over* list price**, which is the point: the three lines are set so that **CHR 15, the
neutral roll, pays exactly list, sells at exactly `SELL_BASE`, and starts with exactly 300 gold**. Being
bad at this costs you rather than merely failing to save. The spread runs from **4.10× to 1.62×** across
the reachable range, and it never inverts.

> **The three `BASE` constants read oddly, and that is the honest form.** Every formula in the bible
> takes the **raw score** ([Scale](STATS.md#scale--the-score-is-the-number)), so a `BASE` is by definition the value the line
> takes at **CHR 0** — a score nobody can roll. What each one is *chosen* for is the value at CHR 15,
> which is the row in bold. The alternative is to write `BUY_AT_NEUTRAL − BUY_PER_CHR · (CHR − 15)`,
> which reintroduces the subtracted neutral this system exists without and hides one constant inside
> another. Stating the intercept is worse to read and better to tune.
>
> **The per-point coefficients are much smaller than the other five stats', and deliberately.** CHR is
> **creation-only** — its whole range is the roll band widened by race, where every combat stat picks up
> a growth column and a gear line on top ([Where a statline comes from](STATS.md#where-a-statline-comes-from--the-roll-the-matrix-the-gear)). A
> coefficient sized for a stat that reaches 260 would make the shop spread absurd over a range of 25.
>
> **Neither guard binds anywhere in the reachable band.** `BUY_FLOOR` and `SELL_CEIL` exist so the
> spread cannot invert under a future retune; at these constants the extremes are 79% and 49%, well
> inside both. A guard that clips the invested end is worse than no guard, because it makes the last
> few points of CHR buy nothing.

| Quality | Value | Buy | Sell | Forge re-roll | Uncurse |
|---|:--:|:--:|:--:|:--:|:--:|
| Common | 72 | 72 | 25 | 43 | 40 |
| Uncommon | 130 | 130 | 46 | 78 | 52 |
| Rare | 230 | 230 | 81 | 138 | 92 |
| Epic | 396 | 396 | 139 | 238 | 158 |
| Legendary | 720 | 720 | 252 | 432 | 288 |
| **Unique** | **1,800** | 1,800 | 630 | 1,080 | 720 |

*(at iLvl 30 and CHR **15**, the neutral roll — so buy is list price. Fees: **uncurse** 40% † of value with a **40g** † floor, **Forge re-roll**
60% † of value, **bed** 15 †, **lantern refill** 25 †. Shops hold **12 slots** † and restock every
**400 turns** †; the Black Market marks up **2.5×** †.)*

#### The dump-stat watch, answered

[STATS.md](STATS.md#parked--deferred) flags CHR as a dump-stat risk: it is creation-only, no ordinary
gear touches it, and its entire value is this spread plus the
[Black Market gate](#uniques-are-black-market-only). That is now measurable rather than a worry.

**Across a full descent to dlvl 43, selling what you do not keep earns 13,357g at CHR 9 and 19,114g at
CHR 24** — a **5,757g edge on selling alone**, before the cheaper buying is counted. At deep Epic
prices — which the dumped character is *also* paying 108% of — that is **about thirteen and a half
extra items**. CHR is not a dump stat at these constants; if the balance pass moves them, this is the
number to re-check.

> **The endpoints are a dumped roll against an invested one, both inside the band and race-neutral** —
> CHR 9 is the floor of the 9–26 roll ([Scale](STATS.md#scale--the-score-is-the-number)) and 24 is what a
> roll shaped toward CHR seats, the same shape choice any other stat gets. That is the comparison the
> question actually asks. The figure is computed once, in the harness, and read by both the report and
> the page ([the balance harness](TECH.md#the-balance-harness)) — it previously had two implementations
> scoring two different CHR pairs, and the docs cited both.

### Treasure is gold, not an item

**Coins, gems, bars and jewelry convert to gold the moment you pick them up.** They never enter the
inventory, never carry weight, and are never sold — so there is **no third "valuables" item
category**: everything you carry is either gear you equip or an item you use
([CONSUMABLES.md](CONSUMABLES.md) — the two categories).

A sell-only item class would add pack management whose only decision is *"do I have room"* — the
same bookkeeping the design already refused for ammo ([Ranged munitions](CONSUMABLES.md#ranged-munitions--not-consumables)) and mining
([Mining](EQUIPMENT.md#mining--cut-aesthetic-only)). **Gear is what you haul out to sell**, and it already carries the
carry-capacity tension STR owns ([The six stats](STATS.md#the-six-stats)) — treasure doesn't need to duplicate it.

**So the `Money` sheet's 60 sprites are floor-pickup art, not an item roster** — they show *what you
found*, while the gold is a number. The sheet pairs **dull** and **gleaming** versions of twelve gem
colors, which reads as a free low-versus-high value cue with no rule behind it. Its modern and
NetHack-tool entries (banknotes, tinfoil hats, luckstone/loadstone/touchstone, lenses) are excluded
on the usual grounds ([No-tier slots](EQUIPMENT.md#no-tier-slots--randomized-appearance)).

---

## Utilities

Town does more than buy/sell — the services are half the reason to come back:

- **ID altar (free) — Temple.** The universal identify service, no gold cost — **this is the ID
  service's home**. Identifies gear per-item (the gear-side mechanic is 
  [Gear identification](EQUIPMENT.md#gear-identification)) and reveals a consumable's appearance-class ([Identification of consumables](CONSUMABLES.md#identification-of-consumables)). There is
  **no identify spell**; the field alternative is the (uncommon) Scroll of Identify. It sits
  **inside the Temple** (with the uncurse service, below).
- **Uncurse — Temple priest.** Lifts the curse from **one item you choose**, worn or carried, and
  **restores it completely** — full stats, full value, an ordinary item of its true quality
  ([The curse](EQUIPMENT.md#the-curse--a-flag-on-any-item)). The option for classes without the Priest's **Remove Curse**
  ([Priest](ABILITIES.md#priest--healing-wards--radiant-judgment)) and for players out of **Scroll of Remove Curse** ([Scrolls](CONSUMABLES.md#scrolls-scroll--44-variants-43-in-the-appearance-pool)) —
  both of which clear **every** curse on you at once, which is what the class slot and the item slot
  are buying over the counter.
  **The fee scales with what the item is worth**, not with how deep it dropped: 40g † to shed a bad
  common you got stuck with, 720g † to claim a Unique you gambled on and won. Priced against `iLvl`
  alone it would run backwards against the only decision it governs — punitive on junk, a bargain on
  a jackpot.
- **The Forge — Smithy.** Pay a **gold fee** to **re-roll an item's stat lines** — it runs the
  roll **as if the item dropped again** (same **quality & iLvl**, class-aware — 
  [Smart loot](EQUIPMENT.md#smart-loot--class-aware-rolls-a-soft-bias-not-a-filter)), so the result can land **better *or* worse**. It **never changes the item's type, quality,
  or iLvl** — stats only. The safety valve behind **smart loot** and a gold sink for the flush. It
  sits **inside the Smithy** ([The shops](#the-shops), the merged armor/weapon shop), like the ID altar inside the Temple.
- **Home — your stash & bed (door 6).** A personal building on the hub, not a shop:
  - **Stash / chest** — persistent per-character storage to **deposit items and shed carry-weight**
    (over your STR capacity = **Slowed**, [Turn economy](STATS.md#turn-economy--1-action--1-turn)). Contents **persist across dives**;
    in **Casual** they survive death (keep character + stash, lose only the dive's loot — PROGRESSION
    [Descent structure](PROGRESSION.md#descent-structure)); in **Hardcore** the stash dies with the character (permadeath). It holds **40 †** slots ([The price formula](#the-price-formula)).
  - **Bed** — sleep to **fully restore HP, Mana, and Stamina** (a free, safe full-rest between
    dives).

### Day / night — PARKED (potential idea, not in the initial design)

**Deferred out of the initial design; kept as a possible later addition.** In the initial design
**shops are always open** and the ambient townsfolk are **static flavor** (beggars, drunkards,
civilians — [MOBS.md](MOBS.md)). If revisited, the idea was: a **global step counter** flips
**day ↔ night** (dungeon steps count too, so you surface at whatever time it is), with two light,
recoverable teeth — **shops (and their in-shop services) lock at night**, and **ambient townsfolk
swap** to **petty thieves** that pickpocket gold (dropped on death, so recoverable). Sleeping in
the bed would reset to morning. It's a low-teeth Umoria homage, easily bypassed by resting, so it
was judged not worth the build cost for v1 — revisit only if the hub wants more texture.

**Sleeping always wakes you at morning** — the bed resets the counter to morning and never
advances you into night, so a daytime nap just starts the day over (and heals). *(Steps-per-phase,
and how much gold a thief lifts, → balance pass.)*

---

## Access & layout

### A surface village — fixed in plan, seeded in detail
The hub is a **surface village** — open-air, above the Worked Upper Mines
([DUNGEON.md](DUNGEON.md)). Its **plan is authored and never varies**: one main street, six numbered
doors three to a side, the Waystone and your spawn at the left end, the dungeon entrance at the right.
Its **detail is assembled from the run's seed** — which shop stands behind which door, each building's
footprint, whether the street opens into a plaza, where the smallholding sits — and then **never changes
again for that character**, because DL0 draws from a seed substream rather than the live stream
([The town](GENERATION.md#the-town-dl-0--assembled-not-carved)).

That is deliberately the opposite of a dungeon floor, which re-rolls on every visit
([Descent structure](PROGRESSION.md#descent-structure)). **The village you walk back into is always the one
you left**, so its geography becomes familiar over a run — which is the whole point of a hub — while a
different character gets a different village instead of the same six doors in the same six places
forever. Nothing about it is written to the save; the seed is enough to rebuild it
([Persistence & save format](TECH.md#persistence--save-format)).

Built entirely from already-bound DawnLike terrain families — **no original art** and **no new
binding** ([Art — DawnLike-derived only](DAWNLIKE.md#art--dawnlike-derived-only)); the full list is [the town terrain package](#the-town-terrain-package--one-shell-six-kits) below. The village is
**bounded by woodland** — a belt of trees three deep on every side, which blocks as firmly as a wall — so
you can't wander off the map; the **only way down is the dungeon entrance**.

> **Not from the `Map` sheet.** An earlier draft said the town's larger structures came from `Map`.
> They can't: that sheet is **world-map iconography** — `Map_town`, `Map_city`, `Map_castle`,
> `Map_palace`, `Map_homestead` are each a whole settlement drawn as a **single 16×16 pin**, not a
> building you walk into, and the rest is trails, rivers and bridges at map scale. All 155 `Map`
> rows (and 263 `Hill`) are correctly stamped `unused` as overworld
> ([DAWNLIKE.md](DAWNLIKE.md#the-terrain-pass--families-not-sprites)); the town's buildings are `wall/fort` faces over `floor/brick`
> interiors like every other walkable interior in the game.

### The town terrain package — one shell, six kits

The town is authored the same way a biome is ([the biome ladder](DUNGEON.md#preliminary-biome-ladder)): it names **families**, not
sprites, and the family is the unit of decision because each terrain sheet carries its own variants
along ([the terrain pass](DAWNLIKE.md#the-terrain-pass--families-not-sprites)). **Every family below is already bound** — the town costs
placement only.

| Zone | Families | Notes |
|------|----------|-------|
| **Main street & plaza** | `floor/tile` | Grey stone paving — the walkable spine from the Waystone end to the entrance |
| **Lawn & verges** | `floor/grass` + `ground/grass` · `ground/flowers` · `ground/scrub` | The green between buildings. `Ground` scatter is keyed by *form*, so flower colour and grass density are free variety on one family |
| **Paths & margins** | `floor/dirt` + `ground/pebbles` · `ground/rocks` · `rubble/boulder` | The worn band where paving meets grass, and the approach to each door |
| **Building interiors** | `floor/brick` | **One shared shell for all six.** The shops are told apart by their kit, not their floor |
| **Faces & interior walls** | `wall/fort` | DawnLike's timber-beam wall — the village's whole visual key |
| **Doors** | `door/wooden` | `closed-*-front` for the six entrances. **Stock and unnumbered** — the digit sits on a signpost beside the door, not on the door ([One main street](#one-main-street-arrive-left--descend-right)) |
| **Door numbers** | `sign/number-1` … `sign/number-6` | Six signposts, one per door: `Decor_sign-a`'s blank board carrying an `SDS_8x8` digit in DB16 white, authored by `edits.js` ([One main street](#one-main-street-arrive-left--descend-right)) |
| **Storefront glass** | `decor/window` | The 8-piece window set, tiled into the faces |
| **Boundary** | `flora/oak` · `flora/pine` | **Woodland, and nothing else** — a belt of trees at least **three deep** on every side. Trees block, so it bounds the village as firmly as a wall would, and it is what DawnLike's own reference town does. Depth is the requirement, not decoration: a flora tile fills a corner only when all three cells around it match, so a one- or two-cell belt can never produce an interior tile and comes out as a row of lone trees ([the `Tree` dialect](DAWNLIKE.md#the-terrain-pass--families-not-sprites)). The two families are the *light* pair (`Tree_light-oak-*`/`light-pine-*`), drawn against exactly the `grass`/`day` the town pins; `flora/oak-dark` and `flora/pine-dark` are their shaded twins |
| **Smallholding** | `floor/plowed` + `ground/crop-corn` · `crop-fruit` · `crop-herb` · `crop-vegetable` | The plot the farmers belong to, off the street |
| **Plaza water** | `decor/fountain` · `decor/basin` | The one animated prop on the floor |
| **Dungeon entrance** | `stairs/large` | The down-stair at the right end into the Worked Upper Mines ([Layout generation](DUNGEON.md#layout-generation)) |

**One lighting step, pinned.** Three separate variant axes offer the town a brightness choice, and it
takes the same answer on all three: floors run `day`/`dusk`/`morning`/`night`, walls run
`bright`/`lit`/`dim`/`dark`, and flora comes in light/`-dark` pairs. Town has **no FOV darkness and no
light clock** ([The town hub](#the-town-hub-dl-0)), so it pins **`day` floors + `bright` walls + the light flora** and
never varies them — a fixed midday village.

> **What that means for the parked day/night idea** ([Utilities](#utilities)): the other three steps are exactly
> the art a revival would need, already bound, which makes it the cheapest parked feature in the
> design. One caveat on the floor axis — those four are **time-of-day palettes, not a dimming
> curve** (`morning` renders stone tile cyan, `dusk` rims dirt red), so a revived cycle is a
> **palette swap per phase**, not a brightness ramp. The *wall* axis is a true brightness ladder.

**Six kits, one shell.** Each building's identity is its furnishings and **its own keeper** — no shop
shares a face with another. All `Decor`, all already-drawn art:

| # | Building | Keeper | Kit |
|:-:|----------|--------|-----|
| 6 | **Home** | *(yours)* | `decor/bed` · `decor/trunk` · `decor/mat` · `container/chest` (the stash) |
| 1 | **General Store** | `mob/shopkeeper-general` | `decor/shelves-food` · `decor/shelves-assorted` · `decor/board` (counter) · `decor/pot` · `container/barrel` |
| 2 | **Smithy** | `mob/shopkeeper-smithy` | `decor/armor-stand` · `decor/weapon-rest-left` · `decor/weapon-rest-right` · `decor/woodpile` · `decor/sparks` (the Forge, [Utilities](#utilities)) |
| 3 | **Magic Shop** | `mob/shopkeeper-magic` | `decor/shelves-crystal` · `decor/bottle-ornate` · `decor/pot-ornate` · `decor/candelabra-ornate` |
| 4 | **Temple** | `mob/shopkeeper-temple` | `decor/altar` (the free ID altar) · `decor/pew` · `decor/carpet` · `decor/candle` · `decor/throne` |
| 5 | **Black Market** | `mob/shopkeeper-black-market` | `decor/shelves-dusty` · `decor/board-spooky` · `decor/trunk` · `decor/webbing` |

**Five shops, five keepers.** Until this pass a single sprite — then role `mob/shopkeeper` — staffed all
five counters. Each now has a figure whose trade is legible at 16×16, so a player can tell whose door
they are in from the person behind the counter alone:

| Shop | Role | Sprite | Why this one |
|------|------|--------|--------------|
| **General Store** | `mob/shopkeeper-general` | `Humanoid_shopkeeper` | The **purpose-drawn shopkeeper** — the only sprite in the tileset actually built for the job. It belongs to the staples shop rather than being spent as a generic fallback. Cyan-robed, so it reads apart from the other four |
| **Smithy** | `mob/shopkeeper-smithy` | `Player_dwarf-expert` | A stocky, capped dwarf craftsman — the smith archetype, and the only candidate holding a *tool* rather than a weapon (`dwarf-barbarian`'s axe reads as stock, not trade; `brute` signals no trade at all) |
| **Magic Shop** | `mob/shopkeeper-magic` | `Player_wizard` | Blue robe, pointed hat, held book. The least ambiguous "sells scrolls and potions" figure in the set. `archmage` is the darker senior variant, held in reserve rather than bound |
| **Temple** | `mob/shopkeeper-temple` | `Player_bishop` | Red robe, gold pectoral cross, mitre — the clearest clergy silhouette, and it outranks the plain officiant, which suits the shop that hosts the free ID altar and the uncurse service. **Also avoids `Player_priest`, whose name would sit confusingly beside `player/priest`, the playable class** |
| **Black Market** | `mob/shopkeeper-black-market` | `Player_master-of-thieves` | Hooded, blade, green-and-gold — carries the steep-markup, fast-rotating, only-shop-that-rolls-a-Unique tone ([Uniques are Black-Market-only](#uniques-are-black-market-only)). `bandit` reads as a roadside robber, and `thief` is both plainer and blue enough to muddle with the Magic Shop |

> **All five are stamped and shipping.** The General Store's keeper is bound by `mobs.js` (which owns
> the `Humanoid` sheet, so its `as` override carries the rename); the other four by `npcs.js`. The two
> tools cannot drift on it: `npcs.js` refuses to run if `mob/shopkeeper-general` is missing from the
> manifest, and it fails the run if any shop ends up with no keeper or with two.

> **Two blues and two reds, deliberately.** The General Store's cyan and the Magic Shop's deep blue
> share a family, as do the Smithy's red cap and the Temple's red robe — but the silhouettes carry the
> distinction (short and stocky vs tall and robed; hatted vs mitred), which is the axis that survives
> being 16 pixels tall. If it ever fails a squint test, `archmage` and `priestess` are the drop-in
> swaps.

> **These are `mob/*` roles, not a new namespace.** The six townsfolk already bound live under
> `mob/` ([MOBS.md](MOBS.md#the-roster-by-dawnlike-family) treats passive townsfolk as roster entries), and `player/*` stays reserved for
> the six playable classes and nothing else ([Player sprite-role map](RACES-CLASSES.md#player-sprite-role-map)) — a rule `npcs.js` enforces by
> failing any run whose roles reach into it. The old `mob/shopkeeper` row was renamed
> `mob/shopkeeper-general` so all five read in parallel.

> **`container/*` in town is a prop, not loot.** `container/chest` and `container/barrel` come off the
> `Chest` sheet, where they are openable dungeon containers. In town they are **static furniture** —
> except your Home's chest, which *is* the stash ([Utilities](#utilities)). Same sprite, different behaviour by floor.

> **The Forge has no sprite of its own.** DawnLike ships no anvil and no forge, so the Smithy's Forge
> ([Utilities](#utilities)) is staged from `decor/sparks` + `decor/smoke` against the `wall/fort` interior rather
> than a dedicated tile. That is a **substitution, not a binding** — it is on the open list with the
> Waystone and street lighting ([Deferred / next steps](#deferred--next-steps)).

### One main street, arrive-left / descend-right
- **Single main street.** The five shops + your Home line **both sides** as **six numbered doors**
  — the Umoria homage. Each number is carried by its **own signpost tile** beside the door rather than
  by the door itself (below), and it needs **no original art**. Three doors per side, with
  **Home the upper-left door** (beside where you arrive, below).

  **The number belongs to the shop, not to the position.** This binding is fixed for every seed and
  every run — door `1` is the General Store always:

  | # | Behind the door | |
  |:-:|-----------------|---|
  | **6** | **Home** | *stash + bed, [Utilities](#utilities)* |
  | **1** | **General Store** | |
  | **2** | **Smithy** | *+ the Forge, [Utilities](#utilities)* |
  | **3** | **Magic Shop** | |
  | **4** | **Temple** | *free ID altar + uncurse, [Utilities](#utilities)* |
  | **5** | **Black Market** | |

  **Which door each shop stands behind is drawn from the seed** — the five shops permute over the five
  non-Home slots ([The town](GENERATION.md#the-town-dl-0--assembled-not-carved)), so the digits run along
  the street **out of order** and the signpost is what you read to find a trade. **Home is pinned to the
  upper-left slot** in every run, because landing beside your stash and bed is the first half of the
  between-dives loop (below) and is worth more than one more slot of variety.

  > **The numbers are signposts, not doors.** The plan was originally to overlay each digit on
  > `door/wooden`'s `closed-*-front`. Rendered out, that fails: the door has **no flat field anywhere**
  > — every row carries plank or panel detail — and its cross-bars are drawn in `#dfefd7`/`#8696a2`,
  > the same light tones a legible digit needs, so the glyph dissolves into the bar. Only a cramped
  > 5×5 digit fits at all. So each number gets **its own tile**: `sign/number-1` … `sign/number-6`,
  > a signpost standing in the street beside its door, built by `edits.js` from `Decor_sign-a`'s blank
  > 13×7 board plus a digit lifted from DawnLike's own **`SDS_8x8`** bitmap font ([GUI & fonts](DAWNLIKE.md#gui--fonts)).
  > DawnLike drew both the board and the digits, so this is a **composite of upstream art, not original
  > art** — and `sign-b`/`sign-c` are that same board pre-decorated with pseudo-text, which is what makes
  > glyphs-on-this-board the tileset's own idiom rather than our invention. The doors stay stock.

- **Two ends — arrive left, descend right.** The street is bookended. The **left end is the arrival
  end**: the **Waystone anchor** and your **spawn point** — where you appear at **character
  creation**, on every **Waystone recall** (town ↔ deepest reached, 
  [Descent structure](PROGRESSION.md#descent-structure)), when you **climb back up the DL1 up-stair**, and on **Casual respawn** ([Difficulty modes](PROGRESSION.md#difficulty-modes--casual-hardcore--graybeard)) — with your
  **Home** (stash + bed, [Utilities](#utilities)) the **upper-left** door right beside it, so you land next to your stash
  and bed to drop loot and rest first. From there you walk the street past the shops and **descend at
  the far right end**, the **dungeon entrance** (the down-stair `>` into the Worked Upper Mines —
  [Layout generation](DUNGEON.md#layout-generation) generation). The two ends bookend the between-dives loop:
  **recall/rest (left) → shop down the street → dive (right)**. **Tap-to-travel / auto-travel**
  ([Input model](UI.md#input-model)) covers the walk, so a re-dive is still a tap on the entrance, not a manual
  march. There are **no recall scrolls** — the Waystone is the whole recall story; and town is the
  **surface**, so there is **no up-stair** — the entrance (down) plus the Waystone are the only ways
  in and out.

  ```
     [6] [4] [1]
   ◆ ═══════════════ ▼        ← main street
     [5] [2] [3]
   ◆ left = Waystone + spawn (Home [6] is the upper-left door, by where you land)
   ▼ right = dungeon entrance (descend here)
  ```
  *(One seed's arrangement. The street, the two ends and Home's slot are the same in every run; the
  other five digits land where the seed puts them —
  [The town](GENERATION.md#the-town-dl-0--assembled-not-carved).)*

### Navigation & entry (touch-first)
- **Tap a storefront to enter** its full-screen shop screen (no keyboard "enter store N"); shop UIs
  are thumb-reachable lists with item comparison ([The quality-of-life set](UI.md#the-quality-of-life-set--what-separates-this-from-a-port), [HUD & screens](UI.md#hud--screens)).
- **Tap-to-travel / auto-travel** walks the street the same as the dungeon ([Input model](UI.md#input-model));
  town has **no combat and no hunger/light clock** ([The town hub](#the-town-hub-dl-0)), so it's a pure services stop.
- **Static flavor townsfolk** wander the street as harmless ambiance ([The roster](MOBS.md#the-roster-by-dawnlike-family)). The cast is
  **twenty-nine bound sprites**: six off `Humanoid` — `mob/shopkeeper-general`, `mob/farmer-man`,
  `mob/farmer-woman`, `mob/peasant-man`, `mob/peasant-woman`, `mob/guard`, the farmers belonging to the
  smallholding ([the terrain package](#the-town-terrain-package--one-shell-six-kits)) — plus the 23 bound from the NPC pool
  ([Deferred / next steps](#deferred--next-steps) item 5): villagers, a townsman, a shop hand, a labourer, a yeoman, four
  ranked guards, and eight adventurers passing through. **DawnLike has no beggar or drunkard sprite**,
  so earlier drafts naming those four flavour types over-promised; the pool is what replaced them.
  *(The parked day/night idea would swap them for night-only pickpockets — [Utilities](#utilities).)*

---

## Mode interactions (Casual / Hardcore)

- **Casual:** death returns you here with the current dive's loot dropped but **character + level
  + stash kept** ([Difficulty modes](PROGRESSION.md#difficulty-modes--casual-hardcore--graybeard), [Descent structure](PROGRESSION.md#descent-structure)) — town is the respawn point and the stash is your
  safety net.
- **Hardcore:** death is permanent; town is simply the hub between dives, and the stash dies with
  the character.
- Both modes shop, sell, ID, uncurse, and stash identically — the economy isn't mode-gated.

---

## Deferred / next steps

1. ~~**Numbers (balance pass)**~~ — **done** in [The price formula](#the-price-formula): the CHR
   buy/sell formula, the starting-gold curve, stock size, restock cadence, the Black Market markup,
   the uncurse and Forge fees, and stash size all carry provisional `†` values, and the CHR
   dump-stat watch is [answered numerically](#the-dump-stat-watch-answered). **Remaining:** how
   tightly shop quality tracks deepest depth, the **Black Market's Unique roll chance**
   ([Uniques are Black-Market-only](#uniques-are-black-market-only)), and the **locked-chest rate**
   alongside the locked-door rate ([Rooms, corridors & doors](DUNGEON.md#rooms-corridors--doors-structured-mode)).
2. **Day/night — parked** ([Utilities](#utilities)): deferred out of the initial design (shops always open, static
   flavor townsfolk). No numbers to pin unless it's revived; if it is, it brings its own
   steps-per-phase + night-thief-gold questions.
3. **Town interiors and dressing.** The hub's *geography* is designed ([Access & layout](#access--layout):
   surface village, single main street, left-end Waystone/spawn + right-end dungeon entrance, six numbered
   doors), its *palette* is settled ([the terrain package](#the-town-terrain-package--one-shell-six-kits):
   one shell, six kits, every family already bound), and its *assembly* is specified
   ([The town](GENERATION.md#the-town-dl-0--assembled-not-carved)). Deferred are the **draw weights** for
   the seeded parts, the **interior kit placement** inside each building shell, and **townsfolk spots** —
   content authoring, not layout.
4. **The town's open art, in severity order.** The terrain package is complete, so everything left is
   a *prop or a person*, not a tile:

   | | Gap | State |
   |---|---|---|
   | 1 | ~~**Door numbers 1–6**~~ | **Closed.** The two SDS bitmap fonts are in the working space at `dawnlike/font/`, and `sdsfont.js` rasterizes them back to exact pixel grids (they are bitmaps in a TrueType wrapper — 128 font units per pixel, so sampling each cell centre is lossless). `edits.js` composites the `SDS_8x8` digits onto `Decor_sign-a`'s board as `sign/number-1` … `sign/number-6` ([One main street](#one-main-street-arrive-left--descend-right)). The signpost carries the number, **not** the door — the door has no flat field to put one on. Still a licence-attribution surface: the `.ttf` files are CC-BY like the sheets ([CREDITS.md](DAWNLIKE.md#plumbing)) |
   | 2 | **The Waystone — twice** | No bound art at all, and it needs two picks: the **inventory icon** (`Rock` is the candidate) and the **town anchor** at the street's left end, which a 16×16 pebble cannot carry — a landmark wants a standing stone or monument ([The Waystone](CONSUMABLES.md#the-waystone--used-but-never-used-up)) |
   | 3 | **The Forge** | No anvil or forge sprite exists in DawnLike at all; substituted from `decor/sparks` + `decor/smoke` ([above](#the-town-terrain-package--one-shell-six-kits)) |
   | 4 | ~~**Six shop signs**~~ | **Closed — not needed.** A shop is identified by its **number** (the Umoria homage, [One main street](#one-main-street-arrive-left--descend-right)) and confirmed by its **decor kit** once you are inside ([six kits](#the-town-terrain-package--one-shell-six-kits)) — a trade-symbol sign on the street would be a third, redundant channel. It was never a gap in the art so much as a gap in the identification scheme, and the scheme does not have that slot. The nine bound `sign/*` stay available as ordinary street dressing |
   | 5 | ~~**Shopkeepers**~~ | **Closed.** Five shops, five distinct keepers, stamped and shipping ([Five shops, five keepers](#the-town-terrain-package--one-shell-six-kits)) |
   | 6 | ~~**Townsfolk variety**~~ | **Closed.** Six bodies became **twenty-nine** — the six already on `Humanoid` plus 23 bound by `npcs.js` (item 5 below) |
   | 7 | **Street lighting** | No lamp post or streetlight sprite exists anywhere — `Light_lamp` and `Light_brass-lantern` are carried items. Irrelevant while day/night is parked, and **the one thing the "cheapest parked feature" claim above does not cover** if it is revived |

5. ~~**The NPC pool**~~ — **bound by `npcs.js`.** NetHack's role roster, which ships on the upstream
   sheet named `Player0/1` but is **not player art**: the hero draws a per-class `Commissions` figure,
   which is what freed the sheet ([DAWNLIKE.md](DAWNLIKE.md#todo--what-is-still-outstanding-art-wise)). It is the **NPC pool** in our vocabulary and
   binds under `mob/*` — **`player/*` means one of the six playable classes and nothing else**
   ([Player sprite-role map](RACES-CLASSES.md#player-sprite-role-map)), a rule the tool *enforces* rather than trusts. Only the upstream
   filenames keep the `Player_` prefix; renaming those is a `rename.js` question, not a town one.

   | | Sprites | |
   |---|--:|---|
   | **Bound** | **23** | 7 civilians · 4 shop keepers *(the fifth is the General Store's, off `Humanoid`)* · 4 guards · 8 adventurers passing through |
   | Reserve | 10 | Documented swaps for a keeper or a Temple attendant. **Left `unused` on purpose** — `spritebake.js` ships anything bound, so binding a swap would ship a file nothing places. Each reason names what it would replace, so recasting a counter is a one-line move |
   | → MOBS pass | 17 | The orcs, goblins and kobolds. Already dungeon enemies off `Humanoid`/`Misc`, so a peaceful street would contradict the bestiary — but `orc-wizard` is variety the roster lacks, so the block is **handed on, not thrown away** |
   | Excluded | 25 | 13 modern props (cameras, prison stripes, pith helmets), 8 named characters from other works, 4 genre clashes |
   | Parked | 2 | `caveman`/`cavewoman` — claimed by neither the town nor the bestiary |

   Judged on the sprite, not the filename, and most bindings **rename**: `ordinary-human` is a
   `villager-man`, `brute` is a `labourer`. Adventurers all carry an `adventurer-` prefix so
   `mob/adventurer-ranger` cannot be misread as `player/ranger`. The three sprites whose NetHack
   *titles* are quest-leader names but whose *art* is generic (`arch-priest`, `grand-master`,
   `master-of-thieves`) survive on a rename; the eight whose art carries a specific identity do not —
   a rename cannot fix a fedora.
6. **Shop UI** — the buy/sell/compare screens, thumb-reachable ([The quality-of-life set](UI.md#the-quality-of-life-set--what-separates-this-from-a-port)).
7. **Optional flavor:** a few holy consumables at the Temple.

## References
- [GENERATION.md](GENERATION.md) — how DL0 is assembled from the seed, and its invariants
- [STATS.md](STATS.md) — Charisma (the economy stat), encumbrance/weight
- [CONSUMABLES.md](CONSUMABLES.md) — potions/scrolls (Magic Shop stock), Remove Curse scroll
- [EQUIPMENT.md](EQUIPMENT.md) — weapons/armor/implements (shop wares), slots; quality/iLvl (shop stock power), the free ID altar, the curse flag (uncurse), the Forge re-roll
- [ABILITIES.md](ABILITIES.md) — Priest Remove Curse (temple uncurse alternative)
- [PROGRESSION.md](PROGRESSION.md) — town hub, the Waystone, Casual/Hardcore death, stash persistence
- [DAWNLIKE.md](DAWNLIKE.md) — `Money`/shop sprites, font-overlay shop numbers
- [PLAN.md](PLAN.md) — the build plan ([Open questions & deferred work](PLAN.md#open-questions--deferred-work)) · [Difficulty modes](PROGRESSION.md#difficulty-modes--casual-hardcore--graybeard)
