/*
 * scenes.js — the example biome scenes for the review page's `Scenes` tab.
 *
 * One rendered fragment per biome and sub-biome in the game, town included, ordered by depth with each
 * sub-biome under its host. Each is carved by the algorithm GENERATION.md specifies — the same pipeline, at
 * scene scale — and then resolved to real sprites through the same peering rules the packer uses. Nothing
 * here simulates: no turns, no FOV, no pathing. A scene is a still.
 *
 * **Not a stamping tool.** Every other `*.js` beside it owns rows in `manifest.csv`; this one owns none
 * and writes no files. It only ever *reads* bound sprites, so it can never disagree with the ledger about
 * what exists — if a family is unbound, its scene comes out visibly empty rather than quietly wrong.
 *
 * **It is a second implementation of GENERATION.md, and that cuts both ways.** It is the only executable
 * check that the spec produces a coherent picture — a wrong peering rule or a missing variant shows up
 * here as a hole in a wall, where in prose it shows up as nothing at all. It is also a drift risk: change
 * the doc and this does not follow by itself. Treat the doc as authoritative and this as its preview.
 */
"use strict";

// ---------------------------------------------------------------- determinism
//
// Fixed seeds, so the page is byte-stable between runs and a diff of review.html means a real change
// rather than a reroll. mulberry32: small, fast, and good enough for a picture.
function rng(seed) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const ri = (g, a, b) => a + Math.floor(g() * (b - a + 1));
const chance = (g, p) => g() < p;
const pick = (g, xs) => xs[Math.floor(g() * xs.length)];
function shuffle(g, xs) {
  for (let i = xs.length - 1; i > 0; i--) { const j = Math.floor(g() * (i + 1)); [xs[i], xs[j]] = [xs[j], xs[i]]; }
  return xs;
}

// ---------------------------------------------------------------- sprite lookup
//
// A role's variants are recovered by stripping the longest common prefix of its filenames rather than by
// parsing each sheet's naming scheme. The schemes disagree — `bright-mine-wall-center`,
// `stone-clear-pool-left-up`, `light-oak-nw-se` — but every one of them puts the variant last, so the
// prefix is exactly the part that does not vary. Lighting is filtered off first, because it varies too.
function variantMap(entries) {
  const m = new Map();
  if (!entries || !entries.length) return m;
  let p = entries[0].name;
  for (const e of entries) {
    let i = 0;
    while (i < p.length && i < e.name.length && p[i] === e.name[i]) i++;
    p = p.slice(0, i);
  }
  for (const e of entries) m.set(e.name.slice(p.length), e);
  return m;
}

/**
 * First key that exists, else any entry — a scene must never render a hole because a variant is absent.
 *
 * **The last resort is reported, not swallowed.** Silently returning an arbitrary variant is how a whole
 * scene came to draw one wall piece for every cell: the town had no lighting step pinned, so no key ever
 * matched and every lookup fell through here. A wrong-but-plausible tile is the hardest kind of bug to
 * see on a page whose job is to be looked at, so `what` names the lookup and `build` reports the tally.
 */
const FALLBACKS = [];
function seek(m, keys, what) {
  for (const k of keys) if (m.has(k)) return m.get(k);
  if (!m.size) return null;
  if (what) FALLBACKS.push(what + " wanted `" + keys[0] + "`, got `" + [...m.keys()][0] + "`");
  return m.values().next().value;
}

function makeLookup(list) {
  const byRole = new Map();
  for (const e of list) {
    if (e.disp === "unused" || !e.frames.length) continue;
    // Some roles carry a prose tail after an em-dash — the six signposts describe how they were built.
    // The caller keys on the role, so the tail is cut here rather than at every call site.
    const role = e.role.split(" — ")[0].trim();
    if (!role) continue;
    if (!byRole.has(role)) byRole.set(role, []);
    byRole.get(role).push(e);
  }
  const cache = new Map();
  // A role named here but absent from the ledger would draw nothing and look like empty floor — the
  // exact failure this page exists to catch. Misses are collected and reported rather than swallowed.
  const missing = new Set();
  const get = (role) => {
    const es = byRole.get(role);
    if (!es) missing.add(role);
    return es || [];
  };
  return {
    missing,
    all: get,
    /** Variants of `role`, optionally restricted to the files whose name starts `pre-` (a lighting step). */
    vars(role, pre) {
      // A space, never "\0": a NUL separator works and makes the file read as binary to git and grep.
      const key = role + " " + (pre || "");
      if (cache.has(key)) return cache.get(key);
      let es = get(role);
      if (pre) {
        const f = es.filter((e) => e.name.startsWith(pre + "-"));
        if (f.length) es = f;
      }
      const m = variantMap(es);
      cache.set(key, m);
      return m;
    },
    one: (role) => get(role)[0] || null,
  };
}

// ---------------------------------------------------------------- peering
//
// The two dialects, verified against the pixels and stated in GENERATION.md. They are inverses, so they
// are written as two functions rather than one with a flag — a flag is exactly how they get confused.

/** `Floor`/`Hill`: the letters name the sides that are EDGES. `c` is interior, `nswe` isolated. */
function compassKey(same) {
  const k = (same.n ? "" : "n") + (same.s ? "" : "s") + (same.w ? "" : "w") + (same.e ? "" : "e");
  return k || "c";
}

/**
 * `Tree` is a **third dialect**: purely diagonal, `nw ne sw se`, naming the corners that are EDGES, with
 * `dense` for a fully interior tile. A canopy only ever needs its exposed corners rounded, which is why
 * it peers on diagonals where a floor peers on sides.
 *
 * **Getting this key right is the difference between flora working and not.** Every variant except
 * `dense` carries real transparency (the isolated tile is 40% clear) and composites over the floor;
 * `dense` alone is opaque, because a canopy interior has nothing to show through. Ask for `dense`
 * unconditionally — as a first cut of this file did — and every tree becomes an opaque square carrying
 * the ground it was drawn against, which is exactly what a mismatched backdrop looks like.
 */
const FLORA_CORNERS = [
  ["nw", [-1, 0], [0, -1], [-1, -1]],
  ["ne", [1, 0], [0, -1], [1, -1]],
  ["sw", [-1, 0], [0, 1], [-1, 1]],
  ["se", [1, 0], [0, 1], [1, 1]],
];
/**
 * A corner is FILLED only when all three cells around it match — the two orthogonals **and** the
 * diagonal. Testing the diagonal alone is the same mistake as peering walls against buried neighbours:
 * a lone diagonal neighbour fills the corner of a mass tile whose adjacent sides are empty, so the mass
 * is drawn against nothing and the patch looks cut off with a sprite missing beside it.
 */
function floraKey(g, x, y, f) {
  const at = (d) => g.floraAt(x + d[0], y + d[1]) === f;
  return FLORA_CORNERS
    .filter(([, a, b, c]) => !(at(a) && at(b) && at(c)))
    .map(([d]) => d).join("-") || "dense";
}

/** `Wall`/`Pit`/`Ore`: the letters name the sides that CONNECT. Order matters and differs per sheet. */
function connKey(same, order) {
  return order.filter((d) => same[d]).join("-");
}

const WALL_ORDER = ["left", "right", "up", "down"];
const FENCE_ORDER = ["up", "down", "left", "right"];

/**
 * A wall cell's piece, chosen from the neighbours that are actually **drawn**.
 *
 * This is the whole subtlety of the pass. Buried wall is not rendered, so peering against every
 * same-family neighbour makes a visible wall draw its joint line toward a cell that is not there — a
 * connector running off into the void, which is what it looks like. The mask must therefore ask "will my
 * neighbour be drawn too", not "is my neighbour wall". `center` never appears: it is the buried piece,
 * and nothing buried is drawn.
 */
function wallKey(drawn4, deg) {
  return deg >= 2 ? connKey(drawn4, WALL_ORDER) : "flat";
}

// ---------------------------------------------------------------- the grid
//
// One family string per cell is the whole model. Peering asks "does my neighbour carry the same family",
// so walls, floors, liquids, fences and buildings all resolve through one rule with no special cases.
const VOID = null;

