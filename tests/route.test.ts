import { describe, expect, it } from "vitest";
import { isKnownPath } from "@/lib/route";

describe("isKnownPath", () => {
  it("accepts the site root and index.html", () => {
    expect(isKnownPath("/", "/")).toBe(true);
    expect(isKnownPath("/index.html", "/")).toBe(true);
  });
  it("accepts a sub-path base with or without the trailing slash", () => {
    expect(isKnownPath("/test-tracker", "/test-tracker/")).toBe(true);
    expect(isKnownPath("/test-tracker/", "/test-tracker/")).toBe(true);
    expect(isKnownPath("/test-tracker/index.html", "/test-tracker/")).toBe(true);
  });
  it("rejects everything else", () => {
    expect(isKnownPath("/this-does-not-exist", "/")).toBe(false);
    expect(isKnownPath("/test-tracker/nope", "/test-tracker/")).toBe(false);
    expect(isKnownPath("/other", "/test-tracker/")).toBe(false);
  });
});
