#!/usr/bin/env node
'use strict';
/*
 * page.js — build the balance review page: every number the design has committed to, on one page.
 *
 *   node tools/balance/page.js     writes tools/balance.html, and prints a file:// URL
 *
 * The numbers counterpart of dawnlike/review.js, and it exists for the same stated reason: "a preview
 * only catches what it is asked to notice." Several findings in this bible were caught only because a
 * table got printed and looked at — that a Warrior could not afford its own capstone, that three kits
 * auto-attacked the Balor, that no integer upscale shows a whole floor. Those are invisible in a
 * pass/fail line and obvious in a table.
 *
 * Twelve sections, one per topic the harness models, each pairing THE TABLE with THE ASSERTIONS that
 * hold it. The assertions are not re-implemented here: reports.js records every one as it runs and
 * `collect()` hands them over, so the page and the terminal can never disagree.
 *
 * **The docs remain authoritative.** This renders the harness, and the harness is a second
 * implementation of the docs. Where they disagree the doc is right — except where this is what proved
 * the doc wrong, which has happened repeatedly and is the point.
 *
 * Tracked (unlike the HTML it emits) because the page is regenerable but the CHOICES about what to put
 * on it are worth keeping.
 */

const fs = require('fs'), path = require('path');
const M = require('./model.js');
const X = require('./resolution.js');
const B = require('./statblock.js');
const EQ = require('./equipment.js');
const T = require('./loot.js');
const AA = require('./abilities.js');
const EC = require('./economy.js');
const VP = require('./viewport.js');
const F = require('./balor.js');
const AI = require('./ai.js');
const R = require('./reports.js');

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const n1 = (v) => (Math.round(v * 10) / 10).toString();

if (!M.K.XP_BASE) M.K.XP_BASE = Number(M.fitXpBase().toPrecision(3));
const { results, failures } = R.collect();

/** A table: caption, header row, body rows. Cells are escaped; `**x**` marks a cell as emphasised. */
function table(head, rows, caption = '') {
  const cell = (c, tag) => {
    const s = String(c);
    const em = /^\*\*.*\*\*$/.test(s);
    return `<${tag}${em ? ' class="em"' : ''}>${esc(em ? s.slice(2, -2) : s)}</${tag}>`;
  };
  return `<figure class="tbl">${caption ? `<figcaption>${esc(caption)}</figcaption>` : ''}
<table><thead><tr>${head.map((h) => cell(h, 'th')).join('')}</tr></thead>
<tbody>${rows.map((r) => `<tr>${r.map((c) => cell(c, 'td')).join('')}</tr>`).join('')}</tbody></table></figure>`;
}

const note = (s) => `<p class="note">${s}</p>`;
const lead = (s) => `<p class="lead">${s}</p>`;

/** The assertions recorded for a section, rendered as a checklist. */
function checks(section) {
  const rows = results.filter((r) => r.section === section);
  if (!rows.length) return '';
  const bad = rows.filter((r) => !r.ok).length;
  return `<div class="checks${bad ? ' has-fail' : ''}">
<h4>${rows.length} assertion${rows.length === 1 ? '' : 's'}${bad ? ` — <b>${bad} failing</b>` : ''}</h4>
<ul>${rows.map((r) => `<li class="${r.ok ? 'ok' : 'no'}"><span>${r.ok ? '✓' : '✕'}</span>${esc(r.label)}${
    r.detail ? `<em>${esc(r.detail)}</em>` : ''}</li>`).join('')}</ul></div>`;
}

// ─── Sections ────────────────────────────────────────────────────────────────────────────────────

const SECTIONS = [];
const add = (title, body) => SECTIONS.push({ title, id: slug(title), body });