function makeGrid(W, H, fill) {
  const g = { W, H, fam: new Array(W * H).fill(fill), over: new Map() };
  g.at = (x, y) => (x < 0 || y < 0 || x >= W || y >= H ? VOID : g.fam[y * W + x]);
  g.set = (x, y, f) => { if (x >= 0 && y >= 0 && x < W && y < H) g.fam[y * W + x] = f; };
  /** Overlays stack above the terrain in insertion order: door, then prop, then creature. */
  g.put = (x, y, e) => {
    if (!e || x < 0 || y < 0 || x >= W || y >= H) return;
    const k = y * W + x;
    if (!g.over.has(k)) g.over.set(k, []);
    g.over.get(k).push(e);
  };
  g.occupied = (x, y) => g.over.has(y * W + x);
  // Flora rides its own layer rather than the family grid: it composites OVER the floor, so the floor
  // must still be there underneath, and its own peering has to see other flora rather than terrain.
  /** Cells that render as wall but are passable — secret doors. */
  g.secret = new Set();
  g.flora = new Map();
  g.floraAt = (x, y) => (x < 0 || y < 0 || x >= W || y >= H ? VOID : g.flora.get(y * W + x) || VOID);
  g.setFlora = (x, y, f) => { if (x >= 0 && y >= 0 && x < W && y < H) g.flora.set(y * W + x, f); };
  // Per-cell lighting step, for the transition room only. The floor axis is a set of time-of-day palettes
  // rather than a dimming curve, so a destination biome brings its pinned step with it — a frozen room in
  // the Deeps is `morning`-cyan against a `night` floor, and that contrast IS the telegraph.
  g.light = new Map();
  return g;
}

const sameAround = (g, x, y, f) => ({
  n: g.at(x, y - 1) === f, s: g.at(x, y + 1) === f,
  w: g.at(x - 1, y) === f, e: g.at(x + 1, y) === f,
  left: g.at(x - 1, y) === f, right: g.at(x + 1, y) === f,
  up: g.at(x, y - 1) === f, down: g.at(x, y + 1) === f,
});
/**
 * Does anything in the level actually see this cell? True when at least one of its eight neighbours is
 * **in bounds** and carries a different family. Off-map does not count — a wall on the grid edge with
 * nothing but rock around it is buried, not exposed, so the level ends at its own outer face rather than
 * at a drawn frame.
 */
const exposed = (g, x, y, f) => {
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
    if (!dx && !dy) continue;
    const nx = x + dx, ny = y + dy;
    if (nx < 0 || ny < 0 || nx >= g.W || ny >= g.H) continue;
    if (g.at(nx, ny) !== f) return true;
  }
  return false;
};

/** Will this neighbour be rendered? Same family, and exposed — the two conditions peering depends on. */
const wallDrawn = (g, x, y, f) => g.at(x, y) === f && exposed(g, x, y, f);

// ---------------------------------------------------------------- carve modes

/** Coarse grid -> rooms -> a chain of corridors. Mouths come back so doors can be hung on them. */
function carveStructured(g, rand, P) {
  // Stage 3a's coarse grid at full scale: CELL_W/CELL_H fix the cell count, ROOM_FILL how many of them
  // get a room. The cell SIZE is then derived so no remainder band of solid rock is left down one edge.
  const GX = Math.max(2, Math.min(8, Math.floor(g.W / 16)));
  const GY = Math.max(2, Math.min(6, Math.floor(g.H / 11)));
  const CW = Math.floor(g.W / GX), CH = Math.floor(g.H / GY);
  const rooms = [];
  for (let cy = 0; cy < GY; cy++) for (let cx = 0; cx < GX; cx++) {
    if (!chance(rand, 0.75)) continue;                                   // ROOM_FILL
    const w = ri(rand, 5, Math.min(12, CW - 2)), h = ri(rand, 4, Math.min(8, CH - 2));
    const x = cx * CW + ri(rand, 1, CW - w - 1), y = cy * CH + ri(rand, 1, CH - h - 1);
    rooms.push({ x, y, w, h });
  }
  while (rooms.length < 3) rooms.push({ x: ri(rand, 1, g.W - 8), y: ri(rand, 1, g.H - 6), w: 6, h: 4 });

  for (const r of rooms) {
    const shape = pick(rand, P.shapes || ["rect", "rect", "rect", "pillared", "cross"]);
    for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) {
      let open = true;
      if (shape === "cross") {
        const bx = Math.floor(r.w / 3), by = Math.floor(r.h / 3);
        open = (x >= r.x + bx && x < r.x + r.w - bx) || (y >= r.y + by && y < r.y + r.h - by);
      } else if (shape === "oval") {
        const cx = r.x + (r.w - 1) / 2, cy = r.y + (r.h - 1) / 2;
        open = Math.pow((x - cx) / (r.w / 2), 2) + Math.pow((y - cy) / (r.h / 2), 2) <= 1.05;
      }
      if (open) g.set(x, y, P.floor);
    }
    if (shape === "pillared") {
      for (let y = r.y + 1; y < r.y + r.h - 1; y += 2) for (let x = r.x + 1; x < r.x + r.w - 1; x += 2) {
        g.set(x, y, P.wall);
      }
    } else if (shape === "cave") {
      // a worked room the rock reclaimed — erode the border, which the peering then rounds off
      for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) {
        const border = x === r.x || y === r.y || x === r.x + r.w - 1 || y === r.y + r.h - 1;
        if (border && chance(rand, 0.35)) g.set(x, y, P.wall);
      }
    }
    r.shape = shape;
    r.cx = r.x + (r.w >> 1); r.cy = r.y + (r.h >> 1);
  }

  // A randomised spanning tree over room centres, plus a few loop edges. A pure tree gives exactly one
  // route between any two rooms, which reads as a maze and punishes a wrong turn with a full backtrack;
  // the loops are what buy back alternate routes. Nearest-neighbour rather than grid order, so corridors
  // do not cross the whole floor to reach the next cell in sequence.
  const mouths = [];
  const link = (a, b) => {
    const straight = chance(rand, P.straightness);
    let x = a.cx, y = a.cy;
    const carve = () => { if (g.at(x, y) !== P.floor) { g.set(x, y, P.floor); mouths.push([x, y]); } };
    const stepX = () => { while (x !== b.cx) { x += x < b.cx ? 1 : -1; carve(); if (!straight && chance(rand, 0.22)) break; } };
    const stepY = () => { while (y !== b.cy) { y += y < b.cy ? 1 : -1; carve(); if (!straight && chance(rand, 0.22)) break; } };
    for (let i = 0; i < 12 && (x !== b.cx || y !== b.cy); i++) { stepX(); stepY(); }
  };
  const dist = (a, b) => Math.abs(a.cx - b.cx) + Math.abs(a.cy - b.cy);
  const linked = [rooms[0]], rest = rooms.slice(1);
  while (rest.length) {
    let bi = 0, ba = linked[0], best = Infinity;
    rest.forEach((r, i) => linked.forEach((l) => {
      const d = dist(r, l);
      if (d < best) { best = d; bi = i; ba = l; }
    }));
    link(rest[bi], ba);
    linked.push(rest.splice(bi, 1)[0]);
  }
  const loops = Math.round(0.15 * rooms.length) + 1;                      // LOOP_FACTOR
  for (let i = 0; i < loops; i++) link(pick(rand, rooms), pick(rand, rooms));
  return { rooms, mouths };
}

/** Cellular smoothing, iterations capped, then everything but the largest pocket is filled back in. */
function carveOrganic(g, rand, P) {
  for (let y = 0; y < g.H; y++) for (let x = 0; x < g.W; x++) {
    const border = x === 0 || y === 0 || x === g.W - 1 || y === g.H - 1;
    g.set(x, y, border || chance(rand, P.fill) ? P.wall : P.floor);
  }
  for (let it = 1; it <= 4; it++) {
    const next = g.fam.slice();
    for (let y = 1; y < g.H - 1; y++) for (let x = 1; x < g.W - 1; x++) {
      let n8 = 0, n24 = 0;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        if ((dx || dy) && g.at(x + dx, y + dy) !== P.floor) n8++;
      }
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
        if (Math.abs(dx) > 1 || Math.abs(dy) > 1) if (g.at(x + dx, y + dy) !== P.floor) n24++;
      }
      next[y * g.W + x] = n8 >= 5 || (it <= 2 && n24 <= 2) ? P.wall : P.floor;
    }
    g.fam = next;
    g.at = (x, y) => (x < 0 || y < 0 || x >= g.W || y >= g.H ? VOID : g.fam[y * g.W + x]);
  }
  keepLargest(g, P);
  return { rooms: [], mouths: [] };
}

/** Flood-fill the open cells and fill back everything outside the biggest pocket. */
function keepLargest(g, P) {
  const seen = new Int32Array(g.W * g.H), regions = [];
  let id = 0;
  for (let y = 0; y < g.H; y++) for (let x = 0; x < g.W; x++) {
    if (g.at(x, y) !== P.floor || seen[y * g.W + x]) continue;
    id++; const q = [[x, y]], cells = [];
    seen[y * g.W + x] = id;
    while (q.length) {
      const [cx, cy] = q.pop(); cells.push([cx, cy]);
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = cx + dx, ny = cy + dy;
        if (g.at(nx, ny) === P.floor && !seen[ny * g.W + nx]) { seen[ny * g.W + nx] = id; q.push([nx, ny]); }
      }
    }
    regions.push(cells);
  }
  regions.sort((a, b) => b.length - a.length);
  for (let i = 1; i < regions.length; i++) for (const [x, y] of regions[i]) g.set(x, y, P.wall);
  return regions[0] || [];
}

