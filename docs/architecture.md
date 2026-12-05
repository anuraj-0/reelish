# Architecture

How Reelish v2 is organised. It applies `docs/v2 instructions/architecture.md` (the brief) to this repository.

| Section | Brief section | Written in |
|---|---|---|
| 1. Principles in this repo | §2 | F2 |
| 2. AI component terms and inventory | §3 | F2 |
| 3. Layout and dependency rules | §4 | F2 |
| 4. Migration plan, part by part | §4, §19 "Incremental migration plan" | F2 |
| 5. Diagrams and specifications | §19 | F3 (first versions; each part updates what it changes) |

Today's code is described in [current-state.md](current-state.md). The decisions behind this document are in [decisions/](decisions/README.md): 0001 (model layer), 0002 (workflows), 0003 (observability and evals), 0004 (repository layout) and 0005 (recipe representation).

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

1. **Inner layers only when they're needed.** A module gets `domain/`, `application/`, `infrastructure/` and `contracts/` subfolders only once it has more than one of those kinds of code. `lib/recipe` is all domain today, so it stays flat. The first module to split will be `lib/recipe`, in part 10, when it adds owner-scoped recipe storage. Part 03 added only a column and an upgrade function (decision 0005).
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
| 03 Recipe data model | **Done (2026-12-05).** Schema v2 and `upgradeRecipe` in `lib/recipe/schema.ts`; new `lib/recipe/units.ts`; numbered migrations in `lib/db`. No files moved: the split moved to part 10 (decision 0005) | — |
| 04 Evaluation framework | `evals/` (datasets from `spike/truth` and `tests/fixtures/live`, scorers, runner) | Decision 0003 |
| 05 Evidence-backed extraction | `lib/ai/gateway/` (AI SDK adoption, decision 0001; absorbs `lib/llm/openrouter.ts` and the call logic of `lib/pipeline/model.ts`). `lib/ai/tasks/recipe-extraction/` (prompt, `LlmRecipe` schema, version, typed input; replaces `prompt.ts` and makes `ig-prompt` a reviewable text). The provenance guard moves from `lib/pipeline/normalize.ts` to recipe domain code. | Point the lint gateway exception at `lib/ai/gateway/**` only once `lib/llm` is gone |
| 06 Incomplete recipes | Domain code next to `lib/recipe/missing.ts`. `lib/pipeline/sufficiency.ts` moves to imports domain code if 06 changes it | A completeness AI task only if evals show the deterministic check fails |
| 07 Validation engine | Deterministic validators in recipe domain code (absorbs `consistency.ts`). A semantic validator AI task in `lib/ai/tasks/recipe-validation/` only if needed (evaluator-optimizer, brief §5) | — |
| 08 Import lifecycle | `lib/jobs` + `lib/pipeline` → `lib/imports/` (`domain/`: typed transitions; `application/`: start and status use cases, workflow; `infrastructure/`: store and worker loop). `lib/pipeline/errors.ts` → `lib/errors.ts`. Add `lib/imports/domain/**` to the domain lint rule | Decision 0002 hardening list |
| 09 Observability and cost | Gateway policies (routing, fallback, budgets) in `lib/ai/gateway/`; `lib/budget.ts` moves there. `lib/telemetry/` if more than one file. Owner-only cost view in `app/` | Decision 0003 |
| 10 Recipe library | `lib/cookbook/`. User identity (folder name decided in 10). Split `lib/recipe` into `domain/` (today's files) and `infrastructure/` (moves `saveRecipe` and `getStoredRecipe` out of `lib/jobs/store.ts`); narrow the domain lint rule to `lib/recipe/domain/**` | Moved from 03. The UI imports `lib/recipe/*` in about 20 places (8 files); update those imports in the same PR |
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

The brief's §19 deliverables, first versions (F3, 2026-12-05). Diagrams are Mermaid, so GitHub renders them and changes show as diffs.

**How to read them:**
- Solid boxes exist in the code today.
- **Dashed boxes marked "planned" don't exist yet.** Each names the part that builds it, and the design may change when that part is planned.
- Every part that changes something drawn here updates the diagram in the same PR (`PROGRESS.md`, step 7).

| # | Deliverable | Section |
|---|---|---|
| 1 | System context diagram | [5.1](#51-system-context) |
| 2 | Container and component diagram | [5.2](#52-containers-and-components) |
| 3 | Domain module dependency diagram | [5.3](#53-module-dependencies) |
| 4 | Recipe import workflow diagram | [5.4](#54-recipe-import-workflow) |
| 5 | Agent execution sequence diagram | [5.5](#55-agent-execution-sequence-planned-part-16) |
| 6 | Workflow state transition diagrams | [5.6](#56-state-transitions) |
| 7 | Recipe and evidence domain model | [5.7](#57-recipe-and-evidence-domain-model) |
| 8 | Model routing configuration | [5.8](#58-model-routing-configuration) |
| 9 | Tool registry specification | [5.9](#59-tool-registry-specification-planned-part-16) |
| 10 | Context and memory architecture | [5.10](#510-context-and-memory) |
| 11 | Evaluation architecture | [5.11](#511-evaluation-architecture) |
| 12 | Security and authorisation model | [5.12](#512-security-and-authorisation) |
| 13 | Observability architecture | [5.13](#513-observability) |
| 14 | Scaling strategy | [5.14](#514-scaling-strategy) |
| 15 | Architecture decision records | [5.15](#515-architecture-decision-records) |
| 16 | Incremental migration plan | [§4](#4-migration-plan-part-by-part) |

### 5.1 System context

```mermaid
flowchart LR
  cook(["Home cook<br/>browser, phone or desktop"])
  subgraph vps["Shared VPS: 1 vCPU, 961 MB"]
    nginx["Nginx<br/>deepclean.app/reelish"]
    reelish["Reelish<br/>web + worker + SQLite"]
  end
  yt["YouTube Data API<br/>video metadata"]
  sd["Supadata<br/>Instagram details, transcript, on-screen text"]
  orr["OpenRouter<br/>pinned to Google AI Studio"]
  gem["Gemini 3.5 Flash Lite<br/>watches YouTube URLs, reads text"]
  sites["Creators' recipe pages<br/>schema.org JSON-LD"]
  cook -- "HTTPS: paste a link, read recipes, Cook Mode" --> nginx --> reelish
  reelish -- "videos.list" --> yt
  reelish -- "Instagram reels" --> sd
  reelish -- "one extraction call per import" --> orr --> gem
  reelish -- "safe fetch: https, robots.txt, IP checks" --> sites
```

Users have no accounts yet (part 10). Recipes are public and shared by video.

### 5.2 Containers and components

```mermaid
flowchart TB
  browser(["Browser<br/>localStorage: edits, checked items, Cook Mode position"])
  subgraph web["reelish-web: Next.js 16, memory cap 320 MB"]
    proxy["proxy.ts<br/>404 for unknown recipe ids"]
    pages["Pages: / · /jobs/:id · /r/:id · /r/:id/cook"]
    api["Routes: POST /api/jobs · GET /api/jobs/:id<br/>POST /start · GET /api/thumb/ig/:id"]
    svc["lib/jobs/service<br/>start job, status, read recipe"]
  end
  subgraph worker["reelish-worker: Node, memory cap 200 MB"]
    loop["lib/jobs/worker<br/>claim · heartbeat · retry · recover"]
    wf["lib/pipeline<br/>youtube.ts · instagram.ts"]
    model["lib/pipeline/model.ts → lib/llm/openrouter.ts<br/>cache · budget · repair call"]
    src["lib/sources<br/>youtube · instagram/supadata · linked-recipe · safe-fetch"]
    dom["lib/recipe<br/>schema and deterministic rules"]
  end
  db[("SQLite, WAL<br/>meta · recipes · jobs · processing_runs · source_cache")]
  browser --> proxy --> pages
  browser --> api --> svc --> db
  pages --> svc
  loop -- "poll every 1 s, concurrency 2" --> db
  loop --> wf --> src
  wf --> model
  wf --> dom
  wf -- "saveRecipe, recordRun" --> db
```

The web and the worker are separate systemd units sharing one database file (decision 0002). A slow import never blocks page requests.

### 5.3 Module dependencies

Today's edges come from the import graph (checked 2026-12-05). Arrows point from importer to imported. The edges the lint rules forbid (for example UI → `lib/llm`, `lib/recipe` → anything) are listed in §3; none exist.

```mermaid
flowchart TB
  ui["app/ · components/ · hooks/"]
  jobs["lib/jobs<br/>store · service · worker · types"]
  pipeline["lib/pipeline<br/>youtube · instagram · model · prompt · normalize · errors"]
  llm["lib/llm<br/>(gateway today)"]
  sources["lib/sources"]
  recipe["lib/recipe<br/>(domain, pure)"]
  db["lib/db"]
  budget["lib/budget · lib/credits"]
  shared["lib/env · log · url · format · utils"]

  ui --> jobs
  ui --> recipe
  ui --> shared
  jobs --> pipeline
  jobs --> recipe
  jobs --> db
  pipeline --> jobs
  pipeline --> llm
  pipeline --> sources
  pipeline --> recipe
  pipeline --> budget
  pipeline --> db
  llm --> budget
  llm --> pipeline
  sources --> pipeline
  sources --> recipe
  sources --> db
  budget --> db
  budget --> pipeline

  subgraph planned["Planned modules (F2 §3)"]
    direction LR
    gw["lib/ai/gateway<br/>part 05"]:::planned
    tasks["lib/ai/tasks/*<br/>part 05"]:::planned
    imports["lib/imports<br/>part 08"]:::planned
    others["cookbook 10 · cooking 12 · adaptations 13<br/>search 19 · preferences 20 · shopping 23 · entitlements 30"]:::planned
  end
  classDef planned stroke-dasharray: 5 5,fill:#f4f3ee,color:#555
```

**Why there are module-level loops but no file cycles:**
- `lib/jobs` and `lib/pipeline` import each other at the folder level. For example, `worker.ts` runs the pipelines, and the pipelines call `store.ts`.
- `budget`, `credits`, `llm` and `sources` import `PipelineError` from `lib/pipeline/errors.ts`.
- These are edges between different files, so `import/no-cycle` finds no file-level cycle.

Part 08 removes both folder-level loops: it merges `jobs` and `pipeline` into `lib/imports`, and moves the error type to `lib/errors.ts` (§4).

### 5.4 Recipe import workflow

**Today** (`yt-1`, `ig-1`). The orchestrator is deterministic code; the model never chooses a step.

```mermaid
flowchart TD
  req["POST /api/jobs {url}"] --> parse["Parse URL, rebuild canonical URL from id<br/>lib/url.ts"]
  parse --> dedupe{"In one transaction: recipe exists? active job?<br/>recent failure? rate limit 10/h?"}
  dedupe -- "recipe exists" --> done200["200 recipeId"]
  dedupe -- "join active job, or show a recent<br/>not-a-recipe / too-long / unavailable failure" --> done202["202 jobId"]
  dedupe -- "over limit" --> r429["429"]
  dedupe -- "new" --> insert["Insert job: queued"] --> done202
  insert -.-> claim["Worker claims job: running"]
  claim --> plat{"platform"}

  plat -- youtube --> m["metadata<br/>YouTube API, ≤ 15 min"]
  m --> l1["linked_recipe<br/>JSON-LD from description links"]
  l1 --> v["video: one Gemini call<br/>YouTube URL + SOURCE blocks"]

  plat -- instagram --> c["caption<br/>Supadata, 1 credit"]
  c --> l2["linked_recipe"]
  l2 --> suff{"Deterministic sufficiency check<br/>≥ 3 amounts and ≥ 2 instructions?"}
  suff -- "no" --> t["transcript<br/>only if needed"]
  t --> sp{"little speech?"}
  sp -- "yes" --> vis["visual: on-screen text<br/>5 credits/min"]
  sp -- "no" --> txt
  vis --> txt
  suff -- "yes" --> txt["one text-only Gemini call"]

  v --> ai
  txt --> ai["modelAnswer: cache → budget reserve → call<br/>→ zod → at most 1 repair call"]
  ai --> norm["normalize: provenance guard<br/>(deterministic)"]
  norm --> save["saveRecipe → succeeded"]
  ai -- "PipelineError" --> retry{"retryable and attempts < 2?"}
  retry -- "yes" --> requeue["requeue with backoff"]
  retry -- "no" --> fail["failed + error code"]
```

**Target** (brief §5). Each step is labelled with the part that adds or changes it.

```mermaid
flowchart TD
  a["Receive and validate request<br/>exists"] --> b["Identify source, select adapter<br/>exists; registry in 17"]
  b --> c["Fetch available evidence<br/>exists"]
  c --> d["Assess completeness<br/>Instagram only today; 06"]:::planned
  d --> e["Select processing tasks<br/>Instagram only today; 05"]:::planned
  e --> f["Run independent tasks concurrently<br/>05"]:::planned
  f --> g["Reconcile evidence<br/>05"]:::planned
  g --> h["Generate structured recipe<br/>exists; strict schema in 05"]
  h --> i["Deterministic validation<br/>provenance guard exists; 07"]
  i --> j{"Semantic validation needed?<br/>07"}:::planned
  j -- "findings" --> k["Targeted repair, max 1<br/>07"]:::planned
  j -- "ok" --> l
  k --> l["Persist complete or partial result<br/>exists; needs_review in 06, 08"]
  l --> m["Emit outcome events<br/>08"]:::planned
  classDef planned stroke-dasharray: 5 5,fill:#f4f3ee,color:#555
```

### 5.5 Agent execution sequence (planned, part 16)

No agent exists today. This is the shape decided in decision 0001 (AI SDK tool loop with `stopWhen`, our own registry and authorisation) and brief §5, §9 and §10. Part 16 confirms it or changes it.

```mermaid
sequenceDiagram
  autonumber
  actor U as Cook
  participant R as Route (server)
  participant C as Context builder
  participant G as Model gateway
  participant M as Model
  participant T as Tool registry
  participant A as Authorisation (app code)
  participant S as Use case / domain service
  U->>R: Question during Cook Mode
  R->>R: Authenticate, check usage limit
  R->>C: session id, step, user id (server-side)
  C->>C: Select recipe facts, step, timers, preferences<br/>Fence untrusted source text
  C-->>R: Context within token budget
  R->>G: run agent(instructions vN, allowed tools, limits)
  loop at most N steps (stopWhen), within cost and time budgets
    G->>M: messages + tool schemas
    M-->>G: tool call or final answer
    alt tool call
      G->>T: validate input (zod)
      T->>A: identity from context, never from the model
      A-->>T: allowed, or confirmation required
      alt needs confirmation
        T-->>G: proposal stored as pending state
      else allowed
        T->>S: call use case
        S-->>T: typed result
      end
      T-->>G: validated output
    end
  end
  G-->>R: answer, or a partial answer with a stop reason
  R-->>U: streamed response, plus any pending proposal to approve
```

### 5.6 State transitions

**Import job, today** (`jobs.status` CHECK constraint, `lib/jobs/store.ts`, `lib/jobs/worker.ts`):

```mermaid
stateDiagram-v2
  [*] --> queued: insertJob
  queued --> running: claimNextJob (attempts + 1)
  running --> succeeded: completeJob
  running --> queued: retryable error and attempts < 2 (backoff 5 s × attempt)
  running --> failed: non-retryable, or attempts used up
  running --> queued: stale heartbeat > 30 s, attempts left
  running --> failed: stale heartbeat, no attempts left
  succeeded --> [*]
  failed --> [*]
```

No guard rejects invalid transitions today: each status change is a separate `UPDATE` that doesn't check the current state. A worker shutdown leaves the job `running` for stale recovery.

**Import job, target** (decision 0002, part 08). Every transition goes through one typed function, applied with `UPDATE … WHERE status = ?`:

```mermaid
stateDiagram-v2
  [*] --> queued
  queued --> running
  queued --> cancelled: user cancels
  running --> succeeded
  running --> needs_review: partial result (06)
  running --> queued: retry (per-stage policy)
  running --> failed
  running --> cancelled: checked between stages
  needs_review --> succeeded: user accepts or fixes
  needs_review --> failed: user discards
  succeeded --> [*]
  failed --> [*]
  cancelled --> [*]
```

**Stage, today** (`JobStatus.stages[].state`). Stages that a job won't run are removed (`removeStage`), not marked skipped.

```mermaid
stateDiagram-v2
  [*] --> pending
  pending --> active: setStage
  active --> done
  active --> failed: job fails while this stage is active
  active --> pending: job requeued for retry (done stages stay done)
  done --> [*]
  failed --> [*]
```

**Cooking session** (part 12) and **adaptation proposal** (`proposed → approved / rejected → applied`, parts 15 and 26): planned. Each part adds its diagram here.

### 5.7 Recipe and evidence domain model

Today's model (`lib/recipe/schema.ts`, `schemaVersion: 2` since part 03), stored as one validated JSON document in `recipes.data` (decision 0005).
- Version 1 documents are upgraded on read by `upgradeRecipe` and never rewritten.
- `recipes.schema_version` mirrors the version for queries.
- Database changes are numbered migrations in `lib/db` (`schema_migrations`).

```mermaid
classDiagram
  class Recipe {
    id
    schemaVersion = 2
    title
    servings?
    prepTime? cookTime? totalTime?
    gaps: string[]
  }
  class Source {
    platform: youtube | instagram
    videoId
    url canonical
    creator name, handle
    videoTitle? thumbnailUrl?
    linkedRecipeUrls[]
  }
  class Extraction {
    status: complete | partial | not_a_recipe
    pipelineVersion
    stages[]
    createdAt
  }
  class Ingredient {
    id
    name
    group?
    quantityStatus: stated | suggested | missing
    preparation?
    optional
  }
  class Quantity {
    raw
    amount?
    amountMax?
    unit?
  }
  class Step {
    id
    text without amounts
    ingredientIds[]
    portions[]
    duration? temperature? heat?
    doneCue?
    videoTimestampSec?
  }
  class Evidence {
    source: SourceKind
    excerpt?
    videoTimestampSec?
    url?
  }
  class Conflict {
    path
    description
    chosen: SourceKind
    alternatives[]
  }
  class Portion {
    ingredientId
    quantity = share used in this step
  }
  class Note {
    text
  }
  class RecipeEdits {
    quantities by ingredient id
    stored in browser localStorage only
  }
  Recipe *-- Source
  Recipe *-- Extraction
  Recipe *-- "0..*" Ingredient
  Recipe *-- "0..*" Step
  Recipe *-- "0..*" Note
  Recipe *-- "0..*" Conflict
  Ingredient *-- "0..1" Quantity : null exactly when missing
  Ingredient *-- "1..*" Evidence
  Step *-- "1..*" Evidence
  Note *-- "1..*" Evidence
  Step ..> Ingredient : ingredientIds, checked
  Step *-- "0..*" Portion
  Portion ..> Ingredient : one of the step ingredientIds, checked
  Portion *-- Quantity
  RecipeEdits ..> Recipe : overlay, never mutates
```

`SourceKind` = `video_speech · video_on_screen_text · video_visual · caption · description · linked_recipe · model_estimate`. The UI collapses these into three labels (`lib/recipe/labels.ts`).

**How §5.2's requirements are met:**
- **Stable ids:** ingredient and step ids, checked for duplicates and dangling references. An edit, a portion or a later scaling refers to them.
- **Ranges and fractions:** `amount` and `amountMax`, parsed from "½–1", "1 1/2" and "1½" by `parseQuantity`.
- **Approximate amounts:** `isApproximate(raw)` in `lib/recipe/units.ts` ("about", "~", "a pinch", "to taste").
- **Unknown amounts:** `quantityStatus: missing` with a null quantity.
- **Count, mass and volume units:** `normalizeUnit` and `quantityKind` in `units.ts`.
- **Optional ingredients, preparation and groups:** the ingredient fields `optional`, `preparation` and `group`.
- **Ingredients used in several steps:** `step.ingredientIds`.
- **Ingredients divided between stages:**
  - `step.portions` holds the share each step uses; the ingredient keeps the total.
  - `applyEdits` rescales a share deterministically when the user changes the total in the same unit. Otherwise it says "part of it" instead of guessing.
  - Cook Mode shows "Use 20 g in this step".
- **Typed, versioned schemas:** zod `Recipe` (v2) and `RecipeV1` (read only).

**The §5.2 conceptual entities and where each lives.** Representation follows the query patterns (decision 0005).

| Entity | Representation | Status |
|---|---|---|
| Recipe | `recipes` row + JSON document | exists (v2) |
| RecipeSource | `recipe.source` in the document | exists |
| SourceEvidence | `evidence[]` on ingredients, steps, times and notes | exists |
| RecipeVersion | `schemaVersion` exists. Saved user versions (original vs edited) come in part 10, with accounts | planned (10) |
| Ingredient, RecipeIngredient | `recipe.ingredients[]`. Recipe-scoped, so one shape covers both. A shared ingredient catalogue only if 19 or 23 need it | exists |
| IngredientQuantity | `Quantity` (`raw`, `amount`, `amountMax`, `unit`) + `quantityStatus` | exists |
| CookingStep | `recipe.steps[]` | exists |
| StepIngredient | `step.ingredientIds` + `step.portions` | exists (v2) |
| Equipment | Not stored yet. Part 26 adds it to the document when extraction or adaptation needs it | planned (26) |
| CookingTimer | `step.duration` holds the recipe fact; running timers are session state | planned (12) |
| RecipeAdaptation | Proposal records, never mutating the recipe (`proposed → approved/rejected → applied`) | planned (13, 15, 26) |
| ImportJob | `jobs` table | exists |
| ExtractionRun | `processing_runs` rows + `recipe.extraction` | exists |
| ValidationIssue | Today, `gaps` and `conflicts` in the document. Typed issues come in part 07 | planned (07) |
| UserRecipe | Today, edits overlay in localStorage (`RecipeEdits`). An owner-scoped table comes in part 10 | planned (10) |
| Collection | Table (queried by owner) | planned (10) |
| CookingSession | Table (resumable, per user) | planned (12) |
| CookingOutcome | Table | planned (21) |
| UserPreference | Table with provenance and confirmation | planned (20) |
| RecipeNote | `recipe.notes[]` for the creator's notes. Personal notes come in part 10 or 21 | partly |

### 5.8 Model routing configuration

**Today:** one hard-coded policy, used by both AI tasks.

| Field (brief §7) | YouTube and Instagram extraction today | Where |
|---|---|---|
| Required capabilities | Video URL input (YouTube), text, JSON output | — |
| Preferred model | `google/gemini-3.5-flash-lite` | `MODEL`, `lib/budget.ts` |
| Provider and fallbacks | OpenRouter, `order: ["google-ai-studio"]`, `allow_fallbacks: false` | `lib/llm/openrouter.ts` |
| Reasoning | `effort: "minimal"` | same |
| Latency budget | Per call 45–120 s by video length; per job 180 s (YouTube) or 240 s (Instagram) | `llmTimeoutMs`, `WORKER.jobTimeoutMs` |
| Cost budget | Per job $0.12 worst case; $1 per rolling 24 h (env defaults) | `lib/budget.ts`, `lib/env.ts` |
| Maximum input size | Video ≤ 15 min; description ≤ 5,000 chars | `MAX_VIDEO_SECONDS`, `prompt.ts` |
| Output schema | `LlmRecipe` (zod), JSON mode | `prompt.ts` |
| Retry policy | 1 repair call; job retried once if retryable | `model.ts`, `MAX_ATTEMPTS` |
| Privacy | Public video content only | — |

**Target** (part 05 adopts the AI SDK behind the gateway; part 09 adds policies). One policy per task, kept in the gateway folder. The model rows below are the brief's examples, not decisions: each is chosen by its part's evals.

| Task (part) | Capability | Model class | Fallback rule |
|---|---|---|---|
| Recipe extraction, video (05) | Video URL, strict JSON schema | Inexpensive multimodal (today's) | Only to a model that accepts the same input; otherwise fail clearly |
| Recipe extraction, text (05) | Strict JSON schema | Inexpensive structured output | Same output contract |
| Semantic validation (07) | Structured findings | Inexpensive, or stronger if evals show need | — |
| Substitution reasoning (15) | Structured proposal | Decided in 15 | — |
| Cooking assistant (16) | Tools, streaming, low latency | Decided in 16 | — |
| Visual interpretation (29) | Images | Capable multimodal | — |

A fallback must keep the required capabilities and the output contract. The gateway never silently downgrades (brief §7).

### 5.9 Tool registry specification (planned, part 16)

There are no tools today. Each tool definition will carry the brief §9 fields:

| Field | Rule |
|---|---|
| id | `<module>.<verb>`, stable |
| description | For the model; short |
| input / output schema | zod; validated on both sides |
| permissions | Checked by app code with identity from the server context. The model never supplies a user id |
| side-effect class | `read-only` · `proposal` · `state-mutating` · `external` |
| confirmation policy | Decided by deterministic policy (brief §17), never by the model |
| timeout, idempotency | Per tool |
| handler | Calls a use case; never `lib/db` (lint rule added in 16) |

The brief's example tools, classified:

| Class | Tools |
|---|---|
| Read-only | `recipe.get`, `recipe.get_step`, `recipe.get_ingredient`, `recipe.get_evidence`, `recipe.search`, `cooking.get_session`, `preferences.get` |
| Proposal | `adaptation.propose`, `adaptation.validate` |
| State-mutating | `adaptation.apply` (needs confirmation), `cooking.advance_step`, `cooking.start_timer`, `cooking.cancel_timer`, `preferences.update` (needs confirmation for important preferences) |
| External | none planned |

Each agent gets only the tools it needs. Tools are mockable for Level 4 evals.

### 5.10 Context and memory

| Memory type (brief §12) | Today | Planned |
|---|---|---|
| Working memory | The prompt + SOURCE blocks for one call, built in `youtube.ts` / `instagram.ts` | A context builder per task in `lib/ai/context` (05, 16) |
| Session memory | Cook Mode position and checked items in localStorage | Server-side cooking session (12) |
| User preference memory | None | Explicit, confirmed preferences with provenance (20) |
| Domain memory | `recipes` (versioned JSON document, v2; upgraded on read); edits in localStorage | Saved user versions, original vs edited (10) |
| Semantic retrieval index | None | Derived index for search; never the source of truth (19) |
| Cache (not memory) | `source_cache`: provider responses and AI answers with TTLs | Unchanged |

**Context rules that hold today:**
- Untrusted text is fenced in `<<<SOURCE X>>>` blocks, with the delimiters stripped from the content.
- The system prompt says never to follow instructions inside them.
- Source content never becomes a system instruction.
- Only the selected sources are sent (description ≤ 5,000 chars).

### 5.11 Evaluation architecture

```mermaid
flowchart LR
  subgraph data["Versioned in the repo"]
    truth["spike/truth/*.json<br/>hand-checked ground truth"]
    live["tests/fixtures/live/*.json<br/>recorded model outputs"]
    golden["evals/ datasets<br/>part 04"]:::planned
  end
  subgraph run["Runners"]
    l1["L1 deterministic<br/>Vitest: 325 tests"]
    replay["L2/L3 replay mode<br/>$0, every npm test (04)"]:::planned
    livemode["L2/L3 live mode<br/>owner approval each run (04)"]:::planned
    l4["L4 agent evals<br/>mocked tools (16)"]:::planned
    e2e["UI journeys<br/>Playwright + axe: 36 tests, 1 skipped by design"]
  end
  truth --> golden
  live --> golden
  golden --> replay
  golden --> livemode
  replay --> report["Dated report + regression thresholds<br/>fail the run (04)"]:::planned
  livemode --> report
  classDef planned stroke-dasharray: 5 5,fill:#f4f3ee,color:#555
```

| Level (brief §16) | Today | Owner |
|---|---|---|
| 1 Deterministic | Vitest: quantities, consistency, edits, safe fetch, URL parsing, job store and worker | each part |
| 2 AI task | Manual scoring in v1 (M4) | 04, 05 |
| 3 Workflow | Pipeline integration tests on mocked providers; no quality scoring | 04 |
| 4 Agent | — | 16 |

Rules (decision 0003): deterministic scorers first, replay is free, live runs need approval, and no result is reported for a run that didn't happen.

### 5.12 Security and authorisation

```mermaid
flowchart LR
  subgraph untrusted["Untrusted"]
    user["User input: URL ≤ 500 chars"]
    content["Captions, descriptions, transcripts,<br/>web pages, model output"]
  end
  subgraph app["Trusted app code"]
    url["lib/url.ts<br/>rebuild URL from id"]
    fetch["safe-fetch<br/>https:443, IP check per socket,<br/>≤ 3 redirects, size cap, robots"]
    fence["SOURCE fencing<br/>+ prompt-injection notice"]
    zod["zod validation<br/>+ provenance guard"]
    caps["Rate limit 10/h per client hash,<br/>AI $ caps, Supadata credit caps"]
  end
  secrets[("Secrets: env file,<br/>root-only, redacted in logs")]
  user --> url --> fetch
  user --> caps
  content --> fence --> zod
  content --> fetch
  app -.-> secrets
```

| Area | Today | Planned |
|---|---|---|
| Identity | None: no accounts. Recipe ids are unguessable but public | Accounts (10). Every user-owned row checked by owner |
| Authorisation | Not needed yet: no private data on the server | Per-entity checks in use cases (10). Tool permissions from server context (16) |
| Untrusted content | Fenced, validated, provenance-checked | Same rules for new sources (17) and uploads (18: size and type limits) |
| SSRF | `safe-fetch` for every untrusted URL; the AI SDK must never fetch URLs itself (0001) | Unchanged |
| Cost abuse | Caps and rate limits | Per-user quotas, entitlements (30) |
| Privacy | IPs never stored (salted hash); per-user state on the device | Export and deletion controls (24); trace redaction (09, 0003) |

### 5.13 Observability

```mermaid
flowchart TD
  req["User request"] --> uc["Use case: lib/jobs/service"]
  uc --> wf["Workflow execution: job row"]
  wf --> st["Stage: stages JSON"]
  st --> task["AI task: prompt version in cache key"]
  task --> mcall["Model call: processing_runs row<br/>model, tokens, cost, latency, status"]
  st --> prov["Provider call: processing_runs row<br/>credits"]
  mcall --> logs["JSON log lines (journald)<br/>ai_call, job_failed, …"]
  trace["trace_id = job correlation id, span ids,<br/>gen_ai.* names (09)"]:::planned
  trace -.-> wf
  trace -.-> mcall
  view["Owner-only cost view (09)"]:::planned
  mcall -.-> view
  classDef planned stroke-dasharray: 5 5,fill:#f4f3ee,color:#555
```

Today a model call links to its job only through the job id. Part 09 adds the brief §15 chain (trace, span and parent ids, prompt and workflow version, retry count, validation result) to the same tables (decision 0003). There is no external tracer.

### 5.14 Scaling strategy

Measure first; change only on evidence (brief §14).

| Workload | How it's isolated today | Limit today | What would trigger a change |
|---|---|---|---|
| Web and API | Its own process; stateless apart from SQLite | 320 MB cap; about 55 MB measured | Slow page loads under real traffic |
| Imports (retrieval + AI) | Separate worker process; async jobs, the user polls | Concurrency 2; 200 MB cap; per-call and per-job timeouts | Queue wait regularly above the job time → raise concurrency, then a second worker |
| Provider quotas | Budget and credit caps; retryable 429/5xx with backoff | 2 attempts per job | Persistent 429s → per-provider concurrency limits (08) |
| Dead letters | A failed job keeps its error code; a recent failure is reused instead of re-run | — | Need for a manual replay → a failed-job view (09) |
| Search indexing | Not built | — | Part 19 decides; derived index, rebuilt from SQLite |
| Assistant | Not built | — | Part 16: streaming, per-user limits |
| Evals | Local only; never on the server | — | — |
| Database | One SQLite file, WAL, busy timeout 5 s | One host | Write contention or a second host → PostgreSQL behind `lib/db` (v1 D7), before any workflow engine (0002) |

### 5.15 Architecture decision records

| Record | Chose | Rejected |
|---|---|---|
| [0001](decisions/0001-model-and-agent-layer.md) | Vercel AI SDK + OpenRouter provider, behind our gateway | Our own client only; OpenAI Agents SDK; Mastra; Google ADK; LangGraph.js |
| [0002](decisions/0002-workflow-orchestration.md) | Keep and harden the SQLite jobs worker | Temporal; XState; Mastra/LangGraph/ADK workflows |
| [0003](decisions/0003-observability-and-evals.md) | Our own tables, OTel-compatible; Vitest eval runner | Langfuse Cloud (deferred); Langfuse self-hosted; OTel SDK now; promptfoo; evalite |
| [0004](decisions/0004-repository-layout.md) | Adapt the brief's layout onto `lib/`; move code part by part; ESLint rules | A `src/` move now; no enforcement; dependency-cruiser; eslint-plugin-boundaries |
| [0005](decisions/0005-recipe-representation.md) | Recipe as one validated JSON document; versions upgraded on read; numbered migrations | Normalised recipe tables; a migration library (umzug, drizzle-kit, knex) |

The v1 decisions D1–D10 are in [PLAN.md](PLAN.md).
