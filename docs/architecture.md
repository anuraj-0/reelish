# Architecture

How Reelish v2 is organised. It applies `docs/v2 instructions/architecture.md` (the brief) to this repository.

| Section | Brief section | Written in |
|---|---|---|
| 1. Principles in this repo | §2 | F2 |
| 2. AI component terms and inventory | §3 | F2 |
| 3. Layout and dependency rules | §4 | F2 |
| 4. Migration plan, part by part | §4, §19 "Incremental migration plan" | F2 |
| 5. Diagrams and specifications | §19 | F3 (not yet written) |

Today's code is described in [current-state.md](current-state.md). The decisions behind this document are in [decisions/](decisions/README.md): 0001 (model layer), 0002 (workflows), 0003 (observability and evals) and 0004 (repository layout).

## 1. Principles in this repo

The brief (§2) lists 13 principles and adds: "Avoid dogmatic implementation of architectural patterns … Every architectural abstraction should solve a concrete problem." The table below says what each principle means here, and where we deliberately don't apply it.

| Principle | What it means in Reelish | Where we don't apply it |
|---|---|---|
| Clean Architecture | Domain code (`lib/recipe`) depends on nothing else. Infrastructure (`lib/db`, `lib/sources`, `lib/llm`) depends on domain types, never the other way round. Enforced by lint (§3). | No use-case classes or interactor layer for one-line reads. A route handler may call a store function directly when there is no business rule in between. |
| Ports and adapters | A port exists where we really swap implementations or need a test double: the model gateway (OpenRouter today, others later), source providers (YouTube API, Supadata, linked recipe pages), storage (SQLite now, PostgreSQL possible per v1 D7). | No port for things with one implementation and no test pain (`lib/log`, `lib/env`). |
| SOLID | Small modules with one reason to change (for example `lib/recipe/quantity.ts` only parses quantities). Callers depend on a function type, not a concrete client, where swapping matters (`RunJob` in `lib/jobs/worker.ts`). | No interfaces "for the future". No inheritance hierarchies. |
| Dependency inversion | The worker receives its collaborators as arguments (database, the `RunJob` function, a fetch transport: `processJob` in `lib/jobs/worker.ts`), so tests run it against stubs (`tests/pipeline.integration.test.ts`). The gateway (part 05/09) is passed in the same way. | Not for pure functions: domain services are plain imports. |
| Explicit bounded contexts | One folder per context: recipes, imports, cooking, adaptations, cookbook, search, preferences, shopping, entitlements (§3). A context's internals are imported only through its own files, and lint forbids cycles. | A context is created only when the part that needs it lands. No empty folders. |
| Composition over inheritance | Functions and plain objects. The only classes are two error types that extend `Error` (`PipelineError`, `SafeFetchError`). | — |
| Separation of orchestration, reasoning and execution | Orchestration: the import workflow and the job worker (`lib/pipeline/{youtube,instagram}.ts`, `lib/jobs/worker.ts`). Reasoning: AI tasks (prompts and output schemas). Execution: domain services and adapters. A model never decides workflow order. | — |
| Schema-first contracts | Zod schemas define every boundary: `Recipe` (`lib/recipe/schema.ts`), the model output `LlmRecipe` (`lib/pipeline/prompt.ts`), API input `CreateJobInput` and output `JobStatus` (`lib/jobs/types.ts`). Types come from `z.infer`. Strict JSON-schema model output arrives with the AI SDK in part 05 (decision 0001). | — |
| Deterministic business logic wherever possible | Quantity parsing, time parsing, consistency checks, labels and the provenance guard are deterministic code. Scaling (13) and unit conversion (14) will be too. The model only does what needs semantics: reading a video. | — |
| Progressive introduction of agentic complexity | Today there are no agents and no tools. The first agent is the cooking assistant (part 16), and it is bounded (`stopWhen`, decision 0001). Every AI feature starts as a single AI task inside a workflow. | — |
| Secure-by-default tool execution | All untrusted URLs go through `lib/sources/safe-fetch.ts`. The AI SDK must never fetch URLs itself (0001). Agent tools (part 16) call authorised use cases, never `lib/db`. A lint rule will be added then. | — |
| Testability at every boundary | Each boundary has a test seam: mocked `fetch` for providers and the model, an in-memory SQLite for stores, the worker's `RunJob` injection, and Playwright with mock jobs for the UI. The eval runner (part 04) tests AI tasks. | — |
| Modular monolith before microservices | One Next.js app plus one worker process, sharing one SQLite database (decision 0002). No service boundaries. | — |

## 2. AI component terms and inventory

### Terms

The brief's definitions (§3) in one line each, with how to recognise each in this repo:

