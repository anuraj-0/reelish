# Mandatory AI Engineering and Architecture Specification

This section supersedes any conflicting architectural guidance in the preceding product requirements.

## 1. Architectural research and decision-making

Before selecting frameworks, research current official documentation, reference implementations, production examples and relevant open-source repositories.

Mandatory references:

- Anthropic — Building Effective Agents:
  https://www.anthropic.com/engineering/building-effective-agents
- Anthropic — Agent workflow reference implementations:
  https://github.com/anthropics/claude-cookbooks
- OpenAI — A Practical Guide to Building AI Agents:
  https://openai.com/business/guides-and-resources/a-practical-guide-to-building-ai-agents/
- Google Cloud — Agentic AI design patterns:
  https://docs.cloud.google.com/architecture/choose-design-pattern-agentic-ai-system/
- DeepLearning.AI — Agentic AI and agentic design patterns:
  https://www.deeplearning.ai/
- Vercel AI SDK:
  https://ai-sdk.dev/
- LangGraph:
  https://github.com/langchain-ai/langgraphjs
- Mastra:
  https://github.com/mastra-ai/mastra
- Google Agent Development Kit:
  https://google.github.io/adk-docs/
- OpenAI Agents SDK for TypeScript:
  https://github.com/openai/openai-agents-js
- Temporal:
  https://docs.temporal.io/
- XState:
  https://stately.ai/docs
- Langfuse:
  https://langfuse.com/docs
- OpenTelemetry:
  https://opentelemetry.io/docs/

Verify current framework versions, TypeScript compatibility, maturity, licensing and production suitability.

Create an architecture decision record comparing viable frameworks across:

- Compatibility with the existing stack.
- Provider independence.
- Structured output support.
- Tool calling.
- Workflow orchestration.
- Persistence and resumability.
- Human-in-the-loop support.
- Observability.
- Evaluation support.
- Operational complexity.
- Testing and debugging.
- Vendor lock-in.
- Performance.
- Cost.
- Long-term maintainability.

Do not install every framework listed.

Select the smallest coherent set of frameworks that satisfies the requirements.

Prefer TypeScript-native solutions where appropriate.

Evaluate Vercel AI SDK as the default model interaction and agent runtime layer, but verify this choice against the existing architecture and requirements.

## 2. Core architectural philosophy

Follow these principles:

- Clean Architecture.
- Hexagonal Architecture / Ports and Adapters.
- SOLID principles.
- Dependency inversion.
- Explicit bounded contexts.
- Composition over inheritance.
- Separation of orchestration, reasoning and execution.
- Schema-first contracts.
- Deterministic business logic wherever possible.
- Progressive introduction of agentic complexity.
- Secure-by-default tool execution.
- Testability at every architectural boundary.
- Modular monolith before microservices.

Avoid dogmatic implementation of architectural patterns.

Do not create unnecessary abstraction layers, generic base classes, premature microservices or interfaces that provide no meaningful isolation.

Every architectural abstraction should solve a concrete problem.

## 3. Explicit distinction between AI components

The codebase must distinguish between the following concepts.

### Model

A provider-backed LLM or multimodal model that generates outputs.

A model does not own business logic, persistence or workflow state.

### AI task

A narrowly scoped model invocation with:

- Defined purpose.
- Typed input.
- Typed output.
- Versioned prompt.
- Model routing policy.
- Validation policy.
- Evaluation cases.

Examples:

- Extract ingredients.
- Interpret visual cooking actions.
- Detect missing information.
- Suggest an ingredient substitution.

An AI task is not automatically an agent.

### Workflow

An explicitly orchestrated sequence or graph of operations.

The application controls execution order, branching, retries, state transitions and completion conditions.

Workflows may invoke AI tasks, deterministic services, tools or agents.

### Agent

A model-driven execution loop in which the model dynamically determines the next appropriate tool or action.

An agent must have:

