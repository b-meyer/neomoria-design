# Neomoria — Technical Architecture

The engineering authority for Neomoria: engine, language, architecture, rendering, the mobile-web
platform constraints, persistence, deployment, and the make-or-break viability gate. It owns the
*how it's built* layer — including the architecture half of the
[classic-glyph toggle](UI.md#display-modes--tile--classic-glyph), which is a sim/render separation
question rather than an art or UI one. What gets built in which order is
[PLAN.md](PLAN.md); what the player sees and touches is [UI.md](UI.md); **how Godot itself is used —
the pinned version, the API surface, the project settings, the export preset and the idioms — is
[GODOT.md](GODOT.md)**, and this doc stays engine-agnostic wherever it can.

> **Status:** Design phase — **no code yet.** Everything here is *pre-build intent*: the decisions
> we're committing to before Phase 0, not descriptions of shipped systems. The one technical fact
> that overrides all the others — *does Godot web run acceptably on a real phone?* — is unproven
> until the **Phase 0 viability gate** ([Phase 0 viability gate & open technical questions](#phase-0-viability-gate--open-technical-questions)). If that gate fails, several choices below are revisited.
> All *numbers* (memory budgets, size targets, frame targets) are balance/measurement placeholders.

---

## Engine & language

### Engine — Godot 4.x
- Free, **MIT-licensed** engine → no license friction, and its permissive license aligns with ours
  ([Licensing & IP](LICENSING.md)). **The version is pinned, not "4.x"** — which release, and the rule
  for moving off it, are [GODOT.md](GODOT.md#the-version--godot-47x)'s.
- **HTML5/WebAssembly export** is the target that matters most; desktop export
  (Windows/macOS/Linux) comes free from the same project if we keep it.
- Good 2D tooling (TileMap, TileSet, atlases) for a tile-based roguelike.
- **Caveat to validate early:** Godot Web export on **mobile browsers** is the riskiest technical
  assumption in this plan. Godot's HTML5 build historically targets desktop browsers well but is
  weaker on mobile Safari/Chrome (WASM memory limits, audio unlock, touch/viewport quirks,
  load-time size). Phase 0 must prove a trivial Godot web build runs acceptably on a real phone
  **before** we commit further ([Phase 0 viability gate & open technical questions](#phase-0-viability-gate--open-technical-questions)). If it can't, revisit the engine rather than the target.

### Language
- **GDScript** for everything — gameplay, UI, and the editor-side tools. Fastest iteration, no
  native-compile step, and the only language the web target supports at all.
- **C# is not available, and this is not a preference.** Godot 4 cannot export C# to the web; .NET and
  the engine both require the WebAssembly main module. The web build **is** the product
  ([Deployment & CI](#deployment--ci)), so C# is off the table for every path — including one that would
  run only on desktop, which would fork the codebase along the seam
  [VISION.md](VISION.md#vision) forbids.
- Reserve **GDExtension (C++/Rust)** for a hot path that measurement proves needs it, and only after the
  cheaper steps ([GODOT.md](GODOT.md#language--gdscript-and-the-escape-hatch-is-not-c)). On web it needs
  `Extension Support` enabled and a thread-mode-matched build, so it is not a drop-in.

---

## Architecture

The load-bearing, largely **engine-agnostic** principles — they survive even if the engine is
swapped after the viability gate, so they sit above the Godot/mobile specifics.

- **Deterministic core sim, separated from rendering/input.** The rules engine takes a **seed** and
  a **stream of commands** and produces state. This keeps logic testable, enables **seed sharing**
  (reproducible runs / daily challenges), and keeps desktop/web behavior identical.
- **Data-driven content.** Monsters, items, spells, and dungeon themes are defined in Godot
  resources / JSON that we author ourselves — content is **data, not hardcoded**. This is also what
  lets per-game randomization work cleanly (e.g. **randomized potion colors per game**, drawn from
  the many-color DawnLike `Potion` sheet — [CONSUMABLES.md](CONSUMABLES.md)).
- **The dual tile+glyph record — the architecture rule that makes ASCII cheap.** Every content
  entity carries **both** a tile reference **and** an ASCII glyph + palette color. The sim never
  knows which renderer is active; the classic-glyph toggle is just "draw a glyph instead of a sprite
  at the same grid cell." Authored **from day one**, and now **complete across all four content domains**:
  creatures ([tile](MOBS.md#sprite-role-map-tile-bindings) / [glyph](MOBS.md#glyph-bindings-the-ascii-half)),
  terrain ([glyph](DUNGEON.md#glyph-bindings-the-ascii-half)), and items, gear and consumables
  ([tile](EQUIPMENT.md#sprite-role-map--every-slots-art) / [glyph](EQUIPMENT.md#glyph-bindings-the-ascii-half)),
  which also covers the player. Creatures own the 52 letters and symbols went to terrain and items, so the
  only mark shared between domains is `&` — containers and interactive fixtures, deliberately merged.
  > **The glyph half is baked as tiles, which is what makes "a Phase 3 renderer" an overstatement.**
  > `glyphbake.js` renders printable ASCII into 94 16×16 indexed tiles from DawnLike's `SDS_8x8` face
  > ([glyphbake.js](DAWNLIKE.md#the-pack-step--six-sheets-and-an-index)). A glyph is therefore
  > a **tile reference like any other**, so the toggle swaps which atlas an entity draws from — there is
  > no font resource, no glyph metrics, no text layout and no second draw path to build. Colour is a
  > runtime tint over white ink, so the palette half of the scheme costs no art either. What is left for
  > Phase 3b is the toggle and the atlas switch, not a renderer.
- **Presentation layer** (tiles, HUD, audio) subscribes to sim events and is **swappable** between
  tile mode and classic-glyph mode. Because the render mode can't affect outcomes, ASCII is
  **visual-only** — the gameplay-parity guarantee ([Display modes](UI.md#display-modes--tile--classic-glyph)) is an
  architectural consequence of this separation, not a feature bolted on. What the separation
  guarantees is that every fact is **obtainable** in both modes, not that it is equally *glanceable*:
  a tile can carry an overlay a glyph cell has no room for, and the examine screen is the floor under
  both ([Design principles](UI.md#design-principles)). A fact reachable in only one mode is still a bug.
- **The physical expression of this separation is the [project layout](#project-layout).** `sim/` is
  the deterministic core tree; `presentation/`, `input/`, and `ui/` are the swappable outer layers.
  The one-directional dependency rule that enforces it lives in
  [Coding conventions & the sim boundary](#coding-conventions--the-sim-boundary).

---

## The balance harness

`tools/balance/` is an **executable mirror of the math docs** — the numbers-pass counterpart of what
`dawnlike/scenes.js` is to the generation pipeline ([Plumbing](DAWNLIKE.md#plumbing)). It is a **tool,
not game code**: the no-game-code rule governs Godot scenes and scripts, and nothing here imports an
engine.

It exists because the deferred numbers split cleanly in two, and only one half needs a build. *Does a
fireball feel good* needs play. *Does the XP table reach clvl 30 where the band anchors say it does*,
*do the two stated pool orderings actually hold once gear lands* — those are arithmetic, and arithmetic
can be settled before Godot exists. Running it is how the [scaling spine](PROGRESSION.md#the-scaling-spine--mlvl-and-the-xp-curve)
gets to state a constant and have it stay true.

```bash
node tools/balance/reports.js            # every report and every assertion
node tools/balance/reports.js mlvl       # one report — mlvl · xp · pools · resolution · statblock ·
                                         #   balor · viewport · ai · equipment · loot · abilities ·
                                         #   economy · classes · biomes
node tools/balance/page.js               # the same run as a page: tools/balance.html
```

Four things about it are worth knowing before trusting or changing it:

- **The docs are authoritative; this is a second implementation.** Same drift risk `review.js` carries
  and the same justification — it is the only *executable* check on the math, and it has already caught
  errors in the docs that prose review did not. When the two disagree, the doc is right and the harness
  is the bug — *except* where the harness is what proved the doc wrong, which is the case it is for.
- **A failing assertion is a finding, not a crash.** The harness asserts things the design docs *claim*
  — the band anchors, the target pool orderings, the legality of a 90-point roll. A failure means a doc
  says something the arithmetic does not support, and the fix is upstream in the doc.
- **It covers the whole bible** — the scaling spine, resolution, statblocks, the Balor fight, the
  viewport, monster AI, equipment, loot, ability magnitudes, the economy and the roster budgets — and
  `page.js` renders that same run as `tools/balance.html`, a throwaway viewer gitignored exactly like
  `dawnlike/review.html`. The page re-implements no assertion: `reports.js` records each as it runs, so
  the two cannot disagree.
- **Two reports score things against each other rather than against their own doc**, and they are the
  ones that answer *is anything mis-tuned*: `classes` runs all six kits through the same fights, and
  `biomes` joins DUNGEON.md's placements to MOBS.md's archetypes so a stretch of the descent can be
  scored as a player meets it. Both run on `encounter.js`, a generalisation of the Balor simulator to
  any class, race, creature and pack size. **Its modelling assumptions are printed at the top of the
  `classes` report** rather than buried, because a comparison is only as good as what it left out —
  statuses are not simulated at all, which under-rates the three Utility classes.

### What it cannot answer

**It is a consistency checker for this bible, not a playtest.** It can tell you the Paladin's Defense 5
does not pay out. It cannot tell you whether the Paladin is fun, and the difference is not a matter of
adding more terms.

- **It is reliable on closed-form arithmetic over authored tables** — does a budget sum, does a measured
  ordering match the one a doc states, does every ability row resolve to something the system can see,
  and *did a change move a number it should not have*. That last one is the quietly valuable job: it is
  what lets a constant move by an order of magnitude with proof that nothing downstream drifted.
- **It is unreliable the moment the answer depends on what a player chooses to do.** Retreat, kiting,
  breaking contact and re-stealthing, picking your ground, deciding a fight is not worth taking — none
  of it is modelled, and it is most of what skilled play *is*. Findings that lean on those are ceilings
  and floors, never estimates.
- **It answers descriptive questions well and prescriptive ones badly, and this is the trap.** *"What
  does this cost?"* is sound. *"What is the optimal X?"* is not: a static optimum over a monotone cost
  lands at an extreme **by construction**, so the answer will be the smallest or largest value offered
  whatever the design does. Treat a corner solution as a null result, not a finding — three separate
  ones were reported and retracted before that was written down.
- **A yardstick is not a population.** Scoring a class against a convenient reference block rather than
  against the creatures actually placed at that depth has produced a wrong answer twice, in different
  systems. If a measure needs an opponent, it should draw one from the roster that owns the depth.

---

## Rendering & camera

- **Tile rendering & zoom.** Tiles render at **integer scale** for crisp
  pixel art (native 16px is too small to read or tap on a phone), with a **follow-camera** showing
  a windowed view of the level (player centred, not the whole floor). **Player pinch-zoom** is
  enabled and **clamped** to a sane range: the zoom is a continuous **float during the pinch
  gesture**, then **snaps to the nearest integer scale on release**, so the game always *sits* at a
  crisp 2×/3×/4× — smooth gesture, pixel-perfect at rest. FOV/fog hides unexplored tiles, so zooming
  out isn't a scouting cheat. *(The pinch **gesture** as a control is documented in
  [Display modes](UI.md#display-modes--tile--classic-glyph); this section owns the rendering model.)*
  - **Zoom-out doubles as the map.** There is **no minimap or separate map screen** (
    [HUD & screens](UI.md#hud--screens)); pinching *out* to a level-overview view is the map (FOV/fog-bounded, so still not a cheat).

### The scale ladder — and the conflict that sets it

**How many tiles fit on a screen is division, not measurement**, and dividing it catches a conflict
between three separately-reasonable decisions: **integer-scale rendering**, **zoom-out-is-the-map**, and
a **96×64 floor cap** ([Stage 2](GENERATION.md#stage-2--floor-size)). At a play area of ~98% × 78% of a
landscape viewport, after the HUD and thumb clusters ([Layout](UI.md#layout)):

| Screen | 0.25× | 0.5× | 1× | 2× | 3× | 4× |
|---|:--:|:--:|:--:|:--:|:--:|:--:|
| small phone (667×375) | 163×73 | 81×36 | 40×18 | 20×9 | 13×6 | 10×4 |
| typical phone (844×390) | 206×76 | 103×38 | 51×19 | **25×9** | 17×6 | 12×4 |
| large phone (932×430) | 228×83 | 114×41 | 57×20 | 28×10 | 19×6 | 14×5 |

Two things fall out, and both fix a stated intent rather than merely informing it:

- **No integer *upscale* shows a whole floor** — not even 1×, which sees 51×19 against a 96×64 cap. So
  "zoom-out is the map" **requires downscale rungs**, and 0.5× is not enough either: it is short on
  every screen and on a small phone not even wide enough. **The map rung is 0.25×.** That stays crisp
  because a **1:4 downscale is exact on a 16px tile** — four source pixels to one, no resampling — so
  the ladder is *integer ratios*, up **or** down, rather than integer multipliers.
- **3× is not playable on a phone.** It shows **six rows** of play area, below the floor for seeing a
  room and where its exits go. **The default is 2×**, and 3×/4× are desktop-comfortable rungs rather
  than a choice Phase 0 has to make.

**The ladder is therefore `0.25× · 0.5× · 1× · 2× · 3×`, defaulting to 2×, with 0.25× as the map.**
What Phase 0 still measures is *frame rate and load time* at those rungs — genuinely hardware
questions — not which rungs exist.
- **Atlas & palette.** 16×16 sprites on a fixed 16-color DawnBringer palette → a coherent look and a
  smaller payload ([Persistence & save format](#persistence--save-format) size budget). Sheet organization — the `0/1` two-frame animation
  convention, and which sheets actually put **recolors** in their columns versus **distinct art**
  (most do the latter, so material tiers are recolors we author) — is catalogued in
  [DAWNLIKE.md](DAWNLIKE.md) and drives the data-driven content model ([Architecture](#architecture)).
  The shipped atlas is packed from the **ship set** — a `manifest.csv` query resolving `named/` (upstream) and `generated/` (our tier recolors and hand edits), so it carries **only** the sprites the game
  references — finals, tiers already baked in, nothing to tint at runtime.
- **Player-sprite sourcing.** A per-class **directional `Commissions` figure** (64×64 = 4×4 of
  16×16 = 4 facings × 4 walk-frames) is the in-map avatar ([sprite-role
  map](RACES-CLASSES.md#player-sprite-role-map)). The figure shows **class only** — **no equipped
  gear and no race are rendered on it** (the `Clothes` files are authoring layers composited into
  each class figure, not a runtime paper-doll; gear reads via inventory icon + stats + HUD). Facing
  follows the last movement direction but is **cosmetic only** (combat is facing-agnostic,
  [COMBAT.md](COMBAT.md#targeting-range--line-of-sight)). Five figures ship as-is (Ranger reuses
  `Engineer`); **Priest** is a `Mage` reskin — the sole art edit.
- **Cheap presence effects.** Full-screen shader tints (e.g. the Balor's red-tint approach —
  [The roster](MOBS.md#the-roster-by-dawnlike-family)) are mobile-cheap and use zero art.

---

## Mobile-web platform constraints

These all stem from one fact: **we ship to a phone browser.** Respect them throughout.

- **Touch is the baseline.** No mechanic may require a keyboard; every action reachable by
  tap/hold/swipe. Design for **landscape** (two thumbs at the bottom corners); one-handed portrait
  only if it proves out. *(The input model and layout live in [Layout](UI.md#layout)–[Input model](UI.md#input-model).)*
- **Screen real estate — landscape-first.** The play area, HUD, and message log coexist on a ~6"
  screen; landscape gives the combat UI more room. Portrait is a **stretch** target. The **PWA
  manifest locks orientation to landscape.**
- **WASM memory.** Mobile browsers cap WebAssembly memory harder than desktop — keep the working set
  small; this bounds level size, texture memory, and how much we can precompute.
- **Single-threaded.** Web-export threads need **COOP/COEP** headers on every response and aren't
  reliable on all mobile browsers, so the web build ships single-threaded — the configuration, not a
  fallback ([GODOT.md](GODOT.md#web-export-the-pwa-and-the-host)). That is also what keeps *any* static
  host and the embeddable iframe viable.
- **Download-size budget.** Mobile data + WASM startup cost make size critical — aggressive asset
  atlasing, compression, and a small initial payload. (16×16 + fixed palette helps here, [Rendering & camera](#rendering--camera).)
- **Performance headroom.** Phones are the weakest devices we target — see [Deployment & CI](#deployment--ci).
- **Persistent storage** via browser **IndexedDB** (Godot `user://` maps to it) — see [Performance](#performance).
- **Mobile browser gotchas:** audio requires a **user-gesture unlock**; **viewport/safe-area
  insets** (notches); **avoid hover-only** affordances; handle **backgrounding/tab-suspend** —
  **pause/freeze the session in memory** while alive; any cold start (killed / relaunched) loads the
  checkpoint into a **fresh** level, **not** a same-layout resume (
  [Descent structure](PROGRESSION.md#descent-structure); validate the pause in Phase 0).
- **Installability:** ship as a **PWA** (manifest + offline caching) so it can be added to the home
  screen and launched fullscreen.

---

## Persistence & save format

The *storage mechanics.* The **gameplay semantics** of the checkpoint (what it saves, when it's
overwritten, per-mode death handling) are the authority in [Descent structure](PROGRESSION.md#descent-structure) — this
section owns only *how it's stored.*

- **Backing store:** browser **IndexedDB** via Godot's `user://`. The format must **survive being
  cleared** by the browser (treat loss as possible; nothing critical assumed permanent).
- **What's written:** one **checkpoint per character**, written on **level entry**; its
  **contents are defined in [Descent structure](PROGRESSION.md#descent-structure)**. The storage consequence that
  matters here: the **level layout is not saved** — because levels **regenerate**, there's **no
  persistent level state to sync**, a deliberately light save well-suited to the web target. The **route** is
  saved and is not layout: one enum recording which stair you descended, without which depth alone no longer
  identifies the biome ([Saves, checkpoints & death](PROGRESSION.md#saves-checkpoints--death)).
- **Cloud-friendly format.** Keep the save small and portable so it can sync/back up later.
- **Seed sharing / reproducibility.** The deterministic sim ([Architecture](#architecture)) means a seed + command stream
  reproduces a run — enables seed sharing and daily challenges ([The quality-of-life set](UI.md#the-quality-of-life-set--what-separates-this-from-a-port)).
  **The generator is ours, not the engine's:** Godot's `RandomNumberGenerator` is documented as not
  reproducible across engine versions, so a shared seed would break on an engine upgrade
  ([GODOT.md](GODOT.md#determinism--the-engines-rng-is-disqualified)).
- **Background = pause only (decided).** On backgrounding, **freeze/pause the live session in
  memory** while the process stays alive. It is **not** a resumable save: a killed or relaunched
  process **always** cold-starts at character select and **regenerates** the current-depth level
  from the checkpoint ([Descent structure](PROGRESSION.md#descent-structure)) — no same-layout resume. Only that the
  pause behaves cleanly needs a Phase-0 **validation** ([Phase 0 viability gate & open technical questions](#phase-0-viability-gate--open-technical-questions)).

---

## Performance

Phones are the weakest devices we target — the hot paths must stay cheap enough for a **mid-range
phone at a steady frame rate**:
- **Dungeon generation** (rooms, corridors, FOV integration — the gen system is designed in
  [DUNGEON.md](DUNGEON.md)) must generate a floor without a perceptible hitch.
- **FOV / lighting** recomputed on movement — keep it cheap per step.
- **Rendering** — atlased tiles, a windowed follow-camera (not the whole floor), culling off-screen
  cells.
- If a hot path can't hit budget in GDScript, that's the trigger to consider C#/GDExtension for
  *that path only* ([Engine & language](#engine--language)) — after measuring, not before.

---

## Deployment & CI

| Priority | Target | Export | Distribution |
|----------|--------|--------|--------------|
| **1 (primary)** | Mobile web (phone) | Godot HTML5/WASM + PWA | Self-hosted page, installable to home screen, embeddable iframe |
| 2 | Desktop web | Godot HTML5/WASM | Same web build |
| 3 (droppable) | Windows / macOS / Linux | Godot desktop export | itch.io / GitHub Releases |

- The **web build is the product**; desktop is a bonus export off the same project.
- **CI builds the web target on every tag and auto-deploys** it to a static host for **phone**
  playtesting (a Phase 0 deliverable, [Phase 0 viability gate & open technical questions](#phase-0-viability-gate--open-technical-questions) / [Phase 0](PLAN.md#phase-0--viability-gate--sim-skeleton)).
- **Desktop drop criterion:** desktop is dropped the moment it forces input, layout, or
  engine code that **diverges from the mobile-web path** ([Vision](VISION.md#vision)). Desktop must never
  dictate a choice that hurts mobile web.

---

## Dependencies & tooling licensing

The engineering-facing slice of the IP policy — the full constraints live in [Licensing & IP](LICENSING.md).
- **Vet every Godot addon/library for a permissive license** before use — no GPL/CC-BY-SA anywhere
  in the shipped product.
- **Fonts:** SIL **OFL** or similarly permissive only. The ASCII mode's font source is already in hand:
  the DawnLike bundle's two `SDS` monospace bitmap faces, held at `dawnlike/font/`
  ([GUI & fonts](DAWNLIKE.md#gui--fonts)). They are **CC-BY 4.0, not OFL** — they follow the pack's
  licence — so they clear the "similarly permissive" bar but carry the **same attribution obligation as
  the tileset**, not a font-specific one. If a strictly-OFL face is ever wanted instead, the swap is a
  font resource, not a code change.
- **Tileset:** DawnLike is **CC-BY 4.0** — bundled, not relicensed; attribution required
  (DragonDePlatino + DawnBringer). Recolors/edits are derivative works that stay CC-BY. Full rules +
  the deferred license-confirmation gate → [Licensing & IP](LICENSING.md), [DAWNLIKE.md](DAWNLIKE.md).

---

## Phase 0 viability gate & open technical questions

### The viability gate — highest priority, overrides everything
Does Godot's web export run acceptably on a **mid-range phone**? Stand up a Godot web build over the
**real tileset** — a `CAP`-sized static floor at worst-case entity count, drawn from the composed
`TileSet`, with touch input — and confirm **load time, frame rate, touch, audio unlock, and PWA install**
are acceptable on a **real phone**. **A movable `@` on a toy map is not this gate:** the load under test
is a full screen of tiles at `2×` with a FOV recompute behind it, and a build that renders neither passes
for the wrong reason. **This gate decides whether Godot is the right
engine** — don't build gameplay until it passes. If it fails, revisit the engine (a lightweight
web/JS roguelike engine, or a custom Canvas/WebGL stack — all MIT-compatible) rather than the
target. *(This is [what genuinely needs a playable build](PLAN.md#what-genuinely-needs-a-playable-build-and-only-these).)*

### Open technical questions
- **Mobile background pause** *(decided — [Phase 0](PLAN.md#phase-0--viability-gate--sim-skeleton)):* background = an in-memory
  **pause**; any cold start loads a **fresh** current-depth level, never a same-layout resume ([Persistence & save format](#persistence--save-format),
  [Descent structure](PROGRESSION.md#descent-structure)). The behavior is settled; the Phase-0 gate only
  **validates that the pause works**.
- **Language and threading** *(both closed — [GODOT.md](GODOT.md))*: **C# cannot export to web in Godot 4
  at all**, so the escape hatch for a hot path is GDExtension and nothing else
  ([Engine & language](#engine--language)); and the web build ships **single-threaded**, which removes the
  COOP/COEP question rather than leaving it to a host
  ([Mobile-web platform constraints](#mobile-web-platform-constraints)).
- ~~**Default tile scale & pinch clamp range**~~ — **settled by arithmetic**: the ladder is
  `0.25× · 0.5× · 1× · 2× · 3×`, the default is **2×** and the map rung is **0.25×**
  ([The scale ladder](#the-scale-ladder--and-the-conflict-that-sets-it)). What Phase 0 measures is
  **frame rate and load time** at those rungs, which is a hardware question; which rungs exist is not.
  Measuring it needs the tile renderer and the pinch clamp, which is why both are **Phase 0 deliverables
  rather than Phase 1 ones** ([Phase 0](PLAN.md#phase-0--viability-gate--sim-skeleton)).

---

## Project layout

The on-disk expression of the [Architecture](#architecture) principles — the folder skeleton an
implementer scaffolds in Phase 0. Two rules shape it and are worth stating before the tree:

- **Layer split at the top level.** `sim/` is the **deterministic core** and physically cannot see
  `presentation/`, `input/`, or `ui/`; those are the swappable outer layers. Making the split
  *structural* (not just conventional) is what keeps the gameplay-parity and seed-reproducibility
  guarantees ([Architecture](#architecture)) honest — a `sim/` file reaching for a `Node` is a
  visible mistake. The dependency contract is [below](#coding-conventions--the-sim-boundary).
- **Anchor files, not a frozen manifest.** The tree names each directory and its **load-bearing
  file(s)**; finer helpers split out as a system grows. This is *pre-code intent* — like every
  number in this doc, the leaf-level breakdown firms up once there's a build. Design-mandated
  *distinct* classes are still named individually (the three dungeon generator modes; every content
  schema, since GDScript is one-class-per-file). Bulk content (`.tres`) is described by pattern, not
  enumerated — the same "breadth, not numbers" convention the design docs follow.

Godot project root = `res://`.

```
res://
├─ project.godot              # engine config: autoloads, input map, landscape/window, feature tags
├─ export_presets.cfg         # web (primary), desktop-web, win/mac/linux presets
├─ icon.svg                   # project/app icon
├─ LICENSE                    # MIT (code) + a SCOPE note: assets/ art stays CC-BY 4.0
├─ README.md                  # build/run/deploy entry point
├─ CREDITS.md                 # DawnLike CC-BY: credit, licence link, changes-were-made — all three
│                             #   NO ASSETS.md: manifest.csv in the design repo IS the per-file asset
│                             #   log (`origin` column). A second copy here is exactly the contradictory
│                             #   source of truth the repo split exists to prevent.
├─ .gitignore                 # .godot/, export output, *.tmp
├─ .editorconfig              # tabs for GDScript (official style guide), LF, UTF-8
├─ script_templates/          # editor "new script" templates carrying the house header
│  ├─ Node/default.gd         #   typed Node template (class_name policy + section order)
│  └─ Resource/def.gd         #   custom-Resource (XxxDef) template
│
├─ sim/                       # ── DETERMINISTIC CORE — no Node/render/input imports ──
│  │                          #    Anchor files below; finer helpers split out as each grows.
│  ├─ core/
│  │  ├─ game_sim.gd          # GameSim: rules-engine facade; seed+command → state + SimEvents
│  │  ├─ sim_state.gd         # serializable world-state root the checkpoint reads
│  │  ├─ rng.gd               # DeterministicRNG: OUR OWN integer PRNG, masked to a fixed word size —
│  │  │                       #   the engine's RNG is not reproducible across engine versions and seed
│  │  │                       #   sharing needs it to be. fork/substream per GENERATION's RNG discipline
│  │  ├─ turn_scheduler.gd    # 1-action=1-turn clock; Haste/Slow; multi-turn reload/channel (STATS)
│  │  ├─ command.gd           # Command records — the sim's only input channel
│  │  └─ sim_event.gd         # SimEvent types presentation subscribes to (moved/damaged/died/…)
│  ├─ dungeon/
│  │  ├─ dungeon_generator.gd # 8-stage gen pipeline; dispatches a generator mode per biome (DUNGEON)
│  │  ├─ gen_mode.gd          # GeneratorMode strategy base
│  │  ├─ gen_structured.gd    # rooms+corridors generator  ┐ two design-mandated distinct
│  │  ├─ gen_organic.gd       # cellular/organic caves      ┘ modes → named individually (DUNGEON)
│  │  ├─ connectivity.gd      # single-region invariant validator (tunnel-or-reroll)
│  │  ├─ fov.gd               # field-of-view/LOS compute; lit/dark room reveal
│  │  ├─ floor_map.gd         # one floor's grid + Room records (walls/floors/features)
│  │  └─ placement.gd         # stairs/doors/traps/vaults/spawn placement; no-cliff rule (splits later)
│  ├─ combat/
│  │  ├─ combat_resolver.gd   # 5-step pipeline Hit→Damage→Crit→Type→Mitigate; owns resist/immune (STATS)
│  │  ├─ status.gd            # status apply/tick/expire + Fort/Reflex/Will saves (COMBAT)
│  │  ├─ targeting.gd         # LOS + per-shape aim dispatch; target-lock; AoE clip (COMBAT)
│  │  └─ summon.gd            # summon caps, no-XP/no-loot, despawn-with-summoner (COMBAT)
│  ├─ items/
│  │  ├─ loot_roller.gd       # iLvl × quality-by-depth × family/material × stat-line; smart-loot bias (EQUIP)
│  │  ├─ item_instance.gd     # a rolled item (iLvl × quality × family/slot × stat lines)
│  │  ├─ inventory.gd         # inventory + equipment slots; weapon-set swap; encumbrance → Slowed
│  │  ├─ identification.gd    # gear per-item ID (altar / Scroll of Identify) (EQUIP)
│  │  └─ curse.gd             # the curse flag: 15% roll, lock + 0.75x, both sources; Remove Curse restores (EQUIP)
│  ├─ actor/
│  │  ├─ actor.gd             # base actor state (pos, resources, statuses, stats) — player + monster
│  │  ├─ stats.gd             # raw stat scores — NO modifier; the per-class growth matrix; HP/MP/SP
│  │  │                       #   pools (the stat term alone: no base, no floor) & cost-routing (STATS)
│  │  ├─ character.gd         # player: XP/level (cap 30), even-level ability grants (PROG)
│  │  ├─ race_class.gd        # race×class matrix combiner + per-race intrinsics (RACES-CLASSES)
│  │  ├─ ability_kit.gd       # 15-slot kit, all castable; 5 hotkeys are a view over it; mode sets vs hotkey groups; upgrade-lines; passives; effects (ABILITIES)
│  │  └─ monster_ai.gd        # archetype-driven AI dispatch (behaviors split out as they grow) (MOBS)
│  ├─ world/
│  │  ├─ world.gd             # multi-floor descent state; depth; regeneration; Waystone recall
│  │  ├─ progression.gd       # 50-floor bands + XP curve + monster-scaling peg clvl@depth→mlvl (PROG)
│  │  ├─ difficulty.gd        # Casual/Hardcore/Graybeard rule flags (hunger/light/permadeath/glyph)
│  │  └─ clocks.gd            # hunger + light-fuel descent clocks (Hardcore only) (CONSUMABLES)
│  └─ town/
│     ├─ town.gd              # town level state / authored-layout reference (TOWN)
│     ├─ shop.gd              # stock draw/restock, depth-scaled ceiling; Forge re-roll; stash (TOWN)
│     └─ economy.gd           # CHR buy/sell price formula, uncurse fee, Forge fee (TOWN)
│
├─ data/                      # ── DATA-DRIVEN CONTENT ──
│  ├─ schema/                 # one .gd per custom Resource type: class_name XxxDef extends Resource
│  │  ├─ monster_def.gd       # MonsterDef: archetype tags, resist theme, band, tile+glyph bindings
│  │  ├─ tile_binding.gd      # TileBinding: sheet/row/tint/fit — the tile half (MOBS)
│  │  ├─ glyph_binding.gd     # GlyphBinding: ASCII letter + DawnBringer-16 color — glyph half (MOBS)
│  │  ├─ monster_family_def.gd# MonsterFamilyDef (~12 families ≈ DawnLike sheets)
│  │  ├─ boss_def.gd          # BossDef — Balor: kill=win, no drop, red-tint (MOBS)
│  │  ├─ weapon_def.gd        # WeaponDef/slot: scaling stat, hands, range, weight, accuracy, special
│  │  ├─ armor_family_def.gd  # ArmorFamilyDef (5 families: armor/weight/stealth/budget/stat pool)
│  │  ├─ material_tier_def.gd # MaterialTierDef (cosmetic sprite/name ladders + iLvl bands)
│  │  ├─ quality_tier_def.gd  # QualityTierDef (6 rungs Common→Unique; border color; stat-line shape.
│  │  │                       #   The curse is NOT a rung — it is an orthogonal flag, in curse.gd)
│  │  ├─ accessory_def.gd     # AccessoryDef (rings/amulet/crown)
│  │  ├─ arrow_def.gd         # ArrowDef (6 physical shot effects; off-hand gear, not ammo)
│  │  ├─ shield_def.gd        # ShieldDef (3 weight classes × 5 tiers; armor/block/weight/stealth)
│  │  ├─ light_source_def.gd  # LightSourceDef (radius + fuel class: consumable / refillable /
│  │  │                       #   never; only the lantern is tiered — Casual ignores fuel entirely)
│  │  ├─ unique_item_def.gd   # Named/Unique item defs (EQUIP)
│  │  ├─ ability_def.gd       # AbilityDef: slot, resource+cost, type/status/save, shape, upgrade ref
│  │  ├─ class_kit_def.gd     # ClassKitDef (per-class kit metadata)
│  │  ├─ race_def.gd          # RaceDef (creation stat mods, proportional growth mods, infravision,
│  │  │                       #   stealth/perc, intrinsics) — TWO stat tables, different currencies
│  │  ├─ class_def.gd         # ClassDef (primary/secondary stat, the 150-pt stat growth row, loadout,
│  │  │                       #   kit ref). NO per-pool /lvl rates — a pool is its stat term
│  │  ├─ intrinsic_def.gd     # IntrinsicDef (2 per race: fey-mind, thick-hide, berserk, stout, fortune, …)
│  │  ├─ role_budget_def.gd   # RoleBudgetDef (4-axis Σ=12)
│  │  ├─ proficiency_def.gd   # ProficiencyDef (class×weapon)
│  │  ├─ stat_def.gd          # StatDef (6 stats incl. CHR)
│  │  ├─ resource_def.gd      # ResourceDef (HP/MP/SP: one universal stat term, nothing else)
│  │  ├─ weapon_scaling_profile.gd # WeaponScalingProfile (type → stat + accuracy/variance feel)
│  │  ├─ damage_type_def.gd   # DamageTypeDef (10 types) — COMBAT owns; MOBS/ABILITIES consume
│  │  ├─ status_effect_def.gd # StatusEffectDef (~19: behavior, resisting save, duration)
│  │  ├─ save_def.gd          # SaveDef (Fort/Reflex/Will → stat)
│  │  ├─ behavior_archetype_def.gd # BehaviorArchetypeDef (14 archetypes)
│  │  ├─ potion_def.gd        # PotionDef (38 appearances in the scramble pool; 2 Potion sprites are
│  │  │                       #   held OUT of it — one is the Oil Flask, a named light-slot item)
│  │  ├─ scroll_def.gd        # ScrollDef (~48)
│  │  ├─ food_def.gd          # FoodDef / FleshDef (rations, risky mushrooms/corpses)
│  │  ├─ biome_def.gd         # BiomeDef (sheets, mob-family weights, gen mode, size band, features)
│  │  ├─ generator_mode_def.gd, room_shape_def.gd, vault_def.gd, door_def.gd, stair_def.gd,
│  │  │                       #   trap_def.gd, hazard_def.gd, rubble_def.gd  (DUNGEON records)
│  │  ├─ band_def.gd          # BandDef (I–IV + Boss)
│  │  ├─ xp_curve_def.gd      # XPCurveDef
│  │  ├─ difficulty_mode_def.gd # DifficultyModeDef (rule flags)
│  │  ├─ shop_def.gd          # ShopDef (category, stock tables, depth ceiling)
│  │  ├─ waystone_def.gd      # WaystoneDef (cooldown/channel)
│  │  └─ tuning.gd            # Tuning: single home for all deferred balance constants (k, coef, …)
│  └─ content/                # authored .tres instances — pattern-described, not enumerated
│     ├─ monsters/            #   one .tres per MonsterDef, family subfolders (goblin.tres … balor.tres)
│     ├─ items/{weapons,armor,shields,accessories,arrows,lights,uniques}/  # one .tres per def
│     ├─ consumables/{potions,scrolls,food}/                       # one .tres per def
│     ├─ abilities/{warrior,rogue,ranger,paladin,mage,priest}/     # 15 AbilityDef .tres per class
│     ├─ classes/             #   6 ClassDef .tres
│     ├─ races/               #   5 RaceDef .tres
│     ├─ biomes/              #   6+ BiomeDef .tres
│     ├─ vaults/              #   VaultDef/SpecialRoomDef .tres
│     ├─ combat/              #   DamageTypeDef/StatusEffectDef/SaveDef/BehaviorArchetypeDef .tres
│     ├─ shops/               #   5 ShopDef .tres
│     └─ tuning.tres          #   the balance-constants instance — every † constant in the bible
│
├─ presentation/              # ── RENDERS sim state; subscribes to events; never mutates sim ──
│  │                          #    Anchor files; widgets/effects split out as they grow.
│  ├─ render/
│  │  ├─ renderer.gd          # Renderer interface both modes implement (swappable, visual-only)
│  │  ├─ tile_renderer.gd     # integer-scale DawnLike TileMap renderer
│  │  ├─ glyph_renderer.gd    # classic-glyph/ASCII renderer (Phase 3b; parity with tiles)
│  │  ├─ fov_overlay.gd       # fog-of-war / unexplored dimming (reads sim FOV)
│  │  ├─ animation_ticker.gd  # the 0/1 two-frame idle swap for ACTOR SPRITES only — TileMapLayer content
│  │  │                       #   animates in-engine and stays phase-synced (DAWNLIKE convention)
│  │  ├─ tint_variant.gd      # 8-column palette recolor at render (ranks/materials/unidentified)
│  │  ├─ vfx.gd               # Effect-sheet combat/spell VFX (projectiles/beams/status hexes)
│  │  ├─ shader_tint.gd       # full-screen presence tints (Balor red); zero-art
│  │  └─ player_avatar.gd     # per-class directional figure; cosmetic facing; race = stats/portrait only
│  ├─ camera/
│  │  ├─ follow_camera.gd     # player-centred windowed camera; off-screen culling
│  │  └─ pinch_zoom.gd        # float-during-gesture, integer-snap-on-release, clamped; out = map
│  ├─ hud/
│  │  ├─ hud.gd               # persistent HUD root
│  │  ├─ vitals.gd            # HP/MP/SP bars: ui/gauge-frame-* chrome + red/blue/green fills (UI)
│  │  ├─ clocks_widget.gd     # Hardcore hunger/light indicators: the yellow + gray gauge fills (UI)
│  │  ├─ status_icons.gd      # the PLAYER's active-status strip; monster statuses go to examine_screen
│  │  ├─ portrait.gd          # class portrait (the composited per-class Commissions figure)
│  │  ├─ weapon_set_indicator.gd # active weapon-set readout
│  │  ├─ message_strip.gd     # persistent 1–2 line message strip
│  │  └─ quality_display.gd   # slot-border quality ramp + cursed frame + rarity-pip rank + unidentified frame
│  └─ shaders/
│     └─ red_tint.gdshader    # Balor presence shader
│
├─ input/                     # ── touch → Command stream feeding the sim ──
│  ├─ input_router.gd         # routes touch/keyboard/gamepad → sim Commands (kbd/pad optional)
│  ├─ touch_input.gd          # tap/hold/swipe; tap-to-move/inspect; long-press context (UI)
│  ├─ dpad.gd                 # 4-way d-pad; cardinal steps + directional-AoE aim highlight
│  ├─ button_cluster.gd       # 6-button combat cluster (5 bindable + basic); group long-press picker (UI)
│  ├─ run_toggle.gd           # run-mode toggle
│  ├─ targeting_input.gd      # arm-then-tap ranged, target lock, retarget, multishot, placed-AoE
│  ├─ autopilot.gd            # auto-explore/rest/pickup, corridor-run, travel, disturb interrupts
│  └─ safe_area.gd            # notch / safe-area inset handling
│
├─ ui/                        # ── screens (.tscn + .gd colocated) ──
│  ├─ screens/
│  │  ├─ title_screen.(tscn|gd)        # title / continue
│  │  ├─ character_create.(tscn|gd)    # race/class + 90-pt stat roll & unlimited re-roll; character inspect
│  │  ├─ game_screen.(tscn|gd)         # main play scene: hosts renderer+camera+HUD+input; wires sim
│  │  ├─ ability_screen.(tscn|gd)      # every learned ability castable; drag-to-bind the 5 hotkeys (UI)
│  │  ├─ inventory_screen.(tscn|gd)    # list, comparison, press-hold inspect, use
│  │  ├─ message_log_screen.(tscn|gd)  # full-screen filterable/searchable log
│  │  ├─ examine_screen.(tscn|gd)      # monster/item entry + live statuses; the render-mode parity floor
│  │  ├─ shop_screen.(tscn|gd)         # shared buy/sell/compare, parameterized per ShopDef
│  │  ├─ container_screen.(tscn|gd)    # two-pane transfer: dungeon chests AND the persistent town stash
│  │  ├─ service_dialogs.(tscn|gd)     # ID altar / uncurse / Forge / bed prompts
│  │  ├─ settings_screen.(tscn|gd)     # tile↔glyph toggle, UI scale, reduced-motion, colorblind
│  │  └─ run_end_screen.(tscn|gd)      # victory (Balor kill) or death, one screen parameterized by outcome
│  │     # deferred: tutorial_overlay — onboarding / contextual help ([UI.md] "Onboarding")
│  ├─ components/             # reusable widgets (item_row, compare_panel, big_button, …)
│  └─ theme/
│     └─ neomoria_theme.tres  # Godot Theme: StyleBoxTexture per panel block in packed/gui.png (UI)
│
├─ autoload/                  # ── singletons registered in project.godot (kept minimal) ──
│  ├─ game_state.gd           # GameState: owns the GameSim; current run/character/mode/screen
│  ├─ event_bus.gd            # EventBus: relays SimEvents to presentation (call-down/signal-up)
│  ├─ content_db.gd           # ContentDB: loads+indexes all data/content/*.tres at startup
│  ├─ save_manager.gd         # SaveManager: checkpoint on level-entry; user://→IndexedDB; pause
│  ├─ settings.gd             # Settings: persisted prefs (display mode, UI scale, a11y, audio)
│  └─ audio_manager.gd        # AudioManager: buses + user-gesture unlock; muted-play support
│
├─ assets/                    # ── raw imported art/fonts ──
│  ├─ tilesets/dawnlike/      # 6 sheets packed from the ship set + index.json (name -> sheet,cell):
│  │  │                       #   terrain / mobs / items / effects / glyphs / gui — cut by domain,
│  │  │                       #   not by biome. index.json also carries the `panels` nine-patch blocks
│  │  └─ .gdignore            #   skip raw-source import churn where appropriate
│  ├─ tilesets/neomoria.tres  # composed TileSet resource
│  ├─ fonts/                  # SDS_6x6.ttf, SDS_8x8.ttf — DawnLike's CC-BY bitmap faces, not OFL
│  └─ palette/                # DawnBringer-16 palette + colorblind-safe variant data
│
├─ platform/                  # ── web/PWA/export shell (non-runtime config) ──
│  └─ web/
│     ├─ index.html           # custom Godot web export shell (audio-unlock, loader, viewport)
│     │                       #   NO manifest.webmanifest and NO service_worker.js: Godot's PWA export
│     │                       #   GENERATES both from the export preset — landscape lock, icons, offline
│     │                       #   page and all. A hand-written pair is a second source of truth for the
│     │                       #   same file. No COOP/COEP shim either; the build is single-threaded
│     └─ _headers             # server wasm MIME + compression (host config)
│
├─ tests/                     # ── GUT unit tests, sim-focused (deterministic → testable) ──
│  ├─ test_rng.gd             # same seed → identical stream (reproducibility)
│  ├─ test_turn_scheduler.gd  # 1-action=1-turn; haste/slow
│  ├─ test_dungeon_connectivity.gd # invariant holds across N seeds
│  ├─ test_fov.gd, test_combat_resolver.gd, test_saves.gd, test_loot_roller.gd,
│  ├─ test_stats.gd, test_race_class.gd
│  └─ test_save_roundtrip.gd  # checkpoint serialize/deserialize
│
└─ .github/workflows/
   └─ deploy-web.yml          # CI: build web export on tag → auto-deploy to static host
```

---

## Coding conventions & the sim boundary

The rules that keep the [layout](#project-layout) honest and the code uniform. These are
engineering constraints, not style preferences — the first one is load-bearing.

- **The dependency rule (one direction only).** `input/` produces `Command`s → `sim/` (`GameSim`)
  advances state and returns `SimEvent`s → `autoload/event_bus.gd` relays them → `presentation/` +
  `ui/` render. Nothing flows back into `sim/` except `Command`s. A `sim/` file that imports a
  `Node`, a scene, `EventBus`, or anything under `presentation/`/`input/`/`ui/` is a **bug** — this
  is exactly what guarantees the gameplay-parity and seed-reproducibility properties in
  [Architecture](#architecture). The sim is pure GDScript (`RefCounted`/`Resource`).
- **Naming & typing** (Godot's official GDScript style guide): files/folders `snake_case`;
  nodes and `class_name` `PascalCase`; funcs/vars `snake_case`; constants/enums `CONSTANT_CASE`;
  private members leading `_`; signals past-tense `snake_case`. **Static typing everywhere** (catches
  errors at edit time, and is faster); **tabs** for indentation.
- **`class_name` policy.** Every `data/schema/*.gd` and every cross-referenced sim type gets a
  `class_name` (needed for typed `.tres` and `is`/`as` checks); one-off node scripts do not, to keep
  the global namespace uncluttered.
- **Node access.** Use `%`-unique-name access with `@onready` caching; never `get_node()`/`$Path`
  in hot paths (FOV, render loops). Prefer `uid://` loads over path strings so files can move.
- **Autoloads are the only globals**, and the list is closed — the six above, each justified by a
  genuinely cross-cutting need (run/session state, the event relay, the content registry, saves,
  settings, audio). A new autoload needs a reason it can't be a plain `Resource` or a child node.
- **Data-driven content contract.** `data/schema/` defines the authored content model
  ([Architecture](#architecture)); `data/content/` holds the `.tres` instances; `ContentDB` loads
  and indexes them at startup; the sim reads defs and **never hardcodes** monster/item/spell values.
  This is also what makes per-game randomization (potion colors, etc.) fall out for free.
- **Testability.** Because the sim is deterministic and Node-free, it unit-tests directly (`tests/`,
  GUT): same seed → same stream, connectivity invariant across N seeds, save round-trip. Presentation
  and input are not the test surface; the sim is.

---

## References
- [GODOT.md](GODOT.md) — the engine reference: the pinned version, the API surface, the project settings,
  the export preset, the idioms and the traps. Every Godot-specific fact lives there, not here
- [PLAN.md](PLAN.md) — the build plan ([Phase 0](PLAN.md#phase-0--viability-gate--sim-skeleton) is this doc's gate, [Open questions & deferred work](PLAN.md#open-questions--deferred-work))
- [VISION.md](VISION.md) — the north star · [LICENSING.md](LICENSING.md) — the licensing constraints
- [UI.md](UI.md) — UI/UX/controls (the presentation-facing companion to this doc)
- [Descent structure](PROGRESSION.md#descent-structure) — save/checkpoint **semantics**
- [DAWNLIKE.md](DAWNLIKE.md) — tileset inventory, sheet organization, GUI/fonts, licence, and how to regenerate the art
- [Sprite-role map](MOBS.md#sprite-role-map-tile-bindings) / [Glyph bindings](MOBS.md#glyph-bindings-the-ascii-half) — the dual tile+glyph record
- [DUNGEON.md](DUNGEON.md) — dungeon generation (layout system + biomes)
- [Godot Engine](https://godotengine.org/) · [DawnLike (CC-BY 4.0)](https://opengameart.org/content/dawnlike-16x16-universal-rogue-like-tileset-v181)