// -- Scaling spine
{
  const fit = M.fitMlvl();
  const ladder = [];
  for (let row = 0; row < 5; row++) {
    ladder.push(Array.from({ length: 10 }, (_, i) => {
      const d = row * 10 + i + 1; return `DL${d} · ${M.mlvl(d)}`;
    }));
  }
  const rows = M.descend('human');
  const anchorAt = new Map(M.CLVL_ANCHORS.map((a) => [a.depth, a.clvl]));
  add('Scaling spine', lead(
    `<code>mlvl(depth) = clamp(round(1 + ${M.K.MLVL_K}·√(depth−1)), 1, 30)</code> — and the exponent is
     <b>derived, not chosen</b>: solving at two of the five band anchors gives 4<sup>p</sup> = 2, so
     <b>p = ${fit.exponent.toFixed(3)}</b> exactly, and the other three anchors land as predictions.`)
    + table(['Depth', 'Anchor clvl', 'mlvl(depth)'],
      M.CLVL_ANCHORS.map((a) => [`dlvl ${a.depth}`, a.clvl, `**${M.mlvl(a.depth)}**`]),
      'The five band anchors — two determine the curve, three confirm it')
    + table(Array.from({ length: 10 }, (_, i) => `+${i}`), ladder, 'The whole mlvl ladder, DL1–50')
    + table(['Depth', 'mlvl', 'Arrival clvl', 'Gap', 'XP/floor', 'Cumulative'],
      rows.filter((r) => [1, 2, 5, 11, 20, 26, 35, 41, 43, 50].includes(r.depth)).map((r) => {
        const arr = r.depth <= 1 ? 1 : rows[r.depth - 2].clvl;
        const g = arr - r.mlvl;
        return [`dlvl ${r.depth}`, r.mlvl, arr, g >= 0 ? `+${g}` : `**${g}**`,
          Math.round(M.xpEarnedOnFloor(r.depth)).toLocaleString(),
          Math.round(r.xp).toLocaleString() + (anchorAt.has(r.depth) ? ' ◂ anchor' : '')];
      }), 'The reference descent — and the arrival gap')
    + note(`<b>You fight every floor about two levels under its <code>mlvl</code>.</b> The gap is a
      near-constant −2 and does not widen with depth: you arrive holding what you left the floor above
      with, and leave level with the curve. Every downstream pass tunes against the arrival number.`)
    + checks('Scaling spine'));
}

// -- Pools
{
  const stages = [['clvl 1', 1, M.GEAR.creation], ['clvl 15', 15, M.GEAR.mid], ['clvl 30', 30, M.GEAR.deep]];
  add('Pools', lead(
    `Growth sets the pool and gear tunes it. The stat term is <b>flat-added</b>, so it cannot outgrow a
     level-multiplied one — no coefficient makes equipment the larger share, and the calibration says so.`)
    + table(['Class', 'Race', ...stages.map((s) => s[0])],
      Object.keys(M.CLASSES).map((ck) => {
        const rk = { warrior: 'orc', mage: 'elf', rogue: 'halfling', paladin: 'dwarf' }[ck] ?? 'human';
        return [ck, rk, ...stages.map(([, lv, g]) => {
          const p = M.pools(ck, rk, lv, M.referenceStats(ck, rk, g, lv), 'flat');
          return `${p.hp} hp / ${p.mp} mp / ${p.sp} sp`;
        })];
      }), 'HP / MP / SP across the run')
    + table(['Pool', 'Ordering at clvl 30, human, deep gear'],
      ['sp', 'mp'].map((pool) => [pool.toUpperCase(),
        Object.keys(M.CLASSES)
          .map((ck) => ({ ck, v: M.pools(ck, 'human', 30, M.referenceStats(ck, 'human', M.GEAR.deep, 30), 'flat')[pool] }))
          .sort((a, b) => b.v - a.v).map((g) => `${g.ck} ${g.v}`).join('  >  ')]),
      'The two target orderings')
    + note(`The <b>Ranger leads the Warrior on the Stamina stat term</b> and still loses the pool: the
      Warrior's +1 SP/lvl is worth 30 Stamina against a term gap of half that. It is the one ordering
      growth decides rather than gear.`)
    + checks('Pools'));
}

// -- Resolution
{
  const armors = [0, 15, 30, 60, 90, 120];
  add('Resolution', lead(
    `One contest shape, three uses: <code>clamp(50 + (offense − defense)·${X.R.K_CONTEST}, ${X.R.P_MIN}, ${X.R.P_MAX})</code>
     for hits, statuses and detection alike.`)
    + table(['Armor', ...armors.map(String)],
      [['Damage taken (of 100)', ...armors.map((a) => n1(X.mitigate(100, a)))],
       ['Mitigation', ...armors.map((a) => `${(100 - X.mitigate(100, a)).toFixed(0)}%`)],
       ['Crit multiple after', ...armors.map((a) => `${(X.mitigate(100 * X.R.CRIT_MULT, a) / X.mitigate(100, a)).toFixed(2)}×`)]],
      'Mitigation — flat then percentage, soft-capped so it never reaches immunity')
    + note(`<b>Armor never blunts a crit — it slightly sharpens it.</b> The flat term costs the larger
      hit proportionally less, so a ×${X.R.CRIT_MULT} crit lands as ×1.71 through Armor 120. That is why
      crit sits at step 3 and not at the end.`)
    + table(['Tier', 'Multiplier'], [['Normal', '×1.0'], ['Resistant', `×${X.R.RESIST_MULT}`],
      ['Vulnerable', `×${X.R.VULN_MULT}`], ['Immune', '**×0 — returns early, no status either**']],
      'The resist ladder')
    + table(['Stealth term', 'Size'], [
      ['Worn armor (plate + metal shield, weight 14)', `**${(X.R.ARMOR_NOISE * 14).toFixed(0)}**`],
      ['Class / race Stealth skill (best in game)', '6'],
      ['A torch (radius 4), run open', X.lightNoise(4).toFixed(2)],
      ['A Magic Lamp (radius 9), run open', X.lightNoise(9).toFixed(2)],
      ['The same lamp, dimmed to 2', X.lightNoise(2).toFixed(2)]],
      'Detection — worn weight has to dominate, and does. Light noise scales with the radius you chose to run.')
    + checks('Resolution'));
}

