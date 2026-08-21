# Working in this repo

Project knowledge for anyone — human or agent — editing Neomoria's design bible. See
[README.md](README.md) for what the repo is and [`docs/VISION.md`](docs/VISION.md) for the design's north star.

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

## The house conventions — read them before editing any doc

**This file owns them.** They bind every doc in `docs/`, including edits made by other agents. The first
three get broken most often:

1. **No history in the prose.** Edit statements **in place**. Never append "(was X, now Y)",
   "(LOCKED &lt;date&gt;)" or "(resolved &lt;date&gt;)". Git is the record of change. No session logs and no
   dated change-history anywhere in `docs/`.
2. **Cross-references are name-anchor links, never numbered.** Point at a section with an anchor link to
   its **name-slug** — same-doc `(#the-six-stats)` or cross-doc `(STATS.md#the-six-stats)` — never a bare
   "section N". **Headings carry no leading section numbers**, so anchors are name-based and survive
   reordering. If you add or rename a heading, fix the links pointing at it — then run
   `node tools/check-links.js`.
3. **Single source of truth — link, don't re-explain.** State each fact in full only in its owning
   doc/section; everywhere else, link to it rather than repeating the reasoning. This bible was
   de-duplicated once; do not reintroduce the duplicate paragraphs.
4. **Each topic doc stands on its own** and is the single source of truth for its area.
   [`docs/VISION.md`](docs/VISION.md) is the north star and indexes them;
   [`docs/PLAN.md`](docs/PLAN.md) is the build sequence. Both **point at** the topic docs and never
   restate them.
5. **Every doc states current intent, not how it got there** — read any of them as "what is true now."
6. **Don't revert settled decisions to older phrasing.** E.g. mobile backgrounding is **pause-only**
   (not "resume exactly where you were"); stats and resource pools are **emergent** (no "max stats"
   target, no numeric stat soft-cap); a pool **is** its stat term (no base, no floor, no per-class rate).
   Change a decision by editing the statement in place, not by pasting back the old wording.

### The two entry-point docs, and the difference between them

- [`docs/VISION.md`](docs/VISION.md) — **what the game is and why**: the vision pillars, the Umoria
  lineage and where we diverge, the three-repo split, and the index of the bible. Evergreen.
- [`docs/PLAN.md`](docs/PLAN.md) — **the build sequence for the `neomoria` code repo**, in Phases 0–3,
  each with a named exit criterion. It plans *the build*, not the design; design decisions land in the
  topic doc that owns them.

**Do not move design statements into PLAN.md**, and do not put build sequencing into a topic doc. A plan
that also owns design facts becomes the thing every other doc links into, and then it can no longer be
re-sequenced without breaking them — which is exactly what the split exists to prevent.

## Run the checks

Cheap, and each catches a class of error that leaves no visible trace in a diff:

```bash
node tools/check-links.js       # every intra-repo link + #anchor resolves
node tools/check-glyphs.js      # no ASCII glyph claimed by two of the three glyph tables
node tools/check-generated.js   # committed art still matches what the tools produce (includes verify)
node tools/check-packed.js      # committed sheets match the ledger; cells in bounds; frames + panels
```

Plus the balance harness, which is a different kind of tool and reads differently:

```bash
node tools/balance/reports.js   # the math docs' own assertions, made to run
node tools/balance/page.js      # the same run as a page — writes tools/balance.html
```

It is the executable mirror of every number in the bible — the scaling spine, combat resolution,
statblocks, monster AI, loot, the equipment tables, ability magnitudes, the economy and the roster
budgets — and it holds **228 assertions** across them. A tool, not game code, in the same sense as
`dawnlike/scenes.js`. Pass a topic to run one report:
`mlvl` · `xp` · `pools` · `resolution` · `statblock` · `balor` · `viewport` · `ai` · `equipment` ·
`loot` · `abilities` · `economy` · `classes` · `biomes`. The last two are the **cross-system** ones —
they score the six kits against *each other* and the biome rosters against the kits, on
`encounter.js`, and they are where a mis-tune shows up that no single-system report can see.
**`page.js` renders that same run as `tools/balance.html`** — a
throwaway viewer, gitignored exactly like `dawnlike/review.html`, and for the same reason: *a preview
only catches what it is asked to notice.* It re-implements none of the assertions; `reports.js` records
each one as it runs and the page reads them, so the two cannot disagree.

