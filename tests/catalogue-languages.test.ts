import { readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, it } from "vitest";
import { LANGUAGES } from "../src/i18n/languages";

it.each(LANGUAGES)("offers condition search and retry in $code", ({ code }) => {
  const path = join(__dirname, "../public/i18n", code + ".json");
  const dict = JSON.parse(readFileSync(path, "utf8")) as Record<string, string>;
  for (const key of [
    "Condition or gene",
    "I know the condition or gene",
    "Loading conditions…",
    "Could not load the list of conditions.",
    "Try again",
  ]) {
    expect(dict[key]?.trim(), key).toBeTruthy();
    if (code !== "en") expect(dict[key], key).not.toBe(key);
  }
  const example = dict["For example Duchenne, Angelman syndrome or KDM5B"];
  for (const term of ["Duchenne", "Angelman", "KDM5B"]) expect(example).toContain(term);
});