| Term | Definition (brief §3) | How to recognise it here |
|---|---|---|
| **Model** | A provider-backed LLM that generates outputs. It owns no business logic, persistence or workflow state. | A model id string, selected only inside the gateway |
| **AI task** | One narrowly scoped model call: defined purpose, typed input and output, versioned prompt, routing policy, validation policy, eval cases. Not automatically an agent. | A prompt + output schema + version, called once by a workflow |
| **Workflow** | An explicit sequence or graph. The application controls order, branching, retries, state and completion. | Code that calls stages in order and writes job state |
| **Agent** | A model-driven loop in which the model chooses the next tool. It needs responsibilities, bounded scope, instructions, allowed tools, context and state policies, termination conditions, budgets, guardrails and an eval suite. | A `generateText` call with `tools` and `stopWhen` (part 16) |
| **Tool** | A typed callable capability exposed to an agent or workflow. A narrow wrapper around a use case, with no duplicated business logic. | A `tool({ inputSchema, execute })` whose `execute` calls a use case |
| **Domain service** | Deterministic business logic, independent of AI providers and frameworks. Reusable by APIs, workflows, tools and jobs. | A pure function in a module's domain code |

### Inventory of today's code

| Term | What exists | Where |
|---|---|---|
| Model | 1: `google/gemini-3.5-flash-lite` via OpenRouter, pinned to the `google-ai-studio` provider with no fallbacks | `MODEL` in `lib/budget.ts`; the request in `lib/llm/openrouter.ts` |
| AI task | 2: **YouTube recipe extraction** (`yt-prompt-1`: video URL + metadata + description + linked recipe → `LlmRecipe`) and **Instagram recipe extraction** (`ig-prompt-1`: caption + transcript + linked recipe → `LlmRecipe`). The one **repair call** belongs to these tasks' validation policy; it is not a separate task. | `lib/pipeline/prompt.ts`; called through `modelAnswer` in `lib/pipeline/model.ts` |
| Workflow | 1: **recipe import**, with two branches. YouTube: `metadata → linked_recipe → video → normalize`. Instagram: `caption → linked_recipe → transcript → visual → normalize`. The job worker drives it (claim, heartbeat, retry, recover). | `lib/pipeline/youtube.ts`, `lib/pipeline/instagram.ts`, `lib/jobs/worker.ts`, `lib/jobs/store.ts` |
| Agent | 0. Correct for today: no use case needs one yet. | — |
| Tool | 0 | — |
| Domain service | Quantity parsing (`parseQuantity`, `isAmbiguousQuantity`), time and temperature parsing, step–quantity consistency, user edit overlay (`applyEdits`, `setQuantity`), quantity labels, the missing-amount notice, the preparation-step finder, step ingredient split, doneness cue text | `lib/recipe/{quantity,time,consistency,edits,labels,missing,preparation,cook,cues}.ts` |
| Domain service, in the wrong place | The provenance guard and normaliser (`normalizeRecipe`, `quantityAppearsIn`) and the caption sufficiency check (`captionLooksLikeRecipe`) are deterministic, but they live in `lib/pipeline`. They move with parts 05 and 07 (§4). | `lib/pipeline/normalize.ts`, `lib/pipeline/sufficiency.ts` |

### What §3 requires of each AI task, and the gaps

| Requirement | YouTube extraction | Instagram extraction | Closed by |
|---|---|---|---|
| Defined purpose | ✅ | ✅ | — |
| Typed input | ⚠️ raw `ChatPart[]` plus source blocks, not a schema | ⚠️ same | 05 |
| Typed output | ✅ `LlmRecipe` (zod) | ✅ | — |
| Versioned prompt | ✅ `yt-prompt-1` | ⚠️ `ig-prompt-1` is made by string `.replace()` on the YouTube prompt, so it can't be reviewed as one text | 05 |
| Model routing policy | ❌ one `MODEL` constant, no capability or fallback policy | ❌ | 05 (swap the client), 09 (policies) |
| Validation policy | ⚠️ zod, one repair call, then the provenance guard. Not written down as a policy | ⚠️ | 05, 07 |
| Evaluation cases | ⚠️ ground truth in `spike/truth`, recorded outputs in `tests/fixtures/live`; no runner | ⚠️ | 04 |

Agents get the same check in part 16. Its plan must list every §3 agent requirement (responsibilities, scope, instructions, allowed tools, context policy, state policy, termination, budgets, guardrails, eval suite) with where each one lives.

## 3. Layout and dependency rules

### Where the brief's structure lands (decision 0004)

The brief (§4): "Adapt the following conceptual structure to the existing repository. Do not restructure working code merely to match folder names." We keep `lib/` as the source root. Next.js already keeps `app/` at the top level, and moving everything to `src/` would be a big-bang move (205 `@/lib` import lines plus every tool config). Each brief folder maps to a place in this repo:

