// Light, Dark and Auto appearance for this app, and the Rare Disease Planet background.
//
// Rules:
// - On its own, the app uses the visitor's saved Appearance choice (Light, Dark or Auto, where
//   Auto follows the device setting). The first visit uses DEFAULT_APPEARANCE. Test Tracker
//   keeps nothing on the device between visits, so the choice lasts for the tab session only.
// - When Rare Disease Planet opens this app it passes its own mode and one of its six chrome
//   hues (for example "dark-300"). That mode is only the starting default for this visit.
// - A choice made in this app's Appearance control wins for the rest of the visit, is kept for
//   the tab session, and Planet re-sending the same theme never undoes it.
// - Only a real change of Planet's theme (a different mode or hue from the one last received)
//   applies again and clears that choice.
import { useSyncExternalStore } from "react";

export type AppearanceChoice = "light" | "dark" | "system";
export type Mode = "light" | "dark";

/** What a first-time visitor sees outside Planet. */
export const DEFAULT_APPEARANCE: AppearanceChoice = "light";

// Planet sends only the resolved colour mode and one of its six chrome hues.
const palette = /^(light|dark)-(15|75|195|255|300|320)$/;
const parentHosts = new Set([
  "https://rarediseaseplanet.com",
  "https://www.rarediseaseplanet.com",
  "https://rare-disease-planet.lovable.app",
  "https://rarediseasebody.com",
  "https://www.rarediseasebody.com",
  "https://rare-disease-body.lovable.app",
  "https://exoneditor.com",
  "https://www.exoneditor.com",
  "https://exon-editor.lovable.app",
]);

/** Session-storage key for the visitor's Appearance choice when the app is used on its own. */
export const SAVED_APPEARANCE_KEY = "tt-appearance";
/** Session-only record of the visitor's own choice while Planet's theme is active. */
export const APPEARANCE_OVERRIDE_KEY = "tt-appearance-override";
/** Planet theme last applied in this tab, so a frame reload can tell a re-send from a real Planet change. */
export const LAST_PLANET_THEME_KEY = "tt-planet-theme";
/** Fired when the mode this app should show changes (Planet theme or visitor choice). */
export const THEME_EVENT = "rdp-theme-change";

const DARK_QUERY = "(prefers-color-scheme: dark)";

/** Accepts "auto" as an older spelling of "system". */
function parseChoice(value: unknown): AppearanceChoice | undefined {
  if (value === "auto") return "system";
  return value === "light" || value === "dark" || value === "system" ? value : undefined;
}

function store(kind: "local" | "session"): Storage | undefined {
  try {
    if (typeof window === "undefined") return undefined;
    return kind === "local" ? window.localStorage : window.sessionStorage;
  } catch {
    return undefined; // Storage can be blocked inside embeds.
  }
}

function read(kind: "local" | "session", key: string): string | null {
  try {
    return store(kind)?.getItem(key) ?? null;
  } catch {
    return null;
  }
}

function write(kind: "local" | "session", key: string, value: string | undefined) {
  try {
    if (value === undefined) store(kind)?.removeItem(key);
    else store(kind)?.setItem(key, value);
  } catch {
    /* Storage is optional. */
  }
}

function systemPrefersDark(): boolean {
  return typeof window !== "undefined" && typeof window.matchMedia === "function"
    ? window.matchMedia(DARK_QUERY).matches
    : false;
}

/** The Planet theme last received on this page (for example "dark-300"). */
export function inheritedTheme(): string | undefined {
  return typeof document === "undefined" ? undefined : document.documentElement.dataset["rdpTheme"];
}

function splitTheme(theme: string | undefined): { mode: Mode; hue: string } | undefined {
  if (!theme || !palette.test(theme)) return undefined;
  const [mode, hue] = theme.split("-") as [Mode, string];
  return { mode, hue };
}

const readOverride = () => parseChoice(read("session", APPEARANCE_OVERRIDE_KEY));

function readLastPlanetTheme(): string | undefined {
  const value = read("session", LAST_PLANET_THEME_KEY);
  return value && palette.test(value) ? value : undefined;
}

/** The choice that applies now: the session choice inside Planet, else the saved one. */
function activeChoice(): AppearanceChoice {
  const planet = splitTheme(inheritedTheme());
  if (planet) return readOverride() ?? planet.mode;
  return parseChoice(read("session", SAVED_APPEARANCE_KEY)) ?? DEFAULT_APPEARANCE;
}

