# Neomoria — Project Plan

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

> **Status:** Design phase — no code yet. Every core system has a breadth/system pass captured
> in the focused docs ([Immediate next steps](#immediate-next-steps)), and **every formula is now written with a provisional
> constant behind it** ([the numbers pass](#the-numbers-pass--done-on-paper-and-what-genuinely-still-needs-a-build)) —
> what waits on a playable build is the per-class feel pass and the measured constants, not the design. Current state and start-here notes are in [Current state](#current-state--start-here); open questions in [Open questions & deferred work](#open-questions--deferred-work).

> **About this document (maintenance convention).** PLAN.md is the **north star**: it states the
> project's **current intent**, not the history of how decisions were reached — read it as "what is
> true now." **Keep it forward-facing:** no session logs or dated change-history in the docs
> (version control is the record of change). When a decision changes, **edit the statement in
> place** — do *not* append "(was X, now Y)", "(LOCKED &lt;date&gt;)", or "(resolved &lt;date&gt;)"
> asides. Each **topic doc ([Immediate next steps](#immediate-next-steps)) is the single source of truth for its area and should stand on its
> own**; PLAN summarizes and points to them. This convention applies to every doc in `docs/`.

> **House formatting conventions — do not let edits regress these** (they bind every doc in
> `docs/`, including edits made by other agents):
> - **Cross-references are name/anchor links, never numbered.** Point at a section with an anchor
>   link to its **name-slug** — same-doc `(#the-six-stats)` or cross-doc `(STATS.md#the-six-stats)`
>   — not a bare "section N" reference. **Headers carry no leading section numbers**, so the
>   anchors are name-based and survive reordering. If you add or rename a section, update the links
>   that point at it (a repo-wide check that every intra-doc anchor resolves is cheap — run it).
> - **Single source of truth — link, don't re-explain.** State each fact in full only in its owning
>   doc/section; everywhere else, link to it rather than repeating the reasoning. Don't reintroduce
>   the duplicated paragraphs this bible was de-duplicated to remove.
> - **Don't revert settled decisions to older phrasing.** E.g. mobile backgrounding is
>   **pause-only** (not "resume exactly where you were"); stats and resource pools are **emergent**
>   (no "max stats" target, no numeric stat soft-cap). Change a decision by editing the statement in
>   place (per the convention above), not by pasting back the old wording.

> **Three repos, and this is the design one.** The project is split so each repo has one job and its own
> README/agent instructions:
> - **`neomoria-design`** *(this repo)* — the **internal game-design bible** in `docs/`: the evergreen
>   source of truth for how the game works (this doc + the [Immediate next steps](#immediate-next-steps) topic docs; the conventions
>   above govern all of it), plus the DawnLike tileset working space in
>   [`dawnlike/`](DAWNLIKE.md#the-dawnlike-working-space). **No game code lives here.**
> - **`neomoria`** — the **Godot game code**, including the shipping asset location the pack step
>   vendors into ([Art & tileset](#art--tileset), [TECH.md](TECH.md)). Nothing in it is authoritative about design.
> - **The player-facing public wiki** — a getting-started guide, mechanics reference and bestiary,
>   **hosted on the project website and living in its own repo, not here**. It is **derived from** this
>   bible and **not authoritative**: when the two disagree, the bible wins and the wiki is corrected. It
>   is **not yet authored** — a release-phase deliverable ([Roadmap](#roadmap-phased)).
>
> Keep the three from blurring: design decisions land **here** first; the game repo implements them and
> the wiki publishes a player-facing view of them.

---

## Vision

- **Lineage, not replication.** Preserve the tension, build variety, and emergent stories
  of Umoria, and keep recognizable touchstones — but deviate freely on content (bestiary,
  races, classes, equipment) where it makes a better game. Do *not* preserve its 1988 UX,
  and do *not* treat its data tables as a spec.
- **Content is DawnLike-driven.** The tileset's roster ([Art & tileset](#art--tileset)) is the *source* of what exists
  in the game, not a constraint we squeeze Umoria into. We build the bestiary and item set
  from DawnLike's larger palette of sprites; Umoria tells us the *shape and feel*, DawnLike
  tells us the *cast*. The one deliberate must-have homage is the **Balor** as end-boss
  (its numbers are scored — [The Balor](MOBS.md#the-balor-scored-against-all-six-kits); see also
  [Lineage](#lineage--what-we-keep-from-umoria-and-where-we-diverge)).
- **Mobile web is the primary target.** The #1 deliverable is an HTML/WebAssembly build
  that plays well **on a phone** — touch-first, **landscape-first**, in a mobile browser.
  Every design decision is validated on a phone first.
- **Desktop is secondary and droppable.** A native desktop app is a nice-to-have. If
  supporting it meaningfully compromises the mobile-web experience or the schedule, we
  **drop desktop** and ship web-only with mobile support. Desktop must never dictate a
  choice that hurts mobile web. **Drop criterion:** desktop is dropped the moment it
  forces input, layout, or engine code that **diverges from the mobile-web path**.
- **Updated graphics.** Move beyond ASCII to a clean tile-based presentation with an
  optional "classic glyph" mode for purists.
- **Respect the player.** Quality-of-life features (below) remove tedium without removing
  challenge.
- **Cleanly licensed.** Original code under **MIT**; art under permissive terms
  (our tileset is CC-BY, see [Art & tileset](#art--tileset)). Zero GPL contamination. See [Licensing & IP](#licensing--ip-hard-constraints) — a hard constraint,
  not a preference.

### Non-goals (for now)
- Multiplayer / online play.
- Native mobile app stores (iOS/Android app builds). We target the **mobile browser**, not
  the App Store / Play Store — a PWA/installable web app is the mobile story.
- Modding/scripting API for third parties (revisit post-1.0).

---

## Lineage — what we keep from Umoria, and where we diverge

Neomoria reimplements the **feel and structure** of Umoria as understood from public
knowledge, manuals, and gameplay — a clean-room design. We do **not** copy any code, data
tables, or text from GPL-licensed Umoria/Angband sources (see [Licensing & IP](#licensing--ip-hard-constraints)). And, per the vision
above, we are **not** reproducing Umoria's exact content — Umoria is the spine, DawnLike ([Art & tileset](#art--tileset))
is the cast.

> **The divide in one line:** structure, touchstones, and vocabulary are Umoria's; the *systems*
> — stats, saves, combat, items, abilities, progression — are our own, modern designs. Each
> system doc below carries the same message locally (STATS "ground-up overhaul", ABILITIES
> "deliberate turn away", EQUIPMENT "replaces Umoria's egos"); this is the aggregate.

**The spine we keep (recognizable Umoria lineage):**
- Procedurally generated multi-level dungeon; a long, dangerous **descent to a Balor
  end-boss** — the signature homage. *(Its art, name and **numbers** are settled — a DawnLike Demon
  sprite, and **Balor**, a public-domain Irish-myth demon chosen over the trademark-encumbered
  "Balrog" per [Licensing & IP](#licensing--ip-hard-constraints); the fight is scored against all six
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
  mode ([Quality-of-life features](#quality-of-life-features)).

**Where we diverge (deliberately):**
- **Bestiary is DawnLike's, not Umoria's.** We build creatures from DawnLike's larger sprite
  roster and keep the ones that make a good game — not a checklist of Umoria's monsters.
  Umoria-only creatures with no sprite are simply **not** pursued (the Balor end-boss is **no
  exception** — it uses an existing DawnLike **Demon** sprite, [Art & tileset](#art--tileset)). See [DAWNLIKE.md](DAWNLIKE.md).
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
  Umoria/Angband assets. Our primary tileset is DawnLike (CC-BY; see [Art & tileset](#art--tileset)).

---

## Art & tileset

The visual identity — and, importantly, the **content source** — come from a chosen tileset
rather than commissioned-from-scratch art. This is settled:

### Primary tileset — DawnLike (16×16)
- **[DawnLike — 16x16 Universal Rogue-like tileset v1.81](https://opengameart.org/content/dawnlike-16x16-universal-rogue-like-tileset-v181)**
  by **DragonDePlatino** (art) and **DawnBringer** (the 16-color palette it's built on).
- **License: CC-BY 4.0.** Attribution required — we must credit *both* DragonDePlatino and
  DawnBringer. CC-BY is permissive and **compatible with our MIT code** (the art stays
  CC-BY; the code is MIT — see [Licensing & IP](#licensing--ip-hard-constraints)). No share-alike, no GPL entanglement.
- 16×16 pixels, uniform DawnBringer palette → a coherent look for free. Originally
  "DawnHack" for NetHack, so it maps naturally onto roguelike concepts.
- Includes: terrain/floors, walls & dungeon structure, monsters/creatures (with 2-frame
  idle animations), objects/items/weapons, decorative elements & vegetation, and player
  character sprites.

### The tileset is our content source
This is the key planning consequence: **DawnLike's roster drives the content**, rather than
us fitting content to Umoria's list ([Lineage](#lineage--what-we-keep-from-umoria-and-where-we-diverge)). We design the bestiary, items, and terrain from
the sprites the tileset already provides — that's both richer than Umoria and far less work
than commissioning art or forcing Umoria's exact cast. Concretely:
- **Draw the cast from the sheets.** DawnLike's **~630 distinctly-named creature sprites** and ~800
  item sprites (see [DAWNLIKE.md](DAWNLIKE.md)) are the menu we build from; we keep what makes a good
  game and ignore the rest.
- **Art is DawnLike-derived only.** Every sprite is one of: (a) a DawnLike
  sprite **as-is**, (b) a **recolor** — a rewrite of the sprite's palette using only the sixteen
  DawnBringer colours the tileset already uses, not a pick from one of eight tint columns
  ([Design implications](DAWNLIKE.md#design-implications-for-neomoria)) — or (c) a
  **palette-matched edit** of a DawnLike sprite (e.g. a `Dog` row tinted for the missing shock hound). **Never**
  art drawn **from scratch**, and **never** non-DawnLike third-party art. Non-art presence tricks
  (shader/overlay tints, font-glyph overlays) are also fair game. Editing/recolor is an
  **available option, not a commitment** — preferred order is **as-is → recolor → edit**, and most
  gaps never need more than a substitute. We're not obligated to reproduce any Umoria creature
  that lacks a sprite — we just don't include it. **The Balor fits this:** an existing DawnLike
  **Demon** sprite (as-is or recolored), its *presence* a full-screen red tint/shader on approach
  ([The roster](MOBS.md#the-roster-by-dawnlike-family)). *(Recolors/edits are **derivative works**, which **CC-BY 4.0
  expressly permits** with attribution — [Licensing & IP](#licensing--ip-hard-constraints),
  [License](DAWNLIKE.md#license--cc-by-40-corroborated-three-ways).)*
- **"Recolor within the palette" is a checkable claim, not an assurance.** For equipment it is
  enforced by the tooling: a tier recolor rewrites only the PNG's palette chunk, and
  `spritebake.js verify` asserts of every baked sprite that it is still palette-indexed, that every
  palette entry is one of the sixteen, and that its **pixel bytes are byte-identical to the base**
  ([the working space](DAWNLIKE.md#the-dawnlike-working-space)). Hand edits are expressed as
  data — clear this rect, graft that region — so they regenerate and stay reviewable in git rather
  than landing as opaque binaries. That makes the derivative-works position auditable, which is
  exactly what the licence gate above needs.
- The **content-coverage audit** (catalog DawnLike's sprites, assign each a monster/item/tile
  *role* — the sprite sheet proposes, we dispose) is done at the inventory level
  ([DAWNLIKE.md](DAWNLIKE.md)); role-mapping continues as content is finalized, and **equipment's is
  complete** ([Sprite-role map — every slot's art](EQUIPMENT.md#sprite-role-map--every-slots-art)).
- **The equipment material ladders are recolors, not new art.** Gear's five cosmetic tiers per ladder
  come from two 5-step palette ramps (metal, wood) applied to one base sprite per ladder and **baked
  offline** into `dawnlike/generated/` — case (b) above, so the rule holds with no exception. That
  covers head/hands/feet too, which follow the body piece's family and tier rather than needing
  bespoke art ([Sprite-role map — head / hands / feet](EQUIPMENT.md#sprite-role-map--head--hands--feet)).
- **No must-have art gaps.** Anything without a clean sprite is a substitute, recolor, or edit —
  or simply left out (e.g. the Balor is a DawnLike Demon sprite; numbered shop entrances use
  font-digit overlays; distinct traps are `Trap`-sheet recolors). In practice the ladder keeps
  collapsing toward its cheap end: **every one of the 476 bound mobs is as-is**, no recolor and no edit,
  including the shock hound that was expected to need a tint (`Dog_cogdog` exists outright) — so
  authored recolors are an **equipment-only** technique so far
  ([Sprite-role map](MOBS.md#sprite-role-map-tile-bindings)). `CREDITS.md` tracks DawnLike
  attribution **and logs any DawnLike-derived recolors/edits we make** (all kept in the DawnBringer palette).
- 16×16 + a fixed 16-color palette also helps the **mobile-web size budget** ([Technology](#technology)).

### Secondary presentation — ASCII / classic-glyph mode *(secondary goal; visual-only)*
A **display toggle** that swaps the DawnLike tiles for classic ASCII/glyph rendering — **visual-only
(gameplay identical in both modes)**, toggleable anytime from the menu. It's a **secondary-priority
goal** paired with the **Graybeard** difficulty ([Quality-of-life features](#quality-of-life-features)): planned, but an explicit **scope-reduction
lever** — deferrable or cuttable if the schedule needs it, since it's essentially a tileset swap on
top of the same sim. The **dual tile+glyph data record is still authored from day one** regardless
([Sprite-role map](MOBS.md#sprite-role-map-tile-bindings)/[Glyph bindings](MOBS.md#glyph-bindings-the-ascii-half)) — that's cheap and keeps the door open — so demoting the *renderer*
costs nothing later. **The alphabet is already baked**: `glyphbake.js` renders printable ASCII into 94
16×16 tiles off DawnLike's own `SDS_8x8` face ([glyphbake.js](DAWNLIKE.md#the-pack-step--six-sheets-and-an-index)),
which is what reduces "ASCII mode" from a second renderer to a **second atlas** — the toggle picks which
tile an entity draws, and no font, text layout or parallel draw path is involved. **The bindings are done
too**, across all four content domains — creatures ([MOBS.md](MOBS.md#glyph-bindings-the-ascii-half)),
terrain ([DUNGEON.md](DUNGEON.md#glyph-bindings-the-ascii-half)) and items, gear, consumables and the
player ([EQUIPMENT.md](EQUIPMENT.md#glyph-bindings-the-ascii-half)) — with no mark claimed twice. What is
left for Phase 5 is the **toggle and the atlas switch**, which is why this stayed a cheap lever to hold
open rather than a feature to cut. It stays cheap because the architecture separates the deterministic sim from
the presentation layer and every entity carries **both** a tile ref **and** an ASCII glyph+color.
- **Architecture & phasing** (sim/render separation, the dual tile+glyph record, renderer = Phase 5,
  gameplay-parity guarantee) → [Architecture](TECH.md#architecture), [Roadmap](TECH.md#roadmap--the-engineering-spine).
- **The toggle as a setting, accessibility, and phone-legibility** → [Display modes](UI.md#display-modes--tile--classic-glyph), [Accessibility](UI.md#accessibility).

---

## Quality-of-life features

The differentiators from a straight port. The **UI/UX and controls detail now lives in
[UI.md](UI.md)**; this is the summary.

- **Touch-first input** — tap to move & inspect (attacks are armed first), long-press context, swipe or on-screen d-pad;
  keyboard/mouse/gamepad supported where present but never assumed. → [Input model](UI.md#input-model).
- **Smart autopilot** — auto-explore, auto-rest, filtered auto-pickup, corridor-run,
  travel-to-known-location, "disturb on monster" interrupts. On a phone, fewer taps is a core design
  pressure, not just convenience. → [Input model](UI.md#input-model).
- **Run command** — Umoria auto-travel as a touch-load reducer; still **1 tile = 1 turn**, but each
  sprint **costs Stamina** ([Resources](STATS.md#resources--three-first-class-pools)/[Turn economy](STATS.md#turn-economy--1-action--1-turn)). → [Input model](UI.md#input-model).
- **Readable, thumb-reachable UI** — persistent HUD, large touch targets, press-and-hold inspection,
  inventory + item comparison, searchable message log. → [Layout](UI.md#layout), [HUD & screens](UI.md#hud--screens).
- **Two-thumb, 10-button layout** — a **left-thumb cluster of 6** (5 bindable slots + basic-attack;
  the weapon swap is one of the things you can bind, and some slots hold an ability **group** behind a
  long-press picker). Those five are **hotkeys, not a cap** — every ability a class owns is also castable
  from the **ability screen** for the same turn and cost ([HUD & screens](UI.md#hud--screens)) — and a
  **right-thumb 4-way d-pad** with a **run-mode toggle** above it; **bump-to-attack**
  for adjacent foes; directional abilities aim on use via the arrows (no facing, 
  [Targeting, range & line of sight](COMBAT.md#targeting-range--line-of-sight)). → [Layout](UI.md#layout)/[The combat control cluster](UI.md#the-combat-control-cluster) ([ABILITIES.md](ABILITIES.md), [Weapon-set swap](EQUIPMENT.md#weapon-set-swap--a-primary-and-a-backup-set)).
- **Onboarding** — in-game tutorial, contextual help, clear ability/status descriptions; attack
  Umoria's opacity directly. → [Onboarding](UI.md#onboarding).
- **Three difficulty modes — Casual, Hardcore & Graybeard** (chosen at character creation).
  - *Casual* — **no permadeath** (dying **drops the current dive's loot** and returns you to town;
    character, level, and stashed gear kept — [Descent structure](PROGRESSION.md#descent-structure)) and **no attrition clocks**
    (food heals only; light never runs out, a better source just reveals more tiles).
  - *Hardcore* — classic **permadeath** (death ends the run) with the **hunger and light-fuel
    clocks on** (food heals *and* feeds; light burns down and must be refuelled —
    [The clock / descent pressure](PROGRESSION.md#the-clock--descent-pressure), [Food & the hunger clock](CONSUMABLES.md#food--the-hunger-clock-food-flesh)–[Light & vision](CONSUMABLES.md#light--vision-light)). The default and
    the "real" way to play.
  - ***Graybeard*** — the **top, purist tier: everything Hardcore is, *plus* the classic-glyph
    presentation is locked on** ([Art & tileset](#art--tileset) — no toggle back to tiles for the run). **Graybeard inherits
    every Hardcore rule**, so wherever a rule says "Hardcore" it also binds Graybeard; it adds only
    the render lock. Since rendering is **visual-only**, Graybeard is **not mechanically harder**
    than Hardcore — it's the old-school badge (play "as the graybeards did," no tile crutch),
    tracked as its own score/legacy distinction ([Lineage](#lineage--what-we-keep-from-umoria-and-where-we-diverge)). *(Graybeard rides on the ASCII renderer, a
    **secondary goal** ([Art & tileset](#art--tileset)); if that renderer is deferred to reduce scope, Graybeard defers with it.)*
- **Convenience** — monster/item recall, stack management, and a cooldown **town-recall Waystone**
  (no recall scrolls to stock — [Descent structure](PROGRESSION.md#descent-structure)). No separate map screen and no
  consumable hotbar — **zoom-out is the map** and **consumables are used from the inventory menu**
  ([Input model](UI.md#input-model)/[HUD & screens](UI.md#hud--screens)). UI detail → [HUD & screens](UI.md#hud--screens).
- **Accessibility** — scalable UI, colorblind-friendly palettes + secondary cues, classic-glyph
  toggle (visual-only, [Art & tileset](#art--tileset)), screen-reader-friendly text, reduced-motion, and **audio-optional play**
  (fully playable muted; sound is Phase 5 polish). → [Accessibility](UI.md#accessibility).
- **Save ergonomics** — one **checkpoint per character**, written on **level entry**; death
  overwrites it immediately (Hardcore/Graybeard → dead, Casual → town). Cloud-friendly format; seed
  sharing for reproducible runs and daily challenges. Semantics → [Descent structure](PROGRESSION.md#descent-structure);
  storage → [Persistence & save format](TECH.md#persistence--save-format).

---

## Technology

**Godot 4.x** (MIT), **GDScript**-primary, **mobile-web-first** (HTML5/WASM + PWA, landscape-locked).
The full engineering model — engine/language, the deterministic-sim architecture, the rendering &
camera model (integer-scale tiles + clamped pinch-zoom), the mobile-web platform constraints (WASM,
threading, size budget, persistence, mobile gotchas), performance, and the **Phase 0 viability gate**
(does Godot web run acceptably on a real phone — the decision that overrides everything) — is the
authority in **[TECH.md](TECH.md)**. UI/controls that ride on top → [UI.md](UI.md).

---

## Deployment targets

The **web build is the product**; desktop is a droppable bonus export off the same project, and CI
auto-deploys the web target on every tag for **phone** playtesting. The full targets table (mobile
web primary → desktop web → droppable native) and the **desktop drop criterion** are in
**[TECH.md](TECH.md)** [Deployment & CI](TECH.md#deployment--ci).

---

## Roadmap (phased)

**Phase 0 — Foundations & mobile-web viability gate**
- Repo scaffolding, MIT LICENSE, Godot project skeleton, CI exporting the **web build**
  from day one and auto-deploying it for phone testing.
- **Viability gate:** stand up a trivial Godot web build (a movable `@` + touch input) and
  confirm it runs acceptably on a **real phone** (load time, frame rate, touch, audio
  unlock, PWA install). This gate decides whether Godot is the right engine — don't build
  gameplay until it passes. (Full model → [Phase 0 viability gate & open technical questions](TECH.md#phase-0-viability-gate--open-technical-questions).)
- Deterministic RNG + core turn loop (1 action = 1 turn). A player `@` moving via touch on a hand-made
  map, in landscape.

**Phase 1 — Dungeon & movement**
- Procedural dungeon generation (rooms, corridors, stairs; **regenerating** levels, not persistent).
- FOV/lighting, DawnLike tile rendering (camera follows player), auto-explore.
- Content entities carry both a tile reference and an ASCII glyph+color from the start ([Art & tileset](#art--tileset)),
  even though only tiles are rendered yet — keeps the ASCII-toggle door open cheaply.

**Phase 2 — Character & combat**
- Races/classes/stats, XP/leveling, turn-based combat, basic monster AI, death screen.

**Phase 3 — Items & magic**
- Inventory, equipment, item quality×level + identification, potions/scrolls, arcane/divine
  spells, status effects.

**Phase 4 — Town, economy, progression**
- Town level, shops, full descent to the end-boss, win/lose conditions, scoring.

**Phase 5 — QOL & polish**
- The [Quality-of-life features](#quality-of-life-features) feature set in depth, tutorial/onboarding, accessibility, audio, art pass.
- ASCII/classic-glyph renderer ([Art & tileset](#art--tileset)) lands here — a **secondary-priority goal** (with the Graybeard
  difficulty, [Quality-of-life features](#quality-of-life-features)): planned, but the **scope-reduction lever** if the schedule needs it. The dual
  tile+glyph data already exists ([Sprite-role map](MOBS.md#sprite-role-map-tile-bindings)), so it can slip without rework. Architecture →
  [Roadmap](TECH.md#roadmap--the-engineering-spine).

**Phase 6 — Release**
- Balance, playtesting (seed sharing / daily runs help here), packaging, store pages, 1.0.
- Author and publish the **public wiki** (its own repo → project website): a player-facing guide,
  mechanics reference, and bestiary distilled from this bible (see the three-repos note at the top).

*Phases overlap; each ends with something playable **on a phone in the browser**. If a
feature can't be made to work well on mobile web, it's cut or redesigned — not shipped
desktop-only.*

---

## Licensing & IP (hard constraints)

**Goal:** ship **code** under **MIT** with zero GPL contamination; ship **assets** under
permissive terms (MIT / CC0 / CC-BY). Code and art can carry different licenses in the same
repo — that's normal and fine. What matters: nothing copyleft (GPL / CC-BY-SA) touches
either.

> **This repo already does it.** `LICENSE` is **MIT** and covers the design documents, the tools and the
> authored data; everything under `dawnlike/` is **CC-BY 4.0** with credit to DragonDePlatino and
> DawnBringer ([CREDITS.md](../CREDITS.md) carries the per-path table). The one subtlety worth knowing
> before applying the same split to the game repo: **our own derivative sprites cannot be MIT.** A tier
> recolor copies the original pixel data through byte-for-byte, so the file embeds art that is not ours to
> relicense — and MIT would be actively unsafe there, carrying no attribution-to-original-author
> mechanism, so a downstream user could satisfy it in full while breaching CC-BY.

**Background:** Umoria's lineage is GPL-encumbered.
- Umoria **5.6+** is **GPL-3.0-or-later**.
- Umoria **5.5.2 and older** is **GPLv2 + Public Domain** (via the Free Moria project).
- The original Koeneke release used a restrictive non-commercial license.

GPL is copyleft: linking to or deriving from GPL code would force Neomoria to be GPL,
which is incompatible with our MIT goal.

**Rules we follow:**
1. **Clean-room implementation.** No copying, pasting, translating, or "porting" of any
   Umoria/Angband source code. Implement from mechanics knowledge and public documentation
   (manuals, wikis describing *how the game plays*), not from source listings.
2. **No GPL data or text.** Do not transcribe monster/artifact/flavor text, data tables,
   or spell lists out of GPL source trees. Author our own.
3. **What's safe to reuse:** *ideas, mechanics, rules, and game concepts* are not protected
   by copyright — a roguelike with descending dungeons, permadeath, and stat-based combat
   infringes nothing. Generic fantasy nouns (orc, potion, scroll of teleport) are fine.
4. **Assets:** create original art/audio, or use only assets under MIT / CC0 / CC-BY
   (with attribution) / other permissive terms. Track every third-party asset and its
   license in a `CREDITS.md`. **No GPL, no CC-BY-SA** (share-alike is
   copyleft for assets). *(In practice, per [Art & tileset](#art--tileset), we author **no from-scratch sprite art** —
   all sprites are DawnLike-derived; this rule chiefly governs audio and fonts.)*
5. **DawnLike attribution (CC-BY 4.0):** our primary tileset requires crediting **both
   DragonDePlatino and DawnBringer**. Put the attribution in `CREDITS.md`, the in-game
   credits screen, and any distribution page. The DawnLike art remains CC-BY 4.0 — we do
   **not** relicense it as MIT; we bundle it and comply with attribution. Our own sprite additions
   are **DawnLike-derived** recolors/edits ([Art & tileset](#art--tileset)), so they are **derivative works** that stay
   **CC-BY** (crediting DragonDePlatino + DawnBringer) — **not** relicensed MIT. (Only genuinely
   original assets like audio could be MIT/CC0.)
6. **Fonts:** SIL OFL or similar permissive fonts only. (A monospace OFL font is also what
   the optional ASCII mode in [Art & tileset](#art--tileset) would need.)
7. **Dependencies:** vet every Godot addon/library for a permissive license before use.
8. **Naming/branding:** proper nouns (monsters, artifacts, the final boss) must be
   **trademark-safe** — our own coinages, or generic/public-domain terms — never
   trademark-encumbered marks, even where copyright wouldn't apply. This is why we use plain
   **Orc** and **Halfling** (generic), and name the end-boss **Balor** (a public-domain
   Irish-myth demon) rather than the Tolkien-trademarked "Balrog." *(Note: "Moria"/"Neomoria"
   is itself a Tolkien place-name — accepted as the project's load-bearing lineage term; it's
   diluted by real-world and 40-year prior game use (Umoria/gmoria), making it far weaker as a
   mark than pure coinages like "Balrog"/"Hobbit," which we avoid.)*

**When in doubt, reimplement rather than reference.** If a mechanic can only be understood
by reading GPL source, we treat that as a red flag and derive behavior from play/manuals
instead.

---

## Open questions & deferred work

The full inventory of what's *not* settled, grouped by the *kind* of open it is. (Decisions
already made are recorded in the design track, [Immediate next steps](#immediate-next-steps), and the topic docs.)

### Open decisions
**None open.** The decisions that would otherwise live here are settled:
- **A pool IS its stat term — no base, no floor, no per-class rate.** `k · stat`, and nothing else
  ([Resources](STATS.md#resources--three-first-class-pools)). Class identity reaches a pool through the
  [growth matrix](RACES-CLASSES.md#stat-growth--the-matrix) rather than through a rate of its own, which
  is what let `classHP`/`classMP`/`classSP` be deleted outright; gear then tunes the same term to
  roughly two-fifths of an endgame pool. Both alternatives were declined: a per-class rate says the same
  thing twice, and scaling the stat term by level was a bigger change than the calibration it fixed.
- **Mobile background = pause only.** Backgrounding is an in-memory **pause**; a not-running game
  always cold-starts at character select and loads a **fresh** current-depth level — there is **no
  same-layout resume** ([Descent structure](PROGRESSION.md#descent-structure), [Persistence & save format](TECH.md#persistence--save-format) / [Phase 0 viability gate & open technical questions](TECH.md#phase-0-viability-gate--open-technical-questions)). All that remains is a **Phase-0 validation**
  that the pause behaves cleanly ([The one that overrides everything](#the-one-that-overrides-everything)) — a build check, not a decision.

### Undefined gaps — referenced but not yet designed (need a pass, not just a choice)
- **The Balor** — only its **script** is open now. *Locked:* an existing DawnLike **Demon** sprite
  (as-is or recolored; no from-scratch art), a full-screen **red-tint** presence effect on approach,
  **killing it ends the run (victory)**, **no drop** ([Art & tileset](#art--tileset), [The roster](MOBS.md#the-roster-by-dawnlike-family),
  [Depth & bands](PROGRESSION.md#depth--bands-50-levels)), the name, and now the **numbers** — 900 HP,
  17.6 damage, fire-resistant and radiant-vulnerable, scored against all six kits
  ([The Balor](MOBS.md#the-balor-scored-against-all-six-kits)). What is undesigned is the **phases and
  special actions** a Boss carries beyond its statblock ([Archetype behaviours](AI.md#archetype-behaviours)).
- **Audio** — undesigned; deferred to **Phase 5** ([Roadmap](#roadmap-phased)). Design principle: the game is **fully
  playable muted** ([Quality-of-life features](#quality-of-life-features)), so sound is polish, not a requirement. Any audio must be permissively
  licensed ([Licensing & IP](#licensing--ip-hard-constraints)); source TBD.
- **Dungeon generation** — **designed through to the algorithm**: the system in
  [DUNGEON.md](DUNGEON.md) (gen pipeline, three per-biome generator modes, depth-scaled sizing,
  rooms/vaults/rubble, stairs + trap-doors, the connectivity invariant), and the algorithm itself in
  [GENERATION.md](GENERATION.md) (pseudocode per stage, every formula, one per-biome constant table, and
  the town's seeded assembly). **Remaining:** the balance/perf numbers — every constant ships a
  provisional starting value, so what is open is tuning and measurement, not design.
- **Named / Unique items** — the **catalogue is settled**: 43 designs, and the tier's rules
  (**band II and deeper, never band I**, no per-run limit, no lockout, a **0.1 → 0.3 weight** on the one
  quality curve, and **Black-Market-only** in town) are locked
  ([Uniques & named items](EQUIPMENT.md#uniques--named-items)). **Remaining:** the proper names — only the **Magic Lamp**, the light
  slot's Unique, is finished — the 15 weapon Unique sprites, and whether the shield, hands and feet
  slots get Uniques at all ([Deferred / next steps](EQUIPMENT.md#deferred--next-steps) item 3).

### The numbers pass — **done on paper**, and what genuinely still needs a build

**Every formula in the game is written and every constant carries a provisional `†` value.** The rule
[GENERATION.md](GENERATION.md) set — *the formulas are the decision, the constants are scaffolding;
changing a `†` is a balance edit, not a design one* — now governs the whole bible. Nothing here is
blocked on a decision; the Godot work can be Godot work.

| Area | Where | State |
|---|---|---|
| `mlvl(depth)`, XP curve, XP award, pool growth | [scaling spine](PROGRESSION.md#the-scaling-spine--mlvl-and-the-xp-curve) | done |
| Contest, damage pipeline, resist tiers, crit, armor, statuses, detection, scheduler | [RESOLUTION.md](RESOLUTION.md) | done |
| Monster statblocks, archetype multipliers, pack sizes, XP multipliers | [Statblocks](MOBS.md#statblocks--what-an-mlvl-buys) | done |
| Monster behaviour, awareness, pathing, breeding caps | [AI.md](AI.md) | done |
| Quality curve, `iLvl`, stat lines, smart-loot bias, drop volume | [LOOT.md](LOOT.md) | done |
| Weapon dice/accuracy, armor values, shield classes | [weapon](EQUIPMENT.md#the-weapon-table) / [armor](EQUIPMENT.md#the-armor-table) tables | done |
| All 90 ability costs, damage, cooldowns, durations | [Magnitudes](ABILITIES.md#magnitudes--what-every-row-actually-costs-and-does) | done |
| CHR price formula, starting gold, fees, stock, markup | [The price formula](TOWN.md#the-price-formula) | done |
| Hunger, light fuel, radii, potion magnitudes | [The clocks and the magnitudes](CONSUMABLES.md#the-clocks-and-the-magnitudes) | done |
| Race and class budgets | [the matrix](RACES-CLASSES.md#the-raceclass-matrix-rough-values) | asserted |

| The Balor, scored against all six kits | [The Balor](MOBS.md#the-balor-scored-against-all-six-kits) | done |
| Arrow magnitudes, ID-on-drop, the armour defence↔line split | [arrows](EQUIPMENT.md#accessories--light) / [ID](LOOT.md#identification-on-drop) / [split](EQUIPMENT.md#the-defencestat-line-split) | done |
| The tile-scale ladder and the map rung | [The scale ladder](TECH.md#the-scale-ladder--and-the-conflict-that-sets-it) | done |

**What still needs a playable build**, and only these:

- **The per-class *feel* pass.** Moving individual ability rows between tiers once there is something
  to play. The *structural* half is done — [the Balor scoring](MOBS.md#the-balor-scored-against-all-six-kits)
  found and fixed two rows that made three kits auto-attack — but which tier a row settles in is a
  judgement about how a class feels in the hand, and nothing else in the list is
  ([Next steps](ABILITIES.md#next-steps)).
- **Frame rate and load time on a real mid-range phone** — the [Phase 0 gate](#the-one-that-overrides-everything)
  itself, plus `SMOOTH_ITER` against the frame budget
  ([Deferred](GENERATION.md#deferred--what-phase-0-and-the-balance-pass-decide)). Genuinely hardware
  questions. *How many tiles fit* was not one, and is settled.
- **The CHR dump-stat watch is answered on paper and still worth watching in play.** A full descent's
  selling is worth ~5,800g more at CHR 24 than at CHR 9 — about thirteen and a half deep Epic purchases
  ([the dump-stat watch, answered](TOWN.md#the-dump-stat-watch-answered)) — so CHR is not a trap at
  these constants. If the balance pass moves them, that is the figure to re-derive.

*(Day/night is **parked**, not a pending number — [Utilities](TOWN.md#utilities).)*

### Content authoring — breadth done, specifics not
- **Sprite-role map — distributed authoring + a manifest ledger.** Each topic doc **owns** the
  concrete sprite bindings for its category and makes **used-vs-unused legible there** (the design
  source of truth): monsters in [MOBS.md](MOBS.md), items in [EQUIPMENT.md](EQUIPMENT.md),
  terrain/features in [DUNGEON.md](DUNGEON.md) / [DAWNLIKE.md](DAWNLIKE.md) Objects, the player in
  [RACES-CLASSES.md](RACES-CLASSES.md#player-sprite-role-map). Alongside, augment **`manifest.csv`**
  (the git-ignored raw index over all 5,350 named sprites,
  [DAWNLIKE.md](DAWNLIKE.md#the-dawnlike-working-space)) with **`role` / `used` columns** — the
  aggregate, greppable ledger that **reflects** those per-doc bindings (the docs stay authoritative;
  the manifest is the reconciled cross-check, so any sprite resolves to `used-as-<role>` / `unused` /
  `dropped`). What ships is then a **query over `manifest.csv`** (`spritebake.js list`) rather than a folder — the curated sprites
  (including our recolors/edits) that the **shipping sheets are generated from, dropping every unused
  sprite** ([DAWNLIKE.md](DAWNLIKE.md#the-dawnlike-working-space), [TECH.md](TECH.md)). **Done:**
  monster **family** bindings + the player figures + the named **drops**
  (Quylthulg, Harpy; shelved drakes). **Remaining:** per-variant sprite bindings + an explicit
  **unused/dropped delta** in each doc (each category positively lists what it uses *and* what it
  skips), the **`manifest.csv` `role`/`disposition` pass**, and exact **cell
  indices** pinned at the Godot atlas step. *(Items and terrain are today only bound at the
  sheet/class level — the least-pinned categories.)*
- Finalize the **rough** per-race stat mods / per-class growth in the matrix ([The race×class matrix](RACES-CLASSES.md#the-raceclass-matrix-rough-values)).
- **Art is DawnLike-derived** (as-is → recolor → edit; no from-scratch or foreign art — [Art & tileset](#art--tileset)).
  No original-art shopping list: gaps use substitutes, recolors, or palette-matched edits
  (e.g. a recolored `Dog` row = shock hound), plus non-art tricks (font-digit shop numbers, `Trap`
  recolors, shader tints).
- **DawnLike's license is settled — not a gate.** **CC-BY 4.0**, stated identically by the
  OpenGameArt page, the bundled `README.txt` and the DawnLikeAtlas `LICENSE.txt`
  ([License](DAWNLIKE.md#license--cc-by-40-corroborated-three-ways)); the README explicitly permits editing and
  redistribution with attribution, which covers the recolor bake. **No share-alike exposure.** What
  remains is *compliance*, not confirmation: credit DragonDePlatino + DawnBringer in
  `CREDITS.md`, and find a hiding place for the required **Platino** sprite.

### The one that overrides everything
- **Engine viability (highest priority):** does Godot's web export run acceptably on a
  mid-range phone? This is the **Phase 0 viability gate** ([Technology](#technology), [Roadmap](#roadmap-phased)). Not answerable on paper —
  it needs the build. If it fails, revisit the engine (lightweight web/JS engine or a custom
  Canvas/WebGL stack, all MIT-compatible) rather than the target.

> **Priority read:** **A** is resolved (background = pause-only; only a Phase-0 validation
> remains). **B**'s remaining
> design work is the **Unique naming** pass (dungeon generation is designed — DUNGEON.md; the
> per-class ability lock-in is done — ABILITIES.md; the Balor's numbers are scored and only its script
> and audio remain).
> **C**/**D** shouldn't be touched until there's a playable build — chasing them now is guessing.
> **E** gates the engine choice and is answered by starting Phase 0.

---

## Immediate next steps

1. Add `LICENSE` (MIT) and a top-level `README.md`.
2. Add `CREDITS.md` and record the DawnLike CC-BY attribution
   (DragonDePlatino + DawnBringer) — the outstanding **compliance** step before the art ships
   ([Licensing & IP](#licensing--ip-hard-constraints)). *(The sheets are already on disk for design, git-ignored — [Current state](#current-state--start-here).)*
3. **Content-coverage audit — done** ([DAWNLIKE.md](DAWNLIKE.md)): the sheets are on disk
   (`dawnlike/`, git-ignored) and every sprite enumerated, confirming each planned role maps
   to a sprite, recolor, or palette-matched edit — **no from-scratch or foreign art**
   ([Art & tileset](#art--tileset)). The **equipment sprite-role map is now bound** — every weapon slot/variant, armor
   family, head/hands/feet piece and accessory names its sprite and its tier ramp
   ([Sprite-role map — every slot's art](EQUIPMENT.md#sprite-role-map--every-slots-art)). The **tier-recolor bake is complete** —
   `spritebake.js` + `recolor-spec.tsv` generate all **290** outputs, `edits.js` authors the **nine**
   gear and light hand edits they build on, and `verify` passes clean. **Mobs are bound too** — all 15
   creature sheets stamped per sprite — 476 mobs as-is, 49 young stages, 105 excluded with reasons
   ([Sprite-role map](MOBS.md#sprite-role-map-tile-bindings)). **Terrain is bound** — 15 sheets, 1,864 sprites across 224
   families ([The terrain pass](DAWNLIKE.md#the-terrain-pass--families-not-sprites)) — and so are the **player figures**, including
   the Priest, the project's only authored figure and the last drawing task in it
   ([how it is built](RACES-CLASSES.md#the-priest-figure--how-it-is-built)). Ship set: **4,208 files**.
   **The pack step is done** — [`packsheets.js`](DAWNLIKE.md#the-pack-step--six-sheets-and-an-index)
   packs all 4,208 into six sheets (`terrain`/`mobs`/`items`/`effects`/`glyphs`/`gui`, 191 KB of PNG)
   plus `index.json`, the `name → (sheet, cell)` map the game consumes. The UI panel skins are the one
   case where *layout* carries meaning: each skin's nine pieces sit as a contiguous 3×3 block, so the
   48×48 region over it is the nine-patch a Godot `StyleBoxTexture` needs.
   **Remaining:** a review pass over the spec's colour picks, the loot binding pass, the
   composed `TileSet` resource, and vendoring `packed/` into the Godot `assets/` shipping location — the
   last two both wait on a Godot install existing (Phase 0).
4. Create the Godot 4 project skeleton and commit it.
5. Stand up CI that exports the **web build** and auto-deploys it to a static host.
6. **Run the mobile-web viability gate:** a movable, touch-controlled DawnLike `@` in
   landscape, tested on a real phone. This is Phase 0's real goal — prove Godot is viable on
   mobile web before writing gameplay.
7. Implement deterministic RNG + a minimal turn loop.
8. Keep splitting detail into focused docs rather than bloating this plan. *(Design docs — **18**
   (this plan + 17 topic docs): [DAWNLIKE.md](DAWNLIKE.md) tileset inventory, [COMBAT.md](COMBAT.md) shared combat
   vocabulary, [MOBS.md](MOBS.md) monster roster + statblocks and [AI.md](AI.md) monster behaviour,
   [RACES-CLASSES.md](RACES-CLASSES.md) player roster,
   [STATS.md](STATS.md) stats/resources/combat system + [RESOLUTION.md](RESOLUTION.md) the resolution algorithm, [ABILITIES.md](ABILITIES.md)
   class kits & spell lists, [EQUIPMENT.md](EQUIPMENT.md) weapons, armor & the item model
   (quality/level & identification) + [LOOT.md](LOOT.md) the loot-rolling algorithm, [PROGRESSION.md](PROGRESSION.md) depth/descent/leveling,
   [CONSUMABLES.md](CONSUMABLES.md) potions/scrolls/food/light,
   [TOWN.md](TOWN.md) town & shops, [DUNGEON.md](DUNGEON.md) dungeon content +
   [GENERATION.md](GENERATION.md) the generation algorithm,
   [TECH.md](TECH.md) architecture/engineering, [UI.md](UI.md) UI/controls/presentation.)*
9. **Doc hygiene — hold the line, it is already met.** Docs state the current design in place, with
   no dated stamps and no "why we changed it" change-history asides (the maintenance convention at
   the top), and **cross-references are name/anchor-based links** (not section-number refs), so they
   survive a section moving and are click-navigable — headers carry no section numbers. Both are
   cheap to check: grep for `used to` / `no longer` / `previously` / `now the`, and run an anchor
   resolver over every `(#slug)` and `(FILE.md#slug)`. **Remaining:** keep tightening each topic doc
   to **stand on its own** — the one dimension not yet fully there.

**Design track (parallel to build)** — breadth/system passes done; all numbers deferred to a
balance pass. Each links its doc:
- **Combat vocabulary** (damage types, statuses + saves, archetypes, summons) → [COMBAT.md](COMBAT.md)
- **Monsters** → [MOBS.md](MOBS.md) (families, bands; tagged in the COMBAT vocabulary) — every number a
  creature has is `mlvl(depth)` through an [archetype multiplier](MOBS.md#the-archetype-multipliers), so
  no creature carries a hand-authored statline
- **Monster behaviour** — the awareness state machine (dormant → hunting → searching), one shared flow
  field for the whole floor, per-archetype behaviour, and the deliberate near-absence of fleeing
  → [AI.md](AI.md)
- **Races & classes** (5 races × 6 classes, any combo) + rough matrix → [RACES-CLASSES.md](RACES-CLASSES.md)
- **Stats / resources / combat** (6 stats incl. CHR; **each class has a primary + secondary stat**; HP/Mana/Stamina — every class uses all three, each pool = a **per-class growth rate × level + a universal stat term** (HP←CON · MP←INT+WIS/2 · SP←DEX+STR/2); **1 action = 1 turn** and **one attack per turn** — blows/attack-speed retired, multi-turn actions use reload/channel; tempo from Haste/Slow; armor → **Stealth/detection**, Evasion pure DEX) → [STATS.md](STATS.md)
- **Class kits & arcane/divine spells** — **locked in per class**: six self-contained kits, **15 slots
  each** on the even-clvl ladder, **one ability per slot**, every row carrying an explicit **cost + gate**
  (whether **cost or cooldown** is the real limiter is a per-class identity trait, not a global
  default); 0-MP caster basics that **scale late** so the floor never becomes a level-1 relic; a
  **five-button loadout** into which a class may bind the weapon swap or an **ability group** — several
  kit slots sharing one button, where switching costs a **full turn**; a written **exclusivity**
  contract so the six read as six playthroughs; and a **single-player rule** — every class owns a kill
  condition and no ability targets an ally, because there are none → [ABILITIES.md](ABILITIES.md)
- **Weapons & armor** (class primary weapons; wands/staffs as Mage implements; **main-hand/off-hand loadout windows + weapon-set swap**; **one attack/turn** with an **accuracy↔variance** spread per category; **ranged = bow (1/turn) / crossbow (fire-now, reload-next), firing is free — no ammo**; **thrown = non-consumable 2H set**; **Arrows = off-hand gear item, 6 physical effects**; **5 armor families** cloth→plate (the mechanical windows) with **cosmetic material tiers**; **shields = 3 weight classes** leather/wooden/metal, riding the same carry→Slowed and stealth axis as the body slot; mining cut to aesthetic) → [EQUIPMENT.md](EQUIPMENT.md)
- **Depth / descent / leveling** (50 floors, regenerating, clvl 30 decoupled, combat-stats-from-gear, Casual/Hardcore, per-level checkpoint saves) → [PROGRESSION.md](PROGRESSION.md)
- **Item quality × level + identification** (items carry **attack/armor/stats only** — no affixes/brands/resists; **6 quality tiers Common→Unique** with the **curse as an orthogonal flag over all of them**, iLvl 1–30; gear rolls a **primary + secondary(class secondary or CON) stat line**; **smart loot** biases rolls to your class; **material tiers are cosmetic** and now **sprite-bound**, with wand/tome/ring/amulet as **no-tier randomized-appearance** slots and **arrows no-tier *and* not randomized** (their icon's one axis is spent telling six effects apart); **every tier including Unique rolls off one weighted quality curve** — no side-channel chance, no hand-placement — where **Legendary and Unique are depth-gated out of band I** and Unique runs a 0.1 → 0.3 weight thereafter, with **no per-run limit and no lockout**; the family sets the armor window + body-armor's stat pool) → [Material tiers](EQUIPMENT.md#material-tiers--cosmetic-sprite-ladders)–[Gear identification](EQUIPMENT.md#gear-identification)
- **Consumables** (potions/scrolls/food/light/**keys**/the **Waystone** — **exactly two item categories**,
  split **equip vs use**, so treasure is **gold on pickup**, never an item; **no consumable ammo**; the
  light slot is one ladder by fuel: consumable torch → five refillable lantern tiers → the **Magic Lamp
  as the slot's Unique**, which never needs filling; a **one-shot Key** is the third way through any
  lock — door or chest — **stockpiled and spent where you choose**, the one item gold cannot buy, and
  what keeps a caster from being walled out of a vault) → [CONSUMABLES.md](CONSUMABLES.md)
- **Town & shops** (**5 shops + Home**; randomized+restocked+depth-scaled stock; **no ordinary shop ever stocks a Unique — the Black Market alone can roll one, at very low odds**, which is CHR's endgame payoff; CHR economy; ID altar / uncurse / **Forge** / **stash** / **bed**; day/night parked) → [TOWN.md](TOWN.md)
- **The curse** (a flat 15% flag riding *any* quality — locks the slot and delivers 75% until cured; the cure restores the item completely, so it costs gold and tempo, never the item) → [The curse](EQUIPMENT.md#the-curse--a-flag-on-any-item)
- **Dungeon generation** — biomes + **layout system designed** (pipeline, per-biome generators,
  depth-scaled sizing, stairs, vaults, connectivity) → [DUNGEON.md](DUNGEON.md)
- **The generation algorithm** — pipeline pseudocode, a formula per stage, one per-biome constant table
  covering every biome and sub-biome, and the town's **seed-assembled** DL0; constants provisional,
  Phase-0-measured → [GENERATION.md](GENERATION.md)

**Next:** the last of the [Open questions & deferred work](#open-questions--deferred-work)-B design work — the **Unique naming** pass.
(*Dungeon generation*, *the curse*, *town/shops*, *summons/companions*, and the *per-class ability
lock-in* are **done**.) Then the balance pass (all numbers, once there's a playable
build) — and the Phase 0 build itself.

---

## Current state — start here

- **Design maturity:** every core system has a **breadth/system** pass — the [Immediate next steps](#immediate-next-steps) topic docs are the
  source of truth. All *numbers* (formula constants, drop weights, balance) are deferred to a
  **balance pass** that needs a playable build.
- **Repo state:** this repo is the design bible (`docs/`) plus the tileset working space (`dawnlike/`) —
  **no game code here**, that is the `neomoria` repo, which has none yet either. Nothing is committed in
  either (git is the user's to run).
- **All the art is committed, so the repo can be passed along.** `dawnlike/named/` (**5,350 upstream
  sprites**, pixel-for-pixel as drawn — only the filenames are ours), `dawnlike/font/` (the two `SDS`
  bitmap faces) and `dawnlike/generated/` (our **419 authored sprites** — 290 tier recolors, 4 status-hex
  recolors, 94 ASCII glyph
  tiles, 31 hand edits) are **all in git**, ~1.1 MB total. Everything under `dawnlike/` is **CC-BY 4.0**:
  upstream by DragonDePlatino and DawnBringer, our derivatives on the same terms, so anyone can clone and
  reuse the art with attribution ([CREDITS.md](../CREDITS.md)). **Nothing in CC-BY obliges publishing
  derivatives** — we do it because passing the art along is a goal. The cost is that a committed copy of
  derived art can go stale, which `tools/check-generated.js` catches by re-running the authoring chain and
  failing if any output moved. Only the throwaway review renders are git-ignored. The
  **4,208 files** the game ships are resolved from those directories by `manifest.csv`, never copied into a third.
  `named/` and `generated/` are the **decision-making reference**; **`packed/` is the shipping asset
  form** — six sheets plus `index.json`, produced by
  [`packsheets.js`](DAWNLIKE.md#the-pack-step--six-sheets-and-an-index) and guarded by
  `tools/check-packed.js`. **Copying `packed/` into the Godot project's `assets/tilesets/dawnlike/`**
  ([TECH.md](TECH.md)) is what remains, and it is a Phase 0 task only because there is no Godot project
  yet; the **CC-BY 4.0 attribution** — all three elements: credit
  **DragonDePlatino + DawnBringer**, link the licence, and state that changes were made — plus the
  **"Platino" easter-egg** obligation land with it. Attribution for *this repo* is already discharged in
  [CREDITS.md](../CREDITS.md), which it had to be the moment the repo started redistributing the art, and
  the game repo's own `CREDITS.md` is written ahead of the art's arrival there. Sprite-role **cell indices
  no longer need pinning by hand** — `packed/index.json` maps every one of the 4,208 names to its
  `(sheet, cell)`, and its `panels` section the ten UI nine-patch blocks, which is precisely what the
  Godot atlas and Theme steps needed
  ([player sprite-role map](RACES-CLASSES.md#player-sprite-role-map), [MOBS.md](MOBS.md) sheet
  bindings).
- **Open questions** live in **[Open questions & deferred work](#open-questions--deferred-work)** — start there.
- **Recommended next move:** the last [Open questions & deferred work](#open-questions--deferred-work)-B design pass — **Unique naming** — or the
  **loot binding pass**, now the only art decision of any size left. The **effects** and **interface**
  passes are both done and packed. Effects ([VFX sprite-role map](COMBAT.md#vfx-sprite-role-map)) bound the 154
  `Effect0/1` sprites to **damage types and delivery shapes** rather than to spells, so the ability
  roster it was waiting on turns out not to be something it has to encode — a kit row moving at the
  balance pass costs no art. The interface pass ([GUI sprite-role map](UI.md#gui-sprite-role-map)) then bound the
  241 `GUI`/`Icons` sprites — 135 bound, 106 excluded — and added the sixth packed sheet. It turns on
  one mechanical fact rather than a taste call: **opaque means background, transparent means overlay**,
  read from `tRNS`.
  - It also **closed the parity question effects left behind** — *how a monster's status reads in
    classic-glyph mode* — and closed reduced-motion with it, since both wanted the same answer. The
    rule: glyph mode may lose the *glance*, never the *fact*. Tapping any creature opens its
    [examine](UI.md#examine--one-screen-both-modes) entry in either mode, and that screen is static, so it serves
    reduced-motion unchanged. Render-mode parity is now stated as **obtainable in both modes, not
    glanceable in both** ([Design principles](UI.md#design-principles)).
  - **The screen inventory shrank while this landed** — 12 menus to 11. Victory and death became one
    outcome-parameterized `run_end_screen` (which also stopped Casual's non-terminal death being shown
    a run-over summary), the stash became a persistent **container** rather than a screen of its own,
    `recall_screen` was renamed `examine_screen` to stop colliding with the Waystone's town recall, the
    tutorial overlay is deferred, and the **ability screen** — load-bearing in six docs and absent from
    the file tree — was added ([Project layout](TECH.md#project-layout)).
  > **Phase 0 has a hard prerequisite that is not a design task: a Godot install and a real phone.**
  > Its deliverable is a movable `@` running acceptably on that phone, and its scaffold — `project.godot`,
  > `export_presets.cfg`, the web/PWA shell, CI — is version-specific configuration that cannot be
  > validated without one. Both `LICENSE` and `CREDITS.md` are written in the game repo already, and
  > `packed/` is ready to vendor, so the parts of Phase 0 that do not need an editor are done. Start the
  > rest when there is a machine to start it on.

---

## References
- [DawnLike — 16x16 Universal Rogue-like tileset v1.81 (CC-BY 4.0)](https://opengameart.org/content/dawnlike-16x16-universal-rogue-like-tileset-v181)
- [About Umoria](https://umoria.org/about/)
- [A History of Moria](https://umoria.org/history/)
- [Umoria source (dungeons-of-moria)](https://github.com/dungeons-of-moria/umoria)
- [Umoria on Libregamewiki](https://libregamewiki.org/Umoria)
- [Moria (1983 video game) — Wikipedia](https://en.wikipedia.org/wiki/Moria_(1983_video_game))
