# 06 — Handling incomplete recipes

> Split from `master-instruction.md`. Everything outside these quoted notes is copied word for word from the master. Quoted notes like this one were added by the split and are not part of the master.
>
> **Master sections:** §5.1 (Handling incomplete recipes)
>
> **Priority (§16):** P0 — "Missing information handling."
>
> **Architecture (`architecture.md`, wins over S4):** §2, §5 (partial result or user review), §17, §20
>
> **Build after (suggested, not from the master):** 05
>
> **Also follow:** the shared docs `S1`–`S6` (they apply to every part).

### Phase 1: Reliable extraction and foundational product capabilities

#### Handling incomplete recipes

When the source omits ingredient quantities or instructions:

- Preserve all reliable information.
- Clearly identify missing information.
- Do not silently hallucinate quantities.
- Offer optional AI-generated suggestions separately.
- Explain relevant assumptions.
- Allow the user to accept, reject or modify suggestions.
- Save accepted suggestions to an adapted recipe version.

Do not block users from accessing useful partial results simply because an extraction is incomplete.

## Tests for this part (from §13)

### Integration tests

- Partial results.

### End-to-end tests

- Handling an incomplete recipe.
- Reviewing and correcting extracted information.

Include error paths, mobile layouts, authentication boundaries and accessibility checks.

## Analytics events for this part (from §11)

- Missing information resolved.
