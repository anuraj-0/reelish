# S6 — Testing strategy

> Split from `master-instruction.md`. Everything outside these quoted notes is copied word for word from the master. Quoted notes like this one were added by the split and are not part of the master.
>
> **Master sections:** §13
>
> **Priority (§16):** applies to all parts
>
> **Split note:** Each part repeats the test lines from here that belong to it.

## 13. Testing strategy

Implement comprehensive tests at appropriate levels.

### Unit tests

Cover:

- Quantity scaling.
- Unit conversion.
- Ingredient normalization.
- Recipe validation.
- State machine transitions.
- Authorization.
- Usage limits.
- Cost calculations.
- Evidence reconciliation rules.

### Integration tests

Cover:

- Source adapters.
- Model gateway.
- Background workers.
- Database persistence.
- Import retries.
- Partial results.
- Recipe adaptations.
- Cooking session persistence.
- Search.
- Entitlements.

### End-to-end tests

Cover:

- Importing a supported recipe.
- Handling an incomplete recipe.
- Reviewing and correcting extracted information.
- Saving a recipe.
- Finding a saved recipe.
- Scaling a recipe.
- Substituting an ingredient.
- Starting Cook Mode.
- Moving between steps.
- Starting and managing timers.
- Resuming a cooking session.
- Completing a cooking session.
- Exporting a recipe.
- Recovering from failed imports.

Include error paths, mobile layouts, authentication boundaries and accessibility checks.

Use mocks and fixtures for routine automated testing.

Use controlled live-provider tests for genuine integration verification.

Avoid unnecessarily expensive test suites that call live LLM APIs for every run.