- Explicit responsibilities.
- Bounded scope.
- Instructions.
- Allowed tools.
- Context policy.
- State policy.
- Termination conditions.
- Execution budgets.
- Guardrails.
- Evaluation suite.

### Tool

A typed callable capability exposed to an agent or workflow.

Tools should be narrow wrappers around application use cases or domain services.

Tools must not duplicate business logic.

Tools should not contain unnecessary AI reasoning.

### Domain service

A deterministic business capability independent of AI providers and agent frameworks.

Examples:

- Scale ingredient quantities.
- Convert measurement units.
- Validate recipe consistency.
- Create a cooking session.
- Aggregate a shopping list.
- Start or cancel a timer.

Domain services must be reusable by APIs, workflows, tools, scheduled jobs and future interfaces.

## 4. Recommended repository structure

Adapt the following conceptual structure to the existing repository. Do not restructure working code merely to match folder names.

```text
src/
  app/
    api/
    pages/
    components/

  modules/
    recipes/
      domain/
      application/
      infrastructure/
      contracts/
      tests/

    imports/
      domain/
      application/
      infrastructure/
      contracts/
      tests/

    cooking/
      domain/
      application/
      infrastructure/
      contracts/
      tests/

    adaptations/
      domain/
      application/
      infrastructure/
      contracts/
      tests/

    cookbook/
    search/
    preferences/
    shopping/
    entitlements/

  ai/
    models/
      gateway/
      providers/
      routing/
      capabilities/

    tasks/
      source-classification/
      completeness-assessment/
      text-extraction/
      audio-interpretation/
      visual-interpretation/
      evidence-reconciliation/
      recipe-validation/
      substitution-reasoning/

    workflows/
      recipe-import/
      recipe-adaptation/

    agents/
      cooking-assistant/

    tools/
      recipe-tools/
      cooking-tools/
      adaptation-tools/
      preference-tools/

    context/
      builders/
      retrieval/
      memory/
      token-budgeting/

    prompts/
    policies/
    guardrails/
    contracts/
    evaluations/

  infrastructure/
    database/
    queues/
    storage/
    source-providers/
    telemetry/
    caching/

  shared/
    errors/
    types/
    schemas/
    configuration/

workers/
evals/
tests/
docs/
```

Organize domain-specific business logic within its bounded context.

Keep reusable AI infrastructure within the AI layer.

Do not allow circular dependencies between modules.

Domain modules must not import concrete AI provider SDKs or frontend frameworks.

Enforce architectural dependency rules with automated linting or dependency checks where practical.

## 5. AI workflow patterns

Explicitly apply the appropriate agentic design pattern to each use case.

### Recipe extraction

Use a deterministic stateful workflow combining:

- Routing.
- Conditional execution.
- Prompt chaining.
- Parallelization.
- Evidence reconciliation.
- Evaluator-optimizer.
- Human-in-the-loop review.

The orchestrator should be deterministic code, not an autonomous LLM.

Execution flow:

```text
Receive import request
  -> Validate input
  -> Identify source
  -> Select source adapter
  -> Fetch available evidence
  -> Assess completeness
  -> Select required processing tasks
  -> Execute independent tasks concurrently
  -> Reconcile evidence
  -> Generate structured recipe
  -> Run deterministic validation
  -> Run semantic validation if necessary
  -> Attempt targeted repair within budget
  -> Persist complete or partial result
  -> Emit outcome events
```

Independent text, audio and visual processing tasks may run concurrently where dependencies permit.

Do not execute all tasks for every import.

Use model-driven routing only when deterministic routing is insufficient.

### Evaluator-optimizer pattern

Separate generation from evaluation.

The evaluator should produce structured findings such as:

- Unsupported ingredient quantity.
- Missing ingredient.
- Missing instruction.
- Evidence mismatch.
- Contradictory instructions.
- Incorrect ingredient-step association.

The evaluator must not silently rewrite the recipe.

The optimizer receives specific findings and repairs only the affected portions.

Enforce bounded repair attempts.