// -- Statblocks
{
  const depths = [1, 5, 11, 20, 26, 35, 41, 50];
  add('Statblocks', lead(
    `No creature carries a hand-authored statline. Identity is the roster row; every number is
     <code>mlvl</code> through an archetype multiplier — which is what lets a 476-creature bestiary be
     balanced by tuning fifteen constants.`)
    + table(['Depth', 'mlvl', 'HP', 'Dmg', 'Acc', 'Armor', 'Eva', 'Save'],
      depths.map((d) => { const m = M.mlvl(d), b = B.statblock(m);
        return [`dlvl ${d}`, m, b.hp, b.damage, b.accuracy, b.armor, b.evasion, b.save]; }),
      'The standard block, linear in mlvl — which the XP exponent depends on')
    + table(['Archetype', 'HP', 'Dmg', 'Armor', 'Eva', 'Pack', 'XP'],
      Object.entries(B.ARCHETYPES).map(([k, a]) => [k, `×${a.hp}`, `×${a.dmg}`, `×${a.armor}`,
        a.eva === 0 ? '**×0**' : `×${a.eva}`, a.pack[0] === a.pack[1] ? String(a.pack[0]) : a.pack.join('–'), `×${a.xp}`]),
      'Archetype multipliers — they compose by product')
    + table(['Stage', 'Class', 'clvl', 'Turns to kill', 'Turns to die', 'vs a pack of 4'],
      (() => {
        const out = [];
        for (const [d, gear, label] of [[2, M.GEAR.creation, 'dlvl 2 · band I'], [11, M.GEAR.mid, 'dlvl 11 · band II'],
          [26, M.GEAR.mid, 'dlvl 26 · band III'], [43, M.GEAR.deep, 'dlvl 43 · band IV']]) {
          const mlvl = M.mlvl(d), rows = M.descend('human', d);
          const clvl = d <= 1 ? 1 : rows[d - 2].clvl;
          for (const ck of ['warrior', 'mage']) {
            const stats = M.referenceStats(ck, 'human', gear, clvl), c = M.CLASSES[ck];
            const pools = M.pools(ck, 'human', clvl, stats, 'flat'), mob = B.statblock(mlvl);
            const kit = ck === 'warrior' ? ['2H sword', 'plate', 'metal'] : ['2H staff', 'cloth', null];
            const p = { scalingStat: stats[c.primary], gearAccuracy: 0, ilvl: mlvl,
              dexScore: stats.dex, perception: 0, target: mob, weapon: kit[0],
              evasion: X.evasion(stats.dex, ck, 0), armor: EQ.totalArmor(mlvl, kit[1], kit[2]) };
            const pd = B.playerDamagePerTurn(p), md = B.mobDamagePerTurn(mob, p);
            out.push([ck === 'warrior' ? label : '', ck, clvl, n1(mob.hp / pd), (pools.hp / md).toFixed(0),
              n1(pools.hp / (md * 4))]);
          }
        }
        return out;
      })(), 'Survivability — both directions, through the real pipeline')
    + note(`<b>A standard mob dies in 2.6–4.0 turns from Band I to Band IV</b> — a 1.5× spread across
      fifty floors. The pack column is where the danger actually lives.`)
    + checks('Statblocks'));
}

