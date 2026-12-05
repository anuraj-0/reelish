# 21 — Cooking session completion

> Split from `master-instruction.md`. Everything outside these quoted notes is copied word for word from the master. Quoted notes like this one were added by the split and are not part of the master.
>
> **Master sections:** §5.9 (Phase 2)
>
> **Priority (§16):** not listed in §16 as its own item; feeds "Cooking history." (P2) and the North Star Metric (§11)
>
> **Architecture (`architecture.md`, wins over S4):** §2, §13, §20
>
> **Build after (suggested, not from the master):** 12
>
> **Also follow:** the shared docs `S1`–`S6` (they apply to every part).

### Phase 2: Intelligent cooking experience

#### 5.9 Cooking session completion

At the end of a session, allow users to optionally record:

- Whether they completed the recipe.
- Whether the outcome was successful.
- Taste or satisfaction rating.
- Difficulty experienced.
- Substitutions made.
- Personal notes.
- Optional photo.
- Whether they would cook it again.

Keep this interaction lightweight.

Use this information to improve future recipe recommendations and personalization.

## Tests for this part (from §13)

### End-to-end tests

- Completing a cooking session.

Include error paths, mobile layouts, authentication boundaries and accessibility checks.

## Analytics events for this part (from §11)

- Cooking session completed.
- Successful cooking outcome reported.
- Recipe cooked again.
