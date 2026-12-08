/**
 * The three.js side of the 404 backdrop: a tank of simulated water with a
 * floating 4, 0 and 4. It is only ever loaded through a dynamic import from
 * NotFoundScene, so three.js never touches the main bundle.
 *
 * The idea was inspired by "Lost at Sea" by Sourany Phomhome (which in turn was
 * inspired by Damir Sokolovsky's 404 page). No code or assets were copied: this
 * is a small, separate implementation with its own light 1D water model.
 */
import {
  AmbientLight,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  Color,
  DirectionalLight,
  ExtrudeGeometry,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PerspectiveCamera,
  Points,
  PointsMaterial,
  Scene,
  SRGBColorSpace,
  WebGLRenderer,
} from "three";
import { DIGIT_WIDTH, fourShape, zeroShape } from "./digits";
import { mix, type Rgb, type TidePalette } from "./palette";
import type { TideQuality } from "./quality";
import {
  SIM_STEP,
  createBody,
  createWaterSim,
  kickBody,
  slosh,
  splash,
  stepBody,
  stepWater,
  surfaceAt,
  type FloatingBody,
} from "./waterSim";

export interface TideSceneOptions {
  /** Element that hosts the canvas. */
  container: HTMLElement;
  /** Element that receives pointer events (the whole page). */
  eventTarget: HTMLElement;
  quality: TideQuality;
  palette: TidePalette;
  /** Called after the first frame is on screen. */
  onFirstFrame?: () => void;
  /** Called if the scene cannot keep up or loses its WebGL context. */
  onGiveUp?: () => void;
}

export interface TideScene {
  setPalette(palette: TidePalette): void;
  dispose(): void;
}

const SCENE_HEIGHT = 10; // world units, top to bottom
const FOV = 30;
const LEVEL = 0.26; // rest water level, as a fraction of the height from the bottom
const DIGITS = ["4", "0", "4"] as const;
const RIDE = [0.3, -0.12, 0.12]; // how far each digit centre sits above the surface, in digit heights

function colour(rgb: Rgb): Color {
  return new Color().setRGB(rgb[0] / 255, rgb[1] / 255, rgb[2] / 255, SRGBColorSpace);
}