Start with a maximum of one repair attempt as a configurable default and expand only when evaluation results justify it.

Return a partial result or request user review when repair does not resolve the issue.

Never create unbounded self-reflection loops.

### Cooking assistant

Use a bounded single-agent tool-calling architecture initially.

The agent may dynamically select tools based on the current cooking situation.

Use deterministic application code for:

- Authentication.
- Tool authorization.
- State persistence.
- Timer execution.
- Recipe mutations.
- Confirmation requirements.
- Usage limits.

Consider splitting the cooking assistant into specialized agents only when evaluation demonstrates limitations such as:

- Tool selection accuracy degradation.
- Excessive context size.
- Conflicting responsibilities.
- Complex task delegation requirements.
- Independently measurable specialist performance improvements.

Do not introduce a supervisor agent merely to make the architecture appear multi-agent.

### Recipe adaptation

Use a hybrid workflow:

- AI interprets the requested adaptation.
- Domain services identify affected entities.
- AI generates a structured proposal where semantic reasoning is needed.
- Deterministic services apply numerical transformations.
- Validation checks the resulting recipe.
- User approves substantive changes.
- The new version is persisted.

Do not use a general-purpose autonomous agent to rewrite recipes without constraints.

### Recipe search

Use deterministic retrieval infrastructure:

- Query interpretation.
- Metadata extraction.
- Strict filters.
- Keyword search.
- Vector retrieval.
- Ranking.

Use agentic retrieval only if future requirements genuinely require dynamic multi-step information gathering.

## 6. Workflow and state management

Define explicit, typed workflow state.

Separate:

- Business state.
- Workflow execution state.
- Agent conversation state.
- User preference state.
- Transient model context.

Do not treat conversation history as the source of truth for application state.

Use persisted workflow state for long-running imports.

A workflow execution record should include:

- Workflow ID.
- Workflow version.
- User ID.
- Input reference.
- Current state.
- Completed stages.
- Stage outputs or artifact references.
- Retry counters.
- Execution budget.
- Accumulated cost.
- Error information.
- Correlation ID.
- Created and updated timestamps.

Implement state transitions as explicit operations.

Reject invalid transitions.

Support checkpointing, interruption, resumption and cancellation where appropriate.

Keep retry policies stage-specific.

Do not restart an entire expensive import when only one recoverable processing stage failed.

Evaluate whether the existing worker system provides sufficient durability.

Adopt a dedicated durable workflow engine only when requirements such as complex resumability, distributed execution or operational reliability justify it.

Avoid maintaining two independent sources of truth for workflow state.

## 7. Model gateway and capability routing

All model interactions must pass through a standardized model gateway or a carefully scoped framework abstraction.

Do not introduce redundant wrappers over existing framework capabilities.

The model interface must support:

- Text generation.
- Structured output.
- Multimodal input.
- Streaming.
- Tool calling.
- Embeddings where needed.
- Usage reporting.
- Cancellation.
- Timeouts.

Model selection should be capability-based.

Define model policies per task:

- Required capabilities.
- Preferred model.
- Allowed fallback models.
- Latency budget.
- Cost budget.
- Maximum input size.
- Output schema.
- Retry policy.
- Privacy constraints.

Examples:

```text
Source classification
  -> inexpensive text model

Caption extraction
  -> inexpensive structured-output model

Visual interpretation
  -> capable multimodal model

Ambiguous evidence reconciliation
  -> stronger reasoning model if required

Cooking assistant
  -> low-latency tool-capable model
```

Avoid provider-specific model identifiers inside domain services or workflow business logic.

Centralize configuration.

Make model changes independently testable and deployable.

Provider fallback must preserve required capabilities and output contracts.

Do not silently downgrade to a model incapable of handling the original input.

## 8. Schema-first AI contracts

Use Zod or an equivalent runtime validation library.

Every AI task and tool must define explicit input and output contracts.

Illustrative AI task contract:

