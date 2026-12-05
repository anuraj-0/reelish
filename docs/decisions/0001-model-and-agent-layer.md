# 0001: Model and agent layer

- Date: 2026-12-05
- Status: proposed (accepted when the owner merges the F1 PR)
- Part: F1 (`architecture.md` §1, §7, §8, §10)

## Context

Every AI call today goes through one hand-written OpenRouter client (`lib/llm/openrouter.ts`, 120 lines) and one call site (`lib/pipeline/model.ts`). It works and is well guarded (budget reservation, cache, one repair call), but it lacks things v2 needs (`docs/current-state.md` §16):

- strict schema-constrained output (today: JSON mode plus a repair call);
- tool calling with a bounded loop (for the assistant, part 16);
- streaming (assistant), embeddings (maybe part 19), and more than one provider or model with capability-based policies (`architecture.md` §7);
- standard telemetry (§15).

`architecture.md` §1 asks us to evaluate the Vercel AI SDK as the default and verify it against our architecture.

## Options considered

Versions and licenses from `npm view` and the GitHub API on 2026-12-05; capabilities from each project's docs (links below).

| Criterion | **Own client (today)** | **Vercel AI SDK** `ai` 7.1.1 | **OpenAI Agents SDK** 0.23.1 | **Mastra** `@mastra/core` 1.87.0 | **Google ADK TS** 2.5.0 | **LangGraph.js** 1.7.7 |
|---|---|---|---|---|---|---|
| Fit with Next 16 + Node 22 + SQLite | ✅ | ✅ Node ≥ 22, TS-first | ✅ Node ≥ 22 | ⚠️ needs its own storage for workflows/memory; libSQL file DBs for local dev only ("keep … out of multi-process production"); Postgres "a good default" | ⚠️ own runtime and dev tools; Node ≥ 20.19 | ⚠️ needs `@langchain/core` and a checkpointer |
| Provider independence | ❌ OpenRouter only | ✅ provider packages incl. OpenRouter (verified) | ⚠️ OpenAI-first; other models via an AI SDK adapter marked **beta** | ✅ own router, "40+ providers" | ⚠️ Gemini-first docs | ✅ via LangChain models |
| Structured output | ⚠️ JSON mode + repair | ✅ `Output.object({ schema: zod })` → strict `json_schema` (verified) | ✅ | ✅ | ✅ | ✅ |
| Tool calling | ❌ | ✅ `tool()` + `stopWhen` bounds (verified) | ✅ + handoffs, guardrails | ✅ | ✅ | ✅ |
| Workflow orchestration | n/a (our worker) | ❌ not its job (good: no overlap) | ⚠️ agent runs only | ✅ but duplicates our worker | ✅ sequential/parallel/loop/graph | ✅ graphs, but duplicates our worker |
| Persistence / resumability | Our jobs table | n/a | Run state for interruptions | Storage-backed snapshots (a second source of truth) | Sessions | Checkpointers (a second source of truth) |
| Human-in-the-loop | n/a | `toolApproval` for tools | ✅ approvals | ✅ suspend/resume | ✅ | ✅ interrupts |
| Observability | `processing_runs` + logs | OpenTelemetry spans via `@ai-sdk/otel` (`gen_ai.*` attributes) | Tracing on by default, exported to OpenAI's trace tooling | Built in | Built in | LangSmith (optional) |
| Evaluation support | none | none built in; plain functions are easy to test | none | evals module | eval tooling | via LangSmith |
| Operational complexity | Lowest | Low: a library, no services | Low | Medium–high: storage, Studio, optional server | Medium–high | Medium |
| Testing / debugging | Easy, mocks `fetch` | Easy: mock HTTP works (verified); middleware for test doubles | Medium | Medium | Medium | Medium |
| Vendor lock-in | None, but all ours to maintain | Low: Apache-2.0, many providers | Medium: OpenAI tracing defaults | Medium: framework-shaped code; `ee/` features under an enterprise license | Medium–high: Google Cloud deploy targets | Medium: LangChain ecosystem |
| Performance | Direct `fetch` | Thin wrapper over `fetch` | Thin | Heavier | Heavier | Heavier |
| Cost | $0 | $0 (Apache-2.0) | $0 (MIT) | $0 core; enterprise features paid | $0 (Apache-2.0) | $0 (MIT) |
| Long-term maintainability | We own all edge cases | 28.4k stars, released 2026-12-04, active | Pre-1.0 | 30.0k stars, active; broad surface | 1.5k stars; TS 2.0 GA recently | 3.4k stars, active |

