import { z } from "zod";
import { quantityLabel, type QuantityLabel } from "./labels";
import { preparationStepIndex } from "./preparation";
import { isAmbiguousQuantity } from "./quantity";
import { Quantity, type Ingredient, type Portion, type Recipe, type Step } from "./schema";
import { normalizeUnit } from "./units";

/**
 * The user's corrections, stored separately from the extracted recipe.
 * Keyed by ingredient id. The original recipe is never modified.
 */
export const RecipeEdits = z.object({
  quantities: z.record(z.string(), Quantity),
});
export type RecipeEdits = z.infer<typeof RecipeEdits>;

export const EMPTY_EDITS: RecipeEdits = { quantities: {} };

export type ViewIngredient = Ingredient & {
  /** What to show: the user's quantity if edited, otherwise the extracted one. */
  displayQuantity: Ingredient["quantity"];
  label: QuantityLabel;
  edited: boolean;
  /** The extracted quantity and its label, kept for "revert" and context. */
  original: { quantity: Ingredient["quantity"]; label: Exclude<QuantityLabel, "edited"> };
  /**
   * Set when the amount could be misread ("1 5kg"): the creator's own line, shown as written
   * ("1 5kg turkey (11 lbs)"), or "" when we have no line to show. Null when the amount is clear.
   */
  creatorWording: string | null;
};

export type ViewStepIngredient = ViewIngredient & {
  /** True when this step uses only part of the ingredient (the step has a portion for it). */
  divided: boolean;
  /** How much this step uses. Null when it uses all of it, or when the split can't follow the user's edit. */
  stepQuantity: Quantity | null;
};

export type ViewStep = Step & { ingredients: ViewStepIngredient[] };

export type ViewRecipe = Omit<Recipe, "ingredients" | "steps"> & {
  ingredients: ViewIngredient[];
  steps: ViewStep[];
};

/** Merge edits over the extracted recipe for display. Pure; never mutates `recipe`. */
export function applyEdits(recipe: Recipe, edits: RecipeEdits): ViewRecipe {
  const ingredients: ViewIngredient[] = recipe.ingredients.map((ing) => {
    const originalLabel = quantityLabel(ing);
    const override = edits.quantities[ing.id];
    return {
      ...ing,
      displayQuantity: override ?? ing.quantity,
      label: override ? "edited" : originalLabel,
      edited: Boolean(override),
      original: { quantity: ing.quantity, label: originalLabel },
      creatorWording: !override && ing.quantity && isAmbiguousQuantity(ing.quantity.raw) ? creatorLine(ing) : null,
    };
  });
  const byId = new Map(ingredients.map((i) => [i.id, i]));
  const preparedAt = new Map(recipe.ingredients.map((i) => [i.id, preparationStepIndex(i, recipe.steps)]));
  const steps: ViewStep[] = recipe.steps.map((step, index) => ({
    ...step,
    ingredients: step.ingredientIds.flatMap((id) => {
      const viewIng = byId.get(id);
      if (!viewIng) return [];
      const portion = step.portions.find((p) => p.ingredientId === id);
      const ing: ViewStepIngredient = { ...viewIng, divided: Boolean(portion), stepQuantity: portion ? portionFor(portion, viewIng) : null };
      // Don't show "blended into a paste" before (or in) the step that does the blending.
      const at = preparedAt.get(id);
      return at !== null && at !== undefined && index <= at ? [{ ...ing, preparation: null }] : [ing];
    }),
  }));
  return { ...recipe, ingredients, steps };
}

/**
 * The step's share after the user's edit. Unedited: the portion as extracted. Edited: the same
 * fraction of the new total, computed here (never by a model), when the portion, the original total
 * and the edit are all numbers in one unit. Otherwise null: we don't guess.
 */
function portionFor(portion: Portion, ing: ViewIngredient): Quantity | null {
  if (!ing.edited) return portion.quantity;
  const p = portion.quantity;
  const from = ing.original.quantity;
  const to = ing.displayQuantity;
  if (!from || !to || p.amount === null || from.amount === null || to.amount === null) return null;
  if (from.amountMax !== null || p.amountMax !== null) return null;
  const unit = (q: Quantity) => (q.unit ? normalizeUnit(q.unit)?.unit : null) ?? null;
  if (unit(p) !== unit(from) || unit(p) !== unit(to)) return null;
  const ratio = p.amount / from.amount;
  const amount = round(to.amount * ratio);
  const amountMax = to.amountMax !== null ? round(to.amountMax * ratio) : null;
  const text = amountMax !== null ? `${amount}–${amountMax}` : `${amount}`;
  return { raw: p.unit ? `${text} ${p.unit}` : text, amount, amountMax, unit: p.unit };
}

const round = (n: number) => Math.round(n * 100) / 100;

/** The creator's line for this ingredient, as written (list bullet and extra spaces removed). */
function creatorLine(ing: Ingredient): string {
  const excerpt = ing.evidence.find((e) => e.excerpt)?.excerpt ?? "";
  return excerpt
    .replace(/^\s*[-•*]\s*/, "")
    .replace(/\s+/g, " ")
    .replace(/\s+\)/g, ")")
    .trim();
}

export function setQuantity(edits: RecipeEdits, ingredientId: string, quantity: z.infer<typeof Quantity>): RecipeEdits {
  return { ...edits, quantities: { ...edits.quantities, [ingredientId]: quantity } };
}

export function revertQuantity(edits: RecipeEdits, ingredientId: string): RecipeEdits {
  const rest = { ...edits.quantities };
  delete rest[ingredientId];
  return { ...edits, quantities: rest };
}

/** Required ingredients still without an amount. Optional extras (e.g. a garnish) don't count. */
export function missingQuantityCount(view: ViewRecipe): number {
  return view.ingredients.filter((i) => i.displayQuantity === null && !i.optional).length;
}

export function requiredIngredientCount(view: ViewRecipe): number {
  return view.ingredients.filter((i) => !i.optional).length;
}
