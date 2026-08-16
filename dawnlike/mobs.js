#!/usr/bin/env node
// Stamp the creature sheets' disposition/role into manifest.csv.
//
// Every mob is **as-is** — there are no mob recolors and no mob edits ([MOBS.md] "Sprite-role map").
// That is a decision the sprite inventory made for us rather than a simplification: the two cases the
// doc had pencilled in as recolors both turned out to have their own art (`Dog_cogdog` for the shock
// hound, the soldier ranks for missile troops), so the whole family pass reduces to a three-way split:
//
//   mob    -> role = `mob/<name>`, a creature in its own right
//   young  -> role = `mob-young/<adult>`, the young stage of one of those mobs (see below)
//   unused -> role = `(reason)`, the same self-documenting form the equipment pass used for its
//             54 deliberate exclusions (see DAWNLIKE.md "disposition / role")
//
// `spritebake.js sync` ships both frames of anything in the first two.
//
// The roster in MOBS.md is the committed list, so the exclusions below are the sprites it does *not*
// name: NetHack joke content, modern anachronisms, farm/zoo filler, and the drakes it explicitly
// shelved. Nothing here is a judgement about the art — an excluded sprite is one no rostered creature
// needs, and flipping it back is a one-line move from `drop` to `keep`.
//
// Dry-run by default; pass --apply to rewrite manifest.csv.

const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const NAMED = path.join(ROOT, 'named');
const MANIFEST = path.join(ROOT, 'manifest.csv');
const APPLY = process.argv.includes('--apply');

// ---------------------------------------------------------------- young stages
//
// An `X-young` sprite is NOT a separate creature. It is the **young stage** of the mob `X`: the same
// roster entry, rendered with the smaller sprite in the shallow part of its depth range and with the
// adult sprite deeper, so a familiar monster visibly grows as you descend ([MOBS.md] "Young & adult
// stages"). Any difference beyond the art is a **stage delta** on the one roster entry, not a second
// creature — which is how the 10 damage-type dragons ride this same mechanism.
//
// The naming carries the pairing, so `young` is a plain LIST: strip `-young` and you have the adult's
// name. The tool refuses to bind a young stage whose adult is not itself bound, because a young stage
// with no adult is art for a mob that does not exist.
//
// Every stage is `X-young` for exactly one `X` — a mob has one young form or none. `newborn-brown-horse`
// is the one sprite that would have been a third stage, and it is excluded rather than modelled.
const ORPHAN = '(young stage of a creature that is not bound — no mob to be a stage of)';

// Not keyed on "is it small": `Cat`'s kittens and `Dog`'s `heck-puppy`/`little-hound` stay in `keep` as
// their own creatures, because they are distinct named art filling the early-band end of a family
// rather than a younger rendering of one mob.

// Shorthand for the reasons that repeat across sheets.
const JOKE = '(NetHack joke content — cannot carry its own name in Moria vocabulary)';
const MODERN = '(modern anachronism)';
const ZOO = '(farm/zoo bird — no rostered role)';
const NOROLE = '(no rostered role — MOBS.md)';

