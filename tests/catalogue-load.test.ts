import { expect, it, vi } from "vitest";
import { loadCatalogue } from "../src/lib/catalogue";

it("shares in-flight catalogue requests and permits a retry after a failed download", async () => {
  const fetch = vi.fn()
    .mockResolvedValueOnce({ ok: false })
    .mockResolvedValueOnce({ ok: true, json: async () => ({ c: [["Example", ["TEST"], [], "gene"]] }) });
  vi.stubGlobal("fetch", fetch);
  try {
    const first = loadCatalogue();
    expect(loadCatalogue()).toBe(first);
    await expect(first).rejects.toThrow("Catalogue unavailable");
    const index = await loadCatalogue();
    expect(index.search("TEST")[0].c.label).toBe("Example");
    expect(await loadCatalogue()).toBe(index);
    expect(fetch).toHaveBeenCalledTimes(2);
    expect(fetch.mock.calls.every(([url]) => url === "/data/catalogue.json")).toBe(true);
  } finally {
    vi.unstubAllGlobals();
  }
});
