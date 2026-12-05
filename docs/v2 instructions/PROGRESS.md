# Reelish v2 — Progress

The living checklist that master §17 asks for. Update it at the end of every session.

**Status:** ⬜ not started · 🟡 in progress · ✅ done · ⏸ blocked

**Every session:** work on one row only. Read `00-index.md`, S1–S6, the part file, and the `architecture.md` sections in its header.
A row is ✅ only when its tests pass and the master §15 definition of done is met. Paid AI runs and deploys need the owner's OK first.

## Stage 0 — Setup

| Step | What | Status | Notes |
|---|---|---|---|
| F0 | S4 decision note, architecture line in each part, rules in `AGENTS.md`, this file | ✅ | 2026-12-05 |

## Stage 1 — Foundation (no feature code)

| Step | What | Output | Status | Notes |
|---|---|---|---|---|
| 01 | Discovery and current state | `docs/current-state.md` and the other docs listed in master §3 | ✅ | 2026-12-05, branch `v2/01-discovery`. `current-state.md` written in full; the other §3 docs are stubs naming the step that fills them; `docs/decisions/README.md` holds the record format. Baseline: lint and typecheck clean, 252/252 Vitest, e2e 33 passed + 1 skipped by design. $0 AI spend. Not inspected: the production server and its database |
| 02 | Competitive and technical research | `docs/competitive-research.md` | ✅ | 2026-12-05, branch `v2/02-research`. 10 named products + 6 newer ones profiled, 11 open-source projects/libraries assessed, technical notes for F1. Desk research only (no hands-on app tests); Reddit and Google Play weren't reachable; the only head-to-head test is vendor-run (Deglaze). 9/10 spot-checked claims confirmed, 1 corrected. $0 AI spend |
| F1 | `architecture.md` §1: framework research and comparison | decision records in `docs/decisions/` | ✅ | 2026-12-05, branch `v2/f1-frameworks`. 0001: Vercel AI SDK 7 + OpenRouter provider behind our own gateway (adopted in part 05, not now); the SDK must never download URLs itself (spike found it fetches YouTube pages by default). 0002: keep and harden the SQLite worker (no Temporal/XState/framework workflows). 0003: our own tables, OTel-compatible; Vitest eval runner; Langfuse Cloud deferred (third-party data, owner approval). $0 spend; spike ran on a local mock |
| F2 | `architecture.md` §2–§4: principles, AI component terms, target folder layout | `docs/architecture.md`, plus a plan to move code part by part (no big-bang move) | ✅ | 2026-12-05, branch `v2/f2-architecture`. `docs/architecture.md` §1–§4: principles applied to this repo, AI component inventory (1 model, 2 AI tasks, 1 workflow, 0 agents, 0 tools) with gaps per part, the layout map onto `lib/`, a move-by-part table for parts 03–30. Decision 0004. ESLint now enforces no cycles, provider SDKs only in the gateway, no gateway imports from UI/routes, and pure domain code; each rule shown to fail on a deliberate violation. No source files moved. $0 AI spend |
| F3 | `architecture.md` §19: first versions of the diagrams and specs | `docs/architecture.md` | ✅ | 2026-12-05, branch `v2/f3-diagrams`. `docs/architecture.md` §5: all 16 §19 deliverables. 13 Mermaid diagrams (each rendered without errors in headless Chromium with mermaid 11.17.2) plus spec tables for routing, tools, memory, evals, security, observability and scaling. What exists is drawn solid; what's planned is dashed and names its part. Facts checked against the code. $0 AI spend |

## Stage 2 — Parts

