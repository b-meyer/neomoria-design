# Neomoria — Godot 4 Engine Reference

The engine authority for Neomoria: the pinned Godot version, the API surface the build commits to, the
exact project settings, the export preset, the idioms, and the traps. Read it once before scaffolding
[Phase 0](PLAN.md#phase-0--viability-gate--sim-skeleton) and consult it after.

> **This doc owns *how Godot is used*; [TECH.md](TECH.md) owns *what gets built and why*.** The
> architecture, the layer split and its dependency contract, the scale-ladder arithmetic, the platform
> constraints, the project layout and the viability gate are all TECH.md's, and are linked from here
> rather than restated. Nothing in this doc is a design decision or a build-sequencing decision — it is
> engine mechanics, and it changes when the engine does.

---

## The version — Godot 4.7.x

**Pin the exact patch release, in CI and in `export_presets.cfg`.** Godot's release policy actively
supports only the newest stable branch — a branch's support ends at its successor's first patch release —
so "4.x" is not a version and "latest" is not a policy.

- **4.7.x is the line.** It is the engine's newest stable branch, and everything in this doc is checked
  against it.
- **A patch bump (4.7.n → 4.7.n+1) is routine.** A minor bump (4.8) is a deliberate migration: re-run all
  four repo checks and the [balance harness](TECH.md#the-balance-harness), re-export the web build, and
  re-measure the [scale ladder](TECH.md#the-scale-ladder--and-the-conflict-that-sets-it) on a phone. A
  minor release is where 2D, GDScript and web behaviour move.
- **Read the docs at the pinned version's URL, never `/stable/`.** `/stable/` follows whatever shipped
  most recently, so a page bookmarked as stable silently becomes a different version's page.
- **Web rendering is not a version question.** Every 4.x web export is WebGL 2 through the Compatibility
  renderer; the engine has no WebGPU backend, so waiting for a version does not change it
  ([Web export, the PWA and the host](#web-export-the-pwa-and-the-host)).

---

## Language — GDScript, and the escape hatch is not C#

**GDScript is the only language in the project.** That is not a preference about iteration speed — it is
forced, and the forcing constraint is the web target.

- **C# cannot export to web in Godot 4.** .NET expects to be the WebAssembly main module and Godot
  requires the same position; the platform is unimplemented with no shipped timeline. The web build **is**
  the product ([Deployment & CI](TECH.md#deployment--ci)), so C# is unavailable for *any* path, hot or
  cold — including a path that "only runs on desktop", which would fork the codebase along the one seam
  [VISION.md](VISION.md#vision) forbids.
- **The escape hatch is GDExtension** (C++ or Rust), and it is a real one — but it is heavier than it
  looks on web. It needs `Extension Support` enabled in the export preset and a `.wasm` build whose thread
  mode **matches the preset's**; a mismatch fails at export rather than at runtime, which is the good
  case. Firefox support is thinner than Chromium's.
- **Reach for it last, and only after measuring.** The escalation ladder, in order: a better algorithm →
  a flat `Packed*Array` layout ([Performance](#performance--the-hot-paths-and-the-escalation-ladder)) →
  precompute off the frame → GDExtension for that one path. Three of those four cost nothing but thought.

---

## GDScript house style

The [official style guide](https://docs.godotengine.org/en/stable/tutorials/scripting/gdscript/gdscript_styleguide.html)
is the baseline and is not restated here; [TECH.md](TECH.md#coding-conventions--the-sim-boundary) carries
the naming and `class_name` policy. What follows is what the style guide leaves open.

**Member order is the guide's**, and it is worth internalising because it is the one convention a reviewer
checks by eye: decorators → `class_name` → `extends` → doc comment → signals → enums → constants →
statics → `@export` → public vars → private vars → `@onready` → `_init` / `_enter_tree` / `_ready` /
`_process` → public methods → private methods → inner classes. Properties before methods, public before
private.

**`@abstract` for a strategy base.** The two the layout already names — `gen_mode.gd` and `renderer.gd` —
are abstract, and an abstract type additionally keeps the base out of the editor's node and `.tres` type
pickers, so the only thing an author can instantiate is a real mode.

### Static typing is enforced, not encouraged

Set `debug/gdscript/warnings/untyped_declaration` to **Error** (Project Settings → Debug → GDScript, with
Advanced Settings on). Typing everywhere is what makes edit-time errors possible at all in a dynamically
typed language, and it emits faster opcodes when the operand types are known.

- Typed collections carry their element type: `Array[Vector2i]`, `Dictionary[StringName, MonsterDef]`.
- **Nested typed collections do not exist** — `Array[Array[int]]` is disallowed. A grid is therefore a
  **flat packed array**, which is the layout you want anyway
  ([Performance](#performance--the-hot-paths-and-the-escalation-ladder)).
- `:=` where the type is obvious from the right-hand side, an explicit annotation where it is not. A
  `get_node()` result is the standard "not obvious" case.
- `@warning_ignore` is for a line you have reasoned about, with the reason in a comment beside it. A file
  with several is a file that wants a different shape.

### `assert()` is deleted from release builds, not skipped

**The whole line is removed** — side effects included — so `assert(rng.advance() == expected)` silently
stops advancing the stream in the shipped build. It has caught out enough projects to have its own
standing documentation requests, and it has exactly one rule:

**No invariant the game depends on may live inside an `assert()`.** An invariant that must hold in the
shipped build is an ordinary `if` plus `push_error()`; `assert()` is for development tripwires, and the
[connectivity invariant](GENERATION.md#stage-5--connectivity-and-the-guarantee-that-generation-terminates) is not one of those.
`OS.is_debug_build()` gates anything that is genuinely debug-only but must still *run*.

---

## The sim boundary, in engine terms

[TECH.md](TECH.md#coding-conventions--the-sim-boundary) states the dependency rule: commands in, events
out, nothing flowing back into `sim/`. This is what makes it true in Godot rather than merely intended.

- **A `sim/` class extends `RefCounted`**, or `Resource` for the serializable state root. Never `Node`.
  That single choice removes the scene tree, `_process`, `@onready`, `get_tree()`, `%`-unique names and
  scene loading from the sim's reach at the language level.
- **No signals in `sim/`.** A signal is a push into whoever is listening, which is the exact direction the
  rule forbids. `SimEvent`s are **returned as data** from the call that produced them; `EventBus` reads
  that return value, and it is presentation-side.
- **The rule is grep-checkable, so check it.** This belongs beside the export step in CI, and it is the
  cheapest guard in the project:

  ```bash
  # a sim/ file that can see the engine's tree, or an outer layer, is a bug
  ! grep -rnE 'extends Node|get_tree|@onready|res://(presentation|input|ui)/' sim/
  ```

- **`RefCounted` cycles leak.** Reference counting has no cycle collector, so an actor holding its world
  while the world holds its actors never frees — and a roguelike's object graph is full of that shape.
  **Back-references are ids or indices**, resolved through the state root; `WeakRef` where a real
  reference is unavoidable. A leak here is invisible until a long run on a phone runs out of memory,
  which is the worst place to find it.
- **`Resource` is for the state root, not for convenience.** A `Resource` participates in the resource
  cache ([Content](#content--resources-and-the-shared-instance-trap)), and a cached mutable sim object is
  a cross-run state bug waiting to happen.

---

## Determinism — the engine's RNG is disqualified

[GENERATION.md](GENERATION.md#rng-discipline--one-seed-three-kinds-of-stream) owns the RNG *discipline* —
the live stream, `fork`, `substream`, and which of the three each system draws from. This section owns
only the engine-level question: what the generator underneath it may be, and what else in Godot can break
reproducibility.

**Godot's `RandomNumberGenerator` may not implement it.** It is PCG32 today, but the engine documents the
algorithm as an implementation detail and states outright that it must not be depended on for reproducible
streams **across Godot versions**. Seed sharing and daily challenges are shipped features
([The quality-of-life set](UI.md#the-quality-of-life-set--what-separates-this-from-a-port)), so a shared
seed has to survive a patch bump. It also has no avalanche effect — adjacent seeds produce similar streams
— which is precisely wrong for a player who types `1`.

So **`sim/core/rng.gd` implements our own generator.** The requirements are the contract, not the
algorithm: integer-only arithmetic masked to a fixed word size, so nothing depends on how GDScript's
64-bit ints happen to overflow; a saveable `state`; `fork` and `substream` as
[GENERATION.md](GENERATION.md#rng-discipline--one-seed-three-kinds-of-stream) defines them; and a **golden
test** pinning the first N outputs of a known seed, which is what turns "seeds are shareable" into a claim
CI can fail on.

```gdscript
class_name DeterministicRNG
extends RefCounted

const M32 := 0xFFFFFFFF   # every step masked: no intermediate ever reaches the sign bit

var state: int            # saveable, and the whole of this generator's identity

func next_u32() -> int:
	var x := state
	x = (x ^ (x << 13)) & M32
	x = x ^ (x >> 17)     # x is < 2^32 and non-negative, so >> is a logical shift
	x = (x ^ (x << 5)) & M32
	state = x
	return x
```

Godot's own RNG is fine for **cosmetic** jitter that nothing reproduces — a decor flicker, an idle offset
— and nowhere else.

**The other engine-level ways determinism dies**, each of which has bitten a project of this shape:

- **`Array.sort_custom` is not a stable sort.** Equal elements come back in an unspecified order, so every
  comparator carries a total-order tiebreaker (an id, an index) rather than reporting a tie.
- **`Dictionary` iteration is insertion-ordered**, so it *is* usable in the sim — but insertion order then
  becomes part of the sim's state, and anything that rebuilds a dictionary in a different order changes
  the run. Where the order matters, iterate an explicit sorted key list.
- **`get_children()` order is not a sim input.** Node order is a presentation detail, and the sim cannot
  see nodes anyway; sim iteration order comes from the state root.
- **Floats are for presentation.** Sim state is integers wherever the design's formulas allow it;
  accumulating floats across a 50-floor descent invites a divergence no test reproduces.
- **`assert()` disappears** ([above](#assert-is-deleted-from-release-builds-not-skipped)), and that
  includes any RNG draw sitting inside one.

---

## Content — Resources, and the shared-instance trap

The data-driven content model is [TECH.md](TECH.md#architecture)'s and the schemas are enumerated in its
[project layout](TECH.md#project-layout). The engine mechanics:

- **One `Resource` subclass per schema**, with `class_name` and `@export` properties — that is what makes
  a `.tres` instance typed, inspectable, and assignable to a typed property. `@export_range` and
  `@export_group` for authoring ergonomics; `_get_property_list` never, since it defeats static typing and
  the inspector at once.
- **`.tres` is the authored form and binary is the shipped form.** The export step converts text resources
  to binary, so a readable, diff-friendly file costs nothing at runtime. Keep authoring `.tres`.
- **`load()` returns the *cached* instance.** Two goblins loading `goblin.tres` get **one object**. So a
  def is **immutable by contract**, and anything a run mutates is `duplicate(true)`d at instantiation.
  This is the likeliest cross-run state bug in a design where every number lives in a def, and it fails
  quietly: a value "drifts" between runs in one session and resets when you relaunch.
- **`ContentDB` loads once at startup and indexes by name.** Prefer `uid://` references over path strings
  so a file can move; `ResourceLoader.load_threaded_request` only where the payload justifies the
  complexity, measured against the web cold-start budget
  ([Web export](#web-export-the-pwa-and-the-host)).

### Saves are JSON, never resources

Two independent reasons, and either alone is sufficient.

**A resource can carry a script, so loading one is executing it.** A save file has been through the
browser's storage and is untrusted input by definition; `load()` or `str_to_var` over it is a
code-execution path. The save is JSON written with `FileAccess` under `user://`
([Persistence & save format](TECH.md#persistence--save-format)).

**And JSON's one trap bites every save system exactly once:** `JSON.parse_string` returns **every number
as a float**, because JSON has no integer type. `{"clvl": 3}` comes home as `3.0`, which then fails `==`
against `3`, falls through a `match`, and becomes a different dictionary key.

```gdscript
var raw: Variant = JSON.parse_string(FileAccess.get_file_as_string(SAVE_PATH))
if not (raw is Dictionary):
	return null                              # a cleared or truncated store is expected, not exceptional
var d: Dictionary = raw
var clvl: int = int(d.get("clvl", 1))        # cast at the boundary — every whole-number field, every time
var depth: int = int(d.get("depth", 1))
```

`JSON.from_native` / `to_native` round-trip Godot's own types faithfully and are the alternative if the
schema outgrows hand-casting. They trade the human-readable file for correctness, which is a fair trade but
a different one from the "small and portable" the design asks for.

---

## Binding `packed/` — the TileSet, the layers and the Theme

`dawnlike/packed/` is the cross-repo hand-off: six sheets and an `index.json`
([the pack step](DAWNLIKE.md#the-pack-step--six-sheets-and-an-index)). The whole of this section exists
because that index was built to be consumed by these three engine facilities and nothing has to be
re-derived by hand.

`index.json` is `{cell, cols, sheets, sprites, panels}`. A sprite record is
`{sheet, col, row, role, origin}`, plus `{frames, frame, group}` when it animates. **`col`/`row` are
already atlas coordinates** — `Vector2i(col, row)` verbatim, no arithmetic, so the classic "off by one
cell" mistake has nowhere to happen.

### The TileSet — one atlas source per sheet, generated not authored

Six `TileSetAtlasSource`s, one per sheet, `texture_region_size = Vector2i(16, 16)`. The composed
`assets/tilesets/neomoria.tres` is **generated by an `@tool` script from `index.json`** and committed —
hand-authoring 4,208 tiles in the editor is not a thing anyone should do once, let alone again after the
next binding pass shifts every cell after it.

```gdscript
const CELL := 16

for sprite_name: String in index["sprites"]:
	var s: Dictionary = index["sprites"][sprite_name]
	if int(s.get("frame", 0)) != 0:
		continue                                       # frame 1+ belongs to frame 0's tile
	var src: TileSetAtlasSource = tile_set.get_source(source_id[s["sheet"]])
	var at := Vector2i(int(s["col"]), int(s["row"]))
	src.create_tile(at)
	var frames := int(s.get("frames", 1))
	if frames > 1:
		src.set_tile_animation_frames_count(at, frames)
		src.set_tile_animation_columns(at, 0)          # frames run horizontally — the pack step's layout
```

Three settings decide whether that comes out right:

- **`animation_columns = 0` is why the frames are laid out horizontally adjacent** in the first place. With
  it, the two-frame idle convention animates with no code at all.
- **Leave `animation_mode` at `TILE_ANIMATION_MODE_DEFAULT`** — "tile animations start at same time,
  looking identical". The other mode randomises start times, which is right for a field of grass and wrong
  for a tileset whose whole idle convention is one global swap.
- **Leave `use_texture_padding` on.** The pinch gesture is a *float* zoom mid-drag
  ([Rendering](#rendering-the-camera-and-the-scale-ladder)), and that is exactly when a neighbouring
  cell's pixels bleed into a tile's edge.

### The layer plan — tiles for the ground, nodes for the actors

**A `TileMapLayer` per z-band** — terrain, then features and decor, then floor items. One layer per band
rather than one `TileMap` with sub-layers: the multi-layer `TileMap` node is superseded, and per-band
layers give per-band `z_index`, visibility and `y_sort_origin` for free.

**Actors are `Node2D` + `Sprite2D`, not cells.** A cell cannot tween between positions, cannot carry a
status overlay as a child, and cannot be tinted per instance (below). There are at most a few dozen
visible actors, so the node count is not the constraint the tile count is.

The consequence to accept with it: **a `Sprite2D`'s idle swap is not free.** Tile animation is
engine-driven and phase-synced; independently created sprites are neither. That is the whole job of
`presentation/render/animation_ticker.gd` — one shared frame index every actor sprite reads — and it is
why that file still exists even though the TileSet animates for nothing.

### `TileData.modulate` is per tile, not per cell

A tint set on `TileData` belongs to the *tile definition*, so every placed cell of that tile shares it.
This sounds like it breaks the glyph mode and it does not: a glyph's DawnBringer-16 colour is a property of
the **entity kind** ([the glyph bindings](MOBS.md#glyph-bindings-the-ascii-half)), so one tile per
(glyph, colour) pair is not a workaround — it is the correct model.

**The rule that falls out:** anything needing a *per-instance* tint — an item's quality colour on the floor,
a status flash on one monster — must be drawn as a `Sprite2D` with `self_modulate`, not as a cell. Deciding
that per entity class is cheaper than discovering it when the first per-instance tint is needed.

### The Theme — a StyleBoxTexture per panel block

`index.json`'s `panels` section gives each nine-patch block as `col`/`row`/`cols`/`rows`/`margin` **in
cells**, which is exactly a `StyleBoxTexture` over a region of `gui.png`. This is what the contiguous 3×3
block layout is *for*: a Godot `StyleBoxTexture` takes one texture plus four margins, and nine loose cells
cannot serve that.

```gdscript
static func panel_box(gui: Texture2D, p: Dictionary) -> StyleBoxTexture:
	var sb := StyleBoxTexture.new()
	sb.texture = gui
	sb.region_rect = Rect2(p["col"] * CELL, p["row"] * CELL, p["cols"] * CELL, p["rows"] * CELL)
	var m: float = float(p["margin"] * CELL)
	sb.texture_margin_left = m
	sb.texture_margin_top = m
	sb.texture_margin_right = m
	sb.texture_margin_bottom = m
	sb.axis_stretch_horizontal = StyleBoxTexture.AXIS_STRETCH_MODE_TILE
	sb.axis_stretch_vertical = StyleBoxTexture.AXIS_STRETCH_MODE_TILE
	return sb
```

`region_rect` is what lets one atlas serve every skin — it is equivalent to wrapping the texture in an
`AtlasTexture` of the same rect. **Get it wrong and the panel still renders**, with a neighbouring sprite
baked into its border, which is why `tools/check-packed.js` re-derives every block from the index.

Non-panel GUI art is ordinary `AtlasTexture` over the same sheet: opaque means a panel block, transparent
means an overlay cell, and that split is asserted from the pixels upstream
([the two kinds of GUI art](UI.md#the-two-kinds-of-gui-art)).

---

## Rendering, the camera and the scale ladder

The ladder itself — `0.25× · 0.5× · 1× · 2× · 3×`, default `2×`, map rung `0.25×` — is settled arithmetic
and belongs to [TECH.md](TECH.md#the-scale-ladder--and-the-conflict-that-sets-it). This is how it is
expressed in the engine.

**The project settings that make pixels crisp**, by path, because the editor labels and the setting keys
differ:

| Setting | Value | Why |
|---|---|---|
| `rendering/textures/canvas_textures/default_texture_filter` | `Nearest` | The default is linear, and linear on 16×16 art is the classic Godot pixel-art blur |
| `rendering/2d/snap/snap_2d_transforms_to_pixel` | on | Stops an actor sprite shimmering between two pixels mid-tween |
| `display/window/handheld/orientation` | landscape | Pairs with the PWA orientation lock ([below](#web-export-the-pwa-and-the-host)) |
| Texture import: mipmaps | off | Nothing is minified below 1:1 except the `0.25×` map rung, which is an exact 1:4 |

**Stretch mode is `disabled` — the zoom lives in `Camera2D`, not in the viewport.** The engine's
pixel-art recipe (`viewport` stretch + `integer` scale mode) assumes one fixed design resolution scaled to
fit, and this game does not have one: the play area is a *window onto a floor* whose visible tile count is
allowed to differ per device, while the HUD must stay legible at a readable size on every phone. So one
unit is one pixel, the camera carries the play-area scale, and UI scale is `content_scale_factor` and the
theme.

**`Camera2D.zoom` is a multiplier where higher means more zoomed in** — inverted from Godot 3, and the
first thing to get wrong when porting a snippet. The ladder therefore maps to `zoom` directly, `2.0` for
the default rung and `0.25` for the map rung.

- **`position_smoothing` off.** A smoothed camera lands on fractional positions, which un-snaps the pixels
  the project settings just snapped. A follow camera on a turn-based grid has nothing to smooth.
- `limit_left`/`top`/`right`/`bottom` from the floor's bounds, so the view cannot pan off the map.
- `get_screen_center_position()` rather than `global_position` when the presentation needs to know what is
  actually on screen.

---

## Input — touch first

The input model and the control layout are [UI.md](UI.md#input-model)'s. The engine mechanics:

**Where a handler goes** follows the propagation order — `_input` → `Control._gui_input` →
`_shortcut_input` → `_unhandled_key_input` → `_unhandled_input`. World input goes in `_unhandled_input`
(so the HUD gets first refusal on every touch), HUD input in `_gui_input`, and whoever consumes an event
calls `set_input_as_handled()`. Nothing polls `Input` in `_process` for a discrete action: an event-driven
handler runs only when there is an event.

**There is no usable pinch *gesture* event on mobile web.** `InputEventMagnifyGesture` and
`InputEventPanGesture` are desktop trackpad events. A pinch is two touch streams, tracked by `index`:

```gdscript
var _touches: Dictionary[int, Vector2] = {}
var _span := 0.0

func _unhandled_input(event: InputEvent) -> void:
	if event is InputEventScreenTouch:
		if event.pressed:
			_touches[event.index] = event.position
		else:
			_touches.erase(event.index)
		_span = _current_span()
		if _touches.size() < 2:
			_snap_zoom_to_ladder()                  # the gesture ends on release: float in, integer out
	elif event is InputEventScreenDrag:
		_touches[event.index] = event.position
		if _touches.size() == 2:
			var span := _current_span()
			if _span > 0.0:
				_set_zoom(_zoom * span / _span)     # continuous during the gesture
			_span = span
			get_viewport().set_input_as_handled()
```

- **`input_devices/pointing/emulate_touch_from_mouse` on**, so the desktop export exercises the same touch
  path rather than a second one. **`emulate_mouse_from_touch` off** — it re-emits every touch as a mouse
  event, and a handler that listens for both fires twice per tap.
- Keyboard and gamepad go through `InputMap` actions and stay optional; no mechanic may require them
  ([Mobile-web platform constraints](TECH.md#mobile-web-platform-constraints)).
- **Safe-area insets are not implemented on web.** `DisplayServer.get_display_safe_area()` is Android/iOS
  and `get_display_cutouts()` is Android-only, so `input/safe_area.gd` reads the CSS
  `env(safe-area-inset-*)` values through `JavaScriptBridge.eval` and there is no engine call to wait for.

---

## Web export, the PWA and the host

The web build is the product ([Deployment & CI](TECH.md#deployment--ci)), so the export preset is a
design surface rather than a checkbox pass. Four of its settings are decisions, not defaults.

**Compatibility renderer, and it is not a choice.** Forward+ and Mobile need Vulkan; the web has WebGL 2,
which is what Compatibility targets. The engine has no WebGPU backend, so this is fixed for the
foreseeable life of the project and is *not* something the [viability gate](TECH.md#phase-0-viability-gate--open-technical-questions)
revisits. Safari's WebGL 2 is the weakest implementation we will meet.

**Thread Support off — single-threaded is the configuration we ship, not a fallback.** Threads on the web
need `SharedArrayBuffer`, which needs `Cross-Origin-Opener-Policy: same-origin` and
`Cross-Origin-Embedder-Policy: require-corp` on every response. Single-threaded is the engine's own
default and recommended path, and leaving it off is the difference between "any static host, plus the
embeddable iframe" and "a host whose response headers we control". **Nothing in the design wants threads:**
the sim is a turn-based state machine and generation runs on the stair-transition beat, so there is no
worker to keep fed and no reason to pay a hosting constraint for one.

**`Progressive Web App > Enable` generates the manifest and the service worker.** They are not files we
author. The preset's own fields cover what the design asks of a PWA: icons, display mode, **orientation**
(the landscape lock), and an **Offline Page** for when the browser evicts the cache. `Enable Cross Origin
Isolation Headers` is the service-worker shim for COOP/COEP and is unnecessary once threads are off.

**Stay on wasm32.** 4.7 added wasm64, which lifts the 4 GB memory ceiling — a desktop-web problem. On a
phone the binding constraint is the [download-size budget](TECH.md#mobile-web-platform-constraints), and
wasm64 costs payload to solve a problem we do not have.

The rest of the preset and the host, briefly:

- **`Export file name = index.html`**, so a static host serves it as the directory default. The output is
  `.html` + `.js` + `.wasm` + `.pck` + a splash `.png`.
- **Host requirements:** `application/wasm` MIME on the `.wasm` (some hosts get this wrong and the module
  silently fails to instantiate), `application/octet-stream` on the `.pck`, and gzip or Brotli on
  everything — the `.wasm` compresses to roughly a quarter.
- **`Custom HTML Shell`** is the one hand-written file in the web platform directory: the loader, the
  viewport meta, and the audio-unlock affordance. Editing the *generated* `.html` does not survive a
  re-export; a custom shell does. **`Head Include`** covers anything smaller than a shell.
- **`Canvas Resize Policy`** stays at its default (follow the browser window), which is what a
  landscape-locked full-viewport game wants.
- **PWA updates need prompting.** A cached PWA will happily run an old build forever;
  `JavaScriptBridge.pwa_needs_update()`, the `pwa_update_available` signal and `pwa_update()` are the
  hooks, and the prompt belongs to the title screen rather than mid-run.

**Audio, when it exists.** Web defaults to **Sample** playback (Web Audio, low latency) which supports
**no AudioEffects, no reverb and no procedural generation**; `Audio > General > Default Playback Type.web`
switches to Stream and pays latency for them. Playback is blocked until a user gesture, so the title
screen's first tap is the unlock and bus volumes are applied *after* it, not before — a `play()` issued
before the context resumes is dropped, not queued. None of this is urgent: audio is
[3b](PLAN.md#3b--polish-and-release) and the game is playable muted.

**Two platform behaviours the design already counted on, and the engine supplies them:**

- **The tab-inactive pause is the browser's.** `_process` and `_physics_process` stop when the tab is
  inactive, which is most of the decided background-pause behaviour
  ([Persistence & save format](TECH.md#persistence--save-format)) for free. Phase 0 **validates** it; it
  does not build it.
- **`user://` is IndexedDB, and it is evictable.** `OS.is_userfs_persistent()` reports availability and
  can false-positive; incognito never persists; an iframe additionally needs third-party cookies. This is
  exactly the "treat loss as possible" the save format already assumes.

---

## Performance — the hot paths and the escalation ladder

Which paths are hot is [TECH.md](TECH.md#performance)'s list: generation, FOV/lighting on every step, and
rendering. This is what to do about them in GDScript, and in what order.

**A flat packed array is the grid representation.** `PackedByteArray` or `PackedInt32Array` indexed
`y * width + x` — packed arrays hold primitives in a contiguous buffer instead of a list of Variants, so
they iterate faster, mutate faster and use less memory. It is also the only option: nested typed
collections do not exist, so `Array[Array[int]]` was never available
([Static typing](#static-typing-is-enforced-not-encouraged)).

- **No `Vector2i` dictionary keys inside an FOV or flow-field loop.** A hash per cell per step is the
  difference between a step you feel and one you do not; the flat index is the key.
- Cache property and node lookups in locals before a loop; never `get_node()`/`$Path` inside one.
- Avoid allocating per frame and per cell — a `Callable` invoked per cell in an inner loop costs more than
  the work it usually wraps.
- **`TileMapLayer` batches cell writes to end of frame.** Write the whole floor, then let it flush; do not
  call `update_internals()` per cell. `rendering_quadrant_size` is the batching dial if a profile asks for
  one. Its cell coordinates are 16-bit, which a `96×64` floor never approaches.
- Cap the frame rate (`Engine.max_fps`) rather than rendering as fast as a phone will let you — heat and
  battery are part of "plays well on a phone".

**Measure first, and measure the right side.** The editor profiler plus the `Performance` monitors, and a
note that CPU and GPU run independently: optimising a GDScript loop does nothing for a draw-call-bound
frame. Then the escalation ladder from
[Language](#language--gdscript-and-the-escape-hatch-is-not-c): a better algorithm, then the flat layout,
then precompute off the frame, then GDExtension for that one path — with the web caveats that come with it.

---

## Testing, tooling and CI

**GUT, on the 4.7-compatible line (9.7.0+).** Its double return-value handling changed there, so an older
GUT against 4.7 fails in ways that look like test bugs. The sim is the test surface, exactly because it is
Node-free and deterministic ([Testability](TECH.md#coding-conventions--the-sim-boundary)):

```bash
godot --headless -s addons/gut/gut_cmdln.gd -gdir=res://tests -ginclude_subdirs -gexit
```

The one test that earns its keep before any gameplay exists is the **golden stream** on
`DeterministicRNG` — a fixed seed's first N outputs, pinned. Without it, "a seed reproduces a run" is an
intention rather than a checked property. And no test may lean on `assert()`, which is not there in a
release build.

**`gdformat` and `gdlint` (gdtoolkit 4.5+) in CI.** They understand current syntax including `@abstract`
and variadic functions. A formatter in CI is what stops style from being a review topic.

**Export from CI, and the import pass is not optional:**

```bash
godot --headless --import                                        # a fresh clone has no .godot/
godot --headless --export-release "Web" build/web/index.html
```

Exporting without the import pass on a clean checkout produces a broken or empty `.pck` — it *succeeds*,
which is what makes it the classic silent CI failure. Pin the engine version in the container or setup
action, and deploy on tag ([Deployment & CI](TECH.md#deployment--ci)).

### Version control

- **Commit `*.uid` files.** Scenes and resources reference scripts and shaders by UID, so a missing `.uid`
  works locally and breaks on the next clone. Moving or deleting a script outside the editor means moving
  or deleting its `.uid` too.
- **Ignore `.godot/`** and the export output. Everything else in the project tree is source.
- **`.gitattributes`:** LF and UTF-8 for text, explicit `binary` for the art, so a Windows checkout does
  not rewrite a `.tres` and a diff of a PNG does not try to be a diff.
- Prefer `uid://` over path strings in `load()`, so a file can move without a code change.

---

## Traps that leave no trace in a diff

Each of these fails *silently* or fails somewhere far from its cause. They are stated in full in the
sections above; this is the scan list.

1. **`assert()` is deleted from release builds** — the whole line, side effects included. No invariant the
   game depends on lives in one.
2. **`load()` hands out a cached instance.** A def is immutable; a per-run copy is `duplicate(true)`.
3. **The engine's RNG is not stable across engine versions**, so it cannot sit under seed sharing.
4. **`Array.sort_custom` is not stable.** Every comparator needs a tiebreaker.
5. **`TileData.modulate` is per tile, not per cell.** A per-instance tint means a `Sprite2D`.
6. **`Camera2D.zoom` is inverted from Godot 3** — higher is closer.
7. **`JSON.parse_string` returns every number as a float.** Cast at the boundary.
8. **`RefCounted` cycles never free.** Back-references are ids.
9. **`_ready()` runs children-first, `_enter_tree()` parent-first.** Anything reaching across the tree
   belongs in `_ready`.
10. **Autoload order is the order in `project.godot`.** An autoload cannot depend on a later one.
11. **`%`-unique names resolve only inside the scene that owns the node.** Across a scene boundary they
    are not found, and the error reads like a typo.
12. **`emulate_mouse_from_touch` double-fires** every tap into any handler listening for both.
13. **Safe-area insets are unimplemented on web** — the engine call returns the whole window.
14. **`user://` can be evicted** by the browser at any time, and never persists in incognito.
15. **A GDExtension whose thread mode does not match the export preset's fails at export**, and the
    mismatch is easy to create by flipping Thread Support.
16. **Exporting on a clean checkout without `--import` first produces a broken pack, and reports success.**

---

## References
- [TECH.md](TECH.md) — the architecture, the layer split, the platform constraints and the
  [viability gate](TECH.md#phase-0-viability-gate--open-technical-questions) this doc serves
- [PLAN.md](PLAN.md#phase-0--viability-gate--sim-skeleton) — the scaffold this doc is the reference for
- [UI.md](UI.md#input-model) — the input model and control layout · [DAWNLIKE.md](DAWNLIKE.md#the-pack-step--six-sheets-and-an-index) — what `packed/` and `index.json` are
- [GENERATION.md](GENERATION.md#rng-discipline--one-seed-three-kinds-of-stream) — the RNG discipline this doc supplies a generator for
- [LICENSING.md](LICENSING.md) — every addon and template must clear the licence bar before it enters the project
- [Godot documentation](https://docs.godotengine.org/) · [GDScript style guide](https://docs.godotengine.org/en/stable/tutorials/scripting/gdscript/gdscript_styleguide.html) · [Web export](https://docs.godotengine.org/en/stable/tutorials/export/exporting_for_web.html) · [Release policy](https://docs.godotengine.org/en/stable/about/release_policy.html)