Sources: [AI SDK docs](https://ai-sdk.dev/docs/introduction), [AI SDK license](https://github.com/vercel/ai/blob/main/LICENSE), [OpenRouter AI SDK provider](https://github.com/OpenRouterTeam/ai-sdk-provider), [OpenAI Agents SDK](https://github.com/openai/openai-agents-js) and its [AI SDK adapter](https://openai.github.io/openai-agents-js/extensions/ai-sdk), [Mastra](https://github.com/mastra-ai/mastra), [Mastra license](https://github.com/mastra-ai/mastra/blob/main/LICENSE.md), [Mastra storage](https://mastra.ai/docs/server-db/storage), [ADK](https://adk.dev/), [adk-js](https://github.com/google/adk-js), [LangGraph.js](https://github.com/langchain-ai/langgraphjs), [LangGraph persistence](https://docs.langchain.com/oss/javascript/langgraph/persistence). Design guidance: [Anthropic, Building effective agents](https://www.anthropic.com/engineering/building-effective-agents), [OpenAI, practical guide](https://openai.com/business/guides-and-resources/a-practical-guide-to-building-ai-agents/), [Google Cloud, agentic design patterns](https://docs.cloud.google.com/architecture/choose-design-pattern-agentic-ai-system/) ("start with a single agent"; "more cost effective to explore non-agentic solutions"), [Anthropic claude-cookbooks](https://github.com/anthropics/claude-cookbooks) (Python notebooks: `patterns/agents`, `tool_use`, `tool_evaluation`, `misc/building_evals.ipynb`; reference only, nothing to install for a TS app), [DeepLearning.AI, Agentic AI](https://www.deeplearning.ai/courses/agentic-ai) (four patterns: reflection, tool use, planning, multi-agent; component-level evals and error analysis). All read on 2026-12-05. None of these changes the choice: they all favour the simplest workflow that works, plus evals.

## Spike (verified locally, $0)

`ai` 7.1.1 + `@openrouter/ai-sdk-provider` 3.1.0 + zod 4.6.7 (the repo's zod version), in a scratch folder, against a local mock of OpenRouter that recorded each request. No real API was called and nothing was added to the repo.

| Check | Result |
|---|---|
| YouTube URL as a video part, **defaults** | ❌ **The SDK downloaded the YouTube watch page itself and sent it as a 1.95 MB base64 `data:video/mp4` part.** The provider declares URL support only for `image/*` and `application/*`, so the SDK fetches anything else. (This fetch reached youtube.com from the dev Mac: a public page, no cost.) |
| Same, with `experimental_download: files => files.map(() => null)` | ✅ Sent as `{"type":"video_url","video_url":{"url":"https://www.youtube.com/watch?v=…"}}`, the shape our client sends today |
| `videoProcessing: "static"` on the part | ⚠️ Not sent. The README on GitHub documents it, but the published 3.1.0 code doesn't read it. Gemini's default is static, so behaviour is the same as today; "agentic" mode can't be selected yet |
| Provider pinning, reasoning, usage | ✅ `provider: {order: ["google-ai-studio"], allow_fallbacks: false}`, `reasoning: {effort: "minimal"}`, `usage: {include: true}`, `max_tokens: 6000` |
| Structured output | ✅ zod → `response_format: {type: "json_schema", strict: true}`; parsed result returned |
| Invalid output | ✅ `AI_NoObjectGeneratedError` ("response did not match schema") |
| Cost and tokens | ✅ `providerMetadata.openrouter.usage.cost`; `usage.raw` keeps `video_tokens` |
| Cancellation | ✅ `AbortSignal.timeout(200)` → `TimeoutError` after 208 ms |
| Bounded tool loop | ✅ `stopWhen: isStepCount(3)` → 2 steps, the tool executed once, tool schema generated from zod |
| Response parsing | ⚠️ The provider rejects a usage block that has `prompt_tokens_details` without `cached_tokens`. Real OpenRouter replies include it (`spike/ledger.jsonl`), but test fixtures must too |

## Decision

**Adopt the Vercel AI SDK (`ai` 7.x) with `@openrouter/ai-sdk-provider` as the model-call layer, behind our own small gateway module.** Adopt nothing else from area A.

- **The gateway stays ours** (`architecture.md` §7 requires one). It owns what no framework gives us: task → model policies (capability, preferred model, allowed fallbacks, latency and cost budget), budget reservation (`lib/budget.ts`), the AI response cache, prompt versions, `processing_runs` records, and error mapping to our `PipelineError` codes. The AI SDK replaces only the HTTP client and output parsing inside it (`lib/llm/openrouter.ts`).
- **Mandatory settings** (enforced in the gateway; tests must cover them):
  1. Always pass `experimental_download` that returns `null`. **The SDK must never fetch a URL itself.** All network access to untrusted URLs stays in `lib/sources/safe-fetch.ts` (SSRF guard). The AI SDK docs warn that its default download "does not check what a hostname resolves to".
  2. Telemetry off or redacted. The AI SDK records inputs and outputs by default once telemetry is registered (see 0003).
  3. Pin exact versions; the provider is ESM-only and tied to `ai@^7.0.144`.
- **Assistant (part 16):** use the AI SDK's tool loop with `stopWhen` limits, our own tool registry, and our authorization checks. One bounded agent, no multi-agent framework.
- **When:** not now. F2 plans the migration; part 05 (extraction) swaps the client behind the existing interface, and the gateway shape lands with part 09. No big-bang move.

### Why the others were rejected

- **Keep our own client:** possible, but we'd rebuild strict schemas, tool loops, streaming and multi-provider support. The AI SDK does these with little overhead and no services.
- **OpenAI Agents SDK:** pre-1.0. Non-OpenAI models go through a beta adapter with listed limitations, and tracing exports to OpenAI by default. We need one bounded agent, not handoffs.
- **Mastra:** a full framework (router, workflows, memory, storage, Studio). Its workflows and storage would duplicate our jobs table, a second source of truth (`architecture.md` §6), and its docs say to keep local file databases out of multi-process production. Some features are under an enterprise license.
- **Google ADK:** Gemini- and Google-Cloud-first, with its own runtime and workflow agents that overlap our worker. Not needed for one bounded agent.
- **LangGraph.js:** a graph runtime plus `@langchain/core` for what is a linear, deterministic pipeline. Its checkpointer would duplicate job state.

## Consequences

- One new runtime dependency pair (`ai`, `@openrouter/ai-sdk-provider`) when part 05 adopts it.
- `lib/llm/openrouter.ts` becomes a thin adapter or is removed. The gateway interface and `PipelineError` mapping stay.
- **Known gap:** the video processing mode can't be set until the provider release supports it. Revisit when it does, or set it through a small `wrapLanguageModel` middleware if part 05's evals show agentic mode helps.
- Test fixtures need realistic OpenRouter usage blocks.

**Revisit if:** the provider falls behind OpenRouter features we need; the AI SDK makes a breaking major change that costs more than our own client would; or we need several cooperating agents (unlikely, per §20).