```typescript
interface AITask<TInput, TOutput> {
  readonly id: string;
  readonly version: string;

  execute(
    input: TInput,
    context: TaskExecutionContext,
  ): Promise<TaskResult<TOutput>>;
}
```

Illustrative task result:

```typescript
interface TaskResult<T> {
  status: "success" | "partial" | "failure";
  data?: T;
  issues: ValidationIssue[];
  evidenceRefs: string[];
  usage: ModelUsage;
  traceId: string;
}
```

These interfaces are conceptual. Adapt them to the selected framework and existing code conventions.

Use discriminated unions for heterogeneous results and error states.

Validate model output before passing it into downstream components.

Do not rely on TypeScript compile-time types alone for external or model-generated data.

Version schemas and maintain compatibility where required.

## 9. Tool architecture

Implement a modular tool registry.

Each tool definition should include:

- Unique identifier.
- Description.
- Typed input schema.
- Typed output schema.
- Required permissions.
- Side-effect classification.
- Confirmation policy.
- Timeout.
- Idempotency policy where applicable.
- Execution handler.

Classify tools as:

- Read-only.
- Proposal-generating.
- State-mutating.
- External side-effecting.

Example tools:

```text
recipe.get
recipe.get_step
recipe.get_ingredient
recipe.get_evidence
recipe.search

adaptation.propose
adaptation.validate
adaptation.apply

cooking.get_session
cooking.advance_step
cooking.start_timer
cooking.cancel_timer

preferences.get
preferences.update
```

Tools must invoke application services rather than directly manipulating database records.

Authorization must be enforced by trusted application code.

Never trust an LLM-generated user ID, tenant ID or permission assertion.

Inject authenticated identity through server-controlled execution context.

Expose only the minimum tools needed for the current agent or workflow.

Do not provide every agent with access to the entire tool registry.

Support tool mocking for evaluations and unit tests.

Keep tool contracts stable even when internal implementations change.

## 10. Agent runtime

Implement a standardized agent execution mechanism using the selected framework.

An agent configuration should define:

- Agent ID.
- Agent version.
- Responsibility.
- Instruction version.
- Model policy.
- Allowed tools.
- Context builder.
- Memory policy.
- Guardrail policy.
- Execution limits.
- Evaluation suite.

Centralize reusable runtime behavior:

- Tool dispatch.
- Schema validation.
- Authorization.
- Tracing.
- Error handling.
- Execution cancellation.
- Budget enforcement.
- Termination.
- Confirmation requests.

Do not implement each agent as an entirely independent infrastructure stack.

Enforce configurable execution limits:

- Maximum model calls.
- Maximum tool calls.
- Maximum runtime.
- Maximum token consumption.
- Maximum estimated cost.
- Maximum retries.

Use bounded defaults.

Stop safely when budgets are exhausted.

Return useful partial responses where possible.

## 11. Context engineering

Create dedicated context builders instead of constructing large prompts directly inside API handlers.

Context should be deliberately selected for each task.

A cooking assistant context builder may assemble:

- Current recipe version.
- Current cooking step.
- Relevant previous steps.
- Relevant ingredient quantities.
- Active timers.
- Available equipment.
- Explicit preferences.
- Relevant conversation messages.
- Retrieved source evidence.

Separate:

- System instructions.
- Trusted application state.
- Retrieved external content.
- User messages.
- Tool results.

Treat imported recipes, captions, transcripts and webpage content as untrusted data.

Never promote source content into trusted system instructions.

Use context budgeting and selective retrieval.

Do not send the entire cookbook, full user history or every extracted video transcript on each model call.

Prefer exact retrieval from structured application data for factual recipe information.

Use semantic retrieval when information cannot be reliably retrieved by identifiers or structured filters.

Use conversation summarization only when necessary and preserve authoritative facts separately.

## 12. Memory architecture

Separate the following memory categories:

### Working memory

Temporary information required for the current model invocation or agent execution.

### Session memory