| # | Part | Priority | Status | Branch | Tests | AI cost measured | Approvals | Known gaps |
|---|---|---|---|---|---|---|---|---|
| 03 | Recipe data model | P0 | ✅ | `v2/03-data-model` | Vitest 325/325 (was 252; new: units normalization, v2 schema and upgrade, per-step amounts, DB persistence and migrations); e2e 35 passed + 1 skipped by design (new divided-ingredient Cook Mode journey, mobile + desktop, axe) | $0 | Plan 2026-12-05 (schema + Cook Mode slice) | Extraction doesn't fill `portions` yet (part 05), so the Cook Mode display is shown only with a synthetic recipe served in fixtures mode. No server-side user versions until accounts (10). Production DB not inspected; migrations tested on simulated old shapes and a copy of the local DB |
| 04 | Evaluation framework | P0 | ⬜ | | | | | |
| 05 | Evidence-backed extraction | P0 | ⬜ | | | | | |
| 06 | Handling incomplete recipes | P0 | ⬜ | | | | | |
| 07 | Validation engine | P0 | ⬜ | | | | | |
| 08 | Import lifecycle | P0 | ⬜ | | | | | |
| 09 | Observability and cost | P0 | ⬜ | | | | | |
| 10 | Recipe library | P0 | ⬜ | | | | | |
| CP1 | **Checkpoint after P0:** full eval run, `architecture.md` §18 checks, fresh review, deploy decision | — | ⬜ | | | | | |
| 11 | Recipe detail | — | ⬜ | | | | | |
| 12 | Cook Mode | P1 | ⬜ | | | | | |
| 13 | Serving size scaling | P1 | ⬜ | | | | | |
| 14 | Unit conversion | P1 | ⬜ | | | | | |
| 15 | Ingredient substitutions | P1 | ⬜ | | | | | |
| 16 | Cooking assistant and safety | P1 | ⬜ | | | | | |
| CP2 | **Checkpoint after P1:** full eval run (agent level 4 included), §18 checks, fresh review, deploy decision | — | ⬜ | | | | | |
| 17 | Additional import sources | P2 | ⬜ | | | | | |
| 18 | Recipe capture | P2 | ⬜ | | | | | |
| 19 | Semantic search | P2 | ⬜ | | | | | |
| 20 | Personal cooking profile | P2 | ⬜ | | | | | |
| 21 | Cooking session completion | — | ⬜ | | | | | |
| 22 | Ingredient-aware recommendations | P2 | ⬜ | | | | | |
| 23 | Shopping lists | P2 | ⬜ | | | | | |
| 24 | Recipe portability and export | P2 | ⬜ | | | | | |
| 25 | Product analytics | — | ⬜ | | | | | |
| 26 | Equipment adaptation | — | ⬜ | | | | | |
| CP3 | **Checkpoint after P2:** full eval run, §18 checks, review, deploy decision | — | ⬜ | | | | | |
| 27 | Meal planning | P3 | ⬜ | | | | | |
| 28 | Hands-free cooking | P3 | ⬜ | | | | | |
| 29 | Camera-assisted cooking | P3 | ⬜ | | | | | |
| 30 | Monetization readiness | P3 | ⬜ | | | | | |
| CP4 | **Final checkpoint:** full eval run, §18 checks, review, deploy decision | — | ⬜ | | | | | |

## Steps for each part (master §14 plus the architecture checks)

1. Plan first (plan mode): acceptance criteria, files to change, the `architecture.md` sections that apply, worst-case AI cost. The owner approves.
2. Research only what this part needs. Add a decision record in `docs/decisions/` if a choice is made.
3. Branch `v2/NN-name`.
4. Build the smallest complete vertical slice, screen included.
5. Run the part's own tests, `npm run check` and `npm run test:e2e`. Run evals if the part touches AI.
6. Check master §15 (definition of done), `architecture.md` §20 (in `AGENTS.md`) and the part's analytics events.
7. Report in the master §17 format. Update this file, the docs and the diagrams in `docs/architecture.md` §5 that the part changes (turn its "planned" boxes solid).
8. Commit and open a PR. The owner reviews and merges. Deploy only with the owner's OK.

## Session prompt

> Build part NN of Reelish v2. Read `docs/v2 instructions/00-index.md`, `PROGRESS.md`, S1–S6, `NN-*.md` and the `architecture.md` sections listed in its header. Start in plan mode.

## Decisions and approvals log

| Date | Decision or approval | By |
|---|---|---|
| 2026-12-05 | Build every part one by one; follow `architecture.md` over S4, including all research | User |
| 2026-12-05 | Part 01 plan approved: docs only, no feature code, $0 AI cost; living docs other than `current-state.md` start as stubs | User |
| 2026-12-05 | PR #1 (part 01) reviewed and merged by Claude at the owner's request | User |
| 2026-12-05 | Part 02 plan approved: desk research only, no hands-on app tests, no decisions (F1 decides) | User |
| 2026-12-05 | PR #2 (part 02) reviewed and merged by Claude at the owner's request; F1 plan approved (decision records + a $0 mock-server spike) | User |
| 2026-12-05 | PR #3 (F1) reviewed and merged by Claude at the owner's request (`/v2-next`); decisions 0001–0003 accepted | User |
| 2026-12-05 | F2 plan approved: keep `lib/` as the root, move code part by part, ESLint dependency rules, no source moves | User |
| 2026-12-05 | PR #4 (F2) reviewed and merged by Claude at the owner's request (`/v2-next`); decision 0004 accepted | User |
| 2026-12-05 | F3 plan approved: Mermaid diagrams and spec tables in `docs/architecture.md` §5, planned items marked, $0 | User |
| 2026-12-05 | PR #5 (F3) reviewed and merged by Claude at the owner's request (`/v2-next`) | User |
| 2026-12-05 | Part 03 plan approved: schema v2 with per-step portions shown in Cook Mode (synthetic fixture until part 05), upgrade on read, numbered migrations, decision 0005, $0 | User |
