# 15 — Ingredient substitutions

> Split from `master-instruction.md`. Everything outside these quoted notes is copied word for word from the master. Quoted notes like this one were added by the split and are not part of the master.
>
> **Master sections:** §5.12 (Phase 3)
>
> **Priority (§16):** P1 — "Ingredient substitutions."
>
> **Architecture (`architecture.md`, wins over S4):** §2, §5 (Recipe adaptation), §7, §8, §17, §20
>
> **Build after (suggested, not from the master):** 13, 14
>
> **Split note:** The Cooking safety rules in part 16 also apply to substitutions, especially allergies.
>
> **Also follow:** the shared docs `S1`–`S6` (they apply to every part).

### Phase 3: Recipe adaptation and personalization

#### 5.12 Ingredient substitutions

Allow users to indicate missing ingredients.

Generate context-aware alternatives based on:

- Ingredient function in the recipe.
- Cuisine.
- Cooking method.
- Dietary requirements.
- Allergies.
- Taste preferences.
- Available ingredients.
- Regional ingredient availability.

A substitution should explain:

- What to substitute.
- Suggested quantity.
- Required changes to the cooking process.
- Expected differences in taste or texture.
- Any important limitations.

Substitutions should update all affected recipe steps.

Always preserve the original recipe.

## Tests for this part (from §13)

### Integration tests

- Recipe adaptations.

### End-to-end tests

- Substituting an ingredient.

Include error paths, mobile layouts, authentication boundaries and accessibility checks.

## Analytics events for this part (from §11)

- Recipe adapted.
