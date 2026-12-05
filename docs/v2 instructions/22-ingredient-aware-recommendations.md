# 22 — Ingredient-aware recommendations

> Split from `master-instruction.md`. Everything outside these quoted notes is copied word for word from the master. Quoted notes like this one were added by the split and are not part of the master.
>
> **Master sections:** §5.16 (Phase 4)
>
> **Priority (§16):** P2 — "Ingredient-aware recommendations."
>
> **Architecture (`architecture.md`, wins over S4):** §2, §5 (Recipe search), §12, §20
>
> **Build after (suggested, not from the master):** 10, 20
>
> **Also follow:** the shared docs `S1`–`S6` (they apply to every part).

### Phase 4: Intelligent cookbook discovery and retention

#### 5.16 Ingredient-aware recommendations

Allow users to enter ingredients they already have.

Find relevant recipes in their existing cookbook.

Rank by:

- Ingredient overlap.
- Number of missing ingredients.
- Ingredient importance.
- User preferences.
- Cooking history.
- Available time.
- Equipment constraints.

Do not require users to maintain an exhaustive pantry inventory initially.

Make the experience useful even with a small list of available ingredients.
