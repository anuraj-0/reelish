import { afterEach, describe, expect, it, vi } from "vitest";
import { resetEnvForTests } from "@/lib/env";
import { FIXTURE_RECIPES, findFixtureByKey, getFixtureRecipe } from "@/lib/fixtures";
import { dividedButterSynthetic } from "@/lib/fixtures/divided-butter-synthetic";
import { soupYoutube } from "@/lib/fixtures/soup-youtube";
import { turkeyInstagram } from "@/lib/fixtures/turkey-instagram";
import { applyEdits, EMPTY_EDITS, missingQuantityCount, revertQuantity, setQuantity } from "@/lib/recipe/edits";
import { quantityLabel } from "@/lib/recipe/labels";
import { parseQuantity } from "@/lib/recipe/quantity";
import { Recipe, upgradeRecipe } from "@/lib/recipe/schema";

/** A step as version 1 stored it: everything but `portions`. */
const withoutPortions = (st: object) => Object.fromEntries(Object.entries(st).filter(([k]) => k !== "portions"));

function deepFreeze<T>(o: T): T {
  Object.freeze(o);
  for (const v of Object.values(o as object)) if (v && typeof v === "object" && !Object.isFrozen(v)) deepFreeze(v);
  return o;
}

describe("Recipe schema", () => {
  it.each(FIXTURE_RECIPES.map((r) => [r.id, r]))("fixture %s is valid", (_id, recipe) => {
    const result = Recipe.safeParse(recipe);
    expect(result.success, JSON.stringify(result.error?.issues, null, 2)).toBe(true);
  });

  it("rejects a quantity on an ingredient marked missing", () => {
    const bad = structuredClone(turkeyInstagram);
    bad.ingredients[0].quantity = { raw: "5 kg", amount: 5, amountMax: null, unit: "kg" };
    expect(Recipe.safeParse(bad).success).toBe(false);
  });

  it("rejects a stated quantity with no quantity value", () => {
    const bad = structuredClone(soupYoutube);
    bad.ingredients[0].quantity = null;
    expect(Recipe.safeParse(bad).success).toBe(false);
  });

  it("rejects a step referencing an unknown ingredient", () => {
    const bad = structuredClone(soupYoutube);
    bad.steps[0].ingredientIds.push("does-not-exist");
    expect(Recipe.safeParse(bad).success).toBe(false);
  });

  it("rejects facts without evidence", () => {
    const bad = structuredClone(soupYoutube);
    bad.ingredients[1].evidence = [];
    expect(Recipe.safeParse(bad).success).toBe(false);
  });

  it("rejects duplicate ingredient ids", () => {
    const bad = structuredClone(soupYoutube);
    bad.ingredients[1].id = bad.ingredients[0].id;
    expect(Recipe.safeParse(bad).success).toBe(false);
  });
});

describe("parseQuantity", () => {
  it.each([
    ["2 cups", 2, null, "cups"],
    ["150g", 150, null, "g"],
    ["½ cup", 0.5, null, "cup"],
    ["1½ tbsp", 1.5, null, "tbsp"],
    ["1 1/2 tsp", 1.5, null, "tsp"],
    ["1/2-1 tbsp", 0.5, 1, "tbsp"],
    ["½–1 tbsp", 0.5, 1, "tbsp"],
    ["2 to 3 cloves", 2, 3, "cloves"],
    ["3", 3, null, null],
    ["2 cloves (quartered)", 2, null, "cloves"],
    ["0,5 kg", 0.5, null, "kg"],
  ])("%s", (raw, amount, amountMax, unit) => {
    expect(parseQuantity(raw)).toEqual({ raw, amount, amountMax, unit });
  });

  it("keeps non-numeric quantities as raw text", () => {
    expect(parseQuantity("a drizzle")).toEqual({ raw: "a drizzle", amount: null, amountMax: null, unit: null });
    expect(parseQuantity("to taste")).toEqual({ raw: "to taste", amount: null, amountMax: null, unit: null });
  });

  it("returns null for empty input and normalises whitespace", () => {
    expect(parseQuantity("   ")).toBeNull();
    expect(parseQuantity("  2   cups ")?.raw).toBe("2 cups");
  });
});