const openCells = (g, P) => {
  const out = [];
  for (let y = 0; y < g.H; y++) for (let x = 0; x < g.W; x++) if (g.at(x, y) === P.floor) out.push([x, y]);
  return out;
};

/** Every walkable pocket, 4-connected. Liquid is impassable, so a lake counts as a divider. */
function walkRegions(g, P) {
  const seen = new Set(), regions = [];
  for (let y = 0; y < g.H; y++) for (let x = 0; x < g.W; x++) {
    if (g.at(x, y) !== P.floor || seen.has(y * g.W + x)) continue;
    const q = [[x, y]], cells = [];
    seen.add(y * g.W + x);
    while (q.length) {
      const [cx, cy] = q.pop(); cells.push([cx, cy]);
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = cx + dx, ny = cy + dy;
        if (g.at(nx, ny) === P.floor && !seen.has(ny * g.W + nx)) { seen.add(ny * g.W + nx); q.push([nx, ny]); }
      }
    }
    regions.push(cells);
  }
  return regions.sort((a, b) => b.length - a.length);
}

/**
 * Stage 5, and the reason it runs AFTER the hazards: a lava flow or a lake is allowed to cut the floor
 * in two, and this is what repairs it — tunnelling round the hazard rather than through it. Without this
 * pass the Infernal and Flooded scenes come out in three pieces, which is how the omission was found.
 */
function connect(g, P) {
  for (let guard = 0; guard < 8; guard++) {
    const regs = walkRegions(g, P);
    if (regs.length <= 1) return regs[0] || [];
    // Sampled, not exhaustive. The exact nearest pair is O(n1.n2) — ~46 ms for two 3,000-cell regions,
    // and this can run eight times per floor. Sampling every k-th cell finds a connector a couple of
    // cells off the true minimum, which no player can perceive, for a hundredth of the work.
    const main = regs[0], other = regs[1];
    const CAP = 400;
    const thin = (r) => (r.length <= CAP ? r : r.filter((_, i) => i % Math.ceil(r.length / CAP) === 0));
    let best = null;
    for (const a of thin(other)) for (const b of thin(main)) {
      const d = Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]);
      if (!best || d < best.d) best = { d, a, b };
    }
    let [x, y] = best.a;
    const [tx, ty] = best.b;
    const carve = () => { if (x > 0 && y > 0 && x < g.W - 1 && y < g.H - 1) g.set(x, y, P.floor); };
    while (x !== tx) { x += x < tx ? 1 : -1; carve(); }
    while (y !== ty) { y += y < ty ? 1 : -1; carve(); }
  }
  return walkRegions(g, P)[0] || [];
}

/**
 * No wall cell on fewer than two wall neighbours. A one-cell spur is visual noise in every theme, and it
 * is also the only way to reach the `flat` piece — which `wall/blue` and `wall/orange` ship blank. **No
 * carve is exempt**, which is what makes `flat` unreachable rather than merely rare: the one carve that
 * would have needed an exemption is the maze, whose 1-cell pillars are legitimately `flat`, and it is
 * tabled precisely because that exemption would have cost it two of the twelve wall themes.
 */
function denub(g, P) {
  for (let pass = 0; pass < 2; pass++) {
    for (let y = 0; y < g.H; y++) for (let x = 0; x < g.W; x++) {
      if (g.at(x, y) !== P.wall) continue;
      const s = sameAround(g, x, y, P.wall);
      if (WALL_ORDER.filter((d) => s[d]).length < 2) g.set(x, y, P.floor);
    }
  }
}

// ---------------------------------------------------------------- dressing

/** A random-walk blob, the same stamp hazards and rubble both use. */
const BLOB_AREA = 18;
function blob(g, rand, P, fam, area, seedCell) {
  const open = seedCell ? [seedCell] : openCells(g, P);
  if (!open.length) return;
  let [x, y] = pick(rand, open);
  for (let i = 0; i < area; i++) {
    if (g.at(x, y) === P.floor) g.set(x, y, fam);
    const d = pick(rand, [[1, 0], [-1, 0], [0, 1], [0, -1]]);
    const nx = x + d[0], ny = y + d[1];
    if (nx > 0 && ny > 0 && nx < g.W - 1 && ny < g.H - 1) { x = nx; y = ny; }
  }
}

/** Wall cells that a floor cell can see — the only ones worth putting an ore vein in. */
function facedWalls(g, P) {
  const out = [];
  for (let y = 1; y < g.H - 1; y++) for (let x = 1; x < g.W - 1; x++) {
    if (g.at(x, y) !== P.wall) continue;
    if (g.at(x, y + 1) === P.floor || g.at(x, y - 1) === P.floor) out.push([x, y]);
  }
  return out;
}

// ---------------------------------------------------------------- depth
//
// `mlvl(depth)` is PROGRESSION.md's expected-clvl-at-depth curve, the one index the whole game reads.
// Piecewise-linear through its five published anchors is plenty for a preview: what matters here is that
// population scales off the same curve the design does, not that the interpolation is final.
const MLVL_ANCHORS = [[1, 1], [11, 15], [26, 23], [41, 29], [43, 30]];
function mlvl(depth) {
  if (depth <= 1) return 1;
  for (let i = 1; i < MLVL_ANCHORS.length; i++) {
    const [d0, m0] = MLVL_ANCHORS[i - 1], [d1, m1] = MLVL_ANCHORS[i];
    if (depth <= d1) return m0 + ((m1 - m0) * (depth - d0)) / (d1 - d0);
  }
  return 30;
}

/** Stage 2 — floors grow with depth to a hard cap, both axes reaching it at DL40. Landscape by design. */
const sizeFloor = (depth) => ({
  w: Math.min(96, Math.round(56 + 1.0 * depth)),
  h: Math.min(64, Math.round(36 + 0.7 * depth)),
});

