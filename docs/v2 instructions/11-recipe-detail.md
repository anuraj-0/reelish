# 11 — Recipe detail experience

> Split from `master-instruction.md`. Everything outside these quoted notes is copied word for word from the master. Quoted notes like this one were added by the split and are not part of the master.
>
> **Master sections:** §5.4 (Phase 1)
>
> **Priority (§16):** not listed in §16 as its own item; serving size and unit conversion controls are P1
>
> **Architecture (`architecture.md`, wins over S4):** §2, §20 (UI part; no extra sections)
>
> **Build after (suggested, not from the master):** 10
>
> **Split note:** The serving size, unit conversion and adapt controls get their logic from parts 13, 14 and 15.
>
> **Also follow:** the shared docs `S1`–`S6` (they apply to every part).

### Phase 1: Reliable extraction and foundational product capabilities

#### 5.4 Recipe detail experience

Create a high-quality recipe detail screen containing:

- Recipe name and image.
- Original creator attribution.
- Source link.
- Preparation time.
- Cooking time.
- Total time.
- Servings.
- Difficulty, when reasonably determinable.
- Ingredients.
- Equipment.
- Cooking instructions.
- Missing information warnings.
- Source verification details.
- Serving size controls.
- Unit conversion controls.
- Adapt recipe action.
- Start cooking action.

Do not overcrowd the primary interface with confidence scores or technical extraction metadata.

Use progressive disclosure for provenance and verification.

Make uncertainty visible where it affects cooking decisions.

## Analytics events for this part (from §11)

- Recipe viewed.