describe("quantityLabel", () => {
  const ev = (source: Parameters<typeof quantityLabel>[0]["evidence"][number]["source"]) => [{ source }];
  it("maps creator sources to confirmed", () => {
    for (const s of ["video_speech", "video_on_screen_text", "caption", "description", "linked_recipe"] as const) {
      expect(quantityLabel({ quantityStatus: "stated", evidence: ev(s) })).toBe("confirmed");
    }
  });
  it("treats visual-only and estimated quantities as suggested", () => {
    expect(quantityLabel({ quantityStatus: "stated", evidence: ev("video_visual") })).toBe("suggested");
    expect(quantityLabel({ quantityStatus: "suggested", evidence: ev("caption") })).toBe("suggested");
    expect(quantityLabel({ quantityStatus: "stated", evidence: ev("model_estimate") })).toBe("suggested");
  });
  it("maps missing to not specified", () => {
    expect(quantityLabel({ quantityStatus: "missing", evidence: ev("video_speech") })).toBe("not_specified");
  });
});

describe("applyEdits", () => {
  it("shows a user quantity in the ingredient list and in every step that uses it, without touching the original", () => {
    const original = deepFreeze(structuredClone(turkeyInstagram));
    const snapshot = JSON.stringify(original);
    const edits = setQuantity(EMPTY_EDITS, "butter-rub", parseQuantity("1 stick")!);

    const view = applyEdits(original, edits);

    const ing = view.ingredients.find((i) => i.id === "butter-rub")!;
    expect(ing.displayQuantity?.raw).toBe("1 stick");
    expect(ing.label).toBe("edited");
    expect(ing.original).toEqual({ quantity: null, label: "not_specified" });

    const stepsUsingButter = view.steps.filter((s) => s.ingredientIds.includes("butter-rub"));
    expect(stepsUsingButter.length).toBeGreaterThan(1);
    for (const s of stepsUsingButter) {
      expect(s.ingredients.find((i) => i.id === "butter-rub")?.displayQuantity?.raw).toBe("1 stick");
    }

    expect(JSON.stringify(original)).toBe(snapshot);
    expect(original.ingredients.find((i) => i.id === "butter-rub")?.quantity).toBeNull();
  });

  it("reverting restores the extracted quantity and label", () => {
    const edits = revertQuantity(setQuantity(EMPTY_EDITS, "broth", parseQuantity("1 litre")!), "broth");
    const ing = applyEdits(soupYoutube, edits).ingredients.find((i) => i.id === "broth")!;
    expect(ing.displayQuantity?.raw).toBe("4 cups");
    expect(ing.label).toBe("confirmed");
    expect(ing.edited).toBe(false);
  });

  it("counts quantities the user can still fill in", () => {
    const view = applyEdits(turkeyInstagram, EMPTY_EDITS);
    expect(missingQuantityCount(view)).toBe(6);
    expect(missingQuantityCount(applyEdits(turkeyInstagram, setQuantity(EMPTY_EDITS, "turkey", parseQuantity("5 kg")!)))).toBe(5);
  });

  it("keeps step ingredients in the step's own order", () => {
    const step = applyEdits(soupYoutube, EMPTY_EDITS).steps[0];
    expect(step.ingredients.map((i) => i.id)).toEqual(step.ingredientIds);
  });
});

describe("Schema v2: ingredients divided between steps", () => {
  it("accepts the synthetic divided-ingredient recipe", () => {
    const result = Recipe.safeParse(dividedButterSynthetic);
    expect(result.success, JSON.stringify(result.error?.issues, null, 2)).toBe(true);
  });

  it("rejects a portion for an ingredient the step doesn't use", () => {
    const bad = structuredClone(dividedButterSynthetic);
    bad.steps[1].portions.push({ ingredientId: "beans", quantity: { raw: "10 g", amount: 10, amountMax: null, unit: "g" } });
    expect(Recipe.safeParse(bad).success).toBe(false);
  });

  it("rejects two portions for the same ingredient in one step", () => {
    const bad = structuredClone(dividedButterSynthetic);
    bad.steps[0].portions.push(bad.steps[0].portions[0]);
    expect(Recipe.safeParse(bad).success).toBe(false);
  });

  it("rejects a version 1 recipe as the current version", () => {
    expect(Recipe.safeParse(toV1(soupYoutube)).success).toBe(false);
  });
});

