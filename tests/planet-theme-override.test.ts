import { afterEach, describe, expect, it, vi } from "vitest";
import {
  APPEARANCE_OVERRIDE_KEY,
  DEFAULT_APPEARANCE,
  SAVED_APPEARANCE_KEY,
  appearanceSelection,
  chooseAppearance,
  currentMode,
  forwardedTheme,
  installPlanetTheme,
} from "../src/lib/planet-background";

type Listener = (event: unknown) => void;

const stubGlobals = (values: Record<string, unknown>) =>
  Object.entries(values).forEach(([name, value]) => vi.stubGlobal(name, value));
const unstubGlobals = () => vi.unstubAllGlobals();

function memoryStorage(initial: Record<string, string> = {}) {
  const map = new Map<string, string>(Object.entries(initial));
  return {
    getItem: (k: string) => map.get(k) ?? null,
    setItem: (k: string, v: string) => void map.set(k, v),
    removeItem: (k: string) => void map.delete(k),
  } as unknown as Storage;
}

/** A tiny browser: just what planet-background.ts touches. */
function setup(search = "", opts: { prefersDark?: boolean; saved?: string } = {}) {
  const dataset: Record<string, string> = {};
  const classes = new Set<string>();
  const style: Record<string, unknown> = { setProperty: () => {} };
  const listeners = new Map<string, Listener[]>();
  const on = (type: string, fn: Listener) => listeners.set(type, [...(listeners.get(type) ?? []), fn]);
  const media = { matches: !!opts.prefersDark, listeners: [] as Listener[] };
  const parent = {};
  const win = {
    parent,
    sessionStorage: memoryStorage(opts.saved ? { [SAVED_APPEARANCE_KEY]: opts.saved } : {}),
    localStorage: memoryStorage(),
    addEventListener: on,
    dispatchEvent: (e: { type: string }) => (listeners.get(e.type) ?? []).forEach((fn) => fn(e)),
    matchMedia: () => ({
      get matches() {
        return media.matches;
      },
      addEventListener: (_: string, fn: Listener) => media.listeners.push(fn),
    }),
  };
  const root = {
    dataset,
    style,
    classList: {
      toggle: (name: string, on: boolean) => void (on ? classes.add(name) : classes.delete(name)),
      contains: (name: string) => classes.has(name),
    },
  };
  stubGlobals({
    window: win,
    document: { documentElement: root, addEventListener: on, querySelectorAll: () => [] },
    location: { search },
    Event: class {
      constructor(public type: string) {}
    },
  });
  return {
    dataset,
    classes,
    style,
    planetSays: (theme: string) =>
      (listeners.get("message") ?? []).forEach((fn) =>
        fn({ source: parent, origin: "https://rarediseaseplanet.com", data: { type: "rdp:background", theme } }),
      ),
    deviceTurnsDark: (dark: boolean) => {
      media.matches = dark;
      media.listeners.forEach((fn) => fn({}));
    },
  };
}

afterEach(unstubGlobals);

describe("Light, Dark and Auto on its own", () => {
  it("starts with the app default and tells the page", () => {
    const env = setup();
    installPlanetTheme();
    expect(appearanceSelection()).toBe(DEFAULT_APPEARANCE);
    expect(env.dataset["theme"]).toBe(currentMode());
    expect(forwardedTheme()).toBeUndefined();
  });

  it("applies each choice and keeps it for the tab session", () => {
    const env = setup();
    installPlanetTheme();
    chooseAppearance("dark");
    expect(currentMode()).toBe("dark");
    expect(env.dataset["theme"]).toBe("dark");
    expect(env.classes.has("dark")).toBe(true);
    expect(env.style["colorScheme"]).toBe("dark");
    expect(window.sessionStorage.getItem(SAVED_APPEARANCE_KEY)).toBe("dark");
    chooseAppearance("light");
    expect(env.dataset["theme"]).toBe("light");
    expect(env.classes.has("dark")).toBe(false);
  });

  it("keeps the saved choice on the next visit", () => {
    setup("", { saved: "light" });
    installPlanetTheme();
    expect(appearanceSelection()).toBe("light");
    expect(currentMode()).toBe("light");
  });

  it("Auto follows the device setting, including when it changes", () => {
    const env = setup("", { prefersDark: true });
    installPlanetTheme();
    chooseAppearance("system");
    expect(appearanceSelection()).toBe("system");
    expect(currentMode()).toBe("dark");
    env.deviceTurnsDark(false);
    expect(currentMode()).toBe("light");
    expect(env.dataset["theme"]).toBe("light");
  });

  it("still reads the older 'auto' spelling", () => {
    setup("", { saved: "auto" });
    installPlanetTheme();
    expect(appearanceSelection()).toBe("system");
  });

  it("ignores values it does not know", () => {
    setup("", { saved: "purple" });
    installPlanetTheme();
    expect(appearanceSelection()).toBe(DEFAULT_APPEARANCE);
    setup();
    chooseAppearance("purple");
    expect(window.sessionStorage.getItem(SAVED_APPEARANCE_KEY)).toBeNull();
  });
});