// ---------------------------------------------------------------- the binding table
//
// One block per creature sheet. `keep` binds a sprite as-is under its own name; `drop` excludes it
// with the reason that lands in the role column; `as` overrides the role text where one sprite
// carries a role its name does not say (the substitutes MOBS.md calls for).
//
// Every base on a listed sheet must appear in exactly one of keep/drop — the run fails loudly
// otherwise, so a future sprite cannot slip in unclassified.
const SHEETS = {

  // ---- Vermin ------------------------------------------------------------- MOBS.md "Vermin"
  Rodent: {
    keep: ['sewer-rat', 'giant-rat', 'enormous-rat', 'rabid-rat', 'gray-squirrel', 'red-squirrel',
      'rabbit', 'jackrabbit', 'rock-mole', 'woodchuck', 'rust-monster', 'disintegrator', 'wererat'],
    drop: {},
  },

  Pest: {
    keep: ['giant-ant', 'soldier-ant', 'fire-ant', 'snow-ant', 'killer-bee', 'queen-bee', 'bee-grub',
      'giant-spider', 'cave-spider', 'phase-spider', 'shelob', 'giant-scorpion', 'scorpion', 'scorpius',
      'killer-beetle', 'giant-beetle', 'spitting-beetle', 'assassin-bug', 'centipede', 'giant-louse',
      'giant-flea', 'giant-tick', 'long-worm', 'long-worm-tail', 'purple-worm', 'tunnel-worm',
      'dung-worm', 'giant-slug', 'giant-snail', 'locust', 'arc-bug', 'grid-bug', 'spark-bug',
      'firefly', 'chillbug', 'larva', 'maggot', 'dragonfly', 'tsetse-fly', 'xan', 'walking-stick'],
    // Worms span bands I-III, the widest range on the sheet, so the growth swap has real room here.
    young: ['long-worm-young', 'purple-worm-young'],
    drop: { 'slug-young': ORPHAN, 'snail-young': ORPHAN },
    // The lice/fleas row has no micro-sprite; MOBS.md substitutes "the Pest flies/grub row", which is
    // `larva`/`maggot`/`bee-grub` plus the named `giant-louse`/`giant-flea`. All four are kept, so the
    // substitution needs no role override — the row is covered by sprites that own their names.
  },

  // ---- Oozes + molds ------------------------------------- MOBS.md "Oozes" / "Fungal" (molds here)
  Slime: {
    keep: ['acid-blob', 'quivering-blob', 'black-pudding', 'brown-pudding', 'blue-jelly', 'ochre-jelly',
      'spotted-jelly', 'blue-slime', 'green-slime', 'gray-ooze', 'gelatinous-cube',
      'brown-mold', 'green-mold', 'red-mold', 'yellow-mold', 'lichen', 'violet-fungus'],
    drop: {},
  },

  // ---- Fungal ------------------------------------------------------------- MOBS.md "Fungal"
  // The whole sheet binds. The elemental-fern life-cycle is arctic/blazing/swamp/**dungeon** — the
  // fourth is the dungeon fern, not maelstrom; maelstrom is a tree/shrub line, like blizzard.
  Plant: {
    keep: ['arctic-fern', 'arctic-fern-spore', 'arctic-fern-sprout',
      'blazing-fern', 'blazing-fern-spore', 'blazing-fern-sprout',
      'swamp-fern', 'swamp-fern-spore', 'swamp-fern-sprout',
      'dungeon-fern', 'dungeon-fern-spore', 'dungeon-fern-sprout',
      'shrieker', 'mould', 'ungenomold', 'devil-snare',
      'demon-shrub', 'demon-tree', 'evil-shrub', 'evil-tree',
      'burning-demon-shrub', 'burning-demon-tree', 'burning-evil-shrub', 'burning-evil-tree',
      'blizzard-shrub', 'blizzard-tree', 'withered-blizzard-shrub', 'withered-blizzard-tree',
      'maelstrom-shrub', 'maelstrom-tree', 'withered-maelstrom-shrub', 'withered-maelstrom-tree'],
    drop: {},
  },

  // ---- Beasts ------------------------------------------------------------- MOBS.md "Beasts"
  // `cogdog` is the shock hound, as-is. MOBS.md pencilled it in as "the one tint fill"; the sheet
  // ships `cogdog` + `big-`/`little-cogdog` outright, so no recolor is authored anywhere in this pass.
  Dog: {
    keep: ['jackal', 'rabid-jackal', 'coyote', 'dingo', 'wolf', 'rabid-wolf', 'warg',
      'hound', 'big-hound', 'little-hound', 'terrier', 'big-terrier', 'little-terrier',
      'hell-hound', 'heck-puppy', 'winter-wolf', 'cogdog', 'big-cogdog', 'little-cogdog',
      'cerberus', 'fox', 'werewolf', 'werejackal'],
    // The winter-wolf is the cold elemental hound, and DUNGEON.md's ledger introduces Cold at ~DL18
    // through it. Its young form is the one stage sprite that lands on an existing telegraph entry.
    young: ['winter-wolf-young'],
    drop: {},
  },

  Cat: {
    keep: ['bobcat', 'lynx', 'fierce-lynx', 'lynx-kitten', 'puma', 'fierce-puma', 'puma-kitten',
      'panther', 'leopard', 'tiger', 'lion', 'barn-cat', 'fierce-barn-cat', 'barn-kitten',
      'werecat', 'weretiger'],
    drop: {},
  },

  Quadruped: {
    keep: ['black-boar', 'vicious-black-boar', 'feral-hog', 'hog', 'pig', 'bull', 'raging-bull',
      'dairy-cow', 'deer', 'camel', 'llama',
      'black-goat', 'gray-goat', 'white-goat', 'black-sheep', 'gray-sheep', 'white-sheep',
      'black-horse', 'brown-horse', 'gray-horse', 'strong-black-horse', 'strong-brown-horse',
      'strong-gray-horse',
      'mastodon', 'mumak', 'baluchitherium', 'titanothere',
      'black-unicorn', 'brown-unicorn', 'gray-unicorn', 'white-unicorn', 'leocrotta', 'wumpus'],
    // Passive fauna, bands I-II. These carry the least depth signal of any stage pair — a lamb does not
    // say "the dungeon is getting worse" — but they are the natural stock for **town and surface
    // ambiance**, where a mixed herd of adults and young reads better than clones (TOWN.md).
    young: ['black-boar-young', 'black-goat-young', 'black-horse-young', 'black-sheep-young',
      'brown-horse-young', 'bull-young', 'dairy-cow-young', 'deer-young', 'gray-goat-young',
      'gray-horse-young', 'gray-sheep-young', 'hog-young', 'pig-young', 'white-goat-young',
      'white-sheep-young'],
    drop: {
      // The only sprite on any sheet that would be a *third* stage: `brown-horse` already has a young
      // form, and `newborn-` would collide with it on `brown-horse-young`. A young+adult model has two
      // slots, so this one keeps its upstream name and sits out.
      'newborn-brown-horse': '(a third stage — the model is young + adult, and brown-horse-young already fills the young slot)',
    },
  },

  // ---- Birds -------------------------------------------------------------- MOBS.md "Birds"
  // The roster names a specific cast (hawks/eagles/falcons, corvids, bats, owls, gryphons, phoenix,
  // arctic birds); this sheet is mostly waterfowl and zoo birds, which is why it drops the hardest.
  Avian: {
    keep: ['bald-eagle', 'golden-eagle', 'osprey', 'condor', 'nighthawk',
      'barn-owl', 'snowy-owl', 'arctic-tern',
      'giant-bat', 'white-nosed-bat', 'vampire-bat', 'werebat', 'cave-swift',
      'griffon', 'snow-griffon', 'phoenix'],
    as: {
      // No corvid on the sheet, so the roster's thieving raven/crow needs a dark-plumage stand-in.
      // Picked on the palettes rather than the names: `nighthawk` is slate/navy through the body with a
      // red throat and no light tones at all, where `cormorant` — the obvious-sounding pick — is a pale
      // seabird with an orange beak and reads nothing like a corvid.
      nighthawk: 'mob/nighthawk (also the raven/crow stand-in — no corvid sprite)',
    },
    // The griffons carry this sheet's growth swap: a marquee band II-III flyer that visibly matures is
    // worth more than any of the small birds. `phoenix-young` and `arctic-tern-young` are bound but are
    // narrow-band mobs (IV and III), so they have no room to split — see the note on crossovers in
    // MOBS.md "Young & adult stages".
    young: ['griffon-young', 'snow-griffon-young', 'phoenix-young',
      'bald-eagle-young', 'golden-eagle-young', 'osprey-young', 'condor-young',
      'nighthawk-young', 'barn-owl-young', 'snowy-owl-young', 'arctic-tern-young',
      'cave-swift-young'],
    drop: {
      'aluminum-falcon': JOKE,
      cormorant: ZOO,
      'doom-chickabay': NOROLE, 'fen-chickabay': NOROLE, 'plains-chickabay': NOROLE,
      'taiga-chickabay': NOROLE,
      albatross: ZOO, duck: ZOO, swan: ZOO, hen: ZOO, rooster: ZOO, chick: ZOO,
      peacock: ZOO, peahen: ZOO, 'gray-parrot': ZOO, 'green-parrot': ZOO, parakeet: ZOO,
      kiwi: ZOO, emu: ZOO, ostrich: ZOO, pelican: ZOO, puffin: ZOO, seagull: ZOO,
      penguin: ZOO, 'cave-penguin': ZOO, dove: ZOO, robin: ZOO, thrush: ZOO,
      // `bat-young` is an orphan for a naming reason, not a design one: the sheet's bats are
      // `giant-bat` / `white-nosed-bat` / `vampire-bat`, so there is no plain `bat` for it to grow into.
      'bat-young': ORPHAN,
      'albatross-young': ORPHAN, 'aluminum-falcon-young': ORPHAN,
      'cave-penguin-young': ORPHAN, 'cormorant-young': ORPHAN, 'doom-chickabay-young': ORPHAN,
      'dove-young': ORPHAN, 'duck-young': ORPHAN, 'emu-young': ORPHAN,
      'fen-chickabay-young': ORPHAN, 'gray-parrot-young': ORPHAN, 'green-parrot-young': ORPHAN,
      'kiwi-young': ORPHAN, 'ostrich-young': ORPHAN, 'parakeet-young': ORPHAN,
      'peacock-young': ORPHAN, 'pelican-young': ORPHAN, 'penguin-young': ORPHAN,
      'plains-chickabay-young': ORPHAN, 'puffin-young': ORPHAN, 'robin-young': ORPHAN,
      'seagull-young': ORPHAN, 'swan-young': ORPHAN, 'taiga-chickabay-young': ORPHAN,
      'thrush-young': ORPHAN,
    },
  },

  // ---- Reptiles & Dragons ------------------------------------ MOBS.md "Reptiles & Dragons"
  // The 10-dragon roster is already in the filenames: one sprite per COMBAT.md damage type, adult +
  // `-young`, no ancient tier and no recolor. The five unmapped drakes are shelved by name.
  Reptile: {
    keep: ['fire-dragon', 'cold-dragon', 'lightning-dragon', 'acid-dragon', 'poison-dragon',
      'necrotic-dragon', 'radiant-dragon',
      'physical-dragon-balanced', 'physical-dragon-offense', 'physical-dragon-defensive',
      'snake', 'serpent', 'asp', 'cobra', 'python', 'garter-snake', 'pit-viper', 'water-moccasin',
      'lizard', 'newt', 'gecko', 'iguana', 'chameleon', 'gila-monster', 'komodo-dragon', 'salamander',
      'crocodile', 'giant-turtle', 'giant-tortoise',
      'black-naga', 'golden-naga', 'guardian-naga', 'red-naga', 'white-naga',
      'cockatrice', 'pyrolisk', 'platino'],
    as: {
      // No lizardman sprite; the roster reuses a Reptile for the bipedal-lizard role.
      'komodo-dragon': 'mob/komodo-dragon (also the lizardman stand-in — no lizardman sprite)',
      // The CC-BY licence term: this sprite has to be surfaced in-game and hidden well. Its hiding place
      // is the Balor — name your character `Platino` and the end boss wears this skin instead of
      // `Demon_balor` (DAWNLIKE.md "The Platino easter egg"). It ships unconditionally either way, so
      // compliance does not hang on a player finding it.
      platino: 'mob/platino (CC-BY easter-egg — Balor skin when the character is named Platino)',
    },
    // The richest stage group on any sheet, and it now includes the dragons. The five nagas and the two
    // gaze-attackers all span bands II-III, so every one has room to mature.
    //
    // **The 10 damage-type dragons ride the same mechanism** — one roster entry each, young sprite
    // shallow and adult sprite deep. They are the only mobs whose stage carries a **delta** beyond the
    // art (the adult gains a Caster archetype and resistance to its own damage type), which is a
    // property of the roster entry, not a reason to be a second creature (MOBS.md "Young & adult
    // stages"). Nothing in this tool special-cases them: `fire-dragon-young` strips to `fire-dragon`,
    // which is in `keep`, exactly like `black-naga-young`.
    young: ['fire-dragon-young', 'cold-dragon-young', 'lightning-dragon-young', 'acid-dragon-young',
      'poison-dragon-young', 'necrotic-dragon-young', 'radiant-dragon-young',
      'physical-dragon-balanced-young', 'physical-dragon-offense-young',
      'physical-dragon-defensive-young',
      'black-naga-young', 'golden-naga-young', 'guardian-naga-young', 'red-naga-young',
      'white-naga-young', 'cockatrice-young', 'pyrolisk-young', 'crocodile-young'],
    drop: {
      firedrake: '(shelved — unmapped to a damage type, MOBS.md)',
      sanddrake: '(shelved — unmapped to a damage type, MOBS.md)',
      glendrake: '(shelved — unmapped to a damage type, MOBS.md)',
      icewyrm: '(shelved — unmapped to a damage type, MOBS.md)',
      wyvern: '(shelved — unmapped to a damage type, MOBS.md)',
      'firedrake-young': ORPHAN, 'sanddrake-young': ORPHAN, 'glendrake-young': ORPHAN,
      'icewyrm-young': ORPHAN, 'wyvern-young': ORPHAN,
    },
  },

  // ---- Aquatic ------------------------------------------------------------ MOBS.md "Aquatic"
  Aquatic: {
    keep: ['barracuda', 'piranha', 'stonefish', 'great-white-shark', 'tiger-shark', 'sea-tiger',
      'catfish', 'red-snapper', 'snakefish', 'fighting-fish', 'eel', 'electric-eel',
      'kraken', 'jellyfish', 'man-o-war', 'leech', 'lobster', 'bobbit-worm',
      'river-nymph', 'sea-nymph', 'bog-nymph', 'frog'],
    drop: {
      'beluga-whale': NOROLE, 'blue-whale': NOROLE, 'river-dolphin': NOROLE, platypus: NOROLE,
    },
  },

  // ---- People & Humanoids ------------------------------- MOBS.md "People & Humanoids"
  // The widest family. `soldier` doubles as the archers/crossbowmen row: the roster wanted a recolor
  // variant, but the sheet already carries seven soldier/guard ranks, so the missile troops reuse one
  // as-is rather than tinting a new one.
  Humanoid: {
    keep: ['farmer-man', 'farmer-woman', 'peasant-man', 'peasant-woman', 'miner', 'shopkeeper',
      'goblin', 'goblin-king', 'hobgoblin', 'bugbear',
      'orc', 'hill-orc', 'deep-orc', 'militant-orc', 'orc-king', 'orc-shaman', 'uruk', 'olog-hai',
      'guard', 'watchman', 'watch-captain', 'soldier', 'sergeant', 'lieutenant', 'captain',
      'assassin', 'executioner',
      'gnome-wizard', 'aligned-priest', 'high-priest',
      'dwarf', 'dwarf-lord', 'dwarf-king', 'gnome', 'gnome-lord', 'gnome-king', 'hobbit',
      'elf', 'elf-lord', 'elf-king', 'gray-elf', 'green-elf', 'wood-elf',
      'ogre', 'ogre-lord', 'ogre-king', 'minotaur', 'medusa',
      'troll', 'rock-troll', 'ice-troll', 'water-troll', 'tengu', 'yeti',
      'giant', 'hill-giant', 'stone-giant', 'ettin', 'cyclops',
      'fire-giant', 'frost-giant', 'storm-giant', 'titan', 'surtur',
      'djinn', 'dao', 'marid',
      'mind-flayer', 'master-mind-flayer',
      'angel', 'archon', 'dark-angel', 'weeping-angel', 'weeping-archangel', 'gold-wings',
      'green-wings',
      'forest-centaur', 'mountain-centaur', 'plains-centaur', 'satyr', 'leprechaun',
      'forest-fairy', 'mountain-fairy', 'forest-sprite', 'mountain-sprite',
      'fire-nymph', 'mountain-nymph', 'water-nymph', 'wood-nymph',
      'forest-spirit', 'mountain-spirit', 'ocean-spirit', 'river-spirit'],
    as: {
      soldier: 'mob/soldier (also archers/crossbowmen — no missile-troop sprite)',
      // The only purpose-drawn shopkeeper in the tileset, and the town gives each of its five shops a
      // distinct keeper ([TOWN.md] "Five shops, five keepers"), so this one is named for the counter it
      // stands behind rather than for the trade in general. The other four are bound by `npcs.js`, which
      // asserts this role exists — keep the two in step.
      shopkeeper: 'mob/shopkeeper-general',
    },
    drop: {
      'keystone-kop': JOKE, 'kop-kaptain': JOKE, 'kop-lieutenant': JOKE, 'kop-sergeant': JOKE,
      'quantum-mechanic': MODERN, nurse: MODERN,
      croesus: JOKE, oracle: JOKE,
      'quest-leader-a': '(NetHack quest scaffolding — no Neomoria role)',
      'quest-leader-b': '(NetHack quest scaffolding — no Neomoria role)',
      'quest-leader-c': '(NetHack quest scaffolding — no Neomoria role)',
      'quest-leader-d': '(NetHack quest scaffolding — no Neomoria role)',
      prisoner: NOROLE,
      'sand-puff': '(an elemental puff, not a humanoid — no rostered role)',
      'snow-puff': '(an elemental puff, not a humanoid — no rostered role)',
    },
  },

  // ---- Aberrations -------------------------------------------------------- MOBS.md "Aberrations"
  Misc: {
    keep: ['kobold', 'large-kobold', 'kobold-lord', 'kobold-shaman',
      'owlbear', 'snowy-owlbear', 'ape', 'carnivorous-ape', 'monkey',
      'umber-hulk', 'water-hulk', 'terror-bird', 'gargoyle', 'winged-gargoyle',
      'jabberwock', 'vorpal-jabberwock', 'ratzilla', 'rodent-of-unusual-size',
      'zruty', 'spriggan', 'gremlin'],
    as: {
      owlbear: 'mob/owlbear (also the bear stand-in — no bear sprite)',
    },
    young: ['terror-bird-young'],
    drop: {
      'big-hallucination': '(a hallucination overlay, not a mob)',
      'small-hallucination': '(a hallucination overlay, not a mob)',
      kirin: NOROLE, pegasus: NOROLE,
      'uranium-imp': MODERN,
    },
  },

  // ---- Elementals & Constructs --------------------- MOBS.md "Elementals & Constructs"
  // Also carries the aberration split the roster calls out: floating-eyes, mimics and gas-spores are
  // here, not on `Misc`.
  Elemental: {
    keep: ['fire-elemental', 'water-elemental', 'earth-elemental', 'air-elemental',
      'fire-vortex', 'ice-vortex', 'steam-vortex', 'dust-vortex', 'energy-vortex', 'fog-cloud',
      'flaming-sphere', 'freezing-sphere', 'shocking-sphere',
      'clay-golem', 'stone-golem', 'iron-golem', 'gold-golem', 'crystal-golem', 'glass-golem',
      'snow-golem', 'flesh-golem',
      'floating-eye', 'evil-eye', 'eye-tyrant', 'gas-spore',
      'small-mimic', 'large-mimic', 'giant-mimic',
      'rock-piercer', 'iron-piercer', 'glass-piercer',
      'lurker-above', 'lurker-below', 'stalker', 'invisible-creature',
      'xorn', 'black-light', 'yellow-light'],
    drop: {
      'paper-golem': '(outside the committed golem ladder — MOBS.md)',
      'straw-golem': '(outside the committed golem ladder — MOBS.md)',
      'wax-golem': '(outside the committed golem ladder — MOBS.md)',
      'rope-golem': '(outside the committed golem ladder — MOBS.md)',
      'leather-golem': '(outside the committed golem ladder — MOBS.md)',
      'wood-golem': '(outside the committed golem ladder — MOBS.md)',
      'strange-object': '(a disguise prop, not a mob — the mimic disguise is a Chest tile)',
    },
  },

  // ---- Undead ------------------------------------------------------------- MOBS.md "Undead"
  // Near-total bind: the roster's race/size ranks for zombies and mummies are exactly how the sheet
  // spends its columns.
  Undead: {
    keep: ['skeleton', 'fire-skeleton', 'plague-skeleton', 'shadow-skeleton',
      'human-zombie', 'dwarf-zombie', 'elf-zombie', 'gnome-zombie', 'kobold-zombie', 'orc-zombie',
      'giant-zombie', 'ettin-zombie',
      'human-mummy', 'dwarf-mummy', 'elf-mummy', 'gnome-mummy', 'kobold-mummy', 'orc-mummy',
      'giant-mummy', 'ettin-mummy',
      'ghoul', 'shade', 'spirit', 'ghost',
      'wraith', 'barrow-wight', 'nazgul',
      'vampire', 'vampire-lord', 'vampire-mage', 'vlad-the-impaler',
      'lich', 'master-lich', 'archlich', 'demilich', 'wizard-of-yendor',
      'death', 'famine', 'pestilence', 'war',
      'wisp', 'meathead', 'small-meathead', 'dark-one'],
    drop: {
      charon: '(not a rostered undead unique — the deep uniques are the Four Horsemen, vlad and the wizard-of-yendor)',
    },
  },

  // ---- Demons ------------------------------------------------------------- MOBS.md "Demons"
  // The Balor ships as-is off this sheet; its presence is a red-tint shader, not bespoke art.
  Demon: {
    keep: ['imp', 'quasit', 'homunculus', 'lemure', 'manes', 'lesser-devil',
      'barbed-devil', 'bone-devil', 'horned-devil', 'erinys', 'vrock', 'hezrou',
      'ice-devil', 'lava-demon', 'water-demon', 'succubus', 'incubus',
      'asmodeus', 'orcus', 'demogorgon', 'baalzebub', 'yeenoghu', 'juiblex', 'dispater', 'geryon',
      'marilith', 'nalfeshnee', 'pit-fiend', 'cthulhu',
      'balor'],
    as: {
      balor: 'mob/balor (end boss — presence is a full-screen red tint, not bespoke art)',
    },
    drop: {
      'mail-daemon': JOKE,
      'derro-brute': '(dark-dwarf kin, not a fiend — no rostered role)',
      'derro-slaver': '(dark-dwarf kin, not a fiend — no rostered role)',
      ixoth: '(a dragon unique — the dragon roster is Reptile-only, MOBS.md)',
      nalzok: '(not in the committed demon-lord pantheon — MOBS.md)',
      'minion-of-huhetotl': '(not in the committed demon-lord pantheon — MOBS.md)',
      sandestin: '(not in the committed demon-lord pantheon — MOBS.md)',
    },
  },
};

