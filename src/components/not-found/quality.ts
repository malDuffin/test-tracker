/**
 * Decides whether the animated 404 backdrop should run, and how heavy it may be.
 * Pure function of the environment so it is easy to test. The baseline device
 * is a mid-range Android phone, so phones get a lighter profile rather than none.
 */

export interface TideEnvironment {
  reducedMotion: boolean;
  webgl: boolean;
  /** Phone or tablet style input, or a narrow screen. */
  coarseOrNarrow: boolean;
  devicePixelRatio: number;
  /** navigator.deviceMemory in GB when the browser reports it. */
  deviceMemory?: number | undefined;
  /** navigator.connection.saveData. */
  saveData?: boolean | undefined;
  /** navigator.connection.effectiveType. */
  effectiveType?: string | undefined;
}

export type TideStaticReason = "reduced-motion" | "no-webgl" | "low-end" | "save-data";

export interface TideQuality {
  mode: "live" | "static";
  reason?: TideStaticReason;
  /** Upper limit for the renderer pixel ratio. */
  pixelRatioCap: number;
  /** Columns in the water surface. */
  columns: number;
  /** Rising bubbles. */
  bubbles: number;
  /** Curve detail of the extruded digits. */
  curveSegments: number;
  antialias: boolean;
}

export function chooseQuality(env: TideEnvironment): TideQuality {
  const lite = env.coarseOrNarrow;
  const base: TideQuality = {
    mode: "live",
    pixelRatioCap: lite ? 1.25 : 2,
    columns: lite ? 48 : 96,
    bubbles: lite ? 10 : 36,
    curveSegments: lite ? 10 : 24,
    antialias: !lite,
  };
  const fixed = (reason: TideStaticReason): TideQuality => ({ ...base, mode: "static", reason });

  if (env.reducedMotion) return fixed("reduced-motion");
  if (!env.webgl) return fixed("no-webgl");
  if (env.saveData) return fixed("save-data");
  if (env.effectiveType === "slow-2g" || env.effectiveType === "2g") return fixed("save-data");
  if (env.deviceMemory !== undefined && env.deviceMemory <= 1) return fixed("low-end");
  return base;
}

/** Read the live environment. Only call in the browser. */
export function readEnvironment(): TideEnvironment {
  const nav = navigator as Navigator & {
    deviceMemory?: number | undefined;
    connection?: { saveData?: boolean; effectiveType?: string };
  };
  return {
    reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    webgl: hasWebGL(),
    coarseOrNarrow:
      window.matchMedia("(pointer: coarse)").matches || window.innerWidth < 768,
    devicePixelRatio: window.devicePixelRatio || 1,
    deviceMemory: nav.deviceMemory,
    saveData: nav.connection?.saveData,
    effectiveType: nav.connection?.effectiveType,
  };
}

function hasWebGL(): boolean {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(canvas.getContext("webgl2") || canvas.getContext("webgl"));
  } catch {
    return false;
  }
}
