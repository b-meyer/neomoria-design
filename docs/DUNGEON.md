# Neomoria — Dungeon Generation

> **Status: system design done; numbers deferred.** The **biome ladder**, the **no-cliff
> threat-introduction rule**, the **spawn-placement** pass and the **layout-generation system**
> (the pipeline, the three per-biome generator modes, stairs, vaults, connectivity — see
> [Layout generation](#layout-generation)) are all drafted. What remains is the **balance/perf pass**: exact
> floor sizes, feature frequencies, spawn weights, and validating the generators against real mobile
> performance (Phase 0/1, [Performance](TECH.md#performance)/[Phase 0 viability gate & open technical questions](TECH.md#phase-0-viability-gate--open-technical-questions)).

## Themed biomes tell the story of the descent

DawnLike gives us the raw material for this cheaply: **~48 wall tilesets** and **819 floor
tiles** across many themes ([Objects](DAWNLIKE.md#objects--terrain-dungeon-features-decor)). So depth isn't just a
number — each stretch of the dungeon can have a **distinct biome** that visually narrates the
descent (e.g. worked upper mines → raw caverns → crypts → a hellish deep).

Three coupled axes, designed together below (the biome↔generator binding lives in
[Layout generation](#layout-generation)):

1. **Biome ↔ depth band.** Each [PROGRESSION.md](PROGRESSION.md) band (I–IV) maps to one or
   more wall/floor/decor themes, so descending *looks* like progress.
2. **Biome ↔ mob family.** The biome and its spawns are coupled ([MOBS.md](MOBS.md)
   families): a crypt spawns undead, a cavern spawns beasts/slimes/vermin, a hellish deep
   spawns demons, a flooded biome spawns aquatics, etc. Wall theme, floor, decor, and monster
   roster are one authored package per biome.
3. **Reactive descent (stretch).** Prior player actions could influence which biome/theme
   comes next — altars used, factions angered, aggravation, choices at branch stairs. More
   ambitious; flag as a stretch goal, not a v1 requirement.

## Preliminary biome ladder

Five **mainline** biomes form the spine of the descent, plus one **optional side-branch**. Each
is a single authored package — wall set + floor + decor + mob family — and each maps to real
DawnLike sheets (verified against [DAWNLIKE.md](DAWNLIKE.md): `Wall` ≈48 sets, `Floor` 819
tiles, plus `Ore`/`Pit`/`Decor`/`Tile`). **Biomes are finer than the [Depth bands](MOBS.md#depth-bands)
bands and their ranges deliberately overlap** — the seam is a cross-fade, not a wall (see the
no-cliff rule below). Floor ranges are indicative, not final (→ balance pass).

| Biome | ~DL (overlaps) | Terrain families ([bound](DAWNLIKE.md#the-terrain-pass--families-not-sprites)) | Mob family | New threats introduced | Band |
|-------|----------------|----------------------------------|------------|------------------------|:----:|
| **Worked Upper Mines** | 1–8 | `wall/mine` · `wall/brick` · `wall/fort` — `floor/brick` · `floor/stone` — `pit/chasm-stone` — `ore/*` veins, `decor/shelves-*`, `decor/woodpile`, `decor/candle` | Vermin, kobolds/goblins, bats | Physical baseline; **first poison** (telegraphed) | I |
| **Raw Caverns** | 6–16 | `wall/rock` · `wall/acid` — `floor/dirt` · `floor/rubble` — `pit/water-stone` · `pit/murk-stone` · `pit/acid` — `flora/fungus-brown` · `flora/fungus-white` (Overgrown), `ground/water-spill`, `rubble/*` | Beasts, oozes, spiders/snakes, fungal, salamanders | Acid; **entangle/web**; **fire** (salamanders — elements begin); poison ramps | I→II |
| **Crypts / Catacombs** | 14–28 | `wall/brick` · `wall/deep` — `floor/tile` · `floor/stone` — `pit/chasm-brick` — `decor/gravestone`, `decor/coffin`, `decor/remains-*`, `decor/altar`, `decor/candle-black`, `decor/candle-sacrificial`, `decor/webbing`, `decor/statue` | Undead (skeleton→zombie→ghost), cultists | Necrotic; **fear**; **drain**; disease deepens; **cursed** (mummies) | II→III |
| **The Ruined Deeps** *(+ frozen pocket)* | 24–40 | `wall/deep` · `wall/blue` · `wall/orange` — `floor/tile` · `floor/brick` — `pit/water-metal` · `pit/murk-metal` · `pit/turbulent` — `decor/shards`, `decor/statue`, broken furnishings · **frozen pocket:** `wall/ice` · `wall/snow` — `tile/ice` — `fence/ice` · `container/chest-ice` | Golems, casters, mind-flayers, demons, elemental hounds; **frozen pocket:** ice-troll, frost-giant, yeti, snow-golem | Elements **intensify** (adult dragons via the smear, multi-resist); **arcane** deepens; **psychic**; **charm** | III |
| **The Infernal Descent** | 38–50 | `wall/infernal` · `wall/heat` — `floor/stone` — `pit/lava` · `pit/toxic-metal` — `tile/lava` · `ground/lava-spill` · `rubble/infernal-ore` · `door/archway-infernal` | Greater demons, liches, greater undead | Fire-heavy; greater/multi-resist versions; the **Balor** red-tint | IV |
| *(branch)* **The Flooded Deeps** | side-branch off II–III | `wall/blue` — `floor/tile` — `pit/water-brick` · `pit/water-metal` — `tile/water-deep` · `tile/water-shallow` · `ground/water-spill` | Aquatic (eels/octopus/jellyfish) | **held** (grab); lightning (eels) | II–III |

*Notes.* An **Overgrown / fungal** theme (`Tree`/vine walls + Plant family) folds into **Raw
Caverns** as a sub-theme rather than its own biome. A **Frozen pocket** likewise folds into **The
Ruined Deeps** — DawnLike *does* ship a **dedicated ice/snow tileset** (ice & snow walls, snow
trees, ice fences, ice chests) plus a full frost cast (winter-wolf, ice-troll, frost-giant, yeti,
snow-golem, ice-devil, arctic fauna, cold-dragon), so the frozen stretch is a real sub-theme, not
a recolor. The **Flooded Deeps** stays an *optional branch* (dedicated tiles + its own aquatic
mob family), not a mandatory mainline floor.

*Damage types are a cross-biome layer — elements come early, not late.* Unlike a biome's
signature family, the **elements aren't tied to one biome**: they enter across **band II
(~DL11–18)** and cross-cut whatever biome you're in — **fire** first (salamanders ~DL11, fire
hounds), then **lightning** (electric eels in the Flooded branch / will-o-wisps ~DL13), then
**cold** (frost hound / young cold-dragon ~DL18) — matching [Depth bands](MOBS.md#depth-bands)'s "elemental
resists start mattering" *in band II*. **Arcane** follows from the first mage-casters (~DL16).
So by mid-descent all the elements are live; the **Ruined Deeps then *escalate* them** (adult
dragons via the smear, multi-resist, elemental hound packs), it doesn't introduce them — its
genuinely *new* threats are **psychic** (brains/mind-flayers) and **charm** (vampires/cultists).

## No harsh edges — the threat-introduction rule

The mob progression must **ramp, not cliff**. Three coupled moves, all fixed here as *rules*
(coefficients → balance pass); this is the authority the [Depth bands](MOBS.md#depth-bands) note points to:

1. **Overlapping biomes.** Each biome's range overlaps its neighbour by ~2–3 floors (the table's
   overlap column), so its signature roster **cross-fades in** at low frequency before it dominates
   and tapers after — the player is never dropped cold into a new family at a band edge.
2. **One new nasty at a time.** Each **damage type** and each **status effect** has a staggered
   *first-seen depth*, spaced so **no floor introduces more than one new damage type or status**.
   What softens a threat is the **ramp itself** (telegraph + save-curve + overlap) — **not** a
   guaranteed counter. Answers come from **race intrinsics + class kits** (a save the character's
   stats favour, the Orc's thick hide, a Priest's cleanse / Remove Curse, a Mage's Resist Element,
   Paladin divine wards — [Races](RACES-CLASSES.md#races)), with **consumables as the
   martials' stopgap** (Antidote, Resist [element], Clear Mind, Restoration — 
   [Potions](CONSUMABLES.md#potions-potion--40-color-variants-38-in-the-appearance-pool), the "shifted gap" [Consumables](EQUIPMENT.md#consumables--the-shifted-gap)). **This coverage is deliberately
   incomplete:** no race/class answers everything, some builds simply **eat** certain threats
   (no race hard-counters poison; magical-blind / gaze-paralyze / psychic land on everyone), and
   that unpatched tension is **intended build identity, not a gap to fill**. The save curve (saves
   scale with level — [Saves](COMBAT.md#saves--fortitude--reflex--will)) then smooths severity within a type as you descend.
3. **First contact is telegraphed.** The *first* instance of any gotcha — floating-eye paralyze,
   first poison, wraith drain, charm, a dragon's first breath — is a **weakened tutorial variant**
   (lone spawn / short duration / low save-DC) before full-strength versions appear. First contact
   teaches; it doesn't kill.

> Bands ([Depth bands](MOBS.md#depth-bands) / [Depth & bands](PROGRESSION.md#depth--bands-50-levels)) stay the **coarse** difficulty
> grouping; this biome layer is the finer, soft-edged reality laid over them.

> **Young & adult stages — the ramp you can see.** Rules 2 and 3 are both things the player has to
> *infer* from mechanics: a weakened first contact looks exactly like a full-strength one. **49 sprites
> close that gap visually** — the mobs that have a young form render as it in the shallow part of their
> depth range and mature to the adult sprite deeper
> ([Young & adult stages](MOBS.md#young--adult-stages--one-mob-two-sprites)). Same creature, same roster
> row; for all but the dragons only the art changes, so it costs no design surface and no new mechanic.
>
> Where it applies, it makes the descent legible at a glance: the nagas and griffons visibly grow across
> bands II–III, the worms across I–III, and the **10 dragons across ~DL 11–50** (below). Make the
> crossover a **soft band, not a hard line** — young below, adult above, both in between — so growth
> reads as growth rather than as the level swapping one monster for another. It is **one optional band
> per mob**, set here alongside spawn weights in the balance pass; mobs whose range sits inside a single
> band (crocodile, phoenix, arctic-tern) simply don't get one and render adult-only, which is the honest
> limit of the idea rather than a special case to work around.
>
> The one place this lands directly on the ledger below is **Cold at ~DL18**: its telegraph creature is
> the *frost hound*, and `Dog_winter-wolf-young` is exactly that sprite. Elsewhere the ledger's telegraph
> creatures (centipede, cave spider, slime, salamander, floating eye, mold, ogre, cultist, ghost) have
> **no young art**, so their weakened variants stay mechanical-only for now.
>
> **The art is telling the truth.** Depth really does drive danger here: **`mlvl(depth)` scales the
> mob** ([Mob scaling](MOBS.md#mob-scaling--mlvldepth)), pegged to the clvl a player is *expected* to
> hold at that depth ([Character leveling](PROGRESSION.md#character-leveling)). So the adult sprite
> deeper in a mob's window is a genuinely stronger creature, not a reskin. Rule 1's cross-fade is what
> keeps that from flattening the bestiary — a family's frequency tapers out past its window, so `mlvl`
> only ever scales a creature across the depths it actually appears at.

### The ledger — first-seen depths (indicative sketch)

The concrete instance of rule #2: *which* threat first appears *when*. **Depths are indicative
→ balance pass**; the DL-of-first-appearance is always the **telegraphed weak variant** (lone
spawn / short duration / low save-DC). Ordered so **no floor introduces two** — a status that
*rides* a damage type (Burning on Fire, Chilled on Cold, Poisoned on Poison) counts as **one**
introduction on that floor. **Band I (DL1–10) is deliberately gentle** — Fortitude/Reflex only,
no armor-shred, no Will lock; acid and the first gaze wait for the caverns.

**A. Damage types**

| Type | ~DL | Band | First source (telegraph) | Answer (race/class + stopgap) | Intended gap |
|------|:--:|:--:|--------------------------|-------------------------------|--------------|
| **Physical** | 1 | I | anything with a body | Armor / Evasion (all) | — universal |
| **Poison** | 2 | I | centipede/spider, weak bite | CON→Fortitude cuts the *status*; **Dwarf Stout**; Antidote | **no race resists poison** — the Dwarf gets a strong *save*, never immunity |
| **Acid** | 11 | II | slime/ooze (armor-shred) | Resist Acid potion | no race resists; **heavy-armor builds punished** (shred) |
| **Fire** | 11 | II | lone salamander | Orc thick-hide 10%; Resist Fire; Mage Resist Element | no fire-immune race |
| **Lightning** | 13 | II | electric eel / will-o-wisp | Orc thick-hide; Resist Lightning | same |
| **Necrotic** | 17 | II→III | ghost (Crypts) | Priest radiant/wards; Orc thick-hide; heal-through | no necrotic-resist race |
| **Cold** | 18 | II | frost hound / young cold-dragon | Orc thick-hide; Resist Cold | same |
| **Arcane** | 20 | III | apprentice mage bolt | Orc thick-hide; save vs riders | **arcane resist is rare — mostly eaten** |
| **Psychic** | 26 | III | brain / mind-thing | Will vs rider; Orc thick-hide cuts dmg | **lands on everyone**; construct immunity is a *monster* trait |
| **Radiant** | — | *(player)* | — | — | player anti-undead/demon type; **not a monster-side threat** |

**B. Status effects**

| Status | Save | ~DL | First source (telegraph) | Answer | Intended gap |
|--------|:--:|:--:|--------------------------|--------|--------------|
| **Bleeding** | Fort | 4 | lynx rend | Fortitude; **Dwarf Stout**; Healing | low-CON bleeds |
| **Diseased** | Fort | 5 | rats (mild) | Fortitude; **Dwarf Stout**; Cure Disease | low-CON |
| **Held/Entangled** | Reflex | 8 | spider web (weak) | Reflex; **Halfling Lucky**; Free Action; escape | heavy/low-DEX stuck |
| **Burning** | Fort | 11 | *(rides Fire)* | Fortitude; **Dwarf Stout**; Resist Fire; Healing | fire-heavy builds |
| **Paralyzed – gaze** | Will | 12 | floating eye (short) | Will; Free Action; **range it, don't melee** | **everyone** — no race immune (the iconic killer) |
| **Confused** | Will | 14 | mold spore | Will; **Elf** resist; Clear Mind | non-Elf low-WIS |
| **Stunned** | Fort | 15 | brute blunt | Fortitude; **Dwarf Stout** | **no cure item — endure** |
| **Feared** | Will | 16 | cultist / ghost | Will; **Elf** resist; Heroism (immunity) | non-Elf low-WIS |
| **Chilled/Slowed** | Fort | 18 | *(rides Cold)* | Fortitude; **Dwarf Stout** | overload also Slows (no save) — heavy builds |
| **Blinded – magical** | Will | 21 | deep eye / radiant flash | Will; Clear Mind | lands on everyone |
| **Drained** | Fort | 22 | wraith (temp) | Fortitude; **Dwarf Stout**; **Restoration** | no immune race; **XP never drained** (guarantee) |
| **Cursed** | — | 24 | mummy / wraith | **Remove Curse** (Priest/scroll/Temple) | no save *by design* — service-answered |
| **Charmed** | Will | 30 | vampire / cultist | Will; **Elf** resist; ends on damage | non-Elf |
| **Asleep** | Will | *(rare, ~18)* | some casters | Will; damage wakes | mostly a **player** offense (Sleep spell); Elf immune |
| **Blinded – environmental** | Reflex | *(player)* | Rogue Smoke Bomb | — | **player tool, not a monster threat** |

*Reading the ledger.* **Each save line has one race that answers it, and none that answers it
completely** ([Races](RACES-CLASSES.md#races)): the **Elf** on Will, the **Halfling** on Reflex, the
**Dwarf** on Fortitude, the **Human** a shallow +1 on all three, and the **Orc** none at all. The
**Elf asymmetry is intended** — fey-mind shrugs *confused/feared/
charmed* and is sleep-immune while other races eat them; but **gaze-paralyze, magical-blind, and
psychic bypass even the Elf** (universal gaps). The **Dwarf's Stout** is the mirror of it on the
Fortitude column, and lands hardest where this ledger is harshest: *Stunned* has **no cure item**, so
enduring it is the only answer anyone has, and the Dwarf is the race built to. None of these is
immunity — every one is a *save*, so a bad roll still lands. Several gaps are *deliberate* — Stunned has no
cure item, Cursed has no save, poison/psychic/gaze have no race immunity: the "some builds just
eat it" tension, not oversights. And **band IV (41–50) introduces nothing new** — everything is
live by ~DL30, so the endgame is *combination and magnitude* pressure, not fresh surprises.

## Spawn placement — biome × depth roster (first pass)

Populates the biomes with the [The roster](MOBS.md#the-roster-by-dawnlike-family) cast and makes the ledger concrete: *which*
creature first delivers each threat (the telegraphed weak variant) and *where* each creature
spawns. **Placement only** — spawn weights, pack sizes, and HP/damage/AC are the 
[Next steps](MOBS.md#next-steps-after-this-pass) **numbers pass**. Depth windows are **indicative** (→ balance). Biomes overlap (ladder above),
so a creature's window can span a seam — that overlap *is* the cross-fade. Elements and aberrations
are a **cross-biome depth layer**, not tied to one biome's family.

### Ledger sources — who introduces each type / status effect

Each type / status effect's **first appearance is this creature at this DL, in its weakened
telegraph form** (lone / short / low save-DC), before full-strength versions arrive. This binds
the ledger to the cast.

| Type / status | ~DL | First source (telegraph) | Biome | Full-strength later |
|--------|:--:|---------------------------|-------|---------------------|
| Physical | 1 | Kobolds / rats | Upper Mines | everything with a body |
| **Poison** | 2 | a lone **centipede** | Upper Mines | spiders, snakes, scorpions, poison-dragon |
| **Bleeding** | 4 | **lynx / wildcat** (rend) | Upper Mines | panther/tiger, boars, rhinos |
| **Diseased** | 5 | **rats** (mild) | Upper Mines | zombies, mummies, foul bats |
| **Held/Entangled** | 8 | **cave spider** (weak web) | Raw Caverns | carnivorous flowers, octopus grab, Ranger Entangle |
| **Acid** | 11 | small **slime / ooze** | Raw Caverns | oozes, puddings, acid-dragon |
| **Fire** *(+Burning)* | 11 | lone **salamander** | Raw Caverns | fire hounds, fire-dragon, imps, demons |
| **Paralyzed – gaze** | 12 | lesser **floating eye** (short) | Raw Caverns | gelatinous cube, deeper eyes |
| **Lightning** | 13 | **will-o-wisp** *(eel on the Flooded branch)* | Raw Caverns / Flooded | storm elementals, lightning-dragon |
| **Confused** | 14 | deeper **mold** (spore) | Raw Caverns | brains, cultist casters |
| **Stunned** | 15 | **ogre / brute** (blunt) | band II | giants, golems, mauling brutes |
| **Feared** | 16 | **cultist** | Crypts | ghosts/spectres, devils |
| **Necrotic** | 17 | **ghost / spectre** | Crypts | wraiths, vampires, liches |
| **Cold** *(+Chilled)* | 18 | **frost hound** *(then young cold-dragon)* | band II | frost giants, cold-dragon, wraiths |
| **Arcane** | 20 | **apprentice mage** | band II casters | mages/warlocks, liches |
| **Blinded – magical** | 21 | deeper **floating eye** / radiant flash | Ruined Deeps | radiant foes |
| **Drained** | 22 | lesser **wraith** (temp) | Crypts→Deeps | vampires, liches |
| **Cursed** | 24 | **mummy** | Crypts→Deeps | wraiths, cursed-quality drops |
| **Psychic** | 26 | **brain / mind-thing** | Ruined Deeps | mind-flayers, eye-tyrant, some casters |
| **Charmed** | 30 | **vampire** *(cultists fear earlier)* | Ruined Deeps | greater undead |

### Per-biome rosters

**Two lists, one source of truth.** [The roster](MOBS.md#the-roster-by-dawnlike-family) is the **available roster** (the menu —
every creature that *can* exist, owning its **archetype, damage/theme, and band**). The tables
below are **placement only** — which of that cast is *picked* into each biome, at what **~DL
window**, and its **type / status effect** (**★** = the ledger source that first *introduces* that
type / status effect). For a creature's archetype/theme, read across to [The roster](MOBS.md#the-roster-by-dawnlike-family); don't duplicate
it here. Creatures MOBS lists but no biome has picked yet (passive fauna, townsfolk) simply aren't
below — that's the available-vs-placed gap, not an omission.

**Worked Upper Mines (DL 1–8) — gentle: physical, poison, bleed, disease only**

| Creature | ~DL | Type / status effect |
|----------|:--:|---------|
| Rats, mice, lice/fleas | 1–6 | **★ disease** (mild) |
| Kobolds | 1–8 | **★ Physical** baseline |
| Jackals | 1–8 | Physical |
| Frogs/toads, moles, rabbits | 1–6 | Physical / minor poison |
| Centipedes | 2–10 | **★ Poison** (weak bite) |
| Bats | 2–10 | Physical |
| Ravens/crows, brigands/cutpurses | 2–10 | Physical (steals) |
| Lynx / bobcat / wildcat | 4–12 | **★ Bleeding** (rend) |
| Coyotes / dingoes | 1–8 | Physical |
| Terror-birds | 3–12 | Physical (fast) |
| Giant ants | 3–12 | Physical |
| Goblins/hobgoblins, bugbears | 4–14 | Physical |
| Snakes, giant bees/wasps | 3–12 | Poison (ramps the DL2 intro) |
| Locust swarms | 3–12 | Physical (devour) |
| Wererat *(lycanthrope)* | 4–12 | Physical; disease |
| Mushroom patches, early molds | 1–10 | Poison spore *(confusion held to DL14)* |

**Raw Caverns (DL 6–16) — acid, entangle, the first elements & gaze**

| Creature | ~DL | Type / status effect |
|----------|:--:|---------|
| Cave spiders | 6–18 | Poison; **★ entangle** (web) |
| Phase spiders, shelob | 14–24 | Poison; blink / boss |
| Worms / worm masses | 6–20 | Physical / acid / poison (distinct sprites) |
| Slugs / snails | 11–18 | Acid (minor) |
| Slimes / oozes | 11–20 | **★ Acid** (armor-shred) |
| Spitting beetle, assassin bug | 12–22 | Acid spit / poison (ranged) |
| Scorpions | 10–20 | Poison |
| Carnivorous flowers, devil-snare, shrieker | 10–18 | Entangle + physical; shrieker *alarms* |
| Elemental ferns (blazing/swamp) | 10–20 | Fire / poison; slow breeders |
| Salamanders | 11–20 | **★ Fire** *(+Burning)* |
| Cockatrice, pyrolisk | 12–24 | Gaze (petrify / fire) |
| Floating eyes | 12–24 | **★ gaze → paralyze** (don't melee) |
| Will-o-wisps, lightning bugs | 13–26 | **★ Lightning**; hard to hit |
| Deeper molds | 14–24 | Poison + **★ confusion** spore |
| Wolves, hounds, were-beasts | 11–22 | Physical; disease (were) |
| Owlbear, apes, carnivorous-ape | 12–24 | **★ Stun** (maul) |
| Boars, panther/tiger | 12–24 | Physical; bleeding (gore/rend) |
| Killer beetles, crocodiles, turtles | 12–24 | Physical (armored/tanky) |
| Rock-piercers | 12–22 | Physical (ceiling ambush) |
| Nature-fey (nymphs, sprites, satyr) | 8–20 | Physical; charm *(Overgrown)* |
| Gas spores | 14–24 | Explodes → elemental on death |

**Band II war-party & elemental layer (DL 11–25, cross-biome)** — the orc/beast war-parties,
elemental hounds, minor elementals, and first casters that [Depth bands](MOBS.md#depth-bands) gives band II; they
ride the Caverns→Crypts overlap rather than one biome. (Dragons are their own smear — see below.)

| Creature | ~DL | Type / status effect |
|----------|:--:|---------|
| Orc/uruk war-parties (+ orc-king/shaman), lizardmen | 11–24 | Physical / poison |
| Guards/soldiers/knights | 14–26 | Physical (stun on big hits) |
| Archers/crossbowmen | 11–24 | Physical (missiles) |
| Ogres, trolls (regen), minotaur | 14–26 | Physical (stun); troll regen |
| Bugbears, tengu (blink) | 11–24 | Physical; teleports |
| Hill-giants | 16–26 | Physical (**stun**) |
| Genies — djinn/dao/marid | 18–28 | Lightning/Physical/Cold; cast |
| Fire hounds (+ cerberus deeper) | 13–24 | Fire |
| Frost hounds | 16–28 | **★ Cold** *(+Chilled)* |
| Minor elementals + vortices (fire/frost/storm) | 13–28 | Fire/Cold/Lightning; immune own element |
| Apprentices / mages / warlocks | 16–30 | **★ Arcane**; fire/cold bolts; blink; summon |
| Gryphons | 14–26 | Physical |
| Were-beasts (werewolf/werecat) *(lycanthrope)* | 12–26 | Physical; disease |

**Dragon smear (cross-band II–IV) — a continuous through-line, not a biome slot.** All 10
damage-type dragons ride this one layer, **each as a single mob whose sprite matures with depth**
([Young & adult stages](MOBS.md#young--adult-stages--one-mob-two-sprites)): the **young** sprite
~DL 11–33 (telegraphed weak breath), the **adult** ~DL 33–50 (stronger, and resisting its own type),
with the **crossover band ~DL 30–35** where a floor can show either. That band is the model's soft
crossover, and the dragons are why it's a band rather than a line. The Physical bracket = three
combat roles (balanced/offense/defensive); cold-dragon also appears in the
frozen pocket; radiant-dragon is rare. The ~DL11 start is the **envelope**; each type-dragon
still respects **its element's first-seen DL** in the ledger above (a young cold-dragon can't
precede cold's ~DL18 intro, necrotic's ~DL17, etc.) — the ledger's telegraph creature introduces
the type, the dragon is the "full-strength later" form.

| Dragon (by damage type) | ~DL (young → adult) | Type / status effect |
|----------|:--:|---------|
| Fire · Cold · Lightning · Acid · Poison | 11–33 → 33–50 | its element (breath); telegraphed young → multi-resist adult |
| Necrotic | 14–33 → 33–50 | Necrotic (overlaps the Crypts) |
| Radiant *(rare)* | 28–50 | Radiant |
| Physical — balanced (king) · offense (sphinx) · defensive (hydra) | 11–33 → 33–50 | Physical; role = stat profile, not a new type |

**Crypts / Catacombs (DL 14–28) — the death/decay cluster**

| Creature | ~DL | Type / status effect |
|----------|:--:|---------|
| Skeletons (+ fire/plague/shadow) | 14–28 | Physical; resist cold/poison; vuln radiant |
| Cultists / priests | 14–26 | **★ Fear**; necrotic; heal allies; curse |
| Zombies (+ giant/ettin ranks) | 16–28 | Physical; disease; resist poison |
| Ghouls, shades / spirits | 14–28 | Necrotic; fear; partial phys-immune |
| Ghosts / spectres | 17–30 | **★ Necrotic**; fear; partial phys-immune |
| Wraiths, barrow-wights, nazgul | 22–34 | Necrotic; **★ drain** (temp stats) |
| Mummies (+ giant/ettin ranks) | 24–34 | Physical; disease; **★ cursed** |
| Flesh-golems, meatheads, dark-ones | 20–32 | Physical / necrotic (brutes) |
| Foul bats, vampire-bats, werebats | 14–26 | Disease / minor drain |
| Corrupted treants (demon-/evil-tree) | 22–34 | Physical + necrotic; vuln fire |

**The Ruined Deeps (DL 24–40) — mind & magic; elements intensify** *(adult dragons run through
here via the smear above)*

| Creature | ~DL | Type / status effect |
|----------|:--:|---------|
| Brains / mind-things, mind-flayers | 26–38 | **★ Psychic**; confusion |
| Eye-tyrant, evil-eye (beholders) | 30–42 | Psychic / arcane; multi-gaze |
| Medusa | 28–38 | Physical; petrify gaze |
| Nagas (black/golden/guardian/red/white) | 24–36 | Poison / physical; some cast |
| Vampires | 30–42 | Necrotic; life-drain; **★ charm**; summon bats |
| Succubus / incubus | 30–42 | Necrotic; charm |
| Golems (material ladder: stone→iron→gold/crystal/glass) | 28–44 | Physical; immune poison/psychic; some vuln lightning |
| Imps / quasits | 24–36 | Fire; blink |
| Gargoyles, winged-gargoyles | 28–40 | Physical; resist physical |
| Mid-devils (barbed/bone/horned, erinys) | 30–42 | Fire / necrotic |
| Spheres / orbs, elemental hound packs | 26–40 | Elemental bolts / fire-frost-shock |
| Lurkers / stalkers (invisible), iron/glass-piercers | 28–42 | Physical (ambush) |
| Jabberwock | 30–42 | Physical (boss) |
| Megafauna (mastodon/mumak/titanothere), unicorns | 26–40 | Physical (heavy charge) |
| Mimics (small/large/giant) | 24–38 | Physical |

**Frozen pocket (a Ruined-Deeps sub-theme, ~DL 26–40)** — an ice/snow stretch (dedicated ice
tileset); **Cold (+Chilled)** is its signature, escalating the band-II cold intro.

| Creature | ~DL | Type / status effect |
|----------|:--:|---------|
| Winter-wolves, ice-trolls | 26–40 | Cold; troll regen |
| Frost-giants, yeti | 28–42 | **Cold**; stun |
| Snow-golems, ice-devils | 28–42 | Cold; immune cold |
| Snowy-owlbears, snow-griffons, snowy-owls, arctic-terns | 26–38 | Physical / cold |
| Chillbugs, snow-ants | 26–36 | Cold (minor); swarm |
| Arctic ferns, blizzard-trees | 26–38 | Cold; slow breeders |
| Cold-dragon (young → adult) | 26–44 | **Cold** (via the smear) |

**The Infernal Descent (DL 38–50) — greater everything; no new threats** *(adult dragons of every
type reach here via the smear above — the deep-dragon presence, no ancient tier)*

| Creature | ~DL | Type / status effect |
|----------|:--:|---------|
| Fire-giants, surtur, titans | 40–50 | Fire / physical; multi (titan) |
| Liches (+ archlich, demilich), **wizard-of-yendor** | 40–50 | Necrotic/Arcane; summon; drain |
| Greater devils (vrock, hezrou, nalzok), lava-demons | 41–50 | Fire/Necrotic; summon |
| **Demon-lord pantheon** (asmodeus, orcus, demogorgon, …) | 45–50 | multi; boss uniques |
| **Four Horsemen** (death, famine, pestilence, war) | 45–50 | Necrotic / disease / physical (uniques) |
| Greater undead, elder vampires, **vlad-the-impaler** | 40–50 | Necrotic; drain; charm |
| Iron/gold golems, storm/earth elementals, greater vortices | 40–50 | Physical/elemental; heavy resists |
| Phoenix | 42–50 | Fire + Radiant; reignites |
| **The Balor** | 49+ | Fire + physical; **kill = win** ([The roster](MOBS.md#the-roster-by-dawnlike-family)) |

**The Flooded Deeps (branch off bands II–III) — optional aquatic side-branch**

| Creature | ~DL | Type / status effect |
|----------|:--:|---------|
| Electric eels | 13–24 | **Lightning** (the branch's source) |
| Octopus / squid, **kraken** (boss) | 18–30 | Physical; **held** |
| Jellyfish, man-o-war | 16–28 | Poison; paralyze |
| Fish / sharks (barracuda, piranha, stonefish) | 8–30 | Physical |
| Leeches | 14–28 | Necrotic drain |
| Lobsters, bobbit-worms | 16–30 | Physical (ambush) |
| Water-nymphs | 16–28 | Charm / cold |
| Water-trolls, water-demons, water-hulks | 20–32 | Physical; regen / confusion gaze |

> **Deferred to the [Next steps](MOBS.md#next-steps-after-this-pass) numbers pass:** spawn weights per biome, pack sizes,
> breeder/summon caps ([Summons & companions](COMBAT.md#summons--companions)), exact first-seen DL tuning, and the DawnLike
> **sprite-role map** (sheet + row + tint per creature). This pass fixes *placement*, not frequency.

## Layout generation

How a floor is actually built, once its biome and roster are chosen (above). This fixes the
system *shape* — the pipeline, the generator modes, and the invariants — with all **frequencies,
sizes, and counts deferred to the balance/perf pass** (below), like the rest of the docs. It
honours four locked constraints: generation is **deterministic** (seed + command stream,
[Architecture](TECH.md#architecture)), floors **regenerate** on every visit ([Descent structure](PROGRESSION.md#descent-structure)),
the working set stays **bounded for mobile** ([Mobile-web platform constraints](TECH.md#mobile-web-platform-constraints)/[Performance](TECH.md#performance)), and the **biome drives
everything** (generator mode + tilesets + decor + roster).

> **Clean-room, not a port.** The algorithm is our own, derived from how Moria *plays*, not from
> its GPL source ([Licensing & IP](PLAN.md#licensing--ip-hard-constraints)) — "the classic Moria feel," original code.

### The generation pipeline (per floor)

A fixed, deterministic sequence; each stage draws from the run's RNG stream:

1. **Choose biome & params** — depth → biome via the ladder, with the **overlap cross-fade** (a
   seam floor may blend the neighbour's roster). The biome fixes the **generator mode**, the
   wall/floor/decor sheets, the mob-family weights, and the size band.
2. **Size the floor** — dimensions **scale with depth up to a hard mobile cap** (below).
3. **Carve** — run the biome's **generator mode** (structured / organic / maze, below) to lay
   down floor-vs-wall cells.
4. **Rubble & hazards** — stamp destroyed/rubble zones and biome hazards (water / lava `Pit`).
5. **Guarantee connectivity** — verify one connected open region holding every stair; tunnel
   connectors (or reroll) if not (the hard invariant, below). Runs **after** rubble so nothing
   seals a stair.
6. **Place features** — stairs (up / down), trap-doors / shafts, doors (plain / locked / secret),
   special rooms + vaults, lit/dark room flags, decor.
7. **Populate** — mobs (the spawn-placement pass above), items / chests, floor traps — then emit
   the cell grid + entities to the sim, which renders tiles *or* glyphs from the dual record
   ([Architecture](TECH.md#architecture)).

### Three generator modes (chosen per biome)

| Mode | Biomes | How it carves | Feel |
|------|--------|---------------|------|
| **Structured** (rooms + corridors) | Worked Mines, Crypts, Ruined Deeps, Infernal | Partition the map into a coarse grid, drop **rooms** in some cells (varied sizes + special shapes), **tunnel corridors** between neighbours; doors at the mouths | Worked, architectural — the classic dungeon |
| **Organic** (cellular) | Raw Caverns, Flooded branch | Seed noise, then **smooth** into blobby open caves; link the pockets; carve water / chasm edges (`Pit`) | Natural rock / flooded hollows |
| **Maze** (labyrinth) | *overlay*, low frequency | Dense **winding corridors**, few/no rooms — a change-of-pace floor rolled rarely over any structured biome | Claustrophobic, get-lost tension |

Corridor character tracks the mode: **straighter** in the worked Mines, **irregular** in caverns.

### Floor size — scales with depth, capped for mobile

Floors **grow as you descend** (deeper = larger / more rooms — the escalating-scope choice),
`size ≈ base + growth·depth`, **clamped to a hard `CAP`** that keeps the grid inside the WASM
memory budget ([Mobile-web platform constraints](TECH.md#mobile-web-platform-constraints)). The cap is the ceiling the marathon descent asymptotes to,
not a size you outgrow. `base`, `growth`, and `CAP` are **Phase-0-measured** on a real phone
([Performance](TECH.md#performance)/[Phase 0 viability gate & open technical questions](TECH.md#phase-0-viability-gate--open-technical-questions)).

### Rooms, corridors & doors (structured mode)

- **Room shapes:** rectangles as the staple, plus **cross/plus, circular/oval, and pillared**
  rooms (obstacle pillars) sprinkled for variety — the Moria-flavour set.
- **Vaults / special rooms:** rare, **guarded, loot-dense** rooms rolling a **richer iLvl/quality
  table** ([Drop sources](EQUIPMENT.md#drop-sources)); often **sealed** behind a locked or secret door — a floor's
  risk/reward payoff. Depth raises their richness.
- **Lit vs dark rooms:** each room is flagged **lit** (revealed on entry) or **dark** (FOV-only) —
  a visibility-vs-caution tension; the biome **biases** the ratio (torch-lit Mines vs black Crypts).
- **Doors** (`Door` sheet) at room mouths — **plain**, **locked** (Rogue lockpick / force by STR / a
  one-shot **Key**, [Keys](CONSUMABLES.md#keys-key)), or **secret** (found by **Perception**,
  [Skills](STATS.md#skills--stealth--perception-kept); a wall tile until discovered).
  Junctions and doors are the **auto-travel "disturb" stops** ([Input model](UI.md#input-model)).
  - **Three ways through a lock, and the key is the fallback.** Lockpick (Rogue) and STR force are
    free, unlimited and repeatable; the **key** is single-use and must be found. It exists because a
    Mage or Priest has *neither* of the other two and can otherwise be walled out of a sealed vault
    entirely — the full reasoning is [Keys](CONSUMABLES.md#keys-key). **A key does nothing for a *secret*
    door**, which is a Perception problem, not a lock.
- **Chests** (`Chest` sheet) — a floor's portable loot node ([Drop sources](EQUIPMENT.md#drop-sources)), and some are
  **locked**. A locked chest resolves on the **same three paths as a locked door** (lockpick / STR
  force / a **Key**), so it introduces no new rule and is never un-openable by a given class. Two
  consequences worth stating:
  - **Chests compete with vault doors for your keys.** Keys aren't bound to what you found them near
    ([Keys](CONSUMABLES.md#keys-key)) — you bank them and choose. A locked chest in a corridor is a real
    question when you're holding one key and haven't found the floor's vault yet.
  - **A locked chest may not be a chest.** Mimics disguise as chests ([The roster](MOBS.md#the-roster-by-dawnlike-family)) and trigger
    on the attempt to open — so committing a *consumed* key to one is the worst way to find out, and
    **Perception** ([Skills](STATS.md#skills--stealth--perception-kept)) is what tells you first.
- **Floor traps** (`Trap` sheet) — spotted by **Perception** ([Skills](STATS.md#skills--stealth--perception-kept)) and
  **disarmed by a DEX check (universal, not class-locked)**: high-DEX characters (e.g. the Rogue)
  are simply best at it. Trap *disarming* is this DEX interaction, not a kit ability; trap *laying*
  is a **Ranger-only** kit ability ([Ranger](ABILITIES.md#ranger--ranged-control--the-wild)).

### Destroyed / rubble zones

Cave-in **rubble** (the `Ore` / `Rock` decor) drops **impassable** patches that block and reroute
paths — **static obstacles, not diggable** (mining is cut — [Mining](EQUIPMENT.md#mining--cut-aesthetic-only)); pure
layout + the *Mines* aesthetic. Biome-biased to the Mines / structured floors. Because connectivity
(pipeline step 5) runs *after* rubble, a collapse can wall off a *room* but never a *stair*.

### Stairs & vertical movement

- **Up and down stairs** (`>` / `<`) — a Moria touchstone. **At least one down-stair is guaranteed
  reachable**; DL1 carries the `<` up to town. Counts per floor → balance pass (multiple allowed).
- **Trap-doors / shafts** (locked, [Descent structure](PROGRESSION.md#descent-structure)) — hidden, drop you a level
  for fast / dangerous descent; you land at a **random open cell**, not on a stair. The **Scroll of
  Deep Descent** ([Scrolls](CONSUMABLES.md#scrolls-scroll--44-variants-43-in-the-appearance-pool)) is the consumable multi-floor version.
- **Regeneration means stairs never "match up":** taking `<` (or re-diving) builds a **fresh** upper
  floor — the **biome is depth-keyed (stable), the layout is re-rolled**
  ([Descent structure](PROGRESSION.md#descent-structure)). Re-diving DL10 is always a Caverns floor, never the *same*
  Caverns floor.

### Connectivity — a hard invariant

After carving + rubble, the floor must be **one connected open region containing every stair, the
entrance, and every vault door**. If the carve fragments it, the generator **tunnels connectors**
(or discards and re-rolls off the next stream draw — still deterministic). **No unreachable stairs,
no soft-locks** — a rule, not a tunable.

### Determinism *and* regeneration — how both hold at once

Floor generation **draws from the run's live RNG stream** (seeded once; advanced by play —
[Architecture](TECH.md#architecture)), **not** a pure function of depth. So the two locked properties coexist:
**revisiting** a floor yields a *new* layout (the stream has moved on), yet a **shared seed played
with the same command stream reproduces every floor** — exactly what **seed sharing / daily
challenges** need ([Quality-of-life features](PLAN.md#quality-of-life-features), [Architecture](TECH.md#architecture)). The save stores only depth +
character, never a layout ([Persistence & save format](TECH.md#persistence--save-format)).

### Mobile-performance approach

- **One floor in memory** — regenerating levels mean nothing else is retained; the save is light
  ([Persistence & save format](TECH.md#persistence--save-format)).
- The **size cap** bounds the grid, texture, and FOV cost.
- Generation is **synchronous but fast** — the target is *no perceptible hitch* (
  [Performance](TECH.md#performance)), run on the **stair-transition beat**; heavy modes (cellular smoothing) **cap their iterations**.
- The generator emits **FOV-friendly data** (room / region ids for the lit-room reveal) so the
  per-step FOV recompute stays cheap ([Performance](TECH.md#performance)).

### Biome → generator coupling

Binds the biome ladder to concrete generation (mob families live in the ladder + spawn tables above;
DawnLike sheets per [DAWNLIKE.md](DAWNLIKE.md)):

| Biome | Mode | Walls / floor / decor | Signature layout features |
|-------|------|-----------------------|---------------------------|
| **Worked Upper Mines** | Structured (straight tunnels) | wood + cut-stone/brick; worked-stone floor; `Ore` veins | torch-**lit** rooms common; **rubble** zones |
| **Raw Caverns** | Organic | cracked/vine/natural walls; cave floor; `Pit` water/chasm | blobby caves; **dark**-biased; few doors |
| **Crypts / Catacombs** | Structured | brick + darkened + smooth; tomb floor; bones/statues `Decor` | **dark**; more **secret doors**; **tomb vaults** |
| **The Ruined Deeps** | Structured (irregular) | crystal + cracked; ruined/tiled floor · **frozen pocket:** ice/snow walls + ice floor | most **special-shape** rooms; mixed lit/dark; frozen-pocket stretches |
| **The Infernal Descent** | Structured + lava | darkened/crystal (red); scorched floor; `Pit` **lava** | **dark**; lava hazards; rich vaults |
| **The Flooded Deeps** *(branch)* | Organic + water | `Pit` water + `Ground` edges; blue floor | flooded hollows; deep-water tiles; aquatic ambush |
| *Maze floor* *(overlay)* | Maze | inherits the host biome's sheets | all-corridor; rare; deeper-biased |

---

## Glyph bindings (the ASCII half)

The terrain companion to the creature table in [MOBS.md](MOBS.md#glyph-bindings-the-ascii-half), for the
optional **classic-glyph mode** ([Art & tileset](PLAN.md#art--tileset)). The alphabet is real art:
`glyphbake.js` bakes printable ASCII into 94 16×16 tiles off DawnLike's own `SDS_8x8` face
([glyphbake.js](DAWNLIKE.md#the-pack-step--six-sheets-and-an-index)), so a glyph binding
resolves to a tile exactly as a sprite binding does. Colors are **DawnBringer 16**, the same palette the
tiles use, so the two render modes stay consistent.

**Coverage is complete: all 208 shipping terrain families are accounted for**, either by a glyph below or
by an explicit collapse to the floor — creature-bound `mob/*` flora excluded, since
[MOBS.md](MOBS.md#glyph-bindings-the-ascii-half) owns those. **Three rules generate the whole table, which
is why it is fifteen rows rather than 208:**

1. **Glyph by function, not by art.** A glyph answers "what can I do with this square", so terrain that
   is *purely cosmetic* in tile mode takes no glyph at all and collapses to whatever it sits on: the 47
   scenery `decor/*` props, the 9 flavor `sign/*`, `ground/*` scatter and `ground/crop-*`,
   `flora/fungus-brown`·`white`, and the 3 `tile/marker-*` dev markers. In ASCII they are all floor. This
   is not a shortcut — a glyph for every visual variant is what makes ASCII modes unreadable.
2. **`#` means "cannot pass, cannot see through."** Preserving that one invariant beats a prettier
   mnemonic, so walls, fences and trees all read `#` and **color** separates rock from timber from ice.
   Nineteen families, one glyph — the same trade the creature table makes with `d`.
3. **Color disambiguates, never the glyph.** Identical to the creature half.

| Glyph | Represents | Color use |
|:--:|------------|-----------|
| `#` | **Blockers** — all 12 `wall/*` families, plus `fence/*` (3) and `flora/oak`·`pine` and their dark twins (4) | rock grey · brick + mine + fort brown · ice cyan · snow white · infernal red · acid green · deep navy · heat orange · trees green · metal fence steel |
| `%` | **Mineral veins** — `ore/*` (12) | the vein's own tint; those twelve families already *are* colors |
| `*` | **Treasure veins** — an `ore/*` cell carrying gold or gems | gold yellow · gems by type. Umoria's own notation, and the reason `*` was taken off a monster class |
| `.` | **Floor** — every `floor/*` bar `floor/rubble`, plus `tile/light-0…5`, `tile/ice`, and all cosmetic `ground/*` | floor material; `tile/light-*` rides the **same brightness ladder as the tiles**, since light level is a color question, not a glyph one |
| `:` | **Rubble** — `rubble/*` (6) and `floor/rubble` | grey · meteorite and infernal-ore darker |
| `+` | **Closed door** — `door/wooden`·`stone`·`fortification`·`lock`·`portcullis-*` | wood brown · stone grey · iron steel · gold yellow |
| `'` | **Open or broken door** — the same families in their open frame | matches its own closed form |
| `<` | **Up** — `stairs/small`·`large`·`ladder-*`, ascending. `stairs/corner` is a piece of a staircase's art, not a separate feature, so it takes whichever glyph its staircase has | grey |
| `>` | **Down** — the same, descending; includes the town's dungeon entrance | grey |
| `0` | **Portal** — `portal/*` (4) and `door/archway-*` | stone grey · gold yellow · heavenly white · infernal red |
| `^` | **Trap** — all 30 `trap/*`, plus `tile/hazard` | **damage type**, reusing the creature table's damage palette so a fire trap and a fire hound agree |
| `~` | **Liquid** — `pit/water`·`lava`·`acid`·`toxic`·`murk`·`turbulent`, `tile/water-deep`·`shallow`·`lava`·`acid`, `ground/*-spill` | water blue · deep water navy · lava orange · acid green · toxic lime · murk plum |
| *(blank)* | **Chasm** — `pit/chasm-*`, `decor/floor-hole` | Nothing drawn. A chasm is *absent floor*, and absence of a tile is how every roguelike draws void — which is also why `glyphbake.js` bakes no space character |
| `&` | **Interactive fixtures** — `decor/altar` (Temple ID + uncurse), `decor/fountain`·`basin`, `decor/throne`, `decor/bed` (Home rest), and the Smithy's Forge | altar white · fountain blue · throne gold · bed brown · Forge orange |
| `1`–`6` | **The town's numbered doors** — `sign/number-1…6` ([One main street](TOWN.md#one-main-street-arrive-left--descend-right)) | white |

> **Why fixtures get a glyph when other decor does not.** Gameplay parity between the two render modes is
> an *architectural guarantee*, not a nicety ([Architecture](TECH.md#architecture)) — so anything you can
> **use** has to be findable in ASCII. An invisible altar means the Temple's free identify cannot be
> located in classic-glyph mode, which is a parity bug, not a cosmetic one. That is the line: fixtures are
> interactive, so they are visible; a bookshelf is scenery, so it is floor.
>
> **`&` is shared with containers, and that turned out to be the right answer.** The fixtures have no
> Umoria glyph — Moria has no altars, fountains or thrones — and nearly every punctuation mark is spoken
> for by the item vocabulary. This row was originally flagged as a reservation the items pass would have to
> negotiate; it did, and the two **merged** rather than competing: `&` is Angband's chest glyph, and a
> chest and a fountain are both *an immovable thing you use by standing on it*. One category, not two. So
> `&` covers `container/*` as well ([item glyphs](EQUIPMENT.md#glyph-bindings-the-ascii-half)), and the
> constraint is closed.

> **The town's signposts converge with Umoria's own notation.** Umoria drew its store entrances as the
> digits `1`–`8` on the map. Our signposts *depict* those digits in tile mode
> ([door numbers](TOWN.md#one-main-street-arrive-left--descend-right)), so in classic-glyph mode they
> render as the very thing they are pictures of — the two presentations agree by construction. Nothing
> else in the design lines up this neatly, and it is a point in favour of having numbered the doors at all
> rather than signposting them by trade.

---

## Deferred to the balance / perf pass

The system above fixes *shape*; these are the numbers and the perf validation, none decidable on
paper:
- **Sizes:** the `base` / `growth` / `CAP` floor-size dials (Phase-0-measured, [Performance](TECH.md#performance)/[Phase 0 viability gate & open technical questions](TECH.md#phase-0-viability-gate--open-technical-questions)).
- **Frequencies:** vault rate, special-shape mix, **maze-floor** chance, rubble density, lit/dark
  ratio per biome, secret- and locked-door rates, **locked-chest rate**, **stair counts**, trap-door
  rate. The locked rates and the **key drop rate** ([Keys](CONSUMABLES.md#keys-key)) have to be tuned as one
  number: keys are banked and spent freely, so total locks per dive versus total keys per dive is the
  only ratio that matters ([Keys](CONSUMABLES.md#keys-key)).
- **Organic params:** cellular-automata fill % + smoothing iterations per cavern biome.
- **Spawn weights / pack sizes / breeder-summon caps** — the [Next steps](MOBS.md#next-steps-after-this-pass) numbers pass.
- **Town hub (DL 0) tile map** — the hub's *geography* is designed ([Access & layout](TOWN.md#access--layout): surface
  village, single main street, left-end Waystone/spawn + right-end entrance); the **literal authored
  tile placement**
  is the remaining **content task** (stable, not regenerated).
- **Reactive descent** (prior actions steer the next biome) stays a **stretch goal**, not v1.
- **Validation:** every generator mode measured against a real mid-range phone (Phase 0/1).

## References
- [PROGRESSION.md](PROGRESSION.md) (depth/bands/descent) · [MOBS.md](MOBS.md) (families) ·
  [DAWNLIKE.md](DAWNLIKE.md) (wall/floor/decor inventory) · [PLAN.md](PLAN.md)
