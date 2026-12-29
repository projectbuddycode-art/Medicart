import { describe, expect, it } from "vitest";
import { normalise, rankProducts, scoreDocument, tokenise, withinOneEdit, type SearchDoc } from "./search";

const doc = (partial: Partial<SearchDoc> & { id: string; name: string }): SearchDoc => ({
  sku: "",
  genericName: "",
  manufacturer: "",
  brand: "",
  category: "",
  ...partial,
});

const catalogue: SearchDoc[] = [
  doc({ id: "bp", name: "Digital Blood Pressure Monitor", sku: "DEV-BPM-01", category: "Medical Devices", brand: "Careline Devices" }),
  doc({ id: "glu", name: "Blood Glucose Monitor", sku: "DEV-GLM-01", category: "Diabetes Care", brand: "Careline Devices" }),
  doc({ id: "d3", name: "Vitamin D3 Capsules", sku: "WEL-D3-60", category: "Vitamins & Supplements", brand: "Nourish Labs" }),
  doc({ id: "multi", name: "Adult Multivitamin", sku: "WEL-MVT-30", category: "Vitamins & Supplements", brand: "Nourish Labs" }),
  doc({ id: "oil", name: "Ayurvedic Massage Oil", sku: "AYU-OIL-200", category: "Ayurvedic Products", brand: "Herb & Root" }),
  doc({ id: "kit", name: "Compact First Aid Kit", sku: "AID-KIT-01", category: "First Aid", brand: "Careline Devices" }),
];

const ids = (query: string) => rankProducts(query, catalogue).map((item) => item.id);

describe("normalise and tokenise", () => {
  it("lowercases, strips punctuation and expands ampersands", () => {
    expect(normalise("Vitamins & Supplements")).toBe("vitamins and supplements");
    expect(tokenise("  DEV-BPM-01 ")).toEqual(["dev", "bpm", "01"]);
    expect(tokenise("")).toEqual([]);
  });
});

describe("withinOneEdit", () => {
  it("accepts a single substitution, insertion or deletion", () => {
    expect(withinOneEdit("vitamin", "vitamin")).toBe(true);
    expect(withinOneEdit("vitamen", "vitamin")).toBe(true);
    expect(withinOneEdit("vitamn", "vitamin")).toBe(true);
    expect(withinOneEdit("vitaminn", "vitamin")).toBe(true);
  });

  it("rejects two or more edits", () => {
    expect(withinOneEdit("vitmen", "vitamin")).toBe(false);
    expect(withinOneEdit("monitor", "motor")).toBe(false);
  });
});

describe("rankProducts", () => {
  it("returns everything, in order, for an empty query", () => {
    expect(ids("")).toEqual(catalogue.map((item) => item.id));
    expect(ids("   ")).toEqual(catalogue.map((item) => item.id));
  });

  it("requires every word to match, in any order", () => {
    expect(ids("monitor blood")).toEqual(["bp", "glu"]);
    expect(ids("monitor glucose")).toEqual(["glu"]);
    expect(ids("monitor shampoo")).toEqual([]);
  });

  it("ranks a name match above a category-only match", () => {
    // "vitamin" is in the D3 name; the multivitamin only matches via category.
    expect(ids("vitamin")[0]).toBe("d3");
    expect(ids("vitamin")).toContain("multi");
  });

  it("finds products by SKU, with or without dashes", () => {
    expect(ids("DEV-BPM-01")[0]).toBe("bp");
    expect(ids("devbpm")).toEqual(["bp"]);
    expect(ids("ayu oil")).toEqual(["oil"]);
  });

  it("understands everyday words through synonyms", () => {
    expect(ids("bp")[0]).toBe("bp");
    expect(ids("sugar")).toEqual(["glu"]);
    expect(ids("herbal")).toEqual(["oil"]);
    expect(ids("bandage")).toEqual(["kit"]);
  });

  it("tolerates one typing mistake", () => {
    expect(ids("glucse")).toEqual(["glu"]);
    expect(ids("ayurvedik")).toEqual(["oil"]);
  });

  it("does not match unrelated words", () => {
    expect(ids("paracetamol")).toEqual([]);
    expect(scoreDocument(["zzz"], catalogue[0])).toBe(0);
  });
});
