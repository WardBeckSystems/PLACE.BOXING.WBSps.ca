/*! Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca). */
/**
 * BOXING (SPORTS ▸ BOXING): a raised ring in the middle of an arena, with ropes and corner posts, ringside tables
 * around it, and the crowd that rises all around. The listener is in the middle of the ring (the ear of the referee)
 * and faces the far side.
 *
 *   where a position stands   Panned as in the ARENA, around the listener. The distance is how LATE (14 m around to
 *                             the back rows at 343 m/s, at most about 40 milliseconds; shown while it moves) and how much of the
 *                             arena (a long reverb, more in the back rows) it is heard.
 *   how tall it stands        How loud (flat = OFF … +10 decibels). In the ring, it stands on the canvas.
 *
 * Home positions: the two boxers, the two corners, ringside, then the crowd around the arena.
 * The TAP mixes (SUB MODULE - ENGINE.PLACE.WBSps.ca/rust/venues, /api/boxing) to wbs-boxing-mix. The rack, the faces and the hand are
 * the venue kit (src/modules/venue, with sport.ts, the common part of the sports). This file is the place.
 *
 * Why: the user asked for it (user, 2026-12-08: "a gaggle of sports venues").
 *
 * Why a separate file: each place is its own module repository. Used by: src/app.ts (BoxingView).
 */

import { PlaceView } from '../../../../src/modules/venue/view';
import type { Draw, V3 } from '../../../../src/modules/venue/set';
import { sport, rectangle, oval, line, listener, stands, type Size } from '../../../../src/modules/venue/sport';

/** The size of the place: drawing half sizes, centre and real metres. */
const SIZE: Size = { halfAcross: 8, halfAhead: 8, centreAhead: 10, real: [14, 14] };
/** The ring: 6.1 m square inside the posts, the canvas 1.2 m up (drawing metres, 14 m = 8). */
const SCALE = SIZE.halfAcross / 14, HALF_RING = 3.05 * SCALE * 1.25, UP = 0.45;
/** Tells if world point (across, depth) is in the ring. */
const inRing = (worldAcross: number, worldDepth: number) => Math.abs(worldAcross) < HALF_RING && Math.abs(worldDepth - SIZE.centreAhead) < HALF_RING;
/** Gives position `slot` of `count` on a ring of radius `radius`, turned by `turn`. Why: the home positions. */
const ring = (slot: number, count: number, radius: number, turn: number): [number, number] => {
  const angle = (slot / count + turn) * Math.PI * 2;
  return [radius * Math.sin(angle), radius * Math.cos(angle)];
};

/** The BOXING place. Why: the venue kit draws and pans from it. */
export const BOXING = sport(SIZE, {
  key: 'boxing', name: 'BOXING', cameraHeight: 9, cameraDepth: 6, hmax: 2.8, radius: 0.32,
  fit: [[-SIZE.halfAcross * 1.3, 0, SIZE.centreAhead], [SIZE.halfAcross * 1.3, 0, SIZE.centreAhead], [0, 5, SIZE.centreAhead + SIZE.halfAhead * 1.35], [0, 0, SIZE.centreAhead - SIZE.halfAhead * 1.25]],
  home: (positionIndex) => (positionIndex < 2 ? ring(positionIndex, 2, 0.08, 0.25) : positionIndex < 4 ? ring(positionIndex - 2, 2, 0.2, 0.125) : positionIndex < 8 ? ring(positionIndex - 4, 4, 0.38, 0.125) : ring(positionIndex - 8, 8, 0.82, 1 / 16)),
  ground: (worldAcross, worldDepth) => (inRing(worldAcross, worldDepth) ? UP : 0),
  drawFloor: (draw: Draw) => {
    const { polygon: polygon, colours: colours } = draw;
    // The crowd that rises all around, the arena floor, the ringside tables.
    stands(draw, SIZE, 1.02, 1.5, 6, 0.6);
    polygon(oval(SIZE, 1.02, 0), colours.floor);
    for (const [centreAcross, centreDepth, width, depth] of [[0, SIZE.centreAhead + HALF_RING + 1.2, 2 * HALF_RING, 0.5], [0, SIZE.centreAhead - HALF_RING - 1.2, 2 * HALF_RING, 0.5], [-HALF_RING - 1.2, SIZE.centreAhead, 0.5, 2 * HALF_RING], [HALF_RING + 1.2, SIZE.centreAhead, 0.5, 2 * HALF_RING]]) {
      polygon(rectangle(centreAcross, centreDepth, width, depth, 0.5), colours.board, colours.edge);
    }
    // The ring: its skirt, the canvas, the corner posts (red, blue and the neutrals), three ropes.
    const skirt = HALF_RING + 0.25;
    polygon([[-skirt, 0, SIZE.centreAhead - skirt], [skirt, 0, SIZE.centreAhead - skirt], [skirt, UP, SIZE.centreAhead - skirt], [-skirt, UP, SIZE.centreAhead - skirt]], '#1a1a1a');
    polygon(rectangle(0, SIZE.centreAhead, 2 * skirt, 2 * skirt, UP), '#d9d3c5', '#999');
    polygon(rectangle(0, SIZE.centreAhead, 2 * HALF_RING * 0.45, 2 * HALF_RING * 0.45, UP + 0.001), 'rgba(160,30,40,0.25)');
    const posts: [number, number, string][] = [[-HALF_RING, HALF_RING, '#c8102e'], [HALF_RING, -HALF_RING, '#1d4fbf'], [HALF_RING, HALF_RING, '#eee'], [-HALF_RING, -HALF_RING, '#eee']];
    for (const [postAcross, postDepth, colour] of posts) line(draw, [[postAcross, UP, SIZE.centreAhead + postDepth], [postAcross, UP + 1.3, SIZE.centreAhead + postDepth]], colour, 4);
    const corners: V3[] = [[-HALF_RING, 0, SIZE.centreAhead + HALF_RING], [HALF_RING, 0, SIZE.centreAhead + HALF_RING], [HALF_RING, 0, SIZE.centreAhead - HALF_RING], [-HALF_RING, 0, SIZE.centreAhead - HALF_RING]];
    ['#c8102e', '#eeeeee', '#1d4fbf'].forEach((colour, ropeIndex) => {
      const height = UP + 0.4 + 0.4 * ropeIndex;
      line(draw, corners.map(([cornerAcross, , cornerDepth]) => [cornerAcross, height, cornerDepth] as V3), colour, 1.4, true);
    });
    listener(draw, 0, SIZE.centreAhead, SIZE.centreAhead + SIZE.halfAhead * 1.05, UP);
  },
}, 1.15, 5);

/** The BOXING view: the venue kit with this place. Why: src/app.ts builds it. */
export class BoxingView extends PlaceView {
  constructor(element: HTMLElement) {
    super(element, BOXING, 'M456 BOXING: the ring in the arena, the listener in the middle of the ring. The angle round it is where it is heard from, how far away how late and how much of the arena, how tall how loud. Drag a column to move it, drag its top (or the wheel) for its level');
  }
}
