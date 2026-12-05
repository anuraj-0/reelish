# 03 — Recipe data model

> Split from `master-instruction.md`. Everything outside these quoted notes is copied word for word from the master. Quoted notes like this one were added by the split and are not part of the master.
>
> **Master sections:** §5.2 (Phase 1)
>
> **Priority (§16):** P0 — needed by "Evidence-backed structured recipes."
>
> **Architecture (`architecture.md`, wins over S4):** §2, §8, §12 (Domain memory), §20
>
> **Build after (suggested, not from the master):** 01
>
> **Also follow:** the shared docs `S1`–`S6` (they apply to every part).

### Phase 1: Reliable extraction and foundational product capabilities

#### 5.2 Recipe data model

Design a structured recipe domain model.

Consider the following entities:

- Recipe
- RecipeSource
- SourceEvidence
- RecipeVersion
- Ingredient
- IngredientQuantity
- RecipeIngredient
- CookingStep
- StepIngredient
- Equipment
- CookingTimer
- RecipeAdaptation
- ImportJob
- ExtractionRun
- ValidationIssue
- UserRecipe
- Collection
- CookingSession
- CookingOutcome
- UserPreference
- RecipeNote

These are conceptual entities, not a mandatory table-per-entity requirement.

Choose appropriate relational and JSON representations based on actual query patterns and complexity.

Ingredients must have stable identifiers so that changes to serving sizes or substitutions can propagate consistently throughout the recipe.

Support:

- Quantity ranges.
- Fractions.
- Optional ingredients.
- Approximate quantities.
- Preparation instructions.
- Ingredient groups.
- Unknown quantities.
- Count, mass and volume units.
- Ingredients used across multiple steps.
- Ingredients divided between different stages of cooking.

Do not represent the entire recipe solely as unstructured text.

Use typed, validated schemas and explicit schema versioning.

## Tests for this part (from §13)

### Unit tests

- Ingredient normalization.

### Integration tests

- Database persistence.

Include error paths, mobile layouts, authentication boundaries and accessibility checks.
