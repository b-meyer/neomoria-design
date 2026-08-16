# Credits & asset attribution

This repository **redistributes third-party art**, so this file is a licence obligation rather than a
courtesy.

## Two licences — which covers what

| Path | Licence | Credit required |
|------|---------|-----------------|
| `docs/`, `README.md`, `CLAUDE.md`, this file | **MIT** ([LICENSE](LICENSE)) | no |
| `tools/*.js`, `dawnlike/*.js` | **MIT** | no |
| `dawnlike/recolor-spec.tsv`, `dawnlike/manifest.csv` | **MIT** | no |
| `dawnlike/named/` — 5,350 upstream sprites | **CC-BY 4.0** | **yes** — DragonDePlatino + DawnBringer |
| `dawnlike/font/` — the two `SDS` bitmap faces | **CC-BY 4.0** | **yes** — same |
| `dawnlike/generated/` — our 415 derivative sprites | **CC-BY 4.0** | **yes** — same |
| `dawnlike/packed/*.png` — the four game-ready sheets | **CC-BY 4.0** | **yes** — same |
| `dawnlike/packed/index.json` — the `name → (sheet, cell)` map | **MIT** | no — it is coordinates, not pixels |
| `dawnlike/image_names.tsv` | **CC-BY 4.0** (via DawnLikeAtlas) | credit DawnBringer; see [below](#and-thanks-to-tommy-ettinger-whose-repackaging-we-actually-consume) |

**The short version: everything is freely reusable. The code and the writing ask nothing of you; the art
asks that you name DragonDePlatino and DawnBringer.**

Why our own derivative sprites are **not** MIT even though we made them: a tier recolor rewrites a PNG's
palette chunk and copies the pixel data through **byte-for-byte**, so the file embeds DragonDePlatino's
image data. That is not ours to relicense — we can license our contribution, not his. MIT would also be
actively harmful there, because it carries no attribution-to-original-author mechanism, so a downstream
user could satisfy MIT in full while unknowingly breaching CC-BY. Details in
[our derivative art](#our-derivative-art-is-cc-by-40-as-well--take-it-and-use-it) below.

## DawnLike — DragonDePlatino & DawnBringer

**Licence: [CC-BY 4.0](https://creativecommons.org/licenses/by/4.0/)**

- **DragonDePlatino** — the tileset art.
- **DawnBringer** — the **DawnBringer 16** palette every sprite is drawn in.

Canonical distribution: **[DawnLike 16×16 Universal Rogue-like Tileset v1.81](https://opengameart.org/content/dawnlike-16x16-universal-rogue-like-tileset-v181)**
on OpenGameArt.

### And thanks to Tommy Ettinger, whose repackaging we actually consume

The sprites here did not come from the OpenGameArt zip. They came from
**[DawnLikeAtlas](https://github.com/tommyettinger/DawnLikeAtlas)**, Tommy Ettinger's repackaging, whose
`renamed/` folder is DawnLike already **split one PNG per sprite and named** — original DawnLike ships
combined spritesheets with no per-sprite names at all. That split, and the `image_names.tsv` grid that
records which name sits at which sheet cell, are his work and they saved this project the entire job of
slicing and identifying 5,350 sprites.

DawnLikeAtlas is itself CC-BY 4.0, and **its licence asks only that DawnBringer be credited** — Tommy
Ettinger claims no rights of his own over the repackaging and does not request attribution for himself.
This acknowledgement is therefore a courtesy, not a condition, and it is here because the work deserves
saying out loud.

The tileset's own bundled `README.txt` states the terms:

> *"Dawnlike is registered under a CC-BY 4.0 license, meaning that you are free to redistribute or edit
> any part of this tileset as long as you do not take the credit for it."*

**We do not claim credit for this art.** The art is DragonDePlatino's and the palette is DawnBringer's; our
contribution is the *decisions* about which sprite plays which role, and a small set of derivative edits
listed below.

> **Changes were made.** This project modifies DawnLike: sprites are recolored along material ladders,
> a small number are edited pixel-by-pixel, and the ASCII glyph tiles are rasterized out of the bundled
> SDS fonts. CC-BY 4.0 requires that modification be *indicated* wherever adapted material is
> distributed — a separate condition from crediting the author, and the one that is easy to miss because
> the tileset's own README does not spell it out. The table below is that indication; the same statement
> must accompany the in-game credits and the store page.

### The Platino sprite — a condition, not a nicety

The same `README.txt` requires:

> *"Inside `Reptiles.png` you will find a Platino sprite. If you use Dawnlike, you MUST use this sprite and
> hide him very well!"*

Honoured. It is `Reptile_platino_0/1` in our naming — a two-frame silver winged dragon — and it ships. Its
hiding place is documented in
[docs/DAWNLIKE.md](docs/DAWNLIKE.md#the-platino-easter-egg--name-yourself-platino-and-the-balor-wears-his-skin).

## What is vendored here, and what we changed

| Path | Contents | Ours? |
|------|----------|:-----:|
| `dawnlike/named/` | 5,350 upstream sprites, **pixel-for-pixel as DragonDePlatino drew them**. Only the *filenames* are ours — split one sprite per PNG and renamed into a greppable scheme by `rename.js` | no |
| `dawnlike/font/` | `SDS_6x6.ttf`, `SDS_8x8.ttf` — the bitmap fonts from the same distribution's `GUI/` folder, unmodified | no |
| `dawnlike/generated/` | 415 derivative sprites: **290** palette-swapped material tiers, **31** hand pixel-edits, **94** ASCII glyph tiles rasterized from the SDS fonts | derivative |
| `dawnlike/packed/` | The same pixels rearranged for a game engine: four 16×16-cell sheets holding all **3,716** shipping sprites, plus `index.json`. No sprite is altered — `packsheets.js` remaps each one onto a shared 17-entry DawnBringer palette and blits it, so a packed cell is pixel-identical to its source | derivative (arrangement only) |
| `dawnlike/image_names.tsv` | Tommy Ettinger's grid reference from DawnLikeAtlas: which sprite name sits at which sheet cell. `rename.js` reads it to build `named/`. Included for provenance, unmodified — **not our work**, though it is substantively a factual index of generic Angband/NetHack vocabulary rather than authored expression | no |
| `dawnlike/manifest.csv`, `recolor-spec.tsv`, `*.js` | The ledger and the tools — which sprite plays which role, and how each derivative is produced | ours |

`manifest.csv`'s `origin` column records the provenance of every single file: `atlas` for upstream pixels,
`edit` and `glyph` for ours.

## Our derivative art is CC-BY 4.0 as well — take it and use it

**`dawnlike/generated/` is offered under the same [CC-BY 4.0](https://creativecommons.org/licenses/by/4.0/)
terms as the tileset it derives from, crediting DragonDePlatino and DawnBringer.** If you want the 290
material tiers, the ASCII glyph alphabet, or the numbered door signs, they are yours on those terms.

Two reasons that is the honest answer rather than a generous one:

- **CC-BY lets us choose, and any other choice would be worse for you.** Unlike CC-BY-**SA**, CC-BY does
  not force an adaptation onto the same licence — §3(a)(4) only forbids terms that would stop recipients
  complying with the original licence. So we *could* put different terms on our contributions. There is no
  upside: the underlying pixels stay CC-BY no matter what we say, so a second licence layered on top would
  only add friction for anyone trying to reuse this.
- **Most of it is barely ours to license.** A material tier is produced by rewriting a PNG's palette chunk
  and **copying the pixel data through byte-for-byte** — the image data is literally DragonDePlatino's, and
  the creative contribution is a colour-mapping decision. The ASCII tiles are DawnLike font glyphs scaled
  2× on an integer grid. Only a handful of the 31 hand edits (the Priest figure, the spiked axe) involve
  real original drawing. Asserting a separate copyright over the rest would be a stretch we have no
  interest in making.

**Nothing obliges us to publish any of this.** CC-BY grants permission to share and adapt; it imposes no
duty to redistribute either the original or our adaptations, and it has no share-alike clause. We commit
`generated/` because passing the art along is a goal, not because the licence demands it.

> **A committed copy of derived art can go stale**, so `node tools/check-generated.js` re-runs the whole
> authoring chain and fails if any output moved by a byte. That is what keeps "these pixels came from these
> tools and this spec" a checkable claim rather than a hopeful one.

## Still owed at ship time

Attribution is satisfied *for this repository* by this file. Two further placements are required and are
tracked in [docs/DAWNLIKE.md](docs/DAWNLIKE.md#plumbing). Each needs all three CC-BY elements, not just
the names:

| | Credit both authors | Link the licence | State that changes were made |
|---|:--:|:--:|:--:|
| This repo (here) | ✅ | ✅ | ✅ |
| **In-game credits screen** | ☐ | ☐ | ☐ |
| **Distribution / store page** | ☐ | ☐ | ☐ |

The obligations above bite because the packed tileset **ships inside the game**, not because the art sits
in this repo — though committing it here is a redistribution too, which is why this file exists at all
rather than waiting for release.

## The fonts are CC-BY, not OFL

Worth stating explicitly because it is easy to assume otherwise: the `SDS` faces follow the tileset's
licence, so they carry the **same attribution obligation as the sprites** rather than a font-specific one.
Anything rasterized out of them — including the town's numbered door signs and the entire ASCII glyph
alphabet — is DawnLike-derived, not original art.
