# 30 — Monetization readiness

> Split from `master-instruction.md`. Everything outside these quoted notes is copied word for word from the master. Quoted notes like this one were added by the split and are not part of the master.
>
> **Master sections:** §12
>
> **Priority (§16):** P3 — "Monetization integrations."
>
> **Architecture (`architecture.md`, wins over S4):** §2, §4 (entitlements module), §10 (execution limits), §14 (rate limiting), §20
>
> **Build after (suggested, not from the master):** 09
>
> **Also follow:** the shared docs `S1`–`S6` (they apply to every part).

## 12. Monetization readiness

Prepare the architecture for a sustainable freemium model without aggressively monetizing the initial user experience.

Potential free capabilities:

- Limited monthly AI imports.
- Personal cookbook.
- Basic Cook Mode.
- Recipe editing.
- Printing and export.

Potential premium capabilities:

- Higher import limits.
- Advanced multimodal processing.
- AI cooking assistance.
- Advanced recipe adaptations.
- Batch imports.
- Intelligent recipe search.

Implement configurable entitlements rather than scattering subscription checks throughout the application.

Separate usage limits from feature entitlements.

Allow future support for subscriptions, promotional plans and lifetime deals with sustainable recurring AI usage allowances.

Do not promise unlimited lifetime AI processing.

Do not implement live billing or initiate external paid services without explicit approval.

Users should retain reasonable access to their existing saved recipes if their subscription ends.

## Tests for this part (from §13)

### Unit tests

- Usage limits.

### Integration tests

- Entitlements.

Include error paths, mobile layouts, authentication boundaries and accessibility checks.
