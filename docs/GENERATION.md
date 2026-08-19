# Neomoria — Floor Generation

> **Status: algorithm drafted; every constant provisional.** [DUNGEON.md](DUNGEON.md) fixes *what* a
> floor is — the biome ladder, the rosters, the threat schedule — and its
> [Layout generation](DUNGEON.md#layout-generation) fixes the *shape* of the generator. This doc is the
> **algorithm**: the pipeline in pseudocode, the formula behind every stage, and one parameter table
> covering every biome, sub-biome and the town.

> **There is a working preview of everything below.** `review.html`'s **Scenes** tab
> ([review.js](DAWNLIKE.md#plumbing)) runs this pipeline and renders **a full level per biome** — sized by
> [Stage 2](#stage-2--floor-size) at the depth each biome is shown at, populated by
> [Stage 7](#stage-7--populate)'s counts, carved by the mode its row names and resolved through
> [Stage 8](#stage-8--tile-resolution-the-peering-pass)'s peering rules. It is a second implementation and
> so a drift risk — this doc is authoritative — but it is the only *executable* check that the algorithm
> produces a coherent floor, and it has caught several errors in this spec that prose review did not.

> **This doc pins numbers, and that is deliberate.** The rest of the bible defers numbers to the balance
> pass, because a number without a playable build is a guess. An *algorithm* is different: unbound
> constants cannot be implemented, and Phase 0 ([Phase 0 viability gate & open technical questions](TECH.md#phase-0-viability-gate--open-technical-questions))
> cannot measure what does not run. So every constant here carries a **starting value marked `†`**,
> meaning *this is the value Phase 0 measures and the balance pass overwrites*. The **formulas** are the
> decision; the **table** is scaffolding. Changing a `†` value is a balance edit, not a design one.

## What this doc owns, and what it does not

| Owned here | Owned elsewhere |
|---|---|
| The pipeline, its stage order, and the pseudocode for each stage | Which biome sits at which depth, and what lives in it — [the biome ladder](DUNGEON.md#preliminary-biome-ladder) |
| Every generation formula and its constants | Which creature introduces which threat, and when — [the ledger](DUNGEON.md#the-ledger--first-seen-depths-indicative-sketch) |
| The RNG stream discipline that makes determinism and regeneration coexist | The two locked properties themselves — [Architecture](TECH.md#architecture), [Descent structure](PROGRESSION.md#descent-structure) |
| The peering-mask computation that turns a cell grid into tile references | The sheets those references resolve against — [the terrain pass](DAWNLIKE.md#the-terrain-pass--families-not-sprites) |
| The town's assembly algorithm and its invariants | What the town *is* — the shops, services and street plan, [Access & layout](TOWN.md#access--layout) |

**Clean-room.** The algorithm below is our own, derived from how Moria *plays*, not from its GPL source
([Licensing & IP](PLAN.md#licensing--ip-hard-constraints)).

---

## Notation

Pseudocode, not any implementation language. `//` comments, `←` assignment, `[a, b]` an inclusive integer
range. Grid coordinates are `(x, y)` with `y` increasing south. Four-neighbourhood is `N4`, eight is `N8`.

Every draw goes through five primitives, and **nothing else may consume randomness** — the whole
determinism story below rests on that:

| Primitive | Meaning |
|---|---|
| `rand(g, a, b)` | uniform integer in `[a, b]` |
| `randf(g)` | uniform float in `[0, 1)` |
| `chance(g, p)` | `true` with probability `p` |
| `pick(g, weights)` | one key, drawn proportional to its weight |
| `shuffle(g, list)` | Fisher–Yates, in place |

`g` is always an explicit generator. There is no ambient RNG.

---

## RNG discipline — one seed, three kinds of stream

The two locked properties look contradictory: a run must be **reproducible from its seed**, yet a floor
must **re-roll every time you visit it** ([Determinism *and* regeneration](DUNGEON.md#determinism-and-regeneration--how-both-hold-at-once)).
Three stream kinds resolve it, and the distinction between them is load-bearing enough to state as
mechanism rather than intent:

```
run.stream                      // the live stream: seeded once from run.seed, advanced by play
fork(g)          → generator    // draws ONE 64-bit key from g, returns a new generator seeded by it
substream(seed, label) → generator   // a pure function of (seed, label); consumes nothing
```

- **Dungeon floors DL1–50 fork the live stream.** Entering a floor draws exactly **one** value from
  `run.stream` and generates from the fork. Because the stream has advanced by then, re-diving DL10
  yields a different floor — regeneration. Because the advance is a *single* draw regardless of how much
  the generator consumes, **a generator change cannot desync a shared run**: add a stage, add a reroll,
  change a loop bound, and every later floor still lands on the same stream position. Without the fork,
  seed sharing would break on every generator tweak, which is the whole reason it is a fork.
- **The town DL0 uses a substream.** `substream(run.seed, "dl0")` consumes nothing from the live stream
  and depends only on the seed, so the town is **byte-identical on every visit** for a character's whole
  life while still differing between runs ([The town](#the-town-dl-0--assembled-not-carved)). This is
  what lets the town vary by seed and still be the familiar place you come home to, with nothing about
  it written to the save ([Persistence & save format](TECH.md#persistence--save-format)).
- **The biome seams use a substream too**, `substream(run.seed, "seams")`. Which biome a depth belongs to
  is drawn **once per run, not once per floor** ([Stage 1](#stage-1--biome-and-sub-biome-access)), which is
  the mechanism behind the ladder's "the biome is depth-keyed, the layout is re-rolled"
  ([Descent structure](PROGRESSION.md#descent-structure)). Fork the live stream for it instead and
  re-diving DL15 could hand you a different biome, which is the opposite of what that promise says.
- **Cosmetic dressing gets its own substream**, `substream(run.seed, "dl0-dress")`, so retuning scatter
  density can never move a building. Same trick applies within a dungeon floor: decor draws last, from a
  fork, so decor tuning cannot shift a room.

```
generate_floor(run, depth, via):
    if depth == 0: return generate_town(substream(run.seed, "dl0"))
    p ← floor_params(substream(run.seed, "seams"), depth, via)   // consumes no live randomness
    g ← fork(run.stream)                 // exactly one advance of the live stream
    return generate_dungeon(g, p, depth)
```

`via` records **which stair you took to get here** — `NORMAL` or `SUB` ([Stage 1](#stage-1--biome-and-sub-biome-access)).
It is the one input to a floor that is neither the seed nor the depth, and it exists because a sub-biome
floor is a *route*, not a depth: the same DL can be a mainline floor or a sub-biome floor depending on which
`>` you stepped on. It is a single enum on the descent state, not something the save has to store a layout
for ([Persistence & save format](TECH.md#persistence--save-format)).

---

## The pipeline

The eight stages, in order. Stages 1–7 are [the pipeline DUNGEON.md fixes](DUNGEON.md#the-generation-pipeline-per-floor);
stage 8 is the tile-resolution pass that turns the finished cell grid into sprite references.

```
generate_dungeon(g, p, depth):
    size  ← size_floor(g, depth)                // 2. dimensions
    grid  ← carve(g, p, size)                   // 3. the biome's generator mode
    stamp_hazards(g, p, grid)                   // 4. liquids, chasms, rubble
    grid  ← connect(g, grid)                    // 5. the hard invariant — may reroll
    place_features(g, p, grid, depth)           // 6. stairs, doors, vaults, lit/dark, decor
    populate(g, p, grid, depth)                 // 7. mobs, items, chests, traps
    p.walls ← pick(g, p.wall_families)          // one wall family for the whole floor — see Stage 8
    resolve_tiles(p, grid)                      // 8. peering masks → tile references
    assert_invariants(grid)                     // the self-check — see below
    return grid
```

Stage 1 is the line above this block: `floor_params` resolves the biome off the **seed**, not off `g`, so it
is the one stage of the eight that consumes no live randomness at all. Everything after it draws from the
floor's own fork, which is why a floor re-rolls its layout on every visit but never its biome.

**Stage order carries two decisions that are easy to lose.** Hazards run *before* connectivity, so a lake
can never seal a region ([Destroyed / rubble zones](DUNGEON.md#destroyed--rubble-zones)). And stairs are
placed *after* connectivity, **into the single connected region it produced** — which is why "every stair
is reachable" needs no separate check. It is true by construction, not by verification.

---

## Stage 1 — Biome and sub-biome access

### The seam is one hard transition, drawn once per run

Each mainline biome owns a depth window `[lo, hi]`, and neighbouring windows overlap. **The overlap is not a
per-floor blend of architecture — it is the range the run's single transition depth is drawn from:**

```
seams ← substream(run.seed, "seams")
t[b]  ← rand(seams, lo(b+1), hi(b) + 1)      // one seam depth per adjacent pair, per run
```

| Biome | `lo` | `hi` | Band | Seam band with the next |
|---|:--:|:--:|:--:|:--:|
| Worked Upper Mines | 1 | 8 | I | `[6, 9]` |
| Raw Caverns | 6 | 16 | I→II | `[14, 17]` |
| Crypts / Catacombs | 14 | 28 | II→III | `[26, 29]` |
| The Ruined Deeps | 26 | 40 | III | `[38, 41]` |
| The Infernal Descent | 38 | 50 | III→IV | — |

A biome then owns `[t[b-1], t[b])`, and `biome(depth)` is a lookup rather than a draw. Three properties fall
out of the bands themselves rather than needing to be enforced:

- **The seams are monotonic by construction.** The four bands are disjoint and ordered
  (`9 < 14 < 17 < 26 < 29 < 38`), so any draw from them is already strictly increasing. No sort, no retry,
  no assertion.
- **Every biome can reach both ends of its declared window.** This is what the `+ 1` buys, and it is not
  cosmetic. Each pair's windows overlap by **3 floors** — the "~2–3" the ladder calls for — but `t` has
  **four** possible values, because it may also land one floor *past* the overlap. That fourth value is the
  only one under which the outgoing biome occupies its own `hi`: drop it and the Mines top out at DL7, the
  Caverns at 15, the Crypts at 27 and the Deeps at 39, every one of them a floor short of the ladder.
- **Biome is a pure function of `(run.seed, depth)`.** That is what makes the ladder's promise literally
  true: re-diving DL10 is *always* a Caverns floor, never the same Caverns floor
  ([Descent structure](PROGRESSION.md#descent-structure)). Drawing the biome per floor instead — from the
  live stream, as an earlier pass had it — would re-roll the *biome* on every revisit, and a descent whose
  architecture flickers between two themes as you walk up and down a staircase is not a ladder at all.

### The architecture is hard, the roster is soft

Only the *layout* switches at a seam. The roster still cross-fades, because
[rule 1 of the no-cliff rule](DUNGEON.md#no-harsh-edges--the-threat-introduction-rule) is about what you
*fight*, not what you walk through — and it now fades around the run's real seam rather than a nominal
window, which turns the ramp from a chance into a guarantee:

```
k = (depth < t) ? t - depth : depth - t + 1        // 1 = the floor immediately either side of the seam
share_of_neighbour(depth, t) = max(0, ROSTER_FADE + 1 - k) / (2 · (ROSTER_FADE + 1))
```

`ROSTER_FADE = 2` †. At the seam floor the split is about 67/33 and it decays to nothing two floors out. So
a floor is one biome's building holding a blend of two biomes' inhabitants — never a half-and-half building,
which would read as neither.

### Pools, not a biome key — how the cross-biome layers spawn at all

The roster is drawn from **pools**, and a pool is not the same thing as a biome. Three of DUNGEON.md's
roster groups — the [band II war-party and elemental layer](DUNGEON.md#per-biome-rosters), the
[dragon smear](DUNGEON.md#per-biome-rosters), and the elements themselves — are explicitly *not tied to one
biome's family*, so they belong to a `CROSS` pool that is live at every depth:

| Pool | `pool_weight` |
|---|---|
| `CROSS` | `CROSS_SHARE` — `0.25` †, at every depth |
| the floor's own biome | `(1 - CROSS_SHARE)` × its seam blend |
| the neighbour across a live seam | `(1 - CROSS_SHARE)` × its seam blend |
| any other mainline biome | `POOL_TAIL` — `0.15` † |
| *on a sub-biome floor:* the sub-biome | `1 - CROSS_SHARE` |
| *on a sub-biome floor:* its host biome | `POOL_TAIL` |
| *on a sub-biome floor:* any other mainline biome | `0` |

**These are relative weights, not a partition.** They are handed to `pick`, which draws proportional to
weight, so they need not sum to anything — and they do not. Reading them as percentages is the mistake to
avoid: with a home biome, one live neighbour and `CROSS` all in play the total is `1.15`, so the home biome's
real emphasis is about 65% rather than 75%.

**The host keeps a tail on a sub-biome floor**, which is the one row here that is a taste decision rather
than arithmetic. Zeroing it was the alternative and it produced a sub-biome of the Crypts containing no undead
at all — a drowned catacomb with nothing drowned in it. `POOL_TAIL` is already the right size for "this
family is present but not what the floor is about", so it costs no new constant.

A creature's own `~DL` window fades with a trapezoid, and this is the only place one is still needed —
the biome seam is a hard switch now, so the shape survives on the roster side alone:

```
ramp(d, lo, hi, w):
    if d < lo or d > hi:  return 0
    if d < lo + w:        return (d - lo + 1) / (w + 1)      // fading in
    if d > hi - w:        return (hi - d + 1) / (w + 1)      // fading out
    return 1                                                  // the core of the window
```

`POOL_TAIL` is the term that lets a **creature's own `~DL` window be the authority**. The per-biome roster
tables place a great many creatures whose windows run past their host biome's `hi` — a cave spider to DL18
out of a Caverns window ending at 16, a wraith to DL34 out of a Crypts window ending at 28 — and that tail is
the point: a family thins out as you leave its stretch, it does not stop at a line. A pool that zeroed at its
span boundary would delete every one of those tails silently.

It needs no upper bound of its own, because it is **self-limiting**: a distant pool drops out of the
denominator entirely, since `ramp` over each of its creatures' windows is already zero there. Across the whole
descent at most **two** tails are ever live at once, which is what keeps one flat constant honest instead of
needing a per-pair table.

### Sub-biomes are opt-in, and each has its own stair

A sub-biome is never rolled onto a floor over the player's head. It is a floor you **choose**, reached by a
**sub-biome stair** — a second, visually distinct `>` ([Stairs](#stairs)) placed beside the ordinary one when
the host offers it:

| Sub-biome | Host biome | Terrain and roster |
|---|---|---|
| **Overgrown** | Raw Caverns | the fungal families and the plant/fey rows |
| **Frozen pocket** | The Ruined Deeps | DawnLike's dedicated ice kit and the frost cast |
| **The Flooded Deeps** | Crypts / Catacombs | the drowned catacomb and the aquatic cast |

**Eligibility is a seed fact; the stair itself is a floor fact.** The two are drawn from different places and
splitting them is what keeps Stage 1 free of the live stream:

```
// Stage 1, off the seam substream — no live randomness
p.sub_eligible ← host_has_sub(p.biome) and biome(depth + 1) == p.biome

// Stage 6, off the floor's own fork, where the rest of the stairs are placed
p.sub_stair    ← p.sub_eligible and chance(g, P_SUB)                      // P_SUB = 0.18 †
```

So *whether this depth could offer the branch at all* is stable for the run, while *whether this particular
visit does* re-rolls with the layout — which is the same split the rest of the generator uses, and it means
walking back up and down re-rolls the opportunity exactly as it re-rolls a vault.

> **It is a fork, not a detour.** Taking the sub-biome stair generates **floor `depth + 1`** as a sub-biome
> floor; its own single `>` continues to `depth + 2`. So the sub-biome *replaces* that mainline floor rather
> than adding one — the descent branches and rejoins, and either route costs exactly one floor. That is what
> keeps it honest in both directions: it is never a shortcut, because you descend one level either way, and
> it is never a tax, because you do not pay an extra floor of food and consumables to see it.
>
> The rest follows from that one choice. A sub-biome floor **rolls no sub-biome stair of its own** (one
> branch at a time), its `<` returns to the host floor, and the sub-biome stair is **additional** — it does
> not consume `n_down`, so the ordinary way down is always still there.
>
> **The `biome(depth + 1) == p.biome` clause earns its place twice.** The obvious job is presentational: a
> floor whose down-stair already crosses a seam offers no sub-biome stair, because that stair is already
> telegraphing the next mainline biome ([the transition room](#stairs)) and two different destinations on one
> floor is a puzzle rather than a choice. The load-bearing job is that it makes **`via = SUB` resolvable**. A
> sub-biome floor has to know *which* sub-biome it is, and because the stair can only exist where the host
> owns both `depth` and `depth + 1`, "the sub-biome of `biome(depth)`" is unambiguous — so `floor_params`
> needs no memory of the floor you came from, and `via` stays a single enum rather than a back-reference.

---

## Stage 2 — Floor size

Floors grow with depth to a hard cap ([Floor size](DUNGEON.md#floor-size--scales-with-depth-capped-for-mobile)).
Both axes reach the cap at **DL40**, so the last ten floors are all cap-sized — the marathon asymptote,
not a size you outgrow:

```
W = clamp(round(BASE_W + GROWTH_W · depth), BASE_W, CAP_W)
H = clamp(round(BASE_H + GROWTH_H · depth), BASE_H, CAP_H)
```

| Constant | Value † | Note |
|---|:--:|---|
| `BASE_W` / `GROWTH_W` / `CAP_W` | 56 / 1.0 / 96 | |
| `BASE_H` / `GROWTH_H` / `CAP_H` | 36 / 0.7 / 64 | |

The shape is **landscape**, matching the locked landscape-first orientation
([Mobile-web platform constraints](TECH.md#mobile-web-platform-constraints)). At the cap a floor is 6,144
cells — small enough that the grid itself is never the memory constraint; the budget pressure is textures
and the FOV recompute, which is what Phase 0 measures ([Performance](TECH.md#performance)).

---

## Stage 3 — Carve

One of two modes, [chosen by biome](DUNGEON.md#two-generator-modes-chosen-per-biome). Both write
the same output: every cell is `WALL` or `OPEN`, plus a **region id** per open cell for the FOV
lit-room reveal.

### 3a — Structured (rooms + corridors)

**Coarse grid → rooms → spanning tree → corridors.** The grid partition is what keeps rooms from
clustering and makes the corridor graph planar and cheap.

```
carve_structured(g, p, W, H):
    GX ← clamp(W / CELL_W, 3, 8)        // CELL_W = 16 †
    GY ← clamp(H / CELL_H, 3, 6)        // CELL_H = 11 †
    cells ← shuffle(g, all (cx, cy))
    for c in first(round(ROOM_FILL · GX · GY), cells):        // ROOM_FILL = 0.75 †
        rooms[c] ← place_room(g, p, c)

    // one spanning tree over the occupied cells, then a few loops so it is not a pure tree
    edges ← randomised_prim(g, adjacency(rooms))
    edges += sample(g, unused_adjacency, round(LOOP_FACTOR · GX · GY))   // LOOP_FACTOR = 0.15 †
    for (a, b) in edges:  tunnel(g, p, rooms[a], rooms[b])
```

A pure spanning tree gives a dungeon with one path between any two rooms, which reads as a maze rather
than a dungeon and punishes a wrong turn with a full backtrack. `LOOP_FACTOR` is the dial that buys back
alternate routes; it is the single most play-feel-sensitive constant in this stage.

**Room placement and shape.** A room sits inside its grid cell with at least a one-cell wall margin, so
neighbouring rooms can never touch:

```
place_room(g, p, cell):
    w ← rand(g, ROOM_MIN_W, min(ROOM_MAX_W, CELL_W - 2))     // 5 … 12 †
    h ← rand(g, ROOM_MIN_H, min(ROOM_MAX_H, CELL_H - 2))     // 4 … 8  †
    x ← cell.x0 + rand(g, 1, CELL_W - w - 1)
    y ← cell.y0 + rand(g, 1, CELL_H - h - 1)
    return carve_shape(g, pick(g, p.shape_weights), x, y, w, h)
```

| Shape | Weight † | Carve rule |
|---|:--:|---|
| Rectangle | 0.62 | The staple: fill the box |
| Pillared | 0.14 | Fill, then set `WALL` on every cell where `(x - x0) mod 2 == 0 and (y - y0) mod 2 == 0`, inset by 1 |
| Cross / plus | 0.10 | Union of a horizontal and a vertical bar, each `⌊2/3⌋` of the box |
| Circular / oval | 0.08 | Fill where `((x-cx)/(w/2))² + ((y-cy)/(h/2))² ≤ 1` |
| Cave-edged | 0.06 | Fill, then erode each border cell with `p = 0.35` — a worked room the rock reclaimed |

Biomes modulate these; the Ruined Deeps takes "most special-shape rooms" by halving the rectangle weight
and renormalising, which is one line rather than a second table. **The frozen pocket inherits that halving
along with the mode** — it is the same architecture iced over, so the shapes are the Deeps' shapes.

**Corridors.** A corridor runs between the two rooms' facing walls, exiting each at a door cell. The
biome's **straightness** `S` is the whole of the "straighter in the Mines, irregular in the Deeps"
character difference:

```
tunnel(g, p, a, b):
    (from, to) ← facing_door_cells(g, a, b)
    if chance(g, p.straightness):  path ← L_path(g, from, to)     // one bend
    else:                          path ← jittered_path(g, from, to)
    for cell in path:  set OPEN
    mark_door_mouth(from); mark_door_mouth(to)

jittered_path(g, from, to):
    // walk the dominant axis; at each step, with probability JITTER, step the minor axis instead
    // and allow one perpendicular ±1 excursion. JITTER = 0.30 †
```

### 3b — Organic (cellular)

Blobby caves, for the Raw Caverns and the Flooded sub-biome. **Iterations are capped**, because this is the
heavy mode and the whole floor must generate on the stair-transition beat
([Mobile-performance approach](DUNGEON.md#mobile-performance-approach)):

```
carve_organic(g, p, W, H):
    for every cell:  grid ← chance(g, p.fill) ? WALL : OPEN      // p.fill ≈ 0.45 †
    border ← WALL always

    for i in 1 … SMOOTH_ITER:                                    // SMOOTH_ITER = 4 †
        next[c] ← wall_n8(c) ≥ 5  or  (i ≤ 2 and wall_n24(c) ≤ 2)
        grid ← next

    regions ← flood_fill_4(grid)
    fill any region smaller than MIN_REGION (12 †)               // kill the specks
    link_regions(g, regions)                                     // see stage 5
```

The two-rule variant matters: `wall_n8 ≥ 5` alone leaves large featureless voids, and the
`wall_n24 ≤ 2` term — applied only on the first two passes — seeds structure inside them. Running it on
every pass instead turns the cave into noise.

**The organic mode emits region ids, not room ids.** Everything downstream that says "per room" (lit/dark
flags, decor budgets, vault selection) reads *region* on an organic floor. That is why stage 3's contract
is a region id rather than a room record: it is the one thing both modes can promise.

---

## Stage 4 — Hazards and rubble

Both are blob stamps over the carved floor, differing only in family and passability.

```
stamp_blobs(g, grid, family, coverage, blob_area):
    n ← ceil(coverage · open_cell_count / blob_area)
    repeat n times:
        seed ← random open cell
        random_walk(g, seed, blob_area) → set every visited cell to family
```

`BLOB_AREA = 18` †. [The transition room](#stairs) is honoured here, and it **re-flavours** rather than adds:
any hazard cell landing inside it takes the *destination* biome's family instead of the host's. That is why
the room has to be picked off the carve before this stage — and why it gets no coverage of its own. An extra
blob would spend budget the biome never allocated, and on the Flooded floor, already 22% water, one more patch
takes the carve from 5 walkable regions to 10 — past the connector budget
[stage 5](#stage-5--connectivity-and-the-guarantee-that-generation-terminates) would rather reroll than exceed.
Re-flavouring moves no cell between passable and not, so it cannot fragment a floor at all.

Liquids also get an `edge` pass, and it runs in both directions from the rim: any `OPEN`
cell 4-adjacent to a deep liquid becomes the shallow variant (`tile/water-shallow`, `ground/*-spill`), and
any liquid cell with no open neighbour at all becomes the deep one (`tile/water-deep`). That is what makes a
lake read as a lake rather than a hole — and it is why the parameter table's hazard column names only
`pit/*` families: those are the ones **stamped**, while the `tile/water-*` pair is *derived* here and appears
in no biome's list.

> **New decision (this pass).** Nothing upstream states whether a liquid is a wall or a floor.
> **Deep liquid (`pit/*`, `tile/water-deep`, `tile/lava`, `tile/acid`) and every chasm are impassable**
> and count as blocked for connectivity; **shallow variants are passable** and cost an ordinary step.
> Rubble is likewise impassable and explicitly **not diggable**
> ([Destroyed / rubble zones](DUNGEON.md#destroyed--rubble-zones)). Treating deep liquid as passable-but-damaging
> was the alternative; it needs a damage model, a swimming rule and an inventory-ruining rule, none of
> which exist, so impassable is the version the rest of the bible already supports.

Because hazards run **before** connectivity, a lake may legally cut the floor in two — stage 5 is what
repairs it, and it repairs *around* the lake rather than through it.

---

## Stage 5 — Connectivity, and the guarantee that generation terminates

The [hard invariant](DUNGEON.md#connectivity--a-hard-invariant): one connected open region. The
subtlety is not the repair, it is what happens when the repair fails.

```
connect(g, grid):
    for attempt in 1 … MAX_REROLL + 1:                           // MAX_REROLL = 2 †
        regions ← flood_fill_4(passable cells)
        connectors ← 0
        while regions.count > 1:
            (a, b) ← the two regions whose closest cell pair is nearest
            carve_connector(g, a, b)                             // through WALL and rubble, never liquid
            connectors += 1
            if connectors > MAX_CONNECTORS:  break               // MAX_CONNECTORS = 8 †
            recompute regions
        if regions.count == 1:  return grid
        grid ← recarve(g)                                        // fresh draws off the same stream
    return fallback_floor(g)                                     // always succeeds
```

**`fallback_floor` is the part that matters.** A generator that can fail is a generator that can hang the
game on a stair transition, and no amount of tuning proves a cellular automaton never produces a
pathological grid. The fallback is a plain structured floor at minimum size with a fixed room count — it
generates in one pass with no rejection step, so it cannot fail. It should effectively never fire; a
counter on it is a useful telemetry line during Phase 1, because a fallback rate above noise means the
organic constants are wrong.

**It replaces the carve and nothing else.** `p` rides through untouched — families, pinned lighting, decor,
hazard, roster — so a fallback floor is the right biome laid out dully, never a different biome. The case that
forces this is the Flooded sub-biome: it is both the likeliest floor to trigger the fallback (0.22 hazard
coverage on an organic carve) and the one where a generic structured floor would be a visible lie, handing a
player who chose the drowned catacomb a dry room-and-corridor level with no indication anything went wrong.

Needing more than `MAX_CONNECTORS` tunnels means the carve produced confetti rather than a cave, and
tunnelling it into submission yields a floor of corridors joining nothing. Rerolling is cheaper and
better, and it stays deterministic because it draws from the same forked stream.

---

## Stage 6 — Features

### Stairs

```
n_down ← (depth == 50) ? 0 : 1 + (chance(g, P_EXTRA_DOWN) ? 1 : 0)     // P_EXTRA_DOWN = 0.35 †
n_up   ← 1                                                              // DL1's `<` is the town
n_shaft← chance(g, P_SHAFT) ? rand(g, 1, 2) : 0                        // P_SHAFT = 0.40 †, 0 at DL50
n_sub  ← p.sub_stair ? 1 : 0                                           // Stage 1's roll, additional
```

Placement spreads the two ends of the floor apart, so a floor is crossed rather than skipped:

```
place_stairs(g, grid):
    down ← random open cell not on hazard
    up   ← argmax over K random candidates of bfs_distance(down, c)     // K = 24 †
```

Sampling `K` candidates rather than computing the true diameter is deliberate: the exact answer costs a
full BFS per candidate for a difference no player can perceive.

**A stair that leads somewhere else looks like it.** Whenever a down-stair's destination is a *different*
biome from the floor it sits on — the floor below a seam, or a sub-biome stair — its room is dressed in the
**destination's** package:

```
if room.stair.destination.biome ≠ p.biome:
    room.floor_family ← destination.floor_family                  // and its pinned lighting step
    room.decor_list   ← destination.decor_list
    room.hazard       ← destination.hazard_family                 // re-flavoured, not added — see stage 4
```

> **The room is chosen in [stage 3](#stage-3--carve), not here.** Its *hazard* comes from the destination, and
> hazards are stamped in [stage 4](#stage-4--hazards-and-rubble) — two stages before this one — so the area has
> to be known by then. The rule is written here because this is where a reader looks for it, but the ordering
> is: pick the room off the carve, stamp its hazard with everything else, place the stair into it, and repaint
> its floor last. **Repainting last is also a constraint**, not a preference: every intervening stage tests
> cells against the floor family, so a room repainted early is a room the generator cannot see — no decor, no
> stair, no connectivity guarantee.

The frozen air at the bottom of the Deeps, gravestones in the last cavern: the transition is a thing you
*see* before you commit to it, which matters far more now that two stairs on one floor can lead to two
different biomes. It is also the only telegraph the sub-biome fork gets beyond a distinct stair sprite.

> **The walls stay the host's, and that is an art constraint rather than a preference.** The tileset ships
> **no transition pieces between wall themes** ([below](#two-placement-constraints-the-art-imposes)), and a
> connected floor's drawn walls are a single contiguous mass — a room's ring meets the corridor's flanking
> rock at the door mouth. So a destination-themed wall ring would render one doubled seam. Floors have no
> such problem: the compass dialect makes each family draw its own edge, so a floor-material boundary is
> exactly what a material boundary should look like.
>
> **Open, with a price:** theming the ring as well would read considerably stronger, at the cost of that one
> permanent seam cell — a defect that renders without error and never shows in a diff. Not taken here.

Trap-doors land you at **a random open cell, not on a stair**
([Stairs & vertical movement](DUNGEON.md#stairs--vertical-movement)), and that cell is drawn under the
same arrival rule as the up-stair below.

### Doors

One roll per corridor mouth marked in stage 3a. Organic floors have almost no mouths, which is why
"few doors" falls out of the caverns' mode rather than needing its own rule:

```
P_open   = 0.25                                                  // †
P_locked = 0.06 + 0.002 · depth                                  // †
P_secret = p.secret_base + 0.002 · depth                         // †
P_plain  = 1 - (P_open + P_locked + P_secret)
```

A locked door resolves on the three paths [Rooms, corridors & doors](DUNGEON.md#rooms-corridors--doors-structured-mode)
fixes — lockpick, STR force, or a one-shot [Key](CONSUMABLES.md#keys-key). A secret door is a wall tile
until [Perception](STATS.md#skills--stealth--perception-kept) finds it, and **a key does nothing for
one**. The generator's only obligation is to never make a secret door the *sole* route to a stair, which
falls out of stage 5 having already guaranteed connectivity over passable cells — a secret door's cell is
open, merely hidden, so it can gate a vault but never a floor.

**The lock rates and the key drop rate are one number, not two.** Keys are banked and spent freely, so
what matters is total locks per dive against total keys per dive ([Keys](CONSUMABLES.md#keys-key)) —
tuning `P_locked` without the drop rate in the same pass is meaningless.

### Vaults

```
P_vault(depth) = clamp(0.15 + 0.006 · depth, 0, 0.45)            // †
```

A vault claims one room, seals it (`0.60` locked / `0.40` secret †), garrisons it with
`rand(g, 2, 4)` guards drawn at `mlvl(depth) + 2`, and rolls its loot on the richer table
([Drop sources](EQUIPMENT.md#drop-sources)) at `iLvl + VAULT_ILVL_BONUS` (`+3` †).

### Lit / dark rooms, and decor

Each room takes a lit flag at the biome's `P_lit`, and decor at a per-area budget:

```
room.lit ← chance(g, p.p_lit)
n_decor  ← round(DECOR_DENSITY · room.area)                      // DECOR_DENSITY = 0.04 †
```

Decor draws from the biome's family list — scenery only, and **scenery takes no glyph**, collapsing to
the floor it sits on in classic-glyph mode ([Glyph bindings](DUNGEON.md#glyph-bindings-the-ascii-half)).
Interactive fixtures (`decor/altar`, `decor/fountain`) are features, not decor: they are placed by name,
counted, and always glyphed, because a fixture you cannot find in ASCII is a parity bug.

---

## Stage 7 — Populate

### The spawn budget

Counts scale on `mlvl(depth)` rather than raw depth, so population tracks the power curve the whole game
reads ([Mob scaling](MOBS.md#mob-scaling--mlvldepth), [Expected clvl at depth](PROGRESSION.md#expected-clvl-at-depth--the-band-anchors)):

```
n_spawns = round(MOB_BASE + MOB_GROWTH · mlvl(depth))            // 6 + 0.30 †  → ~6 at DL1, ~15 at DL41
n_items  = round(ITEM_BASE + ITEM_GROWTH · mlvl(depth))          // 4 + 0.20 †
n_traps  = round(TRAP_BASE + TRAP_GROWTH · mlvl(depth))          // 2 + 0.25 †
n_chests = rand(g, 0, 2)                                          // †
```

Each spawn point resolves to a **pack**, so `n_spawns` is a count of encounters, not of creatures.

### Choosing a creature — placement, not power

```
live(c, depth) = ramp(depth, c.lo, c.hi, WINDOW_FADE) · c.base_weight
weight(c)      = pool_weight(c.pool, depth) · live(c, depth) / Σ live(c', depth)   over c' in c.pool
```

`WINDOW_FADE = 2` †. Two independent gates, and the split of work between them is the whole design: the
**pool** says how much this stretch of the dungeon belongs to that family, the **window** says whether this
creature is alive at this depth at all. Either one at zero excludes the creature, which is why
[`POOL_TAIL`](#pools-not-a-biome-key--how-the-cross-biome-layers-spawn-at-all) can be a flat constant and
still not leak a Crypts ghoul into the Infernal Descent. A pool whose sum is zero simply contributes nothing,
so an empty pool needs no special case.

> **The division is the load-bearing part, and leaving it out is a real bug rather than a simplification.**
> Without it a pool's pull is its weight multiplied by *how many of its creatures happen to be alive*, so
> emphasis tracks roster size instead of design intent. Measured against the roster tables, that put a
> mid-Crypts floor at **53% not-Crypts** — the Crypts owns the smallest roster (10 rows) and sits exactly
> where the Caverns tail (21 rows) and the whole `CROSS` layer (14 rows) are both live, so the floor with the
> most sharply defined identity in the ladder came out the least itself. `CROSS_SHARE` was equally hollow: its
> effective share swung between 2% and 32% across the descent, controlled by row counts rather than by its own
> value.
>
> Normalising inside the pool first makes each constant mean what it is named. A creature's `base_weight` then
> settles the *within-family* question — which is the only question it was ever for — and the pool weight
> settles the between-family one.

### The telegraph rule, made mechanical

[Rule 3](DUNGEON.md#no-harsh-edges--the-threat-introduction-rule) says first contact with any threat is a
weakened tutorial variant. That is a generator rule, not a content rule, and it is two lines:

```
if c introduces a type or status  and  depth ≤ c.first_seen + TELEGRAPH_BAND:      // TELEGRAPH_BAND = 2 †
    pack.size   ← 1                       // lone
    pack.flags  += WEAKENED               // short duration, low save-DC
```

Because the ledger already fixes each threat's first-seen depth, no per-creature authoring is needed — the
generator reads the ledger. Where a creature has a young sprite it also renders young inside its
crossover band ([Young & adult stages](MOBS.md#young--adult-stages--one-mob-two-sprites)), which is a
render choice off the same depth comparison, not a second roll.

### Placement rules

```
SAFE_RADIUS = 8 †     no mob spawns within SAFE_RADIUS (BFS, not euclidean) of the arrival cell
                      — the up-stair, or the landing cell of a trap-door
no spawn, item, chest or trap on an impassable cell, a stair cell, or a door cell
chests: P_LOCKED = 0.35 †;  P_MIMIC(depth) = clamp(0.02 + 0.004 · (depth - 24), 0, 0.15) †
items:  iLvl = clamp(mlvl(depth) + rand(g, -2, 3), 1, 30)        // per Item Level
```

`SAFE_RADIUS` is measured as **walk distance, not straight-line**: a mob one tile away through a wall is
not a threat, and a mob nine tiles away down a straight corridor is. Arriving into a waiting pack is the
one death a player cannot play around, and it is entirely a generator's fault.

---

## Stage 8 — Tile resolution (the peering pass)

Generation ends holding a grid of **families**, not sprites. This pass computes each cell's peering
suffix. The sheets speak **two dialects** and they are not the same rule inverted — getting this wrong
renders a floor that looks plausible and is subtly inside-out, which is why both are stated as verified
facts about the pixels ([the terrain pass](DAWNLIKE.md#the-terrain-pass--families-not-sprites)):

### Compass dialect — `Floor`, `Hill`, `Tree`

**The letters name the sides that are EDGES**, not the sides that have neighbours. Canonical order is
**`n, s, w, e`**; the empty set is written `-c`.

```
suffix(cell) = concat over [n, s, w, e] of letters where neighbour(cell, dir).family ≠ cell.family
               or "-c" if none
```

So `-c` is solid interior and `-nswe` is an isolated tile — the exact opposite reading of the one that
looks natural.

### Connection dialect — `Wall`, `Pit`, `Ore`, `Fence`

**The letters name the sides that CONNECT.** Canonical order is **`left, right, up, down`**. The sheet
carries the eleven combinations of degree ≥ 2, plus `center` and `flat`:

```
exposed(c) = any of c's 8 neighbours is IN BOUNDS and carries a different family
drawn(c)   = c.family == this cell's family  AND  exposed(c)      // will it be rendered at all?
mask       = { dir in [left, right, up, down] : drawn(neighbour(cell, dir)) }
piece      = not exposed(cell)                → nothing is drawn   // buried rock, below
             |mask| ≥ 2                       → the named combination
             otherwise (|mask| ≤ 1)           → "flat"
```

> **The mask is over `drawn` neighbours, not over same-family ones, and that distinction is the whole
> pass.** The named pieces draw a **joint line** out of each connected side. Peer against every wall cell
> and a visible wall happily draws its joint toward a *buried* neighbour — which is not rendered, so the
> line runs off the tile into the void. It looks like a connector to nowhere, it is obviously wrong the
> moment you see it, and it is invisible in every description of the algorithm that says "which
> neighbours match".
>
> Asking instead "will my neighbour be drawn too" closes every joint by construction. It also has a tidy
> consequence: the drawn wall of any open region is a **closed loop**, so almost every cell has exactly
> two drawn neighbours. Measured across the preview's scenes — 1,466 drawn wall cells, 2,952 connections —
> the mix is 67% straight runs, 28% corners, 3% T-junctions and crosses, and **`flat` never appears at
> all**.

**Only the rock's own surface is drawn.** A wall cell that nothing in the level can see resolves to *no
tile at all*, so the mass behind the face reads as void. Three reasons, and the first is the one that
matters:

- It is **how a dungeon is supposed to look**. A floor drawn this way is an island of carved space with a
  one-cell rock outline, which is the presentation every roguelike since Rogue has used. Filling the mass
  in instead makes the level read as a solid slab with holes punched in it.
- It is **free performance**. On a structured floor **roughly a quarter to a half of all cells are
  buried** — measured across the preview's scenes, 186 to 242 of 512 — and every one is a tile the
  renderer never pushes. That lands directly on the mobile budget ([Performance](TECH.md#performance)).
- **Off-map does not count as exposure.** A wall on the grid's outer edge with nothing but rock around it
  is buried like any other, so the level ends at its own outer face rather than at a drawn frame.

The consequence for the sheet is that **`center` ships but is never placed**: it is the buried-interior
piece, and nothing buried is drawn. It stays available for a mode that wants a solid fill; none does.

> **`flat` is never placed, and one rule is what guarantees it.** `wall/blue` and `wall/orange` ship a
> **fully blank `flat`** in all four lighting steps — the open issue the working space already records, and,
> checked against the pixels, **the only two of the twelve that do**. Both are Ruined Deeps themes, so the
> hole sits in a biome the ladder actively uses.
>
> **Every carve runs a no-nub post-pass**: any wall cell with fewer than two wall neighbours is filled or
> cleared to floor. One-cell spurs are visual noise in every theme, so the pass earns its place on its own.
> It runs **after** connectivity, because it only ever adds floor and so cannot undo the repair. What
> actually keeps `flat` off a floor is the stronger property above — a drawn wall is a closed loop, so its
> cells have two drawn neighbours — but the pass is what stops a spur existing to be drawn in the first
> place. So `|mask| ≤ 1` is **an assertion, not a fallback**, with no carve exempt from it.

### Two placement constraints the art imposes

Neither is a preference; both are properties of the sheets, and both produce a floor that renders without
error and looks wrong ([the terrain pass](DAWNLIKE.md#the-terrain-pass--families-not-sprites)):

- **A contiguous wall mass must be one family — so a floor takes one wall family, full stop.** Walls are
  fully opaque, so mixing families causes no bleed-through — but the peering only knows *same-family*
  adjacency and the tileset ships **no transition pieces between themes**. Where two families touch inside
  one mass, each draws its own finished outer face and the joint reads as a doubled seam. And on a connected
  floor the drawn walls *are* one mass: a room's ring meets its corridor's flanking rock at the door mouth,
  so there is nowhere in a finished level for a second wall family to go. That is why a biome's two or three
  wall themes are a **per-floor** variety axis, drawn once in
  [the pipeline](#the-pipeline) — a Mines floor is a `wall/mine` floor *or* a `wall/brick` floor *or* a
  `wall/fort` floor, never a mixture. **Floor material is the opposite**: the compass dialect makes each
  family draw its own edge, so two floor families meeting render as the material boundary they are, and a
  single floor may carry several — which is what makes [the transition room](#stairs) possible at all.
- **Flora draws over the floor, and its peering key is not optional.** Flora rides its **own layer**:
  the floor cell stays, and the tree or fungus composites on top of it, so a flora patch never
  interrupts the floor's own peering. Its key is the diagonal dialect above — and it has to be computed,
  because `-dense` is the family's one opaque variant
  ([DAWNLIKE.md](DAWNLIKE.md#the-terrain-pass--families-not-sprites)). Reaching for `-dense` by name
  turns every tree into an opaque square carrying its own baked ground, which no choice of floor fixes.

### Lighting is a render choice, not a generation one

Both `Wall` (`bright`/`lit`/`dim`/`dark`) and `Floor` (`day`/`dusk`/`morning`/`night`) carry four steps,
but they are different axes and only one is a brightness ladder. **Generation emits family and peering;
the renderer picks the step** from FOV state — visible walls `bright`/`lit`, remembered-but-unlit
`dim`/`dark`, unknown not drawn ([Rendering & camera](TECH.md#rendering--camera)). The floor axis is a
set of time-of-day palettes rather than a dimming curve, so a biome **pins** one step and never varies it
(see the table below); only the wall axis may carry a lighting or FOV effect.

---

## The biome parameter table

Every generated biome and sub-biome, with the constants each stage reads. Terrain families are
[the ladder's](DUNGEON.md#preliminary-biome-ladder), verified against the ledger; the mob families are the
ladder's too and are not repeated here.

| Biome | Mode | Walls *(one per floor)* | Floor (pinned step) | Hazard family · coverage | Rubble | `p_lit` | `secret_base` | `straightness` | `fill` / iters |
|---|---|---|---|---|:--:|:--:|:--:|:--:|:--:|
| **Worked Upper Mines** | Structured | `wall/mine` `wall/brick` `wall/fort` | `floor/brick` `floor/stone` · `day` | `pit/chasm-stone` · 0.03 | **0.06** | **0.70** | 0.02 | **0.90** | — |
| **Raw Caverns** | Organic | `wall/rock` `wall/acid` | `floor/dirt` `floor/rubble` · `day` | `pit/water-stone` `pit/murk-stone` `pit/acid` · 0.08 | 0.03 | 0.20 | 0.01 | — | **0.45 / 4** |
| ↳ **Overgrown** *(sub-biome)* | Organic | `wall/rock` `wall/acid` | `floor/dirt` · `day` | `pit/acid` `pit/murk-stone` · 0.08 | 0.02 | 0.25 | 0.01 | — | 0.47 / 4 |
| **Crypts / Catacombs** | Structured | `wall/brick` `wall/deep` | `floor/tile` `floor/stone` · `dusk` | `pit/chasm-brick` · 0.04 | 0.02 | **0.15** | **0.06** | 0.75 | — |
| ↳ **The Flooded Deeps** *(sub-biome)* | Organic | `wall/blue` `wall/brick` | `floor/tile` · **`night`** | `pit/water-brick` `pit/water-metal` · **0.22** | 0.01 | 0.30 | 0.02 | — | **0.42 / 4** |
| **The Ruined Deeps** | Structured *(irregular)* | `wall/deep` `wall/blue` `wall/orange` | `floor/tile` `floor/brick` · `night` | `pit/water-metal` `pit/murk-metal` `pit/turbulent` · 0.06 | 0.05 | 0.45 | 0.04 | **0.50** | — |
| ↳ **Frozen pocket** *(sub-biome)* | Structured *(irregular)* | `wall/ice` `wall/snow` | `floor/tile` · **`morning`** | `pit/water-metal` · 0.05 | 0.03 | 0.55 | 0.03 | 0.55 | — |
| **The Infernal Descent** | Structured | `wall/infernal` `wall/heat` | `floor/stone` · `night` | `pit/lava` `pit/toxic-metal` · **0.10** | 0.04 | 0.25 | 0.04 | 0.70 | — |

All values `†`. The bolded ones are the biome's signature — the cell that makes it feel like itself, and
the first place to look when a biome plays wrong. The **Walls** column is a list to draw *one* entry from
per floor, never a set to mix ([the wall constraint](#two-placement-constraints-the-art-imposes)); the
**Floor** column is a set a single floor may carry several of. Decor lists per biome are the ladder's
terrain-family column and are read from it directly rather than duplicated.

**A sub-biome needs *something* its host does not have on the ground, or its transition room is invisible.**
The [transition room](#stairs) can only show floor family, lighting step, decor and a re-flavoured hazard — so
a sub-biome matching its host on all of them is correctly themed and pixel-identical to every other room on
the floor. The Flooded pins `night` against the Crypts' `dusk` for exactly this reason: both take `floor/tile`,
and sharing the step made that room disappear. `night` is also the better read for drowned depths than the
Crypts' red-rimmed dusk, so the constraint and the flavour agree.

**The Overgrown is the deliberate exception**, and it works because its identity does not live on the floor at
all: it shares `floor/dirt` · `day` with the Caverns exactly, and carries the fungus on
[flora's own layer](#two-placement-constraints-the-art-imposes) over the top. That layer is what its transition
room shows — a patch of fungus around the stair, and its *exit* room the conspicuous absence of it. So the rule
is: differ on the ground **or** on a layer above it, and never on neither.

**The frozen pocket takes `floor/tile` at `morning`, and that is not a compromise.** There is no ice
*floor* family in the tileset — `tile/ice` is a **single sprite**, with no compass peering set and no
lighting steps, so it can only ever be scatter over a real floor. `morning` is the step that renders stone
tile cyan ([the lighting axes](DAWNLIKE.md#the-terrain-pass--families-not-sprites)), which is the frozen
read, arrived at from the pinned-palette rule rather than around it. The ice identity then comes from where
it actually lives: `wall/ice`·`wall/snow`, `fence/ice`, `container/chest-ice` and `tile/ice` scattered on top.

**The Flooded sub-biome is the one floor whose hazard coverage is the point.** At `0.22` most of the floor
is water, the passable band is the shallow edge, and the aquatic roster owns the deep — which is what makes
it a different *game* for a floor rather than a recolour of the Crypts. Its deep-water and shallow-band tiles
are not in the column because nothing stamps them —
[the liquid edge pass](#stage-4--hazards-and-rubble) derives both from the rim.

> **Its `fill` and coverage are the first pair the balance pass should look at, and there is a measurement
> rather than a hunch behind that.** Run over 60 seeds in the preview, a Flooded floor needs a **mean of 7.6
> connectors** against the `MAX_CONNECTORS = 8` budget, and **28% of seeds exceed it** — a carve that stage 5
> would rather [reroll](#stage-5--connectivity-and-the-guarantee-that-generation-terminates) than tunnel. With
> `MAX_REROLL = 2` that still lands roughly 2% of Flooded floors on `fallback_floor`, which is well above the
> "indistinguishable from zero" this doc asks of it. Nothing is broken — the guarantees hold and the floor
> always generates — but `0.42 / 0.22` is buying that at the cost of a carve that fragments, and lowering
> either dial is the cheaper fix than widening the budget.

---

## The town (DL 0) — assembled, not carved

The town is a **surface village with an authored plan and a seeded assembly**
([Access & layout](TOWN.md#access--layout)). No generator mode runs on it: there is nothing to carve,
because the plan is fixed and only its parts vary. The whole town is about **fourteen draws** off
`substream(run.seed, "dl0")`, which is why this needs no second generator.

**Stable for a run, different between runs.** Because DL0 draws from a seed substream rather than the live
stream, every visit reassembles the identical village — the familiarity the hub depends on holds across a
character's whole life — while a new character gets a new one.

### The skeleton — true for every seed

```
                    ← smallholding sits in a grass band, either side →
   ♣♣♣♣♣♣♣♣♣♣♣♣♣♣♣♣♣♣♣♣♣♣♣ woodland, three deep ♣♣♣♣♣♣♣♣♣♣♣♣♣♣♣♣♣♣♣♣♣♣♣♣♣
   ♣♣        [ N1 ]      [ N2 ]           [ N3 ]                        ♣♣
   ♣♣  ······································································
   ♣♣  ◆  ═══════════════════════════════════════════════════════  ▼    ♣♣
   ♣♣  ······································································
   ♣♣        [ S1 ]           [ S2 ]      [ S3 ]                        ♣♣
   ♣♣♣♣♣♣♣♣♣♣♣♣♣♣♣♣♣♣♣♣♣♣♣♣♣♣♣♣♣♣♣♣♣♣♣♣♣♣♣♣♣♣♣♣♣♣♣♣♣♣♣♣♣♣♣♣♣♣♣♣♣♣♣♣♣♣♣♣♣♣
      ◆ Waystone + spawn (west)          ▼ dungeon entrance, stairs/large (east)
      ═ paved street   ··· worn dirt margin   N1 is always Home
```

- One main street, **3 cells of `floor/tile`**, running west to east.
- A **worn `floor/dirt` margin** either side of the paving, carrying the door approaches. Paving never
  butts straight against lawn.
- **Waystone and spawn at the west end**, **dungeon entrance at the east**, both on the street spine.
- **Six lots**, three per side; **`N1` is always Home**.
- **Bounded by woodland, three deep** — `flora/oak`·`pine`, no fence; the entrance is the only way out.
- **Pinned lighting** — `day` floors, `bright` walls, the light flora — and no FOV darkness.

### What varies

| # | Draw | Range | Why it is safe to vary |
|:-:|---|---|---|
| 1 | **Shop permutation** | `shuffle` the five shops over `N2 N3 S1 S2 S3` — 120 orders | The number identifies the shop, so position carries no meaning |
| 2 | **Footprints** | per lot: `w ∈ [9, 13]`, `d ∈ [5, 7]` | Silhouette variety; the door stays on the street face |
| 3 | **Door offset** | per lot, within the legal span of its street-facing wall | Breaks the six-doors-in-a-row rhythm |
| 4 | **Plaza** | `none 0.35 · fountain 0.30 · basin-court 0.20 · green 0.15`, at gap `1` or `2` | A widening of the street, not a re-route |
| 5 | **Smallholding** | side `N/S` × end `W/E` × size `small/large` | Sits behind a row, off the street entirely |
| 6 | **Dressing** | scatter, woodland inner-edge jitter — **separate substream** | Cosmetic by construction: it cannot move a building |

All `†` except the permutation, which is uniform by design.

**Street length is derived, never drawn.** Drawing a length and then fitting buildings into it is a
constraint problem that can fail; deriving it from what was drawn cannot:

```
span(row) = Σ lot.w  +  GAP · (lots - 1)  +  plaza_w                  // GAP = 3 †
L         = max(span(N), span(S))
           // the shorter row distributes its slack into its gaps
```

### Assembly

```
generate_town(g):
    order  ← shuffle(g, [general, smithy, magic, temple, black_market])
    lots   ← [N1 → home] + zip([N2, N3, S1, S2, S3], order)
    for lot in lots:   lot.w, lot.d, lot.door ← draw footprint and door offset
    plaza  ← pick(g, PLAZA_WEIGHTS);  plaza.gap ← rand(g, 1, 2)
    farm   ← (pick(g, [N, S]), pick(g, [W, E]), pick(g, [small, large]))

    L ← max(span(N), span(S))
    lay street, spawn + Waystone at west, stairs/large at east
    stamp each lot: wall/fort shell, floor/brick interior, door/wooden on the street face
    place sign/number-{lot.shop.number} beside each door, street side
    stamp plaza, farm (floor/plowed + ground/crop-*), the woodland belt
    dress(substream(run.seed, "dl0-dress"))
    assert_town_invariants()
```

### The number belongs to the shop, not to the slot

> **New decision (this pass).** Once shops permute, the digit has to be glued to one or the other.
> **It is glued to the shop:** `1` is the General Store in every run, `2` the Smithy, `3` Magic, `4`
> Temple, `5` Black Market, `6` Home. The digits therefore appear along the street **out of order**, and
> reading the signpost is how you find a shop — which is what the signposts were for. Gluing the number
> to the slot instead would make it a position label that means nothing, and would quietly discard the
> Umoria homage the numbering exists to make ([One main street](TOWN.md#one-main-street-arrive-left--descend-right)).

**Home stays pinned to `N1` for the same reason it was put there:** you land beside your stash and bed,
which is the first half of the recall/rest → shop → dive loop ([Utilities](TOWN.md#utilities)). Permuting
Home would break a locked behaviour to buy variety in the one slot that can least afford it.

### Town invariants

Asserted after assembly; a failure is a bug in the constants, not a case to handle at runtime:

1. Exactly **six doors**, each 4-adjacent to a street or plaza cell, each with its signpost on the street side.
2. **Home's door is the westmost north door**, within `HOME_REACH = 6` † walk-steps of the spawn cell.
3. Every door, the Waystone and the entrance are **reachable from the spawn** over passable cells.
4. **Exactly one** `stairs/large`, at the east end, on the street spine.
5. The woodland belt is **unbroken** and at least three deep; no passable cell lies outside it.
6. **No two lots overlap**, and every lot is fully inside the bounds with its street face clear.
7. The six digits `1`–`6` each appear **exactly once**.

---

## The self-check

The generator asserts these on every floor. They are the dungeon counterpart of the working space's
checks — each guards something that otherwise **fails silently**, producing a floor that renders fine and
plays wrong:

| Assertion | What its failure looks like without the check |
|---|---|
| Exactly one connected passable region | An unreachable stair; a soft-locked run |
| Every stair, vault door and the arrival cell in that region | The same, discovered ten minutes in |
| At least one down-stair, except at DL50 | A dead end at the bottom of the descent |
| No wall cell with `< 2` wall neighbours | A blank tile where `wall/blue`'s `flat` should be |
| Every contiguous drawn-wall mass is one family | A doubled outer face along the joint, in a level that otherwise renders clean |
| No mob within `SAFE_RADIUS` walk-steps of the arrival cell | An unavoidable death on arrival |
| No spawn, item or trap on an impassable cell | Loot inside lava |
| Every open cell resolves to a tile reference | A hole in the floor with no glyph either |
| Every blank cell is a buried wall, and no buried wall is drawn | Either a solid slab of rock instead of a dungeon, or a genuine hole read as deliberate void |
| Every wall joint points at a cell that is also drawn | Connectors running off into the void along every rock face |
| No lookup resolves by last-resort fallback | One plausible wrong tile everywhere — the failure a picture cannot show you |
| Cell count ≤ `CAP_W · CAP_H` | The memory budget breached on the deepest floors only |
| Floor generated in one pass with no unbounded loop | A hitch on the stair-transition beat |

The determinism property is testable the same way and belongs in the same suite: **the same seed and the
same command stream must produce byte-identical floors**, and **DL0 must be byte-identical across visits
within one run**.

---

## Deferred — what Phase 0 and the balance pass decide

The formulas above are the design. What is still open is genuinely not decidable on paper:

- **Every `†` constant.** The [balance/perf pass](DUNGEON.md#deferred-to-the-balance--perf-pass) owns the
  table; this doc owns the formulas the table feeds.
- **The size dials specifically** — `BASE`/`GROWTH`/`CAP` are **measured on a real mid-range phone**, not
  chosen ([Performance](TECH.md#performance)).
- **`SMOOTH_ITER` against the frame budget.** The organic mode is the only stage whose cost is not linear
  in cell count, and it runs on the stair-transition beat.
- **The Flooded sub-biome's `fill` and hazard coverage**, which the preview measures at a **28% reroll rate**
  ([the note under the parameter table](#the-biome-parameter-table)). This is the one constant pair with a
  number already against it rather than an open question.
- **`P_locked` with the key drop rate, as one number** ([Keys](CONSUMABLES.md#keys-key)).
- **Spawn weights** — the [numbers pass](MOBS.md#next-steps-after-this-pass); this doc fixes how a
  creature is *chosen*, not how often each one wins. **Pack sizes are settled** — they are a property of
  the [behavior archetype](MOBS.md#the-archetype-multipliers), and `PACK_MEAN` is the roster average
  they produce.
- **The fallback-floor rate**, which should be indistinguishable from zero and is telemetry, not tuning.

Two things are parked rather than deferred — nothing measures them, they are simply not in v1:

- **Reactive descent** — prior actions steering the next biome.
- **The maze floor.** A dense all-corridor change-of-pace carve, rolled rarely over a structured host. It
  was specified and then tabled: it is the one carve that legitimately keeps 1-cell wall pillars, so it needs
  an exemption from the no-nub pass, which in turn bars it from `wall/blue` and `wall/orange`. Two modes and
  one unconditional assertion is the cheaper design, and nothing in the descent depends on the third.
- **Theming a transition room's walls** as well as its floor, at the cost of one doubled seam cell
  ([the transition room](#stairs)).

## References
- [DUNGEON.md](DUNGEON.md) — the biome ladder, rosters, the threat ledger, and the terrain glyph table
- [TOWN.md](TOWN.md) — what the town *is*: shops, services, the street plan, the terrain package
- [PROGRESSION.md](PROGRESSION.md) — depth, bands, `mlvl(depth)`, the descent structure
- [MOBS.md](MOBS.md) — the available roster and mob scaling · [EQUIPMENT.md](EQUIPMENT.md) — `iLvl` and drop sources
- [TECH.md](TECH.md) — the deterministic core, the mobile budget, the render split
- [DAWNLIKE.md](DAWNLIKE.md) — the terrain sheets the peering pass resolves against