// ---------------------------------------------------------------- the biome packages
//
// The parameter table from GENERATION.md. Each scene names the **depth it is rendered at** — its biome's
// core, away from the seam — and everything else follows: the floor's size, how hard it is populated, and
// how much of it is hazard. Depth order is the tab's order, the descent read top to bottom, with each
// sub-biome directly under the host whose stair reaches it.
//
// `stairTo` is the transition room: the down-stair whose destination is a *different* biome sits in a room
// wearing that biome's floor, lighting step and decor. Walls are deliberately not included — a floor's drawn
// walls are one contiguous mass and the tileset has no transition pieces between themes, so a themed ring
// would draw a doubled seam. `subStair` is the second, visually distinct `>` that reaches the sub-biome.
const SCENES = [
  {
    id: "town", title: "The Town", dl: "DL 0", mode: "Assembled", seed: 20260816, depth: 0, w: 54, h: 27,
    // The town pins one lighting step on every axis and never varies it: a fixed midday village, with no
    // FOV darkness and no light clock. Omitting these is not cosmetic — with no step to filter on, every
    // wall and floor falls back to an arbitrary variant.
    light: "bright", floorLight: "day",
    note: "Not carved at all. A fixed skeleton — one street, six numbered doors, Waystone left and the dungeon entrance right — with the shop order, footprints, plaza and smallholding drawn from the run seed. Home is pinned to the upper-left slot; the digits run out of order because the number belongs to the shop.",
    town: true,
  },
  {
    id: "mines", title: "Worked Upper Mines", dl: "DL 1–8", mode: "Structured", seed: 101, depth: 5,
    note: "Straight tunnels and torch-lit rooms — the worked, architectural floor. Ore veins in the rock faces are flavour only; there is no mining mechanic. The down-stair sits in a cavern-floored room: this is a seam floor, and the transition is something you see before you take it.",
    wall: "wall/mine", light: "bright", floor: "floor/brick", floorLight: "day", straightness: 0.9,
    liquid: "pit/chasm-stone", hazardCov: 0.03, rubble: ["rubble/rock", "rubble/pile"], rubbleCov: 0.06,
    ore: ["ore/silvery", "ore/yellow", "ore/red"], secretBase: 0.02,
    decor: ["decor/shelves-food", "decor/shelves-assorted", "decor/woodpile", "decor/candle",
      "container/barrel", "decor/table-wooden", "decor/chair-wooden", "decor/pot"],
    mobs: ["mob/kobold", "mob/large-kobold", "mob/kobold-shaman", "mob/giant-rat", "mob/sewer-rat",
      "mob/centipede", "mob/jackal", "mob/giant-bat", "mob/rabid-rat"],
    stairTo: { title: "Raw Caverns", floor: "floor/dirt", floorLight: "day", liquid: "pit/murk-stone",
      decor: ["decor/remains-bones", "decor/webbing", "decor/shards"] },
    doors: true, stairs: true,
  },
  {
    id: "caverns", title: "Raw Caverns", dl: "DL 6–16", mode: "Organic", seed: 202, depth: 11,
    note: "Cellular smoothing into blobby hollows, dark-biased, almost no doors. Acid and the first elements arrive here, and the water table shows as murk pools. A second ladder-stair leads down into the Overgrown, and the room it sits in is already fungal.",
    wall: "wall/rock", light: "dim", floor: "floor/dirt", floorLight: "day", fill: 0.45,
    liquid: "pit/murk-stone", hazardCov: 0.08, rubble: ["rubble/boulder", "rubble/pebble", "rubble/rock"],
    rubbleCov: 0.03, secretBase: 0.01,
    decor: ["decor/remains-bones", "decor/webbing", "decor/remains-skull", "decor/shards"],
    mobs: ["mob/cave-spider", "mob/giant-spider", "mob/green-slime", "mob/blue-slime", "mob/salamander",
      "mob/floating-eye", "mob/giant-beetle", "mob/killer-beetle", "mob/wolf", "mob/green-mold"],
    stairTo: { title: "Overgrown", floor: "floor/dirt", floorLight: "day", liquid: "pit/acid",
      decor: ["decor/remains-bones", "decor/webbing"], scatter: ["flora/fungus-brown", "flora/fungus-white"] },
    stairs: true, subStair: true,
  },
  {
    id: "overgrown", title: "Overgrown", dl: "inside 6–16 · sub-biome", mode: "Organic", seed: 203, depth: 12,
    note: "A Raw Caverns sub-biome: a floor of its own that you opt into at the host's ladder-stair, not a package swapped over the host. The same carve on the same day-lit dirt, with the fungal families and the plant roster taking the floor over. The fungus composites above the ground rather than replacing it, so nothing about the floor underneath changes.",
    wall: "wall/acid", light: "dim", floor: "floor/dirt", floorLight: "day", fill: 0.47,
    liquid: "pit/acid", hazardCov: 0.08, rubble: ["rubble/pebble"], rubbleCov: 0.02, secretBase: 0.01,
    scatter: ["flora/fungus-brown", "flora/fungus-white"], scatterCov: 0.10,
    decor: ["decor/remains-bones", "decor/webbing"],
    mobs: ["mob/violet-fungus", "mob/green-mold", "mob/brown-mold", "mob/red-mold", "mob/yellow-mold",
      "mob/shrieker", "mob/lichen", "mob/cave-spider", "mob/blue-slime"],
    // Leaving a sub-biome crosses a biome boundary too, so its own way down gets a transition room — back
    // into the host. The rule is symmetric; only the direction differs.
    stairTo: { title: "Raw Caverns", floor: "floor/dirt", floorLight: "day", liquid: "pit/murk-stone",
      decor: ["decor/remains-bones", "decor/remains-skull", "decor/shards"] },
    stairs: true,
  },
  {
    id: "crypts", title: "Crypts / Catacombs", dl: "DL 14–28", mode: "Structured", seed: 405, depth: 21,
    note: "Structured and dark, with the most secret doors and the tomb vaults. The death-and-decay cluster: fear, necrotic, drain and the first curses all start here. The ladder-stair down to the Flooded Deeps stands in a room the water has already reached.",
    wall: "wall/brick", light: "dim", floor: "floor/tile", floorLight: "dusk", straightness: 0.75,
    liquid: "pit/chasm-brick", hazardCov: 0.04, rubble: ["rubble/rock"], rubbleCov: 0.02, secretBase: 0.06,
    decor: ["decor/gravestone", "decor/coffin", "decor/remains-skull", "decor/remains-bones",
      "decor/remains-ribcage", "decor/candle-black", "decor/candle-sacrificial", "decor/statue",
      "decor/webbing", "decor/altar", "decor/pedestal"],
    mobs: ["mob/skeleton", "mob/fire-skeleton", "mob/plague-skeleton", "mob/shadow-skeleton",
      "mob/human-zombie", "mob/dwarf-zombie", "mob/elf-zombie", "mob/ghost", "mob/high-priest",
      "mob/vampire-bat", "mob/human-mummy"],
    stairTo: { title: "The Flooded Deeps", floor: "floor/tile", floorLight: "night", liquid: "pit/water-brick",
      decor: ["decor/remains-bones", "decor/shards"] },
    doors: true, stairs: true, subStair: true,
  },
  {
    // Seed chosen to need 4 connectors rather than the mean 7.6 this biome demands — see the balance note in
    // GENERATION.md. A showcase floor should not be one the real generator would have rerolled.
    id: "flooded", title: "The Flooded Deeps", dl: "inside 14–28 · sub-biome", mode: "Organic + water", seed: 306, depth: 20,
    note: "A Crypts / Catacombs sub-biome — the drowned catacomb, opted into at the host's ladder-stair and carrying one ordinary way down. Coverage is the point: most of the floor is water, the passable band is the shallow edge, and the aquatic roster owns the deep.",
    wall: "wall/blue", light: "dim", floor: "floor/tile", floorLight: "night", fill: 0.42,
    liquid: "pit/water-brick", hazardCov: 0.22, rubbleCov: 0.01, rubble: ["rubble/pebble"], secretBase: 0.02,
    decor: ["decor/remains-bones", "decor/shards"],
    mobs: ["mob/electric-eel", "mob/eel", "mob/jellyfish", "mob/piranha", "mob/great-white-shark",
      "mob/tiger-shark", "mob/water-troll", "mob/stonefish", "mob/catfish"],
    stairTo: { title: "Crypts / Catacombs", floor: "floor/stone", floorLight: "dusk", liquid: "pit/chasm-brick",
      decor: ["decor/gravestone", "decor/coffin", "decor/remains-skull", "decor/candle-black"] },
    stairs: true,
  },
  {
    id: "deeps", title: "The Ruined Deeps", dl: "DL 26–40", mode: "Structured (irregular)", seed: 506, depth: 32,
    note: "Irregular corridors and the most special-shape rooms. Elements intensify rather than arrive; the genuinely new threats are psychic and charm. The ladder-stair into the frozen pocket sits in a room already frozen over.",
    wall: "wall/deep", light: "dim", floor: "floor/tile", floorLight: "night", straightness: 0.5,
    shapes: ["rect", "cross", "oval", "pillared", "cave", "cross", "oval"],
    liquid: "pit/turbulent", hazardCov: 0.06, rubble: ["rubble/rock", "rubble/pile"], rubbleCov: 0.05,
    secretBase: 0.04,
    decor: ["decor/shards", "decor/statue", "decor/statue-mounted", "decor/table-stone",
      "decor/chair-stone", "decor/pedestal", "decor/bookshelf", "decor/carpet"],
    mobs: ["mob/stone-golem", "mob/clay-golem", "mob/iron-golem", "mob/gargoyle", "mob/winged-gargoyle",
      "mob/black-naga", "mob/golden-naga", "mob/red-naga", "mob/mind-flayer", "mob/evil-eye",
      "mob/vampire", "mob/imp", "mob/large-mimic"],
    stairTo: { title: "Frozen pocket", floor: "floor/tile", floorLight: "morning", liquid: "pit/water-metal",
      decor: ["container/chest-ice", "decor/shards"], overlay: ["tile/ice"] },
    doors: true, stairs: true, subStair: true,
  },
  {
    id: "frozen", title: "Frozen pocket", dl: "inside 26–40 · sub-biome", mode: "Structured", seed: 607, depth: 34,
    note: "A Ruined Deeps sub-biome on DawnLike's dedicated ice set — real art, not a recolour, which is what makes it a sub-biome rather than a tint. There is no ice `floor/*` family in the tileset, so the ground is `floor/tile` at its cyan `morning` step with `tile/ice` scattered over; the ice identity lives in the walls, the fences and the chests. Cold is its signature, escalating the band-II intro.",
    wall: "wall/ice", light: "bright", floor: "floor/tile", floorLight: "morning", straightness: 0.55,
    liquid: "pit/water-metal", hazardCov: 0.05, rubble: ["rubble/rock"], rubbleCov: 0.03, secretBase: 0.03,
    overlay: ["tile/ice"], overlayCov: 0.10,
    decor: ["decor/statue", "container/chest-ice", "decor/shards", "decor/pedestal"],
    mobs: ["mob/winter-wolf", "mob/ice-troll", "mob/yeti", "mob/snow-golem", "mob/ice-devil",
      "mob/frost-giant", "mob/snowy-owl", "mob/snow-ant", "mob/snowy-owlbear", "mob/snow-griffon"],
    stairTo: { title: "The Ruined Deeps", floor: "floor/brick", floorLight: "night", liquid: "pit/turbulent",
      decor: ["decor/shards", "decor/statue", "decor/table-stone", "decor/bookshelf"] },
    doors: true, stairs: true,
  },
  {
    id: "infernal", title: "The Infernal Descent", dl: "DL 38–50", mode: "Structured + lava", seed: 708, depth: 44,
    note: "The endgame band, and the one that introduces no new threat at all — everything is live by ~DL30, so the pressure is combination and magnitude. Lava is the floor's hazard budget spent in one place.",
    wall: "wall/infernal", light: "lit", floor: "floor/stone", floorLight: "night", straightness: 0.7,
    liquid: "pit/lava", hazardCov: 0.10, rubble: ["rubble/infernal-ore", "rubble/meteorite"], rubbleCov: 0.04,
    secretBase: 0.04,
    decor: ["decor/remains-skull", "decor/remains-bones", "decor/candle-sacrificial",
      "decor/candelabra-sacrificial", "decor/altar", "decor/statue", "decor/shards"],
    mobs: ["mob/lava-demon", "mob/fire-giant", "mob/lich", "mob/archlich", "mob/balor",
      "mob/horned-devil", "mob/bone-devil", "mob/barbed-devil", "mob/vampire-lord", "mob/iron-golem"],
    doors: true, stairs: true,
  },
];

