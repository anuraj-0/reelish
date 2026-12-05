# 13 — Serving size scaling

> Split from `master-instruction.md`. Everything outside these quoted notes is copied word for word from the master. Quoted notes like this one were added by the split and are not part of the master.
>
> **Master sections:** §5.10 (Phase 3)
>
> **Priority (§16):** P1 — "Serving size scaling."
>
> **Architecture (`architecture.md`, wins over S4):** §2, §3 (Domain service: scaling), §5 (Recipe adaptation), §20
>
> **Build after (suggested, not from the master):** 03, 11
>
> **Split note:** "Update shopping list quantities." applies once shopping lists exist (part 23).
>
> **Also follow:** the shared docs `S1`–`S6` (they apply to every part).

### Phase 3: Recipe adaptation and personalization

#### 5.10 Serving size scaling

Implement a deterministic quantity scaling engine.

When a recipe changes from two servings to four servings:

- Update ingredient quantities.
- Update quantities referenced inside instructions.
- Update step-specific ingredient amounts.
- Update shopping list quantities.

Do not simply rewrite the ingredient list using an LLM.

Preserve the original quantity values and derive scaled quantities from them.

Handle nonlinear adjustments cautiously, including:

- Spices.
- Salt.
- Baking ingredients.
- Cooking times.
- Pan sizes.
- Equipment capacity.

Flag cases where linear scaling may not produce reliable results.

## Tests for this part (from §13)

### Unit tests

- Quantity scaling.

### End-to-end tests

- Scaling a recipe.

Include error paths, mobile layouts, authentication boundaries and accessibility checks.

## Analytics events for this part (from §11)

- Recipe adapted.