// ---------------------------------------------------------------- csv
//
// Roles carry commas and parentheses, so the manifest is quoted throughout and has to be parsed as
// real CSV rather than split on commas — the same trap `spritebake.js` handles.
function parseLine(l) {
  const out = [];
  let cur = '', q = false;
  for (let i = 0; i < l.length; i++) {
    const ch = l[i];
    if (ch === '"') {
      if (q && l[i + 1] === '"') { cur += '"'; i++; } else q = !q;
    } else if (ch === ',' && !q) { out.push(cur); cur = ''; } else cur += ch;
  }
  out.push(cur);
  return out;
}
const csv = (v) => `"${String(v).replace(/"/g, '""')}"`;

// ---------------------------------------------------------------- run
const lines = fs.readFileSync(MANIFEST, 'utf8').trim().split(/\r?\n/);
const head = parseLine(lines[0]);
const iNew = head.indexOf('new'), iSheet = head.indexOf('sheet');
const iDisp = head.indexOf('disposition'), iRole = head.indexOf('role');
if ([iNew, iSheet, iDisp, iRole].some((i) => i < 0)) {
  console.error('manifest.csv is missing one of: new, sheet, disposition, role');
  process.exit(1);
}

// base name = the filename with the sheet prefix and the frame suffix stripped, which is the key the
// binding table is written against (one entry covers both frames).
const base = (name, sheet) =>
  name.replace(new RegExp(`^${sheet}_`), '').replace(/\.png$/, '').replace(/_\d+$/, '');

