/**
 * Suite integration: how Rare Disease Planet (RDP) opens Test Tracker.
 *
 * Test Tracker works on its own. When RDP opens it (as a link or inside its overlay), RDP adds:
 *
 *   ?embed=rdp        RDP shows its own title bar and close button, so we hide our header.
 *   ?lang=<code>      RDP's UI language (handled by params.ts / i18n).
 *   ?font=opendyslexia|comic-sans  ?size=large|xl  ?spacing=comfortable  ?contrast=high
 *   ?cvd=protan|tritan|mono        the reader's accessibility settings, same names as RDP.
 *
 * While embedded, RDP may post { type: "rdp:ui-prefs", source: "rare-disease-planet", prefs } or
 * { type: "rdp:lang", source: "rare-disease-planet", lang } when the reader changes a setting.
 * Messages are accepted only from the parent window, only from an allowed RDP origin, and only
 * with the expected type and source. Nothing is stored (no localStorage, cookies or analytics).
 */

export type SuiteFont = "default" | "opendyslexia" | "comic-sans";
export type SuiteSize = "normal" | "large" | "xl";
export type SuiteCvd = "off" | "protan" | "tritan" | "mono";

export interface SuitePrefs {
  font: SuiteFont;
  size: SuiteSize;
  spacing: boolean;
  contrast: boolean;
  cvd: SuiteCvd;
}

export const DEFAULT_PREFS: SuitePrefs = { font: "default", size: "normal", spacing: false, contrast: false, cvd: "off" };

/** Exact origins allowed to embed Test Tracker and send it settings. */
export const RDP_ORIGINS: readonly string[] = [
  "https://rarediseaseplanet.com",
  "https://www.rarediseaseplanet.com",
];

const FONTS: SuiteFont[] = ["default", "opendyslexia", "comic-sans"];
const SIZES: SuiteSize[] = ["normal", "large", "xl"];
const CVDS: SuiteCvd[] = ["off", "protan", "tritan", "mono"];

const pick = <T extends string>(list: readonly T[], v: unknown, fallback: T): T =>
  typeof v === "string" && (list as readonly string[]).includes(v.toLowerCase()) ? (v.toLowerCase() as T) : fallback;

const truthy = (v: unknown, word: string) => v === true || (typeof v === "string" && [word, "1", "true", "on"].includes(v.toLowerCase()));

/** Read settings from either URL parameters or a posted prefs object. Unknown values fall back to defaults. */
export function parsePrefs(raw: Record<string, unknown>): SuitePrefs {
  const size = raw["size"] === 2 ? "large" : raw["size"] === 3 ? "xl" : raw["size"];
  return {
    font: pick(FONTS, raw["font"], "default"),
    size: pick(SIZES, size, "normal"),
    spacing: truthy(raw["spacing"], "comfortable"),
    contrast: truthy(raw["contrast"], "high"),
    cvd: pick(CVDS, raw["cvd"], "off"),
  };
}

export function prefsFromSearch(search: string): SuitePrefs {
  const q = new URLSearchParams(search.startsWith("?") ? search : `?${search}`);
  const raw: Record<string, unknown> = {};
  for (const k of ["font", "size", "spacing", "contrast", "cvd"]) raw[k] = q.get(k) ?? undefined;
  return parsePrefs(raw);
}

/** True when RDP opened Test Tracker in embed mode (?embed=rdp, also ?embed=1). */
export function isEmbedded(search: string): boolean {
  const v = (new URLSearchParams(search.startsWith("?") ? search : `?${search}`).get("embed") ?? "").toLowerCase();
  return v === "rdp" || v === "1" || v === "true";
}

const OPENDYSLEXIC_CSS = "https://fonts.cdnfonts.com/css/opendyslexic";

/** Apply settings as data attributes on <html>; index.css does the rest. */
export function applyPrefs(p: SuitePrefs, doc: Document = document): void {
  const root = doc.documentElement;
  const set = (name: string, value: string | null) => (value ? root.setAttribute(name, value) : root.removeAttribute(name));
  set("data-font", p.font === "default" ? null : p.font);
  set("data-text-size", p.size === "normal" ? null : p.size);
  set("data-spacing", p.spacing ? "comfortable" : null);
  set("data-contrast", p.contrast ? "high" : null);
  set("data-cvd", p.cvd === "off" ? null : p.cvd);
  if (p.font === "opendyslexia" && !doc.getElementById("tt-opendyslexic-css")) {
    const link = doc.createElement("link");
    link.id = "tt-opendyslexic-css";
    link.rel = "stylesheet";
    link.href = OPENDYSLEXIC_CSS;
    doc.head.appendChild(link);
  }
}

export type SuiteMessage = { kind: "prefs"; prefs: SuitePrefs } | { kind: "lang"; lang: string };

/**
 * Check a postMessage event from RDP. Returns null unless it comes from the parent window, from an
 * allowed origin, with source "rare-disease-planet" and a known type.
 */
export function readSuiteMessage(
  event: Pick<MessageEvent, "origin" | "data" | "source">,
  win: { parent: unknown; self?: unknown } = window,
  origins: readonly string[] = RDP_ORIGINS,
): SuiteMessage | null {
  if (!origins.includes(event.origin)) return null;
  if (win.parent === (win.self ?? win) || event.source !== win.parent) return null;
  const d = event.data as Record<string, unknown> | null;
  if (!d || typeof d !== "object" || d["source"] !== "rare-disease-planet") return null;
  if (d["type"] === "rdp:ui-prefs" && d["prefs"] && typeof d["prefs"] === "object") {
    return { kind: "prefs", prefs: parsePrefs(d["prefs"] as Record<string, unknown>) };
  }
  if (d["type"] === "rdp:lang" && typeof d["lang"] === "string" && /^[A-Za-z]{2,3}([-_][A-Za-z0-9]{2,8})*$/.test(d["lang"])) {
    return { kind: "lang", lang: d["lang"] };
  }
  return null;
}

/** Link to another suite app, carrying the reader's language (English is the default, so it is left off). */
export function suiteHref(base: string, params: Record<string, string>, lang?: string): string {
  const u = new URL(base);
  for (const [k, v] of Object.entries(params)) if (v) u.searchParams.set(k, v);
  if (lang && lang !== "en") u.searchParams.set("lang", lang);
  return u.toString();
}

/** Opened from RDP: embedded, ?from=rdp, or a link clicked on an RDP page. */
export function cameFromRdp(search: string, referrer: string, origins: readonly string[] = RDP_ORIGINS): boolean {
  if (isEmbedded(search)) return true;
  const from = new URLSearchParams(search.startsWith("?") ? search : `?${search}`).get("from");
  if ((from ?? "").toLowerCase() === "rdp") return true;
  try {
    return !!referrer && origins.includes(new URL(referrer).origin);
  } catch {
    return false;
  }
}
