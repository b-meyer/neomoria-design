# Neomoria — Vision & Lineage

What Neomoria is, what it is deliberately not, and what it keeps from Umoria. This doc is the
**north star**: the project's standing intent, stable across the whole build. The build sequence that
serves it is [PLAN.md](PLAN.md); each system's detail is its own topic doc.

A modern, MIT-licensed roguelike built on **its own systems**, in the **Umoria tradition** (the
classic 1980s roguelike, itself a descendant of *Moria*), built in **Godot 4**. Neomoria keeps
Umoria's **structure, touchstones, and vocabulary** — procedurally generated dungeons, a
persistent hero, permadeath, the deep descent toward a Balor — but **replaces its mechanics
wholesale**: the stats, saves, combat, items, abilities, and progression are original, modern
designs, not ports of Moria's tables.

**This is not a faithful 1:1 clone.** We want *obvious lineage* to Umoria — the structure,
feel, and touchstones a Moria player will recognize — but we are **not** bound to reproduce
its exact bestiary, races, classes, or item tables. Where our chosen tileset (DawnLike)
offers a richer, more varied roster than Umoria had, **we use it**: driving content from
DawnLike's larger set is both better and less work than forcing the data back into Umoria's
1988 shape. Umoria is the inspiration and the spine, not the spec.

---

## Three repos, and this is the design one

The project is split so each repo has one job and its own README/agent instructions:

