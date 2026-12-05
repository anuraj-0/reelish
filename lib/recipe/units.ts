import type { Quantity } from "./schema";

/**
 * Ingredient amount normalization: what kind of unit an amount is in, and whether it's approximate.
 * Derived from the stored quantity whenever it's needed, never stored, so it can't drift from `raw`.
 */
export type UnitKind = "count" | "mass" | "volume";

const UNITS: Record<string, { unit: string; kind: UnitKind; aliases: string[] }> = {
  g: { unit: "g", kind: "mass", aliases: ["g", "gr", "gram", "grams", "gramme", "grammes"] },
  kg: { unit: "kg", kind: "mass", aliases: ["kg", "kgs", "kilo", "kilos", "kilogram", "kilograms"] },
  mg: { unit: "mg", kind: "mass", aliases: ["mg", "milligram", "milligrams"] },
  // "oz" alone is weight in recipes; fluid ounces are written "fl oz".
  oz: { unit: "oz", kind: "mass", aliases: ["oz", "ounce", "ounces"] },
  lb: { unit: "lb", kind: "mass", aliases: ["lb", "lbs", "pound", "pounds"] },
  ml: { unit: "ml", kind: "volume", aliases: ["ml", "mls", "millilitre", "millilitres", "milliliter", "milliliters"] },
  cl: { unit: "cl", kind: "volume", aliases: ["cl", "centilitre", "centilitres", "centiliter", "centiliters"] },
  dl: { unit: "dl", kind: "volume", aliases: ["dl", "decilitre", "decilitres", "deciliter", "deciliters"] },
  l: { unit: "l", kind: "volume", aliases: ["l", "litre", "litres", "liter", "liters"] },
  tsp: { unit: "tsp", kind: "volume", aliases: ["tsp", "tsps", "teaspoon", "teaspoons"] },
  tbsp: { unit: "tbsp", kind: "volume", aliases: ["tbsp", "tbsps", "tbs", "tbl", "tablespoon", "tablespoons"] },
  cup: { unit: "cup", kind: "volume", aliases: ["cup", "cups", "c"] },
  "fl oz": { unit: "fl oz", kind: "volume", aliases: ["fl", "floz", "fl oz"] },
  pint: { unit: "pint", kind: "volume", aliases: ["pt", "pint", "pints"] },
  quart: { unit: "quart", kind: "volume", aliases: ["qt", "quart", "quarts"] },
  gallon: { unit: "gallon", kind: "volume", aliases: ["gal", "gallon", "gallons"] },
  piece: { unit: "piece", kind: "count", aliases: ["piece", "pieces", "pc", "pcs", "x"] },
  clove: { unit: "clove", kind: "count", aliases: ["clove", "cloves"] },
  can: { unit: "can", kind: "count", aliases: ["can", "cans", "tin", "tins"] },
  slice: { unit: "slice", kind: "count", aliases: ["slice", "slices"] },
  sprig: { unit: "sprig", kind: "count", aliases: ["sprig", "sprigs"] },
  bunch: { unit: "bunch", kind: "count", aliases: ["bunch", "bunches"] },
  stalk: { unit: "stalk", kind: "count", aliases: ["stalk", "stalks", "stick", "sticks"] },
  head: { unit: "head", kind: "count", aliases: ["head", "heads"] },
  leaf: { unit: "leaf", kind: "count", aliases: ["leaf", "leaves"] },
};

const BY_ALIAS = new Map(Object.values(UNITS).flatMap((u) => u.aliases.map((a) => [a, u] as const)));

/**
 * The canonical unit and its kind: "Tablespoons" → tbsp (volume), "grams" → g (mass).
 * Kind is null for words that aren't measuring units ("large", "eggs", "pinch").
 * "T" is a tablespoon and "t" a teaspoon, so case is checked before lower-casing.
 */
export function normalizeUnit(input: string): { unit: string; kind: UnitKind | null } | null {
  const raw = input.trim().replace(/\.$/, "");
  if (!raw) return null;
  if (raw === "T") return { unit: "tbsp", kind: "volume" };
  if (raw === "t") return { unit: "tsp", kind: "volume" };
  const key = raw.toLowerCase().replace(/\s+/g, " ");
  const known = BY_ALIAS.get(key);
  return known ? { unit: known.unit, kind: known.kind } : { unit: key, kind: null };
}

/**
 * What a quantity measures. A number with no measuring unit counts items ("3 eggs", "2 large onions"),
 * because the parser takes the first word after the number as the unit. Null when there's no number.
 */
export function quantityKind(q: Quantity): UnitKind | null {
  if (q.amount === null) return null;
  if (q.unit === null) return "count";
  return normalizeUnit(q.unit)?.kind ?? "count";
}

const APPROXIMATE =
  /(^|\s)~|\b(about|approx|approximately|around|roughly|some|a few|a couple|pinch|dash|splash|drizzle|handful|knob|to taste|as needed|a little|a bit)\b|\d-?ish\b/i;

/** True for amounts the creator gave loosely: "about 2 cups", "a pinch", "~200 g", "to taste". */
export function isApproximate(raw: string): boolean {
  return APPROXIMATE.test(raw);
}
