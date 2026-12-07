import { describe, it, expect } from "vitest";
import creatures from "../src/data/creatures.json";

describe("sample data", () => {
  it("has unique creature ids", () => {
    const ids = creatures.map((c) => c.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("every evolution points to an existing creature", () => {
    const ids = new Set(creatures.map((c) => c.id));
    for (const c of creatures) {
      for (const next of c.evolvesTo) {
        expect(ids.has(next)).toBe(true);
      }
    }
  });
});
