# Licensing & IP — hard constraints

**Goal:** ship **code** under **MIT** with zero GPL contamination; ship **assets** under
permissive terms (MIT / CC0 / CC-BY). Code and art can carry different licenses in the same
repo — that's normal and fine. What matters: nothing copyleft (GPL / CC-BY-SA) touches
either. These are constraints, not preferences: a breach here is not a bug to fix later, it is a
relicensing event.

> **This repo already does it.** `LICENSE` is **MIT** and covers the design documents, the tools and the
> authored data; everything under `dawnlike/` is **CC-BY 4.0** with credit to DragonDePlatino and
> DawnBringer ([CREDITS.md](../CREDITS.md) carries the per-path table). The one subtlety worth knowing
> before applying the same split to the game repo: **our own derivative sprites cannot be MIT.** A tier
> recolor copies the original pixel data through byte-for-byte, so the file embeds art that is not ours to
> relicense — and MIT would be actively unsafe there, carrying no attribution-to-original-author
> mechanism, so a downstream user could satisfy it in full while breaching CC-BY.

## Why GPL is the thing to avoid

**Background:** Umoria's lineage is GPL-encumbered.
- Umoria **5.6+** is **GPL-3.0-or-later**.
- Umoria **5.5.2 and older** is **GPLv2 + Public Domain** (via the Free Moria project).
- The original Koeneke release used a restrictive non-commercial license.

GPL is copyleft: linking to or deriving from GPL code would force Neomoria to be GPL,
which is incompatible with our MIT goal.

## Rules we follow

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
   copyleft for assets). *(In practice we author **no from-scratch sprite art** — all sprites are
   DawnLike-derived ([Art — DawnLike-derived only](DAWNLIKE.md#art--dawnlike-derived-only)); this rule
   chiefly governs audio and fonts.)*
5. **DawnLike attribution (CC-BY 4.0):** our primary tileset requires crediting **both
   DragonDePlatino and DawnBringer**. Put the attribution in `CREDITS.md`, the in-game
   credits screen, and any distribution page. The DawnLike art remains CC-BY 4.0 — we do
   **not** relicense it as MIT; we bundle it and comply with attribution. Our own sprite additions
   are **DawnLike-derived** recolors/edits, so they are **derivative works** that stay
   **CC-BY** (crediting DragonDePlatino + DawnBringer) — **not** relicensed MIT. (Only genuinely
   original assets like audio could be MIT/CC0.)
6. **Fonts:** SIL OFL or similar permissive fonts only. *(In practice the two `SDS` faces we use come
   from the DawnLike bundle and are **CC-BY 4.0, not OFL** — they clear the "similarly permissive" bar
   but carry the tileset's attribution obligation, [GUI & fonts](DAWNLIKE.md#gui--fonts).)*
7. **Dependencies:** vet every Godot addon/library for a permissive license before use
   ([Dependencies & tooling licensing](TECH.md#dependencies--tooling-licensing)).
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

## Attribution is a property of this repo, not a ship-time task

The moment `dawnlike/named/` and `dawnlike/font/` were committed, this repo became a *redistribution* of
DawnLike, so CC-BY applies to the repo itself. [CREDITS.md](../CREDITS.md) carries all **three** required
elements — credit DragonDePlatino and DawnBringer, link the licence, and state that changes were made.
That third one is the easy one to drop: the tileset's own README never mentions it, and shipping just the
two names satisfies the README while still breaching the licence.

DawnLike's licence itself is **settled, not a gate**: CC-BY 4.0, stated identically by the OpenGameArt
page, the bundled `README.txt` and the DawnLikeAtlas `LICENSE.txt`
([License](DAWNLIKE.md#license--cc-by-40-corroborated-three-ways)); the README explicitly permits editing
and redistribution with attribution, which covers the recolor bake. **No share-alike exposure.** What
remains is compliance, including the required **Platino** sprite easter egg
([The Platino easter egg](DAWNLIKE.md#the-platino-easter-egg--name-yourself-platino-and-the-balor-wears-his-skin)).

## References
- [CREDITS.md](../CREDITS.md) — the per-path licence table and the attribution text
- [DAWNLIKE.md](DAWNLIKE.md) — the tileset's licence, corroborated three ways, and the art policy
- [TECH.md](TECH.md#dependencies--tooling-licensing) — engine, language and dependency licensing
- [VISION.md](VISION.md) — the clean-licensing goal as a project pillar
