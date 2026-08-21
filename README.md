# Neomoria — design

The **game-design bible** for Neomoria, a 50-floor mobile roguelike descended from
[Umoria](https://umoria.org/), plus the working space where its art decisions are made and recorded.

**No game code lives here.** That is the `neomoria` repo. This one holds decisions; that one implements
them.

## Layout

| Path | What it is |
|------|------------|
| [`docs/`](docs/) | The design bible — 21 docs. [`docs/VISION.md`](docs/VISION.md) is the north star and [`docs/PLAN.md`](docs/PLAN.md) is the build sequence; the other 19 each own one area outright |
| `dawnlike/` | The [DawnLike](https://opengameart.org/content/dawnlike-16x16-universal-rogue-like-tileset-v181) tileset working space: the tools that decide which sprite plays which role, `manifest.csv`, the ledger that records it, and `packed/`, the six game-ready sheets the ledger resolves to |
| `tools/` | Four repo-wide invariant checks — see [Checks](#checks) |

## Start here

Two entry points, and the difference matters:

- [**`docs/VISION.md`**](docs/VISION.md) — **what the game is and why.** The vision pillars, the Umoria
  lineage and where we diverge, and the index of the whole bible. Read it first.
- [**`docs/PLAN.md`**](docs/PLAN.md) — **the build sequence for the game repo**, in Phases 0–3, each with
  a named exit criterion. It plans the build, not the design.

The topic docs are where the detail lives, and each is the single source of truth for its area —
[DUNGEON](docs/DUNGEON.md) · [GENERATION](docs/GENERATION.md) · [TOWN](docs/TOWN.md) ·
[MOBS](docs/MOBS.md) · [AI](docs/AI.md) · [EQUIPMENT](docs/EQUIPMENT.md) · [LOOT](docs/LOOT.md) ·
[CONSUMABLES](docs/CONSUMABLES.md) · [ABILITIES](docs/ABILITIES.md) · [COMBAT](docs/COMBAT.md) ·
[STATS](docs/STATS.md) · [RESOLUTION](docs/RESOLUTION.md) ·
[PROGRESSION](docs/PROGRESSION.md) · [RACES-CLASSES](docs/RACES-CLASSES.md) ·
[UI](docs/UI.md) · [TECH](docs/TECH.md) · [GODOT](docs/GODOT.md) · [DAWNLIKE](docs/DAWNLIKE.md) ·
[LICENSING](docs/LICENSING.md).

**TECH** is the engineering model — architecture, the sim boundary, the platform constraints; **GODOT** is
the engine reference the game repo is built to — the pinned version, the project settings, the export
preset, the idioms and the traps.

**DUNGEON** says what a floor *is* — biomes, rosters, the threat schedule; **GENERATION** says how one is
*built* — the pipeline in pseudocode, every formula, and the town's seeded assembly.

## The art is here, and you may use it

All of it is committed — nothing to fetch, no toolchain needed to just take the sprites.

| | Files | What |
|---|--:|---|
| `dawnlike/named/` | 5,350 | Upstream DawnLike, **pixel-for-pixel as drawn**. Only the filenames are ours |
| `dawnlike/font/` | 2 | The `SDS` bitmap faces, unmodified |
| `dawnlike/generated/` | 439 | **Our derivative work**: 290 material tiers (five-step metal/wood/cloth/leather ladders), 4 status-hex recolors, 20 quality-ladder frame recolors, 94 ASCII glyph tiles, 31 hand edits |
| `dawnlike/packed/` | 7 | The **game-ready output**: six tilesheets — `terrain` `mobs` `items` `effects` `glyphs` `gui` — holding all 4,208 shipping sprites in 191 KB, plus `index.json` mapping every sprite name to its `(sheet, cell)` |

If you just want a usable tileset rather than the decision trail, take `dawnlike/packed/`: six indexed
PNGs on the DawnBringer-16 palette, 16×16 cells, animation frames already laid out horizontally adjacent
so Godot's `animation_columns = 0` animates them with no code.

**Everything under `dawnlike/` is [CC-BY 4.0](https://creativecommons.org/licenses/by/4.0/)** — the
upstream art by **DragonDePlatino** and **DawnBringer**, and our derivatives on the same terms. Help
yourself; just carry the attribution. Full detail, including why our contribution is thinner than it
looks, is in [CREDITS.md](CREDITS.md).

The tiers are probably the most reusable thing here: 64 base item shapes expanded into **58 complete
five-tier material ladders**, produced by rewriting each PNG's palette chunk while copying the pixel data
through untouched — so every tier is pixel-identical to its base by construction.

## Checks

Four, all cheap, all exiting non-zero on failure, and each covering something that otherwise fails
*silently*:

```bash
node tools/check-links.js       # every intra-repo link + #anchor resolves
node tools/check-glyphs.js      # no ASCII glyph claimed by two of the three glyph tables
node tools/check-generated.js   # the committed art still matches what the tools produce
node tools/check-packed.js      # the committed sheets match the ledger, and frames stay adjacent
```

`check-generated.js` and `check-packed.js` are what make shipping derived art safe, and they guard
different things: the first re-runs the sprite authoring chain, the second re-runs the *packing*. Neither
implies the other — bind one more sprite and every sprite after it in name order shifts a cell, so
`packed/` goes stale while `generated/` stays perfectly valid.

`check-packed.js` also re-derives, from `index.json` alone, the three invariants a hash cannot see: every
cell is inside its sheet, every animation group's frames sit in consecutive columns of one row, and every
UI panel's nine pieces form a contiguous 3×3 block. All three fail *silently* — a wrong layout still
renders, it just animates a sprite against its neighbour or frames a menu with one.

`check-links.js` is the repo-wide anchor check that the house conventions
([CLAUDE.md](CLAUDE.md#the-house-conventions--read-them-before-editing-any-doc)) ask for by name.

To re-source the upstream art from its two upstream homes — rarely needed, since it is committed — see
[**Re-sourcing the upstream art**](docs/DAWNLIKE.md#re-sourcing-the-upstream-art--rare-and-from-two-places).

```bash
cd dawnlike
node spritebake.js verify   # the whole ledger, checked: expect 4,208 shipping files, "OK"
node spritebake.js list     # what ships and where each file comes from — the packer's input
node packsheets.js --dry    # the pack layout and every assertion, writing nothing
node packsheets.js          # rebuild packed/ — six sheets + index.json
node review.js              # optional: builds review.html — every binding, plus a carved scene per biome
```

## License — MIT for the work, CC-BY 4.0 for the art

Everything here is freely reusable. Two licences, split on one line: **if it's art, credit the artists;
otherwise take it.**

- **MIT** ([LICENSE](LICENSE)) — the design documents, the tools, and the authored data
  (`recolor-spec.tsv`, `manifest.csv`). No attribution required.
- **CC-BY 4.0** — everything under `dawnlike/named/`, `dawnlike/font/`, `dawnlike/generated/` and
  `dawnlike/packed/`, plus `image_names.tsv`. **Credit DragonDePlatino and DawnBringer.**
  `packed/index.json` is MIT with the tools — it is coordinates, not pixels.

Our own derivative sprites stay CC-BY rather than becoming MIT, because a tier recolor rewrites the
palette and copies the pixel data through byte-for-byte — the image data is DragonDePlatino's, and that
isn't ours to relicense. [CREDITS.md](CREDITS.md) has the per-path table, the reasoning, and thanks to
**Tommy Ettinger**, whose [DawnLikeAtlas](https://github.com/tommyettinger/DawnLikeAtlas) repackaging is
where these sprites actually came from.
