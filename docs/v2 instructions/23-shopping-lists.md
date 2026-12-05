# 23 — Shopping lists

> Split from `master-instruction.md`. Everything outside these quoted notes is copied word for word from the master. Quoted notes like this one were added by the split and are not part of the master.
>
> **Master sections:** §5.17 (Phase 4)
>
> **Priority (§16):** P2 — "Shopping lists."
>
> **Architecture (`architecture.md`, wins over S4):** §2, §3 (Domain service: shopping list aggregation), §20
>
> **Build after (suggested, not from the master):** 13, 14
>
> **Also follow:** the shared docs `S1`–`S6` (they apply to every part).

### Phase 4: Intelligent cookbook discovery and retention

#### 5.17 Shopping lists

Generate shopping lists from one or multiple selected recipes.

Support:

- Ingredient aggregation.
- Serving size changes.
- Duplicate merging.
- Unit normalization.
- Grouping by grocery category.
- Checkboxes.
- Excluding ingredients already available.
- Manual edits.
- Sharing and export.

Avoid incorrect aggregation when units cannot be safely converted.