// -- The Balor
{
  const bl = B.statblock(30, ['boss']);
  const rows = [];
  for (const c of ['warrior', 'ranger', 'paladin', 'rogue', 'mage', 'priest']) {
    let res = null;
    for (let n = 0; n <= 12; n++) { const r = F.fight(c, { potions: n }); if (r.won) { res = r; break; } }
    const rot = Object.entries(res.used).filter(([k]) => k !== '(basic attack)')
      .sort((a, b) => b[1] - a[1]).slice(0, 3).map(([k, v]) => `${k} ×${v}`).join(', ');
    rows.push([c, res.turns, res.potionsUsed ? `**${res.potionsUsed}**` : '0',
      `${(100 * res.basicShare).toFixed(0)}%`, rot]);
  }
  add('The Balor', lead(
    `<b>${bl.hp} HP · ${bl.damage} damage · Armor ${bl.armor}</b> — a Demon, so <b>resistant to fire</b>
     and <b>vulnerable to radiant</b>. Played out turn by turn, each class running its own kit at clvl 30.
     The rule is ABILITIES.md's: tune the Balor to the kits, never the kits to the Balor.`)
    + table(['Class', 'Turns', 'Potions', 'Basic %', 'Rotation'], rows,
      'All six kits close it, at 12–27 turns against 2.6–4.0 for a standard mob')
    + note(`<b>The sorting, quantified.</b> Radiant doubled → the Paladin and Priest need at most one
      potion between them. Fire halved → the <b>Mage never casts its own element</b> and pays the most.
      Stealth openers denied → the Rogue's answer is the re-entry loop, not its openers.`)
    + note(`Deep HP and <em>below-average</em> damage reads backwards until you see who it must be
      survivable for: damage scaled to challenge a plated Warrior kills a Mage in six turns.
      <b>Length is a threat every class experiences the same way; burst is not.</b>`)
    + checks('The Balor'));
}

// -- Viewport
{
  add('Viewport', lead(
    `How many tiles fit is <b>division, not measurement</b> — and dividing it catches a conflict between
     integer-scale rendering, zoom-out-is-the-map, and a ${VP.V.CAP_W}×${VP.V.CAP_H} floor cap.`)
    + table(['Screen (logical px)', ...VP.V.LADDER.map((s) => `${s}×`)],
      Object.keys(VP.V.SCREENS).map((s) => [s, ...VP.V.LADDER.map((sc) => {
        const [c, r] = VP.visibleTiles(s, sc);
        const whole = c >= VP.V.CAP_W && r >= VP.V.CAP_H;
        return whole ? `**${c}×${r}**` : `${c}×${r}`;
      })]), `Tiles in the play area (${(100 * VP.V.PLAY_W).toFixed(0)}% × ${(100 * VP.V.PLAY_H).toFixed(0)}% of the viewport) — bold shows a whole floor`)
    + note(`<b>No integer upscale shows a whole floor</b>, so the map needs downscale rungs — and 0.5×
      is short everywhere and too narrow on a small phone. The map rung is <b>0.25×</b>, exact on a 16px
      tile. And <b>3× is not playable</b>: six rows of play area. The default is <b>2×</b>.`)
    + checks('Viewport'));
}

// -- Monster AI
{
  add('Monster AI', lead(
    `Three awareness states and one ordered decision list. Breaking contact buys about
     <b>${AI.A.AWARE_MEMORY + AI.A.SEARCH_PATIENCE} turns</b> before the floor forgets you.`)
    + table(['State', 'On its turn'],
      [['Dormant', `nothing, or an idle step at ${100 * AI.A.WANDER_CHANCE}% — rolls detection once per turn`],
       ['Hunting', 'knows where you are; runs the decision list'],
       ['Searching', `moves to your last known position, then wanders for ${AI.A.SEARCH_PATIENCE} turns`]],
      `Awareness — ${(100 * AI.spawnDormant(1)).toFixed(0)}% of a floor is dormant at dlvl 1, ${(100 * AI.spawnDormant(50)).toFixed(0)}% at dlvl 50`)
    + table(['#', 'Check', 'Action'],
      [['1', 'controlled', 'obey the status — feared flees, confused wanders'],
       ['2', `hp < ${100 * AI.A.FLEE_THRESHOLD}% and it flees at all`, 'retreat up the flow field'],
       ['3', 'a special is ready and applies', 'use it'],
       ['4', 'player in reach', 'attack'],
       ['5', 'can close', 'step along the flow field'],
       ['6', '—', 'hold']], 'The decision list — first match wins')
    + note(`<b>Only the Thief flees on damage</b>, and only <em>feared</em> makes anything else run.
      A monster fleeing at 20% health turns every won fight into a chase — several extra taps at the
      least interesting moment, on the smallest screen we target.`)
    + checks('Monster AI'));
}

