# S4 — Engineering architecture

> Split from `master-instruction.md`. Everything outside these quoted notes is copied word for word from the master. Quoted notes like this one were added by the split and are not part of the master.
>
> **Master sections:** §7
>
> **Priority (§16):** applies to all parts
>
> **Split note:** `architecture.md` in this folder says it supersedes this section where they conflict.
>
> **Decision (2026-12-05):** follow `architecture.md` wherever it conflicts with this section.

## 7. Engineering architecture

### 7.1 Architectural principles

Use a modular, scalable architecture with clear separation of concerns.

Prefer a modular monolith with background workers unless there is a demonstrated reason to introduce distributed services.

Separate:

- Source retrieval.
- Content processing.
- Extraction.
- Evidence management.
- Validation.
- Recipe domain logic.
- Recipe adaptation.
- Cooking session management.
- AI assistance.
- Search and retrieval.
- User management.
- Billing and usage limits.
- Analytics and observability.
- Presentation.

Use dependency inversion and clear interfaces for external providers.

Avoid coupling business logic directly to model providers, third-party scraping services or frontend components.

### 7.2 Agentic architecture

Do not introduce multiple autonomous agents simply because the application uses AI.

Use deterministic workflows and state machines for predictable processing.

Use LLM calls for tasks requiring semantic reasoning.

Use bounded tool-calling agents only where dynamic reasoning and action selection create genuine value.

Recommended architecture:

**Recipe extraction**

A deterministic, conditionally branching workflow with specialized AI processing modules.

Potential modules:

- Source classifier.
- Completeness assessor.
- Transcript interpreter.
- Visual recipe interpreter.
- Evidence reconciler.
- Structured recipe extractor.
- Semantic validator.

These modules do not need to be independent autonomous agents.

**Recipe adaptation**

A constrained reasoning workflow combining deterministic recipe transformations with model-assisted substitution and equipment adaptation.

**Cooking assistant**

A contextual, bounded tool-calling agent that can retrieve relevant information, reason about cooking problems and propose or execute authorized actions.

**Recipe search**

A hybrid retrieval pipeline with structured filtering and optional query interpretation.

Research current best practices for agentic workflows, structured outputs, tool calling, state management and evaluation before selecting implementations.

Consult relevant official documentation and high-quality sources such as Anthropic's Building Effective Agents, OpenAI's agent engineering guidance and DeepLearning.AI resources.

Select frameworks based on actual requirements rather than popularity.

Do not introduce LangGraph, multi-agent orchestration frameworks or dedicated vector infrastructure unless they provide clear practical benefits.

### 7.3 Model abstraction

Implement or extend a centralized model gateway.

Support:

- Multiple model providers.
- Capability-based model selection.
- Structured output.
- Tool calling.
- Multimodal input.
- Configurable timeouts.
- Retry policies.
- Token usage tracking.
- Cost attribution.
- Prompt versioning.
- Model version tracking.
- Provider fallbacks where appropriate.

Models should be replaceable without rewriting product logic.

Use inexpensive models for straightforward classification and extraction.

Escalate to stronger models only when the task requires them.

Do not hardcode model selection throughout the codebase.

### 7.4 Prompt management

Organize prompts by task and version.

Each prompt should have:

- A clear responsibility.
- Defined input context.
- Explicit output schema.
- Grounding requirements.
- Failure behavior.
- Examples where useful.
- Version identifier.
- Associated evaluation cases.

Treat prompts as production code.

Test prompt changes against evaluation datasets before deployment.

Do not create unnecessarily large prompts containing unrelated responsibilities.

### 7.5 Reliability

Implement:

- Input and output schema validation.
- Idempotency.
- Exponential backoff where appropriate.
- Bounded retries.
- Request timeouts.
- Provider-specific concurrency limits.
- Job recovery.
- Dead-letter handling where appropriate.
- Duplicate prevention.
- Graceful degradation.
- Transactional persistence.
- Safe database migrations.

Handle user-visible failures clearly.

Never expose raw provider errors, credentials or internal stack traces to users.
