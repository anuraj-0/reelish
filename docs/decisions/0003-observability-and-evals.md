# 0003: Observability and evaluation tooling

- Date: 2026-12-05
- Status: proposed (accepted when the owner merges the F1 PR)
- Part: F1 (`architecture.md` §1, §15, §16)

## Context

Today every external call is a row in `processing_runs` (provider, model, stage, status, latency, tokens, cost, credits), and logs are redacted JSON lines in journald (`docs/current-state.md` §8–§9). There's no tracing, dashboard or alerting, and no automated evaluation (M4 was scored by hand).

`architecture.md` §15 asks for trace relationships from request to model call, "OpenTelemetry-compatible instrumentation where practical", and to "Evaluate Langfuse or equivalent". §16 asks for four evaluation levels, golden datasets, replayable fixtures and regression gates.

Constraints: the shared 1 vCPU / 961 MB VPS; a small budget (the owner approves every paid run); public video content, but user edits and future profiles are private.

## Options considered

| | **Our tables + OTel-compatible fields** | **OpenTelemetry SDK + a backend** | **Langfuse Cloud** | **Langfuse self-hosted** | **promptfoo** | **evalite** |
|---|---|---|---|---|---|---|
| What it is | Extend `processing_runs` and logs with trace/span ids and `gen_ai.*`-style names | `@opentelemetry/sdk-node` 0.302.0, exporting to a collector or vendor | Hosted AI tracing, prompts, datasets, experiments, LLM-as-judge | The same, run by us | CLI and library for evals and red-teaming; runs locally | Vitest-style eval runner |
| Runs where | Our SQLite | Needs somewhere to send spans | Langfuse's servers | Postgres + ClickHouse + Redis/Valkey + S3 + 2 containers | Locally / CI | — |
| Cost | $0 | $0 SDK; the backend costs | Hobby free: 50k units/month, 30-day data access, 2 users; Core $29/month | Infra far beyond our VPS | $0 (MIT) | — |
| Privacy | Stays on our server | Depends on the backend | Third-party processor; client-side `mask()` available | Ours | Local | — |
| Fit | ✅ smallest | ⚠️ nowhere to send spans yet | ⚠️ good features; owner approval needed to send data out; its AI SDK integration pins `@opentelemetry/sdk-node` ">=0.202.0 <0.300.0" (current is 0.302.0) | ❌ resources | ⚠️ its own YAML config and provider layer would sit beside our gateway | ❌ **archived 2026-11-09**, "Deprecated and no longer maintained" |

Sources: [Langfuse docs](https://langfuse.com/docs), [self-hosting](https://langfuse.com/self-hosting), [pricing](https://langfuse.com/pricing), [AI SDK integration](https://langfuse.com/docs/integrations/vercel-ai-sdk), [masking](https://langfuse.com/docs/observability/features/masking), [license](https://github.com/langfuse/langfuse/blob/main/LICENSE) (MIT except `ee/` folders); [OpenTelemetry JS](https://opentelemetry.io/docs/languages/js/) (traces and metrics stable, logs in development); [GenAI conventions](https://github.com/open-telemetry/semantic-conventions-genai) (moved to their own repo; stability not stated); [Next.js OpenTelemetry guide](https://nextjs.org/docs/app/guides/open-telemetry); [AI SDK telemetry](https://ai-sdk.dev/docs/ai-sdk-core/telemetry) ("Telemetry is opt-out"; inputs and outputs recorded by default once registered); [promptfoo](https://www.promptfoo.dev/docs/intro/); [evalite](https://github.com/mattpocock/evalite). Versions from `npm view` on 2026-12-05.

## Decision

### Observability (part 09)

**Keep our own tables as the source of truth and make them OpenTelemetry-compatible. Don't add an OTel SDK or a hosted tracer yet.**

- Add `trace_id` (the job's correlation id, see 0002), `span_id` and `parent_span_id`, `task_id`, `prompt_version`, `workflow_version`, `validation_result` and `retry_count` to `processing_runs`. Use OTel GenAI attribute names (`gen_ai.request.model`, `gen_ai.usage.input_tokens`, …) in logs, so an exporter can be added later without renaming.
- Cost by feature, platform and (later) user cohort come from SQL over these rows. Part 09 adds a small, owner-only view of them.
- **AI SDK telemetry stays unregistered.** If it's ever enabled, set `recordInputs` and `recordOutputs` to `false` or pass a masking span processor: recipe text is public, but user edits and profiles aren't (`architecture.md` §15: "Do not indiscriminately store sensitive user content").

### Evaluation (part 04)

**Build the eval runner on Vitest and our own fixtures. No eval framework.**

- Golden datasets versioned in the repo (start from `spike/truth/*.json` and `tests/fixtures/live/*.json`), using the video mix from `docs/competitive-research.md` §5.
- Deterministic scorers over our `Recipe` types: ingredient recall, amount match, unsupported-amount count (target 0), step order, timestamp validity.
- **Replay mode ($0)** runs on every `npm test`. **Live mode** is opt-in, with a printed worst-case cost, and needs the owner's approval each time.
- Regression thresholds fail the run, and results are written to a dated report file (no fabricated numbers: a run that didn't happen isn't reported).

### Why the others were rejected (for now)

- **Langfuse Cloud:** the best feature fit (datasets, experiments, masking, AI SDK integration) and free at our volume, but it sends prompts and outputs to a third party, which needs the owner's approval. Its AI SDK integration currently pins an older OpenTelemetry SDK range. **First candidate if we outgrow our tables.**
- **Langfuse self-hosted:** four storage services plus two containers. Doesn't fit the VPS.
- **OpenTelemetry SDK now:** stable for traces, but we have no backend to send to. The compatible field names keep the option open at no cost.
- **promptfoo:** strong for red-teaming. Its config and provider layer would duplicate our gateway for extraction evals. Reconsider for the assistant's adversarial tests (part 16).
- **evalite:** archived; its README points to Langfuse.

## Consequences

- No new dependencies or services in F1. Parts 04 and 09 add tables, columns and scripts only.
- Dashboards are SQL plus a small admin page, not a product.

**Revisit if:** we need to compare prompt or model versions across many runs and people (then Langfuse Cloud, with masking and owner approval); traces span more than one service; or the owner wants alerting (an external uptime check comes first, `docs/DEPLOYMENT.md`).