Persisted cooking-session state and relevant conversational context.

### User preference memory

Explicit or appropriately confirmed long-term preferences.

### Domain memory

Authoritative recipe records, versions, ingredients, cooking outcomes and source evidence.

### Semantic retrieval index

Derived embeddings or searchable representations of relevant stored data.

The relational or authoritative domain store remains the source of truth.

Vector indexes are derived retrieval infrastructure, not authoritative storage.

Do not store important application facts only in embeddings or LLM-generated summaries.

Support memory correction and deletion.

Ensure user and tenant isolation.

Do not automatically save every user utterance as a permanent preference.

Store provenance for learned preferences.

## 13. Event-driven extensibility

Introduce typed domain events for meaningful application transitions.

Examples:

- RecipeImportRequested
- RecipeImportCompleted
- RecipeImportPartiallyCompleted
- RecipeValidationFailed
- RecipeSaved
- RecipeAdapted
- CookingSessionStarted
- CookingSessionCompleted
- CookingOutcomeRecorded

Use events to decouple secondary concerns such as:

- Analytics.
- Search indexing.
- Notifications.
- Preference learning.
- Usage accounting.
- Background processing.

Use existing event or queue infrastructure when possible.

Do not introduce a distributed event broker prematurely.

Consider transactional outbox patterns when reliable coordination between database writes and asynchronous events is necessary.

Ensure event consumers are idempotent.

Version event contracts.

## 14. Scalability and operational architecture

Design for independent scaling of:

- Web/API requests.
- Content retrieval workers.
- AI extraction workers.
- Multimodal processing.
- Search indexing.
- Background evaluation workloads.

Separate interactive workloads from expensive background processing.

A large video import must not cause ordinary cookbook navigation or cooking assistant requests to become unresponsive.

Implement appropriate:

- Queue isolation.
- Concurrency limits.
- Backpressure.
- Rate limiting.
- Provider quota handling.
- Retry scheduling.
- Dead-letter handling.
- Connection pooling.
- Resource limits.

Keep the web layer stateless where practical.

Persist durable state outside process memory.

Use asynchronous processing for expensive imports.

Use streaming for interactive AI responses when appropriate.

Measure bottlenecks before introducing infrastructure changes.

Scale specific workloads based on evidence.

Do not create microservices solely for hypothetical future scale.

## 15. Observability

Use standardized application and AI tracing.

Maintain trace relationships across:

```text
User request
  -> Application use case
  -> Workflow execution
  -> Workflow stage
  -> AI task or agent run
  -> Model call
  -> Tool invocation
  -> Domain operation
  -> Persistence
```

Record:

- Model and provider.
- Prompt version.
- Workflow version.
- Agent version.
- Tool version.
- Input and output sizes.
- Token usage.
- Cost.
- Latency.
- Retry count.
- Validation results.
- Termination reason.

Use OpenTelemetry-compatible instrumentation where practical.

Evaluate Langfuse or equivalent AI observability tooling.

Use privacy-conscious trace retention and redaction.

Do not indiscriminately store sensitive user content.

Provide visibility into:

- Individual extraction failures.
- Specific model performance.
- Agent tool selection errors.
- Workflow bottlenecks.
- Cost by feature.
- Cost by source platform.
- Cost by user cohort.
- Performance regressions.

## 16. Evaluation-driven development

Implement evaluations at four levels.

### Level 1 — Deterministic component testing

Test:

- Scaling.
- Unit conversion.
- State machines.
- Authorization.
- Validation.
- Tool implementations.

### Level 2 — Individual AI task evaluation

Evaluate:

- Source classification.
- Ingredient extraction.
- Quantity extraction.
- Visual interpretation.
- Evidence reconciliation.
- Substitution reasoning.

### Level 3 — Workflow evaluation

Measure:

- End-to-end extraction correctness.
- Completeness.
- Grounding.
- Repair effectiveness.
- Failure recovery.
- Latency.
- Cost.

### Level 4 — Agent behavior evaluation

