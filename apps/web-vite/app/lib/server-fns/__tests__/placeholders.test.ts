import { describe, expect, it } from "vite-plus/test";
import { loadProviderPlaceholderCatalog } from "../placeholders.server";

const CATALOG_KEY_PATTERN = /^[a-z0-9-]+\/[a-z0-9-]+$/;

describe("loadProviderPlaceholderCatalog", () => {
  it("loads 458 placeholder entries from JSON config", () => {
    const catalog = loadProviderPlaceholderCatalog();
    expect(Object.keys(catalog)).toHaveLength(458);
  });

  it("includes known sample entries with title and description", () => {
    const catalog = loadProviderPlaceholderCatalog();

    expect(catalog["ambulance/dispatch"]).toEqual({
      title: "Dispatch",
      description: "Ambulance dispatch center.",
    });
    expect(catalog["waste-cssd/training"]).toEqual({
      title: "CSSD Staff Training",
      description: "Training records and competency assessments.",
    });
  });

  it("uses category/feature key format for every entry", () => {
    const catalog = loadProviderPlaceholderCatalog();

    for (const key of Object.keys(catalog)) {
      expect(key).toMatch(CATALOG_KEY_PATTERN);
      expect(catalog[key].title.length).toBeGreaterThan(0);
      expect(catalog[key].description.length).toBeGreaterThan(0);
    }
  });

  it("supports loader lookup by category and feature", () => {
    const catalog = loadProviderPlaceholderCatalog();

    const found = catalog["ambulance/dispatch"];
    const missing = catalog["not-a-real/category"];

    expect(found).toBeDefined();
    expect(missing).toBeUndefined();
  });
});