// -- Equipment
{
  add('Equipment', lead(
    `The accuracy↔variance axis is a real trade, not a label: accuracy and damage spread run at a
     <b>−0.97 correlation</b> down the table.`)
    + table(['Slot', 'Scales', 'Damage', 'Avg', 'Acc', 'Spread', 'DPS', 'Range'],
      Object.entries(EQ.WEAPONS).map(([k, w]) => {
        const r = EQ.weaponRange(30, k);
        return [k, w.scales.toUpperCase(), r.join('–'), EQ.weaponAvgDamage(30, k).toFixed(0),
          (w.acc >= 0 ? '+' : '') + w.acc, `±${(100 * w.spread).toFixed(0)}%`,
          EQ.weaponDps(30, k).toFixed(1), w.range];
      }), 'Weapons at iLvl 30 — the crossbow hits hardest per shot and its reload keeps DPS near the bow')
    + table(['Family', 'Alone', '+Leather', '+Wooden', '+Metal', 'Weight', 'Mitigation'],
      Object.keys(EQ.ARMOR_FAMILIES).map((f) => [f, EQ.totalArmor(30, f).toFixed(1),
        ...['leather', 'wooden', 'metal'].map((s) => EQ.totalArmor(30, f, s).toFixed(1)),
        EQ.wornWeight(f, 'metal'),
        `${(100 * (1 - X.mitigate(100, EQ.totalArmor(30, f, 'metal')) / 100)).toFixed(0)}%`]),
      'Armor at iLvl 30 — endgame plate mitigates 40%, never approaching immunity')
    + table(['Arrow', 'Damage', 'Modifier'],
      Object.entries(EQ.ARROWS).map(([k, a]) => [k,
        `×${a.dmg.toFixed(2)} → ${Math.round(EQ.weaponAvgDamage(30, 'bow') * a.dmg)}`, a.note]),
      'Arrows — every one trades against Broadhead rather than adding to it')
    + note(`The armor choice is worth <b>26 points of Stealth</b> against a 15-point mitigation spread,
      which is what makes "the main difference between heavy and light armor is Stealth" true rather
      than merely asserted.`)
    + checks('Equipment'));
}

// -- Loot
{
  const sim = T.simulateDescent();
  add('Loot', lead(
    `Quality shifts richer with depth; Legendary and Unique are depth-<em>gated</em> rather than merely
     rare, because a rule enforced by a small probability is not enforced.`)
    + table(['Depth', ...T.ORDER], [1, 10, 11, 20, 30, 43].map((d) => {
      const ch = T.qualityChances(d);
      return [`dlvl ${d}`, ...T.ORDER.map((q) => ch[q] === 0 ? '—' : `${(100 * ch[q]).toFixed(1)}%`)];
    }), 'Quality chances on an ordinary floor drop')
    + table(['Depth', 'Primary', 'Secondary', 'Rare+ / floor'],
      sim.rows.filter((r) => [1, 5, 11, 20, 26, 35, 43].includes(r.depth))
        .map((r) => [`dlvl ${r.depth}`, [11, 43].includes(r.depth) ? `**+${r.primary}**` : `+${r.primary}`,
          `+${r.secondary}`, r.richPlus]),
      'Closing the loop — what a reference descent actually accumulates')
    + note(`Those two bold figures are what every pool, ordering and survivability number in the bible
      is computed against. They are <b>derived rather than assumed</b>, which is the difference between
      numbers that are consistent and numbers that look consistent.`)
    + table(['Quality', ...T.ORDER], [['ID on drop', ...T.ORDER.map((q) => `${(100 * T.idOnDrop(q)).toFixed(0)}%`)]],
      'Identification on drop — the loop bites where quality is')
    + checks('Loot'));
}

// -- Abilities
{
  const thin = Object.keys(AA.KITS).map((ck) => {
    let worst = null;
    for (const r of AA.KITS[ck]) {
      const res = AA.resolve(ck, r[0]);
      if (res.isPassive) continue;
      if (!worst || res.uses < worst.uses) worst = { ...res, slot: r[0] };
    }
    return [ck, `${worst.name} (clvl ${worst.slot})`, worst.uses, AA.resolve(ck, worst.slot, 30).uses];
  });
  add('Abilities', lead(
    `Ninety rows from <b>tiers</b>, not 360 hand-authored numbers. Cost is a fraction of the class's
     <em>nominal</em> pool — its own <code>/lvl</code> growth, excluding the stat term — so the same tier
     is a different number per class, and <b>gear buys casts</b>.`)
    + table(['Tier', 'Fraction', 'Warrior MP', 'Mage MP', 'Warrior SP', 'Rogue SP'],
      ['light', 'medium', 'heavy', 'channel'].map((t) => [t, AA.AB.COST[t],
        ...[['warrior', 'mp'], ['mage', 'mp'], ['warrior', 'sp'], ['rogue', 'sp']]
          .map(([ck, p]) => AA.cost(t, ck, p, 30))]),
      'Cost at clvl 30 — a flat table priced for a caster left the Warrior unable to cast its capstone')
    + table(['Axis', 'Tiers'],
      [['Damage', `light ${AA.AB.DMG.light}× · aoe ${AA.AB.DMG.aoe}× · standard ${AA.AB.DMG.standard}× · heavy ${AA.AB.DMG.heavy}× · burst ${AA.AB.DMG.burst}× of a basic attack`],
       ['DoT tick', `${AA.AB.DOT_TICK}× of a basic attack per turn, for the row's duration`],
       ['Cooldown', `short ${AA.AB.CD.short} · med ${AA.AB.CD.med} · long ${AA.AB.CD.long} turns`],
       ['Duration', `brief ${AA.AB.DUR.brief} · short ${AA.AB.DUR.short} · med ${AA.AB.DUR.med} · long ${AA.AB.DUR.long} turns`],
       ['Heal', `light ${AA.AB.HEAL.light} · medium ${AA.AB.HEAL.medium} · large ${AA.AB.HEAL.large} of max Health`]],
      'The other four axes')
    + note(`<code>standard</code> is <b>1.3× and not 1.0×</b>, and that floor holds up the whole table:
      a basic attack is <em>free</em>, so a row priced at a swing is worth nothing. At 1.0 the Balor
      scoring showed the Mage and Rogue auto-attacking for 90–100% of the fight.`)
    + table(['Class', 'Thinnest row', 'Uses when granted', 'At clvl 30'], thin,
      'Every ability must be affordable at the level it is granted — the assertion this model exists for')
    + checks('Abilities'));
}