**A failing assertion here is a finding, not a crash:** it means a doc claims
something the arithmetic does not support, and the fix belongs upstream in the doc. It exits non-zero
while any claim is unmet, so it is *not* a commit gate the way the four above are — check that the
failures you see are the ones the docs already acknowledge as open. **The docs are authoritative**; when
the two disagree the harness is the bug, except where the harness is what proved the doc wrong.

**Every assertion currently passes.** One question is **watched rather than asserted**, and the
distinction matters: *how far a brighter light widens the ranged advantage* is printed every run
(peaking `1.99×` at radius 6) with **no bound on it**, because three of the largest terms in it —
kiting, breaking contact, and gap-closers as movement — are decisions a player makes and the model
does not simulate. **It is deferred to the play pass.** Do not add a bound back; a bound on a
half-measured quantity either catches nothing or fails forever at a number nobody can act on.
[RESOLUTION.md](docs/RESOLUTION.md#engagement-distance--the-dial-that-was-setting-melee-against-ranged) carries the reasoning and
both levers, measured.

**Two things about that watch are worth knowing before touching it.** **The peak sits at the ranged
weapon's range**, because engagement is `min(light_radius, weapon.range)` — the Mage and Priest carry
range-6 implements and 6 is where the column peaks. And **the roster lever is the weak one**: taking a
biome from 44% to 69% shooters moves the peak only `2.03×` → `1.85×`, where implements at 6 → 4 move
it `2.03×` → `1.30×`. This doc and RESOLUTION.md both used to claim the opposite.

**What the finding is worth was wrong twice, and the two-column split is the correction.** Scored
across all six classes the ratio peaks at `3.22×`; scored on the four the harness can represent —
Warrior and Paladin against Mage and Priest — at `1.99×`. The gap is the **Rogue** (a documented
*ceiling*, because break-contact and re-stealth are unmodelled) and the **Ranger** (whose control
scores as zero damage and which is never hit at radius ≥ 4). Both columns print; only the left one is
ever reasoned from. **The melee side has the mirror-image gap** — the Warrior's Charge is scored as
damage-plus-control with **no movement**, so its approach cost is an over-estimate too, and the
Paladin has no gap-closer at all.

**A green run is INTERNAL CONSISTENCY, not balance.** Every magnitude in the bible still carries
[GENERATION.md's `†`](docs/GENERATION.md#notation) — *the value Phase 0 measures and the balance pass
overwrites* — and none of it has met a player. What the harness proves is that the docs agree with their
own arithmetic and with each other; what it cannot prove is that any of it is fun. So treat a passing
assertion as "this claim is not self-contradictory", and expect the whole constant table to move once
there is something to play. The **formulas and the rules** are the decisions; the numbers are scaffolding.

**Do not "fix" one by weakening its assertion.** Findings closed properly across these passes each
changed a **rule** rather than a number — worth knowing before editing near any of them:

- **A CURSE IS A FLAG OVER THE LADDER, NOT A RUNG OF IT.** As rung 0, `cursed` and `epic` were
  mutually exclusive, so a cursed item was never worth wearing and the lock was pure punishment with
  no upside reachable anywhere in the design. Worse, cursed sat at the **top** of the ID-on-drop curve
  at 95% — so an unidentified item was cursed **under 1%** of the time and the gamble the docs
  described did not exist. It now rolls independently at a flat 15%, can ride any quality, locks the
  slot and delivers `0.75×` until cured — and **the cure restores the item completely**, so a curse
  costs gold and tempo, never the item. Two things fall out that no amount of retuning the old rung
  could reach: a cursed Legendary is a real decision, and the *unidentified* pool — already the
  richest slice of the drop stream, because ID-on-drop falls as quality rises — is exactly where the
  risk lands. **Do not reintroduce a negative quality row**; an assertion guards the ladder against it.
- **The uncurse fee keys off VALUE, not `iLvl`.** A flat `60 + 8·iLvl` charged the same 300g to
  unstick a common as to free a Unique, which ran backwards against the only decision the fee governs.
- **Perception is a SENSE RADIUS, not a crit coefficient.** STATS.md always called it "a passive
  detection radius … your information economy"; the harness implemented it as a term in `critChance`
  and nothing else, so the Rogue's `+3` — the highest in the roster — bought crit. It now gives
  `SENSE_BASE + percep` tiles of knowing-something-is-there, with **no light and no noise**, and it
  never permits targeting. That separation is what makes a lightless build playable: every class
  senses further than a torch lights, so a dark character is *informed*, not blind.
- **THERE IS ONE DETECTION SYSTEM, AND NOISE IS THE LOW END OF STEALTH.** Not a second channel with
  its own radius and its own roll — `stealth(p)` already carries armor weight and light radius, and
  *loudness is simply that score going negative*. Its one job is to **widen `reach`**, the gate at
  which the single contest may run; everything about *whether* you are noticed stays in the contest.
  A searching creature re-rolls that same contest, which is the entire mechanism for "it heard you".
  **The asymmetry is load-bearing and was measured:** loudness widens the gate, quiet never narrows
  it, because Stealth is already spent inside the contest via `DISTANCE_FALLOFF` and spending it on
  the gate too counts it twice. Built symmetrically, a Rogue's reach fell to **1.8 tiles**, no roll
  ran at six, and the light dial went dead at `+0pp` for the very kits it exists for. Do not add a
  noise model, and do not let a high Stealth shrink the gate.
- **INFRAVISION IS A FLAT +N TILES, AND IT ATE THE DARKNESS RADIUS.** As a `×1.0–×1.3` multiplier over
  a 4–9 integer range it bought **zero tiles on every light source in the game** at `×1.1` — the Elf's
  and the Orc's infravision did not exist — and the Dwarf's paid 1/1/1/2/2/2 with no learnable pattern.
  Flat `+N` costs **no new numbers** (`N` *is* the old darkness column) and collapses the two mechanics
  that shared the name: unlit sight is `0 + N`, so the Hardcore fuel-out floor falls out of the bonus
  instead of being a second rule. **It is receiver-side and light noise is emitter-side** — a torch
  costs every race the same 3.00 Stealth while showing a Dwarf 7 tiles and a Human 4, so infravision is
  sight you are never charged for. Do not reintroduce a multiplier, and do not feed `sightRadius` into
  `stealthOf`; an assertion guards each.
- **DARKNESS DOES NOT TOUCH PERCEPTION.** `DARK_PERCEP_PENALTY` was 6 against a `SENSE_BASE` of 6 —
  wired up it would have zeroed a Warrior's sense radius in the dark, contradicting "a sense radius …
  needs no light". It survived because it was **printed and never consumed**, the third instance of
  that bug class in this harness. Darkness costs **accuracy**; vision is what it takes.
- **A light source is a DIAL, and its Stealth cost scales with the radius you run.** At a flat
  penalty per item every upgrade was strictly brighter and therefore strictly louder, so a build that
  wanted the dark would rather carry the *worst* light in the game — a broken ladder. `cap` + `eff`
  per source means a lantern t5 dimmed to a torch's radius makes the same noise and lasts five times
  as long, so an upgrade is always an upgrade. **It is a setting, not a per-fight tap** — a dial you
  are rewarded for adjusting between encounters is a tax on the player's hands, and light is not
  important enough to the game to be worth that.
- **The light dial is a LIGHT-ARMOR decision and a no-op under plate.** `ARMOR_NOISE × 14` is 28
  points of Stealth against the whole ladder's 1.5–6.75, so a Warrior sits at the notice ceiling
  whatever it carries. That is the right answer rather than a gap to tune: **heavy armor is loud, and
  being noticed is not a cost to a kit that wants the gap closed for it.** Do not add penalties to
  make light matter to plate — an earlier pass tried a dim-accuracy penalty and it was rejected.
- **Avoiding a fight costs XP.** The share of a floor you engage IS your kill rate, so a build that
  routes around half a floor arrives ~3 clvl down by dlvl 43. Without this term the per-floor measure
  rewarded avoidance without charging for it and made the Rogue look like the cheapest melee kit in
  the game; with it the Rogue is *dearer* than the Warrior.
- **There is no "optimal radius per class" measure, and there should not be.** One was built and read
  a melee/ranged split out of it. The split was an artefact three times over: it treated every
  avoided fight as pure profit, it asked "what ONE radius for a whole descent" when the dial is a
  per-moment thing, and for the plate kits it was measuring how many sleepers a short approach leaves
  asleep rather than anything about light. A static optimum over a monotone cost lands at a corner of
  the range by construction.
- **Monster awareness is a depth ramp, and it is the coarsest difficulty dial in the game.**
  `spawn_dormant` runs `0.85` at dlvl 1 to `0.20` at dlvl 50, and **`encounter.js` now requires
  `ai.js`** — before this it did not, so the whole awareness machine was asserted in isolation and
  changed no measured number anywhere. Dropping one creature from a pack of four roughly *halves* what
  the encounter costs, which is a stronger lever than any statblock coefficient. A flat value cannot
  do this job: it makes every fight cheaper by the same factor and leaves the ladder's shape untouched.
- **A ladder has to stay FLAT, not climb.** The old assertion demanded per-encounter cost peak at the
  last biome — which nothing in DUNGEON.md claims, and which amounts to demanding the player fall
  behind. Monsters scale, the character scales, one fight keeps costing about the same. What escalates
  is *consequence* (longer floors, bigger packs, uniques), measured by `packs in a row`.
- **The Band II war-party is a cross-biome LAYER, not a biome**, and DUNGEON.md says so. Counting it
  in the biome ladder was a categorisation error that made it the difficulty "peak".
- **Melee↔ranged parity is scored against a POPULATION THE MODEL CAN REPRESENT.** Two corrections, the
  same lesson twice. First it was scored against `['pack']` — a melee-only pack, the most
  ranged-favouring encounter the game can produce — and read `2.3×`; against the real dlvl-26 roster,
  `1.4×`. Then it was scored across **all six classes**, two of which the harness cannot model, and the
  residue was reported as a design finding for a long time. **A yardstick is not a population, and a
  population containing members you cannot measure is not one either.**
- **A sub-biome whose escalation is a STATUS is exempt from the danger check.** The Flooded Deeps
  escalates `held` and statuses are not simulated at all, so an HP mean is structurally blind to it.
  The Frozen pocket escalates *damage* and is therefore the one sub-biome the check can honestly test.
- **Stamina belongs to the DEX-primary classes.** `K_SP` multiplies `DEX + STR/2`, so a
  DEX-primary class's growth column lands full-weight and a STR-primary one's at half. `K_SP` cannot
  reorder it in either direction, and there is no longer an `SP/lvl` rate to trade against it.
- **THERE IS NO MODIFIER. EVERY FORMULA READS THE RAW SCORE.** No subtracted neutral, no divisor, no
  rounding — `statMod` does not exist and neither does `_PER_MOD` in any constant name. The divisor
  went first (every consuming formula already carries its own coefficient, so it was one free parameter
  counted twice, and the `floor` on top discarded the odd point — roughly half of all small upgrades
  resolved to nothing). Then the `−15` went, and **it was deleted rather than redistributed**:
  `k·(stat − 15)` is `k·stat − 15k`, and that trailing constant is an *intercept*, which every formula
  already carries under its own name (`CRIT_BASE`, `CARRY_BASE`, `STEALTH_BASE`, `PROF_MASTERED`, the
  contest's 50). Absorbing it into those constants was tried and reverted — it keeps the offset while
  making the constants ugly and gaining nothing; the measured drift from simply dropping it is 0.6–1.3
  contest points. **The gain is one number-space instead of two**, and every stale-neutral bug in this
  repo traces to having had two. Do not "simplify" a modifier back in.
- **A coefficient is sized against the ENDGAME STATLINE, never against a stat's raw magnitude.** That is
  why `DMG_PER_STAT` reads `0.0886` and not something legible. When the statline changes shape — a new
  growth rule, a bigger gear line — **rescale every stat coefficient by the ratio the endgame primary
  moved**, or every measured outcome shifts with it. Skipping that is not subtle: a 21% rise in damage
  and accuracy against monster HP that did not move lands almost entirely on *short* fights, which is
  exactly where a ranged kit's free approach shots dominate.
- **The economy's three `BASE` constants are anchored at CHR 0, and chosen for CHR 15.** Once formulas
  read raw scores, `BUY_BASE` is by definition the multiplier at an unreachable score; `1.195` is what
  makes the *neutral* roll pay exactly list price. `SELL_BASE 0.221` and `START_GOLD_BASE 105` are the
  same trick for 0.350 and 300g. An assertion pins that neutral row, because the intercepts on their
  own say nothing and a silent drift here reads as "shops are cheap" rather than as a bug. Both guards
  (`BUY_FLOOR`, `SELL_CEIL`) are checked *not* to bind: a floor that clips the invested end makes the
  last points of CHR buy nothing, which is worse than no floor.
- **LEVELLING IS A PER-CLASS STAT MATRIX, AND IT ATE THE POOL RATES.** Each class spends an authored
  **150 points** across the five growable stats (CHR never grows), accumulated as
  `round(total · (clvl−1)/29)` so the total is exact and never drifts. It replaced `+1 primary per
  level` — which needed three carve-outs (*CON never grows*, *the secondary never grows*, *only the
  primary grows*), all of them artefacts of growth being flat on one line — **and** replaced
  `classHP/classMP/classSP`, since a pool is now its stat term and nothing else. That only works
  because the matrix is **dense**: a Warrior keeps Mana because its row carries a little INT/WIS.
  Two consequences: STATS.md's two `=` pool pairs became real orderings, and **the CON column now
  carries the whole Defense axis**, so it must be spread against the role budget — a first pass that
  looked sane per-class compressed the class HP spread from 3× to 1.8× and showed up as a roster-wide
  balance error, not as a Health problem.
- **Growth is INDEPENDENT of the roll, deliberately.** Proportional-to-roll growth was designed and
  rejected: it turns the free unlimited re-roll from a question of *shape* into "roll until 26 or fall
  permanently behind". Race, by contrast, reaches the statline **twice** — a flat creation mod (full
  value at clvl 1) and a **proportional** growth mod (so it compounds instead of washing out). Race
  growth is a multiplier precisely so it cannot go stale when magnitudes move, and so a penalty lands
  hardest on the stat its class actually lives on.
- **The statline split is MEASURED, not targeted.** It reads ~9 / 22 / 69 across creation, levelling and
  gear, on an endgame primary near 260. That is close to the `10 / 20 / 70` the docs used to assert,
  but **it is not the same claim**: the old figure only held because the assertion subtracted the
  neutral score of a *previous* stat scale, and the shares are now per-class and banded rather than
  pinned. They cannot all be hit exactly — creation is a fixed +24 for everyone, so a class's share of
  it moves only when its other two sources do, and equalising the three shares means equalising the
  growth columns, which is the one thing the matrix exists to vary.
- **The gear reference is the MEDIAN OF 200 SEEDS AT DLVL 50, not one seed at dlvl 43.** Both halves of
  that were wrong at once and each was worth about 5%: a single seed lands anywhere in a wide band, and
  **seven floors of iLvl-30 drops follow the level cap** — the character stops levelling, the kit does
  not. `GEAR.end` is `+178` primary; the drop weights (`W_LEG_GROW 0.45`, `W_UNIQUE 0.1→0.6`) are set
  from the OUTCOME they seat — **4–6 Legendary and 0–1 Unique slots on a finished character** — rather
  than from a drop rate that reads well.
- **`LINE_BASE` carries most of a shallow stat line.** At a flat split, early gear fell to half the
  threat curve — the old `max(1, …)` floor had been silently propping shallow items up, and it stopped
  biting once magnitudes grew. `6.75 / 0.33` restores the curve's shape.
- **A POOL IS ITS STAT TERM — no base, no floor, no rate.** `HP_BASE`/`MP_BASE`/`SP_BASE` went with the
  modifier: a base existed to stand in for an early pool that a subtracted neutral had made small or
  negative, and reading the raw score a creation roll of CON 24 *is* 57 Health. The `max(0, …)` floor
  went for the same reason — **a raw score cannot go negative**, so the guard had nothing to guard. The
  consequence is real and wanted: a dumped stat now contributes *a little* rather than exactly nothing,
  which is what a stat feeding a pool should mean.
- **Evasion stopped letting Mobility fund Defense.** `EVA_PER_DEX` holds the gear-fed term low; durability
  now tracks the Defense axis at `+0.89`, from `−0.06`.
- **Mitigation and control gained magnitude axes**, so all 71 active ability rows resolve — 32 of them
  previously cost a resource and did nothing the system could see.
- **`Brute` may not compose with `Pack`/`Swarm`/`Ranged`/`Caster`**, which alone fixed both the band II
  difficulty peak and the dragon smear.
- **`raceHP` IS RETIRED.** It was a ±15% share of a per-class Health rate, and that rate no longer
  exists — against a pool that is nothing but its stat term it would have been worth ±4 Health for a
  whole run. Race durability
  lives in the **CON column of the growth table**, which keeps the property the ±15% was introduced to
  get (a *share* of what the class already buys, never a flat grant) with one race mechanism instead
  of two. It does now compound with gear CON, which the old term was built to avoid; that is
  acceptable because a proportional lean is bounded by the class's own column.
- **Encounters are scored against tagged creatures, never the untagged standard block.** That block is
  a yardstick for the `mlvl` curve; nothing in the bestiary ships without an archetype, and measuring
  against it invented deaths at dlvl 2 and hid a 3× ranged advantage.
- **A BOSS IS TUNED BY LENGTH, AND ONLY BY LENGTH.** Every time the player's endgame statline has moved,
  the Balor's answer has been its **HP multiplier** (`×14` now) and never its damage, which sits *below*
  the roster average at `×0.9`. A boss that hits hard enough to threaten plate kills a Mage in six
  turns, and every class has to be able to finish the game. The number to watch is the raw-trade ratio:
  `0.79`, close enough that the kit decides the fight rather than the statline.
- **BULK DOES NOT STACK WITH BULK.** `Brute` may not compose with `Stationary`, alongside the four it
  already could not take. The other four are barred for adding something no multiplier prices; this one
  is barred for pricing the *same* thing twice — both are bulk tags, so composed they give **×2.24 HP
  and ×1.56 armor**, which is boss-adjacent on a band-I floor. Exactly one row did it (`Slugs / snails`,
  at **70%** of a character's Health at dlvl 7 against 43% for the next-worst thing in its biome) and it
  was the largest single term in the band I → band II cliff.
- **THE BIOME LADDER'S BAND WAS A CONTENT PROBLEM, NOT A CHECK PROBLEM — and this is the cautionary
  one.** The `1.5×` bound on `max/min` over the mainline read `1.57×`, and it was once *removed* on the
  argument that it was over-constrained by its neighbours and carried no claim of its own. That
  reasoning was wrong. The real cause was **composition**: band I was two-thirds skirmisher/swarm/thief
  (3–11% of Health each) while Raw Caverns was two-thirds brute/stationary/ranged (30–70% each). Four
  archetype corrections later the same bound reads `1.33×` untouched. **Tune the content before you
  re-argue the check** — and note that the second assertion beside it is a genuinely different claim,
  not a restatement: band I must be gentler than the body of the game but only *slightly*, floored at
  `0.75×` and measuring `0.78×`.
- **A SEAM MAY NOT BE A CLIFF.** The transition bound was tightened from `2×` to `1.5×`, because
  "ramp, not cliff" (DUNGEON.md) is not satisfied by a step that may double what an encounter costs. The
  band I seam was the only one near the old bound at `1.72×`, and it came down with the roster tune.

The last two of the four above guard different things and neither implies the other: `check-generated.js` re-runs the sprite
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

## The blank `flat` pieces — a guarded artifact, not an open issue

`wall/blue` and `wall/orange` have a **fully blank `flat` peering piece** in all four lighting steps —
checked against the pixels, the only two of the twelve that do, and both Ruined Deeps themes.
`pit/chasm-*-center` and `tile/light-0` are blank *correctly*; these two are not.

**It cannot be reached, and that is guaranteed rather than hoped for.** A drawn wall is a closed loop, so
every drawn cell has at least two drawn neighbours, and `|mask| ≤ 1` is **an assertion with no carve
exempt** — backed by a no-nub post-pass that fills or clears any wall cell with fewer than two wall
neighbours, run *after* connectivity so it cannot undo the repair
([the rule](docs/GENERATION.md#two-placement-constraints-the-art-imposes)). So `flat` is never placed and
the blank pixels never render. Do not "fix" the sprites; **do not weaken the assertion**, which is the
only thing standing between them and a live theme. The one real consequence is that
[the maze floor](docs/GENERATION.md#deferred--what-phase-0-and-the-balance-pass-decide) stays parked: it
is the one carve that legitimately keeps 1-cell wall pillars, so it would need an exemption from the
no-nub pass, which in turn would bar it from these two themes.