describe("Planet theme is only the starting default", () => {
  it("starts with the mode Planet passed", () => {
    const env = setup("?rdpTheme=dark-300");
    installPlanetTheme();
    expect(currentMode()).toBe("dark");
    expect(appearanceSelection()).toBe("dark");
    expect(env.dataset["rdpMode"]).toBe("dark");
    expect(forwardedTheme()).toBe("dark-300");
  });

  it("lets a choice made here win and keeps it for the session, not in saved settings", () => {
    setup("?rdpTheme=dark-300");
    installPlanetTheme();
    chooseAppearance("light");
    expect(currentMode()).toBe("light");
    expect(appearanceSelection()).toBe("light");
    expect(window.sessionStorage.getItem(APPEARANCE_OVERRIDE_KEY)).toBe("light");
    expect(window.sessionStorage.getItem(SAVED_APPEARANCE_KEY)).toBeNull();
    expect(forwardedTheme()).toBe("light-300");
  });

  it("Auto inside Planet follows the device", () => {
    const env = setup("?rdpTheme=dark-300", { prefersDark: false });
    installPlanetTheme();
    chooseAppearance("system");
    expect(currentMode()).toBe("light");
    env.deviceTurnsDark(true);
    expect(currentMode()).toBe("dark");
    expect(env.dataset["rdpMode"]).toBe("dark");
  });

  it("ignores Planet re-sending the same theme", () => {
    const env = setup("?rdpTheme=dark-300");
    installPlanetTheme();
    chooseAppearance("light");
    env.planetSays("dark-300");
    expect(currentMode()).toBe("light");
  });

  it("keeps the choice across a reload of the frame with the same URL theme", () => {
    const env = setup("?rdpTheme=dark-300");
    installPlanetTheme();
    chooseAppearance("light");
    delete env.dataset["rdpTheme"];
    installPlanetTheme(); // Fresh page load, sessionStorage kept.
    expect(currentMode()).toBe("light");
  });

  it("follows Planet again when Planet itself changes theme", () => {
    const env = setup("?rdpTheme=dark-300");
    installPlanetTheme();
    chooseAppearance("light");
    env.planetSays("dark-75"); // Planet changed its hue.
    expect(currentMode()).toBe("dark");
    expect(forwardedTheme()).toBe("dark-75");
    chooseAppearance("light");
    env.planetSays("light-75"); // Planet changed its mode.
    expect(currentMode()).toBe("light");
  });

  it("follows Planet when the frame reloads with a different URL theme", () => {
    const env = setup("?rdpTheme=dark-300");
    installPlanetTheme();
    chooseAppearance("light");
    delete env.dataset["rdpTheme"];
    (location as { search: string }).search = "?rdpTheme=dark-75";
    installPlanetTheme();
    expect(currentMode()).toBe("dark");
  });

  it("ignores a theme that is not one of Planet's", () => {
    const env = setup("?rdpTheme=dark-300");
    installPlanetTheme();
    env.planetSays("dark-999");
    expect(forwardedTheme()).toBe("dark-300");
  });
});
