/*! Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca). */
/**
 * BOXING (SPORTS ▸ BOXING): a raised ring in the middle of an arena, with ropes and corner posts, ringside tables
 * around it, and the crowd that rises all around. The listener is in the middle of the ring (the ear of the referee)
 * and faces the far side.
 *
 *   where a position stands   Panned as in the ARENA, around the listener. The distance is how LATE (14 m around to
 *                             the back rows at 343 m/s, max. approx. 40 ms; shown while it moves) and how much of the
 *                             arena (a long reverb, more in the back rows) it is heard.
 *   how tall it stands        How loud (flat = OFF … +10 dB). In the ring, it stands on the canvas.
 *
 * Home positions: the two boxers, the two corners, ringside, then the crowd around the arena.
 * The TAP mixes (PLACE.STAGE.WBSps.ca/rust/venues, /api/boxing) to wbs-boxing-mix. The rack, the faces and the hand are
 * the venue kit (src/modules/venue, with sport.ts, the common part of the sports). This file is the place.
 *
 * Why: the user asked for it (user, 2026-12-08: "a gaggle of sports venues").
 *
 * Why a separate file: each place is its own module repo. Used by: src/app.ts (BoxingView).
 */

import { PlaceView } from '../../../../src/modules/venue/view';
import type { Draw, V3 } from '../../../../src/modules/venue/set';
import { sport, rect, oval, line, listener, stands, type Size } from '../../../../src/modules/venue/sport';

/** The size of the place: drawing half sizes, centre and real metres. */
const S: Size = { A: 8, B: 8, ZC: 10, real: [14, 14] };
/** The ring: 6.1 m square inside the posts, the canvas 1.2 m up (drawing metres, 14 m = 8). */
const K = S.A / 14, H = 3.05 * K * 1.25, UP = 0.45;
/** Tells if world point (X, Z) is in the ring. */
const inRing = (X: number, Z: number) => Math.abs(X) < H && Math.abs(Z - S.ZC) < H;
/** Gives position `n` of `count` on a ring of radius `r`, turned by `turn`. Why: the home positions. */
const ring = (n: number, count: number, r: number, turn: number): [number, number] => {
  const a = (n / count + turn) * Math.PI * 2;
  return [r * Math.sin(a), r * Math.cos(a)];
};

/** The BOXING place. Why: the venue kit draws and pans from it. */
export const BOXING = sport(S, {
  key: 'boxing', name: 'BOXING', camY: 9, z0: 6, hmax: 2.8, r: 0.32,
  fit: [[-S.A * 1.3, 0, S.ZC], [S.A * 1.3, 0, S.ZC], [0, 5, S.ZC + S.B * 1.35], [0, 0, S.ZC - S.B * 1.25]],
  home: (k) => (k < 2 ? ring(k, 2, 0.08, 0.25) : k < 4 ? ring(k - 2, 2, 0.2, 0.125) : k < 8 ? ring(k - 4, 4, 0.38, 0.125) : ring(k - 8, 8, 0.82, 1 / 16)),
  ground: (X, Z) => (inRing(X, Z) ? UP : 0),
  drawFloor: (d: Draw) => {
    const { poly, c } = d;
    // The crowd that rises all around, the arena floor, the ringside tables.
    stands(d, S, 1.02, 1.5, 6, 0.6);
    poly(oval(S, 1.02, 0), c.floor);
    for (const [x, z, w, dd] of [[0, S.ZC + H + 1.2, 2 * H, 0.5], [0, S.ZC - H - 1.2, 2 * H, 0.5], [-H - 1.2, S.ZC, 0.5, 2 * H], [H + 1.2, S.ZC, 0.5, 2 * H]]) {
      poly(rect(x, z, w, dd, 0.5), c.board, c.edge);
    }
    // The ring: its skirt, the canvas, the corner posts (red, blue and the neutrals), three ropes.
    const E = H + 0.25;
    poly([[-E, 0, S.ZC - E], [E, 0, S.ZC - E], [E, UP, S.ZC - E], [-E, UP, S.ZC - E]], '#1a1a1a');
    poly(rect(0, S.ZC, 2 * E, 2 * E, UP), '#d9d3c5', '#999');
    poly(rect(0, S.ZC, 2 * H * 0.45, 2 * H * 0.45, UP + 0.001), 'rgba(160,30,40,0.25)');
    const post: [number, number, string][] = [[-H, H, '#c8102e'], [H, -H, '#1d4fbf'], [H, H, '#eee'], [-H, -H, '#eee']];
    for (const [x, z, col] of post) line(d, [[x, UP, S.ZC + z], [x, UP + 1.3, S.ZC + z]], col, 4);
    const corners: V3[] = [[-H, 0, S.ZC + H], [H, 0, S.ZC + H], [H, 0, S.ZC - H], [-H, 0, S.ZC - H]];
    ['#c8102e', '#eeeeee', '#1d4fbf'].forEach((col, i) => {
      const y = UP + 0.4 + 0.4 * i;
      line(d, corners.map(([x, , z]) => [x, y, z] as V3), col, 1.4, true);
    });
    listener(d, 0, S.ZC, S.ZC + S.B * 1.05, UP);
  },
}, 1.15, 5);

/** The BOXING view: the venue kit with this place. Why: src/app.ts builds it. */
export class BoxingView extends PlaceView {
  constructor(el: HTMLElement) {
    super(el, BOXING, 'M456 BOXING: the ring in the arena, the listener in the middle of the ring. The angle round it is where it is heard from, how far away how late and how much of the arena, how tall how loud. Drag a column to move it, drag its top (or the wheel) for its level');
  }
}
