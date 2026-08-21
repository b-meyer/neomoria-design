# Neomoria — UI, Controls & Presentation

The authority for what the player **sees and touches**: input model, the combat control cluster,
HUD and screens, display modes, onboarding, and accessibility. It consolidates the UI/UX decisions
that inform [The quality-of-life set](#the-quality-of-life-set--what-separates-this-from-a-port)/[Technology](TECH.md) and the topic docs, and owns the HUD layout, the button model,
facing/aim, consumable use, and the map — each cross-referencing its mechanical authority.

> **Status:** The core UI model — the **10-button two-thumb layout**
> ([Layout](#layout)/[The combat control cluster](#the-combat-control-cluster)), **aim-on-use** facing ([The combat control cluster](#the-combat-control-cluster), [Targeting, range & line of sight](COMBAT.md#targeting-range--line-of-sight)), **inventory-menu** consumable use
> ([Input model](#input-model)/[HUD & screens](#hud--screens)), **abilities castable from the ability screen with the five bound slots
> as hotkeys** ([HUD & screens](#hud--screens)/[The combat control cluster](#the-combat-control-cluster)), and **zoom-out-as-map** ([HUD & screens](#hud--screens)/[Display modes](#display-modes--tile--classic-glyph)) — is decided;
> only small tuning sub-questions remain ([Open UI sub-questions](#open-ui-sub-questions-tuning)).
> The *engineering* side of presentation (rendering model, the sim/render separation that makes the
> ASCII toggle possible) lives in [TECH.md](TECH.md); the *art* side (DawnLike-derived sprites) in
> [Art — DawnLike-derived only](DAWNLIKE.md#art--dawnlike-derived-only).

---

## Design principles

- **Touch-first.** Every action reachable by tap/hold/swipe; **nothing requires a keyboard.**
  Keyboard/mouse/gamepad are supported where present but never assumed.
- **Landscape-first.** Two thumbs at the bottom corners; the play area, HUD, and message log coexist
  on a ~6" screen. Portrait is a stretch target only ([Mobile-web platform constraints](TECH.md#mobile-web-platform-constraints)).
- **Thumb-reach & low-tap.** Primary actions sit within thumb reach; avoid tiny/precise targets.
  Fewer taps to cover the same ground is a core design pressure (it drives the autopilot suite, [Input model](#input-model)).
- **Render-mode parity — obtainable in both modes, not glanceable in both.** The tile and
  classic-glyph modes are the **same game**: same sim, same RNG, same outcomes, and no fact about the
  world reachable in one mode and unreachable in the other. The guarantee is architectural
  ([Architecture](TECH.md#architecture)). What parity does **not** promise is equal convenience — a
  tile can carry an overlay a glyph cell has no room for, so glyph mode may cost a tap where tile mode
  costs a glance. That is the intended difficulty of the purist presentation, not a defect, and it is
  bounded by one rule: **whatever tile mode shows at a glance, both modes must show on examine**
  ([Examine](#examine--one-screen-both-modes)). A fact obtainable in neither, or in only one, is still a bug.

---

## The quality-of-life set — what separates this from a port

The differentiators from a straight port of a 1988 game, and the reason "respect the player"
([VISION.md](VISION.md#vision)) is a pillar rather than a nicety. Each line names the section that owns
it; this is the index, not a second statement of any of them.

- **Touch-first input** — tap to move and inspect (attacks are armed first), long-press context, swipe or
  an on-screen d-pad; keyboard/mouse/gamepad supported where present but never assumed
  → [Input model](#input-model).
- **Smart autopilot** — auto-explore, auto-rest, filtered auto-pickup, corridor-run,
  travel-to-known-location, and "disturb on monster" interrupts. On a phone, fewer taps is a core design
  pressure, not just convenience → [Input model](#input-model).
- **Run command** — Umoria auto-travel as a touch-load reducer; still **1 tile = 1 turn**, but each
  sprint **costs Stamina** ([Resources](STATS.md#resources--three-first-class-pools)) → [Input model](#input-model).
- **Readable, thumb-reachable UI** — persistent HUD, large touch targets, press-and-hold inspection,
  inventory with item comparison, searchable message log → [Layout](#layout), [HUD & screens](#hud--screens).
- **Two-thumb, 10-button layout** — a left-thumb cluster of six (five bindable slots plus basic attack,
  where a slot may hold the weapon swap or an ability **group**) and a right-thumb 4-way d-pad with a
  run-mode toggle; **bump-to-attack** for adjacent foes; directional abilities aim on use
  → [The combat control cluster](#the-combat-control-cluster).
- **Onboarding** — in-game tutorial, contextual help, clear ability and status descriptions. Umoria's
  opacity is attacked directly → [Onboarding](#onboarding).
- **Convenience** — monster and item recall, stack management, and a cooldown **town-recall Waystone**
  (no recall scrolls to stock). No separate map screen and no consumable hotbar: **zoom-out is the map**
  and **consumables are used from the inventory menu** → [HUD & screens](#hud--screens).
- **Accessibility** — scalable UI, colorblind-friendly palettes with secondary cues, the classic-glyph
  toggle, screen-reader-friendly text, reduced motion, and **audio-optional play** (fully playable muted)
  → [Accessibility](#accessibility).
- **Save ergonomics** — one **checkpoint per character**, written on level entry; death overwrites it
  immediately. Cloud-friendly format, plus seed sharing for reproducible runs and daily challenges.
  Semantics → [Descent structure](PROGRESSION.md#descent-structure); storage →
  [Persistence & save format](TECH.md#persistence--save-format).

**Three difficulty modes** — Casual, Hardcore and Graybeard — are part of this set but are **rules**, not
presentation, so they are owned by
[Difficulty modes](PROGRESSION.md#difficulty-modes--casual-hardcore--graybeard). Only Graybeard's render
lock reaches this doc, at [Display modes](#display-modes--tile--classic-glyph).

---

## Layout

**Landscape, two-thumb.** A **follow-camera** play area fills the screen (player centred, windowed —
rendering model in [Rendering & camera](TECH.md#rendering--camera)), with controls in the two bottom corners and status along the
top edge, out of the thumbs' way.

- **Bottom-left — the action cluster (left thumb):** the **6-button combat cluster** — 5 bindable
  slots + basic-attack ([The combat control cluster](#the-combat-control-cluster)).
- **Bottom-right — movement (right thumb):** a **4-way d-pad**; a small **run-mode toggle** sits just
  above it ([Input model](#input-model)). Diagonals and long moves come from **tap-to-move** on the play area.
- **Top edge (out of thumb reach):** vitals (HP / MP / SP), depth + the Hardcore hunger/light clocks,
  the **message strip** ([HUD & screens](#hud--screens)), and small **utility buttons** — **Inventory**, **Waystone**,
  **Rest / auto-explore**, and **Menu / settings**.
- **Play area:** **integer-scale tiles** for crisp, tappable sprites; **pinch-zoom** to adjust, and
  **zoom-out doubles as the map** ([HUD & screens](#hud--screens)/[Display modes](#display-modes--tile--classic-glyph)). Safe-area / notch insets respected; no hover-only
  affordances ([Mobile-web platform constraints](TECH.md#mobile-web-platform-constraints)).

*(10 main buttons: 6 left + 4 movement, plus the run toggle and the top-edge utility buttons.)*

---

## Input model

- **Core taps:** **tap an empty tile to move/path** there; **tap an enemy to inspect it** (its
  [examine](#examine--one-screen-both-modes) entry) — **plain taps never attack.** The **4-way d-pad** ([Layout](#layout)) handles single cardinal
  steps; **tap-to-move** covers diagonals and long moves. Attacks are **armed first** ([The combat control cluster](#the-combat-control-cluster)): press the
  basic-attack button or an ability, then the tap/aim interface turns on.
- **Bump-to-attack.** Moving into an adjacent hostile makes a basic attack instead of moving (the
  Umoria default, on in Neomoria). It's the *same* 0-cost basic attack as the on-screen basic-attack
  button ([The combat control cluster](#the-combat-control-cluster)) — bump is the movement-driven trigger, the button the tap-driven one.
  ([Bump-to-attack](COMBAT.md#bump-to-attack--moving-into-a-monster-attacks-it).)
- **Ranged targeting — arm, then tap (with a lock).** The tap-target interface **isn't always live**:
  press the **basic-attack button** or a **ranged ability** to arm it, then **tap an enemy to fire +
  lock** (it must be **visible and within range** — [Targeting, range & line of sight](COMBAT.md#targeting-range--line-of-sight)). With a target locked,
  pressing basic-attack **re-fires the lock** (no re-aiming); **long-press an enemy to retarget** — the
  opt-out before it dies. The lock clears when the target dies or leaves sight. **Multishot** arms a
  **tap-several-targets** pick, up to its shot count ([Ranger](ABILITIES.md#ranger--ranged-control--the-wild)).
- **Run — a toggle mode.** A **run-mode toggle** above the d-pad ([Layout](#layout)): with it **on**, movement
  auto-travels down corridors, halting on anything interesting (junction, door, item, or a monster
  coming into view — the classic Umoria "disturb"); **off**, you step one tile at a time. It's a
  **touch-load reducer, not a speed boost** — each step is still one tile = one turn — and **each
  sprint costs Stamina** (one cost per run, not per tile; mechanic → [Resources](STATS.md#resources--three-first-class-pools)/[Turn economy](STATS.md#turn-economy--1-action--1-turn)).
- **Consumables — from the inventory menu (Fallout-style).** No hotbar; open the inventory (turn-based,
  so it **pauses**), select, use. **Active-effect** items cost a turn (a Healing potion, a Scroll of
  Fire Bolt); **upkeep** items are **free** (eating food, refuelling the lamp) — the split is a
  per-item property, authority in [CONSUMABLES.md](CONSUMABLES.md).
- **Smart autopilot** (doubles as a touch-load reducer): auto-explore, auto-rest until healed/safe,
  auto-pickup with configurable filters, run/corridor-follow, travel-to-known-location, and
  "disturb on monster" interrupts.

---

## The combat control cluster

The on-screen combat cluster is the **left-thumb** group of **6 buttons**: **5 bindable slots
+ a basic-attack button** (movement is the right-thumb d-pad, [Layout](#layout)).

- **The 5 slots are hotkeys, not a capability cap — and that is a design choice, not a shrug.**
  Everything a class has learned is castable from the **ability screen** ([HUD & screens](#hud--screens)) for the same turn,
  resource and cooldown, so the bound slots are the ones you press *without opening a menu* and they hold
  the **rotation**. Keeping the screen power-neutral is what leaves the play style open at both ends: a
  player who never opens it gives up **taps, not power**, and a player who runs the whole kit from it
  gains nothing — so the game never rewards micro-management, and never punishes avoiding it. In practice
  you set the bar **between** fights and hardly ever change it mid-fight, and for several classes the
  shape is **four abilities plus the weapon swap**
  ([Weapon-set swap](EQUIPMENT.md#weapon-set-swap--a-primary-and-a-backup-set)). Slots are freely re-bindable, so a superseding upgrade wastes
  nothing, and a kit is **expected** to hold more than five — the surplus is the reserve, and where
  reaching it would cost taps at a bad moment the answer is an **ability group**, not a smaller kit
  ([ABILITIES.md](ABILITIES.md) loadout callout).
- **Weapon-set swap is a bindable ability, not a fixed button.** It behaves like any other slot
  ([Weapon-set swap](EQUIPMENT.md#weapon-set-swap--a-primary-and-a-backup-set)): it costs a turn, spends no resource, and **takes up one of the
  five**. A class that lives in one weapon set — Paladin, Mage, Priest — simply doesn't bind it and
  carries a fifth ability instead; a Rogue that wants its thrown set, or a Warrior that wants to
  reach for a shield mid-fight, pays a slot for the option. If it isn't bound you can still change
  sets from the **inventory screen** (which pauses, and costs the turn), so unbinding it is a
  trade-off, not a lockout.
- **Group buttons — one slot, several abilities behind a picker.** **Every class binds at least one
  ability group** ([Ability groups](ABILITIES.md#ability-groups--several-kit-slots-one-hotkey)) and the Priest binds three, so this is the common
  case rather than a special one. The button **face shows the live mode / last-used member**, so at a
  glance a group reads as one ability: **tap fires the face**, exactly like a normal slot. **Long-press
  opens the picker** — a small radial of the group's members, free to open and free to dismiss.
  - For a `hotkey-group` — nine of the ten, from the Mage's **Bolts** to the Warrior's **Stances** —
    picking a different member costs only that member's own turn, resource and cooldown, and each keeps
    its own sweep. The grouping charges nothing extra and grants nothing extra; it is a **tap saver**,
    turning a menu trip into a long-press for a set of abilities that answer one question.
  - For the Paladin's **auras** (the one `mode` set) picking a different oath **costs a full turn** plus
    its mana plus the set's shared cooldown, because only one oath can be live. That price is the same
    whether you use the picker or cast the aura from the ability screen. Out of combat it is free.
  - **The long-press is therefore a primary control, not an occasional affordance.** A late-game bar
    carries one to three group faces, so a player who never long-presses is a player missing part of
    their rotation. It has to be **discoverable without a tutorial** — the face needs to read as
    *holding something* — fast enough to use mid-fight, and unambiguous against the long-press already
    bound to **retargeting** ([Input model](#input-model)): that one lands on an enemy in the play area and this one
    on a cluster button, and nothing in the treatment should make them feel like the same gesture.
- **Ability-button state — what a slot shows without being pressed.** Every ability carries a
  resource cost and a gate ([Ability anatomy & gating](ABILITIES.md#ability-anatomy--gating)), and the button has to
  read both at a glance: **unaffordable** (not enough SP/MP) greys the slot, a **cooldown** draws a
  sweep over it, and a **condition** it doesn't currently meet — no shield equipped, wrong weapon set,
  target not *unseen* — greys it with the same treatment as unaffordable, since in both cases pressing
  it does nothing. A group button shows the state of its **live face** — for a `mode` set that sweep is
  the set's shared cooldown, and for a `hotkey-group` it is just the face member's own.
- **Some classes are timer-heavy, and the cluster has to stay readable when they are.** How much of a
  kit is cooldown-gated is a deliberate per-class trait ([Cooldown density](ABILITIES.md#cooldown-density--the-third-identity-axis)): a Warrior
  rarely shows a sweep, while a Paladin or Priest can have most of the bar counting down at once.
  The sweep treatment therefore has to read at a glance with **five of five slots active** — that's a
  legibility requirement on the art, not a reason to strip cooldowns out of those kits.
- **Basic-attack button.** The 0-cost basic attack (Warrior swing, Mage Magic Missile, Priest Holy
  Bolt) with the **active weapon set**. **Melee:** hits the adjacent foe — or press it to **arm a
  direction** (highlight the arrows) to pick *which* adjacent foe; bump-to-attack ([Input model](#input-model)) is the usual
  melee trigger. **Ranged:** with a target locked it **re-fires the lock**; with none, it **arms
  targeting** so you tap an enemy ([Input model](#input-model)). ([Targeting, range & line of sight](COMBAT.md#targeting-range--line-of-sight)/[Bump-to-attack](COMBAT.md#bump-to-attack--moving-into-a-monster-attacks-it).)
  With the basic-attack button, a bound weapon swap covers both ranges from a standstill.
- **Targeting depends on the attack's shape** (full model [Targeting, range & line of sight](COMBAT.md#targeting-range--line-of-sight)). Every attack is
  **armed first** (a button press), then aimed — there is **no persistent facing** and no turn cost:
  - **Single / multi-target ranged** — **tap a target** (with the lock, [Input model](#input-model)); Multishot taps several.
  - **Placed AoE** — **tap a tile** (the blast centres there), e.g. Fireball.
  - **Directional AoE (line / cone / arc)** — **aim a direction** by **highlighting the right-thumb
    arrows** (Cleave, Cone of Cold); Whirlwind is all-around. "Front arc" just means "the arc you aim
    on use."

---

## HUD & screens

- **Persistent HUD** — vitals, active weapon set, status icons, the combat cluster ([The combat control cluster](#the-combat-control-cluster)), and a
  **name/race line** (the map sprite already shows **class** — it's the per-class figure —
  so the HUD/portrait carry the **race**, which the map tile does not, [Decisions](RACES-CLASSES.md#decisions)).
  DawnLike's `GUI` sheet is a starting point for HUD icons ([GUI & fonts](DAWNLIKE.md#gui--fonts)).
- **Ability screen — every ability is usable from here; the five bound slots are hotkeys.** A
  full-screen, thumb-reachable list of everything the class has learned, grouped by kit slot with cost,
  gate and cooldown shown per row ([Ability anatomy & gating](ABILITIES.md#ability-anatomy--gating)). It **pauses** (turn-based, like the
  inventory), and **casting from it costs exactly what the hotkey costs** — the ability's normal turn,
  resource and cooldown, with the same arm-then-aim targeting ([The combat control cluster](#the-combat-control-cluster)). Nothing a class
  owns is ever locked behind a binding; the cluster is a convenience layer over this screen, not a
  gate on top of it ([ABILITIES.md](ABILITIES.md) loadout callout).
  - **Re-binding lives here too** — drag a row onto one of the five slots. Free and instant **out of
    combat**; in combat, re-binding is a **full turn** (same as a weapon-set swap), so you can fix a
    loadout mid-fight but not for free.
  - **Two consequences the interface pass owns.** Because a wide kit is now reached rather than
    sacrificed, the classes with the most situational answers — the Mage and the Priest
    ([Per-class kit summary](ABILITIES.md#per-class-kit-summary)) — open this screen most, so it has to be **fast to scan
    and fast to dismiss**, and the "cast from list" path must not cost more taps than it saves. This is
    the same pressure that made consumables inventory-only (below); if it reads as fiddly in play the
    answer is a better list, not a smaller kit.
- **Inventory screen** — proper inventory with **item comparison** and press-and-hold inspection.
  **This is where consumables (and gear) are used** — Fallout-style: open it (turn-based, so it
  pauses), select, use; active items cost a turn, upkeep items are free ([Input model](#input-model),
  [CONSUMABLES.md](CONSUMABLES.md)). There is **no consumable hotbar / quick-slot** — the inventory
  menu *is* the "belt."
- **Item quality display** — quality shown by **inventory-slot border color**
  (white→green→blue→cyan→orange→yellow, Common→Unique), **not** by recoloring the sprite,
  with a **colorblind-safe secondary cue** (small rarity icon/pip) alongside. Unidentified gear
  shows a **neutral "unidentified" frame**; the true border is revealed on ID.
  ([The quality ladder](EQUIPMENT.md#the-quality-ladder)/[Gear identification](EQUIPMENT.md#gear-identification).)
- **A cursed item wears the gray frame, and the pip keeps telling you the rung.** The border says
  *state*, the pip says *quality* — so a cursed Legendary reads as both at a glance, which a single
  channel could not carry ([The curse](EQUIPMENT.md#the-curse--a-flag-on-any-item)). Splitting the two is also what keeps the pip
  doing colorblind work: it is now the only place rank lives, rather than a redundant echo of the
  border. Gray is free for this because the ladder is six rungs, not seven.
- **Message log** — a **persistent 1–2 line strip** along the top edge that **taps to expand** into a
  full-screen, recent-first log. The full view is **filterable** (combat / loot / status /
  exploration-system) and **searchable**, with **tap-through** to inspect a referenced monster or item
  (ties to monster/item recall); **disturb events** (a monster spotted, a trap sprung) surface as a
  highlighted line. Category color-coding carries a colorblind-safe cue ([Accessibility](#accessibility)).
- **Examine screen** — **tapping an enemy on the map** (unarmed) opens its entry: what it is, what
  you've learned, its threat, and **its live statuses**. The message-log tap-through opens the same,
  and items likewise. This is the monster-inspect path ([Input model](#input-model)), and it carries the
  render-mode parity guarantee — see [Examine](#examine--one-screen-both-modes) below.
  - **It is not called "recall."** That word already names the **Waystone**'s town channel
    ([The Waystone](CONSUMABLES.md#the-waystone--used-but-never-used-up)), which is a movement ability and
    has no screen at all. Two unrelated things under one name is how a screen gets built twice.
- **Map — no separate screen, no minimap.** **Pinch zoom-out** of the play area *is* the map: it shows
  the explored extent of the **current level instance** (FOV/fog remembers where you've been; it resets
  on stairs / re-dive, since levels regenerate — [Descent structure](PROGRESSION.md#descent-structure)). Navigate by
  **tap-to-travel** on an explored tile, or the autopilot ([Input model](#input-model)). Only **town** has a fixed, persistent
  layout ([TOWN.md](TOWN.md)). Zoom-out is FOV-bounded, so it's never a scouting cheat
  ([Rendering & camera](TECH.md#rendering--camera)).
- **Character-select / portrait** — the same per-class `Commissions` figure that walks the map,
  shown large; used at creation and for inspecting your character. It carries **class**; **race**
  is the labeled creation choice shown alongside (race isn't rendered as a sprite,
  [Decisions](RACES-CLASSES.md#decisions)).
  - **Name field at creation.** A single free-text name, entered here alongside race/class/difficulty
    and **fixed for the run** — it's what the HUD's name/race line displays. Offer a default so nobody
    is blocked by a text input on mobile. One name is **load-bearing**: `Platino` (trimmed,
    case-insensitive) reskins the Balor, which is how the tileset's licence term is satisfied
    ([The Platino easter egg](DAWNLIKE.md#the-platino-easter-egg--name-yourself-platino-and-the-balor-wears-his-skin)).
    Don't sanitize or title-case the name in a way that breaks that comparison.
- **Shop UI** — tap a storefront to enter its shop screen (no keyboard "enter store N"); shop UIs are
  **full-screen, thumb-reachable lists with item comparison**. Store entrances are font-glyph digit
  overlays on plain door tiles. ([TOWN.md](TOWN.md).)
- **Run-end screen — one screen, parameterized by outcome.** A run resolves to a **victory** (the
  Balor is dead) or a **death**, and the two are the same screen with a different banner: name/race/
  class, clvl, depth reached, turns, kills, gold, notable items. [Descent structure](PROGRESSION.md#descent-structure) already
  models them as one mechanism — the checkpoint resolves to `completed` exactly as it resolves to
  `dead` — so splitting the presentation would split something the sim keeps together. It is the same
  move the shop screen already makes, taking its stock from a `ShopDef` rather than existing six times.
  - **Casual death is not a run end and gets no run-end screen.** With permadeath off, a death
    resolves the checkpoint to *back in town* with the dive's loot dropped and the character kept
    ([Difficulty modes](PROGRESSION.md#difficulty-modes--casual-hardcore--graybeard)) — a setback, handled as the town transition plus a
    highlighted log line. Showing a run-end summary there would report the run as over when it isn't.
- **Container screen** — the two-pane transfer view for any container: a dungeon chest, and the
  **town stash**, which is a persistent container and not a screen of its own ([TOWN.md](TOWN.md)).
  Home's other service, the bed, is a service dialog like the ID altar.

### Examine — one screen, both modes

**Examine is where render-mode parity is actually paid for**, which makes it load-bearing rather than a
convenience.

A monster's condition has two display channels and they are not equivalent. In tile mode a status
draws **on the creature** as an `fx/hex-*` ([Hexes are the monster half](COMBAT.md#hexes-are-the-monster-half-the-hud-is-the-player-half)) — the only thing
that can answer *which of the twelve things in this room is burning*. **A glyph cell has no room for
that overlay**, so classic-glyph mode does not get it, and under [Design principles](#design-principles) that is
allowed: the information is not lost, it moves from a glance to a tap. Tapping any creature, in either
mode, opens this screen and lists every status on it.

That makes the examine screen the **floor** under both presentations. Tile mode is the fast path; glyph
mode is the same information at one tap's cost, which is the difficulty the purist mode is *for*
(Graybeard locks it on, [Display modes](#display-modes--tile--classic-glyph)). It also means a status may never exist
only as a hex: if it cannot be named on this screen it is not implemented.

The screen's status icons come off the `GUI` sheet's speech balloons rather than the Effect sheet's
hexes ([Bubbles — the examine channel](#bubbles--the-examine-channel)), so the two channels stay visually distinct and
neither is mistaken for the other.

> **This also settles the reduced-motion setting**, which the VFX pass left open beside it
> ([Accessibility](#accessibility)). A hex is animated; a bubble is not, and the examine screen is static
> throughout. Reduced-motion therefore has a complete, already-specified fallback for every status —
> the same one glyph mode uses — instead of needing a third treatment invented for it.

---

## Display modes — tile ↔ classic-glyph

- **A menu setting**, not a mechanic. Swaps the DawnLike tiles for classic ASCII/glyph rendering.
  **Toggle it anytime from the menu** — mid-run is fine, it just redraws the same grid.
- **Visual-only.** Gameplay is identical in both modes (same sim, RNG, outcomes, information). The
  architecture that guarantees this is [Architecture](TECH.md#architecture); the glyph data (case = rank,
  color-disambiguated) is [Glyph bindings](MOBS.md#glyph-bindings-the-ascii-half); the art policy is
  [Art — DawnLike-derived only](DAWNLIKE.md#art--dawnlike-derived-only).
- **Graybeard locks it on.** The Graybeard difficulty
  ([Difficulty modes](PROGRESSION.md#difficulty-modes--casual-hardcore--graybeard)) is Hardcore + the
  classic-glyph presentation locked for the run — no toggle back. The toggle (and Graybeard
  with it) is a **secondary-priority goal** — an explicit scope-reduction lever, deferrable if the
  schedule needs it ([Phase 3](PLAN.md#phase-3--scale-out-and-ship)) — but the dual tile+glyph data is
  authored from day one so it can slip without rework.
- **It is a second *atlas*, not a second renderer** — which is what keeps it a cheap lever to hold open
  rather than a feature to cut. `glyphbake.js` already renders printable ASCII into **94 16×16 tiles** off
  DawnLike's own `SDS_8x8` face ([the pack step](DAWNLIKE.md#the-pack-step--six-sheets-and-an-index)), so
  the toggle picks which tile an entity draws: no font, no text layout, no parallel draw path. **The
  bindings are done too**, across all four content domains — creatures
  ([MOBS.md](MOBS.md#glyph-bindings-the-ascii-half)), terrain
  ([DUNGEON.md](DUNGEON.md#glyph-bindings-the-ascii-half)) and items, gear, consumables and the player
  ([EQUIPMENT.md](EQUIPMENT.md#glyph-bindings-the-ascii-half)) — with no mark claimed twice, which
  `tools/check-glyphs.js` enforces. What is left is the toggle and the atlas switch.
- **Pinch-zoom gesture.** Continuous float during the pinch, **snaps to the nearest integer scale on
  release** (crisp at rest). The rendering model is [Rendering & camera](TECH.md#rendering--camera); this is the control.
- **Zoom-out doubles as the map.** Pinching *out* gives a level-overview view (FOV/fog-bounded) that
  replaces a minimap ([HUD & screens](#hud--screens)). This means the pinch clamp's **lower bound** must reach an overview scale —
  a Phase-0 measurement ([Rendering & camera](TECH.md#rendering--camera)).
- **Legibility note:** legible ASCII on a phone needs a good monospace font + larger effective cell —
  the bundled DawnLike monospace fonts back this ([GUI & fonts](DAWNLIKE.md#gui--fonts)).

---

## Onboarding

- In-game **tutorial**, contextual help, and clear ability/status descriptions. Umoria's biggest
  barrier is opacity — attack it directly.
- **The tutorial overlay is deferred**, and deferred rather than dropped: opacity is a stated pillar
  ([The quality-of-life set](#the-quality-of-life-set--what-separates-this-from-a-port)) and the ability/status descriptions that carry most of the
  load are per-content text, not a screen. It is the one screen with no art bound to it, so nothing in
  the interface pass waits on it. Clear descriptions ship regardless of whether the overlay does.

---

## Accessibility

- **Scalable UI**; **colorblind-friendly palettes** with **secondary cues** (e.g. the rarity pip
  beside quality-border color, [HUD & screens](#hud--screens)).
- **Classic-glyph toggle** (visual-only, [Display modes](#display-modes--tile--classic-glyph)) as its own accessibility lever.
- **Screen-reader-friendly text** where feasible; **reduced-motion** option — which needs no treatment
  of its own, because the [examine screen](#examine--one-screen-both-modes) is static and already carries every
  status a `fx/hex-*` animates ([How a status reads in classic-glyph mode](COMBAT.md#how-a-status-reads-in-classic-glyph-mode--the-examine-screen)).
- **Audio-optional play** — the game is **fully playable muted**; sound is polish ([Phase 3b](PLAN.md#phase-3--scale-out-and-ship)).

---

## GUI sprite-role map

The interface's art comes off DawnLike's `GUI` and `Icons` sheets — 241 sprites, all of it bound here
under the `ui/` role prefix ([GUI & fonts](DAWNLIKE.md#gui--fonts) for the upstream sheets). What makes this pass
unlike every other binding pass is that **its output does not all go to the tile atlas**, and the line
between the two halves is a property of the files rather than a judgement.

### The two kinds of GUI art

The interface ships **198 files**, and they divide two ways:

| | Files | Alpha | Consumed as |
|---|--:|---|---|
| **Panel pieces** | 90 | **none — fully opaque** | a Godot **Theme**: ten 3×3 blocks, read as 48×48 nine-patches |
| **Panel `square`s** | 10 | **none — fully opaque** | ordinary cells — the standalone one-tile box |
| **Framed badges** | 5 | **none — fully opaque** | ordinary cells: button faces that arrive pre-framed (see below) |
| **Overlay sprites** | 93 | tRNS-transparent | ordinary cells, like every other domain |

**The split is `tRNS present or absent`, and `gui.js` asserts it from the pixels.** A panel that gained
transparency and an overlay that lost it break different consumers, and neither shows in a diff — an
opaque HUD icon draws a black box behind itself, a transparent panel lets the play area through the
menu. Nothing here can serve as the other.

A `StyleBoxTexture` takes **one texture plus four margins** and stretches the middle, so nine loose
16×16 cells are the wrong shape for a panel however they are indexed. **The answer is arrangement, not
a second file:** the packer lays each skin's `nw n ne / w c e / sw s se` out as a contiguous **3×3
block**, and the 48×48 `AtlasTexture` region over that block *is* the nine-patch, with a one-cell
margin on every side. The pieces are stored once, as ordinary cells — no duplicate pixels, no separate
directory, no second index. `packed/index.json` gains a `panels` section giving each block's origin,
span and margin.

The tenth piece, `square`, is not part of a block: it is the standalone one-tile box a stretched
nine-patch cannot reproduce at 16×16, so it lays out as an ordinary sprite.

**A block claims a rectangle, not a row**, so the packer flows ordinary sprites into the columns beside
the blocks rather than reserving whole rows for them — otherwise the band would be thirty columns of
panels and thirty-four of nothing. (**All ten centre tiles are byte-identical** — a flat `#140c1c`
fill — since the skins differ only at their edges. The centre is the one piece carrying no art, which
is worth knowing if the Theme ever wants a colour there that DB16 does not have: it is the piece a
`StyleBoxFlat` could replace without losing a bevel.)

> **The block is a silent-failure invariant, exactly like frame adjacency.** A skin whose nine pieces
> are not where the index says still renders — the panel simply frames itself with whatever sprite is
> next door. So `check-packed.js` re-derives every block's contiguity from `index.json` rather than
> trusting the packer that wrote it.

> **The trap in this sheet is its palettes, not its shapes.** These files carry **per-file minimal
> palettes** — `GUI_black-yellow-c` is a 1-bit image whose palette has a single entry — so **palette
> index 0 is not the transparent near-black here**; in that file it is yellow. The "index 0 is
> transparent" convention that holds across the rest of the tileset is false for the GUI sheet, and a
> reader that assumes it renders every panel as a hole. Honour the tRNS flag, never the position;
> `packsheets.js` already does.

### Panel skins by job

Sixteen palettes exist upstream, named `<border>-<fill>`, and **eight ship.** They are the ones ending
`-black`: an opaque near-black interior, which over a dark UI reads as *dark panel, coloured border* —
the shape a menu background and an inventory slot both want. The other eight fill with a light or
saturated colour, and nothing in this interface is a bright box, so they are excluded for the same
reason the hearts are: the sheet offers a second system and the design runs one.

With the two ladder recolors that makes **ten skins for ten jobs**:

| Skin | Job |
|---|---|
| `white-black` `green-black` `blue-black` `cyan-black` `orange-black` `yellow-black` | the six [quality](EQUIPMENT.md#the-quality-ladder) rungs, Common → Unique |
| `gray-black` | **cursed** — the one item state that is not a rung ([The curse](EQUIPMENT.md#the-curse--a-flag-on-any-item)) |
| `dark-black` | **unavailable** — the grey an unaffordable or gated ability button wears ([The combat control cluster](#the-combat-control-cluster)) |
| `red-black` | the **armed** state: a live target reticle, and danger generally |
| `brown-black` | the plain ground for dialogs, tooltips and menu panels |

The role names the palette rather than the job, deliberately: a skin has no identity beyond its
colours, and several jobs may share one.

**The item-quality ladder is the one job with a fixed colour sequence**, and two of its six rungs had
no frame. [The quality ladder](EQUIPMENT.md#the-quality-ladder) runs `white → green → blue → cyan → orange → yellow`;
four of those were already frame colours, **orange is in DB16 but was on no frame**, and **Epic's
purple is not in DB16 at all**. Both are closed as recolors of the neutral `gray-black` frame — the one
frame holding neither target colour, so neither map merges a tone the bevel still needs. Nothing drawn.

### The vitals gauges

A bar assembles along a row: `gauge-frame-left`, N × `gauge-frame-center`, `gauge-frame-right`, with
`gauge-frame-single` for a bar one cell wide — a nine-patch collapsed to one dimension, which is why
the chrome is four sprites and not one. Coloured fills drop into it at four levels (`full` `most`
`half` `low`).

Five colours cover the three pools and both attrition clocks: **red HP · blue MP · green SP**, with
**yellow and gray** left for the hunger and light clocks that only Hardcore and Graybeard run
([Resources](STATS.md#resources--three-first-class-pools), [The clock / descent pressure](PROGRESSION.md#the-clock--descent-pressure)).

### Bubbles — the examine channel

The status sprites are **speech balloons**, and that shape decides their job: a balloon reads as *this
creature is in state X* and belongs to the [examine screen](#examine--one-screen-both-modes), not to a HUD strip
and not to the world. The in-world half stays with the Effect sheet's `fx/hex-*`
([Hexes are the monster half](COMBAT.md#hexes-are-the-monster-half-the-hud-is-the-player-half)), so the two channels never compete.

Four balloons name a real status — *asleep* (a `Z`), *blind* (an eye, whose two frames **close** it),
*confused* (a question mark) and *stunned* (seeing stars) — against the seventeen in
[Status effects & their saves](COMBAT.md#status-effects--their-saves). **That is not a gap**, because the examine screen shows a
status's `fx/hex-*` where no balloon exists, and `talk-box` is a **blank balloon**: the compositing
template the other twelve are built on, so any hex or glyph drops into one without drawing a thing.
Three more balloons describe disposition rather than condition — `bubble-alert` (it has noticed you,
the same event the disturb interrupt fires on), `bubble-hostile`, `bubble-charmed` — and four are
dialog prompts (`prompt-yes` `-no` `-confirm` `-cancel`) for the service dialogs and shop confirms.

### Markers, arrows and buttons

**Markers** float free rather than sitting in a balloon, which suits a persistent annotation. Two
answer things the design tracks and had no art for: `marker-passive` for a **Passive** creature that
will not attack unprovoked ([Behavior archetypes](COMBAT.md#behavior-archetypes)) and `marker-companion` for the Ranger's
beast ([Ranger](ABILITIES.md#ranger--ranged-control--the-wild)). A cyan up-arrow and a red down-arrow — `marker-stat-up`
and `-stat-down` — are the buff/debuff pips, and the only art *drained* has.

**The four `arrow-*` pointers are the right-thumb d-pad**, and the same four highlight for
**directional-AoE aim** ([The combat control cluster](#the-combat-control-cluster)). Aim is four-cardinal by decision, so a
four-piece set is exactly right; the parked diagonal enhancement is the only thing that would want more.

**Four of the nine `Icons` sprites are the four top-edge utility buttons** [Layout](#layout) asks for, which
is a closer fit than the sheet's name suggests: `button-inventory`, `button-waystone`,
`button-rest` (auto-rest is the "until healed" autopilot) and `button-run` — the stamina badge fronting
the run toggle, because a sprint is what spends Stamina. **Menu/settings has no icon** and takes a
glyph on a panel.

> **The badges are inconsistent and it is worth knowing before building the Theme.** Five `Icons`
> sprites are opaque because they carry **their own** coloured frame; the other four are loose symbols
> on transparency. That runs straight through the utility set — `rest` and `run` arrive framed while
> `inventory` and `waystone` do not — so the Theme must supply a frame for the second pair and must not
> double-frame the first. Recorded rather than fixed, because fixing it would mean drawing.

### Ability button faces

**Ninety abilities need a face and the tileset ships three** (`badge-fire` `badge-cold`
`badge-lightning`). The answer is not ninety icons: it is that **a button is a frame plus a symbol, and
neither has to be drawn.**

- **The frame is the Theme's**, not the sprite's. A thumb-reachable button is far larger than 16×16
  ([Design principles](#design-principles)), so the symbol sits at integer scale inside a `StyleBoxTexture` — the two
  never collide, and nothing is baked. Re-skinning the whole bar is a Theme edit.
- **The symbol is a sprite the ledger already binds.** Where an ability deals damage it is the one the
  [VFX sprite-role map](COMBAT.md#vfx-sprite-role-map) already gives it, and that map is a cross-product of damage type
  and delivery shape — so Firebolt and Fireball are *already* different sprites (`beam-fire` against
  `burst-fire`) without anyone assigning them.

Where an ability deals no damage the symbol comes from what it does:

| Kind | Symbol |
|---|---|
| Heal | `ui/marker-healed` |
| Ward / shield | `fx/hex-warded` |
| Aura (the Paladin's three) | its own `fx/sigil-aura-*`; Consecrate takes `fx/sigil-consecration` |
| Cleanse / dispel | `fx/flare-ward` |
| Stealth & exits | `fx/mark-shadow` |
| Reposition | `fx/flare-arcane` |
| Summon | `ui/marker-companion` |
| Root / trap | `fx/hex-rooted`; Entangle takes `fx/cage` |
| Mark | `fx/mark-quarry` |
| Delayed AoE telegraph | `fx/mark-blast` |

**Two abilities in one kit can land on the same symbol, and along an upgrade line that is correct.**
Rend and Mortal Strike, Animal Companion and Greater Companion, Blink and Teleport are each *the same
thing improved* ([Ability anatomy & gating](ABILITIES.md#ability-anatomy--gating) records the lines with ↳ and ⤴), and a player
should read them as related. **The frame separates them**: it carries the resource spent — SP
`panel-green-black`, MP `panel-blue-black`, free `panel-gray-black` — and brightens along the upgrade
line, so a Warrior's bar reads green at a glance and a Mage's blue, while the upgraded member of a pair
reads as the brighter one. Where a class stacks several same-symbol abilities outside an upgrade line —
the Paladin's four radiant strikes are the worst case — the tie is broken by frame, and which frame is
an interface-pass call, not an art one. **No new sprite is required in any case.**

### What is excluded — 106 sprites

Two groups and a handful of singles, and the two groups are the same call made twice: **the sheet
offers a second system where the design runs one.**

The **80 bright-filled panel pieces** are the largest, and they go for the reason
[Panel skins by job](#panel-skins-by-job) gives — a light box is not a panel in a dark interface. The **17 hearts**
follow: vitals are gauges (above), and the hearts are a second, discrete vitals display. The rest are singles with no
mechanic behind them — `deaf-box` (no deafness or silence status), `mount-marker` (nothing is ridden),
`wet-marker` (water is terrain), `save-icon` (no manual save; the checkpoint is written on level entry,
[Descent structure](PROGRESSION.md#descent-structure)), `surrounded-icon` (combat is facing-agnostic,
[Targeting, range & line of sight](COMBAT.md#targeting-range--line-of-sight)) and four spare question marks — the design asks two
questions, `query-unidentified` and `query-unexamined`, not six.

---

## Open UI sub-questions (tuning)

All the big UI gaps are settled — quick-slots, message log, map, button count,
facing, and targeting (see [Layout](#layout)–[Display modes](#display-modes--tile--classic-glyph)), plus **monster facing/flanking → none** (facing-agnostic,
[Targeting, range & line of sight](COMBAT.md#targeting-range--line-of-sight)). **No open UI *design* questions remain**; what's left is a parked idea and
two Phase-0 measurements:
- **Diagonal AoE aim — decided: parked.** 4-direction AoE is **accepted** — directional AoE
  (cone / line / cleave) aims in the **four cardinal directions** via the d-pad arrows. Diagonal aim
  (a tap-a-tile aim or an 8-way gesture) is a **possible later enhancement**, not required.
- **Run-toggle feel — decided.** Run **does not persist across a level transition** (a new floor is an
  unknown floor, and arriving already running is how you walk into the first thing on it) and **does
  auto-disable on disturb** — anything that would interrupt corridor-run stops the toggle too, so there
  is one rule for "something happened" rather than two.
- **Pinch zoom-out clamp** — the lower bound that makes zoom-out a usable map, measured in Phase 0
  ([Rendering & camera](TECH.md#rendering--camera)).

---

## References
- [Art — DawnLike-derived only](DAWNLIKE.md#art--dawnlike-derived-only) (art policy) / [The quality-of-life set](#the-quality-of-life-set--what-separates-this-from-a-port) (QOL, difficulty modes) — the project-level source
- [TECH.md](TECH.md) — rendering model, sim/render separation, platform constraints
- [Targeting, range & line of sight](COMBAT.md#targeting-range--line-of-sight)/[Bump-to-attack](COMBAT.md#bump-to-attack--moving-into-a-monster-attacks-it) · [Weapon-set swap](EQUIPMENT.md#weapon-set-swap--a-primary-and-a-backup-set) · [Resources](STATS.md#resources--three-first-class-pools)/[Turn economy](STATS.md#turn-economy--1-action--1-turn) ·
  [ABILITIES.md](ABILITIES.md) · [Item power](EQUIPMENT.md#item-power--quality--item-level) · [TOWN.md](TOWN.md) ·
  [Decisions](RACES-CLASSES.md#decisions) · [GUI & fonts](DAWNLIKE.md#gui--fonts) ·
  [CONSUMABLES.md](CONSUMABLES.md) · [Descent structure](PROGRESSION.md#descent-structure)
- [VFX sprite-role map](COMBAT.md#vfx-sprite-role-map) — the *other* half of the art this doc consumes: the
  in-world `fx/*` overlays, against this doc's `ui/*` interface sprites
  ([GUI sprite-role map](#gui-sprite-role-map))