// -- Economy
{
  add('Economy', lead(
    `CHR is creation-only and no ordinary gear touches it, so its entire value is this spread plus the
     Black Market gate. STATS.md flags it as a dump-stat risk — which is now measurable.`)
    + table(['CHR', 'Mod', 'Buy', 'Sell', 'Spread', 'Starting gold'],
      [6, 9, 15, 24, 31].map((s) => { const m = s;
        return [s, m >= 0 ? `+${m}` : m, `${(100 * EC.buyMult(m)).toFixed(0)}%`,
          `${(100 * EC.sellMult(m)).toFixed(0)}%`, `${(EC.buyMult(m) / EC.sellMult(m)).toFixed(2)}×`,
          EC.startingGold(m)]; }),
      'The CHR spread — low CHR pays over list price, so being bad at this costs you')
    + table(['Quality', 'Value', 'Buy', 'Sell', 'Forge re-roll'],
      T.ORDER.map((q) => [q, EC.itemValue(30, q), EC.buyPrice(30, q, 0), EC.sellPrice(30, q, 0), EC.forgeFee(30, q)]),
      'Prices at iLvl 30, CHR 15')
    + ((w) => note(`<b>The dump-stat watch, answered.</b> A full descent's selling earns
      ${w.low.toLocaleString()}g at CHR ${w.lowChr} and ${w.high.toLocaleString()}g at CHR ${w.highChr}
      — a ${w.edge.toLocaleString()}g edge on selling alone, worth
      ${w.purchases.toFixed(1)} deep Epic purchases.`))(EC.dumpStatWatch(43))
    + table(['Clock', 'Value'],
      [['Hunger — turns per ration', EC.EC.HUNGER_TURNS_PER_RATION],
       ['Darkness', `Perception −${EC.EC.DARK_PERCEP_PENALTY}, accuracy −${EC.EC.DARK_ACC_PENALTY}`]],
      'The clocks — Hardcore and Graybeard only')
    + table(['Light source', 'Radius cap', 'Turns at cap', 'Turns at radius 4', 'Stealth cost at cap'],
      Object.keys(EC.EC.LIGHT).map((s) => {
        const tc = EC.burnTurns(s), t4 = EC.burnTurns(s, 4);
        return [s, EC.EC.LIGHT[s].cap, tc === Infinity ? 'never' : tc, t4 === Infinity ? 'never' : t4,
          X.lightNoise(EC.EC.LIGHT[s].cap).toFixed(2)];
      }),
      'The light dial — you choose the radius, and both costs scale with it. Dim a lantern t5 to a torch’s radius and it makes the same noise for five times the fuel.')
    + checks('Economy'));
}