Measure:

- Correct tool selection.
- Tool argument correctness.
- Context grounding.
- Task completion.
- Unnecessary tool calls.
- Unauthorized action attempts.
- Confirmation compliance.
- Safety behavior.
- Response usefulness.
- Latency.
- Cost.

Include adversarial test cases.

Test agent behavior against mocked tools and controlled state.

Use replayable fixtures.

Maintain golden datasets with versioned expected outcomes.

Compare model, prompt and workflow configurations using reproducible evaluation runs.

Establish a baseline before optimization.

Do not rely solely on end-to-end subjective LLM judgments.

Implement regression thresholds and quality gates for important AI changes.

## 17. Human-in-the-loop controls

Introduce explicit approval boundaries for uncertain or meaningful state changes.

Examples:

- Accepting AI-suggested missing quantities.
- Applying substantive substitutions.
- Changing the original recipe.
- Modifying important dietary preferences.
- Performing actions affecting external services.

Represent approval requests as structured application state.

Persist pending proposals when appropriate.

Do not rely on the model remembering that approval is required.

Revalidate proposed changes before execution.

Use deterministic application policy to decide when confirmation is mandatory.

## 18. Extensibility acceptance tests

The architecture should make the following future changes straightforward.

### Add a new recipe source

Implement a new source adapter, register its capabilities and add tests.

Existing extraction workflows should require minimal changes.

### Replace a model provider

Update provider configuration and adapters.

Domain logic, UI and recipe contracts should remain unchanged.

### Add a specialized AI task

Implement typed contracts, prompt, execution policy and evaluations.

Compose it into the relevant workflow.

### Add an agent tool

Implement an application capability or reuse an existing one, expose a typed tool wrapper and update the agent's permitted tool set.

### Add another agent

Define its responsibility, context, tools, policies and evaluation suite.

Reuse the existing agent runtime.

### Change a workflow

Update explicit orchestration and workflow version.

Preserve compatibility with in-flight executions where required.

### Replace the search implementation

Change the retrieval adapter without changing cookbook business logic.

### Introduce a mobile client

Reuse existing application APIs, business services, workflows and AI infrastructure.

Do not duplicate recipe domain logic in mobile clients.

Use these scenarios to validate architectural modularity.

If ordinary changes require modifications across many unrelated components, reconsider the design.

## 19. Required architectural deliverables

Produce:

- System context diagram.
- Container/component architecture diagram.
- Domain module dependency diagram.
- Recipe import workflow diagram.
- Agent execution sequence diagram.
- Workflow state transition diagrams.
- Recipe and evidence domain model.
- Model routing configuration.
- Tool registry specification.
- Context and memory architecture.
- Evaluation architecture.
- Security and authorization model.
- Observability architecture.
- Scaling strategy.
- Architecture decision records.
- Incremental migration plan.

Document not only what was selected but why competing approaches were rejected.

Verify important architectural assumptions through small prototypes, benchmarks or tests before committing to expensive migrations.

## 20. Non-negotiable engineering rules

- No direct model calls scattered throughout API handlers or UI components.
- No important business state stored exclusively in conversation history.
- No unbounded agent loops.
- No autonomous agents for straightforward deterministic operations.
- No unnecessary multi-agent orchestration.
- No silent mutation of original recipes.
- No model-generated numerical transformations when deterministic calculation is appropriate.
- No unvalidated model output passed into critical application logic.
- No direct unauthorized database access through agent tools.
- No hardcoded provider dependency throughout business logic.
- No speculative microservices.
- No meaningless abstraction layers.
- No framework adoption without a clear architectural justification.
- No fabricated evaluation or benchmark results.

The architecture should make simple things simple and complex capabilities possible.

Prioritize reliability, modularity, correctness, observability, latency, cost efficiency and long-term maintainability over architectural novelty.

After documenting and validating the architecture, proceed with incremental implementation of the product requirements. Do not stop at architecture documentation.
