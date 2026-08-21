# Neomoria — Consumables (breadth pass)

Potions, scrolls, food, light, keys, and the Waystone — **the layer you *use* rather than equip**.
Curated on our systems
([STATS.md](STATS.md) resources/statuses/saves, [MOBS.md](MOBS.md) statuses, [PROGRESSION.md]
(PROGRESSION.md) food/light clock). Sourced from the DawnLike `Potion` / `Scroll` / `Food` /
`Flesh` / `Light` / `Key` sheets ([DAWNLIKE.md](DAWNLIKE.md)) — plus one sprite off `Decor`, since the `Light`
sheet has no torch ([Light & vision](#light--vision-light)). *(The `Ammo` sheet holds **no consumables at
all** — its arrow art serves the **Arrows** off-hand *gear* item ([Accessories & light](EQUIPMENT.md#accessories--light)) and it also
carries the **bow/crossbow weapon** sprites; see [Ranged munitions](#ranged-munitions--not-consumables).)*

**Two item categories, not three — and the axis is *use* vs *equip*.** Everything you carry is either
**gear you equip** ([EQUIPMENT.md](EQUIPMENT.md)) or an item you **use** (this doc). There is
deliberately **no third "inert / valuables" category**: treasure would be the only thing in it, and
treasure is **not an item** — coins and gems convert to **gold on pickup**
([Treasure is gold, not an item](TOWN.md#the-charisma-economy)), so nothing you carry exists only to be sold.

**"Consumable" therefore means *used*, not *used up*.** Most items here are spent on use, but that is
a property of the item, not of the category — the **[Waystone](#the-waystone--used-but-never-used-up)** is used every dive and never
consumed, and it belongs here because *how you use it* is what this doc governs.

**Deferred to balance pass:** exact magnitudes, durations, charges, fuel/hunger rates, drop
rates. This fixes the *catalog and roles*.

*(Town recall is **not** a scroll — it's the bound **Waystone**. This doc owns it as an **item**
([The Waystone](#the-waystone--used-but-never-used-up)); the recall **mechanic** is [Descent structure](PROGRESSION.md#descent-structure).)*

**Why consumables matter here:** casters get spell versions of heal/teleport/detect/etc., so
this layer disproportionately serves **martials** — the Warrior/Rogue's answer to what a Mage
does with mana (the "shifted gap", [Consumables](EQUIPMENT.md#consumables--the-shifted-gap)).

**How consumables are used.** No hotbar / quick-slot — everything is used from the
**inventory menu** (Fallout-style; turn-based, so opening it pauses — [Input model](UI.md#input-model)/[HUD & screens](UI.md#hud--screens)).
**One exception:** the **Waystone** is used from its own **HUD utility button** ([Layout](UI.md#layout)) rather
than the menu — it is the one item you reach for often enough to deserve a button, and the one item
whose use is never a combat decision ([The Waystone](#the-waystone--used-but-never-used-up)).

**Turn-cost is per-item, not flat**, and runs to **three** bands. Each item carries its band as a data
flag; **this doc is the authority** for which band an item falls in:

| Band | Cost | Items |
|------|------|-------|
| **Upkeep** | **free** — housekeeping | Eating food; refuelling the lamp with an Oil Flask |
| **Active effect** | **one turn** — a tactical action | A Healing potion; a Scroll of Fire Bolt; turning a **Key** in a lock |
| **Channel** | **several turns**, broken if you take a hit | The **Waystone**, alone |

The **channel** band is not new machinery — multi-turn actions already exist (the crossbow's
fire-now/reload-next, [Turn economy](STATS.md#turn-economy--1-action--1-turn)). It holds exactly one item and is **not** a
hook to hang more on: the channel is what stops town recall being a panic button
([Descent structure](PROGRESSION.md#descent-structure)).

---

> **ASCII glyphs for everything in this doc live in one table**, with the gear, because both compete for
> the same alphabet: [Glyph bindings](EQUIPMENT.md#glyph-bindings-the-ascii-half). In short — `!` potions
> and oil flasks, `?` scrolls, `,` food and mushrooms, `(` light sources and keys. The Waystone has no
> glyph by design, being bound and unloseable.

## Potions (`Potion` — 40 color variants, 38 in the appearance pool)

**Restore**
| Potion | Effect |
|--------|--------|
| Cure Light / Serious / Critical Wounds | Scaling HP heals |
| Healing | Big heal + clears some statuses |
| Mana | Restore MP |
| Vigor | Restore Stamina |

**Cure / cleanse** (vs [COMBAT.md](COMBAT.md) statuses)
| Potion | Effect |
|--------|--------|
| Antidote | Cure *poisoned* |
| Cure Disease | Cure *diseased* |
| Clear Mind | Cure *confused* / *feared* / *blinded* |
| Restoration | Cure the **temporary stat-drain** debuff ([Item power](EQUIPMENT.md#item-power--quality--item-level)) |

**Buff — TEMPORARY only** (no permanent gains, [Item power](EQUIPMENT.md#item-power--quality--item-level))
| Potion | Effect |
|--------|--------|
| Might | Temp +STR |
| Agility | Temp +DEX |
| Heroism | Temp +to-hit / +HP / fear immunity |
| Resist [element] | Temp resist a damage type (fire/cold/…) |
| Haste | Temp *Haste* — an extra action/turn ([Turn economy](STATS.md#turn-economy--1-action--1-turn)) |
| Stone Skin | Temp +Armor |
| Invisibility | Temp unseen |

**Harmful** (the quaff-ID gamble — [Identification of consumables](#identification-of-consumables))
| Potion | Effect |
|--------|--------|
| Poison / Confusion / Blindness | Inflict the status on self |
| Slowness / Weakness | *Slowed* — lose actions ([Turn economy](STATS.md#turn-economy--1-action--1-turn)) — or temp stat down |

---

## Scrolls (`Scroll` — 44 variants, 43 in the appearance pool)

**Travel / utility** (any class — the reduced cross-class magic, [Consumables](EQUIPMENT.md#consumables--the-shifted-gap))
| Scroll | Effect |
|--------|--------|
| Phase Door | Short random blink |
| Teleport | Long-range escape |
| Teleport Level | Jump to an adjacent depth |
| Deep Descent | Sink several floors (fast, risky diving) |
| Magic Mapping | Reveal the level layout |
| Detect Monsters / Treasure / Traps | Information (Perception synergy) |
| Light | Illuminate the area |
| Remove Curse | Clears every curse on you, worn or carried, restoring each item to its true quality ([The curse](EQUIPMENT.md#the-curse--a-flag-on-any-item)) |
| Identify | ID one unidentified item (a gear piece, or reveal a consumable class) — a **supplementary** field option, *not* the primary path ([Identification of consumables](#identification-of-consumables)) |

**Harmful** (read-ID gamble — [Identification of consumables](#identification-of-consumables))
| Scroll | Effect |
|--------|--------|
| Aggravate Monster | Wakes/angers the whole level |
| Summon Monster | Spawns foes adjacent |

> **Scroll of Identify exists — but is *not* the primary path** (unlike Umoria). Town ID and
> consumable use-ID do the bulk of the work; the scroll is a handy field shortcut, most
> valuable for **gear** (otherwise town-only). Kept uncommon so town stays primary.
> **No Enchant scrolls** — item power is fixed by quality × iLvl at drop ([Item power](EQUIPMENT.md#item-power--quality--item-level)), so
> there's nothing to enchant.

---

## Food & the hunger clock (`Food`, `Flesh`)

**Food always heals HP; the hunger clock is Hardcore-only** ([Difficulty modes](PROGRESSION.md#difficulty-modes--casual-hardcore--graybeard), [The clock / descent pressure](PROGRESSION.md#the-clock--descent-pressure)):
- **Hardcore** — food **heals *and* satiates hunger**; ignore it and starvation looms.
- **Casual** — **no hunger clock**; food is purely a **heal** item.

- **Rations / bread / fruit / cheese / meat** — the staple food/heal items.
- **Mushrooms** — some nourish, some are **risky** (poison/confusion when unidentified) — a
  classic gamble.
- **Corpses / flesh** (`Flesh`) — edible in a pinch, with risk (disease/poison from certain
  monster types). Optional flavor; low priority.

---

## Light & vision (`Light`)

**Every light source lights a radius of tiles; a better source lights more.** Fuel is the
**Hardcore-only** layer ([Difficulty modes](PROGRESSION.md#difficulty-modes--casual-hardcore--graybeard), [The clock / descent pressure](PROGRESSION.md#the-clock--descent-pressure)):
- **Casual** — light is **unlimited** (never burns out); sources differ only in **vision
  radius** (a wider radius is the upgrade). Nothing to manage.
- **Hardcore** — light **burns down** and must be managed/refuelled; running dry means darkness
  (costs to-hit; **Perception is untouched** — a sense radius needs no light, so you stay informed and
  go blind). This is the light clock.

**Three classes, split by fuel.** Radius follows from the class, and within the lantern class from
its material tier ([Material tiers](EQUIPMENT.md#material-tiers--cosmetic-sprite-ladders)) — so the light slot has the same
find-a-better-one progression as the rest of gear without needing its own ladder of item types.

> **Race adds tiles, and covers you when the light fails.** A carrier's **infravision** adds a flat
> `+N` to whatever radius the source is running — the same torch shows 4 tiles to a Human and 7 to a
> Dwarf ([Races](RACES-CLASSES.md#races)). **With no light it is your whole sight**, which is what makes the
> Hardcore light clock land differently by race: when a lantern runs dry a Dwarf still sees three tiles
> where a Human sees none. That is one mechanic, not two — the darkness floor is the bonus applied to
> nothing.
>
> **It never touches Stealth.** The noise a light makes keys off the radius the *source* is running, so
> a torch costs every race the same; infravision buys sight you are not charged for
> ([Detection](RESOLUTION.md#detection--stealth-against-perception)). And seeing further never extends an
> **ability's** range ([Targeting, range & line of sight](COMBAT.md#targeting-range--line-of-sight)) — vision is a gate, not a reach.

| Item | Radius cap | Efficiency | Hardcore fuel behavior | Tiers |
|------|:--:|:--:|------------------------|-------|
| Torch | **4** — and **no dial** | ×1.0 | **Consumable** — fixed burn time, then gone. Cheap and always available | none |
| Lantern | **5 → 8** by tier | ×2.0 → ×5.0 | **Refillable** — burns down, take an Oil Flask to it | 5 (bronze → shadowsteel) |
| Magic Lamp | **9** | — | **Never runs out** — the fuel clock stops mattering | **Unique** |
| Oil Flask | — | — | Refuels a lantern. **Not throwable** — it is fuel, nothing else | none |

### A light source is a dial, not a fixed radius

**You choose the radius you run at, up to the source's cap, and both costs scale with that choice** —
**Stealth** by `LIGHT_NOISE_PER_RADIUS` ([Detection](RESOLUTION.md#detection--stealth-against-perception)), and **fuel** by
`turns = FUEL_UNITS · efficiency ÷ radius`. A better source raises the **cap** and the **efficiency**;
the torch is the one fixed rung, because a burning stick has no knob.

> **This is what stops a better lamp from being a downgrade.** At a flat radius per item, every
> upgrade was strictly brighter and therefore strictly louder — so the classes that want to stay dark
> would rather carry the worst light in the game, which is a broken ladder. With a dial, a
> **lantern t5 dimmed to a torch's radius makes exactly the same noise and lasts five times as long**
> (3,000 turns against 600). The upgrade is *always* an upgrade; what changes is which axis you spend
> it on.
>
> **The dial is a setting, not a per-fight tap.** It is there so a build can *commit* to a way of
> playing — you pick a level and live with it, the way you pick an armor window. It is deliberately
> **not** a thing to fiddle with before each encounter: a dial you are rewarded for adjusting between
> fights is a tax on the player's hands rather than a decision, and light is not important enough to
> the game to be worth that.
>
> **And it is a decision only for the kits light armor makes quiet enough to have one.** Worn-armor
> weight dominates Stealth by an order of magnitude — plate is **28 points** of noise against the
> whole light ladder's 1.5–6.75 ([Detection](RESOLUTION.md#detection--stealth-against-perception)) — so a Warrior is at the notice
> ceiling whatever it carries and dimming buys it nothing. That is the right answer, not a gap:
> **heavy armor is loud, and being noticed is not a cost to a kit that wants the gap closed for it.**
> An aware creature walks to you, and walking to things is what a melee turn is otherwise spent on.
>
> **The Magic Lamp is a Unique, not an "off" switch.** It removes the *fuel* half of the tradeoff and
> keeps the *noise* half — the brightest and loudest thing in the game when open, and still the best
> lamp on the floor when dimmed.

**The Magic Lamp is the light slot's Unique** — the seventh rung above the five lantern tiers, exactly
as a Unique sits above t5 on every other ladder ([Uniques & named items](EQUIPMENT.md#uniques--named-items)). It carries a proper
name, its own sprite, and peerless stats, and it follows **every** Unique rule with no exceptions: any
iLvl, no per-run limit, no lockout, and Black-Market-only in town
([Uniques are Black-Market-only](TOWN.md#uniques-are-black-market-only)). What "peerless" means for light is that it removes the
fuel clock outright rather than extending it — an end-of-descent upgrade in Hardcore where the clock
bites, and in Casual just the widest radius, since light never burns down there anyway.

**The Oil Flask is Hardcore-only content, and follows from the two rules above.** Refuelling exists
only in Hardcore, and the flask does nothing else — so in Casual it would be a guaranteed-junk drop
taking a slot from a real one, and it does not generate there. Its sprite is `Potion_frag-grenade`,
which reads as a stoppered vessel of amber liquid with a wick; it is one of the two `Potion` sprites
held **out of the appearance pool** ([The appearance pools](#the-appearance-pools)), so it is a named item like the food
staples rather than something whose look scrambles per run.

---

## The clocks and the magnitudes

> **This section pins numbers**, on [GENERATION.md's terms](GENERATION.md#notation): every constant
> carries a **starting value marked `†`** and every assertion is checked by the
> [balance harness](TECH.md#the-balance-harness). Both clocks are **Hardcore and Graybeard only**;
> Casual has neither ([The clock / descent pressure](PROGRESSION.md#the-clock--descent-pressure)).

| Clock | Constant | Value |
|---|---|:--:|
| **Hunger** | turns per ration | **900** † |
| | starvation damage | **0.5 hp/turn** † |
| **Light** | torch burn | **600 turns** † |
| | lantern, per fill | **1,500 turns** † |
| | Magic Lamp | **never** |
| | refill cost | **25g** † |
| **Darkness** | Perception penalty | **−6** † |
| | accuracy penalty | **−4** † |

**Light is the clock you feel; hunger is the clock you plan around.** A torch runs out inside a couple
of floors and a ration lasts most of a band, so the light slot is what actually pushes you back to town
in the early game — and that is why the light ladder is a *ladder* while food is a staple. The harness
asserts the ordering, because reversing it would quietly make food the tighter constraint and turn the
lantern tiers into decoration.

### Light radius — the ladder

| Source | Radius cap | Fuel |
|---|:--:|---|
| **Torch** | 4 — no dial | consumable — burns out |
| **Lantern I–II** | 5–6 | refillable |
| **Lantern III–IV** | 6–7 | refillable |
| **Lantern V** | 8 | refillable |
| **Magic Lamp** *(Unique)* | **9** | never needs filling |

> **This ladder is also a combat dial, and that is the non-obvious half of it.** Vision gates
> targeting, so the radius is how far apart a fight *starts* — and a creature out of reach spends its
> turn closing. Every rung therefore buys the classes that fight at range a longer shooting window and
> buys the melee half nothing at all
> ([Engagement distance](RESOLUTION.md#engagement-distance--the-dial-that-was-setting-melee-against-ranged),
> which owns the rule and the reference constant).
>
> **What that coupling does *not* do is add up to an imbalance.** Measured across the light ladder,
> melee and ranged cost the same at the torch and the ratio never trends — so the radius is a real
> combat dial without being a thumb on the scale. It looked otherwise until the measurement was scored
> against the four classes the model can actually represent; the earlier figures were carrying the
> Rogue and the Ranger, which it cannot.

**In Casual the radius ladder still applies and the fuel column does not** — a better source reveals
more tiles, and nothing ever runs dry ([Difficulty modes](PROGRESSION.md#difficulty-modes--casual-hardcore--graybeard)).
That is what keeps the light slot a real upgrade path in both modes while only one of them carries the
attrition.

### Potion magnitudes

Healing and mana potions restore a **fraction of the relevant maximum**, so a potion found on dlvl 2 is
still worth carrying on dlvl 40 — the same reasoning that makes ability heals a fraction of max Health
([Magnitudes](ABILITIES.md#magnitudes--what-every-row-actually-costs-and-does)):

| Tier | Healing | Mana |
|---|:--:|:--:|
| **Minor** | 25% † | 25% † |
| **Standard** | 45% † | 45% † |
| **Greater** | 70% † | 70% † |
| **Full** | 100% † | — |

---

## Keys (`Key`)

**A key opens any one lock — a door or a chest — and is consumed doing it.** Locks
([Rooms, corridors & doors](DUNGEON.md#rooms-corridors--doors-structured-mode)) already have two ways through — the Rogue's
**lockpick** and a **STR force** — and both are free, unlimited and repeatable. The key is
deliberately the **worst** of the three: single-use, and only yours if you found one. It exists
because the other two share a blind spot.

**The gap it closes: a caster can be walled out of a floor's payoff.** A floor's richest room is often
*sealed* behind a locked door ([Rooms, corridors & doors](DUNGEON.md#rooms-corridors--doors-structured-mode)), and a Mage or Priest has neither the
DEX to pick it nor the STR to force it — nor any route to either, since **smart loot** biases their
drops to INT/WIS ([Smart loot](EQUIPMENT.md#smart-loot--class-aware-rolls-a-soft-bias-not-a-filter)). Without a key the caster window is the one build the
generator can hard-wall out of its own vault.

- **Keys are a currency you stockpile, not a floor's puzzle piece.** A key is **never bound to the
  lock, room, or floor it was found on** — you carry keys down, hoard them, and **spend them where you
  judge the payoff is worth one**. That decision *is* the mechanic: with two keys and three locked
  vaults, which two do you open? Matched key-to-lock would have destroyed exactly this, and would also
  have forced the generator to *guarantee* a key on every floor it locks — a placement constraint
  bought for no gameplay ([Descent structure](PROGRESSION.md#descent-structure) — floors regenerate). The same
  **QoL-over-realism** call as unlimited arrows ([Ranged munitions](#ranged-munitions--not-consumables)).
- **Doors *and* chests** — one item for both. A locked chest takes the same three paths as a locked
  door ([Rooms, corridors & doors](DUNGEON.md#rooms-corridors--doors-structured-mode)), so a key is never the *only* way into either, and
  spending one on a chest instead of a vault door is a live tradeoff.
- **Locked, never secret.** A secret door is a wall until **Perception** finds it
  ([Skills](STATS.md#skills--stealth--perception-kept)); there is nothing there to unlock. Keys are not a substitute for
  Perception.
- **Costs one turn** (active effect, above) and is **consumed** on use.
- **The one item in the game gold cannot buy.** No shop stocks keys — not even the **Black Market**,
  whose "any category" stock is **high-rarity** items and so passes over them anyway
  ([The shops](TOWN.md#the-shops)). This is the rule that protects the other two paths: a purchasable key turns
  every lock into a gold cost, retiring lockpicking and STR-forcing together.
- **Named, never randomized.** A key's effect is obvious, so the appearance pool has nothing to hide
  ([Identification of consumables](#identification-of-consumables)) — a key is a key.

> **One sprite, not eight.** The `Key` sheet's 8 *cells* resolve to **three** named sprites, and only
> **`Key_key`** ships. `lockpicks` is the Rogue's class **skill**, not an item
> ([Skills](STATS.md#skills--stealth--perception-kept)) — binding it would imply a tool the design doesn't have — and
> `invitation` is a modern prop, excluded by the same curation rule that drops *Golden Ticket* and
> *comic book* ([No-tier slots](EQUIPMENT.md#no-tier-slots--randomized-appearance)). So the key needs no variety and gets none:
> there is one key item wearing one sprite.

---

## The Waystone — used, but never used up

**The recall item every character carries.** Bound and unloseable, it recalls you **town ↔ deepest
level reached** on a cooldown, which is why there are no recall scrolls. **[Descent structure](PROGRESSION.md#descent-structure) owns
the mechanic** — the binding, the channel, the cooldown, the town anchor. What this doc owns is its
life as an *item*, and it is the only item here that breaks any of this doc's rules. It breaks four:

| Rule | Every other item here | The Waystone |
|------|-----------------------|--------------|
| **Consumed on use** | yes | **no** — used every dive, never spent |
| **Carries weight** | yes | **no** — weightless, so it never competes for pack space |
| **Turn cost** | free, or one turn | **a multi-turn channel**, broken if you take a hit |
| **Used from the inventory menu** | yes | **no** — its own HUD utility button ([Layout](UI.md#layout)) |

**None of the four is a precedent to reuse.** Weightless *and* unconsumed together would be strictly
dominant on any other item — infinite uses at zero carry cost — and the Waystone earns both only
because its entire design is to be *always available and never the answer to a fight*: the channel is
what stops it dodging a lethal blow, and the cooldown is what makes it travel rather than escape
([Descent structure](PROGRESSION.md#descent-structure)). Strip either guard and free-and-weightless becomes the problem.

**It cannot be sold, stashed, or dropped** — that is what *bound* means, and it is why the town
economy never has to price it ([The Charisma economy](TOWN.md#the-charisma-economy)).

**Sprite — the one open binding.** The Waystone is the only item in the game with no bound art
([DAWNLIKE.md](DAWNLIKE.md)). A **`Rock`** sprite is the natural candidate: the sheet's stones and boulders
are otherwise only rubble decor ([Destroyed / rubble zones](DUNGEON.md#destroyed--rubble-zones)), and the item is
literally a stone.

---

## Ranged munitions — *not* consumables

**There is no consumable ammo.** Firing a bow or crossbow is **free and unlimited** — no buying,
counting, recovering, or running dry ([Weapon system](EQUIPMENT.md#weapon-system)). Ranged munitions are
**gear**: the **Arrows** off-hand item ([Accessories & light](EQUIPMENT.md#accessories--light)) is equipped like any other gear and carries one of six
**physical shot-shaping** effects ([Accessories & light](EQUIPMENT.md#accessories--light)), not a stack you deplete. One Arrows item covers both bow and crossbow. The
DawnLike `Ammo` sheet supplies the Arrows item's art and projectile visuals — **and the bow/crossbow
weapon sprites themselves** ([Sprite-role map — weapons](EQUIPMENT.md#sprite-role-map--weapons)), so the whole ranged kit lives on one sheet.

**Thrown weapons likewise aren't ammo.** The Rogue's throwing knives/axes/stars are a reusable **2H
weapon set** ([Dual-wield](EQUIPMENT.md#dual-wield--rogue-only)): unlimited throws, nothing to pick up, count, or
restock. *(Both are deliberate QoL-over-realism simplifications — no ammo bookkeeping anywhere.)*

---

## Identification of consumables

Distinct from gear, which is per-item and **town-only** ([Gear identification](EQUIPMENT.md#gear-identification)):
- **Appearances randomized per save** — potion colors / scroll titles scramble to unknown
  effects each new game (the many-color `Potion` sheet is built for this).
- **Type-ID, persistent:** learn a class *once* — by **gambling** (quaff/read), at **town**,
  or with a **Scroll of Identify** — and *all* items of that appearance are known for the rest
  of the save.
- So an unknown potion is a gamble (Healing… or Poison?), but the payoff sticks: identifying
  one "cloudy potion" identifies every cloudy potion that run.

### The appearance pools

The DawnLike sheets already speak this vocabulary — `cloudy-potion`, `bubbly-potion`,
`dusty-red-scroll`, `ancient-blue-scroll` — so **the sprite's own name is the appearance name** the
player learns, and no separate descriptor list is needed:

| Pool | Sprites | Types to cover |
|------|--------:|---------------:|
| **Potion** appearances | 38 | ~22 ([Potions](#potions-potion--40-color-variants-38-in-the-appearance-pool)) |
| **Scroll** appearances | 43 | ~13 ([Scrolls](#scrolls-scroll--44-variants-43-in-the-appearance-pool)) |
| **Mushroom** appearances (the food gamble) | 14 | the risky/nourishing split |
| **Food staples** (named, never randomized) | 18 | bread, fruit, rations, cheese, meat |

Every pool comfortably exceeds the number of effects it must dress, which is what lets appearances
scramble freely each run. Sprites are used **as-is** — no material ladder, nothing to recolor.

> **The same shape as gear's no-tier slots, with different semantics.** Wands, rings and amulets also
> draw a randomized sprite and wear its name ([No-tier slots](EQUIPMENT.md#no-tier-slots--randomized-appearance)) — but there the roll is
> **per item and purely cosmetic**, carrying no information. Here it is **per save and load-bearing**:
> the appearance *is* the identity you learn, and every item sharing it shares an effect. Both pools
> are curated for the same reason — a name the player reads must fit the world, so *gas grenade*,
> *fortune cookie* and the like are excluded. (`Potion_frag-grenade` is excluded from the *pool* on
> the same grounds but still ships: it is a stoppered vessel of amber liquid, which is exactly what
> the **Oil Flask** looks like, and a named item never wears its sprite's DawnLike name.)

**Food is not one pool but two.** Staples are known by sight — an apple is an apple — while
**mushrooms/fungi are the randomized gamble** ([Food & the hunger clock](#food--the-hunger-clock-food-flesh)), scrambled per save like potions.
*(`Flesh` corpses stay unassigned — optional flavor, low priority, per the same section.)*

---

## Class interplay
- **Martials (Warrior, Rogue, Paladin)** lean hardest on potions/scrolls — their "spellbook"
  is their belt. This is intended ([Consumables](EQUIPMENT.md#consumables--the-shifted-gap)).
- **Casters (Mage, Priest)** duplicate much of this with mana (heal, teleport, detect, cure),
  so they carry fewer — freeing inventory but spending mana.
- **Ranger** sits between — but carries **no ammo** (firing is free, [Ranged munitions](#ranged-munitions--not-consumables)); it *grows into* nature-magic upkeep rather than starting there. Its **only** heal, Cure Wounds, lands at clvl 20 and it owns no ward at all ([Ranger](ABILITIES.md#ranger--ranged-control--the-wild)), so through Band I and most of Band II it is as belt-dependent as any martial — more so, since the lean never fully arrives ([Expected clvl at depth](PROGRESSION.md#expected-clvl-at-depth--the-band-anchors)). It has **no shield and no melee set** ([Loadout](EQUIPMENT.md#loadout--main-hand--off-hand-per-class)), so what the belt is really insuring is the fight it failed to keep at arm's length.
- **Keys invert the pattern.** Every other item here disproportionately serves martials; the **key**
  is the one that disproportionately serves **casters**, because a Mage or Priest is the only build
  with neither way through a locked door ([Keys](#keys-key)). The two ends of the roster lean opposite ways,
  which is the point.

---

## Deferred / next steps
1. ~~**Numbers:** heal/mana amounts, fuel & hunger rates~~ — **done** in
   [The clocks and the magnitudes](#the-clocks-and-the-magnitudes). **Remaining:** buff durations and
   drop rates. **Key drop rate** is the load-bearing one, and it is really a
   *ratio*: keys are banked and spent at will ([Keys](#keys-key)), so what matters is **keys found per dive
   vs. locks encountered per dive** — tune it against the locked-door and locked-chest rates as one
   number ([Deferred to the balance / perf pass](DUNGEON.md#deferred-to-the-balance--perf-pass)). Too low and the caster lockout it exists to fix
   survives; too high and locks stop being a check at all.
2. **Full item lists** finalized alongside the stat-roll tuning ([Item generation & smart-loot](EQUIPMENT.md#item-generation--smart-loot)).
3. **The Waystone's sprite** — the game's one unbound item ([The Waystone](#the-waystone--used-but-never-used-up)); `Rock` is the
   candidate, not yet stamped in `manifest.csv` ([DAWNLIKE.md](DAWNLIKE.md)).

## References
- [STATS.md](STATS.md) · [COMBAT.md](COMBAT.md) (statuses) ·
  [PROGRESSION.md](PROGRESSION.md) (food/light clock, the Waystone's recall mechanic) · [EQUIPMENT.md](EQUIPMENT.md) (gear ID, quality, the shifted gap) ·
  [DUNGEON.md](DUNGEON.md) (locked/secret doors — what keys do and don't open) ·
  [TOWN.md](TOWN.md) (treasure is gold, not an item; what shops won't stock) ·
  [UI.md](UI.md) (the inventory menu, and the Waystone's HUD button) · [DAWNLIKE.md](DAWNLIKE.md)
