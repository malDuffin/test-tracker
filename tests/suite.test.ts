import { describe, expect, it } from "vitest";
import { DEFAULT_PREFS, isEmbedded, parsePrefs, prefsFromSearch, readSuiteMessage } from "../src/lib/suite";
import { LANGUAGES, isRtl, matchLanguage, normalizeLanguage } from "../src/i18n/languages";

describe("suite settings from RDP", () => {
  it("reads RDP's URL parameters", () => {
    expect(prefsFromSearch("?font=opendyslexia&size=xl&spacing=comfortable&contrast=high&cvd=tritan")).toEqual({
      font: "opendyslexia", size: "xl", spacing: true, contrast: true, cvd: "tritan",
    });
  });
  it("falls back to defaults for missing or unknown values", () => {
    expect(prefsFromSearch("")).toEqual(DEFAULT_PREFS);
    expect(prefsFromSearch("?font=<script>&size=huge&cvd=red&contrast=low")).toEqual(DEFAULT_PREFS);
  });
  it("reads a posted prefs object, including numeric text sizes", () => {
    expect(parsePrefs({ font: "comic-sans", size: 2, spacing: true, contrast: false, cvd: "mono" })).toEqual({
      font: "comic-sans", size: "large", spacing: true, contrast: false, cvd: "mono",
    });
  });
  it("detects embed mode", () => {
    expect(isEmbedded("?embed=rdp")).toBe(true);
    expect(isEmbedded("?embed=1")).toBe(true);
    expect(isEmbedded("?embed=evil")).toBe(false);
    expect(isEmbedded("")).toBe(false);
  });
});

describe("postMessage checks", () => {
  const parent = { name: "parent" };
  const win = { parent, self: { name: "self" } };
  const ok = { type: "rdp:ui-prefs", source: "rare-disease-planet", prefs: { contrast: true } };
  it("accepts settings from the RDP parent", () => {
    const m = readSuiteMessage({ origin: "https://rarediseaseplanet.com", data: ok, source: parent as never }, win);
    expect(m).toEqual({ kind: "prefs", prefs: { ...DEFAULT_PREFS, contrast: true } });
  });
  it("accepts a language change", () => {
    const m = readSuiteMessage({ origin: "https://www.rarediseaseplanet.com", data: { type: "rdp:lang", source: "rare-disease-planet", lang: "pt-BR" }, source: parent as never }, win);
    expect(m).toEqual({ kind: "lang", lang: "pt-BR" });
  });
  it("rejects other origins, look-alike origins and non-parent sources", () => {
    expect(readSuiteMessage({ origin: "https://evil.example", data: ok, source: parent as never }, win)).toBeNull();
    expect(readSuiteMessage({ origin: "https://rarediseaseplanet.com.evil.example", data: ok, source: parent as never }, win)).toBeNull();
    expect(readSuiteMessage({ origin: "http://rarediseaseplanet.com", data: ok, source: parent as never }, win)).toBeNull();
    expect(readSuiteMessage({ origin: "https://rarediseaseplanet.com", data: ok, source: { other: 1 } as never }, win)).toBeNull();
  });
  it("rejects messages when not embedded", () => {
    const top = { parent: undefined as unknown, self: undefined as unknown };
    top.parent = top; top.self = top;
    expect(readSuiteMessage({ origin: "https://rarediseaseplanet.com", data: ok, source: top as never }, top)).toBeNull();
  });
  it("rejects wrong type, wrong source and bad language codes", () => {
    const o = "https://rarediseaseplanet.com";
    expect(readSuiteMessage({ origin: o, data: { ...ok, source: "x" }, source: parent as never }, win)).toBeNull();
    expect(readSuiteMessage({ origin: o, data: { ...ok, type: "rdp:auth-session" }, source: parent as never }, win)).toBeNull();
    expect(readSuiteMessage({ origin: o, data: { type: "rdp:lang", source: "rare-disease-planet", lang: "../x" }, source: parent as never }, win)).toBeNull();
    expect(readSuiteMessage({ origin: o, data: null, source: parent as never }, win)).toBeNull();
  });
});

describe("languages match Rare Disease Planet", () => {
  // RDP main (29 Nov 2026) plus Swahili and Indonesian, which are being added to RDP now.
  const RDP = ["en", "es", "fr", "de", "pt-BR", "nl", "sv", "fi", "ru", "zh-Hans", "zh-Hant", "ar", "fa", "he", "hi", "tr", "ga",
    "sco-ulster", "vi", "ja", "ko", "sk", "hr", "sr", "el", "it", "cy", "gd", "ur", "bn", "sw", "id"];
  it("offers every RDP language", () => {
    expect(LANGUAGES.map((l) => l.code).sort()).toEqual([...RDP].sort());
  });
  it("passes RDP codes through unchanged and falls back to English", () => {
    for (const c of RDP) expect(matchLanguage(c)).toBe(c);
    expect(normalizeLanguage("xx")).toBe("en");
    expect(normalizeLanguage("it-IT")).toBe("it");
    expect(normalizeLanguage("in")).toBe("id");
  });
  it("treats Urdu as right to left", () => {
    expect(isRtl("ur")).toBe(true);
    expect(isRtl("bn")).toBe(false);
  });
});

describe("links to other suite apps", () => {
  it("adds the language and encodes values", async () => {
    const { suiteHref } = await import("../src/lib/suite");
    expect(suiteHref("https://exoneditor.com/", { gene: "DMD" }, "fr")).toBe("https://exoneditor.com/?gene=DMD&lang=fr");
    expect(suiteHref("https://rarediseasebody.com/", { disease: "A & B" }, "en")).toBe("https://rarediseasebody.com/?disease=A+%26+B");
  });
});

describe("came from RDP", () => {
  it("knows when RDP opened the page", async () => {
    const { cameFromRdp } = await import("../src/lib/suite");
    expect(cameFromRdp("?embed=rdp", "")).toBe(true);
    expect(cameFromRdp("?from=rdp&gene=DMD", "")).toBe(true);
    expect(cameFromRdp("", "https://rarediseaseplanet.com/some/page")).toBe(true);
    expect(cameFromRdp("", "https://rarediseaseplanet.com.evil.example/")).toBe(false);
    expect(cameFromRdp("", "not a url")).toBe(false);
    expect(cameFromRdp("?gene=DMD", "")).toBe(false);
  });
});
