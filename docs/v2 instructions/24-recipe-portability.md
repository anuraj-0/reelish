# 24 — Recipe portability and export

> Split from `master-instruction.md`. Everything outside these quoted notes is copied word for word from the master. Quoted notes like this one were added by the split and are not part of the master.
>
> **Master sections:** §5.5 (Phase 1)
>
> **Priority (§16):** P2 — "Export and migration workflows."
>
> **Architecture (`architecture.md`, wins over S4):** §2, §8 (schema versioning), §20
>
> **Build after (suggested, not from the master):** 10
>
> **Split note:** §5 puts portability in Phase 1, but §16 puts export in P2.
>
> **Also follow:** the shared docs `S1`–`S6` (they apply to every part).

### Phase 1: Reliable extraction and foundational product capabilities

#### 5.5 Recipe portability

Support:

- Print-friendly recipes.
- Clean PDF export.
- Copy formatted recipe.
- Structured JSON export.
- Bulk cookbook export.
- Shareable recipe links with appropriate privacy controls.

Avoid subscription-based data lock-in.

## Tests for this part (from §13)

### End-to-end tests

- Exporting a recipe.

Include error paths, mobile layouts, authentication boundaries and accessibility checks.

## Analytics events for this part (from §11)

- Recipe exported.
