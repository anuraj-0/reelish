# 0002: Workflow orchestration and durability

- Date: 2026-12-05
- Status: proposed (accepted when the owner merges the F1 PR)
- Part: F1 (`architecture.md` §1, §6, §14)

## Context

Imports run as persisted jobs: a SQLite `jobs` table plus a separate worker process that polls it (`lib/jobs/*`, `worker/index.ts`; v1 decisions D7 and D8 in `docs/PLAN.md`). `architecture.md` §6 says: "Evaluate whether the existing worker system provides sufficient durability. Adopt a dedicated durable workflow engine only when requirements such as complex resumability, distributed execution or operational reliability justify it", and "Avoid maintaining two independent sources of truth for workflow state."

Constraints: one shared 1 vCPU / 961 MB VPS; the app uses about 55 MB (web) and 24 MB (worker); the disk is 83% full (`docs/DEPLOYMENT.md`).

## What the existing worker already does

| §6 requirement | Today | Evidence |
|---|---|---|
| Persisted state for long-running imports | ✅ `jobs` table, WAL SQLite | `lib/db/index.ts` |
| Workflow ID / version / input reference | ✅ `id`, `pipeline_version`, canonical `url` | `lib/jobs/store.ts` |
| Current state and completed stages | ✅ `status` + per-stage states (JSON) | `setStageState`, `readStages` |
| Stage outputs | ⚠️ Implicit: provider and AI results cached in `source_cache` by key, so a retry doesn't pay twice | `lib/pipeline/model.ts`, `instagram.ts` |
| Don't restart the whole import when one stage fails | ✅ in effect: retries reuse cached stage outputs; async Supadata jobs resume | `tests/pipeline.integration.test.ts`, "restarts don't cost twice" |
| Crash recovery | ✅ heartbeat every 5 s; jobs stale for 30 s are requeued or failed | `recoverStaleJobs` |
| Duplicate prevention / idempotency | ✅ one active job per video (unique index); finished recipes reused | `jobs_one_active_per_video` |
| Accumulated cost | ⚠️ derivable from `processing_runs`, not on the job | — |
| Retry counters | ⚠️ per job (max 2), not per stage | `MAX_ATTEMPTS` |
| Stage-specific retry policies | ❌ one job-level backoff | `lib/jobs/worker.ts` |
| Execution budget per job | ⚠️ per-call cap and daily caps; no per-job budget | `lib/budget.ts`, `lib/credits.ts` |
| User ID | ❌ no users yet | — |
| Correlation ID | ❌ | — |
| Explicit transitions, invalid ones rejected | ❌ status changes are separate SQL updates that don't check the current state | `completeJob`, `failJob` |
| Cancellation | ❌ (only worker shutdown) | — |
| Updated timestamp | ⚠️ `heartbeat_at` / `finished_at`, no `updated_at` | — |

## Options considered

| | **Keep and harden our worker** | **Temporal** (TS SDK 1.27.0) | **XState** 5.33.4 | **Mastra workflows / LangGraph checkpoints** | **AI SDK** |
|---|---|---|---|---|---|
| What it is | Our table + worker | A durable execution platform: a Temporal Service (self-hosted or Temporal Cloud) plus workers | An in-process state machine / actor library | Framework workflow engines with their own storage | Model calls only |
| Durability | Good enough at our scale (above) | Best in class | None by itself (in-process); we'd persist snapshots ourselves | Storage-backed | n/a |
| Ops cost | None new | **High:** a Temporal Service and its database to run, or a paid cloud. Doesn't fit the VPS | None | Extra storage; second source of truth | — |
| Fits §6 "one source of truth" | ✅ | ✅ if everything moves into it (big rewrite) | ✅ if we keep our table as the store | ❌ duplicates the jobs table | — |
| Explicit transitions | Need ~50 lines: a typed transition table + guard | Workflow code | ✅ the core feature | ✅ | — |

Sources: [Temporal docs](https://docs.temporal.io/) ("Self-Host the Temporal Service or use Temporal Cloud"), [Temporal TypeScript guide](https://docs.temporal.io/develop/typescript) (development starts "once your local Temporal Service is set up"), [XState docs](https://stately.ai/docs) (in-process library; v6 is in beta), [Mastra storage](https://mastra.ai/docs/server-db/storage), [LangGraph persistence](https://docs.langchain.com/oss/javascript/langgraph/persistence). Versions from `npm view` on 2026-12-05.

## Decision

**Keep the SQLite jobs table and worker as the only workflow engine, and harden it in part 08.** Adopt no workflow framework.

Close these gaps in our own code (part 08, import lifecycle), tested at Level 1 (`architecture.md` §16):

1. **A typed transition function** (`queued → running → succeeded / failed / needs_review / cancelled`, retries back to `queued`) that rejects invalid transitions with a conditional `UPDATE … WHERE status = ?`. That's a small table in TypeScript, not XState.
2. **Correlation ID** on jobs, carried into `processing_runs` and logs (also needed for tracing in 0003).
3. **Per-stage retry policy** (attempts, backoff, retryable codes) and a **per-job budget** recorded on the job, with accumulated cost written as stages settle.
4. **Cancellation** by the user, checked between stages and via the job's AbortSignal.
5. `user_id` (once identity lands in part 10) and `updated_at`.
6. Stage outputs as explicit artifact references (cache keys) on the job, so a stage can be retried alone.

### Why the others were rejected

- **Temporal:** the strongest durability, but it needs its own service and database (or a paid cloud), and its workflow code has to follow its determinism rules. Our imports are short (5–18 s measured), single-node and already recoverable. Its cost and resources don't fit a 1 vCPU / 961 MB shared server. Revisit only with distributed workers or multi-hour workflows.
- **XState:** a good library, but our lifecycle has about 6 states. A typed table is clearer and adds no dependency. Revisit if lifecycles grow nested or parallel (e.g. cooking sessions in part 21, if they get complex).
- **Mastra workflows, LangGraph checkpoints, ADK workflow agents:** each keeps its own state store, which would make a second source of truth next to `jobs`.

## Consequences

- No new infrastructure. The worker remains a single process (concurrency 2), which is fine at the measured volume.
- Part 08 owns the hardening list above, and its tests cover every transition.

**Revisit if:** we need more than one worker host; workflows run for minutes to hours with human waits (beyond a simple `needs_review` state); or SQLite write contention appears (then PostgreSQL behind `lib/db/`, per v1 decision D7, before any workflow engine).
