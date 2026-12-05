# 09 — Observability and cost engineering

> Split from `master-instruction.md`. Everything outside these quoted notes is copied word for word from the master. Quoted notes like this one were added by the split and are not part of the master.
>
> **Master sections:** §9
>
> **Priority (§16):** P0 — "Cost and latency observability."
>
> **Architecture (`architecture.md`, wins over S4):** §2, §7 (usage and cost), §14, §15, §20
>
> **Build after (suggested, not from the master):** 08
>
> **Also follow:** the shared docs `S1`–`S6` (they apply to every part).

## 9. Observability and cost engineering

Reelish must provide transparent visibility into system performance and AI economics.

Investigate appropriate tooling such as:

- OpenTelemetry.
- Langfuse or equivalent LLM observability.
- Sentry or equivalent error monitoring.
- PostHog or equivalent product analytics.

Prefer existing project tooling where suitable.

Do not introduce unnecessary vendors.

### 9.1 Structured logging

Record relevant fields including:

- Correlation ID.
- Import job ID.
- Extraction run ID.
- Source platform.
- Processing stage.
- Model provider.
- Model version.
- Prompt version.
- Duration.
- Token usage.
- Estimated cost.
- Retry count.
- Validation outcomes.
- Error classification.
- Completion status.

Avoid logging unnecessary personal data or raw sensitive content.

Make it possible to trace an import end-to-end.

### 9.2 Operational metrics

Track:

- Imports attempted.
- Imports completed.
- Partial imports.
- Failure rates by platform.
- Failure reasons.
- Extraction latency.
- Queue latency.
- Provider latency.
- Retry frequency.
- Validation failure rate.
- Model fallback frequency.
- Cost per successful extraction.
- Cost per attempted extraction.
- Cost per cooking session.
- Cost per user.
- Total daily AI spend.

Report p50, p95 and p99 latency where useful.

### 9.3 Cost controls

The previous Reelish prototype demonstrated an indicative average extraction cost of approximately $0.0093 per recipe. Verify the current actual baseline.

Do not assume advanced multimodal processing will have the same economics.

Implement:

- Per-stage cost accounting.
- Per-job cost limits.
- Configurable user quotas.
- Model routing.
- Conditional multimodal escalation.
- Safe caching.
- Duplicate processing prevention.
- Daily spend monitoring.
- Budget alerts.
- Circuit breakers where appropriate.

Cache only where permitted and appropriate.

Do not compromise correctness or user privacy to reduce costs.

## Tests for this part (from §13)

### Unit tests

- Usage limits.
- Cost calculations.

Include error paths, mobile layouts, authentication boundaries and accessibility checks.
