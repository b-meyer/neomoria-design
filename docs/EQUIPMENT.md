# Neomoria — Equipment: Weapons, Armor & the Item Model

The gear layer, designed to tie **directly into stats and classes** ([STATS.md](STATS.md),
[RACES-CLASSES.md](RACES-CLASSES.md)) and to source from the DawnLike item sheets
([DAWNLIKE.md](DAWNLIKE.md)).

**This one file owns the whole gear story** — slots and weapon/armor systems ([What changed from Umoria](#what-changed-from-umoria-locked-directives)–[Consumables](#consumables--the-shifted-gap)), the
cosmetic **material tiers** ([Material tiers](#material-tiers--cosmetic-sprite-ladders)) and the **sprite-role map** binding every slot to its art
([Sprite-role map — every slot's art](#sprite-role-map--every-slots-art)), and the **item power model**: quality × item-level, stat rolls,
uniques/named, the curse, generation/smart-loot, and gear identification ([Item power](#item-power--quality--item-level)–[Gear identification](#gear-identification)). *(Consumables and
their identification live in [CONSUMABLES.md](CONSUMABLES.md).)*

**Now written:** damage dice ([the weapon table](#the-weapon-table)), Armor values and weights
([the armor table](#the-armor-table)), prices ([TOWN.md](TOWN.md#the-price-formula)), and the
quality/level magnitude numbers. This fixes the *systems and the class alignment*, not the numbers.

---

## What changed from Umoria (locked directives)

1. **Each class has a primary weapon** (below). Weapons are chosen so the primary scales the
   class's primary offensive stat.
2. **No ad-hoc spell devices.** Umoria's "any class finds a Wand of Magic Missile and zaps"
   concept is **removed**. The **Wand (1H)** and **Staff (2H)** are the *Mage's implements*,
   and the **Tome** the *Priest's implement* — class weapons that channel their own spells,
   never generic spell-batteries anyone can use.
3. **Scrolls remain, but reduced.** One-shot consumable spell effects any class can read
   (identify, teleport, phase door, detect, magic mapping…) still exist and fill *some* of the
   cross-class utility gap the wands used to — but they're **less predominant**, not a core
   inventory pillar ([Consumables](#consumables--the-shifted-gap)). *(No recall scroll — town recall is the bound Waystone, PROGRESSION
   [Descent structure](PROGRESSION.md#descent-structure); no enchant scroll — item power is fixed at drop, [Item power](#item-power--quality--item-level).)*
4. **Item power is quality × item-level, not affixes.** Umoria's enchantment bonuses,
   prefix/suffix egos, fixed artifacts, and permanent stat potions are **all replaced** by a
   single **quality × iLvl** model ([Item power](#item-power--quality--item-level)). Items carry only **attack / armor / +stat** — no
   brands, slays, resistances, or procs.
5. **Material *tiers* are cosmetic; the material *family* is the mechanical armor window.** The named
   material *tiers* (linen→brocade, bronze→shadowsteel — [Material tiers](#material-tiers--cosmetic-sprite-ladders)) are **pure visual flavor** and never
   touch stats. The material *family* (cloth/leather/mail/scale/plate) is still the mechanical
   **armor window** — it sets armor value, weight, stealth, and its body armor's **stat pool** ([Armor system](#armor-system--the-two-path-defense)).
6. **Every class has a primary + secondary stat; gear rolls two lines.** The **primary line** rolls
   your class **primary** — on **body armor** via the material pool (in-window your stat, off-window a
   random stat from that material, so a Warrior never finds STR leather); on weapons/accessories, your
   primary directly. The **secondary line** (rare+) rolls your class **secondary *or* CON** on **any**
   slot, *not* material-gated — armor's build dimension ([Armor system](#armor-system--the-two-path-defense)/[The quality ladder](#the-quality-ladder)/[Smart loot](#smart-loot--class-aware-rolls-a-soft-bias-not-a-filter)). Class primary/secondary:
   [Classes](RACES-CLASSES.md#classes).

---

## Class primary weapons

| Class | Primary weapon | Scales | DawnLike sprite | Ties to |
|-------|----------------|:------:|-----------------|---------|
| **Warrior** | **Swords** (balanced blade) | STR | `LongWep`/`MedWep` | Weapon mastery (accuracy for heavy weapons), Cleave |
| **Rogue** | **Daggers** (finesse) | DEX | `ShortWep` | Backstab / Sneak Attack |
| **Paladin** | **Maces** (blunt) | STR | `ShortWep`/`LongWep` | Smite channels through it |
| **Ranger** | **Bows / Crossbows** (ranged; light vs heavy — [Loadout](#loadout--main-hand--off-hand-per-class)) | DEX | `Ammo` + **Arrows** off-hand ([Accessories & light](#accessories--light)) | Aimed Shot, Multishot |
| **Mage** | **Wand (1H) / Staff (2H)** (arcane implement) | INT | `Wand` / `LongWep` | Casts/channels the Mage's spell kit ([Mage](ABILITIES.md#mage--elemental-artillery--control)) |
| **Priest** | **Tome (1H) / Grand Tome (2H)** (divine implement) | WIS | `Book` | Casts/channels the Priest's spell kit ([Priest](ABILITIES.md#priest--healing-wards--radiant-judgment)) |

Each primary weapon sits in the class's **best proficiency** *and* scales its **primary stat**,
so it's naturally optimal without a special-case rule (see [The class-weapon relationship](#the-class-weapon-relationship)).

> **Caster melee split (explicit):** the **Priest uses the Tome exclusively** and has **no
> melee proficiency** — a Priest's damage is the WIS-scaled Holy Bolt off the tome ([Implements](#implements-wand-staff--tome--how-casters-hold-a-weapon)), never
> a mace. **Blunt weapons (maces/hammers) are the Paladin's** — STR-scaled melee that Smite
> channels through. The classic "cleric swings a mace" flavor is dropped: melee scales STR/DEX
> ([Weapon system](#weapon-system), [Combat & damage pipeline](STATS.md#combat--damage-pipeline)), which the Priest doesn't invest in, so a Priest mace would be dead weight.
> This keeps each caster to one weapon story — Priest = Tome (WIS), Mage = Wand/Staff (INT).

### Loadout — main-hand / off-hand per class

Every class carries **two sets** and swaps between them ([Weapon-set swap](#weapon-set-swap--a-primary-and-a-backup-set)) rather than committing
to one — the swap costs a turn and no resources, and it is one of the things you can bind to a hotkey
([Weapon-set swap](#weapon-set-swap--a-primary-and-a-backup-set)). **What the
two sets trade against each other differs by class**, and for five of the six it is the
**defensive/offensive** fork: an off-hand **shield** for Armor/block, versus both hands committed (a 2H
weapon, or the Rogue's paired weapons) for more damage and reach. The **Ranger** is the exception and
trades on a different axis entirely:

| Class | First set | Second set | What the two sets trade |
|-------|-----------|------------|-------------------------|
| **Warrior** | 1H sword + shield | 2H greatsword / great-axe | *Defensive ↔ offensive.* Block & Armor vs. raw damage and Whirlwind reach |
| **Rogue** | 1H finesse + shield | **Dual-wield** two finesse weapons ([Dual-wield](#dual-wield--rogue-only)) *· or* **thrown** (ranged, **2H**, [Weapon-set swap](#weapon-set-swap--a-primary-and-a-backup-set)) | *Defensive ↔ offensive ↔ reach.* Survivability vs. burst-from-stealth vs. a ranged option — and the thrown set switches **Backstab / Assassinate off** ([Rogue](ABILITIES.md#rogue--stealth-burst--escape)) |
| **Paladin** | 1H mace + shield | 2H maul / great-axe | *Defensive ↔ offensive.* The durable ward-tank vs. the heavier smiter. Both are melee, so no ability is set-conditional |
| **Mage** | 1H **wand** + shield | 2H **staff** | *Defensive ↔ offensive.* More flexible vs. more arcane power ([Implements](#implements-wand-staff--tome--how-casters-hold-a-weapon)) |
| **Priest** | 1H **tome** + shield | 2H **grand tome** | *Defensive ↔ offensive.* Ward-support vs. more divine power ([Implements](#implements-wand-staff--tome--how-casters-hold-a-weapon)) |
| **Ranger** | **Bow** (light — a shot every turn) + **Arrows** off-hand | **Crossbow** (heavy — fires now, reloads next turn) + **Arrows** off-hand | *Sustained ↔ burst.* **Both sets are ranged**, so nothing goes dark on a swap — and there is **no melee set and no shield at all**, the only class of which that is true |

- **Rogue — pick two sets to carry.** The three sets are **dual-wield** (a second finesse
  weapon — offense), a **shield** (defense), and **thrown** (the ranged set). **Thrown weapons**
  (knives/axes/stars) are a **2H** mode that commits both hands (no shield or off-hand alongside it,
  like a bow) whose weapons are **reusable** (never consumed on throw) — swapped to when it can't
  close, the Rogue's answer to a fleeing or out-of-reach target ([Weapon-set swap](#weapon-set-swap--a-primary-and-a-backup-set)). You equip a primary + backup
  from these. Dual-wield = burst; shield = survivable; thrown = reach. Melee detail in **[Dual-wield](#dual-wield--rogue-only)**.
- **Ranger — the bow *is* the game, and there is no melee set.** Both of the Ranger's sets are
  ranged: the **bow** (light — 1 shot/turn, accurate, better kiting) and the **crossbow** (heavy —
  **fires now, reloads next turn**; a long-range nuke, [Weapon system](#weapon-system)/[Coverage check](#coverage-check--umoria--dawnlike--committed)). Swapping
  between them trades sustained fire for burst and **turns no abilities off**, because the whole kit
  is ranged ([Ranger](ABILITIES.md#ranger--ranged-control--the-wild)). Each set commits the main hand to the weapon and the
  **off-hand to your Arrows** ([Accessories & light](#accessories--light)) — which makes the Ranger the **only class that can never
  equip a shield**, and the reason its Defense budget sits at 2. **Firing is free** — arrows are never
  consumed or counted ([Weapon system](#weapon-system)) — and a bow **fires point-blank without penalty**
  ([Range](COMBAT.md#range--per-attack)), so nothing about an adjacent foe requires drawing a different weapon.
  A Ranger takes **no 2H melee and no 1H melee**: its answer to something in its face is to stop it
  moving, not to switch weapons. See **[Coverage check](#coverage-check--umoria--dawnlike--committed)** (crossbow), **[Weapon-set swap](#weapon-set-swap--a-primary-and-a-backup-set)** (swap),
  **[Accessories & light](#accessories--light)** (Arrows).
- **Priest — the tome fork mirrors the Mage.** With no melee, the Priest's build choice is the
  same 1H-and-shield vs 2H grammar the Mage uses, just on the divine side: **1H tome + shield**
  (the ward-support build) vs. a **2H "grand tome"** — a great grimoire / lectern-tome that
  commits both hands for more divine power ([Implements](#implements-wand-staff--tome--how-casters-hold-a-weapon)). Both full casters thus share one loadout story;
  the flavor split is Mage = risk/power artillery, Priest = durable support that can lean into
  power ([Mage](ABILITIES.md#mage--elemental-artillery--control)–[Priest](ABILITIES.md#priest--healing-wards--radiant-judgment)). *(The 2H grand tome costs **no new art** — the
  `Book` sheet already carries large/ornate tome sprites; see [DAWNLIKE.md](DAWNLIKE.md).)*
- **Casters and shields.** Wand-Mage and Priest may equip a shield; it doesn't touch the
  **light-armor** body slot ([Armor system](#armor-system--the-two-path-defense)) — it's purely the defensive off-hand choice, the cost being
  the arcane power a 2H staff (Mage) would add.

### Weapon-set swap — a primary and a backup set

You equip **two weapon sets** — a **primary** and a **backup** — and can **swap** between
them. A "set" is a full main-hand/off-hand loadout from [Loadout](#loadout--main-hand--off-hand-per-class) (e.g. a 2H greatsword; or a 1H
sword + shield; or dual daggers; or a handful of throwing knives). This is what lets a single
character carry *both* sides of the [Loadout](#loadout--main-hand--off-hand-per-class) fork instead of committing to one:

- **Offensive ↔ defensive:** a Warrior or Paladin opens with the **2H** set, then swaps to
  **1H + shield** when they need to weather a burst; back to 2H to push.
- **Melee ↔ ranged:** the **Rogue's** thrown set is the ranged answer — swap from **dual daggers** to
  **throwing knives/axes/stars** to hit a fleeing or out-of-reach target, then swap back to
  re-open in melee. This is how the Rogue "carries a bow" without one.
- **Sustained ↔ burst:** the Ranger's two sets are both ranged — **bow** for a shot every turn,
  **crossbow** for a nuke that costs the following turn to reload. Nothing in its kit goes dark
  either way, so this swap buys tempo shape rather than reach.

**Cost & feel (decided):**
- **No resource cost — ever.** Swapping never spends Stamina or Mana, so it's always available;
  the cost is paid in *tempo*, not resources.
- **In combat it takes a full turn.** The swap **is** your action that turn: you swap this turn
  and act (attack / ability) the next. Free of resources but a real **tempo** commitment — drop
  the bow for sword-and-board and you eat a turn doing it — which is what stops carrying two sets
  from being a no-brainer (no free mid-attack juggling). Effectively the swap **is one action =
  one turn**, the same as spending a move ([Turn economy](STATS.md#turn-economy--1-action--1-turn)).
- **Out of combat, swapping is free and instant** — reconfigure between fights at no cost.
- **Weapon-conditional abilities key off the *active* set** ([The class-weapon relationship](#the-class-weapon-relationship)): swapping to the bow enables
  the bow maneuvers; swapping to melee enables melee ones. Swapping is therefore also a way to
  change *which abilities* are live, not just the raw weapon.
- **The two sets are chosen per class from [Loadout](#loadout--main-hand--off-hand-per-class)** (the Rogue picks two of shield / dual-wield /
  thrown; the Ranger pairs bow with crossbow; casters can pair, e.g., wand+shield with a 2H staff).
- **Swapping is bindable, and it competes for a hotkey — not for the capability.** The swap can take
  **one of the five bindable slots** in the 6-button combat cluster
  ([The combat control cluster](UI.md#the-combat-control-cluster)) — so a class that **rarely** leaves one set (Paladin, Mage, Priest)
  binds a fifth *ability* instead and reaches the swap through a menu on the occasions it does want it,
  while a class that swaps mid-fight keeps it a tap away. **Rarely is not never**, and no class is
  described as never swapping: the Paladin trading 2H for a shield to weather a burst, or the Priest
  trading the grand tome for tome-and-shield, is the same one-turn move — it just isn't part of a
  rotation, which is what a hotkey is for. Unbound, you change sets from the **inventory
  screen** ([HUD & screens](UI.md#hud--screens)) — more taps, same full turn — exactly as an unbound ability is cast from the
  ability screen ([ABILITIES.md](ABILITIES.md) loadout callout). **It is also the model every other
  mode-switch in the game copies**: one button, mutually exclusive states, a full turn to change
  ([Ability groups](ABILITIES.md#ability-groups--several-kit-slots-one-hotkey)).

---

## The class-weapon relationship

**No arbitrary "class weapon" damage bonus.** Instead:

- **Optimality is emergent:** primary weapon = best proficiency (accuracy, from the
  matrix) + scales your primary stat. That alone makes it your best numeric choice.
- **Abilities are weapon-conditional** — this is the real pull. Weapon-specific maneuvers
  require the right weapon type:
  | Class | Kit needs… |
  |-------|-----------|
  | Rogue | dagger/finesse for **Backstab / Sneak Attack** |
  | Ranger | a bow **or crossbow** for **Aimed Shot / Multishot / Volley** — both its sets qualify |
  | Paladin | a mace **or axe** (melee) to land **Smite** |
  | Mage | a wand or staff equipped to cast its **spell kit** at full power |
  | Priest | a tome equipped to cast its **spell kit** at full power |
  | Warrior | most maneuvers work with any melee; **mastery** favors swords **& axes** |

**Off-weapon play stays legal:** wrong weapon → you keep basic attacks + stat-based abilities,
you just lose the weapon-specific maneuvers. Strong identity pull, no feel-bad penalty, and
nothing to hand-tune. *(If we ever want more pull, add a modest proficiency edge — never a
flat "because you're a Warrior" bonus.)*

---

## Weapon system

**Schema (per weapon):** base damage (**dice range**) · scaling stat · **accuracy modifier** (its
damage/accuracy profile — [Damage profile](#damage-profile--accuracy-vs-variance)) · hands (1H/2H) · range · weight · any special property (e.g. blunt
weapons' edge vs **skeletons**, or an axe counting as both sword & mace). **One attack per turn — no
"blows per attack"** ([Combat & damage pipeline](STATS.md#combat--damage-pipeline)/[Turn economy](STATS.md#turn-economy--1-action--1-turn)).

### Weapon slots & their historical variants

Fifteen discrete weapon slots. Each slot has a set of **historical-name variants** — these are
the display names an item rolls (a weapon is named `{material-tier} {historical name}`, e.g.
*Steel Longsword*, *Bronze Zweihänder* — [Material tiers](#material-tiers--cosmetic-sprite-ladders)). Variants within a slot differ by flavor and by
where they sit on the accuracy↔variance axis ([Damage profile](#damage-profile--accuracy-vs-variance)), not by class rules.

The **tier ladder** column says which cosmetic ladder the slot's sprite rides — **metal** or
**wood** ([Material tiers](#material-tiers--cosmetic-sprite-ladders)) — or **none** for the three **randomized-appearance** implements
(wand, tome, grand tome), which draw a sprite off their sheet instead and take its name
([No-tier slots](#no-tier-slots--randomized-appearance)). The sprite each variant renders as is bound in
[Sprite-role map — weapons](#sprite-role-map--weapons).

| Slot | Scales | Historical variants | Primary class | Tier ladder |
|------|:------:|---------------------|:-------------:|:-----------:|
| **Dagger** | DEX | stiletto · main gauche · curved dagger | Rogue | metal |
| **Finesse sword** | DEX | rapier · katana · gladius | *(finesse)* | metal |
| **1H sword** | STR | scimitar · sabre · longsword | Warrior | metal |
| **2H sword** | STR | zweihänder · broadsword · greatsword | *(heavy)* | metal |
| **1H axe** | STR | spiked axe · battle axe · boarding axe | *(sword+mace)* | metal |
| **2H axe** | STR | greataxe · bardiche · halberd | *(sword+mace)* | metal |
| **1H mace** | STR | morning star · club · flail | Paladin | metal / wood † |
| **2H mace** | STR | warhammer · greatmace · lucerne | *(heavy blunt)* | metal |
| **Bow** | DEX | shortbow · longbow | Ranger | wood |
| **Crossbow** | DEX | tactical crossbow · siege crossbow | Ranger *(heavy)* | wood |
| **Thrown** | DEX/STR | knives · stars · javelin | Rogue *(ranged set)* | metal |
| **1H wand** | INT | *(randomized appearance)* | Mage | none |
| **2H staff** | INT | stave · scepter · branch | Mage *(2H)* | wood / metal † |
| **1H tome** | WIS | *(randomized appearance)* | Priest | none |
| **2H grand tome** | WIS | *(randomized appearance)* | Priest *(2H)* | none |

> **† The ladder is per *variant*, not per slot, wherever a slot mixes materials.** A **club** is a
> length of wood, so it takes the wood names (*Oak Club*) while the morning star and flail beside it
> take metal. Likewise the **stave** and **branch** are wooden and the **scepter** is metal. This
> falls straight out of the naming rule — metal weapons take the metal name, wooden ones the wood
> name ([Material tiers](#material-tiers--cosmetic-sprite-ladders)) — and needs no special case.

- **Axes count as *both* sword and mace** for weapon-conditional abilities ([The class-weapon relationship](#the-class-weapon-relationship)): a **Warrior's
  mastery** *and* a **Paladin's Smite** both work with a 1H or 2H axe. This crossover is a
  per-slot property, not a merged category.
- **Blunt (maces/hammers/axes)** carry a lean **bonus vs skeletons**.
- **All weapons are usable by anyone** per proficiency ([Classes](RACES-CLASSES.md#classes)); the "primary class"
  column is only where the slot sits in a class's best proficiency + primary stat ([Class primary weapons](#class-primary-weapons)–[The class-weapon relationship](#the-class-weapon-relationship)).

### Coverage check — Umoria × DawnLike × committed

Three-way comparison of weapon *types*: what Umoria had, what DawnLike depicts, and what
we've committed to. (Umoria specifics from the item spoiler; DawnLike from the `ShortWep` /
`MedWep` / `LongWep` / `Wand` / `Book` / `Ammo` sheets.)

Legend: ✅ present · ⚠️ present via substitute/recolor or needs sprite confirmation · ❌ absent
· **⊗ deliberately cut**.

| Weapon type | Umoria | DawnLike | Committed | Notes |
|-------------|:------:|:--------:|:---------:|-------|
| **Daggers** (stiletto, main gauche, curved dagger) | ✅ | ✅ `ShortWep` | ✅ Rogue primary | Umoria files daggers under "swords"; we split them out as DEX finesse. |
| **Finesse blades** (rapier, katana, gladius) | ✅ | ✅ `ShortWep`/`MedWep` | ✅ finesse | — |
| **1H swords** (scimitar, sabre, longsword) | ✅ | ✅ `LongWep`/`MedWep` | ✅ Warrior primary | Deep selection both sides. |
| **2H / great swords** (zweihänder, broadsword, greatsword) | ✅ | ✅ `LongWep` | ✅ 2H sword slot | — |
| **Maces / clubs** (morning star, club, flail) | ✅ | ✅ `ShortWep` | ✅ Paladin primary (1H mace) | The 1H blunt line lives on `ShortWep` (club, flail, morning star, hammer) — **not** `MedWep`. |
| **2H blunt** (warhammer, greatmace, lucerne) | ✅ | ✅ `LongWep` | ✅ 2H mace slot | `LongWep` carries `war-hammer` and `mace`; lucerne takes a polearm sprite (`pronged-polearm`). |
| **Whip** (cat-o'-nine-tails) | ✅ | ✅ `LongWep` | ⊗ | A sprite exists (`bullwhip`), but the slot is **cut** — a lash weapon needs reach/pull mechanics we've deferred with polearms, and no class's kit wants it. |
| **Quarterstaff** (martial 2H) | ✅ | ✅ `LongWep` | ⊗ | Dropped. (The staff sprite now serves the Mage's 2H arcane implement below.) |
| **Axes** (spiked, battle, boarding; greataxe, bardiche, halberd) | ✅ | ✅ `MedWep`/`LongWep` | ✅ *(1H & 2H axe slots; count as sword+mace)* | 1H axes are `MedWep` (`axe`, `battle-axe`); the 2H line takes `LongWep` poleaxe/polearm sprites. A 1H or 2H axe counts as **both** sword and mace for abilities — Warrior mastery *and* Paladin smite both work with one. |
| **Spears / polearms** (spear, pike, glaive, lance, javelin) | ✅ | ✅ `LongWep` | ⊗ *(melee slot)* | Melee reach mechanic deferred, so there's no polearm *slot* — but the **art is reused**: `LongWep` poleaxes/polearms render the 2H axe line, the lucerne, the javelin, and the staff's stave/scepter ([Sprite-role map — weapons](#sprite-role-map--weapons)). The **javelin** also survives as a **thrown** variant. |
| **Bows** (short, long) | ✅ | ✅ `Ammo` | ✅ Ranger primary | Bows live on the **`Ammo`** sheet, not `LongWep` — so the Ranger's weapon and its Arrows off-hand share one sheet. |
| **Crossbows** (tactical, siege) | ✅ | ✅ `Ammo` | ✅ *(heavy ranged fork)* | Both sprites exist (`crossbow`, `rifle`). The Ranger's **heavy** ranged option ([Loadout](#loadout--main-hand--off-hand-per-class)): a long-range nuke that **fires immediately, then draws back for a turn** ([Turn economy](STATS.md#turn-economy--1-action--1-turn)) vs. the bow's 1 shot/turn. Fire is free (no ammo); the accuracy↔variance spread applies within crossbows too ([Damage profile](#damage-profile--accuracy-vs-variance)). |
| **Slings** | ✅ | ✅ `Ammo` | ⊗ | A sprite exists (`sling`), but the slot is **cut** — redundant with the bow's light/accurate profile, and the Ranger's fork is already bow-vs-crossbow. |
| **Ammo** (arrows, bolts) | ✅ | ✅ `Ammo` | ⊗ *(as consumable)* | **No consumable ammo** — firing is free ([Weapon system](#weapon-system)). The `Ammo` sheet's arrow art now serves the **Arrows off-hand item** ([Accessories & light](#accessories--light)) + projectile visuals. |
| **Thrown** (knives, stars, javelin) | ⚠️ (javelin) | ✅ `ShortWep`/`Ammo` | ✅ (thrown slot) | DawnLike gives us *more* thrown options than Umoria. **The Rogue's ranged set** — a **2H** set (hands committed, no shield) whose weapons are **reusable** (never consumed on throw); swapped in via the weapon-set swap ([Weapon-set swap](#weapon-set-swap--a-primary-and-a-backup-set)) to hit fleeing/out-of-reach targets. |
| **Wand** | ✅ *(spell device, any class)* | ✅ `Wand` | ✅ *(Mage implement)* | **Repurposed** — no longer an ad-hoc spell battery ([What changed from Umoria](#what-changed-from-umoria-locked-directives), [Implements](#implements-wand-staff--tome--how-casters-hold-a-weapon)). |
| **Staff** (2H arcane implement) | ✅ *(was spell device)* | ✅ `LongWep` | ✅ *(Mage 2H)* | Returns as a **Mage-only** 2H implement (1H wand / 2H staff), not an any-class spell battery. Unlike the wand, the staff **does** ride the material ladder. |
| **Tome / book** | ✅ *(learn-from spellbook)* | ✅ `Book` | ✅ *(Priest implement; 1H tome / 2H grand tome)* | **Repurposed** from a study item into the Priest's weapon ([Implements](#implements-wand-staff--tome--how-casters-hold-a-weapon)). |
| **Digging tools / mining** | ✅ | ✅ `ShortWep` picks + `Tool` | ⊗ | **Cut** — mining mechanic dropped; the *Mines* theme survives as environment art only ([Mining](#mining--cut-aesthetic-only)). |

**Findings:**
- **Near-total alignment.** Every core martial category Umoria had exists in both DawnLike
  and our committed set. Our list is essentially a cleaned-up superset of Umoria's melee/
  ranged weapons.
- **Cuts are all deliberate, and none is forced by missing art.** The *any-class* spell-device model
  ([What changed from Umoria](#what-changed-from-umoria-locked-directives)) is cut on design grounds; **whip**, **quarterstaff**, **melee
  spears/polearms** (reach deferred; javelin kept as thrown), and **sling** all *have* sprites and are
  cut because no slot or kit wants them — their art is partly reused elsewhere
  ([Sprite-role map — weapons](#sprite-role-map--weapons)). Wand (1H), Staff (2H), and Tome survive as class-only implements; **axes**
  count as both sword *and* mace so either STR class wields them at full kit; **crossbow** is the
  Ranger's heavy ranged profile (light bow vs. heavy crossbow, [Loadout](#loadout--main-hand--off-hand-per-class)).
- **Every committed slot is bound to a real sprite.** The former open questions are settled: **flail**
  and **morning star** are on `ShortWep`, **lucerne** takes `LongWep`'s `pronged-polearm`, and both
  **crossbows** are on `Ammo`. Two sheet corrections matter for planning: `MedWep` holds **short
  swords and axes**, *not* maces (the blunt line is split across `ShortWep` and `LongWep`), and
  **bows/crossbows are on `Ammo`**, not `LongWep`. Full bindings:
  [Sprite-role map — weapons](#sprite-role-map--weapons).
- **Digging tools / mining — cut** ([Mining](#mining--cut-aesthetic-only)).

### Mining — cut (aesthetic only)

**No digging mechanic and no digging-tool gear.** Ore veins, rubble, and mine decor
(`Ore` / `Rock` / `Decor` sprites) are **pure environment art** — they establish the "Mines
of Moria" look without a minigame.

*Rationale:* STR-gated tunneling rewarded the classes least interested in stopping to dig
(Warrior/Paladin want to fight), while the loot-hungry classes (Rogue/casters) would mine
slowly — a whole balance surface (vein density, dig-speed, treasure rates, food/light
interaction) for a payoff of marginal appeal. A real mining/gathering system can be revisited
later if it earns its place.

### Dual-wield — Rogue only

Rogues (and **only** Rogues) may equip a **light/finesse weapon in each hand** instead of a
weapon + off-hand. This is the **offensive** off-hand choice — the counterpart to a shield:

- **Grants a full extra off-hand attack** per turn — **no penalty**: the off-hand swing lands at
  **full accuracy** and rolls its **weapon dice in full**. The one limiter is that your
  **DEX-to-damage (and class) bonus applies once to the pair, not per swing** — so dual-wield adds a
  second set of *dice*, not a second copy of your stat bonus ([Combat & damage pipeline](STATS.md#combat--damage-pipeline)). The tradeoff
  isn't reliability, it's **defense**: you give up the shield for a second weapon — the Rogue's
  **high-risk/high-reward glass-cannon** build, pure offense with no block.
- **Stacks with Sneak Attack** ([Rogue](ABILITIES.md#rogue--stealth-burst--escape)) — every hit that lands while
  unseen rolls the bonus dice, so dual-wield is the burst-damage build for a Rogue opening
  from stealth.
- **Light weapons only** (`ShortWep`/finesse) — no dual greatswords or maces.
- **Mutually exclusive** with a shield and with 2H weapons ([Armor system](#armor-system--the-two-path-defense)). Off-weapon rule ([The class-weapon relationship](#the-class-weapon-relationship)) still
  applies: without the right weapons the Rogue keeps basic attacks, just not the paired-weapon
  bonus attack.
- **Ranged answer is a separate set.** Dual-wield is melee-only; when the Rogue needs reach it
  **swaps to a thrown-weapon set** (knives/axes/stars — [Weapon-set swap](#weapon-set-swap--a-primary-and-a-backup-set)), not a bow. So a Rogue's two
  equipped sets are typically dual-daggers (burst) + thrown (reach), or shield + thrown — these
  are two *sets* carried and swapped between ([Weapon-set swap](#weapon-set-swap--a-primary-and-a-backup-set)), not held at once. The thrown set is itself
  **2H**: it commits both hands (no shield or off-hand *within* it — the same hands-committed slot
  a bow occupies), so a shield only appears in the *other* set. Its weapons are **non-consumable
  and need no recovery** — the set throws an unlimited number of times with **nothing to pick up,
  count, or restock** (never depleted, and no spent-knife retrieval); it's always ready
  the way a swapped-in melee set is ([Ranged munitions](CONSUMABLES.md#ranged-munitions--not-consumables)). This is a deliberate
  **QoL-over-realism** call — may be revisited, but it's the current direction.

### Damage profile — accuracy vs variance

**Every weapon resolves one attack per turn** (no "blows per attack" — [Combat & damage pipeline](STATS.md#combat--damage-pipeline)/[Turn economy](STATS.md#turn-economy--1-action--1-turn));
its identity comes from *how* that single hit is shaped. A weapon's attack budget splits along one
axis — **accuracy ↔ damage variance** — the direct parallel to how a body-armor *family* splits its
budget between defense and **+stat lines** ([Armor system](#armor-system--the-two-path-defense), [Item power](#item-power--quality--item-level)):

- **Reliable end** — **higher accuracy**, **tighter** damage dice (lower ceiling, consistent). The
  low-miss-tolerance pick; a finesse dagger sits here.
- **Swingy end** — **lower accuracy**, **wider** damage dice (higher ceiling, a gamble). The
  high-risk/high-reward pick; heavy 2H weapons (greatsword, maul, great-axe) sit here.

**Players pick their miss-tolerance *within* a slot, not just across slots.** "2H sword"
is a family: an accurate, tight-rolling greatsword and a swingy, heavy-hitting one are *both* 2H
swords — you choose the one whose reliability suits you. Quality/iLvl ([Item power](#item-power--quality--item-level)) scales the magnitude
on top; the profile is the weapon's base identity.

This is the axis the **Warrior's weapon mastery** keys off: mastery is an **accuracy bonus that
negates the heavy-weapon accuracy penalty**, so a Warrior lands the swingy end's big hits reliably —
the class that makes heavy weapons dependable, without ever getting *extra* hits (
[The race×class matrix](STATS.md#the-raceclass-matrix), [Warrior](ABILITIES.md#warrior--the-attrition-engine)). Ranged mirrors the same axis: the light **bow** is the
accurate/tight end, the heavy **crossbow** the swingy/hard-hitting end ([Loadout](#loadout--main-hand--off-hand-per-class), [Weapon system](#weapon-system)).

*(Ranged uses this same axis: the light **bow** (1 shot/turn) and the heavy **crossbow** (fires now,
reloads next turn — a long-range nuke, [Turn economy](STATS.md#turn-economy--1-action--1-turn)) each carry the accuracy↔variance
spread. Firing is **free** — arrows are gear, not ammo; the **Arrows** off-hand item adds effects ([Accessories & light](#accessories--light)).)*

#### The weapon table

```
avg_damage(iLvl, slot) = (DMG_BASE + DMG_PER_ILVL · iLvl) · slot.mult     // 3 †, 0.8 †
damage_range           = avg · (1 ± slot.spread)
```

Shown at **iLvl 30**; every number scales down the same curve to iLvl 1. `acc` feeds `Accuracy`
directly ([Step 1](RESOLUTION.md#step-1--hit)); `dps` is damage per *turn*, which is where the
crossbow's reload shows up.

| Slot | Scales | Damage | Avg | Acc | Spread | DPS | Hands | Range |
|---|:--:|:--:|:--:|:--:|:--:|:--:|:--:|:--:|
| **Dagger** | DEX | 12–18 | 15 | **+3** | ±20% | 14.9 | 1H | 1 |
| **Finesse sword** | DEX | 13–22 | 18 | +2 | ±25% | 17.6 | 1H | 1 |
| **1H sword** | STR | 14–26 | 20 | +1 | ±30% | 20.3 | 1H | 1 |
| **1H mace** | STR | 15–27 | 21 | 0 | ±30% | 21.1 | 1H | 1 |
| **1H axe** | STR | 14–29 | 22 | 0 | ±35% | 21.6 | 1H | 1 |
| **2H sword** | STR | 15–39 | 27 | −2 | ±45% | 27.0 | 2H | 1 |
| **2H axe** | STR | 14–43 | 28 | −3 | ±50% | 28.4 | 2H | 1 |
| **2H mace** | STR | 13–46 | 30 | **−4** | **±55%** | 29.7 | 2H | 1 |
| **Bow** | DEX | 14–24 | 19 | +2 | ±25% | 18.9 | 2H | 7 |
| **Crossbow** | DEX | **22–59** | **41** | −2 | ±45% | 20.3 | 2H | **9** |
| **Thrown** | DEX | 11–22 | 16 | +1 | ±35% | 16.2 | 2H | 4 |
| **1H wand** | INT | 13–22 | 18 | +1 | ±25% | 17.6 | 1H | 6 |
| **1H tome** | WIS | 13–22 | 18 | +1 | ±25% | 17.6 | 1H | 6 |
| **2H staff** | INT | 15–36 | 26 | −1 | ±40% | 25.6 | 2H | 6 |
| **2H grand tome** | WIS | 15–36 | 26 | −1 | ±40% | 25.6 | 2H | 6 |

**The axis is a real trade, not a label.** Accuracy and spread run at a **−0.97 correlation** down the
table: every point of accuracy is bought with width, from the dagger's `+3 / ±20%` to the 2H mace's
`−4 / ±55%`. That is what makes the Warrior's mastery worth a kit slot — it cancels the accuracy half
and keeps the width.

**The crossbow is the one row that reads oddly and should.** It hits for **41 on average and up to 59**,
the largest single number in the game, and its **DPS is 20.3 against the bow's 18.9** — a 1.07× edge,
not a 2× one, because it spends every other turn reloading
([Multi-turn actions](RESOLUTION.md#multi-turn-actions)). You take it for the **burst and the range**,
not for the throughput.

*(Variants within a slot sit at different points on the same axis — an accurate greatsword and a swingy
one are both 2H swords, [above](#damage-profile--accuracy-vs-variance). The table gives the slot's
centre.)*

---

## Implements (Wand, Staff & Tome) — how casters hold a "weapon"

Wands, Staves, and Tomes are a **weapon subclass that channels spells**, replacing the old
generic-wand concept:

- **At-will basic attack:** an equipped implement gives the caster a stat-scaled ranged basic
  attack for ~free (Mage: **Magic Missile** off the wand, INT; Priest: **Holy Bolt** off the
  tome, WIS — both are the class's baseline lvl-1 basic attack, 
  [Mage](ABILITIES.md#mage--elemental-artillery--control)/[Priest](ABILITIES.md#priest--healing-wards--radiant-judgment)). So casters are **never helpless** even at 0 mana — they always have their
  implement zap, the way a Warrior always has a swing.
- **Spell focus:** the equipped implement is what lets the class cast its spell kit at full power
  and provides its spell-damage scaling (the caster analog of weapon dice).
- **Implements come in quality tiers** (via [Item power](#item-power--quality--item-level)) — a better wand = more arcane power, like a
  better sword = more melee damage. This is where casters get their "weapon upgrades." Their
  *appearance* works differently from martial weapons, though: **wand, tome and grand tome ride no
  material ladder** — each draws a **randomized sprite** off its sheet and takes that sprite's name
  (*Crystal Wand*, *Bone Wand* — [No-tier slots](#no-tier-slots--randomized-appearance)). The **2H staff is the exception** and does ride
  the metal/wood ladder ([Material tiers](#material-tiers--cosmetic-sprite-ladders)).
- **Mage: wand (1H) vs staff (2H) — a build choice.** A 1H **wand** frees the off-hand for a
  **shield** (defensive) or a focus/orb (backup) — flexible and more survivable; a 2H **staff**
  trades the off-hand for more arcane power. This is literally the caster's 1H-and-shield vs 2H
  fork ([Loadout](#loadout--main-hand--off-hand-per-class)). *(Body light-armor is its own dedicated slot — [Armor system](#armor-system--the-two-path-defense) — so the shield choice never
  competes with it.)*
- **Priest: tome (1H) vs grand tome (2H) — the same build choice.** A 1H **tome** frees the
  off-hand for a **shield** (the ward-support build); a 2H **grand tome** trades the off-hand
  for more divine power — the Priest's exact parallel to the Mage's wand/staff ([Loadout](#loadout--main-hand--off-hand-per-class)). Both
  render off the `Book` sheet — the tome draws a **small** book sprite and the grand tome a **large or
  ornate** one, each randomized within that set ([No-tier slots](#no-tier-slots--randomized-appearance)); no new art.
- **No generic spell-device wands/staffs exist as loot.** You don't find a "Wand of Fireball"
  a Warrior can fire — you find *better Mage wands/staves* and *better Priest tomes*.

*(Half-casters: Ranger/Paladin channel their own spell kits through their martial weapon +
class, not a separate implement — TBD detail in the numbers pass.)*

---

## Armor system — the two-path defense

**Slots:** body · head · hands · feet · **shield / off-hand** (a shield, or **Arrows** for the ranged set — [Accessories & light](#accessories--light)) · 2× ring · amulet ·
light source.

**Body-armor material *families* — the mechanical armor windows.** Five families on one ladder.
A family sets three physical things: its **raw Armor** (how much it soaks), its **weight** (which
drives the carry→Slowed push, [Turn economy](STATS.md#turn-economy--1-action--1-turn)), and its **stealth** (heavier = louder). It also sets the
**split of the item's power budget** (quality × iLvl, [Item power](#item-power--quality--item-level)) between **+stat lines** and **defense** —
the *lighter* family in a window spends more of the budget on stat lines, the *heavier* on armor.

A family **also gates which stat its body armor can roll** — its **stat pool** (the Pull, below):
each family draws from a fixed set, resolved *in-window* to your class's stat and *off-window* to a
random stat from that material. So **"lighter = more stat lines" is a choice *within your window***,
while an off-window family carries the wrong stat for you (a Warrior never finds STR leather). All
five families draw from the DawnLike `Armor` sheet, each bound to its own base sprite recolored
across the family's five tiers ([Sprite-role map — body armour](#sprite-role-map--body-armour)); the named *tiers* within each family
([Material tiers](#material-tiers--cosmetic-sprite-ladders)) are **cosmetic** and never touch stats.

| Class window | Family (tier) | Raw Armor † | Budget lean ‡ | Stealth / detection |
|--------------|---------------|:---------:|-------------|---------------------|
| **Mage / Priest** | **Cloth** (light) | lowest | **more stat lines** than its leather | best — approach unseen |
| | **Leather** (heavy) | low | **more armor** (fewer lines) | good |
| **Rogue / Ranger** | **Leather** (light) | low | **more stat lines** than its mail | good |
| | **Mail** (heavy) | medium | **more armor** (fewer lines) | moderate noise |
| **Warrior / Paladin** | **Scale** (light) | high | **more stat lines** than its plate | poor |
| | **Plate** (heavy) | highest | **more armor** (fewer lines) | **loud — heard from *farther***; needs STR |

> **† Raw Armor is the one global axis** — it climbs with weight straight down all five families, so
> plate genuinely out-soaks scale out-soaks mail, etc. **‡ Budget lean is *within-window*** —
> "more/fewer lines" compares a family **only to the other tier of the *same* window**, never across
> windows. So **plate is not "no stats"**: it rolls a few *fewer* stat lines than scale and a little
> more armor, and **both roll real STR/CON**. Likewise cloth isn't "the most stats in the game" —
> only more lines than *its own* leather. Whether a caster's cloth carries bigger *absolute* stat
> lines than a martial's scale is a **cross-window magnitude** question for tuning ([Item power](#item-power--quality--item-level)).

(**Leather sits in two windows on purpose:** it's the caster's armor-leaning heavy tier *and* the
Rogue/Ranger's stat-leaning light tier — the overlap that gives it its double role.)

**Each class has a 2-tier window — pick the lighter tier for more stat lines (and better stealth),
or the heavier tier for more armor (and worse stealth). Both tiers roll *your class's* stat** (both
materials in your window resolve their pool to your stat — Pull, below), so neither end is ever the
wrong stat:
- **Mage / Priest → Cloth ↔ Leather** — cloth = most stat lines + best stealth (glass cannon); leather = some armor for fewer lines, a little louder.
- **Rogue / Ranger → Leather ↔ Mail** — leather = more DEX lines + stealth; mail = more armor, fewer lines, louder.
- **Paladin / Warrior → Scale ↔ Plate** — scale = more STR/CON lines on top of solid armor; plate = max soak and loudest, with somewhat fewer lines than scale (fewer, not none — still real STR/CON).

**The windows are a *soft* gate — nothing is class-locked, but two forces make wearing outside
your window self-defeating** (matching the weapon philosophy, [The class-weapon relationship](#the-class-weapon-relationship)):
- **Pull — a material family's stat pool, and how it resolves.** The teeth are in *which* stat a
  body piece rolls. Each family can **only roll the stats of the window(s) it serves** — its
  **stat pool** — resolved one of two ways:
  - **The pools:** **Cloth → INT / WIS** · **Leather → DEX / INT / WIS** (serves two windows) ·
    **Mail → DEX** · **Scale / Plate → STR / CON**.
  - **In your window → *your class's* stat.** Cloth/leather roll **INT** for a Mage, **WIS** for a
    Priest; leather/mail roll **DEX** for a Rogue/Ranger; scale/plate roll **STR/CON** for a
    Warrior/Paladin.
  - **Off your window → a *random* stat from that material's pool** — never tailored to you. A
    **Warrior who finds leather** gets a random **DEX/INT/WIS** (**never STR** — leather has no STR
    in its pool); a **Mage who finds plate** gets **STR/CON — nothing for spell power**. (Mail and
    scale/plate only *look* hard-bound because their pool is one or two stats; it's the same
    random-from-pool rule with nothing else to draw.)

  So an off-window body piece **carries the wrong *primary* stat for you no matter who finds it** —
  that's the gate: you can't cheat into another family for its primary, because it never rolls yours.
  Loot still *soft-biases* which families drop ([Smart loot](#smart-loot--class-aware-rolls-a-soft-bias-not-a-filter), not a filter), but wearing off-window is
  self-defeating before the weight/stealth push even applies.
  - **The pool gates the *primary* line only.** The **secondary** stat line (rare+, [The quality ladder](#the-quality-ladder)) is
    **class-based, not material-gated** — it rolls your class **secondary stat *or* CON** on any body
    piece regardless of family. So armor carries **two build axes**: a pool-gated **primary** + a
    **secondary-or-CON** line you can chase for a hybrid/CON build ([Smart loot](#smart-loot--class-aware-rolls-a-soft-bias-not-a-filter)).
- **Push — weight & stealth.** Heavy armor is heavy: worn on a low-STR class it overloads carry
  capacity → **Slowed** (act every other turn — [Turn economy](STATS.md#turn-economy--1-action--1-turn)), so a Mage physically
  can't run plate at all (and it wouldn't even roll INT for them — Pull, above). And heavier = **louder** → detected
  from farther (bad for anyone fragile). *(One exception: the **Dwarf's armor-born** intrinsic
  exempts worn-armor weight from the Slowed threshold — [Races](RACES-CLASSES.md#races) —
  so a Dwarf carries plate for free, the racial reason it's the natural heavy-tank.)*
- **Evasion stays pure DEX** ([Defense](STATS.md#defense--armor-vs-evasion-and-the-stealth-cost-of-weight)) — no armor-worn penalty; heavy wearers just
  have low DEX, so low evasion falls out for free.
- **Loot leans to your window.** Drops **soft-bias** toward your window's families *and* your primary ([Smart loot](#smart-loot--class-aware-rolls-a-soft-bias-not-a-filter)) — you mostly find gear you can wear and use, so a good drop is rarely bricked by the wrong stat; off-window pieces roll the **wrong stat *and* wrong weight** for you (resale/reforge fodder).

> **Body armor's *primary* line is its window's core stat; the *secondary* line carries your class
> secondary (or CON).** The primary is pool-gated (scale/plate = STR/CON · leather/mail = DEX ·
> cloth/leather = INT/WIS). The **secondary** line (rare+) then rolls your class **secondary or CON**,
> unrestricted by material — so a **Paladin's WIS** and a **Rogue/Ranger's INT** (their secondaries)
> **now roll on body armor's secondary line**, not only on accessories. Rings/amulet roll your
> primary/secondary/CON too, so the second stat has **two homes**: the armor secondary line and
> accessories ([Accessories & light](#accessories--light)).

- **Shields** (`Shield`): flat Armor / block chance; occupy the off-hand (mutually exclusive
  with 2H weapons, with a **bow/crossbow set** — whose off-hand holds **Arrows** ([Accessories & light](#accessories--light)) — and, for
  Rogues, dual-wield — [Dual-wield](#dual-wield--rogue-only)). **Three classes by material, five tiers each**
  ([Shields — three classes](#shields--three-classes)) — the off-hand's own weight fork, running the same
  light-versus-heavy trade the body slot does.
- **Head/Hands/Feet** (`Hat`/`Glove`/`Boot`): small Armor + an occasional **+stat** line. They
  **follow the body piece's family**, taking one base sprite per family recolored across the same
  five tiers ([Sprite-role map — head / hands / feet](#sprite-role-map--head--hands--feet)) — so a full set reads as one material.

### Shields — three classes

The off-hand carries the same **light-versus-heavy** trade the body slot does, in miniature. Three
shield classes, **five material tiers each** — fifteen shields, riding ladders that already exist
([Material tiers](#material-tiers--cosmetic-sprite-ladders)) rather than introducing a new one:

| Class | Weight | Ladder | Reads as |
|-------|--------|--------|----------|
| **Leather shield** | light | leather (soft → dragon hide) | A buckler: least Armor and block, cheapest to carry, quietest |
| **Wooden shield** | medium | wood (oak → ebony) | The middle option — a round shield on an iron boss |
| **Metal shield** | heavy | metal (bronze → shadowsteel) | A tower/kite: most Armor and block, heaviest, loudest |

**The class sets the shield's weight band; the tier sets its magnitude.** Weight feeds the same
carry→**Slowed** push and stealth cost as body armour ([Armor system](#armor-system--the-two-path-defense)), so a Mage who wants a
shield takes the leather one and a Guardian takes the metal one for the same reason they pick cloth
or plate — and the **Dwarf's armor-born** intrinsic ([Races](RACES-CLASSES.md#races)) discounts a heavy
shield exactly as it discounts plate. **Class is not gated**: anyone may carry any shield, held in
place by weight rather than a rule, matching how the armour windows work.

**Naming falls out of the existing convention** (`{tier} {slot}`): *Studded Leather Shield*, *Oak
Shield*, *Steel Shield*.

### The armor table

```
armor(iLvl, family, slot) = (ARM_BASE + ARM_PER_ILVL · iLvl) · family.mult · slot.share   // 2 †, 0.85 †
```

**Slot shares sum to 1.0 for a shield user**, so a family's multiplier reads directly as the character's
total: `body 0.45 · head 0.15 · hands 0.10 · feet 0.10 · shield 0.20`. A character without a shield
carries 80% of its family's total, which is the shield's real cost to a two-hander.

| Family | Mult | Weight | Alone | +Leather | +Wooden | +Metal | Mitigation † |
|---|:--:|:--:|:--:|:--:|:--:|:--:|:--:|
| **Cloth** | 0.35 | 1 | 7.7 | 10.7 | 12.4 | 14.6 | 21% |
| **Leather** | 0.55 | 3 | 12.1 | 15.1 | 16.8 | 19.0 | 25% |
| **Mail** | 0.80 | 5 | 17.6 | 20.6 | 22.3 | 24.5 | 31% |
| **Scale** | 1.05 | 7 | 23.1 | 26.1 | 27.8 | 30.0 | 35% |
| **Plate** | 1.35 | 10 | 29.7 | 32.7 | 34.4 | 36.6 | **40%** |

| Shield | Mult | Weight |
|---|:--:|:--:|
| **Leather** | 0.55 | 1 |
| **Wooden** | 0.85 | 2 |
| **Metal** | 1.25 | 4 |

#### The defence↔stat-line split

The **within-window** trade — how much of its budget the lighter tier moves off armor and onto stat
lines ([Armor system](#armor-system--the-two-path-defense)):

```
stat_line_mult = 1.30 †  for the LIGHT tier of your window
                 0.80 †  for the HEAVY tier
                 1.00    out of window — no bonus either way, and the wrong stat besides
```

| Window | Light tier | Heavy tier |
|---|---|---|
| **Mage / Priest** | cloth — **1.30×** lines | leather — 0.80× lines |
| **Rogue / Ranger** | leather — **1.30×** lines | mail — 0.80× lines |
| **Warrior / Paladin** | scale — **1.30×** lines | plate — 0.80× lines |

**It is keyed on the tier a family occupies *for your class*, not on the family**, which is why
**leather is 1.30× for a Rogue and 0.80× for a Mage** — the same armour, two windows, opposite roles.
That is the mechanism behind "lighter = more stat lines is a choice *within your window*": the split
cannot be arbitraged across windows, because out-of-window armour gets neither multiplier *and* rolls a
stat you do not want.

*(Values at **iLvl 30**; † mitigation is the full-plate-and-metal-shield figure against the
[flat-then-percentage curve](RESOLUTION.md#step-5--mitigation).)*

Two properties the table exists to guarantee:

- **Endgame plate mitigates 40%, not 80%.** The soft cap means stacking armor approaches but never
  reaches immunity, so the deepest creature can always hurt the heaviest build — the same reason the
  hit contest has a 5% floor.
- **The armor choice is worth 26 points of Stealth**, cloth-and-nothing against plate-and-metal
  (weight 1 versus 14, at `ARMOR_NOISE = 2.0`). That is the number behind
  "[the main, most-felt difference between heavy and light armor is Stealth, not the mitigation
  math](STATS.md#defense--armor-vs-evasion-and-the-stealth-cost-of-weight)" — a 15-point mitigation
  spread against a 26-point detection spread, so the promise is quantitatively true and not just
  asserted.

### The twelve builds — canonical names for the two ends

The 2-tier window (above) is a **decision**, not a class-lock. **Both tiers roll *your class's own
stat*** (both materials in your window resolve their pool to your stat — [Armor system](#armor-system--the-two-path-defense) Pull) — the split is only *how many stat lines* vs *how much armor*: lean
**light** for **more stat lines + better stealth** (*offense*), or **heavy** for **more raw Armor**
at a few fewer lines, and louder (*defense*). The heavy end is **never statless** — a Juggernaut's
plate still rolls STR/CON, just fewer lines than a Slayer's scale. Six classes × two ends = **twelve
canonical builds**. These are **names for choices the system already offers** — no new mechanics;
they just make the two ends of each window nameable identities (the way the [Loadout](#loadout--main-hand--off-hand-per-class) weapon fork has an
"offensive" and "defensive" set). The `Rolls` column is that class's stat — **the same on both
tiers**, since the tier sets the *amount of lines*, not *which* stat. The armor lean **stacks with**
the weapon-set fork ([Loadout](#loadout--main-hand--off-hand-per-class)): the light/offense armor build most often pairs with the committed
2H/dual-wield offensive set, and the heavy/defense build with the shield set — but nothing binds
them, and the weapon-set swap ([Weapon-set swap](#weapon-set-swap--a-primary-and-a-backup-set)) lets one character flex mid-fight. **Each build also has a
signature Unique armor piece** ([Uniques & named items](#uniques--named-items)) rolled on that family. *(The `Rolls` column is the **primary**
line; every piece also rolls a **secondary** line (rare+) = your class **secondary or CON** — [Armor system](#armor-system--the-two-path-defense)/[Smart loot](#smart-loot--class-aware-rolls-a-soft-bias-not-a-filter) —
the build dimension orthogonal to light/heavy.)*

| Class | Build | End | Family | Rolls | The identity |
|-------|-------|:---:|--------|:-----:|--------------|
| **Mage** | **Arcanist** | light / offense | Cloth | INT | The glass-cannon end — the most INT lines of the caster window + best stealth, lowest soak; leans the 2H staff. |
| | **Battlemage** | heavy / defense | Leather | INT | The caster that can eat a hit — leather trades a few INT lines for real armor (still rolls INT); wand + shield. |
| **Priest** | **Mystic** | light / offense | Cloth | WIS | The most WIS lines of the caster window — biggest heals/bolts, fragile; leans the 2H grand tome. |
| | **Confessor** | heavy / defense | Leather | WIS | The hardened front-line support — leather trades a few WIS lines for armor to hold the line and keep wards up; tome + shield. |
| **Rogue** | **Assassin** | light / offense | Leather | DEX | The most DEX + top stealth of the skirmisher window — sneak-attack burst from the dark, glass on the way back out. |
| | **Swashbuckler** | heavy / defense | Mail | DEX | The durable, in-your-face skirmisher — mail trades some DEX lines for armor to brawl in the open; louder, less stealth. |
| **Ranger** | **Marksman** | light / offense | Leather | DEX | The pure kiting sharpshooter — the most DEX + stealth, opens unseen from max range. |
| | **Warden** | heavy / defense | Mail | DEX | Holds ground and trades — mail trades some DEX lines for the armor to stand firm when the gap closes. |
| **Warrior** | **Slayer** | light / offense | Scale | STR·CON | The most STR/CON lines of the martial window on solid armor — the 2H, forward-pushing front-liner. |
| | **Juggernaut** | heavy / defense | Plate | STR·CON | The immovable soak wall — max Armor for a few fewer STR/CON lines than scale (still real), loudest; the Dwarf's natural home (armor-born, [Armor system](#armor-system--the-two-path-defense)). |
| **Paladin** | **Crusader** | light / offense | Scale | STR·CON | The stat-leaning smiter — more scale STR/CON lines, leaning into Radiant output over the shield. |
| | **Guardian** | heavy / defense | Plate | STR·CON | The party ward-tank — max plate soak for slightly fewer STR/CON lines than scale; protects the line; mace + shield. |

> **Both tiers roll the same stat — the tier is the number of lines.** Every `Rolls` value above is
> fixed by the window's material pool ([Armor system](#armor-system--the-two-path-defense) Pull), *not* by the light/heavy choice: an Arcanist and a
> Battlemage both roll **INT**; a Slayer and a Juggernaut both roll **STR/CON**. Light rolls **more**
> lines for less armor, heavy **fewer** for more — neither is ever the wrong primary or no stat. (A
> hybrid's *second* stat — Paladin WIS, Rogue/Ranger INT — is the class **secondary**, so it rolls on
> the armor **secondary** line *or* on accessories, [Armor system](#armor-system--the-two-path-defense)/[Accessories & light](#accessories--light).)

> **Soft, not locked.** Every build is a *lean within your window*, so the two forces that hold the
> window (Pull — the material family's stat pool, resolved to your class's stat in-window; Push —
> weight/stealth, [Armor system](#armor-system--the-two-path-defense)) are what make each build coherent without a hard rule. A build name is
> shorthand for "I've committed my body slot to this end of my window" — you can still equip
> off-window (it just rolls a random stat from that material's pool and the wrong weight for you,
> [Armor system](#armor-system--the-two-path-defense)). The names exist to make loadouts legible ("I'm running Juggernaut this
> floor"), not to add a system on top of [Armor system](#armor-system--the-two-path-defense).

---

## Accessories & light

| Item | Role | DawnLike |
|------|------|----------|
| **Rings** (2 slots) | **+stat bonuses** (STR/DEX/CON/INT/WIS) | `Ring` — randomized appearance, no tier ladder ([No-tier slots](#no-tier-slots--randomized-appearance)) |
| **Amulet / Necklace** (1 slot) | Bigger **+stat** bonus | `Amulet` — randomized appearance, no tier ladder |
| **Crown** *(Unique-only headgear)* | **Trades armor for +CHR** — the only CHR source on gear ([Uniques & named items](#uniques--named-items)) | `Hat_princely-crown` (all five) |
| **Light source** (torch / lantern / magic lamp) | Vision radius (better source = more tiles); **fuel management in Hardcore only** ([Light & vision](CONSUMABLES.md#light--vision-light)) | `Light_torch` *(edit)* · `Light_brass-lantern` *(edit)* on the metal ladder · `Light_lamp` |
| **Arrows** (off-hand, ranged set) | Bow/crossbow **munition-gear** — base fire is **free/unlimited**; carries one of six **physical shot-shaping** effects (table below). **One item for bow *and* crossbow**; occupies the off-hand (so no shield with a bow — [Armor system](#armor-system--the-two-path-defense)) | `Ammo` |

**Rings and amulets carry no material ladder** — each draws a randomized sprite off its sheet and
takes that sprite's name (*Jeweled Ring*, *Silver Amulet* — [No-tier slots](#no-tier-slots--randomized-appearance)), so a bag of rings
still reads as distinct items without a tier ladder to maintain.

Rings/amulet are the main **+stat** home — the primary way to raise stats ([Item power](#item-power--quality--item-level) —
stats come from gear only). They roll the same **two lines** as any gear — a **primary** (your class
primary) and a **secondary** (your class secondary or CON), [The quality ladder](#the-quality-ladder)/[Smart loot](#smart-loot--class-aware-rolls-a-soft-bias-not-a-filter) — and are the other home
(besides the armor secondary line) for a hybrid's second stat. Like all gear, they carry only attack/armor/stats — **no
resistances or procs** (player resistances come from race + temporary effects — potions/spells — never gear; [Damage types](COMBAT.md#damage-types)).

**Crowns** are a **Unique-only** slot ([Uniques & named items](#uniques--named-items)): they carry **less armor than an ordinary helmet** in
exchange for **+CHR**, the one stat that never rolls on ordinary gear ([The six stats](STATS.md#the-six-stats)). Five crown
*designs* exist, one per stat except CHR itself — but like any Unique they carry no per-run limit
([Uniques & named items](#uniques--named-items)).

**Arrow effects (locked — all physical).** Arrows shape the *physical* shot only — geometry and
damage/accuracy/range tradeoffs — so they stay **within** the no-procs rule above; elements and
statuses remain the domain of abilities (**Elemental Arrows**, **Entangle**, **Snare Trap** —
[Ranger](ABILITIES.md#ranger--ranged-control--the-wild)). Pick the arrow that fits the fight (magnitudes
below; quality/iLvl scales them):

| Arrow | Effect | When you want it |
|-------|--------|------------------|
| **Broadhead** | No modifier — the damage baseline | Default; raw damage |
| **Bodkin** | Ignores a chunk of the target's flat **Armor** (slightly less raw damage) — armor's parallel to Aimed Shot's Evasion-ignore | High-armor / plated foes |
| **Penetrator** | Shot **passes through** in a straight line, hitting each enemy behind the first (per-tile falloff) | Corridors / lined-up packs |
| **Longflight** | **+range / better falloff, −damage** | Kiting; opening from max range |
| **Precision** | **+accuracy and/or +crit, −base damage** | Taming a swingy weapon; reliable hits |
| **Heavy** | **+damage, −range**, plus **knockback 1 tile** on hit (the one positional rider — physical, precedent Shield Bash) | Buying space from a melee closer |

**The magnitudes.** Every arrow is a **trade against Broadhead**, never an addition to it — shown on a
bow at iLvl 30, where the unmodified shot averages 19:

| Arrow | Damage | Modifier |
|---|:--:|---|
| **Broadhead** | ×1.00 → **19** | — |
| **Bodkin** | ×0.90 → 17 | ignores **50%** † of the target's Armor |
| **Penetrator** | ×0.85 → 16 | pierces the tile line behind, at **0.6×** † per tile |
| **Longflight** | ×0.85 → 16 | **+3** † range |
| **Precision** | ×0.85 → 16 | **+3** † accuracy, **+8** † crit |
| **Heavy** | ×1.20 → **23** | **−2** † range, knockback **1** |

**Only Heavy out-damages the baseline, and it pays two tiles of range and a knockback rider for it** —
which on a class that fights at range is a real cost rather than a free upgrade. Everything else buys
its effect out of the damage column, so there is no strictly-best arrow and no arrow that is merely
Broadhead-plus.

---

## Consumables — the shifted gap

**There are exactly two item categories: gear you *equip* (this doc) and items you *use*
([CONSUMABLES.md](CONSUMABLES.md)).** No third "inert / valuables" class exists — treasure converts to
**gold on pickup** rather than becoming an item ([Treasure is gold, not an item](TOWN.md#the-charisma-economy)), so nothing carried exists
only to be sold. **The axis is equip-vs-use, not permanent-vs-expendable**: the bound Waystone is
*used* and never consumed, and it lives on the consumable side for that reason
([The Waystone](CONSUMABLES.md#the-waystone--used-but-never-used-up)).

With ad-hoc wands gone, cross-class "spell utility" narrows to:

- **Scrolls** (`Scroll`) — one-shot, any class: phase door, teleport, detect, magic mapping,
  remove curse, light. (Town recall is the bound Waystone, not a scroll — [Descent structure](PROGRESSION.md#descent-structure). See
  [CONSUMABLES.md]
  (CONSUMABLES.md) [Scrolls](CONSUMABLES.md#scrolls-scroll--44-variants-43-in-the-appearance-pool).) **Present but not predominant.**
- **Potions** (`Potion`) — healing, cure status, *temporary* stat/resist buffs, restore
  (cures stat-drain — [Item power](#item-power--quality--item-level)). **No permanent stat potions.**
- **Net effect:** casters' *spells* become the primary source of on-demand magic; martials get
  utility from a lighter scroll/potion supply + their Stamina kit.
- **Full consumable catalog → [CONSUMABLES.md](CONSUMABLES.md)** (potions, scrolls, food,
  light).

---

## Material tiers — cosmetic sprite ladders

**Material is visual flavor and has no effect on stats.** A dropped piece's power comes entirely
from **quality × iLvl** ([Item power](#item-power--quality--item-level)); the *material tier* is only the **name and sprite** it wears, chosen
to reflect roughly how deep you are. (The material *family* — cloth/leather/mail/scale/plate — is
mechanical, [Armor system](#armor-system--the-two-path-defense); the named *tiers within* a family, below, are not.)

**Tiers ride overlapping iLvl bands (no cliff).** Rather than a hard swap every N levels, tiers
overlap so a given depth can show two adjacent looks — pure visual variety, zero balance stakes:

| Tier | Metal / wood | iLvl band |
|:----:|--------------|:---------:|
| t1 | bronze / oak | 1–7 |
| t2 | iron / maple | 5–13 |
| t3 | steel / hickory | 11–19 |
| t4 | mithril / yew | 17–25 |
| t5 | shadowsteel / ebony | 23–30 |

Six ladders (five armor families + weapons), five named tiers each, plus a **Unique** tier that is
special ([Uniques & named items](#uniques--named-items) — any level, build-geared). The five armor families name their tiers in
their own vocabulary; **weapons** use the metal/wood pair above directly:

| Ladder | t1 | t2 | t3 | t4 | t5 | Unique |
|--------|----|----|----|----|----|--------|
| **Cloth** | linen | wool | quilted | silk | brocade | Arcanist / Mystic ([Uniques & named items](#uniques--named-items)) |
| **Leather** | soft leather | padded leather | hard leather | studded leather | dragon hide | Battlemage / Confessor / Assassin / Marksman |
| **Mail** | bronze mail | iron mail | steel mail | mithril mail | shadowsteel mail | Swashbuckler / Warden |
| **Scale** | bronze scale | iron scale | steel scale | mithril scale | shadowsteel scale | Slayer / Crusader |
| **Plate** | bronze plate | iron plate | steel plate | mithril plate | shadowsteel plate | Juggernaut / Guardian |
| **Weapon** (metal / haft) | bronze / oak | iron / maple | steel / hickory | mithril / yew | shadowsteel / ebony | Named ([Uniques & named items](#uniques--named-items)) |

Shields ride the leather, wood and metal ladders too ([Shields — three classes](#shields--three-classes)). Head, hands and feet carry **no ladder of their own** — they follow their body piece's family and
tier ([Sprite-role map — head / hands / feet](#sprite-role-map--head--hands--feet)), so a matched set reads as one material.

### No-tier slots — randomized appearance

**Five slots ride no material ladder at all:** the **wand**, **tome**, **grand tome**, **ring** and
**amulet**. Instead of a five-step tier ladder, each draws a **randomized sprite** from its sheet and
**takes that sprite's own name** — *Crystal Wand*, *Bone Wand*, *Jeweled Ring*, *Silver Amulet*.

This works because those sheets are already **material/appearance ladders in their own right**
(`Wand` 49 · `Ring` 44 · `Amulet` 17 · `Book` 65 named sprites — [DAWNLIKE.md](DAWNLIKE.md)), so the
randomization buys flavor for free with no ladder to author or maintain.

- **Appearance is not gated.** Any sprite on the sheet can appear at **any non-Unique quality** and at
  any iLvl — appearance carries no information about power, which stays entirely
  quality × iLvl ([Item power](#item-power--quality--item-level)). *(A given item's look is fixed at drop; it does not change.)*
- **Uniques are the exception** — they use hand-picked sprites and proper names ([Uniques & named items](#uniques--named-items)); the
  specific names for these slots are still to be assigned.
- **The 2H staff is not one of these** — it takes the metal/wood ladder like any other weapon
  ([Sprite-role map — weapons](#sprite-role-map--weapons)).
- **Arrows are no-tier but *not* randomized** — the one slot that is neither, for a reason worth
  stating: see below. Its Unique is bound by that same reason, and takes one of the six effect sprites
  ([Uniques & named items](#uniques--named-items)).

**Why arrows sit outside both rules.** Every slot's icon has exactly one visual job, and which job
decides which rule it gets:

| The slot's items are… | …so the icon's job is | Rule |
|---|---|---|
| Mechanically interchangeable (ring, amulet, wand, tome) | nothing — appearance is free flavor | **randomized** |
| One shape at five power bands (weapon, armor, shield, lantern) | show the band | **material ladder** |
| Six mechanically **different** things in one slot (**arrows**) | show *which of the six* | **neither** |

An arrow icon has to read as broadhead-versus-bodkin at 16×16, and that is what its **fletching
color** does — green, cyan, yellow, red. Randomizing would destroy the only thing the icon must
communicate; a tier ladder would ask it to say two things at once. The art seals it: the three
wood-shafted sprites carry heads of **2–7px**, so they would barely move across a ladder while the
three mostly-metal ones swing hard — the tier would read on half the set.

This is not missing progression. Arrows roll **quality × iLvl** like all gear ([Item power](#item-power--quality--item-level)), so a
Ranger does find better ones — *Fine Bodkin Arrows*. What they forgo is the *second*, cosmetic axis
other slots carry, and they forgo it because they already spent that axis on effect identity.

> **The pools are curated, because the sprite's name *is* the item's name.** DawnLike's sheets carry
> NetHack-era jokes and modern props whose names can't appear in Neomoria loot — a *Cow Bell* amulet,
> a *Golden Ticket*, an *Amulet of Yendor* (another game's artifact), a *camera* among the light
> sources. Those sprites are **excluded from the randomized pool** rather than renamed, which would
> break the rule. Some are re-pointed instead: the distinctive ones become **Unique** art, where a
> proper name replaces the sprite name anyway. **Five** of `Ring`'s `unique-ring-*` sprites become
> the five per-stat Unique rings ([Uniques & named items](#uniques--named-items)); the sheet carries thirteen of them, so the
> other eight simply go unused — there are five Unique rings, not thirteen. Pool sizes after curation:
> **wand 49 · tome 30 · grand tome 12 · ring 30 · amulet 11**
> ([Sprite-role map — other slots](#sprite-role-map--other-slots)). Consumables run the same curation for the same reason, but their
> pools are randomized **per save and tied to identification**, not per item
> ([Identification of consumables](CONSUMABLES.md#identification-of-consumables)).

**Naming convention.** An item's display name is:

| Kind | Pattern | Example |
|------|---------|---------|
| Armor (body, head, hands, feet) | `{tier} {slot}` | *Studded Leather Boots* |
| Weapons (tiered) | `{tier} {historical variant}` | *Steel Longsword*, *Bronze Zweihänder* |
| No-tier slots | `{sprite name} {slot}` | *Crystal Wand*, *Jeweled Ring* |
| Uniques | proper name | ([Uniques & named items](#uniques--named-items)) |

The historical variants are the [Weapon slots & their historical variants](#weapon-slots--their-historical-variants) lists. Metal weapons take the metal name
(bronze→shadowsteel); wooden-hafted weapons (bows, crossbows, the staff's branch) take the wood name
(oak→ebony).

> **DawnLike note — the tiers are our recolors, not the sheets' tints.** The 8-column tint convention
> ([DAWNLIKE.md](DAWNLIKE.md)) holds for `Potion`/`Scroll`/`Wand`/`Ring` — which is exactly why those
> are the randomized-appearance slots — but **not** for `Armor` or the weapon sheets, whose columns are
> distinct named items rather than recolors of one shape. So each tiered ladder binds **one base
> sprite** and we generate its five tiers ourselves from two 5-step palette ramps — **metal**
> (bronze/iron/steel/mithril/shadowsteel) and **wood** (oak/maple/hickory/yew/ebony) — **baked offline**
> into `generated/` rather than swapped at runtime. That is recolor-within-palette, so
> [Art — DawnLike-derived only](DAWNLIKE.md#art--dawnlike-derived-only) stands unchanged: **no from-scratch art**. Bindings:
> [Sprite-role map — weapons](#sprite-role-map--weapons)–[Sprite-role map — head / hands / feet](#sprite-role-map--head--hands--feet).

> **These tier sprites are inventory icons, not avatar layers.** The material-tier ladder recolors
> the item's **inventory sprite** (off the `Armor`/`Weapon` sheets); it is **not** painted onto the
> in-map player. The player avatar is a single per-class `Commissions` figure that shows **class
> only** — DawnLike ships **one outfit per class, no armor ladder to layer**, so there is **no
> runtime paper-doll** ([player sprite-role map](RACES-CLASSES.md#player-sprite-role-map)). Equipped
> gear reads through its inventory icon + stat lines + HUD, never by changing the avatar's look.

---

## Sprite-role map — every slot's art

**This is the equipment half of the project's sprite-role map** ([Art — DawnLike-derived only](DAWNLIKE.md#art--dawnlike-derived-only)) — which named
DawnLike sprite each slot, variant and tier renders as. Every sprite below is an existing sprite in
`dawnlike/named/` ([DAWNLIKE.md](DAWNLIKE.md)), used **as-is**, **recolored** along a tier ramp,
or **palette-edited**; nothing here is drawn from scratch.

Two conventions run through all of it:
- **A tiered slot binds one base sprite**, and its five tier looks are the **metal** or **wood** ramp
  applied to that base ([Material tiers](#material-tiers--cosmetic-sprite-ladders)) — baked offline into `generated/`, not shaded at runtime.
- **Sheet names are the real on-disk ones.** Two are easy to get wrong: `MedWep` holds **short swords
  and axes** (not maces — the blunt line is on `ShortWep` and `LongWep`), and **bows/crossbows are on
  `Ammo`** (not `LongWep`), which the Ranger therefore shares with the Arrows off-hand item.

### Sprite-role map — weapons

| Slot | Ladder | Variant → sprite |
|------|:------:|------------------|
| **Dagger** | metal | stiletto → `ShortWep_athame` *(edit: remove stripes)* · main gauche → `ShortWep_dagger` · curved dagger → `ShortWep_silver-saber` |
| **Finesse sword** | metal | rapier → `ShortWep_stiletto` · katana → `MedWep_scimitar` · gladius → `MedWep_short-sword` |
| **1H sword** | metal | scimitar → `LongWep_tsurugi` · sabre → `MedWep_katana` · longsword → `LongWep_long-sword` |
| **2H sword** | metal | zweihänder → `LongWep_two-handed-sword` · broadsword → `LongWep_broadsword` · greatsword → `LongWep_lance` |
| **1H axe** | metal | spiked axe → `MedWep_battle-axe` *(edit: add spikes)* · battle axe → `MedWep_battle-axe` · boarding axe → `MedWep_axe` |
| **2H axe** | metal | greataxe → `LongWep_angled-poleaxe` · bardiche → `LongWep_long-poleaxe` · halberd → `LongWep_beaked-polearm` |
| **1H mace** | metal | morning star → `ShortWep_morning-star` · club → `ShortWep_club` · flail → `ShortWep_flail` |
| **2H mace** | metal | warhammer → `LongWep_war-hammer` · greatmace → `LongWep_mace` · lucerne → `LongWep_pronged-polearm` |
| **Bow** | wood | shortbow → `Ammo_shortbow` · longbow → `Ammo_longbow` |
| **Crossbow** | wood | tactical crossbow → `Ammo_rifle` · siege crossbow → `Ammo_crossbow` |
| **Thrown** | metal | knives → `ShortWep_crysknife` *(edit: remove stripes)* · stars → `Ammo_shuriken` · javelin → `LongWep_vulgar-polearm` |
| **1H wand** | none | randomized from `Wand` (49 sprites — [No-tier slots](#no-tier-slots--randomized-appearance)) |
| **2H staff** | metal / wood | stave → `LongWep_silver-spear` *(metal)* · scepter → `LongWep_pole-sickle` *(metal)* · branch → `LongWep_quarterstaff` *(wood)* |
| **1H tome** | none | randomized **flat** book from `Book` (30) — [Sprite-role map — other slots](#sprite-role-map--other-slots) |
| **2H grand tome** | none | randomized **upright** book from `Book` (12) |

- **Two hand edits were needed** — the **spiked axe**, made by taking `MedWep_battle-axe` (a
  double-bit axe) and replacing its lower-right blade with a tapering spike **grafted from
  `ShortWep_pick-axe`**, which already carries a real point on an identically-angled haft; and the
  **plain stave**, `LongWep_silver-spear` with its magic glint and a half-length specular streak
  removed, since the Mage's stave is a plain wooden implement. So even the edits are assembled from
  existing DawnLike pixels rather than drawn
  ([Art — DawnLike-derived only](DAWNLIKE.md#art--dawnlike-derived-only)). The athame's and crysknife's blade stripes are *alternating
  palette entries*, so they de-stripe as part of the tier recolor (two bands pinned to one tone) with
  no pixel work at all.
- **Cut categories donate art.** Polearms, the lance and the quarterstaff have no slot of their own
  ([Coverage check](#coverage-check--umoria--dawnlike--committed)) but their sprites carry the 2H axe line, the lucerne, the greatsword, the
  javelin and the staff — the reason those cuts cost the game nothing visually.

### Sprite-role map — body armour

**Two ways of building a tier, and the choice depends on the base art.** Where a family is *made* by
recolouring one shape — mail, scale, plate, and most of cloth — each tier takes its colours from the
family's ladder, the same ladder the head, hands and feet ride, so a linen cap and a linen robe match.
Where the base sprite is **already doing the work**, a ladder is the wrong tool: it repaints the whole
piece and throws away what made it good. **Leather and quilted cloth are therefore hand-tuned** — their
maps nudge only the tones that carry the tier and leave the rest of the sprite alone, which is what
keeps a cuirass's collar and belt, and the grey underlayer that makes the quilted robe read violet.
Uniques are distinct sprites, used as-is.

| Family | t1 | t2 | t3 | t4 | t5 | Unique |
|--------|----|----|----|----|----|--------|
| **Cloth** | linen → `Armor_hill-cloak` | wool → `Armor_hill-cloak` | quilted → `Armor_hill-cloak` | silk → `Armor_hill-cloak` | brocade → `Armor_royal-outfit` | Arcanist / Mystic → `Armor_moldy-cloak` |
| **Leather** | soft → `Armor_bronze-armor` | padded → `Armor_colorwind-mail` | hard → `Armor_bronze-armor` | studded → `Armor_colorwind-mail` | dragon hide → `Armor_scale-armor` | Battlemage / Confessor / Assassin / Marksman → `Armor_banded-mail` |
| **Mail** | `Armor_shockfrost-mail`, all five tiers | | | | | Swashbuckler / Warden → `Armor_hotrock-mail` |
| **Scale** | `Armor_wyvern-armor`, all five tiers | | | | | Slayer / Crusader → `Armor_dreadwyrm-armor` |
| **Plate** | `Armor_full-plate`, all five tiers | | | | | Juggernaut / Guardian → `Armor_mirror-plate` |

> **Cloth runs four tiers off one sprite**, so the family reads as a single garment getting finer
> rather than as five different clothes; only brocade takes its own base, and `royal-outfit` shares the
> same open-hooded-robe silhouette. **Silk is that same cloak**, palest and most lustrous.
> `Armor_frost-garb` is deliberately unused despite reading as silk: its oversized round hood breaks
> the silhouette, which makes the tier look like a different garment rather than a better one.
>
> **Brocade** is **black shot with gold**: the ramp stays near-black for four stops, so only the
> garment's brightest tones catch the gold and it reads as thread in dark cloth rather than a gilded
> suit. **Quilted** stays violet by keeping the sprite's own grey underlayer beneath a maroon-and-indigo
> shift — the palette holds no true purple, and the grey is what sells it.
>
> **The cloth ramp runs six stops, not four.** These are the most finely graded sprites in the set —
> the cloak carries six tones — and a four-stop ramp collapses that onto four, merging two pairs and
> flattening the garment. A ramp as deep as the sprite gives every source tone its own target, so the
> original shading survives the recolor. Staying in palette costs nothing here; it only takes a longer
> run of DB16 tones in one hue family.

The tier *names* per family are in [Material tiers](#material-tiers--cosmetic-sprite-ladders); the mechanical family windows are in
[Armor system](#armor-system--the-two-path-defense). The Unique column is the signature piece each of the twelve builds
gets ([The twelve builds](#the-twelve-builds--canonical-names-for-the-two-ends), [Uniques & named items](#uniques--named-items)) — sprites bound here, proper names still to be assigned.

### Sprite-role map — head / hands / feet

Head, hands and feet **follow the body piece's family, tier *and ladder*** rather than carrying
ladders of their own: one base sprite per family, recolored across that family's own five tiers, so a
full set reads as one material. **A cloth cap runs linen→brocade and a leather cap soft→dragon hide** —
only the three metal families run bronze→shadowsteel, so head/hands/feet never wear a metal name over
a fabric body.

> **The three metal gloves.** Mail, scale and plate were sharing `iron-gauntlet`, and since those three
> also share the metal ladder their gauntlets came out **byte-identical** — the one slot where the
> families collapsed, while hats and boots each get their own sprite. Resolved with the sheet's other
> silhouette plus one edit: **plate takes `clumsy-mitt`**, since a mitten is what a plate gauntlet
> actually is — bulky, fingers fused — and **scale takes a dimpled gauntlet** ([DAWNLIKE.md](DAWNLIKE.md)), the
> overlapping-plates texture laid across the back of the hand. Mail keeps the stock sprite.
>
> **Leather's accessories are textured to match its body, tier by tier.** Only **padded** and
> **studded** carry a speckled hide, because only those two tiers have a speckled *body* — they come off
> `colorwind-mail`, while soft and hard come off `bronze-armor` and dragon hide off `scale-armor`, all
> of which are smooth. So the leather cap, glove and boot each exist in two versions and the spec picks
> per tier: speckled for padded and studded, plain for the other three. The texture is laid in each
> sprite's **own lightest tone over its own darkest**, so it rides the ladder and stays visible at every
> tier rather than being fixed to one colour. The bodies are untouched — the accessories were what
> needed to move.
>
> **The same speckle also makes the mail boot.** On leather it reads as hide grain; on mail it reads as
> **rings**, which is what a mesh actually is — one texture doing two jobs depending on which family
> wears it. Mail's boot is therefore speckled at *every* tier, not just two, since a mail shirt is
> uniformly ringed all the way up its ladder.

| Family | Hat | Glove | Boot |
|--------|-----|-------|------|
| **Cloth** | `Hat_headband` | `Glove_surgical-glove` | `Boot_leather-shoes` |
| **Leather** | `Hat_elven-leather-helm` † | `Glove_leather-glove` † | `Boot_tailored-shoes` † |
| **Mail** | `Hat_orcish-helm` | `Glove_iron-gauntlet` | `Boot_leather-boots` *(speckled)* |
| **Scale** | `Hat_crested-helm` | `Glove_iron-gauntlet-scale` *(edit)* | `Boot_bog-waders` |
| **Plate** | `Hat_visored-helm` | `Glove_clumsy-mitt` | `Boot_exquisite-boots` |

† Leather's three take a **speckled variant at the padded and studded tiers only** — see below.

These are **recolors of existing sprites**, not new art, so [Art — DawnLike-derived only](DAWNLIKE.md#art--dawnlike-derived-only) needs no exception.

> **Colour can be matched to the body; detail cannot.** Each accessory ladder is tuned so its tiers
> land on the same palette the body of that tier produces — a dragon-hide boot is the same grey as a
> dragon-hide cuirass, a padded cap carries the same gold accent. What it can't inherit is the body
> sprite's *texture*: a boot has no studs or scales for a tier to catch, so "studded" reads as a colour
> on the foot and as actual studs on the chest. That gap is in the source art and no recolor closes it —
> matching the tone is the whole of what's achievable, and it is enough for a set to read as a set.

### Sprite-role map — other slots

| Slot | Sprite | Ladder |
|------|--------|:------:|
| **Shield — leather** (light) | `Shield_small-shield` | leather |
| **Shield — wooden** (medium) | `Shield_dwarvish-shield` | wood |
| **Shield — metal** (heavy) | `Shield_large-shield` | metal |
| **Ring** (2 slots) | randomized from a **30-sprite pool** — `Ring`'s material/gem names | none ([No-tier slots](#no-tier-slots--randomized-appearance)) |
| **Ring — Unique** (per stat) | `Ring_unique-ring-a` … `-e` (STR/DEX/CON/INT/WIS) | Unique only |
| **Amulet** | randomized from an **11-sprite pool** — `Amulet`'s pendants/necklaces | none |
| **Amulet — Unique** (per stat) | `Amulet_amulet-of-yendor` · `fake-amulet-of-yendor` · `balance-talisman` · `misshapen-talisman` · `squid-netsuke` *(art only — proper names replace these)* | Unique only |
| **Crown** *(Unique-only)* | `Hat_princely-crown` — **one sprite for all five designs**; the name and the +stat separate them, not the art | Unique only |
| **Torch** (consumable) | `Light_torch` *(edit — from `Decor_candle_0`)* | none |
| **Lantern** (refillable) | `Light_brass-lantern` *(edit — fittings repainted off the flame tones)* | metal |
| **Magic lamp** (never refilled) | `Light_lamp` — the item is the *Magic Lamp*; the sheet's `magic-lamp` sprite is this one under a sparkle burst | **Unique** ([Uniques & named items](#uniques--named-items)) |
| **1H tome** | randomized from a **30-sprite pool** — the `Book` sheet's **flat** volumes | none |
| **2H grand tome** | randomized from a **12-sprite pool** — the `Book` sheet's **upright, cover-out** volumes | none |
| **Arrows** (off-hand) | one sprite per effect: broadhead `Ammo_arrow` · bodkin `Ammo_silver-arrow` · penetrator `Ammo_missile` · longflight `Ammo_bent-arrow` · precision `Ammo_shining-arrow` · heavy `Ammo_crossbow-bolt` | none — and not randomized either ([No-tier slots](#no-tier-slots--randomized-appearance)) |

> **The tome split is a silhouette, not a size.** The `Book` sheet draws its volumes two ways, and the
> split is measurable rather than eyeballed: **upright** books stand cover-out with a sigil showing
> (bounding box 9–13px wide), **flat** ones lie in isometric (a full 16px wide). The upright group
> reads as the displayed grimoire, so it takes the **2H grand tome**; the flat group is the ordinary
> held book and takes the **1H tome**. 23 modern or joke titles (*comic book*, *wall calendar*,
> *yellow pages*) are excluded from both — a no-tier slot wears the sprite's own name.

> **The light slot holds three things, not seven.** Fuel behaviour is the axis
> ([Light & vision](CONSUMABLES.md#light--vision-light)), so the art follows it: one **torch**, five **lanterns**, one
> **magic lamp** — seven items making one ladder: torch at the bottom, five lantern tiers, and the
> Magic Lamp as the slot's **Unique** on top ([Uniques & named items](#uniques--named-items)).
> Of the `Light` sheet's remaining sprites, the candelabrum is a room fixture, both candles are
> drawn lying diagonally — which reads as dropped rather than held — and `magic-lamp` is `lamp`
> again under a sparkle burst, an effect that belongs on the tile rather than baked into an
> inventory icon, so the plain **`lamp`** sprite carries the *Magic Lamp*. The torch is the one
> light with no sheet sprite at all: it comes off `Decor`'s wall candle, drawn upright with the
> flame on top and the wick in a stone bracket. Strip the masonry and what is left *is* a torch.
>
> **The lantern needed a pixel edit before it could ride a ladder.** The stock sprite draws its hood
> and fuel reservoir in the *same four warm tones* as the flame burning between them, so a
> hex-to-hex recolor could only move both or neither — which left `#452434` alone carrying the tier,
> and every lantern still reading gold. `edits.js` repaints the two fittings into greys first, which
> splits 49px of brass from 13px of fire. The fire is then declared fixed and burns identically at
> every tier: a shadowsteel lantern is a dark frame around the same flame, not a dark flame.
>
> The three brass tones pin to stops **2, 3 and 5** rather than 0, 2, 3 and 5. Stop 0 resolves to
> `#452434` at bronze, iron *and* shadowsteel, so anything pinned there would leave the posts — the
> largest area in the sprite — unchanged across three of the five tiers. Starting at stop 2 puts
> them on `#864d30 / #4d494d / #757161 / #597dcf / #30346d`, and lands bronze back on the original
> brass, so the bronze tier simply *is* the brass lantern.

---

## Glyph bindings (the ASCII half)

The item companion to [Sprite-role map](#sprite-role-map--every-slots-art) above, and the third of the
three glyph tables — creatures in [MOBS.md](MOBS.md#glyph-bindings-the-ascii-half), terrain in
[DUNGEON.md](DUNGEON.md#glyph-bindings-the-ascii-half). It covers **everything carryable**, so it owns
[CONSUMABLES.md](CONSUMABLES.md)'s potions, scrolls, food, light and keys as well as this doc's gear:
one table, because they compete for one alphabet and splitting them across two docs is how you end up
double-booking a mark. Colors are **DawnBringer 16**, the same palette the tiles use.

**Lineage-faithful (Umoria/Angband), which decides nearly every row.** Angband's item vocabulary is the
most settled part of roguelike notation and the project already claims that lineage, so where it has an
answer it wins outright — `!` potion, `?` scroll, `,` food, `$` gold, `"` amulet, `=` ring, `-` wand,
`_` staff, `|`/`\`/`/` the three weapon classes, `}`/`{` launcher and ammo, `[`/`]`/`)` armor. Three rows
depart from it, each for a stated reason below.

| Glyph | Represents | Color use |
|:--:|------------|-----------|
| `@` | **You** — all six classes ([player figures](RACES-CLASSES.md#player-sprite-role-map)) | class color; the one glyph that is never anything else |
| `!` | **Potions** and **flasks of oil** — `consumable/potion-appearance-pool`, `consumable/oil-flask` | the potion's rolled appearance ([the appearance pools](CONSUMABLES.md#the-appearance-pools)); oil amber. Angband files flasks of oil under `!` too |
| `?` | **Scrolls** — `consumable/scroll-appearance-pool` | the scroll's rolled appearance |
| `,` | **Food** — `consumable/food-staple`, `consumable/mushroom-appearance-pool` | staple brown · mushrooms by rolled appearance |
| `$` | **Gold** — the `Money` sheet | yellow |
| `"` | **Amulets** — `accessory/amulet-pool`, `accessory/amulet-unique` | rolled appearance; uniques their own |
| `=` | **Rings** — `accessory/ring-pool`, `accessory/ring-unique` | rolled appearance; uniques their own |
| `-` | **Wands** — `weapon/wand-pool` | rolled appearance |
| `_` | **Caster implements** — `weapon/staff-*` (3) and `weapon/tome-pool`·`grand-tome-pool` | stave wood brown · scepter gold · tome red |
| `\|` | **Edged** — swords 1h/2h, `dagger-*`, `finesse-*`, `thrown-knives`·`stars` | material tier ([Material tiers](#material-tiers--cosmetic-sprite-ladders)) |
| `\` | **Hafted** — maces, flails, morning stars, warhammers, greatmaces, lucernes | material tier |
| `/` | **Axes & polearms** — axes 1h/2h, bardiche, halberd, `thrown-javelin` | material tier |
| `}` | **Launchers** — `bow-*`, `crossbow-*` | material tier |
| `{` | **Ammunition** — `offhand/arrows-*` (6) | by head type ([ranged munitions](CONSUMABLES.md#ranged-munitions--not-consumables)) |
| `[` | **Body armor** — the five material ladders and their uniques: `armor/cloth*`, `armor/leather*`, `armor/mail*`, `armor/scale*`, `armor/plate*`, `armor/unique-*` | **the material family**, which is the mechanical axis anyway ([Armor system](#armor-system--the-two-path-defense)) |
| `]` | **Worn elsewhere** — `head/*`, `hands/*`, `feet/*` (5 each), the textured `armor/hat-*`·`glove-*`·`boot-*` variants that ride the same slots, and `accessory/crown-unique` | material family; crown gold |
| `)` | **Shields** — `offhand/*shield*` (3) | leather brown · wooden brown · metal steel |
| `(` | **Tools & light** — `light/torch`·`lantern`·`magic-lamp`, and **keys** ([Keys](CONSUMABLES.md#keys-key)) | torch orange · lantern brass · magic lamp cyan · key steel |
| `&` | **Containers** — `container/*` (11): chests, safes, barrels, kegs, bags | wood brown · iron steel · ice cyan · magic bag purple |

**The three departures from Angband, and why:**

1. **`~` did not go to light sources.** Angband gives `~` to light and amulets; here terrain has it for
   **liquid** ([terrain glyphs](DUNGEON.md#glyph-bindings-the-ascii-half)). Water as `~` is the most widely
   recognized terrain mark in the genre and it covers 18 families of large map areas, against three light
   items. Light moves to `(`, which is NetHack's tool class and already the natural home for keys — so one
   substitution solves both orphans. `"` still carries amulets, exactly as in modern Angband.
2. **Body armor is not split soft/hard.** Angband separates `(` soft from `[` hard. This design does not
   lean on that distinction — the material *family* is the mechanical axis and all five ladders sit in one
   system ([Armor system](#armor-system--the-two-path-defense)) — so collapsing to `[` costs nothing real
   and is what frees `(` above. Material shows in the color and the name.
3. **`&` is shared with terrain's interactive fixtures.** Terrain reserved `&` for altars, fountains,
   thrones, beds and the Forge, flagging that the items pass might want it for chests. It does, and the
   two merge rather than compete: a chest and a fountain are both **an immovable thing you use by standing
   on it**, which is one category, not two. That also settles the reservation
   ([terrain's note](DUNGEON.md#glyph-bindings-the-ascii-half)).

> **The Waystone needs no glyph, and that is not an oversight.** It is bound and unloseable
> ([The Waystone](CONSUMABLES.md#the-waystone--used-but-never-used-up)), so it never lies on a floor to be
> drawn — it lives in the inventory and the UI, which are text. The town's Waystone *anchor* is a map
> feature and takes terrain's `&` like any other fixture.

> **Nine marks are still unspent** — `7` `8` `9` `` ` `` plus the letters `F` `I` `N` `O` `P` `Q` `X` `Y`
> `n` `v` `x` `y`. Letters are creature notation by convention and should stay that way, and `1`–`6` are
> the town's numbered doors, so the practical reserve is four punctuation marks. **All four content domains
> are now assigned**, so nothing is queued behind that reserve; it exists for things the design adds later.

---

## Item power — Quality × Item-Level

> **The *algorithm* that rolls an item is [LOOT.md](LOOT.md)** — the quality weights by depth, the
> `iLvl` draw, the stat-line magnitudes, the smart-loot bias as a probability, and what a full descent
> accumulates. This section fixes what the two axes *mean*; that doc spends them.

Every item's numbers come from two axes, multiplied:

- **Item Level (iLvl)** — the *power budget*. Scales raw magnitude (weapon damage, Armor, the
  size of any +stat bonus). **iLvl runs 1–30**, tracking the **monster-level (mlvl) band of the
  depth you're at** — which is pegged to *expected clvl-at-depth*, not raw dlvl ([Character leveling](PROGRESSION.md#character-leveling),
  [Next steps](MOBS.md#next-steps-after-this-pass)). Deeper = higher iLvl = bigger numbers, so descent is the loot-power treadmill; it caps
  at 30 alongside the clvl-30 cap. (Exact iLvl-by-depth → [Item generation & smart-loot](#item-generation--smart-loot) / balance pass.)
- **Quality** — the *breadth and multiplier*. Higher quality = more **+stat lines** and a larger
  share of the budget; it also drives an item's **border color** (below) and, for armor, its
  **armor value**.

**Items carry only three things — attack, armor, and +stat.** Weapons carry **attack**
(damage/accuracy — the accuracy↔variance profile, [Damage profile](#damage-profile--accuracy-vs-variance)); armor pieces carry **armor**; any gear can
carry **+stat** bonuses (STR/DEX/CON/INT/WIS). **No brands, slays, resistances, or utility procs** —
deliberately simpler than Umoria/Angband.

**Stats come from gear and from levelling — and nothing else.** Base stats are set at creation (race
+ class — [The six stats](STATS.md#the-six-stats), [The race×class matrix](RACES-CLASSES.md#the-raceclass-matrix-rough-values)), levelling adds `+1` to your class **primary**
alone, and every other point is **equipped gear** with a +stat line
([Where a statline comes from](STATS.md#where-a-statline-comes-from--the-roll-the-matrix-the-gear)). **No permanent stat potions**, no stat-tomes, and nothing
that raises a stat other than those three. Gear is **70%** of an endgame statline, and it drops the
moment you unequip — so **stat-drain is temporary** (Wraith/undead drain
is a *debuff* to effective stats, cured by Restoration, rest, or town — never permanent loss;
**XP is never drained**). *Temporary* stat-buff consumables (short combat boosts) still exist —
that's the consumables pass ([CONSUMABLES.md](CONSUMABLES.md)) — but they're never permanent gains.

### The quality ladder

Six rungs, shown by an **inventory-slot border color** (not by recoloring the sprite — the
DawnLike tile keeps its material look; the border carries rarity). A **colorblind-safe secondary
cue** (a small rarity pip) rides alongside the color ([Accessibility](UI.md#accessibility)). **The four rungs Common→Epic
are available at any depth**, growing more common as you descend; **Legendary and Unique are the two
exceptions — neither drops in band I** except from a chest or vault, which rolls a band deeper
([Quality roll](#quality-roll-shifts-richer-with-depth), [Richer sources](#richer-sources--one-band-deeper-and-that-is-the-whole-rule)). **Armor value increases with quality tier** as well as iLvl.

| Quality | Border | +stat structure |
|---------|--------|-----------------|
| **Common** | white | none |
| **Uncommon** | green | mild **primary** |
| **Rare** | blue | **primary** + mild **secondary** |
| **Epic** | cyan | **primary** + **secondary** |
| **Legendary** | orange | **great primary** + **secondary** |
| **Unique** | yellow | **peerless** — named/hand-designed ([Uniques & named items](#uniques--named-items)) |

> **One race touches this ladder.** The Halfling's **Fortune** intrinsic ([Races](RACES-CLASSES.md#races)) leans
> the **quality roll** richer — the rung, not the power budget. It is deliberately on *quality* rather
> than on `iLvl`: `iLvl` tracks `mlvl(depth)` and is the depth treadmill every character rides
> ([Item Level](#item-level-ilvl)), where the quality roll is the luck layer on top, which is what a luck
> intrinsic should touch. Magnitude: it multiplies the rare-and-better weights by **1.5** †
> ([The Halfling's Fortune](LOOT.md#the-halflings-fortune)).

*Which* stat "primary/secondary" resolves to is **class-based** ([Smart loot](#smart-loot--class-aware-rolls-a-soft-bias-not-a-filter)): the **primary** line rolls
your class **primary** — on **body armor** via the material pool (in-window your stat, off-window a
random stat from that material, [Armor system](#armor-system--the-two-path-defense)); the **secondary** line rolls your class **secondary *or* CON** on
any slot. Class primary/secondary: [Classes](RACES-CLASSES.md#classes). *(The 6-rung ladder runs
`white → green → blue → cyan → orange → yellow`; **Unique** is its own top tier above
Legendary, not a subset of it — see [Uniques & named items](#uniques--named-items).)*

> **Nothing on this ladder is bad.** Every rung is an item you would wear; they differ in how much
> they give. The thing that can make an item *worse* than the one you have is the **curse**, and it is
> a flag riding on top of the ladder rather than a rung of it ([The curse](#the-curse--a-flag-on-any-item)) —
> which is what lets a Legendary be cursed, and what makes taking that gamble interesting.

> **Epic is cyan rather than the genre-standard purple because DB16 has no purple** — the same palette
> limit the cloth ramp hits ([Material tiers](#material-tiers--cosmetic-sprite-ladders)). Cyan is the one hue the ladder
> does not already use, it reads clearly lighter than Rare's blue at a 1px border, and it leaves red
> free to mean danger rather than value. The border is a `GUI`-sheet frame, and only two of the seven
> needed authoring — cyan and orange, both **recolors**, nothing drawn
> ([Panel skins by job](UI.md#panel-skins-by-job)). The colorblind-safe rarity pip carries the redundant encoding
> either way ([HUD & screens](UI.md#hud--screens)).

### Why it scales smoothly

- iLvl is **continuous** and the budget scales **linearly** with it → **no power cliffs**.
- Tiers **overlap on purpose:** a high-iLvl **common** can rival a low-iLvl **rare**, so *every*
  drop stays potentially relevant and upgrades feel continuous instead of "wait for the next color."
- Quality buys **breadth** (more +stat lines) more than raw attack/armor — so a rarer item is
  defined by *how much it lifts your stats*, not just a bigger primary number.

---

## Uniques & named items

**Unique is a quality tier, not a separate system.** It is the seventh rung of the one ladder
(yellow, [The quality ladder](#the-quality-ladder)), sitting one step above Legendary. Three things distinguish a Unique
from a Legendary of the same slot: it carries a **proper name** instead of `{tier} {slot}`, its stats
are **peerless** rather than merely great, and it may use a **one-off sprite** instead of the
family's material-tier recolor. That is the whole difference — there is no artifact system, no
attunement, no separate drop table of its own.

Two rules follow from it being a tier, and both are easy to get backwards:

- **Band II and deeper for ordinary drops — band I only from a rich source.** A kill or a floor pickup
  in the first ten floors cannot produce one ([Quality roll](#quality-roll-shifts-richer-with-depth)); from dlvl 11 down it can roll on any
  floor, at odds that only triple across the remaining forty. **A band-I chest or vault still can**,
  because a rich source rolls one band deeper ([Richer sources](#richer-sources--one-band-deeper-and-that-is-the-whole-rule)) — so the early game's one route to a
  Unique runs through a *guarded* container rather than a lucky rat. So it is **not** gated to the
  *bottom* of the dungeon — a Unique on dlvl 12 is a lucky run, not a broken one — but the opening band
  is clear of the top two rungs except where you earn it.
- **One shop can sell one — the Black Market, and nowhere else.** Ordinary shops draw only the six
  lower rungs; the Unique rung is cut out of their stock entirely, and the Black Market rolls it at
  **very low odds** like any other Unique source ([Uniques are Black-Market-only](TOWN.md#uniques-are-black-market-only)).
- **No per-run limit, and no lockout.** A Unique is a **definition, not a token**. Finding one does
  not consume it: the same Unique can roll again later, and finding it does not reduce the chance of
  finding any other. There is no "one Unique per run" budget and nothing is struck off a list once
  seen. Rolling *Excalibur* on dlvl 4 leaves *Excalibur* — and every other Unique — exactly as
  available as it was before.

The lists below are the **catalogue** — how many Unique *designs* exist per slot. They say nothing
about how many can drop in a run, which is unbounded.

- **Weapons — one Named per slot.** One design, not five: a weapon slot's Unique is a single item.
  Each slot ([Weapon slots & their historical variants](#weapon-slots--their-historical-variants)) gets a signature Named variant —
  *dagger = Dragon's Tooth*, *1H sword = Excalibur*, etc. (full list deferred, [Deferred / next steps](#deferred--next-steps)).
- **Armor — one Named per build.** Each of the twelve builds ([The twelve builds](#the-twelve-builds--canonical-names-for-the-two-ends)) gets a signature Named armor
  piece on its family: **Arcanist / Mystic** (cloth), **Battlemage / Confessor / Assassin /
  Marksman** (leather), **Swashbuckler / Warden** (mail), **Slayer / Crusader** (scale),
  **Juggernaut / Guardian** (plate). *(These are the "unique" entries in the [Material tiers](#material-tiers--cosmetic-sprite-ladders) material ladders;
  their sprites are bound in [Sprite-role map — body armour](#sprite-role-map--body-armour) — the proper names are still to be assigned.)*
- **Crown / Ring / Amulet — five each, one per stat. The only slots with more than one Unique
  design.** Every other slot has exactly one; these three have **five**, keyed to the stat they
  raise — STR, DEX, CON, INT, WIS. **Not CHR**: the crown's +CHR is what the whole slot does, so it
  isn't one of the five ([Crowns](#accessories--light)). The **stat owns the epithet**, and all three lines share
  it: *Crown of Might*, *Ring of Might*, *Amulet of Might* are the STR set. The remaining four
  epithets are still to be assigned ([Deferred / next steps](#deferred--next-steps)). Sprites are bound
  ([Sprite-role map — other slots](#sprite-role-map--other-slots)) — **five** `Ring_unique-ring-*` and **five** `Amulet` pieces, all chosen
  because they have no usable DawnLike name and so need a proper one anyway.
- **Light — one, and it is already finished.** The **Magic Lamp** is the light slot's Unique, sitting
  above the five lantern tiers the way every Unique sits above t5 ([Light & vision](CONSUMABLES.md#light--vision-light)). It is the
  **only Unique in the catalogue that needs nothing further**: it already has its proper name and its
  own bound sprite (`Light_lamp`, [Sprite-role map — other slots](#sprite-role-map--other-slots)), where every other design still owes a
  name, art, or both ([Deferred / next steps](#deferred--next-steps)).
- **Crowns are Unique-only and trade armor for CHR.** A crown carries **less armor than a normal
  helmet** in exchange for **+CHR** — the sole way to raise CHR on gear (CHR is otherwise
  creation-only, [The six stats](STATS.md#the-six-stats)). **Endgame
  flavor:** all five render off a single `Hat` sprite, `princely-crown` — marquee legendary-feeling
  headgear with **no from-scratch art** ([Art — DawnLike-derived only](DAWNLIKE.md#art--dawnlike-derived-only)). Sharing one sprite is the deliberate
  choice: the crowns are told apart by **name and +stat**, the way the five rings and five amulets
  are, and a second crown silhouette would imply a distinction the mechanics don't make.

- **Shield, hands, feet and arrows — one each, and the rule is that there are no exceptions.** **Every
  equipment slot carries a Unique**, so the tier is a property of the *ladder* rather than of the slots
  that happened to be interesting. The shield is the obvious one — a full 15-item slot across three
  material classes, and the only off-hand a melee build ever equips. Gloves and boots are the least
  interesting and get one anyway, because a slot with no top rung is a slot the player stops reading.
- **The arrow Unique keeps its slot's job.** Arrows are the one slot whose icon must say **which of the
  six** it is ([No-tier slots](#no-tier-slots--randomized-appearance)), so its Unique takes one of the six
  effect sprites rather than a distinctive look. It is the only Unique whose art is constrained by
  legibility instead of chosen for flavour.

> **Every unnamed design ships on a placeholder, so naming never gates the build.** A design with no
> proper name yet is **`Unique {Slot}`** — *Unique Shield*, *Unique Boots* — and a design with no art of
> its own renders its slot's **top-tier (t5) sprite**; the no-tier slots take a fixed pick from their own
> pool. Both placeholders are deliberately plain, because **a placeholder that looks finished is one
> nobody replaces.** This is what takes the naming pass off
> [3a's critical path](PLAN.md#3a--the-rest-of-the-content): the rung is playable, droppable and tunable
> unnamed, and naming becomes polish.

Uniques are **geared toward a build** — their fixed stats suit one class/end, which is what makes
them feel designed rather than rolled. That is a property of the *design*, not a restriction on who
can find one.

---

## The curse — a flag on any item

**A curse is not a quality.** Every item rolls its rung on the ladder ([The quality ladder](#the-quality-ladder)) and then rolls,
**independently and at a flat 15% †**, whether it is cursed ([The curse roll](LOOT.md#the-curse-roll)). A Legendary is exactly as
likely to be cursed as a common, and a cursed item is a **real item with a real quality underneath**.

While the curse holds, the item **cannot be unequipped** and delivers **75% †** of its normal output —
stat lines, armor and attack all turned down by the same dial. It is the same item, turned down.

**Curing restores it completely.** **Remove Curse** (Priest spell — [Priest](ABILITIES.md#priest--healing-wards--radiant-judgment) — the **Scroll of
Remove Curse** ([Scrolls](CONSUMABLES.md#scrolls-scroll--44-variants-43-in-the-appearance-pool)), or the **Temple** service ([Utilities](TOWN.md#utilities))) leaves
**no residue**: full stats, full gold value, an ordinary item of its true quality. A curse costs
**gold and tempo, never the item.**

- The **spell and the scroll** clear every curse on your person, worn or carried.
- The **Temple** clears **one item you choose**, for a fee that scales with what the item is worth
  ([Utilities](TOWN.md#utilities)) — cheap to shed a bad common you got stuck with, dear to claim a Legendary you
  gambled on and won. That the class slot and the item slot beat the paid service is the point.

**An unworn cursed item is inert** — no lock, no penalty. It simply can't be equipped safely, and it
can be cured before you ever put it on.

**What the lock actually costs you.** The slot, and the **weapon-set swap** on it
([Weapon-set swap](#weapon-set-swap--a-primary-and-a-backup-set)) — a per-turn tool every class uses, and the real bite of a curse that
lands mid-fight. It is *not* the loss of a defensive option: gear carries **no resistances** at all
in this design ([Damage types](COMBAT.md#damage-types)), so there is no resist piece to be cut off from.

**Two sources, one mechanic.** These differ only in where the flag comes from:
1. **A cursed drop** carries the flag from generation, hidden until identified or worn.
2. **A monster curse attack** (mummies, wraiths — [Status effects & their saves](COMBAT.md#status-effects--their-saves) / [The roster](MOBS.md#the-roster-by-dawnlike-family))
   applies the **same flag** to a piece you are already wearing.

Same lock, same 75%, same cure, same trip to town to undo it.

### The gamble, and why it lands on the good items

Unidentified gear hides **both** its quality and its curse, and the two are revealed by the same
event: the ID altar, a **Scroll of Identify**, the identified-on-drop roll — **or putting it on**
([Gear identification](#gear-identification)). Equipping an unknown item is a real choice: use it *now*, or carry it to town and
know first.

The tension concentrates itself, with no extra machinery. **Identification-on-drop falls as quality
rises** ([Identification on drop](LOOT.md#identification-on-drop)) — a plain iron sword announces itself, a Unique essentially never
does — so the **unidentified pool is a far richer slice of the drop stream than the stream itself**:
at dlvl 43, **31% of unID items are Epic-or-better against 15% of all drops** ([The curse roll](LOOT.md#the-curse-roll)). The item
you most want to put on right now is the one you know least about.

**Economy.** A cursed item is never junk, because curing it gives you the item. The decision is
whether the fee is worth the rung ([Utilities](TOWN.md#utilities)) — and at the shallow end it usually is not, which is what
keeps the choice live rather than automatic.

---

## Item generation & smart-loot

How a dropped item gets its iLvl, quality, family/material, and +stat lines — built so power scales
**smoothly** with depth. **All constants are starting values; tune later.**

### Item Level (iLvl)
- On drop: `iLvl = clamp(mlvl(depth) + variance, 1, 30)`, where `mlvl(depth)` is the depth's
  monster-level band (expected clvl-at-depth — [Character leveling](PROGRESSION.md#character-leveling), [Next steps](MOBS.md#next-steps-after-this-pass)); variance ≈ **−2..+3**
  (rare "lucky" +5). iLvl is the continuous power dial and caps at 30 (the clvl cap).
  - **`mlvl` is shared with the monsters**, which also scale by it ([Mob scaling](MOBS.md#mob-scaling--mlvldepth)).
    So threat and reward rise on **one dial** and stay in step by construction — tuning the `mlvl` curve
    moves both, and there is no separate loot-power knob to balance against monster power.
- Special sources bump it: chests +1–2, vaults +3–5, uniques/bosses roll high.
- The item's **material tier sprite** is then read off the iLvl band ([Material tiers](#material-tiers--cosmetic-sprite-ladders)) — cosmetic only.

### Quality roll (shifts richer with depth)

**The curve itself is [LOOT.md's](LOOT.md#the-quality-roll)** — six weights in `mlvl`, drawn
proportionally, with Common decaying as everything above it climbs. It is stated in full there and
deliberately not restated here; what this section owns is what the two axes *mean*, not what they
resolve to.

**Every tier including Unique rolls off that one curve**, so there is no side-channel chance and no
hand-placement anywhere: quality is a single weighted draw per item. Three consequences are the
gear-side reading of it:

- **The top two tiers are depth-gated, not merely rare.** **Legendary** and **Unique** carry weight
  **exactly zero** in band I — they cannot drop from a floor in the first ten floors at all. A rule
  enforced by a small probability is not enforced, which is why the gate is a zero rather than a
  rounding error ([the quality roll](LOOT.md#the-quality-roll)).
- **Epic reaches band I.** So the *first* band still has a top-end thrill — it just tops out at Epic
  rather than at Rare, and the marquee rungs stay something you descend toward.
- **Common never reaches zero.** Even at the bottom it is a fifth of drops, which is what keeps
  [the overlap rule](#why-it-scales-smoothly) meaningful: the floor keeps producing sellable weight
  rather than only upgrades.

**The roll is independent each time**, so a run can produce none, one, or several Uniques, and the same
Unique twice ([Uniques & named items](#uniques--named-items)) — the odds make "several" very unlikely rather than capping it.
**The curse is not on this curve at all** ([The curse](#the-curse--a-flag-on-any-item)) — it is a separate flat roll over whatever
this one produced, so it neither competes with a rung for weight nor escalates with depth.

#### Richer sources — one band deeper, and that is the whole rule

**A "rich" source rolls the curve as though it sat about a band further down.** Not a second table and
not a multiplier — the same curve, read further along ([`RICHER_OFFSET`](LOOT.md#richer-sources--chests-and-vaults)):

| Source | Rolls at |
|--------|----------|
| Ordinary drops (kills, floor loot) | your **current** depth |
| **Chests · vaults · bosses** ([Drop sources](#drop-sources)) · the **Black Market** ([Uniques are Black-Market-only](TOWN.md#uniques-are-black-market-only)) | **about one band deeper** |

Two things the shift buys that a separate rich-source table would not:

- **One dial, one curve, no new numbers.** A vault is *"a floor deeper than you are"* — legible to a
  player and to whoever tunes it. Retuning the curve automatically retunes every rich source reading it.
- **It makes chests the early Unique route.** A band-I chest evaluates deep enough to reach the gated
  rungs, so a chest is the only thing in the first ten floors that can produce a Legendary or a Unique
  at all ([Uniques & named items](#uniques--named-items)) — the depth gate holds for ordinary drops while a *guarded*
  source can still pay out. This is the reward structure vaults were always supposed to have.

> **The tail past the last floor is what "band V" always meant.** A band-IV rich source shifts into a
> stretch of the curve **no floor ever occupies**, since the descent stops at dlvl 50 — the richest
> roll in the game, and the reason a late-run vault or Black Market visit is worth banking for. That
> only works because the quality roll reads an **uncapped** depth index: `iLvl` still caps at 30, so
> the last seven floors stop raising item *power* exactly as they stop raising character level
> ([Item Level](#item-level-ilvl)), but *quality* keeps shifting. Capping both is a live bug rather
> than a hypothetical — it made a dlvl-50 vault roll precisely what the floor beside it rolled.

### Stat budget — two dials, multiplied
- **iLvl → power budget:** `B(iLvl) = BASE + K·iLvl` — *linear, so smooth* (e.g. BASE 10, K 5).
- **Quality → multiplier + line count:** higher quality applies a `>1` multiplier and adds more
  **+stat lines**. The **primary value** (weapon attack /
  armor's Armor) takes the bulk; each **+stat line** adds **+N to a stat** — **+8 to +30 at depth**,
  by quality ([The quality ladder](#the-quality-ladder)) — its magnitude scaling
  with the budget — so deep gear gives *bigger* bonuses, not just *more* of them.
- **Armor value** is set by the piece's **family** ([Armor system](#armor-system--the-two-path-defense)) × **quality** × **iLvl**; the family's
  budget lean decides how much of the budget goes to armor vs +stat lines.
- **The curse is a third dial, and it sits outside these two** ([The curse](#the-curse--a-flag-on-any-item)): it multiplies
  everything the first two produced by `0.75` † while it holds, and stops multiplying when cured. It
  changes what an item *delivers*, never what it *is*.

### Drop sources
- **Monster kills:** drop chance scaled by the foe's depth/tier; tougher/deeper = more & better.
  **Bosses roll as a rich source** — one band deeper ([Richer sources](#richer-sources--one-band-deeper-and-that-is-the-whole-rule)) — and get extra rolls.
- **Chests** (`Chest`): guaranteed item(s), and a **rich source** — one band deeper
  ([Richer sources](#richer-sources--one-band-deeper-and-that-is-the-whole-rule)), which is what makes an early chest the only band-I route to a Legendary or
  Unique. **Some are locked** — opened by lockpick, STR force, or a **Key**, the same three paths as a
  locked door ([Rooms, corridors & doors](DUNGEON.md#rooms-corridors--doors-structured-mode)).
- **Vaults / special rooms** ([DUNGEON.md](DUNGEON.md)): a **rich source** (one band deeper) *and* an iLvl
  bump — the payoff for risk, richer than a chest on the iLvl axis rather than the quality axis.
- **Floor loot:** ordinary band, occasional low rolls.
- **The Balor:** drops **nothing** — killing it **ends the run (victory)**, so a drop would be
  pointless ([The roster](MOBS.md#the-roster-by-dawnlike-family), [Depth & bands](PROGRESSION.md#depth--bands-50-levels), [Descent structure](PROGRESSION.md#descent-structure)).

### Smart loot — class-aware rolls (a soft bias, not a filter)

Because there's **no cross-save bank** (permadeath makes one undesirable), a drop useful only to
*another* class is near-waste. So generation is **class-aware** — it *leans* your drops toward gear
you can use, keeping the *thrill* in **quality × iLvl** rather than a stat lottery. The key word is
**bias, not filter**: balance **only ever feeding you perfect items** (a boring vending machine)
against **rolling junk you can't use** (waste). Every lean below is a **soft weighting** — dialable,
tuned later.

- **Item type — leans to what you use.** Your drops favor the gear your class equips — **armor
  families** toward your window ([Armor system](#armor-system--the-two-path-defense)) and **weapon slots** toward your kit — but never exclude the
  rest. A **Priest sees more tomes than swords**, a **Rogue more finesse blades than greatswords** —
  yet the off-type piece **still drops** (sell it, or reforge).
- **Two stat lines, class-based.** Gear rolls a **primary** line (uncommon+) and a **secondary** line
  (rare+):
  - **Primary line = your class primary.** On **weapons/accessories** it's your primary directly. On
    **body armor** it's the **material family pool** ([Armor system](#armor-system--the-two-path-defense)): **in-window** your primary, **off-window** a
    **random** stat from that material — so **off-window body armor never rolls your primary** (a
    Warrior never finds STR leather — the generation-side half of the [Armor system](#armor-system--the-two-path-defense) gate).
  - **Secondary line = your class secondary *or* CON**, on **any** slot, **not** material-gated — the
    build dimension. So a **Paladin's WIS** and a **Rogue/Ranger's INT** (their secondaries) roll on
    **body armor's secondary line** as well as on accessories, and any class can take **CON** here for
    survivability. Class primary/secondary: [Classes](RACES-CLASSES.md#classes).

  A good drop is *usually* useful, occasionally a miss — and misses are recoverable at the Forge.
- **The Forge covers the misses.** When a drop lands off — an off-prime line, or you want to
  re-spec — the town **Forge** (at the Smithy) re-rolls its +stat lines for gold, **as if the item
  dropped again** at its current quality/iLvl ([Utilities](TOWN.md#utilities)).

**How hard to lean** — from *lots of variety* to *near-guaranteed fit* — is a **balance-pass dial**;
the design fixes only that it's a *soft* bias, never a hard class lock.

---

## Gear identification

**Two ID tracks by item kind.** Gear (this file) is **per item**; **consumables self-ID by
appearance-class, per save** — that track lives in [Identification of consumables](CONSUMABLES.md#identification-of-consumables).

**Gear — per item.**
- Each dropped piece **rolls identified-or-not on drop** — some gear arrives already ID'd *(chance
  can scale with quality/depth — tuning)*.
- Unidentified gear is identified at **town** (the free ID altar in the Temple — the ID **service**
  is owned by [Utilities](TOWN.md#utilities); there is **no identify spell**) or via a **Scroll of Identify**
  (the one field option; uncommon, so town stays the primary path — 
  [Scrolls](CONSUMABLES.md#scrolls-scroll--44-variants-43-in-the-appearance-pool)). **No quaff/use-ID for gear** (that's the consumables track). Gear is unique per roll, so
  there's no type-learning; each item is its own ID.
- **Wearing it identifies it.** Equipping an unidentified piece reveals the whole item — quality,
  stats, and whether it is cursed — and is the third ID path. It is the only one that carries risk,
  and that is what makes it a decision rather than a free action ([The curse](#the-curse--a-flag-on-any-item)).
- **Pre-ID display:** an unidentified item shows a **neutral "unidentified" frame** — **not** its
  true quality border — so neither its rung nor its **curse** can be read before it is worn.
  Identification reveals the real border (white→yellow), the item's stats, and the curse if it
  carries one.

**Design intent:** gear stays a clean town-ID loop that pulls you back via the **Waystone**
([Descent structure](PROGRESSION.md#descent-structure)); the curse gamble ([The curse](#the-curse--a-flag-on-any-item)) gives that loop teeth — wear unID gear
in the field and one time in seven it costs you the slot until you can pay to undo it.

---

## Deferred / next steps
1. **Numbers:** weapon dice, Armor values/weights, prices — balance pass.
2. **Stat-roll tuning:** which stats can roll on the accessory/minor slots (rings, amulet,
   head/hands/feet), the +N magnitude bands per iLvl, per-quality drop weights, and the family
   **defense↔stat-line split** magnitudes ([Armor system](#armor-system--the-two-path-defense), [Stat budget](#stat-budget--two-dials-multiplied)).
3. **Uniques — 47 designs defined, one named.** The catalogue and the rules are settled
   ([Uniques & named items](#uniques--named-items)); what is deferred is naming and the last of the art. Everything below uses
   **recolored/tinted** sprites — **no from-scratch art** ([Art — DawnLike-derived only](DAWNLIKE.md#art--dawnlike-derived-only)).

   | Group | Designs | Sprites | Names |
   |---|--:|---|---|
   | Weapons — one per slot | 15 | **none bound** | none |
   | Body armour — one per build | 12 | bound, 5 shared by family ([Sprite-role map — body armour](#sprite-role-map--body-armour)) | none |
   | Ring / amulet / crown — five each, one per stat | 15 | bound ([Sprite-role map — other slots](#sprite-role-map--other-slots)) | 1 of 5 epithets (*of Might* = STR) |
   | **Light — the Magic Lamp** | **1** | bound (`Light_lamp`, [Sprite-role map — other slots](#sprite-role-map--other-slots)) | **done** — *Magic Lamp* |
   | Shield · hands · feet · arrows — one each | 4 | placeholder: the slot's **t5** sprite (arrows take one of the six effect sprites) | placeholder — *Unique Shield* etc. |

   - **Weapon Uniques are the largest gap** — the only group with neither art nor names, and the
     hardest to art, since each has to read as distinct from the 15 renders that slot already ships
     (3 variants × 5 tiers).
   - **The five amulet sprites all need renaming**, not just naming: two are *Amulet of Yendor* and
     *fake Amulet of Yendor*, another game's artifact, so they can't ship under the sprite's name the
     way a no-tier pool item does.
   - **Accessory epithets are four items of work, not fifteen** — one epithet per stat, shared across
     crown, ring and amulet.
   - **The Magic Lamp is the one design that needs no work** — name and sprite both settled
     ([Light & vision](CONSUMABLES.md#light--vision-light)). It is also the precedent for what a Unique looks like on a
     *utility* slot: peerless there means **retiring a clock**, not a bigger number.
   - **Settled: every equipment slot gets a Unique**, shield, hands, feet and arrows included
     ([Uniques & named items](#uniques--named-items)). **And none of this gates the build any more** — an
     unnamed design ships as `Unique {Slot}` on its slot's t5 sprite, so what is left here is a polish
     pass over names and art rather than a blocker.
4. **Sprite-role map — bound for equipment** ([Sprite-role map — every slot's art](#sprite-role-map--every-slots-art)): every weapon slot/variant, armor
   family, head/hands/feet piece and accessory names its DawnLike sprite and its tier ramp, and each
   sprite's **disposition is stamped in `manifest.csv`** ([DAWNLIKE.md](DAWNLIKE.md)). The **tier-recolor
   bake is built and run** — all 290 outputs generated from the spec, the tome and arrow pools are
   bound, and gear's 270 as-is icons ship straight from `named/` (the ship set is **4,208 files** in total, the rest
   being the mob, terrain, NPC, effects and player-figure passes — [Sprite-role map](MOBS.md#sprite-role-map-tile-bindings)). **Remaining:** a review
   pass over the recolor spec's colour picks — several were chosen from pixel counts rather than by eye
   ([the review page](DAWNLIKE.md#the-dawnlike-working-space) renders them for that).
5. **iLvl-by-depth curve:** pin `mlvl(depth)` and variance against the clvl curve ([Item Level](#item-level-ilvl),
   [Character leveling](PROGRESSION.md#character-leveling)).

## References
- [STATS.md](STATS.md) — scaling stats, Armor vs Evasion, the stealth cost of weight, saves, CHR
- [RACES-CLASSES.md](RACES-CLASSES.md) — proficiencies ([Classes](RACES-CLASSES.md#classes)), armor windows, Dwarf armor-born
- [ABILITIES.md](ABILITIES.md) — the class kits that are weapon-conditional ([The class-weapon relationship](#the-class-weapon-relationship) above)
- [CONSUMABLES.md](CONSUMABLES.md) — potions/scrolls/food/light; consumable identification
- [MOBS.md](MOBS.md) — drain threats (temporary stat-drain), mlvl-by-depth
- [PROGRESSION.md](PROGRESSION.md) — depth ↔ iLvl, the Waystone (town recall)
- [DAWNLIKE.md](DAWNLIKE.md) — item sprite sheets, the recolor pipeline, and the ladder rules the spec follows