// ---------------------------------------------------------------- the town
//
// Assembled from the skeleton rather than carved. The lots, their order and the plaza are drawn; the
// street, the two ends and Home's slot are not.

/**
 * **Six kits, one shell.** Every building shares the same `wall/fort` face over a `floor/brick` interior,
 * so the *only* thing that tells them apart from inside is the furniture and the keeper — which is the
 * whole identification scheme: the number gets you to the right door, the kit confirms you are in it.
 * Keyed by door number, because the number belongs to the shop and the slot does not. Verbatim from
 * TOWN.md's kit table; every family here is already bound, so the town costs placement only.
 */
const KITS = {
  "6": ["decor/bed", "container/chest", "decor/trunk", "decor/mat"],                                    // Home — stash + bed
  "1": ["decor/shelves-food", "decor/shelves-assorted", "decor/board", "decor/pot", "container/barrel"], // General Store
  "2": ["decor/armor-stand", "decor/weapon-rest-left", "decor/weapon-rest-right", "decor/woodpile",
    "decor/sparks", "decor/smoke"],                                                                      // Smithy — sparks+smoke are the Forge
  "3": ["decor/shelves-crystal", "decor/bottle-ornate", "decor/pot-ornate", "decor/candelabra-ornate"],  // Magic Shop
  "4": ["decor/altar", "decor/pew", "decor/carpet", "decor/candle", "decor/throne"],                     // Temple
  "5": ["decor/shelves-dusty", "decor/board-spooky", "decor/trunk", "decor/webbing"],                    // Black Market
};
/**
 * The town, laid out against DawnLike's own reference town scene rather than from the schematic alone.
 * Four things came from that comparison and are why this reads as a village instead of a diagram:
 *
 *   - **No fence.** The reference bounds its town with deep woodland and nothing else, and trees block
 *     just as well as a fence does. It also frees the two cells a fence-plus-tree-line double border ate.
 *   - **Woodland is a MASS, three deep.** A one-cell row of trees can never fill a corner, so every tile
 *     comes out the isolated single-tree piece. Three deep gives the peering an interior to find.
 *   - **A worn dirt margin between paving and grass**, and the door approaches in dirt — the reference
 *     never butts stone paving straight against lawn.
 *   - **Footprints actually vary.** The lots were a hardcoded 9x5; the drawn range was specified and
 *     never implemented.
 */
function buildTown(g, rand, L) {
  const GRASS = "floor/grass", PAVE = "floor/tile", FORT = "wall/fort", BRICK = "floor/brick";
  const DIRT = "floor/dirt", PLOW = "floor/plowed";
  const W = g.W, H = g.H;
  const WOOD = 3;                                   // woodland ring depth
  const streetY = [12, 13, 14];
  const nBottom = streetY[0] - 2;                   // north lots' street-facing wall row
  const sTop = streetY[2] + 2;                      // south lots' street-facing wall row

  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) g.set(x, y, GRASS);
  for (const y of streetY) for (let x = WOOD; x < W - WOOD; x++) g.set(x, y, PAVE);
  for (let x = WOOD; x < W - WOOD; x++) {          // the worn band either side of the paving
    g.set(x, streetY[0] - 1, DIRT);
    g.set(x, streetY[2] + 1, DIRT);
  }

  // the five shops permute over the five non-Home slots; door 1 is the General Store in every run
  const SHOPS = [
    ["1", "mob/shopkeeper-general"], ["2", "mob/shopkeeper-smithy"], ["3", "mob/shopkeeper-magic"],
    ["4", "mob/shopkeeper-temple"], ["5", "mob/shopkeeper-black-market"],
  ];
  const order = shuffle(rand, SHOPS.slice());
  const slots = [];
  for (const side of ["n", "s"]) for (let i = 0; i < 3; i++) slots.push({ side, i });
  const assigned = slots.map((s, k) => (k === 0
    ? { ...s, num: "6", keeper: null, home: true }
    : { ...s, num: order[k - 1][0], keeper: order[k - 1][1] }));

  // Footprints are drawn per lot, so the row is derived from what was rolled rather than assumed.
  const x0 = WOOD + 3, gap = 3;
  const widths = { n: [], s: [] };
  for (const lot of assigned) { lot.w = ri(rand, 9, 12); lot.d = ri(rand, 5, 6); widths[lot.side].push(lot.w); }

  for (const lot of assigned) {
    const before = widths[lot.side].slice(0, lot.i).reduce((a, b) => a + b + gap, 0);
    const lx = x0 + before, lw = lot.w, ld = lot.d;
    const ly = lot.side === "n" ? nBottom - ld + 1 : sTop;
    for (let y = ly; y < ly + ld; y++) for (let x = lx; x < lx + lw; x++) g.set(x, y, FORT);
    for (let y = ly + 1; y < ly + ld - 1; y++) for (let x = lx + 1; x < lx + lw - 1; x++) g.set(x, y, BRICK);
    // the door sits on the street-facing wall, its offset drawn inside the legal span
    const dx = lx + ri(rand, 2, lw - 3);
    const dy = lot.side === "n" ? nBottom : sTop;
    lot.door = [dx, dy];
    lot.sign = [dx + (chance(rand, 0.5) ? -1 : 1), lot.side === "n" ? streetY[0] - 1 : streetY[2] + 1];
    lot.rect = { x: lx, y: ly, w: lw, d: ld };
    // The back row is the interior row furthest from the street — where the kit goes, so the props read
    // over the keeper's shoulder rather than blocking the doorway.
    lot.back = lot.side === "n" ? ly + 1 : ly + ld - 2;
    lot.mid = ly + Math.floor(ld / 2);
    lot.inside = [lx + (lw >> 1), lot.mid];
  }

  // a plaza widens the street at one lot gap rather than re-routing it
  const plaza = pick(rand, ["fountain", "basin", "none", "fountain"]);
  const g1 = x0 + widths.n[0] + Math.floor(gap / 2);
  const pg = chance(rand, 0.5) ? g1 : g1 + widths.n[1] + gap;
  if (plaza !== "none") {
    for (let y = streetY[0] - 1; y <= streetY[2] + 1; y++) for (let x = pg - 1; x <= pg + 1; x++) g.set(x, y, PAVE);
  }

  // the smallholding sits in a grass band behind one row, off the street entirely
  const farmY = chance(rand, 0.5) ? WOOD : H - WOOD - 2;
  const farmX = ri(rand, WOOD + 2, W - WOOD - 16);
  for (let y = farmY; y <= farmY + 1; y++) for (let x = farmX; x < farmX + 13; x++) g.set(x, y, PLOW);

  return { assigned, plaza, plazaX: pg, streetY, WOOD, farm: { x: farmX, y: farmY } };
}

// ---------------------------------------------------------------- build