// -- Roster budgets
{
  const STATS = ['str', 'dex', 'con', 'int', 'wis', 'chr'];
  const BUDGET = { warrior: [4, 4, 2, 2], paladin: [3, 5, 1, 3], rogue: [5, 1, 5, 1],
    ranger: [3, 2, 3, 4], mage: [5, 1, 2, 4], priest: [2, 4, 1, 5] };
  add('Roster budgets', lead(
    `Every budget RACES-CLASSES.md states as a rule is asserted here. A budget stated in prose and never
     verified is one that drifts on the next edit — and these are the numbers most likely to be edited
     casually.`)
    + table(['Race', ...STATS.map((s) => s.toUpperCase()), 'Σ', 'HP/lvl', 'Stealth', 'Percep'],
      Object.entries(M.RACES).map(([rk, r]) => [rk, ...STATS.map((s) => r[s] >= 0 ? `+${r[s]}` : String(r[s])),
        `**${STATS.reduce((a, s) => a + r[s], 0)}**`,
        `${r.hpMult >= 0 ? '+' : ''}${(r.hpMult * 100).toFixed(0)}%`, r.stealth, r.percep]),
      'Race — stat mods sum to zero, HP/lvl spread capped at ±15% of the class rate')
    + table(['Class', 'Damage', 'Defense', 'Mobility', 'Utility', 'Σ', 'Evasion'],
      Object.entries(BUDGET).map(([ck, a]) => [ck, ...a, `**${a.reduce((x, y) => x + y, 0)}**`,
        (X.R.EVA_PER_MOBILITY * (a[2] - 3) >= 0 ? '+' : '') + X.R.EVA_PER_MOBILITY * (a[2] - 3)]),
      'Class role budget — Σ = 12, and the Mobility axis is where classEvasion comes from')
    + note(`<code>classEvasion</code> is the Mobility axis re-read as <code>(mobility − 3) × 2</code>.
      It costs the roster no new authoring and cannot drift from the budget it is read out of.`)
    + checks('Roster budgets'));
}

// ─── Page ────────────────────────────────────────────────────────────────────────────────────────

const CSS = `
:root{
  --ground:#e9eee3; --surface:#f6f8f2; --sunken:#dfe6d8;
  --ink:#140c1c; --muted:#5c5a52; --faint:#8a8b80;
  --accent:#864d30; --rule:#cdd4c6; --ok:#3f6b34; --no:#a3341f;
  --mono:ui-monospace,"SF Mono","Cascadia Mono","Roboto Mono",Menlo,Consolas,monospace;
  --sans:ui-sans-serif,system-ui,"Segoe UI",Helvetica,Arial,sans-serif;
}
@media (prefers-color-scheme:dark){
  :root:not([data-theme="light"]){
    --ground:#140c1c; --surface:#1c1526; --sunken:#241b30;
    --ink:#dfefd7; --muted:#8696a2; --faint:#6b6a78;
    --accent:#d37d2c; --rule:#3a2f42; --ok:#7fb069; --no:#e07a5f;
  }
}
:root[data-theme="dark"]{
  --ground:#140c1c; --surface:#1c1526; --sunken:#241b30;
  --ink:#dfefd7; --muted:#8696a2; --faint:#6b6a78;
  --accent:#d37d2c; --rule:#3a2f42; --ok:#7fb069; --no:#e07a5f;
}
*{box-sizing:border-box}
body{background:var(--ground); color:var(--ink); font-family:var(--sans);
  font-size:15px; line-height:1.55; margin:0; padding:0 20px 96px; -webkit-font-smoothing:antialiased}
.wrap{max-width:1180px; margin:0 auto}
code{font-family:var(--mono); font-size:.86em; background:var(--sunken); padding:.1em .35em; border-radius:3px}
h1,h2,h3,h4{text-wrap:balance; margin:0}
header.top{padding:52px 0 24px}
.eyebrow{font-family:var(--mono); font-size:11px; letter-spacing:.16em;
  text-transform:uppercase; color:var(--accent); margin:0 0 14px}
h1{font-size:clamp(28px,4vw,40px); font-weight:650; letter-spacing:-.02em; line-height:1.1}
.lede{color:var(--muted); max-width:70ch; margin:14px 0 0; font-size:16px}
.stats{display:flex; flex-wrap:wrap; gap:28px; margin:26px 0 0}
.stats div{display:flex; flex-direction:column; gap:2px}
.stats b{font-family:var(--mono); font-size:22px; font-weight:600; font-variant-numeric:tabular-nums}
.stats span{font-size:11px; letter-spacing:.08em; text-transform:uppercase; color:var(--faint)}
.stats b.good{color:var(--ok)} .stats b.bad{color:var(--no)}
nav{position:sticky; top:0; z-index:5; background:var(--ground); border-bottom:1px solid var(--rule);
  display:flex; flex-wrap:wrap; gap:2px; padding:8px 0; margin:18px 0 0}
nav button{font:inherit; font-size:13px; color:var(--muted); background:none; border:0;
  padding:7px 12px; border-radius:6px; cursor:pointer}
nav button:hover{background:var(--sunken); color:var(--ink)}
nav button[aria-selected="true"]{background:var(--accent); color:var(--surface)}
section{padding:34px 0 8px}
section > h2{font-size:24px; font-weight:640; letter-spacing:-.01em; margin:0 0 4px}
.lead{color:var(--muted); max-width:76ch; margin:10px 0 22px}
.note{background:var(--surface); border-left:3px solid var(--accent); padding:12px 16px;
  margin:18px 0; max-width:82ch; color:var(--muted); font-size:14.5px}
.note b{color:var(--ink)}
figure.tbl{margin:0 0 26px; overflow-x:auto}
figcaption{font-size:12px; letter-spacing:.03em; color:var(--faint); margin:0 0 8px}
table{border-collapse:collapse; font-size:13.5px; font-variant-numeric:tabular-nums; min-width:100%}
th,td{text-align:left; padding:6px 14px 6px 0; border-bottom:1px solid var(--rule); white-space:nowrap}
th{font-size:11px; letter-spacing:.07em; text-transform:uppercase; color:var(--faint); font-weight:600}
td.em,th.em{font-weight:650; color:var(--accent)}
tbody tr:hover{background:var(--surface)}
.checks{background:var(--surface); border:1px solid var(--rule); border-radius:8px; padding:14px 18px; margin:26px 0 0}
.checks.has-fail{border-color:var(--no)}
.checks h4{font-size:12px; letter-spacing:.07em; text-transform:uppercase; color:var(--faint); font-weight:600; margin:0 0 10px}
.checks h4 b{color:var(--no)}
.checks ul{list-style:none; margin:0; padding:0; columns:2; column-gap:32px}
.checks li{font-size:13px; margin:0 0 5px; break-inside:avoid; color:var(--muted); padding-left:20px; text-indent:-20px}
.checks li span{display:inline-block; width:20px; text-indent:0; font-weight:700}
.checks li.ok span{color:var(--ok)} .checks li.no span{color:var(--no)}
.checks li.no{color:var(--no)}
.checks li em{color:var(--faint); font-style:normal; font-size:12px}
.checks li em:before{content:" — "}
footer{margin:60px 0 0; padding:22px 0 0; border-top:1px solid var(--rule); color:var(--faint); font-size:13px; max-width:80ch}
@media (max-width:760px){ .checks ul{columns:1} }
`;