const rows = lines.slice(1).map(parseLine);
const problems = [];
const seen = {};   // sheet -> Set of bases actually present
let bound = 0, young = 0, excluded = 0, changed = 0;

/** `fire-dragon-young` -> `fire-dragon`. The whole pairing convention, in one line. */
const adultOf = (b) => b.replace(/-young$/, '');

for (const r of rows) {
  const sheet = r[iSheet];
  const table = SHEETS[sheet];
  if (!table) continue;

  const b = base(r[iNew], sheet);
  (seen[sheet] = seen[sheet] || new Set()).add(b);

  const isYoung = (table.young || []).includes(b);
  const isMob = table.keep.includes(b);
  const dropping = Object.prototype.hasOwnProperty.call(table.drop, b);
  const keeping = isMob || isYoung;

  const listed = [isMob && 'keep', isYoung && 'young', dropping && 'drop'].filter(Boolean);
  if (listed.length > 1) { problems.push(`${sheet}: "${b}" is in ${listed.join(' AND ')}`); continue; }
  if (!listed.length) { problems.push(`${sheet}: "${b}" is unclassified`); continue; }

  const disp = keeping ? 'as-is' : 'unused';
  // A young stage's role names the mob it is a stage OF, not itself — it is not a creature in its own
  // right, so `mob/<name>` would overstate it. The `mob-young/` prefix keeps that greppable, and the
  // adult is derived, never looked up: `fire-dragon-young` -> `fire-dragon`.
  const role = isYoung ? `mob-young/${adultOf(b)}`
    : isMob ? ((table.as && table.as[b]) || `mob/${b}`)
      : table.drop[b];
  if (r[iDisp] !== disp || r[iRole] !== role) changed++;
  r[iDisp] = disp;
  r[iRole] = role;
  if (isYoung) young++; else if (isMob) bound++; else excluded++;
}