function build(list) {
  const L = makeLookup(list);
  const out = [];
  FALLBACKS.length = 0;

  for (const S of SCENES) {
    /**
     * A scene's ground must be a `floor/*` family, and this is checked rather than assumed because getting
     * it wrong fails **silently**. The frozen pocket was once floored with `tile/ice`; resolution routes
     * `tile/*` down the branch that asks for the sheet's one unsuffixed variant, so every cell of the level
     * drew the same flat tile, with no peering and no lighting step — and because that branch legitimately
     * passes no lookup name, the fallback tally stayed empty and nothing said a word. Only `floor/*` carries
     * the 4 lighting steps × 16 compass masks a ground needs.
     */
    if (!S.town && !/^floor\//.test(S.floor || "")) {
      throw new Error(`scenes.js: scene "${S.id}" floors on \`${S.floor}\` — only a floor/* family peers`);
    }
    if (S.stairTo && S.stairTo.floor && !/^floor\//.test(S.stairTo.floor)) {
      throw new Error(`scenes.js: scene "${S.id}" stairTo floors on \`${S.stairTo.floor}\``);
    }
    const rand = rng(S.seed);
    const P = {
      wall: S.wall, floor: S.floor, fill: S.fill || 0.45,
      straightness: S.straightness == null ? 0.8 : S.straightness, shapes: S.shapes,
    };
    // The floor is sized by the same formula the design uses, at the depth this biome is shown at — so
    // the preview exercises Stage 2 rather than illustrating it. Only the town carries authored bounds.
    const size = S.town ? { w: S.w, h: S.h } : sizeFloor(S.depth);
    const ml = mlvl(S.depth);
    const g = makeGrid(size.w, size.h, S.town ? "floor/grass" : S.wall);
    let town = null, carved = null, vault = null, trans = null, transRoom = null;

    if (S.town) {
      town = buildTown(g, rand, L);
    } else if (S.mode.startsWith("Organic")) {
      carveOrganic(g, rand, P);
    } else {
      carved = carveStructured(g, rand, P);
    }

    if (!S.town) {
      // Pipeline order, and it is load-bearing: hazards may cut the floor in two, connectivity repairs
      // it, and only then is it worth cleaning up wall spurs — de-nubbing only ever adds floor, so it
      // cannot undo the repair. With the maze tabled there is no carve exempt from de-nubbing, which is
      // what makes `flat` unreachable rather than merely rare.
      denub(g, P);
      /**
       * The **transition room**, picked before anything is stamped so its own hazard can be stamped inside
       * it. A down-stair whose destination is a different biome stands in a room already wearing that
       * biome's floor, lighting step, decor and hazard — the walls stay the host's, because a floor's drawn
       * walls are one contiguous mass and the tileset has no transition pieces between themes.
       */
      if (S.stairTo) {
        trans = new Set();
        if (carved && carved.rooms.length > 1) {
          transRoom = pick(rand, carved.rooms.slice(1));
          for (let y = transRoom.y; y < transRoom.y + transRoom.h; y++) {
            for (let x = transRoom.x; x < transRoom.x + transRoom.w; x++) {
              if (g.at(x, y) === P.floor) trans.add(y * g.W + x);
            }
          }
        } else {
          // Organic floors have regions, not rooms, so the themed area is grown as a pocket — the same
          // random walk the flora patches use. A scatter would read as damage rather than as a doorway.
          const open = openCells(g, P);
          if (open.length) {
            let [x, y] = pick(rand, open);
            for (let k = 0; k < 70; k++) {
              if (g.at(x, y) === P.floor) trans.add(y * g.W + x);
              const d = pick(rand, [[1, 0], [-1, 0], [0, 1], [0, -1]]);
              if (g.at(x + d[0], y + d[1]) === P.floor) { x += d[0]; y += d[1]; }
            }
          }
        }
      }
      const inTrans = (x, y) => !!trans && trans.has(y * g.W + x);
      const transCells = () => (trans ? [...trans].map((k) => [k % g.W, Math.floor(k / g.W)]) : []);
      // Stage 4 — hazards as a COVERAGE FRACTION of the open floor, not a fixed blob count. That is what
      // makes the Flooded sub-biome's 0.22 mean something at any floor size.
      if (S.liquid && S.hazardCov) {
        const nb = Math.max(1, Math.ceil((S.hazardCov * openCells(g, P).length) / BLOB_AREA));
        for (let i = 0; i < nb; i++) blob(g, rand, P, S.liquid, BLOB_AREA);
      }
      // The transition room re-flavours the hazard that lands in it rather than adding any: the rule is that
      // the room's hazard FAMILY is the destination's, not that it is guaranteed a pool. Stamping an extra
      // blob spends coverage the biome never budgeted — on the Flooded floor, already 22% water, one extra
      // chasm patch took the carve from 5 walkable regions to 10, past the 8-connector budget stage 5 allows
      // before it would rather reroll. Re-flavouring cannot fragment anything, because it moves no cell
      // between passable and not.
      if (S.stairTo && S.stairTo.liquid) {
        for (const [x, y] of transCells()) if (g.at(x, y) === S.liquid) g.set(x, y, S.stairTo.liquid);
      }
      connect(g, P);
      denub(g, P);
      if (S.rubble && S.rubbleCov) {
        const open = openCells(g, P);
        const n = Math.round(S.rubbleCov * open.length);
        for (let i = 0; i < n && open.length; i++) {
          const [x, y] = pick(rand, open);
          if (!g.occupied(x, y)) g.put(x, y, L.one(pick(rand, S.rubble)));
        }
      }
      if (S.ore) {
        const faces = facedWalls(g, P);
        const n = Math.round(0.05 * faces.length);
        for (let i = 0; i < n && faces.length; i++) {
          const [x, y] = pick(rand, faces);
          const role = pick(rand, S.ore);
          const s = sameAround(g, x, y, P.wall);
          const key = connKey(s, WALL_ORDER).replace(/-?down/, "").replace(/^-/, "");
          g.put(x, y, seek(L.vars(role), [key, "left-right", "up", "left"]));
        }
      }
      // Flora rides its own layer over the floor. Patches are grown as blobs so the corner peering has
      // neighbours to fill against — scattered singles are all the isolated piece.
      const growFlora = (fams, n, seeds) => {
        for (let i = 0; i < n && seeds.length; i++) {
          const fam = pick(rand, fams);
          let [x, y] = pick(rand, seeds);
          for (let k = 0; k < 6; k++) {
            if (g.at(x, y) === P.floor) g.setFlora(x, y, fam);
            const d = pick(rand, [[1, 0], [-1, 0], [0, 1], [0, -1]]);
            if (g.at(x + d[0], y + d[1]) === P.floor) { x += d[0]; y += d[1]; }
          }
        }
      };
      if (S.scatter) {
        const open = openCells(g, P);
        growFlora(S.scatter, Math.round((S.scatterCov * open.length) / 5), open);
      }
      if (S.stairTo && S.stairTo.scatter) {
        const seeds = transCells().filter(([x, y]) => g.at(x, y) === P.floor);
        growFlora(S.stairTo.scatter, Math.max(1, Math.round(seeds.length / 8)), seeds);
      }
      /**
       * `overlay` is a prop layer, not flora and not terrain: `tile/ice` is a **single sprite** with no
       * peering set and no lighting steps, so it can only ever be scattered over a real floor. That is the
       * whole reason the frozen pocket floors on `floor/tile` at `morning` rather than on `tile/ice`.
       */
      const scatterOverlay = (fams, cov, seeds) => {
        const n = Math.round(cov * seeds.length);
        for (let i = 0; i < n && seeds.length; i++) {
          const [x, y] = pick(rand, seeds);
          if (g.at(x, y) === P.floor && !g.occupied(x, y)) g.put(x, y, L.one(pick(rand, fams)));
        }
      };
      if (S.overlay) scatterOverlay(S.overlay, S.overlayCov || 0.08, openCells(g, P));
      if (S.stairTo && S.stairTo.overlay) {
        scatterOverlay(S.stairTo.overlay, S.stairTo.overlayCov || 0.14,
          transCells().filter(([x, y]) => g.at(x, y) === P.floor));
      }
      // How many open orthogonal neighbours a cell has: 4 inside a room, 3 at a room edge, 2 in a
      // corridor. That one number separates "room" from "corridor" without tracking either.
      const openN = (x, y) => [[1, 0], [-1, 0], [0, 1], [0, -1]]
        .filter(([dx, dy]) => g.at(x + dx, y + dy) === P.floor).length;

      if (S.decor) {
        // DECOR_DENSITY over the ROOM floor, and backed by a wall — furniture down a corridor blocks the
        // only route, and furniture mid-room reads as an obstacle course.
        const roomish = openCells(g, P).filter(([x, y]) => openN(x, y) >= 3);
        const backed = roomish.filter(([x, y]) => openN(x, y) === 3);   // against a wall on some side
        const n = Math.round(0.04 * roomish.length);
        for (let i = 0; i < n && backed.length; i++) {
          const [x, y] = pick(rand, backed);
          // Inside the transition room the decor comes from the DESTINATION's list — gravestones in the
          // last cavern is the whole point of the room, and host decor there says nothing.
          const from = inTrans(x, y) && S.stairTo.decor ? S.stairTo.decor : S.decor;
          if (!g.occupied(x, y)) g.put(x, y, pick(rand, L.all(pick(rand, from))));
        }
      }
      /**
       * A door mouth is where a corridor MEETS a room — not merely a cell with walls either side, which
       * is every cell of a one-wide corridor along its whole length. So: pinched between two walls, and
       * with a room cell on one of the two open sides.
       */
      const mouths = openCells(g, P).filter(([x, y]) => {
        if (g.occupied(x, y)) return false;
        const s = sameAround(g, x, y, P.wall);
        if (s.left && s.right) return openN(x, y - 1) >= 3 || openN(x, y + 1) >= 3;
        if (s.up && s.down) return openN(x - 1, y) >= 3 || openN(x + 1, y) >= 3;
        return false;
      });
      if (S.doors) {
        const front = (L.all("door/wooden") || []).filter((d) => /-front$/.test(d.name));
        const side = (L.all("door/wooden") || []).filter((d) => /-side$/.test(d.name));
        const pLock = 0.06 + 0.002 * S.depth, pSecret = (S.secretBase || 0.02) + 0.002 * S.depth;
        for (const [x, y] of mouths) {
          if (g.occupied(x, y)) continue;
          const s = sameAround(g, x, y, P.wall);
          const set = s.left && s.right ? front : side;
          const r = rand();
          // A secret door is a WALL until Perception finds it, so it draws as one — which is exactly why
          // it needs seeing here: an unfindable secret door and a missing corridor look identical.
          const want = r < pSecret ? null : r < pSecret + pLock ? "^locked-" : r < pSecret + pLock + 0.25 ? "^open-" : "^closed-";
          // A secret door DRAWS as wall and IS passable — it is a Perception problem, not a barrier.
          // Recording it is what keeps the connectivity check honest: treated as solid it would look
          // like the generator had sealed a room off, which is the one thing it must never do.
          if (!want) { g.set(x, y, P.wall); g.secret.add(y * g.W + x); continue; }
          g.put(x, y, set.find((d) => new RegExp(want).test(d.name)) || set[0]);
        }
      }
      /**
       * A vault is a **room**, not a pile of chests: one room sealed behind locked doors, garrisoned,
       * with its loot inside. It is forced rather than rolled here — the real generator rolls it at
       * `0.15 + 0.006·depth`, but these levels are showcases, and a signature feature you cannot see is
       * a feature you cannot validate.
       */
      const vaultable = carved ? carved.rooms.slice(1).filter((r) => r !== transRoom) : [];
      if (vaultable.length) {
        const v = pick(rand, vaultable);            // never the first room, never the transition room
        const inside = ([x, y]) => x >= v.x && y >= v.y && x < v.x + v.w && y < v.y + v.h;
        for (const [x, y] of mouths) {
          if (![[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => inside([x + dx, y + dy]))) continue;
          const s = sameAround(g, x, y, P.wall);
          const set = (L.all("door/wooden") || []).filter((d) =>
            new RegExp(s.left && s.right ? "-front$" : "-side$").test(d.name));
          const lock = set.find((d) => /^locked-/.test(d.name));
          if (lock) { g.over.delete(y * g.W + x); g.put(x, y, lock); }
        }
        const cells = openCells(g, P).filter((c) => inside(c) && !g.occupied(c[0], c[1]));
        for (let i = 0; i < 3 && cells.length; i++) {
          const [x, y] = cells.splice(Math.floor(rand() * cells.length), 1)[0];
          g.put(x, y, L.one("container/chest-big") || L.one("container/chest"));
        }
        for (let i = 0; i < 3 && cells.length; i++) {
          const [x, y] = cells.splice(Math.floor(rand() * cells.length), 1)[0];
          g.put(x, y, L.one(pick(rand, S.mobs)));
        }
        vault = v;
      }
      if (S.stairs) {
        const free = () => openCells(g, P).filter(([x, y]) => !g.occupied(x, y));
        const put = (e, cells) => {
          const o = (cells || free()).filter(([x, y]) => g.at(x, y) === P.floor && !g.occupied(x, y));
          if (o.length && e) g.put(...pick(rand, o), e);
        };
        // The stair whose destination differs goes INSIDE the transition room — a themed room with the
        // stair somewhere else telegraphs nothing. On a host with a sub-biome that is the ladder-stair; on a
        // seam floor it is the ordinary way down.
        const inside = trans ? transCells() : null;
        if (S.subStair) {
          put(seek(L.vars("stairs/large"), ["down"]));
          put(seek(L.vars("stairs/ladder-large"), ["down"]), inside);
        } else {
          put(seek(L.vars("stairs/large"), ["down"]), inside);
        }
        put(seek(L.vars("stairs/large"), ["up"]));
        if (chance(rand, 0.35)) put(seek(L.vars("stairs/small"), ["down"]));      // a second way down
        if (chance(rand, 0.40)) put(L.one("trap/trapdoor"));                      // a shaft
      }
      // Stage 7 — counts off `mlvl(depth)`, so population tracks the same power curve the design does.
      {
        const free = openCells(g, P).filter(([x, y]) => !g.occupied(x, y));
        const take = () => (free.length ? free.splice(Math.floor(rand() * free.length), 1)[0] : null);
        const place = (n, roles) => {
          for (let i = 0; i < n; i++) {
            const c = take(); if (!c) return;
            g.put(c[0], c[1], L.one(pick(rand, roles)));
          }
        };
        if (S.mobs) place(Math.round(6 + 0.30 * ml), S.mobs);
        place(Math.round(2 + 0.25 * ml), ["trap/dart", "trap/gas", "trap/pit", "trap/spikes",
          "trap/fire", "trap/teleport", "trap/alarm", "trap/falling-rock"]);
        place(ri(rand, 0, 2), ["container/chest", "container/barrel", "container/safe"]);
      }
      /**
       * Repaint the transition room's floor **last**, after every stage that compares a cell against
       * `P.floor`. Doing it any earlier would hide those cells from `openCells`, and a room the generator
       * cannot see is a room with no decor, no stair and no connectivity guarantee.
       */
      if (trans && S.stairTo.floor && S.stairTo.floor !== S.floor) {
        for (const [x, y] of transCells()) {
          if (g.at(x, y) !== P.floor) continue;
          g.set(x, y, S.stairTo.floor);
          if (S.stairTo.floorLight) g.light.set(y * g.W + x, S.stairTo.floorLight);
        }
      } else if (trans && S.stairTo.floorLight && S.stairTo.floorLight !== S.floorLight) {
        // Same family, different pinned step — the frozen room in the Deeps is exactly this case.
        for (const [x, y] of transCells()) {
          if (g.at(x, y) === P.floor) g.light.set(y * g.W + x, S.stairTo.floorLight);
        }
      }
    } else {
      // town props: keepers behind their counters, signposts on the street, the two ends of the walk
      const shopDoor = (L.all("door/wooden") || []).find((d) => /^closed-.*-front$/.test(d.name));
      for (const lot of town.assigned) {
        g.put(lot.sign[0], lot.sign[1], seek(L.vars("sign/number-" + lot.num), [""]));
        g.put(lot.door[0], lot.door[1], shopDoor);

        // Storefront glass, set into the street-facing face either side of the door. The set's eight
        // pieces tile a multi-cell window; a lone pane is the `center` one, asked for by name so a
        // change to the family reports instead of quietly picking a frame end.
        const glass = seek(L.vars("decor/window"), ["center"], "town decor/window");
        for (const wx of [lot.door[0] - 2, lot.door[0] + 2]) {
          if (wx > lot.rect.x && wx < lot.rect.x + lot.rect.w - 1) g.put(wx, lot.door[1], glass);
        }

        // The kit laid along the back row at a stride of 2, so the props read as a furnished room
        // rather than a solid shelf, then wrapping onto the two ends of the middle row.
        const kit = KITS[lot.num] || [];
        const slots = [];
        for (let x = lot.rect.x + 1; x < lot.rect.x + lot.rect.w - 1; x += 2) slots.push([x, lot.back]);
        slots.push([lot.rect.x + 1, lot.mid], [lot.rect.x + lot.rect.w - 2, lot.mid]);
        kit.forEach((role, i) => {
          if (i >= slots.length) return;
          const [x, y] = slots[i];
          if (!g.occupied(x, y)) g.put(x, y, pick(rand, L.all(role)));
        });

        // The keeper stands in the middle of the room, between the kit and the door.
        if (lot.keeper) g.put(lot.inside[0], lot.mid, L.one(lot.keeper));
      }
      g.put(town.WOOD + 1, town.streetY[1], L.one("rubble/boulder"));           // the Waystone, unbound art
      g.put(g.W - town.WOOD - 2, town.streetY[1], seek(L.vars("stairs/large"), ["down"]));
      if (town.plaza !== "none") g.put(town.plazaX, town.streetY[1], L.one("decor/" + town.plaza));
      for (const role of ["mob/villager-man", "mob/peasant-woman", "mob/guard", "mob/farmer-man"]) {
        const x = ri(rand, 4, g.W - 6), y = pick(rand, town.streetY);
        if (!g.occupied(x, y)) g.put(x, y, L.one(role));
      }
      // The woodland ring that bounds the village — three deep, with a jittered inner edge so it reads
      // as a wood rather than a hedge. Depth is what matters: a corner needs all three cells around it,
      // so anything thinner can never produce an interior tile and comes out as a row of lone trees.
      const D = town.WOOD;
      for (let y = 0; y < g.H; y++) for (let x = 0; x < g.W; x++) {
        const edge = Math.min(x, y, g.W - 1 - x, g.H - 1 - y);
        const depth = D - (chance(rand, 0.30) ? 1 : 0);
        if (edge >= depth) continue;
        if (g.at(x, y) !== "floor/grass" || g.occupied(x, y)) continue;
        g.setFlora(x, y, chance(rand, 0.72) ? "flora/oak" : "flora/pine");
      }
      // Lawn scatter, then the grit that belongs on the worn band. Walked over the cells that qualify
      // rather than thrown as random darts — most darts landed on paving or a building, so the density
      // was whatever missed rather than whatever was asked for. `Ground` is keyed by form, so the family
      // says "flowers" and the colour variety comes along free.
      const dress = (want, roles, p) => {
        for (let y = 1; y < g.H - 1; y++) for (let x = 1; x < g.W - 1; x++) {
          if (g.at(x, y) !== want || g.occupied(x, y) || g.floraAt(x, y)) continue;
          if (chance(rand, p)) g.put(x, y, pick(rand, L.all(pick(rand, roles))));
        }
      };
      dress("floor/grass", ["ground/grass", "ground/flowers", "ground/scrub"], 0.12);
      dress("floor/dirt", ["ground/pebbles", "ground/rocks"], 0.22);
      for (let i = 0; i < 10; i++) {
        const x = ri(rand, town.farm.x, town.farm.x + 12), y = ri(rand, town.farm.y, town.farm.y + 1);
        if (g.at(x, y) === "floor/plowed" && !g.occupied(x, y)) {
          g.put(x, y, pick(rand, L.all(pick(rand, ["ground/crop-corn", "ground/crop-vegetable", "ground/crop-herb"]))));
        }
      }
    }

    // ---- resolve every cell to sprites -------------------------------------
    const cells = [];
    const families = new Set();
    for (let y = 0; y < g.H; y++) for (let x = 0; x < g.W; x++) {
      const f = g.at(x, y);
      const stack = [];
      if (f) {
        families.add(f);
        const s = sameAround(g, x, y, f);
        const head = f.split("/")[0];
        if (head === "wall") {
          // Only the rock's own surface is drawn. A buried cell resolves to nothing at all, so the mass
          // behind the face reads as void — which is both how a roguelike draws solid rock and one fewer
          // tile per buried cell for the renderer to push.
          if (exposed(g, x, y, f)) {
            const d4 = {
              left: wallDrawn(g, x - 1, y, f), right: wallDrawn(g, x + 1, y, f),
              up: wallDrawn(g, x, y - 1, f), down: wallDrawn(g, x, y + 1, f),
            };
            const deg = WALL_ORDER.filter((d) => d4[d]).length;
            stack.push(seek(L.vars(f, S.light), [wallKey(d4, deg), "center", "flat"], S.id + " " + f));
          }
        } else if (head === "fence") {
          stack.push(seek(L.vars(f, S.light), [connKey(s, FENCE_ORDER), "center", "flat"], S.id + " " + f));
        } else if (head === "pit") {
          // The Pit sheet carries 11 of the 16 peering cases — a pool's near edge is drawn open — so
          // `center` here is a real case rather than a miss, and is not reported.
          stack.push(seek(L.vars(f), [connKey(s, WALL_ORDER), "center"]));
        } else if (head === "tile") {
          stack.push(seek(L.vars(f), [""]));
        } else {
          const step = g.light.get(y * g.W + x) || S.floorLight;
          stack.push(seek(L.vars(f, step), [compassKey(s), "c"], S.id + " " + f));
        }
      }
      // Flora sits between the floor and everything else: over the ground it composites against, under
      // any creature or prop standing in it.
      const fl = g.floraAt(x, y);
      if (fl) {
        families.add(fl);
        stack.push(seek(L.vars(fl), [floraKey(g, x, y, fl), "dense"], S.id + " " + fl));
      }
      for (const e of g.over.get(y * g.W + x) || []) stack.push(e);
      cells.push(stack.filter(Boolean));
    }

    out.push({
      id: S.id, title: S.title, dl: S.dl, mode: S.mode, note: S.note,
      w: g.W, h: g.H, cells, families: [...families].sort(),
      // The family per cell, so a checker can tell a deliberately blank buried wall from a cell that
      // failed to resolve. Not emitted into the page.
      fam: g.fam.slice(),
      secret: [...g.secret],
    });
  }
  out.missing = [...L.missing].sort();
  out.fallbacks = [...new Set(FALLBACKS)].sort();
  return out;
}

// ---------------------------------------------------------------- verify
//
// The assertions live here rather than in a throwaway script because every one of them corresponds to a
// bug this preview actually shipped at some point: connectors running into the void, a level in three
// pieces behind a lava flow, flora mass drawn against nothing, buried walls painted as a solid slab.
// Each fails **silently** — the page still renders, it just renders something wrong.

const DIRV = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] };
const CORNERV = {
  nw: [[-1, 0], [0, -1], [-1, -1]], ne: [[1, 0], [0, -1], [1, -1]],
  sw: [[-1, 0], [0, 1], [-1, 1]], se: [[1, 0], [0, 1], [1, 1]],
};

