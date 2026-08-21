# DawnLike Tileset — Content Inventory

A reference catalog of everything the **DawnLike 16×16 Universal Rogue-like tileset v1.81**
gives us to work with. This is our **content-bounds document**: when designing a monster,
item, or dungeon feature (see [Art — DawnLike-derived only](#art--dawnlike-derived-only)), check here first for an existing
sprite before inventing something with no art.

Counts are exact: **cell** counts from sheet dimensions ÷ 16px, and **distinct-sprite** counts from
[DawnLikeAtlas](https://github.com/tommyettinger/DawnLikeAtlas)'s `image_names.tsv` (which names
every cell of every sheet) — a per-cell count, not a row-layout estimate (which undercounts, since a
sheet's columns are frequently distinct creatures, not tints — [How the sheets are organized](#how-the-sheets-are-organized)). See the [working space](#the-dawnlike-working-space) below.

- **Source:** [DawnLike v1.81 on OpenGameArt](https://opengameart.org/content/dawnlike-16x16-universal-rogue-like-tileset-v181)
- **Authors:** DragonDePlatino (art), DawnBringer (16-color palette)
- **Author's own totals (README):** 400+ character sprites, 800+ item sprites, 48
  wall/floor tilesets, 6 playable races with 8–16 classes each.

---

## License — CC-BY 4.0, corroborated three ways

**There is no share-alike exposure here.** Every source that states a licence for this tileset states
the same one, which matters because [Licensing & IP](LICENSING.md) forbids CC-BY-SA:

| Where | States |
|-------|--------|
| **OpenGameArt page** (canonical distribution) | CC-BY 4.0 |
| **Bundled `README.txt`** (inside v1.81) | *"Dawnlike is registered under a **CC-BY 4.0** license, meaning that you are free to redistribute or edit any part of this tileset as long as you do not take the credit for it."* |
| **`LICENSE.txt`** in [DawnLikeAtlas](https://github.com/tommyettinger/DawnLikeAtlas), the redistribution we actually consume | CC-BY 4.0 |

The middle row is the one worth quoting, because it explicitly permits **editing and
redistribution** — which is exactly what the recolor bake does ([the working space](#the-dawnlike-working-space)) — with
attribution as the only condition. Our recolors and palette edits are derivative works, and CC-BY 4.0
places no share-alike obligation on them.

**Attribution — three obligations. Two come from the README; the third comes from the licence itself.**

> **The README is looser than the legal code, so read both.** *"Do not take the credit for it"* is the
> author's informal summary; CC-BY 4.0 §3(a) is what actually binds, and it requires — wherever adapted
> material is distributed — that you credit the creator, **link the licence**, and **indicate that you
> modified the material**. That third element is the one nothing in the README mentions, and it applies
> squarely to us: 431 of the files we ship are modified (314 recolors, 23 hand edits, 94 glyph tiles —
> the other 8 edits reach the ship set only through their recolors).
> It is a *labelling* duty on distribution, not a duty to publish anything — CC-BY compels no
> redistribution of either the original or our derivatives, which is why `generated/` can stay
> git-ignored with no licence consequence ([CREDITS.md](../CREDITS.md)).
- **Credit.** The README says *"If you use this tileset you must accredit DawnBringer."* We credit
  **DragonDePlatino and DawnBringer** — DawnBringer authored the 16-colour palette, DragonDePlatino
  the art — since crediting only one of them would be thin. **Done for this repo** in
  [CREDITS.md](../CREDITS.md); still owed on the in-game credits screen and the distribution page.
- **A licence link and a statement that changes were made.** The licence's own condition, not the
  README's. Wherever adapted material goes, it needs a link to CC-BY 4.0 and an explicit indication that
  the material was modified. **Done for this repo**; the same two elements are owed alongside the credit
  in-game and on the store page — [CREDITS.md](../CREDITS.md) tracks all three as a checklist, because
  shipping the names alone would satisfy the README and still miss the licence.
- **The Platino sprite.** *"Inside `Reptiles.png` you will find a Platino sprite. If you use Dawnlike,
  you MUST use this sprite and hide him very well!"* It is **`Reptile_platino_0/1`** in our naming — a
  2-frame silver winged dragon — bound `as-is`, so it ships
  ([Sprite-role map](MOBS.md#sprite-role-map-tile-bindings)). This is a **condition of the licence as
  the author wrote it**, not a nicety, and **both halves of it are now settled**: the sprite ships, and
  it has a hiding place.

### The Platino easter egg — name yourself Platino and the Balor wears his skin

**The hiding place.** If the character's name is **`Platino`**, the **Balor** — the DL50 end boss —
renders with `Reptile_platino` instead of `Demon_balor`. Nothing else about the encounter changes.

| | |
|---|---|
| **Trigger** | Character name equals `Platino`, **trimmed and case-insensitive** (`platino`, `PLATINO`, `" Platino "` all hit). **Exact match, not substring** — `Platino the Brave` does *not* trigger it, which keeps it a deliberate act rather than something you back into. The name is set at **character creation** and never changes, so the flag is resolved once per run and never re-evaluated. |
| **Effect** | A **sprite substitution at the render layer only** — the Balor's content record keeps its single `tile` binding of `Demon_balor`, and the swap is one conditional where that tile is drawn. Both sprites are **16×16, 2-frame, indexed DB16**, so the frame-swap animation and the atlas packing are unaffected. |
| **Unchanged** | Stats, AI, damage, the **full-screen red tint** on approach, *kill = win / run ends*, and the no-drop rule ([The roster](MOBS.md#the-roster-by-dawnlike-family)). The gag works **because** everything else is played straight: a silver dragon the size of a house cat, announced by the same apocalyptic screen wash. |
| **Scope** | The Balor only. Platino's neighbours on `Reptile` (the nagas, the damage-type dragons) are untouched, and no other creature gains a name-gated skin. |

**Why this reading of "hide him very well" holds up.** Two things have to be true, and they come apart:

- **The pixels ship unconditionally.** `Reptile_platino_0/1` is stamped `as-is` and packed into the
  shipping atlas whether or not any player ever types the name. So *using* the sprite — the actual
  licence condition — does not depend on anyone discovering it. That is the part that has to be
  load-bearing, and a purely conditional render would have made compliance hostage to a player's guess.
- **The trigger is genuinely obscure.** You have to guess the **artist's** name, then reach **DL50** to
  see the payoff. It cannot be stumbled into, which a decorative placement somewhere in the dungeon
  could be — and it puts the sprite on the one thing in the game that is hidden by 50 levels of depth.

**What it costs to build:** a name field at creation (the HUD already carries a
[name/race line](UI.md#hud--screens), so the name exists in the design either way), a trimmed
case-folded comparison stored on the run, and one branch at the Balor's draw call.

---

## How the sheets are organized

- Every sprite is **16×16 px**. A "sheet" is a grid of 16×16 cells.
- Files ending `0` and `1` (e.g. `Undead0.png` / `Undead1.png`) are the **two animation
  frames** of the same set — same layout, frame A and frame B. Render frame 0 or 1 to
  animate.
- Within a sheet, the **8 columns** are *sometimes* palette recolors of one type — but on the
  **creature sheets they are frequently distinct creatures**, not tints. Reptile's dragon
  columns, for example, hold `firedrake`, `icewyrm`, `sanddrake`, `stormwyrm`… (different
  species), not one recolored dragon. So the old "rows × 8 tints" estimate **badly undercounts**:
  the sheets carry far more distinctly-designed sprites than their row count implies (see the real
  per-sheet counts in [Characters](#characters-monsters--player)).
  - **Item sheets** *do* mostly follow the recolor convention: a column is a distinct color for
    randomized-appearance items (unidentified potions/scrolls/rings) or a material tier
    (armor/weapons), which is exactly what a roguelike wants.
  - Source for the exact contents: the DawnLikeAtlas `image_names.tsv` names every cell of every
    sheet; counts below are derived from it and from the sheet PNG dimensions.
- Folders: `Characters/`, `Items/`, `Objects/`, `GUI/`, `Commissions/`, `Examples/`.

---

## Characters (monsters + player)

This is the **monster roster we can build from**. `Cells` = grid capacity (PNG dims ÷ 16);
`Distinct` = the count of individually-named sprites the atlas gives that sheet (from
`image_names.tsv`) — **far higher than the old "rows × 8 tints" estimate**, because columns are
mostly distinct creatures, not recolors ([How the sheets are organized](#how-the-sheets-are-organized)).

| Sheet | Cells | Distinct | Contents (observed) |
|-------|------:|:--------:|---------------------|
| `Humanoid0/1` | 216 | **108** | The big one: giants (6), orcs (7) & uruks, elves (6) + **hobbit** + gnomes + dwarves, trolls (troll/ice/rock/water + olog-hai), ogres, goblins/hobgoblins, guards/soldiers/knights, mages/priests/cultists, minotaur, cyclops, medusa, centaurs, nymphs, angels, djinn/marid/dao, mind flayers, **yeti**, townsfolk. Most "person" enemies + NPCs. |
| `Reptile0/1` | 124 | **65** | Snakes (garter/python/cobra/asp/viper…), lizards (iguana/gecko/komodo/gila), crocodiles, turtles, salamander, **hydra** (+ a young form), 5 **nagas** (red/black/golden/white/guardian, each with a young form), cockatrice, pyrolisk, and a **14-species dragon ladder** — firedrake/icewyrm/stormwyrm/bogwyrm/sanddrake/darkwyrm/…/wyvern/sphinx, each with a young form. *(Contains the required Platino easter-egg sprite.)* |
| `Player0/1` | 120 | **77** | Map-style race×class avatars. **Not the player's in-map source** — the player draws the per-class `Commissions` figure ([Playable races & classes](#playable-races--classes)); this sheet is freed for NPC/townsfolk use. |
| `Avian0/1` | 104 | **81** | Birds: eagles/hawks, owls, ravens, ducks/waterfowl, penguins, chickens, **gryphons**, bats. |
| `Quadraped0/1` † | 96 | **49** | Large mammals: bears, boars, horses, deer/stags, cattle/oxen, rhinos, elephants, camels. |
| `Pest0/1` | 88 | **45** | Insects/vermin: ants, bees/wasps, **spiders**, scorpions, beetles, centipedes, worms/grubs, flies. |
| `Elemental0/1` | 88 | **45** | Elementals, **golems** (14 material variants), floating eyes/**eye tyrant**, spheres, will-o-wisps, vortices, **xorn**, mimics, piercers. |
| `Undead0/1` | 80 | **45** | Skeletons, zombies (by race), mummies (by race), ghosts/shades, **liches** (lich→archlich), wraiths/wights, vampires (+lord/mage), plus named uniques (nazgul, charon, the Four Horsemen). |
| `Demon0/1` | 72 | **37** | Imps/quasits, lesser→greater devils, gargoyles, demon lords (orcus, asmodeus, demogorgon…), and **`balrog`** — the sprite we use for the Balor end-boss (renamed Balor, [The roster](MOBS.md#the-roster-by-dawnlike-family)). |
| `Plant0/1` | 64 | **32** | Plant/fungus creatures: mushroom-men, molds, fungi, treants, carnivorous flowers. |
| `Misc0/1` | 64 | **27** | Oddities: mimics, brains/mind-things, **owlbear**, **umber hulk**, ape/carnivorous-ape, gremlin, jabberwock, terror bird, gargoyles. |
| `Dog0/1` | 56 | **24** | Canines: wolves, jackals, hounds, foxes, hyenas. |
| `Aquatic0/1` | 48 | **26** | Fish/sharks/whales, eels (+electric), octopus/squid, **kraken**, jellyfish/man-o-war, water nymphs. |
| `Cat0/1` | 40 | **16** | Felines: housecat, lion, tiger, panther, lynx. |
| `Slime0/1` | 40 | **17** | Slimes, jellies, oozes, puddings (classic roguelike blobs). |
| `Rodent0/1` | 32 | **13** | Rats, mice, rabbits, squirrels, moles. |

† **Source sheet is misspelled `Quadraped`** in DawnLike; our renamed working files normalize it to
`Quadruped`. Also note `Reptile0` is 15.5 rows (124 cells), not a clean 15.

> **The `Contents` column is *upstream* vocabulary — don't grep `named/` for it.** It records what the
> tileset ships, which is how this doc earns its keep as a content-bounds reference. Our rename mapped
> several of those names onto Neomoria roles: the drake ladder above became the **10 damage-type
> dragons** (`Reptile_fire-dragon`, `-young`, …), so `stormwyrm`, `bogwyrm`, `darkwyrm`, `hydra` and
> `sphinx` **do not exist as filenames** — only the five shelved drakes kept theirs
> (firedrake/sanddrake/glendrake/icewyrm/wyvern). Likewise `balrog` is `Demon_balor`. `manifest.csv`'s
> `tommy_base` column is the authority on which upstream name became which of ours.

**~630 distinctly-named creature sprites** across the 15 monster sheets (excluding Player) — counted
from `image_names.tsv`. Many are ranks/variants of one base (giant→storm-giant,
lich→archlich, kobold→kobold-lord), but the practical roster is far deeper than first documented —
comfortably covering Umoria's bestiary with room to spare.

### Playable races & classes
- `Commissions/` — **the in-map player sprite source.** 5 shipped animated class figures + a
  template: **Warrior, Mage, Paladin, Rogue, Engineer**, each a **64×64 = 4×4 grid of 16×16 = 4
  facings × 4 walk-frames**, with a separate **"Clothes" layer** holding that class's single outfit
  (an authoring body/clothing split composited into the finished figure — **not** a runtime gear
  overlay; one outfit per class, no armor ladder), plus `Template.png` and `Icons.png`. They fit the
  tile map natively — 16×16 per frame, the same cell size as everything else
  ([RACES-CLASSES.md](RACES-CLASSES.md#the-two-rosters)). Neomoria uses all six classes off these:
  four as-is, **Ranger = `Engineer` as-is**, and **Priest built from `Mage` + `Template`** — a black
  cassock over a bare head, the project's only authored figure
  ([how it is built](RACES-CLASSES.md#the-priest-figure--how-it-is-built)). The `Clothes` layers went unused: the
  edit works on the composed cells. Full map in the
  [player sprite-role map](RACES-CLASSES.md#player-sprite-role-map).
- `Player0/1` — **77 sprites**. Confirmed against `image_names.tsv`: races **human, dwarf, orc,
  goblin, kobold** (with class/rank variants) — Elf and Halfling have no dedicated `Player` tile.
  **That constrains nothing** — the player draws from `Commissions/`, above — so the
  sheet is **free for NPCs/townsfolk**. Enemy elves/hobbits still come off **`Humanoid0/1`**
  (wood/green/gray elves + a **hobbit**) — [MOBS.md](MOBS.md).

---

## Items

Row ≈ item shape. ~800 item sprites total per the README. What the **columns** hold depends on the
sheet, and getting that wrong is the single easiest planning mistake to make here:

`Potion` / `Scroll` / `Wand` / `Ring`
really are one shape recolored — which is precisely why those are the game's **randomized-appearance**
slots (unidentified consumables; the no-ladder wand/ring/amulet — [No-tier slots](EQUIPMENT.md#no-tier-slots--randomized-appearance)). On
`Armor` and the weapon sheets the columns are **distinct named items**, not recolors, so the material
*tier* ladders are **recolors we generate ourselves** from one base sprite per ladder
([Sprite-role map — every slot's art](EQUIPMENT.md#sprite-role-map--every-slots-art)). Treat the per-sheet counts below as the planning constraint —
`Glove` (4) is the tightest in the whole item set.

| Sheet | Cells | Rows | Contents |
|-------|------:|:----:|----------|
| `Potion` | 40 | 5 | Potions/flasks/vials/bottles — many colors → unidentified-potion appearances. |
| `Scroll` | 48 | 6 | Scrolls/parchment/rolled documents in many colors → unidentified scrolls. |
| `Wand` | 56 | 7 | Wands / rods / short staves in many materials → unidentified wands. |
| `Ring` | 48 | 6 | Rings with assorted bands/gems → unidentified rings. |
| `Amulet` | 24 | 3 | Amulets / pendants / necklaces. |
| `Book` | 72 | 9 | Books / tomes / spellbooks (great for spellbook items or lore). |
| `LongWep` | 56 | 7 | Long weapons: swords (`long-sword`, `broadsword`, `two-handed-sword`, `tsurugi`), **`mace` and `war-hammer`**, 8 polearms/poleaxes, spears, lance, `quarterstaff`, `bullwhip`, scythe/sickle tools. |
| `MedWep` | 16 | 2 | **Short swords** (plain/dwarvish/elven/orcish), `katana`, `scimitar`, `axe`, `battle-axe`. **Not maces** — the blunt line is on `ShortWep`/`LongWep`. |
| `ShortWep` | 40 | 5 | Daggers (`dagger`, `stiletto`, `athame`, `crysknife`, `knife`, silver/elven/orcish), `silver-saber`, **1H blunt (`club`, `flail`, `hammer`, `morning-star`)**, picks/scalpels/oddities. |
| `Ammo` | 48 | 6 | Arrows, bolts, darts, shuriken — **and the ranged *weapons* themselves: `shortbow`, `longbow`, `composite-bow`, `crossbow`, `rifle`, `sling`.** So the Ranger's weapon art and the **Arrows off-hand *gear* item** ([Accessories & light](EQUIPMENT.md#accessories--light)) share this sheet; ammo is **not** a consumable. |
| `Armor` | 72 | 9 | Body armor — **59 distinct named pieces** (robes, cloaks, hides, `banded-mail`, `shockfrost-mail`, `wyvern-armor`, `full-plate`, `mirror-plate`…), **not** 8 material tints of a row. Our material tiers are **our own recolors** of one base per family ([Sprite-role map — body armour](EQUIPMENT.md#sprite-role-map--body-armour)). |
| `Shield` | 8 | 1 | Shields — **7 named** (dwarvish/elven/orcish, small/large, polished-silver, white-handed), of which **three ship**: `small-shield`, `dwarvish-shield` and `large-shield` are the leather / wooden / metal class bases, five tiers each ([Shields](EQUIPMENT.md#shields--three-classes)). The other four are unused — the slot's variety is weight class × tier, not silhouette. |
| `Hat` | 32 | 4 | Hats / helmets / caps / hoods / crowns — **15 named**, including `princely-crown` (all five Unique-only Crowns share it) and dwarvish/elven/orcish helms. |
| `Boot` | 16 | 2 | Boots / shoes — **10 named**. |
| `Glove` | 8 | 1 | Gloves / gauntlets — **only 4 named**, and just **two silhouettes**: `clumsy-mitt` (a mitten) plus one fingered hand drawn three times in different colourways (`iron-gauntlet`, `leather-glove`, `surgical-glove`). Since gloves are recolored anyway the three are interchangeable, so families share bases at no cost ([Sprite-role map — head / hands / feet](EQUIPMENT.md#sprite-role-map--head--hands--feet)). |
| `Light` | 8 | 1 | Lanterns / lamps / candles — **7 named**, of which the sheet's own name is optimistic: **there is no torch.** Two are usable (`brass-lantern`, and `lamp`, which carries the *Magic Lamp*); `magic-lamp` is `lamp` again under a sparkle burst; `candelabrum` is a room fixture; both candles are drawn *lying diagonally* and read as dropped, not held; the seventh is a `camera`. The torch comes off `Decor` instead ([Sprite-role map — other slots](EQUIPMENT.md#sprite-role-map--other-slots)). |
| `Money` | 64 | 8 | Coins, gold/silver piles, gems, bars, currency — **60 named**. **Floor-pickup art, not items:** treasure converts to gold on pickup ([Treasure is gold, not an item](TOWN.md#the-charisma-economy)), so these sprites show *what you found* while the value is a number. The sheet pairs **dull** and **gleaming** versions of twelve gem colors — a free low-vs-high value cue. Banknotes, tinfoil hats, luckstone/loadstone/touchstone and lenses are excluded. |
| `Food` | 48 | 6 | Fruit, bread, meat, cheese, mushrooms, rations. |
| `Flesh` | 72 | 9 | Corpses / body parts / meat / gore (monster drops, eating). |
| `Music` | 48 | 6 | Instruments: horns, harps, flutes, drums, bells. |
| `Tool` | 24 | 3 | Tools: picks, shovels, keys, lockpicks, misc utility. |
| `Key` | 8 | 1 | The sheet name oversells it: the 8 cells resolve to **three** named sprites — `key`, `lockpicks`, `invitation` — and **only `key` ships**, as the one-shot Key consumable ([Keys](CONSUMABLES.md#keys-key)). `lockpicks` is the Rogue's class *skill*, not an item ([Skills](STATS.md#skills--stealth--perception-kept)); `invitation` is a modern prop, excluded on the usual grounds. |
| `Rock` | 16 | 2 | Rocks / boulders / raw gems / ore chunks. |
| `Chest0/1` | 24 | 3 | Chests / containers — animated (open/closed via the `0`/`1` frames). |

**Umoria item-class coverage:** weapons ✅, armor (all slots) ✅, potions ✅, scrolls ✅,
wands ✅, rings ✅, amulets ✅, food ✅, light sources ✅, money/gems ✅, ammo ✅, spellbooks ✅
(use `Book`). Staffs/rods → use `Wand`. Everything Umoria needs has a sprite home.

---

## Objects — terrain, dungeon features, decor

| Sheet | Cells | Contents |
|-------|------:|----------|
| `Wall` | 1020 | **48 complete wall tilesets** with corners/edges/joins — and the 48 are perfectly regular: **12 themes × 4 lighting levels** (see below). |
| `Floor` | 819 | Large library of floor tiles across many terrain/dungeon themes. |
| `Tree0/1` | 432 | Trees and foliage (overworld). |
| `Decor0/1` | 176 | Furniture & dungeon decor: tables, chairs, beds, torches, statues, signs, shelves, candles, bones, jars, carpets. **Also the one Objects sheet that supplies a piece of equipment:** its wall candle is drawn upright with the flame on top, so stripping the stone bracket gives the **torch** the `Light` sheet doesn't have ([Sprite-role map — other slots](EQUIPMENT.md#sprite-role-map--other-slots)). |
| `Effect0/1` | 208 | Magic bursts, projectiles, beams, status hexes, ground sigils, clouds. **The combat/spell VFX**, bound by element × delivery shape ([VFX sprite-role map](COMBAT.md#vfx-sprite-role-map)) |
| `Hill0/1` | 288 | Hills, dunes, mountains (overworld). |
| `Pit0/1` | 256 | Pits, chasms, water, lava — animated. |
| `Map0/1` | 180 | Overworld map features: villages, castles, bridges, rivers, paths. |
| `Fence` | 96 | Fences, railings, hedges. |
| `Ore0/1` | 63 | Ore veins in rock — environmental *Mines* flavor (aesthetic only; no mining mechanic, see [Mining](EQUIPMENT.md#mining--cut-aesthetic-only)). |
| `Ground0/1` | 56 | Ground / path / water-edge transitions. |
| `Door0/1` | 48 | Doors, gates, portcullis, windows — animated (open/closed). |
| `Trap0/1` | 40 | Traps, floor spikes, and alternate stair graphics. |
| `Tile` | 32 | **Stairs up/down, portals, altars,** and special floor markers — core dungeon-navigation tiles. |

> **The terrain sheets encode their own autotiling, and the naming is the schema.** This is the single
> most useful fact for the [terrain pass](#next-step--what-the-build-needs-from-this-repo), and it means that pass is
> far more mechanical than it looks:
>
> - **`Wall` is 48 × 13, exactly.** 48 families = **12 themes** (`acid` · `blue` · `brick` · `deep` ·
>   `fort` · `heat` · `ice` · `infernal` · `mine` · `orange` · `rock` · `snow`) × **4 lighting levels**
>   (`bright` · `lit` · `dim` · `dark`), each family carrying the same **13 peering variants**
>   (`center`, `flat`, and the eleven `left/right/up/down` combinations). 48 × 13 = 624 sprites, no gaps.
> - **The four lighting levels are free art for the FOV model.** A remembered-but-unlit tile can render
>   `dim`/`dark` where a visible one renders `bright`/`lit` ([Rendering & camera](TECH.md#rendering--camera)),
>   with no shader and no recolor.
> - **Two peering dialects, and they are inverses of each other.** `Wall` and `Pit` name the sides that
>   **connect** (`left/right/up/down`, plus `center` and `flat`); `Floor` and `Hill` use compass notation
>   (`-n`, `-s`, `-w`, `-e` in that order, plus `-c`) naming the sides that are **edges**. So `-c` is
>   solid interior and `-nswe` is an isolated tile — the reading that looks natural is the wrong one, and
>   a packer that assumes one dialect for both produces a floor that is subtly inside-out. Both are still
>   Godot terrain **peering bits** derivable from the filename, the same trick that let `-young` derive
>   its adult; it just has to speak both dialects and invert one of them.
>
> So the binding unit is a **family**, not a sprite: pick 12-ish wall themes and floor themes per biome
> and the 13 variants come along. That is why the biome table in [DUNGEON.md](DUNGEON.md) names *materials*
> ("cut-stone/brick", "cracked", "ice/snow", "crystal") rather than sprites — those are theme names.

**Umoria dungeon-feature coverage:** walls/floors ✅ (48 sets), stairs up/down ✅, doors ✅,
traps ✅, rubble/veins/ore ✅ (`Ore`), pits/chasms ✅, altars/portals ✅ (`Tile`), town/shop
furniture ✅ (`Decor`, which also lends the torch to the light slot, above). Of the overworld sets,
only **four `Tree` species** back the [surface town hub](TOWN.md#the-town-terrain-package--one-shell-six-kits) (oak/pine as its tree line);
`Hill` and `Map` back **nothing** — `Map` is world-map iconography, a whole settlement per 16×16
cell, so it cannot furnish a village you walk through. Both stay excluded unless an overworld
appears.

---

## GUI & fonts

- `GUI/GUI0/1.png` — 304 cells: frames, bubbles, cursors, bars, buttons, panel pieces,
  status icons. **Bound** by `gui.js` under `ui/*`, together with the nine-sprite `Icons` sheet
  ([GUI sprite-role map](UI.md#gui-sprite-role-map)) — 135 sprites bound, 106 excluded. It is the one sheet whose
  art divides by **alpha** rather than by subject: the opaque panel pieces are backgrounds, laid out as
  3×3 blocks so a Godot `StyleBoxTexture` can read each as a nine-patch
  ([The two kinds of GUI art](UI.md#the-two-kinds-of-gui-art)).
- `GUI/SDS_6x6.ttf`, `GUI/SDS_8x8.ttf` — two hand-made **monospaced** bitmap fonts, held in the working
  space at **`dawnlike/font/`**. **Directly relevant to the optional ASCII/classic-glyph mode**
  ([Display modes](UI.md#display-modes--tile--classic-glyph)): they give us a period-appropriate monospace glyph font that matches the
  tileset's aesthetic. Their licence follows the pack's (attribution), so anything rasterized out of
  them is DawnLike-derived, not ours.

> **They are bitmap fonts in a TrueType wrapper, which makes them a source of *pixels*, not just of
> text.** `unitsPerEm` is 1024 against an ascender of 768 (6×6) or 1024 (8×8) — exactly **128 font units
> per pixel** in both — so every contour edge in the `glyf` table lands on a 128-unit lattice, and
> sampling the centre of each pixel cell recovers the original bitmap **bit-for-bit**: no antialiasing,
> no rounding, no judgement calls. `sdsfont.js` does exactly that (and asserts the 128-unit grid rather
> than assuming it, so a face that isn't one of these fails loudly instead of producing plausible mush),
> which lets `edits.js` composite real DawnLike glyphs into tile art. It is what makes the town's
> [six numbered signposts](TOWN.md#one-main-street-arrive-left--descend-right) a composite of upstream art
> rather than something we drew. The **6×6** face inks 5×5 digits and the **8×8** face 6×7 — the larger
> one is what fits a signboard and stays legible at 16px.
>
> The same reader backs **`glyphbake.js`**, which bakes the whole printable-ASCII alphabet into 16×16
> tiles ([below](#the-pack-step--six-sheets-and-an-index)). Both faces carry **all 95 printable
> ASCII characters**, and the 8×8 one doubles into a 16×16 tile exactly — which is the coincidence the
> classic-glyph mode is built on.

---

## Design implications for Neomoria

1. **Content is generous.** **~630 distinctly-named creature sprites** plus ~800 item sprites
   comfortably cover Umoria's bestiary and item set several times over. The tileset is a ceiling
   we're unlikely to hit, not a tight constraint.
2. **Columns are mostly distinct art, not tints.** The "8 columns = recolors" rule holds only for
   `Potion`/`Scroll`/`Wand`/`Ring`; the creature sheets spend columns on **distinct species**, and
   `Armor`/weapon sheets on **distinct items** ([How the sheets are organized](#how-the-sheets-are-organized), [Items](#items)). So genuine
   material ranks — the equipment tier ladders — are **recolors we author**, not columns we pick.
   The corollary cuts the other way for creatures: because the species are already separate art, the
   mob pass needed **no authored recolors at all** ([Sprite-role map](MOBS.md#sprite-role-map-tile-bindings)),
   and the elemental-hound tint this once cited as an example turned out to be `Dog_cogdog`, a real sprite.
3. **Unidentified and randomized items map perfectly.** Many-colored potions/scrolls/rings/wands are
   exactly how roguelikes randomize unidentified appearances per game. Reserve the color
   pool per item class. The same sheets back gear that deliberately has **no tier ladder** — the
   wand, tome, ring and amulet ([No-tier slots](EQUIPMENT.md#no-tier-slots--randomized-appearance)). **Arrows are the one slot that gets neither
   treatment**: six mechanically different items share one slot, so the icon has to say *which of the
   six*, which rules out randomizing it and leaves no axis spare for a tier.
4. **Animation is built in.** Every character and many objects have 2 frames — a simple
   frame-swap timer gives idle animation everywhere.
5. **ASCII mode has a home.** The bundled monospace fonts back the classic-glyph toggle
   without sourcing a new font.
6. **A handful of Umoria specifics have no clean sprite** — see the gap analysis below.

---

## Umoria content NOT (well) represented in DawnLike

> **Design stance (see [Vision](VISION.md#vision)–[Lineage](VISION.md#lineage--what-we-keep-from-umoria-and-where-we-diverge)): Neomoria is *not* a 1:1 Umoria clone.** Content is
> **DawnLike-driven** — we build the cast from the tileset's larger roster and keep what
> makes a good game. So the "gaps" below are mostly **not problems to solve**: a Umoria
> creature with no sprite is simply one we *don't include*, not a hole to fill with custom
> art. This analysis is therefore a **lineage checklist** — "which Umoria touchstones can we
> render, and which would we consciously drop?" — not a to-do list. **No gap needs from-scratch
> art**: all art is DawnLike-derived (as-is, recolor, or edit — [Art — DawnLike-derived only](#art--dawnlike-derived-only)), and even the Balor uses
> an existing DawnLike `Demon` sprite ([The roster](MOBS.md#the-roster-by-dawnlike-family)).

Cross-referencing Umoria's documented roster (monster classes and item/object symbols, per
the Moria manual and item spoilers) against the inventory above. The headline: **DawnLike
covers the large majority of Umoria's touchstones**, and its extra creatures *expand* our
cast beyond what Umoria had.

Legend: ✅ good sprite exists · ⚠️ approximate (substitute, or just skip) · ❌ no sprite
(skip it — no from-scratch art is authored, [Art — DawnLike-derived only](#art--dawnlike-derived-only)).

### Monsters

**Most of the roster verified present** by name in `image_names.tsv` (✅): Giant Ant, Giant Bat,
Giant Centipede, the whole **dragon ladder** (14 drake/wyrm species, each with a young form), Floating Eye,
Giant Frog, Golem (14 materials), Ghost, Hobgoblin, Jackal, Jelly, Kobold, Killer Beetle, Giant
Louse, Lich (→archlich), Mold, Mummy, Orc, Ogre, Ooze, Human(oid) people, Quasit (imp), Rodent,
Reptile, Skeleton, Scorpion, Giant Tick, Vampire, Worm/Worm Mass, Wight/Wraith, Zombie, Mushroom
Patch, and **Creeping Coins** (reuse the animated Money sprites). **Also present as dedicated
sprites** (verified in `image_names.tsv`): **Naga** (5: red/black/
golden/white/guardian), **Hydra**, **Umber Hulk**, **Xorn**, **Yeti**, **Troll** (troll/ice/rock/
water + olog-hai), **Medusa**, **Cockatrice**, **Owlbear**.

Genuinely absent (the only real gaps):

| Umoria monster | Status | Notes / substitute |
|----------------|:------:|--------------------|
| **Quylthulg** | ❌ | The pulsing, immobile summoning organ has no clean analog. Skip, or repurpose/edit a Slime/Plant/Misc sprite — no from-scratch art ([Art — DawnLike-derived only](#art--dawnlike-derived-only)). |
| **Harpy** | ❌ | No bird-woman sprite. Nearest fits: a small Avian or a gryphon; otherwise skip. |
| **Icky-Thing** | ⚠️ | Amorphous minor blob — reuse a Slime/Misc tint. |
| **The Balor** (unique final boss) | ✅ | The DawnLike `Demon` sheet's **`balrog`** sprite, used **as-is** (renamed **Balor** for trademark clearance, [The roster](MOBS.md#the-roster-by-dawnlike-family)) — **no from-scratch art**. End-boss identity comes from a full-screen **red-tint** presence effect on approach, not a bespoke sprite. |
| **Named uniques** (Grip, Fang, Bullroarer, Wormtongue, Mughash, Lagduf, Grishnákh, etc.) | ⚠️ | No *Tolkien-named* sprites — but the atlas carries many generic uniques (nazgul, medusa, the Four Horsemen, demon lords) usable as recolored base sprites. **No from-scratch art** ([Art — DawnLike-derived only](#art--dawnlike-derived-only)). |

> **Naga, Umber Hulk, Xorn, Yeti, and Troll are dedicated DawnLike sprites** (verified against
> `image_names.tsv` — the split/named atlas surfaces them where a combined-sheet row count would
> miss them, [How the sheets are organized](#how-the-sheets-are-organized)). Only **Quylthulg** and
> **Harpy** are truly missing.

> Note: Umoria is single-glyph, so it has **no multi-tile monsters** — DawnLike's uniform
> 16×16 cells are a 1:1 fit. "Giants," dragons, etc. are all one cell in both. No size
> mismatch to solve.

### Items — the gap audit

Every Umoria item *class* has a sprite home (weapons, all armor slots, potions, scrolls,
wands, rings, amulets, food, light, gold, gems, ammo, chests, spellbooks → `Book`, digging
tools → `Tool`). Minor gaps:

| Umoria item | Status | Notes / substitute |
|-------------|:------:|--------------------|
| **Staves** (distinct from wands) | ✅ | Resolved: the 1H **wand** takes a randomized `Wand` sprite, the 2H **staff** takes `LongWep` (`silver-spear`, `pole-sickle`, `quarterstaff`) — two visibly different implements ([Sprite-role map — weapons](EQUIPMENT.md#sprite-role-map--weapons)). |
| **Iron spikes** (jam doors) | ❌ | No dedicated sprite. Substitute an `Ammo`/`Tool`/`Rock` tile or make a tiny original. |
| **Flask of oil** (lantern fuel) | ✅ | `Potion_frag-grenade` — a stoppered vessel of amber liquid with a wick, and already one of the two `Potion` sprites held **out of the appearance pool**, so claiming it costs the pool nothing ([Light & vision](CONSUMABLES.md#light--vision-light)). *(It is fuel only — not a thrown weapon.)* |
| **Distinct artifacts** | ✅ | The twelve per-build Unique armors are bound to **distinct** named sprites, not tints ([Sprite-role map — body armour](EQUIPMENT.md#sprite-role-map--body-armour)); remaining marquee legendaries use **tinted/recolored** sprites, **no from-scratch art** ([Art — DawnLike-derived only](#art--dawnlike-derived-only)). |

### Dungeon features

Covered (✅): floors, ~48 wall sets, stairs up/down, doors (open/closed/broken/secret via
frames+recolors), magma/quartz **veins** and treasure veins (`Ore`), **rubble** (`Rock`/`Ore`),
pits/chasms, traps.

| Umoria feature | Status | Notes / substitute |
|----------------|:------:|--------------------|
| **Numbered store entrances (1–8)** | ✅ | **Solved, both halves at once.** DawnLike has no digit-marked door and its doors have no flat field to overlay one on — but it ships a blank signboard (`Decor_sign-a`) *and* the digits, in the `SDS` bitmap fonts. `edits.js` composites the two into six signposts that stand beside the doors ([door numbers](TOWN.md#one-main-street-arrive-left--descend-right)). Neomoria has **six** entrances (five shops + Home), not Umoria's eight. |
| **Distinct trap types** (trap door, dart, gas, teleport/summon runes, fire/acid) | ⚠️ | `Trap` (~5 rows) + recolors likely can't give every Umoria trap a unique icon; expect to recolor or add a few originals for full variety. |
| **Secret doors / seams** | ⚠️ | Represented as wall until found; use a wall tile pre-discovery and a door tile after. No new art, just state handling. |

---

## Art — DawnLike-derived only

**This is the project's art policy, and it is the whole of it.** Every other doc binds sprites *under*
this rule; none restates it. The visual identity — and, importantly, the **content source** — come from
this tileset rather than commissioned-from-scratch art.

**All art comes from DawnLike** — used **as-is**, **recolored** by rewriting a sprite's palette within
DawnBringer 16 (not by picking one of eight tint columns — see
[Design implications](#design-implications-for-neomoria) #2), or **edited** inside the same palette —
plus **shader/overlay** effects. **No from-scratch
art, and no non-DawnLike art.** Editing is an *available option*, not a commitment (preferred
order: **as-is → recolor → edit**); most gaps need only a substitute. Every prior "gap" resolves
without from-scratch art:

| Prior "gap" | DawnLike-derived solution |
|-------------|---------------------------|
| **Balor** end-boss | The **largest/most imposing DawnLike `Demon` sprite** — final, not a placeholder (as-is or recolored). End-boss *presence* is a full-screen **red tint/shader** on approach ([The roster](MOBS.md#the-roster-by-dawnlike-family)), not a unique sprite. |
| **Numbered store entrances** | Overlay digits from the bundled `GUI` font on plain door tiles. |
| Extra **trap-type** icons | Recolors of the `Trap` sheet. |
| **Iron spikes** (if door-spiking is kept) | Substitute an `Ammo`/`Tool`/`Rock` tile. |
| **Named uniques / legendaries** (if added) | Recolored/tinted/edited base sprites. |

**Not included — the only real gaps** (per the not-1:1 stance): **Quylthulg** and **Harpy** — the
two Umoria creatures with no DawnLike sprite. (Naga, Umber Hulk, Xorn, Yeti, Troll and others once
assumed missing are in fact dedicated sprites — see the corrected [gap audit](#monsters).) A
palette-matched recolor/edit could still cover an odd one that earns its keep; only *from-scratch*
and *foreign* art are off the table.

The content-coverage audit therefore closes with **no from-scratch-art** obligations —
`CREDITS.md` tracks DawnLike attribution and logs any recolors/edits we make.

> **License note:** we **recolor and edit** DawnLike sprites, which makes derivative works — and
> **CC-BY 4.0 permits exactly that**, in the author's own words, with attribution as the only
> condition ([License](#license--cc-by-40-corroborated-three-ways)). Nothing here is gated on a licence question; what is
> outstanding is compliance — the credits file and the Platino sprite ([LICENSING.md](LICENSING.md)).

### "Recolor within the palette" is a checkable claim, not an assurance

For equipment it is **enforced by the tooling**: a tier recolor rewrites only the PNG's palette chunk, and
`spritebake.js verify` asserts of every baked sprite that it is still palette-indexed, that every palette
entry is one of the sixteen, and that its **pixel bytes are byte-identical to the base**
([the working space](#the-dawnlike-working-space)). Hand edits are expressed as data — clear this rect,
graft that region — so they regenerate and stay reviewable in git rather than landing as opaque binaries.
That is what makes the derivative-works position **auditable** rather than merely asserted, which is
exactly what [LICENSING.md](LICENSING.md)'s attribution position needs.

### The ladder keeps collapsing toward its cheap end

The preferred order is **as-is → recolor → edit**, and in practice most gaps never need more than the
first rung:

- **Every one of the 476 bound mobs is as-is** — no recolor and no edit, including the shock hound that
  was expected to need a tint (`Dog_cogdog` exists outright, [Sprite-role map](MOBS.md#sprite-role-map-tile-bindings)).
  So authored recolors are an **equipment-only** technique so far.
- **The equipment material ladders are recolors, not new art.** Gear's five cosmetic tiers per ladder come
  from 5-step palette ramps applied to one base sprite per ladder and **baked offline** into
  `dawnlike/generated/`. That covers head/hands/feet too, which follow the body piece's family and tier
  rather than needing bespoke art
  ([Sprite-role map — head / hands / feet](EQUIPMENT.md#sprite-role-map--head--hands--feet)).
- **Non-art presence tricks are fair game** — shader/overlay tints, font-glyph overlays. The Balor's
  *presence* is a full-screen red tint, not a unique sprite; numbered shop entrances are font-digit
  composites; distinct traps are `Trap`-sheet recolors.

`CREDITS.md` tracks DawnLike attribution **and logs every DawnLike-derived recolor/edit we make**, all
kept in the DawnBringer palette.

> **16×16 on a fixed 16-color palette also pays for itself in the size budget** — the mobile-web load
> budget is a hard constraint ([Performance](TECH.md#performance)), and indexed PNGs on one small palette
> pack to 191 KB for all 4,208 shipping sprites
> ([the pack step](#the-pack-step--six-sheets-and-an-index)).

---

## The `dawnlike/` working space

The tileset lives at this repo's root as `dawnlike/`, a design working space — a local
decision-making reference, **not** the shipping location. The shipping copy belongs to the **`neomoria`
game repo** at `assets/tilesets/dawnlike/` ([TECH.md](TECH.md)), which the deferred
[pack step](#the-pack-step--six-sheets-and-an-index) vendors into. That is a **cross-repo
hand-off**: this repo decides which sprite plays which role and emits the ledger, and the game repo
consumes the packed result — no game code reads anything here directly.

**All of the art is committed — upstream and derived — and that is a distribution decision, not a
storage one.** The repo is meant to be something you can clone and take the art from, so:

- **`named/` and `font/`** (5,352 files, 1.0 MB) are upstream CC-BY 4.0 assets, and CC-BY explicitly
  permits redistribution with attribution ([License](#license--cc-by-40-corroborated-three-ways),
  [CREDITS.md](../CREDITS.md)). They never change, and vendoring them is what makes a clone
  self-contained rather than dependent on a 206 MB third-party repackaging *plus* a third-party mirror
  staying alive.
- **`generated/`** (415 files, 68 KB) is our derivative work — 290 material tiers, 31 hand edits, 94
  ASCII glyph tiles — offered under the same CC-BY 4.0 terms. Committing it means the tiers and the glyph
  alphabet are usable straight from a clone, with no Node toolchain and no upstream fetch.

**The cost is a real one and it is handled by a check, not by exclusion.** A committed copy of derived art
can go stale: change `recolor-spec.tsv` or an `edits.js` op, forget to re-run the chain, and the repo
ships pixels that no longer match the spec describing them. `verify` catches that for the baked tiers
(it checks them against the spec) but **not** for the hand edits or glyph tiles, which have no spec to be
stale against. `tools/check-generated.js` closes the gap: it re-runs the whole authoring chain and fails
if any output moved by a byte. Run it before committing a pipeline change.

Nothing is ignored on licence grounds, and nothing needs to be — `.gitignore` holds only the throwaway
review renders. Everything else stays tracked and diff-reviewable: the tooling (`spritebake.js`,
`mobs.js`, `npcs.js`, `terrain.js`, `effects.js`, `gui.js`, `edits.js`, `sdsfont.js`, `glyphbake.js`,
`rename.js`, `packsheets.js`, `review.js`, `scenes.js`),
the recolor spec, and the manifest ledger.

### Rebuilding after a clone — nothing to fetch

**All three asset directories are committed, so a clone is already complete.** Nothing below is required
to *use* the art; it is the reproducibility proof. The chain is idempotent, so running it on a clean clone
should leave the working tree unchanged — which is exactly what `tools/check-generated.js` asserts.

```bash
cd dawnlike
node edits.js              # 31 hand edits (9 item/light, the Priest's 16 cells, 6 numbered door signs)
node glyphbake.js --apply  # 94 ASCII glyph tiles off font/SDS_8x8.ttf, + their manifest rows
node spritebake.js bake    # 314 tier + effect recolors
node spritebake.js verify   # expect: named/ 5,350 1:1 with its rows, generated/ 439, dirs disjoint,
                            #         and 4,208 shipping files checked
```

The five **stamping** tools are *not* in that list, because their output is `manifest.csv` rows rather than
pixels, and those rows are committed. Re-run them only when changing a binding — each dry-runs by default,
each refuses to touch a row another one owns, and order between them matters in exactly one place:
`npcs.js` after `mobs.js`, since it asserts `mobs.js` has bound `mob/shopkeeper-general`.

```bash
node mobs.js --apply       # creature sheets: 476 mobs + 49 young stages as-is, 105 excluded
node terrain.js --apply    # the 15 terrain / dungeon-feature sheets: 1,864 sprites, 224 family calls
node npcs.js --apply       # the NPC pool off Player0/1: 23 bound, 54 unused with reasons
node effects.js --apply    # the combat/spell VFX: 145 bound under fx/*, 9 excluded
node gui.js --apply        # the interface, GUI + Icons: 135 bound under ui/*, 106 excluded
```

### Re-sourcing the upstream art — rare, and from two places

Only needed to **re-derive `named/` and `font/` from upstream** — auditing provenance, or picking up a
revised DawnLike release. A normal clone never runs this.

The two sources are **not interchangeable**, which is the trap:

- **The sprites** come from [DawnLikeAtlas](https://github.com/tommyettinger/DawnLikeAtlas), a
  repackaging of DawnLike whose `renamed/` folder is already split one PNG per sprite. That folder *is*
  our `named/`, which is why no spritesheet slicing happens anywhere in this pipeline.
- **The two SDS bitmap fonts** come from the **DawnLike distribution itself**, where they sit in `GUI/`.
  DawnLikeAtlas does **not** carry them — it ships the sprites plus its own unrelated
  `PlainAndSimplePlus` font, and holds no DawnLike `.ttf` at all, so a recipe that only clones the atlas
  leaves `font/` empty and dies at the first `glyph` op. The
  [hadean-mirrors/dawnlike](https://github.com/hadean-mirrors/dawnlike) mirror is the convenient
  fetchable copy of the original tree;
  [OpenGameArt](https://opengameart.org/content/dawnlike-16x16-universal-rogue-like-tileset-v181) is the
  canonical release, and the one the licence terms attach to
  ([License](#license--cc-by-40-corroborated-three-ways)).

```bash
# 1. the upstream sprites (shallow clone is enough; the repo is ~206 MB)
git clone --depth 1 https://github.com/tommyettinger/DawnLikeAtlas /tmp/dla
rm -rf dawnlike/named && cp -r /tmp/dla/renamed dawnlike/named

# 2. the two SDS bitmap fonts — a SEPARATE source, see above. The byte sizes are the check that the
#    fetch landed a font rather than an HTML error page.
mkdir -p dawnlike/font
gui=https://raw.githubusercontent.com/hadean-mirrors/dawnlike/master/GUI
curl -fsSL -o dawnlike/font/SDS_6x6.ttf "$gui/SDS_6x6.ttf"   # expect 12,100 bytes
curl -fsSL -o dawnlike/font/SDS_8x8.ttf "$gui/SDS_8x8.ttf"   # expect 13,224 bytes

# 3. rename to our scheme and stamp the derived manifest columns. Dry-runs by default; read the
#    report, then apply. Carries disposition/role forward, so bindings survive a re-source.
cd dawnlike
node rename.js            # report only — expect 0 unresolved, 0 collisions
node rename.js --apply

# 4. then the clone-rebuild chain above, and `git diff` to see what upstream actually changed.
node spritebake.js list     # what ships, and where each file comes from (the packer's input)
node review.js              # optional: the universal sprite viewer, prints a file:// URL
```

Steps 4–5 alone rebuild `generated/` at any time — that is the loop to run after editing
`recolor-spec.tsv` or `edits.js`, and it is **bit-identical** given the same inputs. There is no populate
step any more: nothing is copied anywhere, because as-is sprites ship straight out of `named/`. Step 3 is
the one-shot import: `rename.js` resolves sprites by their *upstream* filenames, so it refuses to run
once `named/` carries our names ([the tooling](#the-dawnlike-working-space), below).

Two things the clone also gives you, neither of which any tool reads — fetch them only when needed:

| From the clone | What it is | Wanted for |
|---|---|---|
| `original/DawnLike_181/` | the untouched v1.81 distribution: combined sheets + `README.txt` | reading the licence terms at source; seeing how a sheet spends its columns |
| `original/DawnLike_181/Commissions/` | the **layered** player-figure art — `.ase` sources and the `{Class} Clothes.png` layers | only if a player reskin must work *below* the composed figure. The composed figures themselves **are** in `named/` (16 cells each for Engineer/Mage/Paladin/Rogue/Template/Warrior), so a reskin built from clears, grafts and recolors needs nothing from here ([Player sprite-role map](RACES-CLASSES.md#player-sprite-role-map)) |
> ### Two directories, one rule
>
> **`named/` holds upstream pixels. `generated/` holds pixels we authored. Nothing is in both.**
>
> That is the whole storage model, and it is deliberately a *semantic* split rather than a pipeline-stage
> one: the question "who drew this?" and the question "which folder is it in?" have the same answer, so a
> name resolves to exactly one place and no tool needs fallback logic or a precedence rule.
>
> **`manifest.csv`'s `origin` column is the selector** — `atlas` → `named/`, `edit` → `generated/`. It was
> already authored, and already for this purpose: the CC-BY position rests on being able to say which
> pixels are DragonDePlatino's and which are our derivative works. Wiring it to storage just made the
> column mean the same thing twice. Baked tier outputs have no row at all, which is itself unambiguous —
> **no row ⇒ `generated/`**.
>
> `verify` asserts all of it: every row's file present in the directory its `origin` names, nothing stray
> in `generated/`, and **no name in both directories** — because disjointness is what lets `resolve()` be
> order-independent, and the day it breaks is the day two copies start drifting.

- `named/` — the **5,350 upstream sprites** from [DawnLikeAtlas](https://github.com/tommyettinger/DawnLikeAtlas),
  `{Sheet}_{name}[_frame].png` (creatures in our Moria vocabulary; everything else sheet-prefixed),
  browsable and greppable by name. **Exactly as DawnLike drew them — our tools never write here**, which
  is what lets this directory be reproduced by a clone plus a copy plus `rename.js`, with none of our work
  mixed in. `manifest.csv` is 1:1 with it for the 5,350 `origin=atlas` rows, and indexes the 31
  `origin=edit` sprites plus the 94 `origin=glyph` tiles in `generated/` besides, for 5,475 rows total.
- `generated/` — **everything we authored**, and nothing else: the **31 hand edits** (`edits.js` — 9 item
  and light edits, the Priest figure's 16 cells, and the 6 numbered door signs), the **94 ASCII glyph
  tiles** (`glyphbake.js`) and the **290 baked tier
  recolors** (`bake`), 415 files. Equipment's material tiers are the bulk of it — 290
  outputs from 64 base shapes, grouped into **58 complete five-tier ladders** across **four** ramps
  (metal · wood · cloth · leather) plus a `single` mode for rows that are hand-tuned instead of ramped.
  Metal and cloth run **six stops** rather than four: the sprites they repaint carry six tones, and a
  shorter ramp collapses pairs of them and flattens the shading
  ([Sprite-role map — every slot's art](EQUIPMENT.md#sprite-role-map--every-slots-art)). Baked outputs are named for their **role and tier**, not
  their source sprite — `{Sheet}_{ladder-or-variant}-{tier}.png`, e.g. `Armor_plate-mithril.png` — and
  have **no `manifest.csv` row**, since a tier output is derived from the spec rather than being a sprite
  in its own right.

  **`generated/` is fully derived — nothing in it is authored by hand in the sense of being drawn.** Both
  writers are data-driven, so the whole directory rebuilds from a clean tree:

  ```
  node edits.js && node spritebake.js bake && node spritebake.js verify
  ```

  Deleting `generated/` and running that reproduces all 415 files **bit-identically** (checked by digest).

  > **Why there is no `used/` any more.** A third directory used to hold "the curated set the game ships"
  > — 1,610 files. It was deleted, because it was answering a question a folder is the wrong shape for:
  >
  > - **1,320 of its 1,610 files were byte-identical copies of `named/`**, encoding a list `manifest.csv`
  >   already held. Terrain would have roughly tripled that.
  > - **It created a drift class that could only exist because of the copies.** `verify` had a "marked
  >   as-is but differs from `named/`" check whose only possible cause was a stale duplicate.
  > - **Its sourcing rule was incoherent.** Readers picked a directory from `disposition`, but a ladder
  >   *base* is `recolor` — not `unused` — so the rule sent 68 sprites to a shipping directory they
  >   deliberately never lived in, and they only rendered because a second code path fetched them from
  >   `named/` behind the rule's back.
  > - **It was never the right pack input.** Godot wants uniform **sheets** plus cell coordinates
  >   (`TileSetAtlasSource` takes one texture in a grid), so loose PNGs have to be packed regardless.
  >
  > **What ships is now a query, not a folder:** `spritebake.js list`. See [the ship set](#the-ship-set--what-actually-goes-in-the-game).

### The terrain pass — families, not sprites

**Bound, by `terrain.js`.** 1,864 sprites across the 15 terrain and dungeon-feature sheets, and the reason
it was tractable is that **the unit of decision is a family, not a sprite**: every terrain sheet encodes
`family + variant` in its filenames, so 2,326 sprites came down to **224 family decisions**.

| Sheet | Structure | Bound | Excluded |
|---|---|--:|--:|
| `Wall` | 12 themes × 4 lighting × 13 peering | 624 | 0 |
| `Floor` | 7 materials × 4 lighting × 16 compass | 448 | 0 |
| `Tree` | 22 species × 16 diagonals | 96 | 256 |
| `Pit` | 15 families × 6 peering | 165 | 0 |
| `Decor` | 65 furnishing groups | 146 | 0 |
| `Ground` | scatter, keyed by *form* not colour | 56 | 0 |
| `Door` · `Trap` · `Ore` · `Fence` · `Chest` · `Tile` · `Rock` | dungeon features | 219 | 3 |
| `Hill` · `Map` | — | 0 | 313 |

**Two axes are variants, not roles**, and collapsing them is what shrank the problem:

- **Lighting** — walls run `bright`/`lit`/`dim`/`dark`, floors run `day`/`dusk`/`morning`/`night`.
  Four steps of the same material either way, so both collapse to one family decision. The **wall**
  axis is a true brightness ladder and is therefore free art for the FOV model
  ([Rendering & camera](TECH.md#rendering--camera)): a remembered-but-unlit tile can render dark where a
  visible one renders bright, with no shader and no recolor. The **floor** axis is weaker for that
  purpose — its four steps are **time-of-day palettes rather than a dimming curve** (`morning`
  renders stone tile cyan, `dusk` rims dirt red), so an FOV that leans on it shifts hue, not just
  value. `night` is the usable dark step; the middle two are better spent on a day/night cycle
  ([the town's pinned step](TOWN.md#the-town-terrain-package--one-shell-six-kits)) than on visibility.
- **Peering** — the suffixes are Godot terrain peering bits, derivable from the filename at pack time, but
  the dialects say **opposite** things and there are **three**, not two. `Wall`/`Pit`/`Ore`/`Fence` use
  `left/right/up/down` for the sides that **connect**; `Floor`/`Hill` use compass (`-n`, `-ne`, `-nswe`)
  for the sides that are **edges** — `-c` interior, `-nswe` isolated; and `Tree` is **diagonal only**,
  `nw ne sw se`, naming the exposed **corners**, with `-dense` for a fully interior tile. A canopy only
  needs its corners rounded, which is why it peers where a floor does not. Speak all three, invert one.
- **`Tree` is overlay art — except for `-dense`, and that exception is a trap.** Every variant carries a
  transparent index 0 (`#000000` + `tRNS`) and composites over the floor beneath: the isolated
  `nw-ne-sw-se` tile is **40% clear**, the fungus one **54%**. But **`-dense` alone has no `tRNS` at
  all** and is fully opaque — correctly, since a canopy interior has nothing to show through, so the
  artist filled it with the ground it sits on (`light-oak-dense` is grass-green and grey;
  `light-pine-dense` carries `#597dcf`, sky).

  The trap is that `-dense` is the tidiest name in the family and the obvious one to reach for when you
  just want "a tree". Ask for it unconditionally and **every tree becomes an opaque square carrying a
  backdrop that is not the floor it is standing on** — which looks like sprites that do not match, and is
  the same defect whichever floor you pair it with. The fix is not a pairing table; it is to **compute the
  diagonal peering key** and let `-dense` appear only where it is genuinely interior. Flora is drawn
  **over** the floor, never instead of it.

**Families are matched by substring**, which is the one mechanism that copes with every dialect at once —
`acid-wall` matches `bright-acid-wall-center` and `dark-acid-wall-flat` alike, so neither axis needs
parsing. Longest key wins, so `ornate-candle` beats `candle` deliberately; the tool fails the run only on a
genuine **tie** (two keys of equal length disagreeing), which is the one case precedence can't settle.

> **Which biome uses which family is not recorded here.** That is placement, and it lives in
> [DUNGEON.md](DUNGEON.md)'s biome table plus [TOWN.md](TOWN.md#the-town-terrain-package--one-shell-six-kits)'s town package — a family serves
> several scenes (brick walls are Upper Mines *and* Crypts; `floor/tile` is Crypt floor *and* the
> town's paving) while the `role` column holds one value. Same split as mobs: the manifest says what
> a sprite **is**, DUNGEON.md and TOWN.md say where it is **used**.

**The biggest exclusion is the least interesting one:** `Hill` and `Map` in full, plus 16 of `Tree`'s 22
species — 569 sprites of overworld terrain. Neomoria is a 50-floor dungeon plus one surface town, so there
is no world map to put them on. The `Tree` species kept are the two cavern fungi (the Overgrown sub-biome)
and oak/pine for the town.

> **A terrain sheet is not exclusively terrain's.** `Decor_candle` is the torch's hand-edit base, owned by
> `edits.js` and the recolor spec. `terrain.js` leaves any row another pass already bound exactly as it is
> and reports it, rather than stamping over it — which would have silently broken the torch's provenance
> and its bake.

### The pack step — six sheets and an index

Terrain is bound now, so this is the next mechanical step. The contract is what `used/` was standing in
for:

| | |
|---|---|
| **Inputs** | `manifest.csv` (via `spritebake.js list`) + `named/` + `generated/` |
| **Outputs** | **six sheets — `terrain` / `mobs` / `items` / `glyphs` / `effects` / `gui`** — plus a **`name → (sheet, cell)` index**. The composed Godot `TileSet` resource follows once there is an editor to open it in |

**The sheets are cut by content domain, not by biome.** An earlier draft of this contract called for one
terrain sheet per biome, on the reasoning that a floor should bind only the texture it needs. Measuring the
ship set retired that: **4,208 tiles is a single 1024×1104 texture**, so the partition saves almost nothing
and costs two real things. Shared families would **duplicate** — `wall/brick` and `wall/deep` and
`wall/blue` each serve two biomes, `floor/stone` and `floor/tile` three, some ~470 tiles copied. And the
[biome ladder](DUNGEON.md#preliminary-biome-ladder) lists only each biome's *distinctive* families, so
doors, stairs, traps and portals belong to **every** biome and are assigned to none — a per-biome pack
needs a universal-set rule that no doc states. Cutting by domain needs no such rule and duplicates nothing.

The six line up with how the renderer consumes them, which is the split that was actually load-bearing:
`terrain` feeds TileMap layers, `mobs` and `items` are entity sprites, **`glyphs` is the atlas the
ASCII toggle swaps to** — the thing that makes "switching modes is choosing an atlas"
([the dual record](TECH.md#architecture)) true on disk rather than only in principle — and **`effects` is
the one sheet drawn *over* the others rather than at a grid cell of its own**
([VFX sprite-role map](COMBAT.md#vfx-sprite-role-map)). That last one is why VFX is a domain and not a slice of `mobs`: an
effect is not a thing in the world, so a renderer that wanted the world resident and the VFX atlas
unloaded can have exactly that.

> **`gui` is the sixth, and it is the only sheet where layout carries meaning rather than just fitting.**
> 98 of its 198 tiles are ordinary transparent overlays — gauges, status balloons, markers, the d-pad
> arrows. The other 100 are opaque **panel pieces**, and a panel is consumed by a Godot
> `StyleBoxTexture`, which takes *one texture plus four margins*: nine loose cells cannot serve that
> however they are indexed.
>
> They are not stored twice to solve it. Each skin's nine pieces are simply **arranged as a contiguous
> 3×3 block**, so the 48×48 `AtlasTexture` region over the block *is* the nine-patch, with a one-cell
> margin on every side. `index.json` gains a `panels` section giving each block's origin, span and
> margin ([The two kinds of GUI art](UI.md#the-two-kinds-of-gui-art)). The tenth piece, `square`, is not part
> of a block — it is the standalone one-tile box a stretched nine-patch cannot reproduce — so it lays
> out as an ordinary sprite.
>
> **That arrangement fails the same way frame adjacency does: silently.** A block whose pieces are not
> where the index says still renders — with a neighbouring sprite baked into the panel's border — so
> `tools/check-packed.js` re-derives every block from the index rather than trusting the packer.

The constraints, none of them optional:

- **Sheets, not loose files.** A `TileSetAtlasSource` takes *one texture* laid out as a grid, and the docs
  recommend tilesheets outright. Loose PNGs would also mean a committed `.import` sidecar each — ~8,200
  tracked files at terrain scale.
- **A sprite's frames must be horizontally adjacent.** With `animation_columns = 0` Godot expects the
  frames "laid out as a single horizontal line in the atlas", which makes the whole `_0`/`_1` convention
  animate natively with no code. Get the layout wrong and that is forfeited — silently, since a wrong
  layout still renders, just with the neighbouring sprite as frame two.
- **Frame groups come in two sizes, and the `frames` column does not say which.** Most animated sprites
  are the 2-frame `_0`/`_1` idle pair, but the **six player figures are 4-frame walk cycles** — 16 files
  each, four facings × four frames, named `_0`, `_1`, `2`, `3`. `frames` reads `2` on the first pair and
  `1` on the rest, and reads `1` on all sixteen Priest files, because it records DawnLike's original idle
  convention rather than the walk cycle ([player sprite-role map](RACES-CLASSES.md#player-sprite-role-map)).
  So a packer must group by **filename stem** and treat `frames` as a cross-check to report against, not
  as the source of truth. Grouping by `role` does not work either: `role` is not unique — `ore/black` is
  four distinct sprites — and some roles carry a whole sentence of prose.
- **A frame can be missing from the ship set, legitimately.** `Decor_candle_0` has disposition `edit`
  because it became `Light_torch`, so `decor/candle` ships a lone `_1`. A packer must handle the orphan
  and say so, rather than pairing it with whatever sits next to it.
- **The index is the real deliverable.** Our docs and content records reference sprites **by filename**;
  every Godot resource needs **coordinates**. The index is the only thing that bridges them, and it is
  why a folder of finals was never sufficient on its own.
- `edits.js` — the hand edits, written as **data** (clear this rect, graft that region from another
  sprite, grow a cross out of the pixels of one colour, drop isolated pixels) so they regenerate with
  `node edits.js` and stay reviewable in git rather than landing as opaque binaries. Ops run in a fixed
  order — **geometry first** (`clear`, `despeckle`, `graft`, `cross`), then colour (`fill`, `repaint`,
  `checker`), then literal pixels (`glyph`, `draw`) — which is what lets one repaint cover a body and a
  head grafted onto it, and leaves `draw` as the last-resort escape hatch. Outputs go into `generated/`,
  never `named/`, and each carries an `origin=edit`
  manifest row; a spec row can name an edited base exactly as it names any other sprite, because every
  lookup resolves both directories. **Thirty-one edits exist**, and 16 of them are the
  [Priest figure](RACES-CLASSES.md#the-priest-figure--how-it-is-built) — the only one that is a *creature* rather than an
  object, and the only one that grafts. Of the nine gear and light edits: one dimples a
  **scale gauntlet**, since mail/scale/plate otherwise shared a glove byte-for-byte — the only slot
  where the families collapsed. Three more lay a speckled hide on the leather **cap, glove and boot**,
  used only at the padded and studded tiers, where the body is speckled too — the spec picks the plain
  or textured base per tier ([Sprite-role map — head / hands / feet](EQUIPMENT.md#sprite-role-map--head--hands--feet)). The last is the **spiked axe**
  (one blade of the double-bit replaced with a spike grafted off the pick-axe) and the **plain stave**
  (`silver-spear` stripped of its magic glint — free-floating single pixels, and a pixel with no
  orthogonal neighbour is by definition not part of the silhouette, which makes that cut principled
  rather than a judgement call; plus a specular streak that ran along only the shaft's upper half and
  so read as a detached second stick). The eighth is the **torch**, the one edit whose output ships
  straight rather than feeding a ladder: `Decor`'s wall candle with its stone bracket
  stripped and the shaft redrawn down the tile, since the `Light` sheet has no torch of its own.
  The ninth is the **lantern**, and it is the reason `repaint` exists as an op at all — see below.
  The remaining **six are the town's numbered door signs**: `Decor_sign-a`'s blank board with an
  `SDS_8x8` digit composited into it, and the reason the `glyph` op exists
  ([door numbers](TOWN.md#one-main-street-arrive-left--descend-right)).
- **`repaint` — the op for when one colour is doing two jobs.** A recolor substitutes hex for hex
  across a whole sprite, so anything sharing a tone with something else can never ride a ladder
  alone. The brass lantern draws its hood and fuel reservoir in the *same* four warm tones as the
  flame between them; ramping the brass would have put the fire out. `repaint` re-colours a **rect**
  by colour and will **append a PLTE entry** for a tone the sprite doesn't yet carry, so the
  fittings can be moved into greys the sprite never had — splitting 49px of brass from 13px of fire
  before the ladder ever runs. It stays DB16-safe by construction, since the appended entries are
  drawn from the same 16. Reach for it whenever a spec row can't express the split.
- **`glyph` + `sdsfont.js` — lettering tile art out of DawnLike's own fonts.** `sdsfont.js` rasterizes
  the `SDS` faces back to exact pixel grids ([GUI & fonts](#gui--fonts)); the `glyph` op composites one
  character into a named rect in a DB16 colour. Two details carry it. It centres **horizontally on the
  character's own ink box**, so a 4px-wide `1` and a 6px-wide `3` each sit optically centred instead of
  the `1` floating inside a padded cell — but **vertically on the box shared by the whole set**, so every
  sign in a numbered run lands on one baseline. Measuring each digit's own height instead would let a
  flat-topped glyph drift a pixel against its neighbours, which across six signs meant to read as a
  series is the kind of wobble nobody can name but everybody sees. And it **asserts the fit** rather than
  trusting it, so a face swap or a wider character set fails the run instead of quietly shipping a
  cropped numeral. This is the op that turns "DawnLike has no digit-marked tiles" from a gap into a
  composition problem, with nothing drawn.
- **`glyphbake.js` — the ASCII alphabet as tiles, so the classic-glyph mode is an atlas and not a
  renderer.** 94 tiles (printable ASCII bar space), each the `SDS_8x8` glyph doubled into 16×16.
  The point is architectural: the classic-glyph mode is a *secondary* goal with its renderer parked in
  Phase 3b and an explicit licence to cut it ([Secondary presentation](UI.md#display-modes--tile--classic-glyph)). Drawn as
  **text** it would be a second rendering path — font resource, glyph metrics, layout, its own draw
  call — which is the kind of work a deferred feature never survives. Drawn as **tiles** it is a
  different atlas: an entity's glyph is a tile reference like any other, so the sim/presentation split
  already in place carries the whole feature ([the dual tile+glyph record](TECH.md#architecture)). One
  script converts engineering into data. Three decisions carry it:
  - **2×, aligned on the em box, never the ink box.** The 8×8 face doubles into a 16×16 tile exactly, so
    there is no padding or centring judgement at all — the box *is* the tile. Aligning on ink would
    rescale each glyph to fill the tile, flattening `d` and `D` to one height — and **case = size/rank is
    the scheme's primary encoding** ([Glyph bindings](MOBS.md#glyph-bindings-the-ascii-half)), so that
    would silently destroy the thing the mode is built on, as well as lifting `.` and `,` to mid-cell and
    cropping descenders. Scaling the box preserves baseline, x-height, cap-height and descenders for
    free, because they are only ever rows inside it.
  - **White ink, tinted at runtime.** Colour disambiguates creatures sharing a glyph, from the same DB16
    palette as the tiles — so a baked cross product would be 94 × 16 = **1,504** tiles. Multiplying white
    by a colour reproduces it exactly, so one white alphabet covers the whole scheme and a new creature
    colour costs no art.
  - **Symbolic names, for the file *and* the role.** Tiles cannot be named for their character: `A` and
    `a` collide on a case-insensitive filesystem — and case is load-bearing — while most punctuation is
    not filename-legal. So `glyph/uc-a`, `glyph/lc-a`, `glyph/digit-0`, `glyph/hash`. This also keeps
    quotes and backslashes out of `manifest.csv`, whose reader is a quoted-field matcher rather than a
    full CSV parser.

  It stamps its own rows under a new **`origin=glyph`** — needed because these are baked from a *font*,
  so their `old` column names a `.ttf` and "which sprite did this come from" has no answer. What it does
  **not** do is decide which character each entity draws; only [MOBS.md](MOBS.md#glyph-bindings-the-ascii-half)
  has those bindings. This is the alphabet, not the mapping.
- `spritebake.js` + `recolor-spec.tsv` — the bake. The **spec** is the reviewable artifact: one row per
  base sprite naming which of its colours are *the material* (everything else — outline, grip, haft,
  gem — passes through) and which ladder it rides. The **tool** applies it:

  | command | does |
  |---------|------|
  | `inspect <sprite>…` | palette with pixel counts + an index map, for tagging material colours |
  | `bake [--dry]` | spec → `generated/`; skips rows whose hand-edited base doesn't exist yet |
  | `list` | **the ship set** — one line per shipping file: name, source path, role. `manifest.csv`-driven, so the terrain / GUI passes need no new machinery: stamp a row `as-is` and it ships. This is the packer's input |
  | `verify` | walks the **ship set** (not a directory): every shipping sprite indexed, DB16-only, tier outputs pixel-identical to their base and not stale against the spec — plus every row's file in the directory its `origin` names, nothing stray in `generated/`, and the two directories disjoint |
  | `sheet [--scale N] [match]` | contact sheet — base then its tiers, one row per spec line — to judge one item's ladder |
  | `tier <name> [--scale N] [--cols N]` | one tier across **every** item at once — the view that catches a tier reading as several different materials |
  | `doctor [match]` | audits every row for the two recurring faults, arithmetically rather than by eye |
  | `grid <match> [--scale N] [--cols N]` | every `named/` sprite matching a substring, in a labelled grid — for curating pools |

  Both files are **tracked in git** — they sit beside the ignored asset directories rather than inside
  one, so no re-include pattern is needed to keep them ([the working space](#the-dawnlike-working-space)).
  They are design decisions, not assets. The generated PNGs and `recolor-sheet.png` are not.
- `review.js` — builds **`review.html`**, the **universal sprite viewer**: every decision the pipeline has
  made, on one page. **Six tabs, one per content domain**, matching the topic docs that own them:

  | Tab | Owns | Holds |
  |---|---|---|
  | **Player** | [RACES-CLASSES.md](RACES-CLASSES.md#player-sprite-role-map) | one section per **playable class** and nothing else — six of them, each showing its four facings as animated walk cycles. Five resolve to `named/`; `Priest` resolves to `generated/`, since it is the one figure we authored |
  | **Equipment** | [EQUIPMENT.md](EQUIPMENT.md) · [CONSUMABLES.md](CONSUMABLES.md) | the six ladder sections (base sprite, then its five tiers, with the material colours as chips), then the slots that deliberately have **no** ladder — tomes & wands, rings & amulets, ammunition, unique armour, the potion/scroll/food pools |
  | **Mobs** | [MOBS.md](MOBS.md) | the bestiary by [roster family](MOBS.md#the-roster-by-dawnlike-family) rather than by sheet, each mob's **young stage drawn to its left** so the pair reads young → adult. Also the unbound `Player` sheet, which is the **NPC/townsfolk pool** rather than the player's art |
  | **Scenes** | [GENERATION.md](GENERATION.md) | **a full carved level per biome, ordered by depth, town first** — the only tab that is not a catalogue. It runs `scenes.js`, a compact implementation of the generation pipeline, so what it shows is generator *output*: sized by the depth formula at the depth each biome is shown at, populated by the same Stage-7 counts, carved by the same three modes and resolved through the same peering rules. One level at a time behind a picker, **drag to pan, wheel to zoom**, and hovering a cell names the sprite under the pointer. Stills only — no turns, no FOV, no pathing |
  | **Biomes** | [DUNGEON.md](DUNGEON.md) | the terrain pass grouped by **role category** (wall / floor / pit / …) rather than by source sheet, plus the biome ladder as a plan table — the catalogue the Scenes tab draws from |
  | **UI** | [UI.md](UI.md) | the `GUI` and `Icons` sheets — the one group whose art divides by **alpha** rather than by subject: the opaque panel pieces target a Godot Theme, the transparent overlays the tile atlas ([The two kinds of GUI art](UI.md#the-two-kinds-of-gui-art)) |

  > **The class figures need their own grouping, and it's worth knowing why.** A facing's four-frame walk
  > cycle is named `-e_0`, `-e_1`, `-e2`, `-e3` — **two frames underscored and two not**, the inconsistency
  > [RACES-CLASSES.md](RACES-CLASSES.md#player-sprite-role-map) records in its naming note. So the generic
  > `_\d+` frame-stripping every other sheet relies on splits one cycle into three "sprites". `review.js`
  > groups them explicitly, which is also the only place the viewer animates **four** frames in sequence
  > rather than flipping a pair — and the reason its CSS hides every frame but the first by index rather
  > than hiding `.f1` alone.

  **Sections are thematic, never by disposition.** A reader wants "shields" and "potions", not "as-is"
  and "baked" — how a sprite got here is a pipeline concern, shown as a tag on the row rather than as the
  organising principle. Each tab ends with one deliberate exception, **Excluded — and why**: dimmed and
  struck through, each with the reason from its `role` column. That section earns its keep least obviously
  and matters most, because every other view shows what was *kept*, so a wrong rejection is invisible
  anywhere else.

  Controls: sprite scale (2×/4×/7×), ground (dungeon/light — pixel art reads differently on each), a name
  filter **scoped to the visible tab**, and **animate**, which flips the `_0`/`_1` pair on a step timer.
  That last one is a review tool rather than decoration: Godot's `TileSetAtlasSource` animates tiles off
  this same two-frame pair, so what plays in the page is what ships.

  > **`scenes.js` is a second implementation of [GENERATION.md](GENERATION.md), and that is the point as
  > well as the risk.** It is the only *executable* check on the spec: a wrong peering rule or a missing
  > variant shows up as a hole in a wall, where in prose it shows up as nothing at all. Building it caught
  > three real spec errors — a connectivity pass the doc ordered correctly and the preview had skipped; the
  > interaction between "no wall cell with fewer than two wall neighbours" and a carve whose 1-cell pillars
  > are legitimately `flat`; and a sub-biome floored on `tile/ice`, which is a **single sprite** and so drew
  > one unpeered tile across a whole level. That last one is worth the warning it now carries in the tool:
  > it produced no missing role and no fallback report, because `tile/*` resolution legitimately asks for the
  > sheet's one unsuffixed variant. A preview only catches what it is *asked* to notice. It is also a **drift
  > risk**: change the doc and this does not follow by itself. The doc is authoritative; this is its preview. It owns no
  > `manifest.csv` rows and writes no files, so unlike every other tool beside it, it is not a stamping
  > tool and cannot disagree with the ledger about what exists.

  Every sprite is embedded as a `data:` URI, so the file is entirely self-contained — **open it straight
  in a browser**, no server and no asset paths — at the cost of ~3 MB once the unbound pools are in.

  > **The Scenes tab is a canvas, and that is what makes full levels affordable.** Nine full levels are
  > ~34,000 cells; as DOM elements that is tens of thousands of nodes and over a megabyte of markup, and
  > panning over it crawls. Instead each level ships as a **tilemap of integer ids** against a shared
  > 619-tile atlas, and the page paints it into two offscreen canvases — frame 0, and frame 1 with only the
  > ~370 animated cells repainted over a copy. Pan and zoom are then one `drawImage` transform and animation
  > is a source swap. The result is **170 KB of level data for 34,213 cells** — less than the 233 KB of markup
  > the previous 5,330-cell snippets cost, for over six times the content. The hover inspector stores nothing
  > per-cell either: a cell already holds its tile ids, so the label is a lookup into a name table.
  Inactive tabs are `hidden`, so only one panel ever lays out and switching stays instant despite ~5,200
  images. `node review.js` regenerates it and prints a `file://` URL. **The HTML is disposable output,
  the script is the artefact**, which is why only the script is tracked (and the HTML is `.gitignore`d
  alongside the other generated renders).

**How the recolors are produced — a palette rewrite, not an image edit.** Every sprite in `named/` is
an **8-bit palette-indexed PNG** (colortype 3) carrying a small per-sprite `PLTE` of 6–10 entries, with
index 0 (`#000000`) marked transparent by `tRNS`. Across all 5,350 sprites the tileset uses **exactly
the 16 DawnBringer colors** and nothing else. So a tier recolor is produced by **rewriting the `PLTE`
chunk** — remapping a sprite's material colors to another DB16 triple — leaving the pixel data
**byte-identical**. That makes the bake pixel-perfect by construction, trivially reversible, and it
turns [the checkable claim](#recolor-within-the-palette-is-a-checkable-claim-not-an-assurance)'s "recolor *within* the palette" from a promise into something a checker
can enforce: assert colortype 3, pixels unchanged from the base, and every palette entry ∈ DB16.

**Four ladders, because a tier name has to match its material.** `metal`
(bronze→shadowsteel), `wood` (oak→ebony), `cloth` (linen→brocade) and `leather` (soft→dragon hide).
Head/hands/feet ride whichever ladder their **body family** uses, so a cloth cap is never named for a
metal ([Sprite-role map — head / hands / feet](EQUIPMENT.md#sprite-role-map--head--hands--feet)). Three constraints shape the ramps:

- **`#140c1c` is excluded from every ramp.** It outlines nearly every sprite, so using it as a
  *material* stop makes dark tiers dissolve into their own silhouette.
- **The woods each leave brown in a different direction** — maple brightens, hickory greys, yew greens,
  ebony goes cold — because DB16 holds only three browns and a brown-only ladder collapses into one look.
- **A tier's stops stay in one hue family, and all four stay distinct.** Sprites carry two, three or
  four tones and land on different subsets of the ramp, so stops spanning more than one family make the
  tier incoherent — some pieces grey, others brown. Repeating a stop is the other half of the same
  trap: a four-tone sprite then loses a value step where two of its tones collapse together, and goes
  muddy. Bronze is the case that proves both, and DB16 leaves exactly one warm run that satisfies them.
- **Wooden hafts are darkened one step at every tier** (`HAFT_DARKEN`). A haft is not part of the
  item's material, so it is excluded from the colour list and passes through — at full brightness it
  competed with the head. Stepping it back is tier-independent on purpose: a haft doesn't change
  because the head is mithril, it just stops shouting. This is also what buys bronze its contrast,
  since bronze and wood share the same three warm tones and no ramp can separate them from the inside.
  A warm tone that *is* the object (bronze scale, an oak bow) is in the colour list and rides the ramp
  instead, so it is never treated as a haft.
- **Trim can opt out of both rules.** A `#src>#dst` mapping on a ramp row fixes a colour: identical at
  every tier, exempt from the ramp *and* from the haft darkening. Some parts of an item are neither its
  material nor its handle — the crested helm's mane is dyed horsehair, so it stays **red** whether the
  helm beneath it is bronze or mithril, rather than turning to metal along with the dome.

> **A tier is only as consistent as its material lists.** The ramp is the easy half; **unlisted
> colours** are what break a tier. A tone left out of a row's material list passes through untouched,
> so an axe keeps an olive head and a dagger a blue edge no matter what the ramp says, and the tier
> reads as three different metals. Anything that is part of the object must be in
> the list; only the haft, the outline and deliberate trim stay out. `spritebake.js tier <name>` grids
> one tier across every item at once, which is the view that catches this — a per-item ladder never will.
>
> **Two faults recur, and both are arithmetic — `spritebake.js doctor` checks for them.** A **leak** is
> the above: a tone that belongs to the object left off the list. A **collapse** is the opposite end —
> two of a sprite's tones landing on the *same* ramp stop, so that area loses a value step and goes
> flat. Collapse is the one that survives eye review — a flattened cuirass or glove just looks like a
> slightly duller sprite — and it always presents as a colour problem when it is really a count
> problem: more tones than the ramp has stops. The fixes are to pin the largest areas apart, lengthen
> the ramp, or shorten the list. Deliberate exclusions — a haft, a collar, an iron rim — are best
> written as explicit `#src>#src` trim so they read as decisions rather than oversights.
>
> **The check compares resulting colours per tier, not stop indices** — a distinction that matters
> because a ramp may repeat a colour across stops. DB16 holds only four warm tones and four
> near-blacks, so bronze and shadowsteel *must* repeat; two source tones pinned to different indices
> then still come out identical. An index-based check reports clean while the sprite is visibly flat.
> The same fact sets a hard ceiling: **no tier can show more tones than DB16 gives its hue** — roughly
> five for the greys, four for the warms and the near-blacks — so the richest sprites lose a step at
> bronze and shadowsteel no matter how the spec is written. That is the palette, not the pipeline.
>
> **When a sprite has more tones than the ceiling, pin it to stops that are distinct in *every* tier.**
> On the metal ladder that set is `{0, 2, 3, 5}` — every other index repeats a colour in at least one
> tier. Spreading across all six stops looks like it preserves more, and does for three tiers, but
> silently merges a pair in the other two. **Which** tones merge matters more than how many pixels:
> folding a small detail tone into a large body tone erases structure — the metal shield's emblem
> vanished at bronze and steel that way, on a merge of only 36px. Group the detail tones together and
> keep them off the body's stop.

| DB16 | | | |
|---|---|---|---|
| `#140c1c` | `#452434` | `#30346d` | `#4d494d` |
| `#864d30` | `#346524` | `#d34549` | `#757161` |
| `#597dcf` | `#d37d2c` | `#8696a2` | `#6daa2c` |
| `#d3aa9a` | `#6dc3cb` | `#dbd75d` | `#dfefd7` |
- `manifest.csv` — **the index of everything in `named/`**, one row per sprite: `old → new →
  sheet/row/col`, the original name, a `themed` flag, an **`origin`** of `atlas` or `edit`, and the
  **`disposition` / `role`** pair (below). The first columns are *derived* — `rename.js` can
  regenerate them — while `origin`, `disposition` and `role` are **authored**, which is why the tool
  carries them forward rather than rewriting them. The reliable locator is the **named
  file** (unique per sprite); the `row/col` are the atlas's *logical* grid position — provenance only,
  never verified against the PNG cell grid, and **unreliable for some sheets** (`Book`'s rows don't
  match its atlas names). **Nothing depends on them.** The shipping atlas is packed from the ship set, one
  PNG per sprite ([TECH.md](TECH.md)), so *we* assign the cell coordinates; there is no upstream grid to
  index into and no cell-pinning step to do. Treat `row/col` as a hint for finding a sprite on a sheet
  by eye, not as data.

**`disposition` / `role` — the aggregate ledger.** Every one of the 5,475 rows carries a disposition;
`role` names what it's used *as*. The topic docs stay authoritative — the manifest is the rolled-up
view. Equipment is fully stamped ([Sprite-role map — every slot's art](EQUIPMENT.md#sprite-role-map--every-slots-art)), and so are the **creature
sheets, per sprite** ([Sprite-role map (tile bindings)](MOBS.md#sprite-role-map-tile-bindings)) — a bound mob reads `as-is` with a
`mob/<name>` role, an excluded one reads `unused` with its reason — the **terrain families**
([The terrain pass](#the-terrain-pass--families-not-sprites)) and the **player figures** (`player/<class>`). **Effects, GUI, the NPC
pool and the loot sheets are still unbound**, so their rows read `unused` with an empty `role` — which is
the difference worth knowing when reading the ledger: an empty `role` means *undecided*, a parenthesized
one means *decided against*.

### The ship set — what actually goes in the game

**`disposition` answers it, and `spritebake.js list` prints it.** The set is
`disposition = as-is` **∪** every spec output — **4,208 files** today: 3,777 from `named/`, and 431
from `generated/` (the 290 tiers, the 4 status-hex recolors, the torch, the Priest's 16 cells, the 6
numbered door signs, and the 94 ASCII glyph tiles).

| `disposition` | Meaning | Ships? |
|---------------|---------|:------:|
| `as-is` | Shipped exactly as it comes off the sheet | ✅ |
| `as-is+recolor` | Serves one tier untinted **and** is the base for others | ✅ |
| `recolor` | A tier-ladder **base** — only its tinted outputs ship | ❌ |
| `edit+recolor` | Needs a palette edit first, then tinting | ❌ |
| `edit` | Gets hand-edited into a **new** sprite; this row is the *source* | ❌ (its output has its own row) |
| `pool-pending` | Bound to a role, but the pool still needs curating | ❌ pending |
| `unused` | Not assigned to any role | ❌ |

Baked tier outputs ship too and appear in no row here — they have no manifest row at all, being derived
from `recolor-spec.tsv` rather than being sprites in their own right.

> **Ships ≠ authored, and that is why the two columns can't be collapsed.** `disposition` decides whether
> a sprite ships; **`origin` decides which directory holds it**. They cut across each other in both
> directions: the torch and the Priest's 16 cells are `origin=edit` *and* ship, while 8 of the 25 edits are
> `recolor` bases that never ship; most shipping sprites are `origin=atlas`. Conflating them is exactly the mistake the old `used/`
> rule made — it read `disposition` to pick a *directory* and sent 68 ladder bases somewhere they had never
> been.

Current tally across the whole ledger — equipment, consumables, mobs, terrain, effects **and** the player
figures: **3,712 `as-is`** · **60 `recolor`** bases · 7 `edit+recolor` · 4 `as-is+recolor` · 1 `edit` ·
**1,691 `unused`**, over
**5,350 `origin=atlas`**, **31 `origin=edit`** and **94 `origin=glyph`** rows. Nothing is left pending. The
four `as-is+recolor` rows are the two effect overlays that ship as their own status hex *and* serve as the
base for the one beside it ([The two authored hexes](COMBAT.md#the-two-authored-hexes)) — the only place in the ledger where one
sprite does both jobs. Of the `unused`
count, **1,080 are deliberate exclusions** from otherwise-bound sheets and pools — 706 of them overworld
terrain (`Tree` 288, `Hill` 263, `Map` 155), 108 the `Player`-sheet figures `npcs.js` set aside with a
reason each (54 sprites × 2 frames — monster races deferred to a MOBS depth-band pass, modern and
named-character figures, eastern-genre figures, and two parked rustics), 54 modern props and
joke titles that can't wear their own name as an item name (see the pool-curation note in
[No-tier slots](EQUIPMENT.md#no-tier-slots--randomized-appearance) and [The appearance pools](CONSUMABLES.md#the-appearance-pools)), plus the
**210 creature sprites** the roster does not need ([Sheet bindings](MOBS.md#sheet-bindings-by-family) —
105 sprites × 2 frames). One, `Food_lembas-wafer`, is held
back on **IP grounds** pending a rename, the same call as balrog→balor.

**The mob pass is `as-is` end to end.** All 1,050 bound creature files came straight off the sheets: the
creature sheets spend their columns on distinct species (#2 above), so ranks and elemental variants are
separate art rather than tints, and the two cases MOBS.md had expected to need a recolor — the shock
hound and the missile troops — both turned out to have their own sprites. So the palette pipeline is
still used by **equipment only**.
- `image_names.tsv` — the DawnLikeAtlas grid reference the naming was derived from.
- `rename.js` — the one-shot that produced `named/` from the atlas dump plus `image_names.tsv`, kept
  so the 5,350 names are reproducible rather than a hand-curated artefact. It **carries the authored
  ledger forward** — `origin`/`disposition`/`role` are read off the manifest and re-attached by
  `new` filename, `origin=edit` rows pass through verbatim, and a ledger entry with no planned sprite
  is reported rather than dropped. It is still a **one-shot** for the initial import, because it
  resolves files by their *upstream* names: run against an already-renamed `named/` it **refuses and
  exits**, leaving `manifest.csv` untouched, rather than mis-resolving its way through.
- `mobs.js` — the authored binding table for the **15 creature sheets**, and the tool that stamps it
  into `manifest.csv`. Four fields per sheet:
  - `keep` — binds the sprite `as-is` under `role = mob/<name>`.
  - `young` — a list of `X-young` sprites; binds each `as-is` under `role = mob-young/<adult>` as a
    [young stage](MOBS.md#young--adult-stages--one-mob-two-sprites) of the mob `X` rather than as a
    creature of its own. The adult is **derived** by stripping `-young`, never looked up — which is the
    whole reason the sprites were renamed to that scheme.
  - `drop` — leaves it `unused`, with the reason that lands in the `role` column.
  - `as` — overrides the role text for the substitutes (`nighthawk` for ravens/crows, `owlbear` for bears,
    `komodo-dragon` for lizardmen, `soldier` for archers, `platino` for the easter egg).

  It refuses to write unless **every** base on a listed sheet is classified exactly once, every table
  entry has a sprite behind it, and **every young stage's adult is itself in `keep`** — so neither a new
  sprite, a typo, nor a growth stage pointing at an unbound mob can pass silently. Dry-runs by default.
  See [Sprite-role map](MOBS.md#sprite-role-map-tile-bindings).

## TODO — what is still outstanding, art-wise

**Nothing on this list is drawing any more.** Everything left is *binding* — choosing which existing
sprite plays which role — or plumbing. Current state, in **manifest rows** (i.e. files):
**3,960 `as-is`** · 60 `recolor` bases · 7 `edit+recolor` · 14 `as-is+recolor` · 1 `edit` ·
**1,433 `unused`**, of which **1,138 are documented exclusions** and **295 are still unstamped**.

> Those 295 unstamped rows are **291 sprites**: a two-frame sprite is two rows, and a binding decision
> is made per sprite, not per frame. The table below counts sprites, which is why its column does not sum
> to the row figure above.

### Art to author — none

The Priest was the last of it, and it is
[built](RACES-CLASSES.md#the-priest-figure--how-it-is-built): 16 cells authored by `edits.js`, a black
cassock over `Template`'s head with a gold cross grown out of the tome the `Mage` already holds. Every
sprite the game ships is now either upstream art or a derivation a script reproduces from upstream art.

That still holds after the effects pass, which is the closest anything has come to breaking it. The
sheet had no *bleeding* and no *poisoned* overlay, and both sit on a class engine rather than on
decoration, so the gap had to close ([The two authored hexes](COMBAT.md#the-two-authored-hexes)). It closed as a **recolor** —
a recolor cannot touch a sprite's pixels, only its palette, so the shape had to already be right, and
in both cases it was. Two more rows in `recolor-spec.tsv`; nothing drawn.

### Binding passes still open — 291 sprites

| | Sprites | Notes |
|---|--:|---|
| [x] ~~**GUI / icons**~~ | 0 | **Done, by `gui.js`** — the only stamping tool owning two sheets, because four of the nine `Icons` sprites are precisely the four top-edge utility buttons [Layout](UI.md#layout) asks for. **135 bound** under `ui/*`, 106 excluded. The division it turns on is read from `tRNS` rather than decided: **opaque means background**, and a background is a panel laid out as a 3×3 block; **transparent means overlay**, an ordinary cell ([The two kinds of GUI art](UI.md#the-two-kinds-of-gui-art)). The exclusions follow from it — the 17 hearts (vitals are gauges) and **eight of the sixteen panel palettes**, the ones that fill with a bright colour and so have no job in a dark UI. Two of the quality ladder's seven frame colours had to be authored, both **recolors** ([Panel skins by job](UI.md#panel-skins-by-job)) |
| [x] ~~**Effects (VFX)**~~ | 0 | **Done, by `effects.js`.** **145 bound** under `fx/*`, 9 excluded (rope, grappling hook, and a 1×1 transparent spacer that is not art). Bound to **damage types and delivery shapes** rather than to abilities, so the visual is a cross-product lookup and not 93 assignments ([VFX sprite-role map](COMBAT.md#vfx-sprite-role-map)). They pack to their own `effects` sheet — the fifth domain, and still **the one group with no tab in `review.html`**, because it is not a content domain |
| [x] ~~**Player figures**~~ | 0 | **Done.** The five as-is classes are stamped `player/<class>` and the Priest is authored ([player sprite-role map](RACES-CLASSES.md#player-sprite-role-map)) |
| [x] ~~**NPC / townsfolk pool**~~ | 0 | **Done, by `npcs.js`.** The upstream `Player0/1` sheet, freed for NPCs because the hero draws a `Commissions` figure instead. **23 bound** under `mob/*` (civilians, four shop keepers, guards, adventurers passing through), 10 held as documented swaps, 17 handed to a future MOBS depth-band pass, 25 excluded, 2 parked ([the NPC pool](TOWN.md#deferred--next-steps)). Most bindings rename: the sheet name is upstream, the roles are ours, and the tool **fails the run if any role starts with `player/`** |
| [x] ~~**Corpses & gore** (`Flesh`)~~ | 0 | **Cut — the game has no corpses.** Binding them needs a death/decay rule, and no system wants one: nothing in the design reads a corpse, and a body left on the floor implies persistence a [regenerating level](PROGRESSION.md#descent-structure) does not have. The 62 sprites are a documented exclusion, not a pending pass |
| [ ] **Loot & tools** | 98 | **Mostly decided — 63 of the 98 now have a role and await only their `manifest.csv` stamps.** `Money` (60) is **floor-pickup art** for treasure, which converts to gold rather than becoming an item ([Treasure is gold, not an item](TOWN.md#the-charisma-economy)); `Key` (3) ships **`key`** as the one-shot Key consumable ([Keys](CONSUMABLES.md#keys-key)) and excludes `lockpicks` (a class skill) and `invitation` (a modern prop). **Genuinely unclaimed: 35** — `Tool` 20, `Music` 15, neither of which any system wants (mining is cut, [Mining](EQUIPMENT.md#mining--cut-aesthetic-only); there is no bard) |
| [ ] **Item-sheet leftovers** | 119 | Surplus on sheets equipment already bound — `Armor` 45, `LongWep` 18, `Ammo` 16, `ShortWep` 12, `Hat` 8, `Ring` 8, `Boot` 5, `Shield` 4, `MedWep` 3. An audit, not a pass |
| [ ] **`Template` figure** | 12 | Left `unused` on purpose: it is the Priest's head donor, not a class, and a donor plays no in-game role — same treatment as `ShortWep_pick-axe`, which donates the spiked axe's spike. Bind it only if it becomes an NPC |
| [ ] **Remaining `Map`/`Hill` review** | — | Excluded wholesale as overworld; revisit only if a world map ever appears |
| [ ] **The Waystone — two picks, not one** | 2 | The **only item in the game with no bound art**, and it needs art **twice**: an **inventory icon** and the **town anchor** you walk up to at the street's left end ([Access & layout](TOWN.md#access--layout)). `Rock` is the candidate for the icon — its stones are otherwise only rubble decor, and the item is literally a stone — but a 16×16 pebble does not read as a landmark, so the anchor wants a standing-stone or monument piece of its own ([The Waystone](CONSUMABLES.md#the-waystone--used-but-never-used-up)) |
| [ ] **The Forge** | 1 | No anvil or forge sprite exists in DawnLike **at all**. Currently staged from `decor/sparks` + `decor/smoke` against the `wall/fort` interior — **a substitution, not a binding**, and the one town fixture with no real art ([Utilities](TOWN.md#utilities)) |

### Plumbing

- [x] ~~**The pack step — sheets + index**~~ — **Done.** `packsheets.js` writes `packed/`: six sheets
      (`terrain` 1,870 · `mobs` 1,192 · `items` 560 · `effects` 294 · `gui` 198 · `glyphs` 94 = all
      **4,208** shipping sprites, 191 KB
      of PNG) plus `index.json`, the `name → (sheet, cell)` map. Every packed cell is pixel-identical to
      its source, and `tools/check-packed.js` re-runs the pack and re-derives the adjacency and bounds
      invariants from the index ([contract above](#the-pack-step--six-sheets-and-an-index)).
- [x] ~~**The Godot Theme's nine-patches**~~ — **Done, and it needed no second tool or second file.**
      A `StyleBoxTexture` wants one texture plus four margins, which the packer satisfies by *arranging*
      each UI panel skin's nine pieces as a contiguous **3×3 block**: the 48×48 region over the block is
      the nine-patch. `index.json`'s `panels` section gives the ten blocks' origins, and
      `check-packed.js` re-derives their contiguity ([The two kinds of GUI art](UI.md#the-two-kinds-of-gui-art)).
- [ ] **The composed `TileSet` resource** — the last piece of the pack contract, deliberately held back:
      it is Godot-format output and there is no Godot install to open it in and confirm it is valid. The
      index makes composing it mechanical whenever an editor exists.
- [ ] **Vendoring `packed/` into the game repo** at `assets/tilesets/dawnlike/` — waits on the Godot
      project existing (Phase 0). `neomoria/CREDITS.md` is already written against that arrival.
- [x] ~~**`CREDITS.md`**~~ — **Written**, and it had to be: this repo now *redistributes* the upstream art
      ([the working space](#the-dawnlike-working-space)), so attribution stopped being a ship-time task and
      became a condition of the repo itself. [CREDITS.md](../CREDITS.md) carries all three CC-BY elements —
      credit, licence link, and the statement that changes were made.
- [ ] **The in-game credits screen and the store page** — the two remaining placements of that same
      attribution, tracked as a checklist in [CREDITS.md](../CREDITS.md). Both need **all three** elements;
      shipping the two names alone satisfies the tileset's README and still breaches the licence.
- [ ] **An `Effects` home in the viewer** — either a sixth tab or a fold into an existing one. Neither is
      obviously right, which is why the 154 sprites currently have no tab at all.
- [x] ~~**The glyph half of the bindings**~~ — **Done, all four content domains.** The standing rule is
      that every entity carries a tile ref **and** an ASCII glyph+colour, authored from day one because it
      is cheap now and a retrofit later ([the dual record](TECH.md#architecture)). The *alphabet* is baked
      (94 tiles, `glyphbake.js`), and the bindings are assigned for
      **creatures** ([MOBS.md](MOBS.md#glyph-bindings-the-ascii-half)),
      **terrain** ([DUNGEON.md](DUNGEON.md#glyph-bindings-the-ascii-half)) and
      **items, gear, consumables and the player** ([EQUIPMENT.md](EQUIPMENT.md#glyph-bindings-the-ascii-half)).
      The split that fell out of the process: **creatures own the 52 letters, symbols went to terrain and
      items** — which cost the creature table all three of its original symbol rows, leaving one symbol
      exception (`;`, aquatic swimmers). **Exactly one mark is shared, deliberately**: `&`, where a chest
      and a fountain proved to be one category. Four punctuation marks (`7` `8` `9` `` ` ``) are unspent
      reserve.

## Next step — what the build needs from this repo

Promote `manifest.csv` into the concrete **sprite-role map**: decide *which* named sprites fill each
planned Neomoria monster/item/feature role — the manifest is the raw index of what exists, a name and
a disposition per sprite, not the role assignments. That map becomes the `tile` half of the dual
`tile + glyph` content records described in [Display modes](UI.md#display-modes--tile--classic-glyph). It is a **naming** exercise, not a
coordinate one: sprites are referenced by filename and the atlas is packed from the ship set.

**Equipment is done, and so is its bake** — every weapon slot/variant, armor family,
head/hands/feet piece, shield class, light and accessory names its sprite and tier ramp in
[Sprite-role map — every slot's art](EQUIPMENT.md#sprite-role-map--every-slots-art); the nine gear and light hand edits are authored and all
290 tier outputs are generated, and `verify` passes them clean. What remains for
gear is a review pass over the spec's colour picks.

**Mobs are done too, per sprite** — all 15 creature sheets are stamped by `mobs.js`
([Sprite-role map](MOBS.md#sprite-role-map-tile-bindings)). Of the 630 distinct creature sprites:

| | Bases | Role | Meaning |
|---|--:|---|---|
| Mobs | **476** | `mob/<name>` | a creature in its own right |
| [Young stages](MOBS.md#young--adult-stages--one-mob-two-sprites) | **49** | `mob-young/<adult>` | the young sprite of one of those mobs, rendered in the shallow part of its depth range — same creature, no extra roster entry. Includes the **10 dragons**, which ride this instead of being 20 separate mobs |
| Excluded | **105** | `(reason)` | art no rostered creature needs, each row saying why |

That's **1,050 shipping files**, and the pass needed **no new mechanism** — an `as-is` row ships off any
sheet, straight out of `named/` — and, unlike equipment, no recolor spec and no edits, because the creature sheets already
spend their columns on distinct species. The one invariant worth knowing: `mobs.js` **refuses to bind a
young stage whose adult is not itself bound**, so a stage can never point at a mob that doesn't exist.

**What's left** is enumerated once, in [TODO](#todo--what-is-still-outstanding-art-wise) — terrain and the player
figures have since been bound, so a second copy of that list here would only go stale against it.

The **mechanism** carries over unchanged, but the **shape** should not be assumed to
([the working space](#the-dawnlike-working-space)): equipment's flat folder of 16×16 icons had nothing to say about
terrain's autotiling relationships, and GUI sprites don't target the tile atlas at all.

The creature name overrides are **resolved**, and now stamped: the dragon
roster is **one dragon per [COMBAT.md] damage type** (10 — fire/cold/lightning/acid/poison/
necrotic/radiant + a physical trio balanced/offense/defensive), each a **distinct** drake/wyrm sprite used
as-is, **young + adult only, no ancient tier and no colour-recolor** (balrog→balor stands). The
unmapped drakes (firedrake/sanddrake/glendrake/icewyrm/wyvern) are shelved. See
[MOBS.md](MOBS.md#reptiles--dragons--reptile) for the roster and [DUNGEON.md](DUNGEON.md) for the
cross-band dragon smear.

## References
- [DawnLike v1.81 — OpenGameArt](https://opengameart.org/content/dawnlike-16x16-universal-rogue-like-tileset-v181)
- Bundled `README.txt` (v1.81, in the DawnLikeAtlas clone) — feature list, the CC-BY 4.0 grant, and the Platino term
- [The Moria Manual](https://gmoria.nongnu.org/moria.html) — monster classes & features (gap cross-reference)
- [Moria item spoilers](https://beej.us/moria/mmspoilers/items.html) — Umoria item classes (gap cross-reference)
