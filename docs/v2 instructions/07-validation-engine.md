# 07 — Validation engine

> Split from `master-instruction.md`. Everything outside these quoted notes is copied word for word from the master. Quoted notes like this one were added by the split and are not part of the master.
>
> **Master sections:** §5.1 (Validation engine)
>
> **Priority (§16):** P0 — "Deterministic validation."
>
> **Architecture (`architecture.md`, wins over S4):** §2, §5 (Evaluator-optimizer pattern), §8, §20
>
> **Build after (suggested, not from the master):** 05
>
> **Also follow:** the shared docs `S1`–`S6` (they apply to every part).

### Phase 1: Reliable extraction and foundational product capabilities

#### Validation engine

Implement deterministic and model-assisted validation where appropriate.

Check for:

- Ingredients mentioned in instructions but missing from the ingredient list.
- Ingredients listed but not used.
- Conflicting quantities.
- Inconsistent measurement units.
- Unsupported ingredient quantities.
- Missing critical preparation or cooking steps.
- Duplicate ingredients.
- Contradictions between captions and narration.
- Multiple recipes incorrectly merged into one.
- Invalid structured output.
- Incorrect associations between ingredients and cooking steps.

Use deterministic validation wherever possible.

Use LLM-based validation only where semantic understanding is necessary.

Validation must not invent missing facts.

## Tests for this part (from §13)

### Unit tests

- Recipe validation.

Include error paths, mobile layouts, authentication boundaries and accessibility checks.