/** The light or dark mode this app shows right now. */
export function currentMode(): Mode {
  const choice = activeChoice();
  return choice === "system" ? (systemPrefersDark() ? "dark" : "light") : choice;
}

/** The Appearance option to tick: Light, Dark or Auto ("system"). */
export function appearanceSelection(): AppearanceChoice {
  return activeChoice();
}

/** The theme to hand on to apps opened from this one: Planet's hue with the mode shown here. */
export function forwardedTheme(): string | undefined {
  const planet = splitTheme(inheritedTheme());
  return planet ? `${currentMode()}-${planet.hue}` : undefined;
}

function send(frame: HTMLIFrameElement, theme: string) {
  if (!frame.hasAttribute("data-planet-theme-frame") || !frame.src || !frame.contentWindow) return;
  const target = new URL(frame.src, location.href);
  if (target.protocol === "https:" && palette.test(theme))
    frame.contentWindow.postMessage({ type: "rdp:background", theme }, target.origin);
}

function broadcast() {
  const theme = forwardedTheme() ?? "";
  document
    .querySelectorAll<HTMLIFrameElement>("iframe[data-planet-theme-frame]")
    .forEach((frame) => send(frame, theme));
}

export function themeUrl(url: string, theme: string | undefined): string {
  if (!theme || !palette.test(theme)) return url;
  const target = new URL(url);
  target.searchParams.set("rdpTheme", theme);
  return target.toString();
}

/**
 * Puts the mode on <html>: data-theme and the "dark" class for this app's styles, color-scheme
 * for native controls, and data-rdp-mode for the Planet backdrop. Then tells listeners.
 */
function syncMode() {
  const mode = currentMode();
  const root = document.documentElement;
  root.dataset["theme"] = mode;
  root.classList.toggle("dark", mode === "dark");
  root.style.colorScheme = mode;
  if (inheritedTheme()) root.dataset["rdpMode"] = mode;
  window.dispatchEvent(new Event(THEME_EVENT));
  broadcast();
}

function applyPlanetTheme(theme: unknown) {
  const next = typeof theme === "string" ? splitTheme(theme) : undefined;
  if (!next || typeof theme !== "string") return;
  const root = document.documentElement;
  const onPage = inheritedTheme();
  if (onPage === theme) return; // Same theme again: never clobber a visitor choice.
  const previous = onPage ?? readLastPlanetTheme();
  root.dataset["rdpTheme"] = theme;
  root.style.setProperty("--rdp-hue", next.hue);
  write("session", LAST_PLANET_THEME_KEY, theme);
  // Only a real Planet change (not a first apply or a reload) resets the visitor's choice.
  if (previous !== undefined && previous !== theme) write("session", APPEARANCE_OVERRIDE_KEY, undefined);
  syncMode();
}

/** Records a choice made in this app's Appearance control. */
export function chooseAppearance(choice: string) {
  const parsed = parseChoice(choice);
  if (!parsed) return;
  if (inheritedTheme()) write("session", APPEARANCE_OVERRIDE_KEY, parsed);
  else write("session", SAVED_APPEARANCE_KEY, parsed);
  syncMode();
}

function subscribe(update: () => void) {
  window.addEventListener(THEME_EVENT, update);
  return () => window.removeEventListener(THEME_EVENT, update);
}

/** React hook: the Appearance option ticked now and the mode shown. Re-renders when either changes. */
export function useAppearance(): { choice: AppearanceChoice; mode: Mode } {
  const choice = useSyncExternalStore(subscribe, appearanceSelection, () => DEFAULT_APPEARANCE);
  const mode = useSyncExternalStore(subscribe, currentMode, () => (DEFAULT_APPEARANCE === "dark" ? "dark" : "light"));
  return { choice, mode };
}

export function installPlanetTheme() {
  if (typeof window === "undefined") return;
  applyPlanetTheme(new URLSearchParams(location.search).get("rdpTheme"));
  syncMode(); // Standalone visits get their saved mode too.
  window.addEventListener("message", (event) => {
    if (
      window.parent === window ||
      event.source !== window.parent ||
      event.data?.type !== "rdp:background"
    )
      return;
    if (parentHosts.has(event.origin)) applyPlanetTheme(event.data.theme);
  });
  document.addEventListener(
    "load",
    (event) => {
      if (event.target instanceof HTMLIFrameElement) send(event.target, forwardedTheme() ?? "");
    },
    true,
  );
  if (typeof window.matchMedia === "function") {
    window.matchMedia(DARK_QUERY).addEventListener?.("change", () => {
      if (activeChoice() === "system") syncMode();
    });
  }
}
