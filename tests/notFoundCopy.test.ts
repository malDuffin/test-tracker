import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const dir = join(__dirname, "../public/i18n");
const KEYS = [
  "Page not found",
  "This page drifted away. Let's get you back to shore.",
  "Go to home",
  "Go back",
];

describe("404 page copy", () => {
  it("is translated in every language file, with no em or en dashes", () => {
    const files = readdirSync(dir).filter((f) => f.endsWith(".json") && !f.startsWith("_"));
    expect(files.length).toBeGreaterThan(20);
    for (const file of files) {
      const dict = JSON.parse(readFileSync(join(dir, file), "utf8")) as Record<string, string>;
      for (const key of KEYS) {
        expect(dict[key], `${file}: ${key}`).toBeTruthy();
        expect(/[\u2013\u2014]/.test(dict[key]!), `${file}: dash`).toBe(false);
      }
    }
  });
});