export function mountTideScene(options: TideSceneOptions): TideScene {
  const { container, eventTarget, quality } = options;
  let palette = options.palette;

  const renderer = new WebGLRenderer({
    antialias: quality.antialias,
    alpha: true,
    powerPreference: "low-power",
  });
  let pixelRatioCap = quality.pixelRatioCap;
  renderer.setClearColor(0x000000, 0);
  const canvas = renderer.domElement;
  canvas.style.cssText = "position:absolute;inset:0;width:100%;height:100%;display:block;";
  container.appendChild(canvas);

  const scene = new Scene();
  const camera = new PerspectiveCamera(FOV, 1, 0.1, 100);
  camera.position.z = SCENE_HEIGHT / 2 / Math.tan((FOV * Math.PI) / 360);

  const ambient = new AmbientLight(0xffffff, 1.6);
  const sun = new DirectionalLight(0xffffff, 2.4);
  sun.position.set(-4, 7, 9);
  scene.add(ambient, sun);

  // ---- water ----------------------------------------------------------------
  const sim = createWaterSim(quality.columns);
  const n = sim.n;
  const waterVertexCount = n * 2;

  function makeStrip(order: number) {
    const geometry = new BufferGeometry();
    geometry.setAttribute("position", new BufferAttribute(new Float32Array(waterVertexCount * 3), 3));
    geometry.setAttribute("color", new BufferAttribute(new Float32Array(waterVertexCount * 4), 4));
    const index: number[] = [];
    for (let i = 0; i < n - 1; i++) {
      const a = i * 2;
      index.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
    geometry.setIndex(index);
    // Flat, unlit look: water is a tint over the page, not a lit surface.
    const material = new MeshBasicMaterial({
      vertexColors: true,
      transparent: true,
      depthTest: false,
      depthWrite: false,
    });
    const mesh = new Mesh(geometry, material);
    mesh.renderOrder = order;
    mesh.frustumCulled = false;
    scene.add(mesh);
    return mesh;
  }
  const backWater = makeStrip(0);
  const frontWater = makeStrip(2);
  const glint = makeStrip(3);

  // ---- digits ---------------------------------------------------------------
  const digitGroup = new Group();
  scene.add(digitGroup);
  const digitMaterial = new MeshStandardMaterial({
    roughness: 0.28,
    metalness: 0.05,
    transparent: true,
    opacity: 0.94,
  });
  const extrude = {
    depth: 0.22,
    bevelEnabled: true,
    bevelThickness: 0.05,
    bevelSize: 0.045,
    bevelSegments: quality.antialias ? 3 : 1,
    curveSegments: quality.curveSegments,
  };
  const geometries = {
    "4": new ExtrudeGeometry(fourShape(), extrude),
    "0": new ExtrudeGeometry(zeroShape(), extrude),
  };
  // Centre each outline on its own middle so it spins and floats about its centre.
  for (const key of ["4", "0"] as const) {
    geometries[key].translate(-DIGIT_WIDTH[key] / 2, -0.5, -0.11);
  }
  const digitMeshes = DIGITS.map((d) => {
    const mesh = new Mesh(geometries[d], digitMaterial);
    mesh.renderOrder = 1;
    digitGroup.add(mesh);
    return mesh;
  });
  const bodies: FloatingBody[] = DIGITS.map(() => createBody(0.5, 0));

  // ---- bubbles --------------------------------------------------------------
  const bubbleCount = quality.bubbles;
  const bubbleData = Array.from({ length: bubbleCount }, () => ({
    u: Math.random(),
    y: Math.random(),
    speed: 0.05 + Math.random() * 0.08,
    wobble: Math.random() * 6,
  }));
  const bubbleGeometry = new BufferGeometry();
  bubbleGeometry.setAttribute("position", new BufferAttribute(new Float32Array(bubbleCount * 3), 3));
  const bubbleTexture = makeBubbleTexture();
  const bubbleMaterial = new PointsMaterial({
    size: 5,
    sizeAttenuation: false,
    map: bubbleTexture,
    transparent: true,
    opacity: 0.55,
    depthTest: false,
    depthWrite: false,
  });
  const bubbles = new Points(bubbleGeometry, bubbleMaterial);
  bubbles.renderOrder = 1.5;
  bubbles.frustumCulled = false;
  bubbles.visible = bubbleCount > 0;
  scene.add(bubbles);

  // ---- layout ---------------------------------------------------------------
  let width = 1;
  let height = 1;
  let worldW = 10; // visible world width
  let digitH = 2; // digit height in world units
  let spacing = 2;
  const restY = () => -SCENE_HEIGHT / 2 + SCENE_HEIGHT * LEVEL;

  function applyPalette(): void {
    const { water: accent, dark } = palette;
    const white: Rgb = [255, 255, 255];
    digitMaterial.color.copy(colour(mix(accent, white, dark ? 0.4 : 0.6)));
    ambient.intensity = dark ? 1.3 : 1.7;
    ambient.color.copy(colour(mix(white, accent, 0.1)));
    const top = colour(mix(accent, white, 0.3));
    const deep = colour(accent);
    const glintColour = colour(mix(accent, white, 0.75));
    paintStrip(backWater, top, deep, dark ? 0.34 : 0.3, dark ? 0.18 : 0.16);
    paintStrip(frontWater, top, deep, dark ? 0.5 : 0.42, dark ? 0.3 : 0.26);
    paintStrip(glint, glintColour, glintColour, 0.6, 0.0);
    bubbleMaterial.color.copy(colour(mix(accent, white, 0.7)));
  }

  function paintStrip(mesh: Mesh, top: Color, bottom: Color, topAlpha: number, bottomAlpha: number) {
    const attribute = mesh.geometry.getAttribute("color") as BufferAttribute;
    const data = attribute.array as Float32Array;
    for (let i = 0; i < n; i++) {
      data.set([top.r, top.g, top.b, topAlpha], i * 8);
      data.set([bottom.r, bottom.g, bottom.b, bottomAlpha], i * 8 + 4);
    }
    attribute.needsUpdate = true;
  }

  function layout(): void {
    const rect = container.getBoundingClientRect();
    width = Math.max(1, rect.width);
    height = Math.max(1, rect.height);
    const ratio = Math.min(window.devicePixelRatio || 1, pixelRatioCap);
    renderer.setPixelRatio(ratio);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    worldW = SCENE_HEIGHT * camera.aspect;
    digitH = Math.min(worldW * 0.3, SCENE_HEIGHT * 0.22);
    spacing = digitH * 0.98;
    bodies.forEach((body, i) => {
      body.homeU = 0.5 + ((i - 1) * spacing) / worldW;
      body.rideHeight = (RIDE[i]! * digitH) / SCENE_HEIGHT;
    });
    digitMeshes.forEach((mesh) => mesh.scale.setScalar(digitH));
    bubbleMaterial.size = (quality.antialias ? 5 : 4) * ratio;
  }

  // ---- interaction ----------------------------------------------------------
  let time = 0;
  let last: { u: number; v: number; t: number } | null = null;

  function toScene(clientX: number, clientY: number) {
    const rect = canvas.getBoundingClientRect();
    return {
      u: (clientX - rect.left) / Math.max(1, rect.width),
      v: (clientY - rect.top) / Math.max(1, rect.height),
    };
  }

  function nearSurface(u: number, v: number, band: number): boolean {
    const yWorld = (0.5 - v) * SCENE_HEIGHT;
    const surface = restY() + surfaceAt(sim, u, time) * SCENE_HEIGHT;
    return Math.abs(yWorld - surface) < band;
  }

  function onPointerMove(e: PointerEvent): void {
    if (!e.isPrimary) return;
    const { u, v } = toScene(e.clientX, e.clientY);
    if (last) {
      const dt = Math.max(0.008, (e.timeStamp - last.t) / 1000);
      const vu = (u - last.u) / dt;
      const vv = (v - last.v) / dt;
      if (nearSurface(u, v, SCENE_HEIGHT * 0.1)) {
        splash(sim, u, clamp(vv * 0.9, -4, 4), 0.03);
        stirBodies(u, v, vu);
      }
      if (e.buttons > 0 || e.pointerType === "touch") slosh(sim, clamp(vu * 0.7, -5, 5));
    }
    last = { u, v, t: e.timeStamp };
  }

  function onPointerDown(e: PointerEvent): void {
    const { u, v } = toScene(e.clientX, e.clientY);
    last = { u, v, t: e.timeStamp };
    if (nearSurface(u, v, SCENE_HEIGHT * 0.12)) splash(sim, u, 1.6, 0.05);
    poke(u, v);
  }

  function onPointerUp(): void {
    last = null;
  }

  /** Tap a digit to bounce it. */
  function poke(u: number, v: number): void {
    const x = (u - 0.5) * worldW;
    const y = (0.5 - v) * SCENE_HEIGHT;
    bodies.forEach((body, i) => {
      const mesh = digitMeshes[i]!;
      if (Math.hypot(x - mesh.position.x, y - mesh.position.y) < digitH * 0.7) {
        kickBody(body, 0.9, (Math.random() - 0.5) * 5, (Math.random() - 0.5) * 0.6);
        splash(sim, body.homeU + body.dx, -0.6, 0.05);
      }
    });
  }

  function stirBodies(u: number, v: number, vu: number): void {
    const x = (u - 0.5) * worldW;
    const y = (0.5 - v) * SCENE_HEIGHT;
    bodies.forEach((body, i) => {
      const mesh = digitMeshes[i]!;
      if (Math.hypot(x - mesh.position.x, y - mesh.position.y) < digitH * 0.8) {
        kickBody(body, 0.05, clamp(vu * -0.6, -3, 3), clamp(vu * 0.02, -0.3, 0.3));
      }
    });
  }

  // A shaken phone sloshes the water.
  let lastMagnitude: number | null = null;
  function onMotion(e: DeviceMotionEvent): void {
    const a = e.accelerationIncludingGravity;
    if (!a || a.x === null || a.y === null || a.z === null) return;
    const magnitude = Math.hypot(a.x, a.y, a.z);
    if (lastMagnitude !== null) {
      const jolt = Math.abs(magnitude - lastMagnitude);
      if (jolt > 9) {
        slosh(sim, clamp(jolt * 0.12, 0, 3) * (Math.random() < 0.5 ? -1 : 1));
        splash(sim, Math.random(), jolt * 0.08, 0.06);
        bodies.forEach((b) => kickBody(b, Math.min(1.2, jolt * 0.05), (Math.random() - 0.5) * 3, 0));
      }
    }
    lastMagnitude = magnitude;
  }

  eventTarget.addEventListener("pointermove", onPointerMove, { passive: true });
  eventTarget.addEventListener("pointerdown", onPointerDown, { passive: true });
  eventTarget.addEventListener("pointerup", onPointerUp, { passive: true });
  eventTarget.addEventListener("pointercancel", onPointerUp, { passive: true });
  eventTarget.addEventListener("pointerleave", onPointerUp, { passive: true });
  window.addEventListener("devicemotion", onMotion, { passive: true });

  // ---- frame loop -----------------------------------------------------------
  let raf = 0;
  let running = false;
  let lastFrame = 0;
  let accumulator = 0;
  let firstFrameDone = false;
  let slowFrames = 0;
  let frameCount = 0;
  let emaDt = 1 / 60;
  let degradeLevel = 0;
  let disposed = false;

  function updateGeometry(dt: number): void {
    const base = restY();
    const halfW = worldW / 2;
    const bottom = -SCENE_HEIGHT / 2 - 0.2;
    const strips: Array<[Mesh, number, number, number]> = [
      [backWater, 0.07, 0.012, 0.8],
      [frontWater, 0, -0.004, 1],
      [glint, 0, -0.004, 1],
    ];
    for (const [mesh, uShift, rise, gain] of strips) {
      const positions = (mesh.geometry.getAttribute("position") as BufferAttribute).array as Float32Array;
      const thickness = mesh === glint ? 0.07 : 0;
      for (let i = 0; i < n; i++) {
        const u = i / (n - 1);
        const y =
          base +
          (surfaceAt(sim, Math.min(1, u + uShift), time + uShift * 6) * gain + rise) * SCENE_HEIGHT;
        const x = -halfW + u * worldW;
        positions.set([x, y, 0], i * 6);
        positions.set([x, thickness > 0 ? y - thickness : bottom, 0], i * 6 + 3);
      }
      (mesh.geometry.getAttribute("position") as BufferAttribute).needsUpdate = true;
    }

    // Digits ride the water between the two layers.
    bodies.forEach((body, i) => {
      const u = body.homeU + body.dx;
      const eps = 0.015;
      const surface = surfaceAt(sim, u, time) + 0.004;
      const slope = (surfaceAt(sim, u + eps, time) - surfaceAt(sim, u - eps, time)) / (2 * eps);
      stepBody(body, surface, (slope * SCENE_HEIGHT) / worldW, dt);
      const mesh = digitMeshes[i]!;
      mesh.position.set((u - 0.5) * worldW, base + body.y * SCENE_HEIGHT, 0);
      mesh.rotation.set(Math.sin(time * 0.7 + i * 1.3) * 0.06, Math.sin(time * 0.5 + i) * 0.28, body.rot);
    });

    // Bubbles rise from the bottom and pop at the surface.
    if (bubbles.visible) {
      const bp = (bubbleGeometry.getAttribute("position") as BufferAttribute).array as Float32Array;
      const depth = SCENE_HEIGHT * LEVEL;
      bubbleData.forEach((b, i) => {
        b.y += b.speed * dt;
        if (b.y > 1) {
          b.y = 0;
          b.u = 0.5 + (Math.random() - 0.5) * Math.min(1, (spacing * 3.4) / worldW);
        }
        bp[i * 3] = (b.u - 0.5) * worldW + Math.sin(time * 1.5 + b.wobble) * 0.08;
        bp[i * 3 + 1] = -SCENE_HEIGHT / 2 + 0.1 + b.y * (depth - 0.2);
        bp[i * 3 + 2] = 0.2;
      });
      (bubbleGeometry.getAttribute("position") as BufferAttribute).needsUpdate = true;
    }
  }

  function frame(now: number): void {
    if (!running || disposed) return;
    raf = requestAnimationFrame(frame);
    const dtReal = Math.min(0.05, (now - lastFrame) / 1000);
    lastFrame = now;
    accumulator += dtReal;
    let steps = 0;
    while (accumulator >= SIM_STEP && steps < 3) {
      accumulator -= SIM_STEP;
      time += SIM_STEP;
      stepWater(sim);
      steps++;
    }
    if (steps > 0) updateGeometry(steps * SIM_STEP);
    renderer.render(scene, camera);

    if (!firstFrameDone) {
      firstFrameDone = true;
      options.onFirstFrame?.();
    }
    watchPerformance(dtReal);
  }

  /** Ease the load down in steps if the phone cannot keep up, then give up gracefully. */
  function watchPerformance(dt: number): void {
    frameCount++;
    if (frameCount < 30) return; // ignore start-up
    emaDt = emaDt * 0.95 + dt * 0.05;
    slowFrames = emaDt > 1 / 24 ? slowFrames + 1 : 0;
    if (slowFrames < 90) return;
    slowFrames = 0;
    degradeLevel++;
    if (degradeLevel === 1) {
      pixelRatioCap = 1;
      layout();
    } else if (degradeLevel === 2) {
      bubbles.visible = false;
    } else {
      options.onGiveUp?.();
    }
  }

  function start(): void {
    if (running || disposed) return;
    running = true;
    lastFrame = performance.now();
    raf = requestAnimationFrame(frame);
  }
  function stop(): void {
    running = false;
    cancelAnimationFrame(raf);
  }
  function onVisibility(): void {
    if (document.hidden) stop();
    else start();
  }
  function onContextLost(e: Event): void {
    e.preventDefault();
    options.onGiveUp?.();
  }

  document.addEventListener("visibilitychange", onVisibility);
  canvas.addEventListener("webglcontextlost", onContextLost);
  const resizeObserver = new ResizeObserver(() => {
    layout();
    updateGeometry(0);
  });
  resizeObserver.observe(container);

  applyPalette();
  layout();
  updateGeometry(0);
  if (!document.hidden) start();

  return {
    setPalette(next) {
      palette = next;
      applyPalette();
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      stop();
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("devicemotion", onMotion);
      eventTarget.removeEventListener("pointermove", onPointerMove);
      eventTarget.removeEventListener("pointerdown", onPointerDown);
      eventTarget.removeEventListener("pointerup", onPointerUp);
      eventTarget.removeEventListener("pointercancel", onPointerUp);
      eventTarget.removeEventListener("pointerleave", onPointerUp);
      canvas.removeEventListener("webglcontextlost", onContextLost);
      resizeObserver.disconnect();
      for (const mesh of [backWater, frontWater, glint]) {
        mesh.geometry.dispose();
        (mesh.material as MeshBasicMaterial).dispose();
      }
      geometries["4"].dispose();
      geometries["0"].dispose();
      digitMaterial.dispose();
      bubbleGeometry.dispose();
      bubbleMaterial.dispose();
      bubbleTexture.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    },
  };
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function makeBubbleTexture(): CanvasTexture {
  const size = 32;
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const g = c.getContext("2d");
  if (g) {
    g.strokeStyle = "rgba(255,255,255,0.9)";
    g.fillStyle = "rgba(255,255,255,0.18)";
    g.lineWidth = 2;
    g.beginPath();
    g.arc(size / 2, size / 2, size / 2 - 3, 0, Math.PI * 2);
    g.fill();
    g.stroke();
  }
  return new CanvasTexture(c);
}
