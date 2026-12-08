import { Path, Shape } from "three";

/**
 * Outlines of the digits 4 and 0, drawn in code so the scene needs no font file.
 * Each outline is one unit tall. `digitWidth` gives the width of each in the same units.
 */

export const DIGIT_WIDTH = { "4": 0.72, "0": 0.72 } as const;

/** A blocky 4 with a triangular counter. Origin at the bottom left. */
export function fourShape(): Shape {
  const s = new Shape();
  s.moveTo(0.42, 1.0);
  s.lineTo(0.0, 0.34);
  s.lineTo(0.0, 0.2);
  s.lineTo(0.42, 0.2);
  s.lineTo(0.42, 0.0);
  s.lineTo(0.6, 0.0);
  s.lineTo(0.6, 0.2);
  s.lineTo(0.72, 0.2);
  s.lineTo(0.72, 0.36);
  s.lineTo(0.6, 0.36);
  s.lineTo(0.6, 1.0);
  s.closePath();
  const hole = new Path();
  hole.moveTo(0.42, 0.8);
  hole.lineTo(0.14, 0.36);
  hole.lineTo(0.42, 0.36);
  hole.closePath();
  s.holes.push(hole);
  return s;
}

/** An oval 0 with an oval counter. Origin at the bottom left. */
export function zeroShape(): Shape {
  const s = new Shape();
  s.absellipse(0.36, 0.5, 0.36, 0.5, 0, Math.PI * 2, false, 0);
  const hole = new Path();
  hole.absellipse(0.36, 0.5, 0.17, 0.31, 0, Math.PI * 2, true, 0);
  s.holes.push(hole);
  return s;
}