// A table entry with no sprite behind it is a typo — the kind that silently leaves a sprite
// unclassified and would otherwise only surface as a mystery `unused` row much later.
for (const [sheet, table] of Object.entries(SHEETS)) {
  const present = seen[sheet] || new Set();
  if (!present.size) { problems.push(`${sheet}: no manifest rows for this sheet`); continue; }
  const yng = table.young || [];
  for (const b of [...table.keep, ...Object.keys(table.drop), ...yng]) {
    if (!present.has(b)) problems.push(`${sheet}: table lists "${b}", which has no sprite`);
  }
  for (const b of Object.keys(table.as || {})) {
    if (!table.keep.includes(b)) problems.push(`${sheet}: role override for "${b}", which is not kept`);
  }
  // The pairing invariant: a young stage is meaningless without the mob it grows into, so the adult has
  // to be a bound creature in its own right. This is the check that keeps the orphan young sprites out
  // by construction rather than by my having remembered to list them.
  for (const b of yng) {
    if (!/-young$/.test(b)) {
      problems.push(`${sheet}: "${b}" is in young but does not end in -young, so it names no adult`);
      continue;
    }
    const a = adultOf(b);
    if (!table.keep.includes(a)) {
      problems.push(`${sheet}: young "${b}" grows into "${a}", which is not in keep`);
    }
    if (!present.has(a)) {
      problems.push(`${sheet}: young "${b}" names adult "${a}", which has no sprite`);
    }
  }
}