- **`neomoria-design`** *(this repo)* — the **internal game-design bible** in `docs/`: the evergreen
  source of truth for how the game works, plus the DawnLike tileset working space in
  [`dawnlike/`](DAWNLIKE.md#the-dawnlike-working-space). **No game code lives here.**
- **`neomoria`** — the **Godot game code**, including the shipping asset location the pack step
  vendors into ([TECH.md](TECH.md)). Nothing in it is authoritative about design.
- **The player-facing public wiki** — a getting-started guide, mechanics reference and bestiary,
  **hosted on the project website and living in its own repo, not here**. It is **derived from** this
  bible and **not authoritative**: when the two disagree, the bible wins and the wiki is corrected. It
  is **not yet authored** — a release deliverable ([Phase 3](PLAN.md#phase-3--scale-out-and-ship)).

Keep the three from blurring: design decisions land **here** first; the game repo implements them and
the wiki publishes a player-facing view of them.

---

## Vision

- **Lineage, not replication.** Preserve the tension, build variety, and emergent stories
  of Umoria, and keep recognizable touchstones — but deviate freely on content (bestiary,
  races, classes, equipment) where it makes a better game. Do *not* preserve its 1988 UX,
  and do *not* treat its data tables as a spec.
- **Content is DawnLike-driven.** The tileset's roster is the *source* of what exists in the game,
  not a constraint we squeeze Umoria into. We build the bestiary and item set from DawnLike's larger
  palette of sprites; Umoria tells us the *shape and feel*, DawnLike tells us the *cast*
  ([DAWNLIKE.md](DAWNLIKE.md), [Art — DawnLike-derived only](DAWNLIKE.md#art--dawnlike-derived-only)).
  The one deliberate must-have homage is the **Balor** as end-boss (its numbers are scored —
  [The Balor](MOBS.md#the-balor-scored-against-all-six-kits); see also
  [Lineage](#lineage--what-we-keep-from-umoria-and-where-we-diverge)).
- **Mobile web is the primary target.** The #1 deliverable is an HTML/WebAssembly build
  that plays well **on a phone** — touch-first, **landscape-first**, in a mobile browser.
  Every design decision is validated on a phone first.
- **Desktop is secondary and droppable.** A native desktop app is a nice-to-have. If
  supporting it meaningfully compromises the mobile-web experience or the schedule, we
  **drop desktop** and ship web-only with mobile support. Desktop must never dictate a
  choice that hurts mobile web. **Drop criterion:** desktop is dropped the moment it
  forces input, layout, or engine code that **diverges from the mobile-web path**
  ([Deployment & CI](TECH.md#deployment--ci)).
- **Updated graphics.** Move beyond ASCII to a clean tile-based presentation with an
  optional "classic glyph" mode for purists ([Display modes](UI.md#display-modes--tile--classic-glyph)).
- **Respect the player.** Quality-of-life features remove tedium without removing challenge — the
  feature set is [UI.md](UI.md#the-quality-of-life-set--what-separates-this-from-a-port).
- **Cleanly licensed.** Original code under **MIT**; art under permissive terms (our tileset is
  CC-BY). Zero GPL contamination. See [LICENSING.md](LICENSING.md) — a hard constraint, not a
  preference.

### Non-goals (for now)
- Multiplayer / online play.
- Native mobile app stores (iOS/Android app builds). We target the **mobile browser**, not
  the App Store / Play Store — a PWA/installable web app is the mobile story.
- Modding/scripting API for third parties (revisit post-1.0).

---

## Lineage — what we keep from Umoria, and where we diverge

Neomoria reimplements the **feel and structure** of Umoria as understood from public
knowledge, manuals, and gameplay — a clean-room design. We do **not** copy any code, data
tables, or text from GPL-licensed Umoria/Angband sources (see [LICENSING.md](LICENSING.md)). And, per
the vision above, we are **not** reproducing Umoria's exact content — Umoria is the spine, DawnLike
([DAWNLIKE.md](DAWNLIKE.md)) is the cast.

> **The divide in one line:** structure, touchstones, and vocabulary are Umoria's; the *systems*
> — stats, saves, combat, items, abilities, progression — are our own, modern designs. Each
> system doc carries the same message locally (STATS "ground-up overhaul", ABILITIES
> "deliberate turn away", EQUIPMENT "replaces Umoria's egos"); this is the aggregate.

**The spine we keep (recognizable Umoria lineage):**
- Procedurally generated multi-level dungeon; a long, dangerous **descent to a Balor
  end-boss** — the signature homage. *(Its art, name and **numbers** are settled — a DawnLike Demon
  sprite, and **Balor**, a public-domain Irish-myth demon chosen over the trademark-encumbered
  "Balrog" per [LICENSING.md](LICENSING.md); the fight is scored against all six
  kits in [The Balor](MOBS.md#the-balor-scored-against-all-six-kits). Only its **script** is open.)*
- A classic character model: races, classes, core stats, experience/leveling, and the
  town/dungeon loop — **deviating** from Umoria's set (see
  [RACES-CLASSES.md](RACES-CLASSES.md) / [STATS.md](STATS.md)).
- Turn-based movement and combat on a grid; a simple **1-action-per-turn** loop — **one attack per
  turn, no blows/attack-speed** (no variable energy/speed race — tempo comes from Haste/Slow
  effects, [Turn economy](STATS.md#turn-economy--1-action--1-turn)).
- The item pillars: weapons, armor, potions, scrolls, rings, amulets, caster implements
  (wand/staff/tome); item identification; the curse flag.
- Spellcasting (arcane/divine), status effects, resistances (from race + temporary effects —
  potions/spells — not gear).
- Shops/town level for buying and selling.
- Permadeath with score/legacy tracking — the **Hardcore** default; **Casual** is the lenient
  mode ([Difficulty modes](PROGRESSION.md#difficulty-modes--casual-hardcore--graybeard)).

**Where we diverge (deliberately):**
- **Bestiary is DawnLike's, not Umoria's.** We build creatures from DawnLike's larger sprite
  roster and keep the ones that make a good game — not a checklist of Umoria's monsters.
  Umoria-only creatures with no sprite are simply **not** pursued (the Balor end-boss is **no
  exception** — it uses an existing DawnLike **Demon** sprite). See [DAWNLIKE.md](DAWNLIKE.md).
- **Races / classes / equipment reworked:** 5 races (Human / Elf / Halfling / Dwarf /
  Orc) × 6 classes, any combination; 6 stats (Charisma = creation-only economy stat); modern quality×level gear.
  See [RACES-CLASSES.md](RACES-CLASSES.md), [STATS.md](STATS.md), [EQUIPMENT.md](EQUIPMENT.md).

**Always original / never from GPL sources:**
- All monster names, descriptions, artifact names, and flavor text — **original writing**.
  (Generic real-world/mythological creatures like "orc" or "kobold" are fine; verbatim
  Umoria/Angband description text is not.)
- All data tables (monster stats, drop tables, spell lists) — **our own balance pass**,
  not transcribed from GPL sources.
- All art, audio, and fonts — **permissively licensed**, never taken from GPL
  Umoria/Angband assets. Our primary tileset is DawnLike (CC-BY; [DAWNLIKE.md](DAWNLIKE.md)).

---

## The bible — one doc per area

Each topic doc is the **single source of truth for its area** and stands on its own; this doc and
[PLAN.md](PLAN.md) point at them and never restate them.

- [DAWNLIKE.md](DAWNLIKE.md) — tileset inventory, the art policy, and the `dawnlike/` working space
- [COMBAT.md](COMBAT.md) — the shared combat vocabulary (damage types, statuses, archetypes)
- [MOBS.md](MOBS.md) — monster roster and statblocks · [AI.md](AI.md) — monster behaviour
- [RACES-CLASSES.md](RACES-CLASSES.md) — the player roster and the stat growth matrix
- [STATS.md](STATS.md) — stats, resources, the combat system · [RESOLUTION.md](RESOLUTION.md) — the resolution algorithm
- [ABILITIES.md](ABILITIES.md) — the six class kits and their spell lists
- [EQUIPMENT.md](EQUIPMENT.md) — weapons, armor, the item model · [LOOT.md](LOOT.md) — the loot-rolling algorithm
- [PROGRESSION.md](PROGRESSION.md) — depth, descent, leveling, the difficulty modes
- [CONSUMABLES.md](CONSUMABLES.md) — potions, scrolls, food, light, keys
- [TOWN.md](TOWN.md) — the town and its shops
- [DUNGEON.md](DUNGEON.md) — what a floor *is* · [GENERATION.md](GENERATION.md) — how one is *built*
- [TECH.md](TECH.md) — architecture and engineering · [GODOT.md](GODOT.md) — the Godot 4 engine reference
- [UI.md](UI.md) — UI, controls, presentation
- [LICENSING.md](LICENSING.md) — the licensing and IP constraints

---

## References
- [DawnLike — 16x16 Universal Rogue-like tileset v1.81 (CC-BY 4.0)](https://opengameart.org/content/dawnlike-16x16-universal-rogue-like-tileset-v181)
- [About Umoria](https://umoria.org/about/)
- [A History of Moria](https://umoria.org/history/)
- [Umoria source (dungeons-of-moria)](https://github.com/dungeons-of-moria/umoria)
- [Umoria on Libregamewiki](https://libregamewiki.org/Umoria)
- [Moria (1983 video game) — Wikipedia](https://en.wikipedia.org/wiki/Moria_(1983_video_game))
