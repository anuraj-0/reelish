# 08 — Import lifecycle

> Split from `master-instruction.md`. Everything outside these quoted notes is copied word for word from the master. Quoted notes like this one were added by the split and are not part of the master.
>
> **Master sections:** §5.1 (Import lifecycle)
>
> **Priority (§16):** P0 — "Reliable import lifecycle."
>
> **Architecture (`architecture.md`, wins over S4):** §2, §6, §13, §14, §20
>
> **Build after (suggested, not from the master):** 05
>
> **Also follow:** the shared docs `S1`–`S6` (they apply to every part).

### Phase 1: Reliable extraction and foundational product capabilities

#### Import lifecycle

Implement an explicit import state machine with states such as:

- Queued
- Fetching source
- Collecting evidence
- Extracting
- Validating
- Needs review
- Completed
- Partially completed
- Failed
- Cancelled

Provide meaningful progress updates rather than fake loading animations.

Support:

- Background processing.
- Idempotent imports.
- Retryable failures.
- Provider-specific failure handling.
- Cancellation where feasible.
- Duplicate URL detection.
- Canonical source identification.
- Partial result recovery.
- Safe concurrent processing.

Distinguish between unsupported, private, deleted, temporarily unavailable and malformed sources.

Never bypass platform access restrictions or private content protections.

## Tests for this part (from §13)

### Unit tests

- State machine transitions.

### Integration tests

- Background workers.
- Import retries.
- Partial results.

### End-to-end tests

- Recovering from failed imports.

Include error paths, mobile layouts, authentication boundaries and accessibility checks.

## Analytics events for this part (from §11)

- Import started.
- Source retrieved.
- Import completed.
- Import partially completed.
- Import failed.