// ---------------------------------------------------------------- report
const sheetNames = Object.keys(SHEETS);
console.log(`mobs: ${sheetNames.length} creature sheets\n`);
console.log('sheet        bases   mobs     young  excluded');
let tb = 0, tj = 0, te = 0, tBases = 0;
for (const s of sheetNames) {
  const t = SHEETS[s];
  const nb = t.keep.length, nj = (t.young || []).length, ne = Object.keys(t.drop).length;
  tb += nb; tj += nj; te += ne; tBases += nb + nj + ne;
  console.log(`${s.padEnd(12)} ${String(nb + nj + ne).padStart(5)} ${String(nb).padStart(6)}` +
    ` ${String(nj).padStart(9)} ${String(ne).padStart(9)}`);
}
console.log(`${'TOTAL'.padEnd(12)} ${String(tBases).padStart(5)} ${String(tb).padStart(6)}` +
  ` ${String(tj).padStart(9)} ${String(te).padStart(9)}`);
console.log(`\nrows: ${bound + young} as-is (${bound} mobs + ${young} young stages),` +
  ` ${excluded} unused (${changed} changed from what is on disk)`);

if (problems.length) {
  console.error(`\n${problems.length} problem(s) — refusing to write:`);
  for (const p of problems.slice(0, 40)) console.error(`  ${p}`);
  if (problems.length > 40) console.error(`  ... and ${problems.length - 40} more`);
  process.exit(1);
}

// Sanity: the sheets are 2-frame throughout, so bound rows should be exactly twice the bound bases.
// If that ever stops holding, the base-name stripping is wrong and the stamp is landing on the
// wrong rows.
if (bound !== tb * 2 || young !== tj * 2 || excluded !== te * 2) {
  console.error(`\nREFUSING: expected ${tb * 2}/${tj * 2}/${te * 2} rows for ${tb}/${tj}/${te} bases,` +
    ` got ${bound}/${young}/${excluded} — frame handling is off.`);
  process.exit(1);
}

if (!APPLY) {
  console.log('\ndry run — pass --apply to write manifest.csv');
  process.exit(0);
}

const out = [lines[0], ...rows.map((r) => r.map(csv).join(','))].join('\n') + '\n';
fs.writeFileSync(MANIFEST, out);
console.log('\nmanifest.csv written');
console.log('next: node spritebake.js sync --apply && node spritebake.js verify');