/** The soup as it was stored before part 03: version 1, steps without portions. */
function toV1(r: Recipe) {
  return { ...structuredClone(r), schemaVersion: 1, steps: r.steps.map(withoutPortions) };
}

describe("upgradeRecipe", () => {
  it("reads a version 1 recipe as version 2 with no portions, changing nothing else", () => {
    const v1 = deepFreeze(toV1(soupYoutube));
    const up = upgradeRecipe(v1)!;
    expect(up.schemaVersion).toBe(2);
    expect(up.steps.every((s) => s.portions.length === 0)).toBe(true);
    expect({ ...up, schemaVersion: 1, steps: up.steps.map(withoutPortions) }).toEqual(v1);
  });

  it("returns version 2 recipes as they are", () => {
    expect(upgradeRecipe(dividedButterSynthetic)).toEqual(dividedButterSynthetic);
  });

  it.each([
    ["unknown version", { ...soupYoutube, schemaVersion: 3 }],
    ["broken recipe", { ...toV1(soupYoutube), title: "" }],
    ["not a recipe", "hello"],
  ])("returns null for a %s", (_name, data) => {
    expect(upgradeRecipe(data)).toBeNull();
  });
});

describe("Per-step amounts (applyEdits)", () => {
  const recipe = deepFreeze(structuredClone(dividedButterSynthetic));
  const butterIn = (view: ReturnType<typeof applyEdits>, step: number) => view.steps[step].ingredients.find((i) => i.id === "butter")!;

  it("shows the extracted portion when nothing is edited", () => {
    const view = applyEdits(recipe, EMPTY_EDITS);
    expect(butterIn(view, 0)).toMatchObject({ divided: true, stepQuantity: { raw: "20 g", amount: 20 } });
    expect(view.steps[0].ingredients.find((i) => i.id === "beans")).toMatchObject({ divided: false, stepQuantity: null });
  });

  it("rescales the portion by the same fraction when the total is edited in the same unit", () => {
    const view = applyEdits(recipe, setQuantity(EMPTY_EDITS, "butter", parseQuantity("60 g")!));
    expect(butterIn(view, 0).stepQuantity).toEqual({ raw: "30 g", amount: 30, amountMax: null, unit: "g" });
    expect(butterIn(view, 1).stepQuantity?.amount).toBe(30);
  });

  it("matches units by their normal form (grams and g)", () => {
    const view = applyEdits(recipe, setQuantity(EMPTY_EDITS, "butter", parseQuantity("50 grams")!));
    expect(butterIn(view, 0).stepQuantity?.amount).toBe(25);
  });

  it("doesn't guess when the edit is in another unit or has no number", () => {
    for (const raw of ["3 tbsp", "a knob"]) {
      const view = applyEdits(recipe, setQuantity(EMPTY_EDITS, "butter", parseQuantity(raw)!));
      expect(butterIn(view, 0)).toMatchObject({ divided: true, stepQuantity: null });
    }
  });

  it("never changes the original recipe", () => {
    applyEdits(recipe, setQuantity(EMPTY_EDITS, "butter", parseQuantity("60 g")!));
    expect(recipe.steps[0].portions[0].quantity.amount).toBe(20);
  });
});

describe("Synthetic test recipes", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    resetEnvForTests();
  });

  it("are served in fixtures mode", () => {
    vi.stubEnv("REELISH_PIPELINE", "fixtures");
    resetEnvForTests();
    expect(getFixtureRecipe(dividedButterSynthetic.id)).toBe(dividedButterSynthetic);
    expect(findFixtureByKey("youtube:synthDivid0")).toBe(dividedButterSynthetic);
  });

  it("are never served on the live site", () => {
    vi.stubEnv("REELISH_PIPELINE", "live");
    resetEnvForTests();
    expect(getFixtureRecipe(dividedButterSynthetic.id)).toBeUndefined();
    expect(findFixtureByKey("youtube:synthDivid0")).toBeUndefined();
    expect(getFixtureRecipe(soupYoutube.id)).toBe(soupYoutube);
  });
});