| Brief (§4) | Here | Status |
|---|---|---|
| `src/app/{api,pages,components}` | `app/` (routes and API), `components/`, `hooks/` | exists |
| `modules/recipes` | `lib/recipe` | exists |
| `modules/imports` | `lib/jobs` + `lib/pipeline` today; `lib/imports` from part 08 | exists, renamed in 08 |
| `modules/cooking` | `lib/cooking` | part 12 |
| `modules/adaptations` | `lib/adaptations` | part 13 |
| `modules/{cookbook,search,preferences,shopping,entitlements}` | `lib/{cookbook,search,preferences,shopping,entitlements}` | parts 10, 19, 20, 23, 30 |
| `ai/models/{gateway,providers,routing,capabilities}` | `lib/llm` + `lib/pipeline/model.ts` + `lib/budget.ts` today; `lib/ai/gateway` from part 05 | moves in 05 and 09 |
| `ai/tasks/<task>` | `lib/pipeline/prompt.ts` today; `lib/ai/tasks/<task>/` from part 05 | moves in 05 |
| `ai/workflows/recipe-import` | stays in the imports module (see below) | — |
| `ai/workflows/recipe-adaptation` | `lib/ai/workflows/recipe-adaptation` | part 15 |
| `ai/agents/cooking-assistant`, `ai/tools/*`, `ai/context/*`, `ai/guardrails` | `lib/ai/…` | part 16 |
| `ai/prompts`, `ai/contracts` | inside each task folder (prompt, schema and version together) | part 05 |
| `ai/evaluations`, `evals/` | `evals/` at the root (datasets, scorers, runner) | part 04 |
| `infrastructure/database` | `lib/db` | exists |
| `infrastructure/source-providers` | `lib/sources` | exists |
| `infrastructure/{queues,caching}` | the `jobs` table and `source_cache` in `lib/db` (decision 0002). No separate folders. | exists |
| `infrastructure/telemetry` | `lib/log.ts` today; `lib/telemetry` if part 09 needs more than one file | part 09 |
| `infrastructure/storage` | `lib/storage` | part 18 (uploads) |
| `shared/{errors,types,schemas,configuration}` | `lib/env.ts`, `lib/utils.ts`, `lib/format.ts`, `lib/url.ts`; errors move to `lib/errors.ts` | errors move in 08 |
| `workers/` | `worker/` | exists, not renamed |
| `tests/` | `tests/` (Vitest) and `e2e/` (Playwright) | exists |

**Three rules for applying the structure:**

1. **Inner layers only when they're needed.** A module gets `domain/`, `application/`, `infrastructure/` and `contracts/` subfolders only once it has more than one of those kinds of code. `lib/recipe` is all domain today, so it stays flat. The first module to split will be `lib/recipe`, in part 03 if that part adds recipe persistence.
2. **The import workflow lives in the imports module, not in `ai/workflows/`.** Its job state is the only source of truth (decision 0002), and most of its stages are not AI: metadata, linked recipe, transcript, normalise. It calls AI tasks from `lib/ai/tasks/`. Only workflows that are mostly reasoning (recipe adaptation) go under `lib/ai/workflows/`.
3. **Move a file only in a part that already changes it.** The migration plan (§4) says which part that is. No part moves code it doesn't otherwise touch.

### Dependency rules

From the brief: no circular dependencies; "Domain modules must not import concrete AI provider SDKs or frontend frameworks"; enforce "with automated linting or dependency checks where practical". Plus the AGENTS.md rules "No direct model calls scattered throughout API handlers or UI components" and "No hardcoded provider dependency throughout business logic".

| Rule | Applies to | Enforced by |
|---|---|---|
| No import cycles | `lib/**`, `worker/**`, `proxy.ts` | `import/no-cycle` (ESLint, plugin already installed) |
| Provider SDKs (`ai`, `@ai-sdk/*`, `@openrouter/*`) only in the gateway | everything except `lib/llm/**` and `lib/ai/gateway/**` | `no-restricted-imports` |
| UI and routes never import the gateway (`@/lib/llm`, `@/lib/ai/gateway`) | `app/**`, `components/**`, `hooks/**` | `no-restricted-imports` |
| Domain code imports no framework (`react`, `next`), UI, AI, database, jobs or provider adapters | `lib/recipe/**`, plus each new module's domain code as it lands | `no-restricted-imports` |
| Agent tools call use cases, never `lib/db` | `lib/ai/tools/**` | added in part 16 |

All rules live in `eslint.config.mjs` and run in `npm run lint` (and so in `npm run check`). They passed on the existing code without any change. Each rule was checked against a deliberate violation (F2 PR). Enabling `import/no-cycle` raised local lint time from about 5 s to about 7–10 s.

When a part creates a module, it adds the module's domain folder to the domain rule in the same PR.

