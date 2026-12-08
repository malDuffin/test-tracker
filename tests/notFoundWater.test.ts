import { describe, expect, it } from "vitest";
import {
  MAX_HEIGHT,
  SIM_STEP,
  createBody,
  createWaterSim,
  kickBody,
  slosh,
  splash,
  stepBody,
  stepWater,
  surfaceAt,
  waterEnergy,
} from "@/components/not-found/waterSim";
import { chooseQuality, type TideEnvironment } from "@/components/not-found/quality";
import { luminance, mix, waterColour } from "@/components/not-found/palette";

describe("water simulation", () => {
  it("settles after a splash and never leaves its bounds", () => {
    const sim = createWaterSim(64);
    splash(sim, 0.5, 4, 0.05);
    let peak = 0;
    for (let i = 0; i < 60; i++) {
      stepWater(sim);
      for (let c = 0; c < sim.n; c++) peak = Math.max(peak, Math.abs(sim.h[c]!));
    }
    expect(peak).toBeGreaterThan(0.001);
    expect(peak).toBeLessThanOrEqual(MAX_HEIGHT + 1e-6);
    const early = waterEnergy(sim);
    for (let i = 0; i < 60 * 40; i++) stepWater(sim);
    expect(waterEnergy(sim)).toBeLessThan(early * 0.05);
    expect(Number.isFinite(waterEnergy(sim))).toBe(true);
  });

  it("a splash lifts the neighbours and a slosh tilts the surface both ways", () => {
    const sim = createWaterSim(64);
    splash(sim, 0.25, -3, 0.04);
    for (let i = 0; i < 20; i++) stepWater(sim);
    expect(sim.h[16]!).toBeGreaterThan(0);
    const tank = createWaterSim(64);
    slosh(tank, 2);
    let left = 0;
    let right = 0;
    for (let i = 0; i < 120; i++) {
      stepWater(tank);
      left = Math.min(left, surfaceAt(tank, 0, 0));
      right = Math.max(right, surfaceAt(tank, 1, 0));
    }
    expect(right).toBeGreaterThan(0);
    expect(left).toBeLessThan(0);
  });

  it("a floating body follows the surface and settles after a kick", () => {
    const body = createBody(0.5, 0.02);
    for (let i = 0; i < 120; i++) stepBody(body, 0.03, 0, SIM_STEP);
    expect(body.y).toBeCloseTo(0.05, 2);
    kickBody(body, 1, 3, 0.2);
    for (let i = 0; i < 60 * 8; i++) stepBody(body, 0.03, 0, SIM_STEP);
    expect(body.y).toBeCloseTo(0.05, 2);
    expect(Math.abs(body.rot)).toBeLessThan(0.01);
    expect(Math.abs(body.dx)).toBeLessThan(0.01);
  });
});

describe("quality choice", () => {
  const base: TideEnvironment = {
    reducedMotion: false,
    webgl: true,
    coarseOrNarrow: false,
    devicePixelRatio: 3,
  };

  it("runs live on desktop and on a phone, with a lighter profile on the phone", () => {
    const desktop = chooseQuality(base);
    const phone = chooseQuality({ ...base, coarseOrNarrow: true });
    expect(desktop.mode).toBe("live");
    expect(phone.mode).toBe("live");
    expect(phone.pixelRatioCap).toBeLessThan(desktop.pixelRatioCap);
    expect(phone.columns).toBeLessThan(desktop.columns);
    expect(phone.bubbles).toBeLessThan(desktop.bubbles);
  });

  it("falls back to the static version", () => {
    expect(chooseQuality({ ...base, reducedMotion: true })).toMatchObject({
      mode: "static",
      reason: "reduced-motion",
    });
    expect(chooseQuality({ ...base, webgl: false })).toMatchObject({
      mode: "static",
      reason: "no-webgl",
    });
    expect(chooseQuality({ ...base, saveData: true })).toMatchObject({
      mode: "static",
      reason: "save-data",
    });
    expect(chooseQuality({ ...base, effectiveType: "2g" })).toMatchObject({ mode: "static" });
    expect(chooseQuality({ ...base, deviceMemory: 1 })).toMatchObject({
      mode: "static",
      reason: "low-end",
    });
  });
});

describe("palette helpers", () => {
  it("measures light and dark backgrounds", () => {
    expect(luminance([255, 255, 255])).toBeGreaterThan(0.9);
    expect(luminance([8, 12, 20])).toBeLessThan(0.25);
    expect(mix([0, 0, 0], [100, 200, 50], 0.5)).toEqual([50, 100, 25]);
  });

  it("keeps a saturated brand colour for the water and tints a grey one toward aqua", () => {
    expect(waterColour([20, 160, 140])).toEqual([20, 160, 140]);
    const [r, , b] = waterColour([70, 80, 90]);
    expect(b).toBeGreaterThan(r + 40);
    const [nr, , nb] = waterColour([15, 23, 42]); // near-black navy
    expect(nb).toBeGreaterThan(nr + 60);
  });
});
