/**
 * Tiny water and floating-body simulation for the 404 page backdrop.
 *
 * Pure TypeScript with no DOM and no three.js, so it is cheap to test and the
 * three.js scene can stay a thin renderer. Everything is in normalised units:
 * the surface is a row of columns across the screen (u runs 0 to 1) and heights
 * are fractions of the scene height.
 */

export interface WaterSim {
  /** Number of columns across the scene. */
  readonly n: number;
  /** Height of each column above the rest level. */
  readonly h: Float32Array;
  /** Vertical speed of each column. */
  readonly v: Float32Array;
  /** Whole-tank tilt (a slow side to side slosh), height at the right edge. */
  tilt: number;
  tiltVelocity: number;
}

export function createWaterSim(columns: number): WaterSim {
  return {
    n: columns,
    h: new Float32Array(columns),
    v: new Float32Array(columns),
    tilt: 0,
    tiltVelocity: 0,
  };
}

/** Fixed simulation step. The renderer accumulates real time into whole steps. */
export const SIM_STEP = 1 / 60;

const SPREAD = 0.22; // how fast a ripple travels, per step (must stay under 0.5)
const REST_PULL = 0.0015; // gentle pull back to a flat surface
const DAMPING = 0.012; // how fast ripples die away
const TILT_OMEGA = 2.6; // slosh frequency, radians per second
const TILT_DAMPING = 0.9; // slosh damping ratio times two
/** Highest a column may rise, so waves never climb over the page text. */
export const MAX_HEIGHT = 0.1;

export function stepWater(sim: WaterSim, steps = 1): void {
  const { n, h, v } = sim;
  for (let s = 0; s < steps; s++) {
    let meanV = 0;
    for (let i = 0; i < n; i++) {
      const left = h[i > 0 ? i - 1 : i]!;
      const right = h[i < n - 1 ? i + 1 : i]!;
      const next = (v[i]! + (left + right - 2 * h[i]!) * SPREAD - h[i]! * REST_PULL) * (1 - DAMPING);
      v[i] = next;
      meanV += next;
    }
    // Water is not created or destroyed: keep the average level at rest.
    meanV /= n;
    let meanH = 0;
    for (let i = 0; i < n; i++) {
      const next = h[i]! + (v[i]! - meanV);
      h[i] = next;
      meanH += next;
    }
    meanH /= n;
    for (let i = 0; i < n; i++) {
      h[i] = Math.max(-MAX_HEIGHT, Math.min(MAX_HEIGHT, h[i]! - meanH));
    }
    // The tilt is a damped spring, so a shake makes it swing back and forth.
    sim.tiltVelocity +=
      (-TILT_OMEGA * TILT_OMEGA * sim.tilt - TILT_DAMPING * TILT_OMEGA * sim.tiltVelocity) *
      SIM_STEP;
    sim.tilt += sim.tiltVelocity * SIM_STEP;
  }
}

/** Push the surface down (positive strength) or up (negative) around u. */
export function splash(sim: WaterSim, u: number, strength: number, radius = 0.035): void {
  const centre = u * (sim.n - 1);
  const reach = Math.max(1, radius * sim.n);
  const from = Math.max(0, Math.floor(centre - reach * 2));
  const to = Math.min(sim.n - 1, Math.ceil(centre + reach * 2));
  for (let i = from; i < to + 1; i++) {
    const d = (i - centre) / reach;
    sim.v[i] = sim.v[i]! - strength * Math.exp(-d * d) * 0.03;
  }
}

/** Add to the whole-tank slosh (a shaken window or phone). */
export function slosh(sim: WaterSim, amount: number): void {
  sim.tiltVelocity += amount;
}

/** Slow idle waves so the water never looks frozen. Heights as a fraction of the scene. */
export function idleWave(u: number, time: number): number {
  return (
    0.0065 * Math.sin(u * 9.4 + time * 1.3) +
    0.004 * Math.sin(u * 17.1 - time * 1.9 + 1.7) +
    0.0025 * Math.sin(u * 31 + time * 2.7)
  );
}

/** Surface height at u (0 to 1) including tilt and idle waves. Does not include the rest level. */
export function surfaceAt(sim: WaterSim, u: number, time: number): number {
  const x = Math.min(1, Math.max(0, u)) * (sim.n - 1);
  const i = Math.floor(x);
  const j = Math.min(sim.n - 1, i + 1);
  const f = x - i;
  const column = sim.h[i]! * (1 - f) + sim.h[j]! * f;
  return column + sim.tilt * 0.08 * (u - 0.5) * 2 + idleWave(u, time);
}

/** Total motion left in the water; the renderer can use it to ease off. */
export function waterEnergy(sim: WaterSim): number {
  let sum = Math.abs(sim.tilt) + Math.abs(sim.tiltVelocity);
  for (let i = 0; i < sim.n; i++) sum += Math.abs(sim.v[i]!) + Math.abs(sim.h[i]!);
  return sum;
}

export interface FloatingBody {
  /** Rest position as a fraction of the scene width. */
  homeU: number;
  /** How high the body rides above (positive) or below the surface, in scene heights. */
  rideHeight: number;
  /** Current offset from the surface target, in scene heights. */
  y: number;
  vy: number;
  /** Sideways drift away from home, in scene widths. */
  dx: number;
  vx: number;
  /** Rotation about the viewing axis, in radians. */
  rot: number;
  vrot: number;
}

export function createBody(homeU: number, rideHeight: number): FloatingBody {
  return { homeU, rideHeight, y: 0, vy: 0, dx: 0, vx: 0, rot: 0, vrot: 0 };
}

/**
 * Spring a body toward the water: it follows the surface height and slope, and
 * drifts back home after being knocked about. `surface` is the surface height
 * at the body and `slope` the local rise per scene width.
 */
export function stepBody(body: FloatingBody, surface: number, slope: number, dt: number): void {
  const target = surface + body.rideHeight;
  body.vy += ((target - (body.y)) * 90 - body.vy * 7) * dt;
  body.y += body.vy * dt;

  body.vx += (-body.dx * 12 - body.vx * 4) * dt;
  body.dx += body.vx * dt;

  const targetRot = Math.atan(slope * 2.4);
  body.vrot += ((targetRot - body.rot) * 40 - body.vrot * 5) * dt;
  body.rot += body.vrot * dt;
}

/** Knock a body: positive `up` throws it up, `spin` turns it, `push` shoves it sideways. */
export function kickBody(body: FloatingBody, up: number, spin: number, push: number): void {
  body.vy += up;
  body.vrot += spin;
  body.vx += push;
}
