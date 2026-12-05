import { describe, expect, it } from "vitest";
import { FIXTURE_RECIPES } from "@/lib/fixtures";
import { parseQuantity } from "@/lib/recipe/quantity";
import { isApproximate, normalizeUnit, quantityKind } from "@/lib/recipe/units";

describe("Ingredient normalization: units", () => {
  it.each([
    ["Tablespoons", "tbsp", "volume"],
    ["tbsp.", "tbsp", "volume"],
    ["T", "tbsp", "volume"],
    ["t", "tsp", "volume"],
    ["teaspoon", "tsp", "volume"],
    ["cups", "cup", "volume"],
    ["ML", "ml", "volume"],
    ["litres", "l", "volume"],
    ["fl", "fl oz", "volume"],
    ["grams", "g", "mass"],
    ["g", "g", "mass"],
    ["Kg", "kg", "mass"],
    ["lbs", "lb", "mass"],
    ["ounces", "oz", "mass"],
    ["cloves", "clove", "count"],
    ["cans", "can", "count"],
    ["sticks", "stalk", "count"],
  ])("%s → %s (%s)", (input, unit, kind) => {
    expect(normalizeUnit(input)).toEqual({ unit, kind });
  });

  it("keeps words that aren't measuring units, with no kind", () => {
    expect(normalizeUnit("Large")).toEqual({ unit: "large", kind: null });
    expect(normalizeUnit("pinch")).toEqual({ unit: "pinch", kind: null });
  });

  it("returns null for an empty unit", () => {
    expect(normalizeUnit("  ")).toBeNull();
  });
});

describe("Ingredient normalization: what an amount measures", () => {
  const kind = (raw: string) => quantityKind(parseQuantity(raw)!);

  it.each([
    ["150 g", "mass"],
    ["1½ lbs", "mass"],
    ["½–1 tbsp", "volume"],
    ["2 cups (½ head)", "volume"],
    ["3", "count"],
    ["3 eggs", "count"],
    ["2 large onions", "count"],
    ["2 cloves", "count"],
  ])("%s → %s", (raw, expected) => {
    expect(kind(raw)).toBe(expected);
  });

  it.each(["a drizzle", "to taste", "1 5kg"])("%s has no kind (no usable number)", (raw) => {
    expect(kind(raw)).toBeNull();
  });
});

describe("Ingredient normalization: approximate amounts", () => {
  it.each(["about 2 cups", "approx. 200 g", "~200 g", "a pinch", "pinch of salt", "to taste", "a handful", "2ish tbsp", "a few sprigs", "Around 1 cup"])("%s is approximate", (raw) => {
    expect(isApproximate(raw)).toBe(true);
  });

  it.each(["2 cups", "150 g", "½–1 tbsp", "1 1/2 tsp", "3 eggs", "2 cloves"])("%s is exact", (raw) => {
    expect(isApproximate(raw)).toBe(false);
  });

  it("classifies every amount in the saved recipes without throwing", () => {
    for (const r of FIXTURE_RECIPES)
      for (const ing of r.ingredients) {
        if (!ing.quantity) continue;
        expect(() => quantityKind(ing.quantity!)).not.toThrow();
        expect(typeof isApproximate(ing.quantity.raw)).toBe("boolean");
      }
  });
});
