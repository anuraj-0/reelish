# 10 — Recipe library (cookbook)

> Split from `master-instruction.md`. Everything outside these quoted notes is copied word for word from the master. Quoted notes like this one were added by the split and are not part of the master.
>
> **Master sections:** §5.3 (Phase 1)
>
> **Priority (§16):** P0 — "Persistent cookbook." and "Recipe editing." ("Cooking history." is P2)
>
> **Architecture (`architecture.md`, wins over S4):** §2, §4 (cookbook module), §12 (Domain memory), §13, §20
>
> **Build after (suggested, not from the master):** 03, 08
>
> **Split note:** "Recently cooked" and "Cooking history" need cooking sessions (part 12) and outcomes (part 21).
>
> **Also follow:** the shared docs `S1`–`S6` (they apply to every part).

### Phase 1: Reliable extraction and foundational product capabilities

#### 5.3 Recipe library

Build a persistent personal cookbook.

Capabilities:

- Save imported recipes.
- Edit recipes.
- Favorites.
- Collections.
- Automatic tags.
- Recipe thumbnails.
- Recently saved.
- Recently cooked.
- Cooking history.
- Personal notes.
- Delete and restore where appropriate.
- Duplicate detection.
- Filtering and sorting.
- Import status visibility.

Provide a clean distinction between saved recipes, original recipes and personal adaptations.

Users should be able to access their existing cookbook even if they stop paying for advanced AI features.

## Tests for this part (from §13)

### Unit tests

- Authorization.

### Integration tests

- Database persistence.

### End-to-end tests

- Reviewing and correcting extracted information.
- Saving a recipe.
- Finding a saved recipe.

Include error paths, mobile layouts, authentication boundaries and accessibility checks.

## Analytics events for this part (from §11)

- Recipe saved.
- Recipe edited.
