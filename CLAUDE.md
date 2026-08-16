# Working in this repo

Project knowledge for anyone — human or agent — editing Neomoria's design bible. See
[README.md](README.md) for what the repo is and [`docs/PLAN.md`](docs/PLAN.md) for the design itself.

## What belongs here, and what does not

This repo is **decisions**: the design bible in `docs/`, and the art-binding ledger in `dawnlike/`.

- **No game code.** That is the `neomoria` repo. If a task needs Godot scenes, scripts or the shipping
  `assets/tilesets/dawnlike/`, it belongs there.
- **No player-facing wiki.** The getting-started guide, mechanics reference and bestiary are a separate
  repo and a release-phase deliverable. They are *derived from* this bible and are not authoritative:
  when the two disagree, this bible wins.
- **Upstream art, yes; derived art, no.** See
  [the art rule](#all-the-art-is-committed-including-the-derived-art) below — it is not the obvious "no
  binaries in git", and tidying it away would break the point of the repo.

## The house conventions are in PLAN.md — read them before editing any doc

The blockquotes at the top of [`docs/PLAN.md`](docs/PLAN.md) state them, and they bind every doc here. They are not restated in this file, because "state each fact in full only in its owning doc" is
itself one of them. The three that get broken most often:

1. **No history in the prose.** Edit statements **in place**. Never append "(was X, now Y)",
   "(LOCKED &lt;date&gt;)" or "(resolved &lt;date&gt;)". Git is the record of change.
2. **Cross-references are name-anchor links, never numbered.** Headings carry no section numbers. If you
   rename a heading, fix the links pointing at it — then run `node tools/check-links.js`.
3. **Link, don't re-explain.** Each fact lives in full in one doc; everywhere else links to it. This
   bible was de-duplicated once; do not reintroduce the duplicate paragraphs.

## Run the checks

Cheap, and each catches a class of error that leaves no visible trace in a diff:

```bash
node tools/check-links.js       # every intra-repo link + #anchor resolves
node tools/check-glyphs.js      # no ASCII glyph claimed by two of the three glyph tables
node tools/check-generated.js   # committed art still matches what the tools produce (includes verify)
node tools/check-packed.js      # committed sheets match the ledger; cells in bounds; frames + panels
```

The last two guard different things and neither implies the other: `check-generated.js` re-runs the sprite
authoring chain, `check-packed.js` re-runs the *packing*. Bind one more sprite and every sprite after it in
name order shifts a cell, so `packed/` goes stale while `generated/` stays perfectly valid. **Run both
after any `manifest.csv` change**, not just after a tool change.

`spritebake.js verify` is the real gate on any `dawnlike/` change: it walks the **ship set** (a query over
`manifest.csv`, not a directory listing) and asserts every shipping sprite is palette-indexed, DB16-only,
pixel-identical to its base where it should be, present in the directory its `origin` names, and that
`named/` and `generated/` stay disjoint.

## `manifest.csv` is the source of truth, and the tools own it

One row per sprite. `disposition` answers "does this ship"; `origin` answers "whose pixels are these and
which directory holds them" (`atlas` → `named/`, `edit`/`glyph` → `generated/`); `role` answers "what does
it play".

- **One stamping tool per domain**, each dry-running by default, each **refusing to touch a row another
  one owns**: `mobs.js` (creatures), `terrain.js` (terrain sheets), `npcs.js` (the townsfolk pool off
  `Player0/1`), `effects.js` (the combat/spell VFX), `gui.js` (the interface — the only tool owning
  **two** sheets, `GUI` and `Icons`), `glyphbake.js` (the ASCII alphabet). `edits.js` writes pixels; its
  rows are maintained by hand. Run with `--apply` to write.
- **Order matters in exactly one place:** `npcs.js` after `mobs.js`. It asserts that `mobs.js` has bound
  `mob/shopkeeper-general` and fails telling you so.
- **Rows are grouped by `sheet`, then sorted by `old` within the group**, case-insensitively. Tool-authored
  rows carry an uppercase `old` (a source filename, not an upstream sprite name), so they sort to the head
  of their group. Insert new rows accordingly rather than appending.
- **`named/` is never written by any tool.** That is what lets it be reproduced by a clone plus a copy
  with none of our work mixed in. Everything we author goes to `generated/`.

## All the art is committed, including the derived art

`dawnlike/named/`, `dawnlike/font/`, `dawnlike/generated/` **and** `dawnlike/packed/` are all in git. Do not
"tidy" any of them out — vendoring is a deliberate distribution decision, not an oversight. The repo is
meant to be something someone can clone and take the art from, and everything under `dawnlike/` is CC-BY 4.0
([CREDITS.md](CREDITS.md)).

`packed/` is the **game-ready form and the cross-repo hand-off**: six sheets (`terrain` `mobs` `items`
`effects` `glyphs` `gui`) holding all 4,208 shipping sprites in 191 KB, plus `index.json` mapping every
sprite name to its `(sheet, cell)`. It is generated output — never hand-edit it; change the ledger and
re-run `node dawnlike/packsheets.js`.

**The UI panel blocks are the one place layout carries meaning**, and it is worth knowing before
touching `packsheets.js`. A panel is consumed by a Godot `StyleBoxTexture`, which takes *one texture
plus four margins* — nine loose cells cannot serve that. So each panel skin's nine pieces are laid out
as a contiguous **3×3 block**, and an `AtlasTexture` region over the block is exactly that texture. The
pieces are stored **once**, as ordinary cells, merely arranged; `index.json` gains a `panels` section
giving each block's origin, span and margin. Get the arrangement wrong and the panel still renders —
with a neighbouring sprite baked into its border — so `tools/check-packed.js` re-derives every block
from the index, the same way it re-derives frame adjacency.

**The one hazard is staleness, and it has a check.** `generated/` is derived, so the repo holds two copies
of the same pixels — the art, and the tools that make it. If you touch `recolor-spec.tsv`, an `edits.js`
op, or anything `glyphbake.js` reads, **run this before committing**:

```bash
node tools/check-generated.js
```

It re-runs the authoring chain and fails if any output moved by a byte. `spritebake.js verify` is *not* a
substitute: it checks the baked tiers against the spec, but the 31 hand edits and 94 glyph tiles have no
spec to be stale against, so only this catches those.

If you ever re-source the upstream art, note there are **two** sources and they are not interchangeable:
sprites from DawnLikeAtlas's `renamed/`, and the SDS fonts from the DawnLike distribution's `GUI/` —
DawnLikeAtlas carries no DawnLike `.ttf` at all, so cloning only the atlas leaves `font/` empty and dies at
the first `glyph` op. See
[Re-sourcing the upstream art](docs/DAWNLIKE.md#re-sourcing-the-upstream-art--rare-and-from-two-places).

## Attribution is now a property of this repo, not a ship-time task

The moment `named/` and `font/` were committed, this repo became a *redistribution* of DawnLike, so CC-BY
applies to the repo itself. [CREDITS.md](CREDITS.md) carries all **three** required elements — credit
DragonDePlatino and DawnBringer, link the licence, and state that changes were made. That third one is the
easy one to drop: the tileset's own README never mentions it, and shipping just the two names satisfies the
README while still breaching the licence.

## Gotchas that have already cost time

- **Not every sprite is 8-bit.** 436 of them pack to 1, 2 or 4 bits per pixel. Anything reading pixels
  must unfilter over **bytes** and then unpack MSB-first; treating a sub-8-bit row as one byte per pixel
  reads past the scanline and dies with a bogus "unknown PNG filter" error.
- **Palette index 0 is not transparent on the `GUI` sheet.** Everywhere else in the tileset index 0 is
  the `#140c1c` near-black flagged by tRNS, and code leans on it. The GUI panel pieces carry **per-file
  minimal palettes** and **no tRNS at all** — `GUI_black-yellow-c` is a 1-bit image whose index 0 is
  *yellow*. Honour the flag, never the position, or every menu panel renders as a hole.
- **The panel pieces are opaque and the other GUI sprites are not**, and that split is the whole basis
  of the interface binding: opaque = background (a panel block), transparent = overlay (an ordinary
  cell). `gui.js` asserts it from the pixels, because an opaque HUD icon draws a black box and a
  transparent panel lets the play area through the menu — neither shows in a diff. It is also why only
  the eight dark-interior palettes ship: the other eight fill with a bright colour and have no job in a
  dark UI.
- **The SDS faces are bitmaps in a TrueType wrapper** — 128 font units per pixel exactly, so sampling
  each pixel cell's centre recovers the original bitmap losslessly. `sdsfont.js` asserts that grid rather
  than assuming it.
- **Glyphs are placed on the em box, never the ink box.** Ink-centring rescales each glyph to fill its
  tile, which flattens `d` and `D` to the same height — and `case = size/rank` is the ASCII scheme's
  primary encoding.
- **Compass suffixes say which sides are EDGES**, not which sides have neighbours. `-c` is solid interior;
  `-nswe` is an isolated tile.
- **Floor lighting is four times of day** (`day`/`dusk`/`morning`/`night`), not a brightness ramp. The
  **wall** axis (`bright`/`lit`/`dim`/`dark`) *is* a true brightness ladder. Only the wall axis can carry
  a lighting/FOV effect.
- **Godot needs a sprite's frames horizontally adjacent** (`animation_columns = 0`), which is what makes
  the `_0`/`_1` convention animate with no code. `packsheets.js` holds that and `tools/check-packed.js`
  re-derives it from `index.json` — get it wrong and the sheet still renders, just animating a sprite
  against its neighbour, so nothing else would catch it.
- **The `frames` column does not tell you a sprite's frame count.** It records DawnLike's original 2-frame
  idle convention, so the six 4-frame player figures read `2` on `_0`/`_1` and `1` on `2`/`3`, and all 16
  Priest files read `1`. Group by **filename stem** and treat `frames` as a cross-check. `role` is no good
  as a key either: it is not unique (`ore/black` is four sprites) and some roles carry a sentence of prose.
- **A bare `2`/`3` suffix is a frame only when the same stem also ships `_0`.** Otherwise
  `Decor_sign-number-2` and `Glyph_digit-2` — a door sign and the ASCII glyph for the character `2` — get
  silently welded into animations of things that do not animate.
- **Never leave a NUL byte in a source file.** Git treats the file as binary, so it shows **no diff** in
  review, and `grep`/`sed` skip it silently. A `'\0'` map-key separator works perfectly and still costs
  you reviewability.

## Known open issue

`wall/blue` and `wall/orange` have a **fully blank `flat` peering piece** in all four lighting steps — an
autotiling hole in two themes DUNGEON.md actively uses. `pit/chasm-*-center` and `tile/light-0` are blank
*correctly*; these two are not.