function verify(levels) {
  const warn = [];
  for (const s of levels) {
    const at = (x, y) => (x < 0 || y < 0 || x >= s.w || y >= s.h ? null : s.cells[y * s.w + x]);
    const base = (x, y) => { const st = at(x, y); return st && st.length ? st[0].name : null; };

    // 1. blanks are buried wall, never an unresolved cell
    let blank = 0;
    for (let i = 0; i < s.cells.length; i++) {
      if (!s.cells[i].length && !/^wall\//.test(s.fam[i] || "")) blank++;
    }
    if (blank) warn.push(s.id + ": " + blank + " cell(s) resolved to nothing and are not buried wall");

    // 2. every wall joint lands on a drawn wall of the same theme
    let dangle = 0;
    for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) {
      const n = base(x, y); if (!n) continue;
      const m = /-wall-(.+)$/.exec(n);
      if (!m || m[1] === "center" || m[1] === "flat") continue;
      const theme = /-([a-z]+)-wall-/.exec(n)[1];
      for (const d of m[1].split("-")) {
        const v = DIRV[d]; if (!v) continue;
        const nb = base(x + v[0], y + v[1]);
        if (!nb || !nb.includes("-" + theme + "-wall-")) dangle++;
      }
    }
    if (dangle) warn.push(s.id + ": " + dangle + " wall joint(s) point at nothing");

    // 3. every filled flora corner is backed by all three of its neighbours
    const fl = new Map();
    for (let i = 0; i < s.cells.length; i++) {
      for (const e of s.cells[i]) {
        if (/oak|pine|fungus/.test(e.name)) fl.set(i, e.name.replace(/-(dense|(?:nw|ne|sw|se).*)$/, ""));
      }
    }
    let unbacked = 0;
    for (const [i, fam] of fl) {
      const x = i % s.w, y = (i - x) / s.w;
      const e = s.cells[i].find((c) => /oak|pine|fungus/.test(c.name));
      const key = /-((?:nw|ne|sw|se)(?:-(?:nw|ne|sw|se))*|dense)$/.exec(e.name);
      if (!key) continue;
      const exposedC = key[1] === "dense" ? [] : key[1].split("-");
      for (const c of Object.keys(CORNERV)) {
        if (exposedC.includes(c)) continue;
        const ok = CORNERV[c].every(([dx, dy]) => fl.get((y + dy) * s.w + (x + dx)) === fam
          && x + dx >= 0 && y + dy >= 0 && x + dx < s.w && y + dy < s.h);
        if (!ok) unbacked++;
      }
    }
    if (unbacked) warn.push(s.id + ": " + unbacked + " flora corner(s) filled against nothing");

    // 4. one connected walkable region, and a way down
    const secret = new Set(s.secret || []);
    const walk = (x, y) => {
      if (x < 0 || y < 0 || x >= s.w || y >= s.h) return false;
      if (secret.has(y * s.w + x)) return true;          // hidden, not blocked
      const st = at(x, y);
      if (!st || !st.length) return false;
      if (st.some((e) => /-door-|portcullis/.test(e.name))) return true;
      if (st.some((e) => /-oak-|-pine-/.test(e.name))) return false;
      return !/-wall-|pool|lava|chasm|fence/.test(st[0].name);
    };
    const seen = new Set();
    let regions = 0, biggest = 0;
    for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) {
      if (!walk(x, y) || seen.has(y * s.w + x)) continue;
      regions++; let n = 0; const q = [[x, y]]; seen.add(y * s.w + x);
      while (q.length) {
        const [cx, cy] = q.pop(); n++;
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const nx = cx + dx, ny = cy + dy;
          if (walk(nx, ny) && !seen.has(ny * s.w + nx)) { seen.add(ny * s.w + nx); q.push([nx, ny]); }
        }
      }
      biggest = Math.max(biggest, n);
    }
    if (regions > 1) warn.push(s.id + ": " + regions + " walkable regions (largest " + biggest + ")");
    if (s.id !== "town" && !s.cells.some((st) => st.some((e) => /stairs-down/.test(e.name)))) {
      warn.push(s.id + ": no down-stair");
    }
  }
  return warn;
}

module.exports = { build, verify, SCENES };