## 4. Migration plan, part by part

Nothing moves in F2. Each row is done by the part that already touches that code, and recorded in that part's PR.

| Part | Creates or moves | Notes |
|---|---|---|
| 03 Recipe data model | Extends `lib/recipe/schema.ts`. If it adds recipe persistence: split `lib/recipe` into `domain/` (today's files) and `infrastructure/` (moves `saveRecipe` and `getStoredRecipe` out of `lib/jobs/store.ts`), and narrow the domain lint rule to `lib/recipe/domain/**` | The UI imports `lib/recipe/*` in about 20 places (8 files); update those imports in the same PR |
| 04 Evaluation framework | `evals/` (datasets from `spike/truth` and `tests/fixtures/live`, scorers, runner) | Decision 0003 |
| 05 Evidence-backed extraction | `lib/ai/gateway/` (AI SDK adoption, decision 0001; absorbs `lib/llm/openrouter.ts` and the call logic of `lib/pipeline/model.ts`). `lib/ai/tasks/recipe-extraction/` (prompt, `LlmRecipe` schema, version, typed input; replaces `prompt.ts` and makes `ig-prompt` a reviewable text). The provenance guard moves from `lib/pipeline/normalize.ts` to recipe domain code. | Point the lint gateway exception at `lib/ai/gateway/**` only once `lib/llm` is gone |
| 06 Incomplete recipes | Domain code next to `lib/recipe/missing.ts`. `lib/pipeline/sufficiency.ts` moves to imports domain code if 06 changes it | A completeness AI task only if evals show the deterministic check fails |
| 07 Validation engine | Deterministic validators in recipe domain code (absorbs `consistency.ts`). A semantic validator AI task in `lib/ai/tasks/recipe-validation/` only if needed (evaluator-optimizer, brief §5) | — |
| 08 Import lifecycle | `lib/jobs` + `lib/pipeline` → `lib/imports/` (`domain/`: typed transitions; `application/`: start and status use cases, workflow; `infrastructure/`: store and worker loop). `lib/pipeline/errors.ts` → `lib/errors.ts`. Add `lib/imports/domain/**` to the domain lint rule | Decision 0002 hardening list |
| 09 Observability and cost | Gateway policies (routing, fallback, budgets) in `lib/ai/gateway/`; `lib/budget.ts` moves there. `lib/telemetry/` if more than one file. Owner-only cost view in `app/` | Decision 0003 |
| 10 Recipe library | `lib/cookbook/`. User identity (folder name decided in 10) | — |
| 11 Recipe detail | UI only (`app/r`, `components/recipe`) | — |
| 12 Cook Mode | `lib/cooking/` (session, timers). `lib/recipe/{cook,cues}.ts` move there if 12 changes them | — |
| 13 Serving size scaling | `lib/adaptations/` (scaling domain service) | Deterministic, never model-generated |
| 14 Unit conversion | `lib/adaptations/` (conversion domain service) | Deterministic |
| 15 Ingredient substitutions | `lib/ai/tasks/substitution-reasoning/`, `lib/ai/workflows/recipe-adaptation/` | — |
| 16 Cooking assistant | `lib/ai/agents/cooking-assistant/`, `lib/ai/tools/{recipe,cooking,adaptation}-tools/`, `lib/ai/context/`, `lib/ai/guardrails/`. Adds the "tools never import `lib/db`" lint rule | The first agent |
| 17 Additional sources | New adapters in `lib/sources/`; new workflow branches in `lib/imports` | Brief §18 "add a new recipe source" check |
| 18 Recipe capture | `lib/storage/` for uploads | — |
| 19 Semantic search | `lib/search/` | — |
| 20 Personal profile | `lib/preferences/` | — |
| 21 Session completion | `lib/cooking/` | — |
| 22 Recommendations | `lib/search/` + `lib/preferences/` | — |
| 23 Shopping lists | `lib/shopping/` | — |
| 24 Export | Exporters next to the recipe contracts | — |
| 25 Product analytics | `lib/telemetry/` (event log) | — |
| 26 Equipment adaptation | `lib/adaptations/` | — |
| 27 Meal planning | `lib/planning/` (not in the brief's list) | — |
| 28 Hands-free cooking | UI plus `lib/cooking/`; cooking tools | — |
| 29 Camera-assisted cooking | `lib/ai/tasks/visual-interpretation/` | — |
| 30 Monetization readiness | `lib/entitlements/`; `lib/credits.ts` folds in | — |

## 5. Diagrams and specifications

Written in F3 (brief §19): system context, containers and components, module dependencies, import workflow, agent sequence, state transitions, recipe and evidence model, model routing, tool registry, context and memory, evaluation, security and authorisation, observability, scaling. Each will be updated as parts land.