const html = `<!doctype html>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Neomoria — Balance Review</title>
<style>${CSS}</style>
<div class="wrap">
<header class="top">
  <p class="eyebrow">Neomoria · generated by tools/balance/page.js</p>
  <h1>Balance Review</h1>
  <p class="lede">Every number the design has committed to, on one page — with the assertions that hold
  it. This renders the harness, and the harness is a <em>second implementation</em> of the design docs:
  where they disagree the doc is right, except where this is what proved the doc wrong. Every constant
  here is provisional (<code>†</code> in the docs) — the formulas are the decision, the constants are
  scaffolding.</p>
  <div class="stats">
    <div><b>${results.length}</b><span>assertions</span></div>
    <div><b class="${failures ? 'bad' : 'good'}">${failures}</b><span>failing</span></div>
    <div><b>${SECTIONS.length}</b><span>sections</span></div>
    <div><b>90</b><span>ability rows</span></div>
    <div><b>50</b><span>floors modelled</span></div>
  </div>
</header>
<nav role="tablist">${SECTIONS.map((s, i) =>
  `<button role="tab" data-tab="${s.id}" aria-selected="${i === 0}">${esc(s.title)}</button>`).join('')}</nav>
${SECTIONS.map((s, i) => `<section id="tab-${s.id}" role="tabpanel"${i ? ' hidden' : ''}>
<h2>${esc(s.title)}</h2>${s.body}</section>`).join('\n')}
<footer>Regenerate with <code>node tools/balance/page.js</code>. The assertions are recorded by
<code>tools/balance/reports.js</code> as it runs, so this page and <code>node tools/balance/reports.js</code>
can never disagree. Like <code>dawnlike/review.html</code>, this file is a throwaway viewer and is not
committed — the emitter is.</footer>
</div>
<script>
(function(){
  var tabs = [].slice.call(document.querySelectorAll('nav button'));
  tabs.forEach(function(b){
    b.addEventListener('click', function(){
      tabs.forEach(function(o){ o.setAttribute('aria-selected', o === b); });
      document.querySelectorAll('section[role=tabpanel]').forEach(function(p){
        p.hidden = p.id !== 'tab-' + b.dataset.tab;
      });
      window.scrollTo(0, 0);
    });
  });
})();
</script>`;

const out = path.join(__dirname, '..', 'balance.html');
fs.writeFileSync(out, html);
console.log(`wrote ${Math.round(html.length / 1024)} KB — ${results.length} assertions, ${failures} failing, ${SECTIONS.length} sections`);
console.log('open: file:///' + out.replace(/\\/g, '/'));
