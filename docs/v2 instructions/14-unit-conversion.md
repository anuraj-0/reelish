# 14 — Unit conversion

> Split from `master-instruction.md`. Everything outside these quoted notes is copied word for word from the master. Quoted notes like this one were added by the split and are not part of the master.
>
> **Master sections:** §5.11 (Phase 3)
>
> **Priority (§16):** P1 — "Unit conversion."
>
> **Architecture (`architecture.md`, wins over S4):** §2, §3 (Domain service: unit conversion), §20
>
> **Build after (suggested, not from the master):** 03, 11
>
> **Also follow:** the shared docs `S1`–`S6` (they apply to every part).

### Phase 3: Recipe adaptation and personalization

#### 5.11 Unit conversion

Support metric and US customary measurements.

Use deterministic conversions where valid.

Distinguish between:

- Mass.
- Volume.
- Count.
- Temperature.

Do not convert mass to volume without ingredient-specific density information or clearly stated assumptions.

Support readable fractions, reasonable rounding and common kitchen measurements.

## Tests for this part (from §13)

### Unit tests

- Unit conversion.

Include error paths, mobile layouts, authentication boundaries and accessibility checks.
