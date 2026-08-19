#!/usr/bin/env node
'use strict';
/*
 * viewport.js — the screen arithmetic behind TECH.md's rendering model.
 *
 * "Measure it on a real phone" is true of frame rate and load time. It is NOT true of how many tiles
 * fit on a screen, which is division — and dividing it turns out to catch a conflict between three
 * separately-reasonable decisions: integer-scale rendering, zoom-out-as-the-map, and a 96x64 floor cap.
 */

const V = {
  TILE: 16,
  // Reference landscape viewports, in CSS logical pixels. The small one is the constraint.
  SCREENS: {
    'small phone (667x375)': [667, 375],
    'typical phone (844x390)': [844, 390],
    'large phone (932x430)': [932, 430],
  },
  // The HUD is persistent and the thumb clusters sit in the bottom corners (UI.md Layout), so the
  // play area is not the whole viewport.
  PLAY_W: 0.98, PLAY_H: 0.78,
  // Floor cap — GENERATION.md Stage 2.
  CAP_W: 96, CAP_H: 64,
  // The scale ladder. Ratios, not just multipliers: a 1:2 or 1:4 DOWNSCALE is exact on a power-of-two
  // tile, so it is every bit as crisp as an integer upscale and is what lets zoom-out reach a map.
  LADDER: [0.25, 0.5, 1, 2, 3, 4],
  MIN_PLAY_TILES: [12, 7],     // the least you can play on: you must see a room and its exits
};

const tilePx = (scale) => V.TILE * scale;

/** How many tiles the play area shows at a given scale on a given screen. */
function visibleTiles(screen, scale) {
  const [w, h] = V.SCREENS[screen];
  const t = tilePx(scale);
  return [Math.floor((w * V.PLAY_W) / t), Math.floor((h * V.PLAY_H) / t)];
}

/** Does this scale show an entire cap-sized floor — i.e. does it work as the map? */
function showsWholeFloor(screen, scale) {
  const [cols, rows] = visibleTiles(screen, scale);
  return cols >= V.CAP_W && rows >= V.CAP_H;
}

/** Is this scale playable — enough tiles to see a room and where its exits go? */
function isPlayable(screen, scale) {
  const [cols, rows] = visibleTiles(screen, scale);
  return cols >= V.MIN_PLAY_TILES[0] && rows >= V.MIN_PLAY_TILES[1];
}

/** The smallest ladder rung that shows a whole floor on the given screen, or null. */
const mapRung = (screen) => V.LADDER.find((s) => showsWholeFloor(screen, s)) ?? null;

/** The largest ladder rung that is still playable — the most zoomed-in usable view. */
const maxPlayable = (screen) => [...V.LADDER].reverse().find((s) => isPlayable(screen, s)) ?? null;

module.exports = { V, tilePx, visibleTiles, showsWholeFloor, isPlayable, mapRung, maxPlayable };
