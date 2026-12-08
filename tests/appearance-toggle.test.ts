import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { AppearanceToggle } from "../src/components/AppearanceToggle";
import { DEFAULT_APPEARANCE } from "../src/lib/planet-background";

describe("AppearanceToggle", () => {
  const html = renderToStaticMarkup(createElement(AppearanceToggle));

  it("offers Light, Dark and Auto as one labelled radio group", () => {
    expect(html).toContain("<fieldset");
    expect(html).toContain("<legend");
    for (const word of ["Light", "Dark", "Auto"]) expect(html).toContain(word);
    expect(html.match(/type="radio"/g)).toHaveLength(3);
  });

  it("describes what Auto does for screen readers", () => {
    expect(html).toContain("aria-describedby");
    expect(html).toContain("Auto follows your device setting");
  });

  it("starts on the default choice", () => {
    expect(DEFAULT_APPEARANCE).toBe("light");
    expect(html.match(/checked=""/g)).toHaveLength(1);
    expect(html).toMatch(/value="light"[^>]*checked=""|checked=""[^>]*value="light"/);
  });
});
