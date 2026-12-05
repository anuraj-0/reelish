# Reelish — Product Evolution & Engineering Implementation Brief

## 1. Your role

Act as a principal product engineer, AI architect, senior product designer and QA engineer.

Your responsibility is to evolve the existing Reelish application into a production-quality, differentiated, AI-powered cooking companion.

Existing application: https://deepclean.app/reelish

Do not simply implement a collection of features. Build a coherent product with a strong user experience, reliable AI capabilities, maintainable architecture and sustainable unit economics.

Take ownership of implementation, testing, debugging and verification.

## 2. Product vision

**Stop saving recipes. Start cooking them.**

Reelish turns cooking content from across the internet into trustworthy, interactive recipes that adapt to the user's kitchen and guide them through the cooking process.

The product should excel at three things:

1. **Trust:** Extract recipes accurately and transparently from their original sources.
2. **Adaptability:** Make recipes work with the user's ingredients, equipment, preferences and circumstances.
3. **Execution:** Help users successfully cook recipes rather than merely collecting them.

We are not building another generic AI recipe generator or another digital cookbook.

Our long-term positioning is an intelligent cooking companion, with best-in-class recipe extraction as the acquisition wedge.

## 3. Existing codebase and discovery

Before writing code:

- Inspect the complete repository, architecture, database schema, API contracts, existing prompts, worker infrastructure and frontend components.
- Understand the existing YouTube and Instagram extraction pipelines.
- Identify existing capabilities that can be reused or extended.
- Review existing model integrations, processing costs, latency, error handling and deployment configuration.
- Inspect the current design system, typography, colors, spacing and interaction patterns.
- Identify technical debt, security issues and architectural bottlenecks.
- Inspect the existing test suite and establish a baseline.
- Review existing CLAUDE.md and project-specific instructions.

The existing stack is expected to include Next.js, TypeScript, Tailwind CSS, shadcn/ui, background workers, Gemini-based extraction and external content providers. Verify this against the actual repository rather than assuming it is accurate.

Preserve working functionality and avoid unnecessary rewrites or technology changes.

Create the following living documents:

- `docs/current-state.md`
- `docs/competitive-research.md`
- `docs/product-requirements.md`
- `docs/architecture.md`
- `docs/implementation-plan.md`
- `docs/evaluation-framework.md`
- `docs/decisions/`

Update these documents as implementation progresses.

## 4. Competitive and technical research

Investigate the following products before finalizing implementation decisions:

- ReciMe — https://www.recime.app/
- Deglaze — https://www.deglaze.app/
- Flavorish — https://www.flavorish.ai/
- MealClip — https://mealclip.com/
- RecipeClip — https://recipeclip.app/
- Paprika — https://www.paprikaapp.com/
- Pestle — https://pestlechef.app/
- Samsung Food
- Recipe Keeper
- Any newer, relevant competitors discovered during research.

Investigate:

- Recipe extraction quality.
- Multimodal video understanding.
- Mobile recipe capture workflows.
- Recipe management and organization.
- Cooking mode UX.
- Ingredient substitutions.
- Recipe scaling.
- Search and discovery.
- Pricing and subscription restrictions.
- App Store and Google Play reviews.
- Reddit complaints and feature requests.

Pay particular attention to:

- Missing or incorrect ingredients.
- Hallucinated quantities.
- Incomplete instructions.
- Imports that depend excessively on captions.
- Poor handling of silent cooking videos.
- Difficulty finding saved recipes.
- Lack of step-specific timers.
- Inconsistent recipe scaling.
- Subscription lock-in.
- Poor portability and export options.
- The gap between saving a recipe and actually cooking it.

Investigate relevant open-source repositories, including:

- Tandoor Recipes
- Mealie
- Recipe Scrapers
- Relevant multimodal extraction frameworks
- Recipe parsing and ingredient normalization libraries
- Semantic search and retrieval frameworks

Assess their architecture, licenses, maintainability and suitability before adopting anything.

Use current official documentation and credible engineering resources for architectural decisions. Treat competitor-published benchmarks as potentially biased.

Do not blindly copy competitor implementations or interfaces.

## 5. Product scope and prioritization

Implement the product incrementally in the following order.

### Phase 1: Reliable extraction and foundational product capabilities

#### 5.1 Evidence-backed recipe extraction

Improve the existing extraction pipeline to understand recipes from:

- Instagram Reels and supported posts.
- YouTube videos and Shorts.
- TikTok, where technically and legally supported.
- Recipe websites.
- Recipe screenshots and photographs.
- Pasted recipe text.
- User-uploaded videos.

Support multiple sources of recipe information:

- Captions.
- Video descriptions.
- Structured website recipe data.
- Spoken narration.
- On-screen text.
- Visually demonstrated cooking actions.
- Linked original recipes, where accessible.

Implement a progressive extraction pipeline.

Start with the cheapest and fastest reliable source. Escalate to audio transcription or visual understanding only when required.

Do not run expensive multimodal processing unnecessarily.

A conceptual pipeline is:

Source identification → Source retrieval → Evidence collection → Completeness assessment → Conditional multimodal extraction → Evidence reconciliation → Structured recipe generation → Validation → Persistence.

Do not force all source types through the same processing path.

Implement source-specific adapters behind standardized interfaces.

#### Evidence and provenance

Every important extracted fact should carry provenance wherever possible.

For example:

- Ingredient name.
- Ingredient quantity.
- Measurement unit.
- Cooking instruction.
- Cooking duration.
- Temperature.
- Serving count.

Evidence may reference:

- Caption excerpts.
- Transcript timestamps.
- Video timestamps.
- On-screen text.
- Website structured data.
- Visually observed actions.

Distinguish between:

- Explicitly source-provided facts.
- Visually observed information.
- Reasonable but unverified inferences.
- Missing information.
- AI-generated suggestions.
- User modifications.

Never present inferred or generated information as an original creator-provided fact.

Do not rely on model-reported confidence alone as evidence of correctness.

Maintain the original extracted recipe separately from adapted or user-edited versions.

#### Handling incomplete recipes

When the source omits ingredient quantities or instructions:

- Preserve all reliable information.
- Clearly identify missing information.
- Do not silently hallucinate quantities.
- Offer optional AI-generated suggestions separately.
- Explain relevant assumptions.
- Allow the user to accept, reject or modify suggestions.
- Save accepted suggestions to an adapted recipe version.

Do not block users from accessing useful partial results simply because an extraction is incomplete.

#### Validation engine

Implement deterministic and model-assisted validation where appropriate.

Check for:

- Ingredients mentioned in instructions but missing from the ingredient list.
- Ingredients listed but not used.
- Conflicting quantities.
- Inconsistent measurement units.
- Unsupported ingredient quantities.
- Missing critical preparation or cooking steps.
- Duplicate ingredients.
- Contradictions between captions and narration.
- Multiple recipes incorrectly merged into one.
- Invalid structured output.
- Incorrect associations between ingredients and cooking steps.

Use deterministic validation wherever possible.

Use LLM-based validation only where semantic understanding is necessary.

Validation must not invent missing facts.

#### Import lifecycle

Implement an explicit import state machine with states such as:

- Queued
- Fetching source
- Collecting evidence
- Extracting
- Validating
- Needs review
- Completed
- Partially completed
- Failed
- Cancelled

Provide meaningful progress updates rather than fake loading animations.

Support:

- Background processing.
- Idempotent imports.
- Retryable failures.
- Provider-specific failure handling.
- Cancellation where feasible.
- Duplicate URL detection.
- Canonical source identification.
- Partial result recovery.
- Safe concurrent processing.

Distinguish between unsupported, private, deleted, temporarily unavailable and malformed sources.

Never bypass platform access restrictions or private content protections.

#### 5.2 Recipe data model

Design a structured recipe domain model.

Consider the following entities:

- Recipe
- RecipeSource
- SourceEvidence
- RecipeVersion
- Ingredient
- IngredientQuantity
- RecipeIngredient
- CookingStep
- StepIngredient
- Equipment
- CookingTimer
- RecipeAdaptation
- ImportJob
- ExtractionRun
- ValidationIssue
- UserRecipe
- Collection
- CookingSession
- CookingOutcome
- UserPreference
- RecipeNote

These are conceptual entities, not a mandatory table-per-entity requirement.

Choose appropriate relational and JSON representations based on actual query patterns and complexity.

Ingredients must have stable identifiers so that changes to serving sizes or substitutions can propagate consistently throughout the recipe.

Support:

- Quantity ranges.
- Fractions.
- Optional ingredients.
- Approximate quantities.
- Preparation instructions.
- Ingredient groups.
- Unknown quantities.
- Count, mass and volume units.
- Ingredients used across multiple steps.
- Ingredients divided between different stages of cooking.

Do not represent the entire recipe solely as unstructured text.

Use typed, validated schemas and explicit schema versioning.

#### 5.3 Recipe library

Build a persistent personal cookbook.

Capabilities:

- Save imported recipes.
- Edit recipes.
- Favorites.
- Collections.
- Automatic tags.
- Recipe thumbnails.
- Recently saved.
- Recently cooked.
- Cooking history.
- Personal notes.
- Delete and restore where appropriate.
- Duplicate detection.
- Filtering and sorting.
- Import status visibility.

Provide a clean distinction between saved recipes, original recipes and personal adaptations.

Users should be able to access their existing cookbook even if they stop paying for advanced AI features.

#### 5.4 Recipe detail experience

Create a high-quality recipe detail screen containing:

- Recipe name and image.
- Original creator attribution.
- Source link.
- Preparation time.
- Cooking time.
- Total time.
- Servings.
- Difficulty, when reasonably determinable.
- Ingredients.
- Equipment.
- Cooking instructions.
- Missing information warnings.
- Source verification details.
- Serving size controls.
- Unit conversion controls.
- Adapt recipe action.
- Start cooking action.

Do not overcrowd the primary interface with confidence scores or technical extraction metadata.

Use progressive disclosure for provenance and verification.

Make uncertainty visible where it affects cooking decisions.

#### 5.5 Recipe portability

Support:

- Print-friendly recipes.
- Clean PDF export.
- Copy formatted recipe.
- Structured JSON export.
- Bulk cookbook export.
- Shareable recipe links with appropriate privacy controls.

Avoid subscription-based data lock-in.

### Phase 2: Intelligent cooking experience

#### 5.6 Intelligent Cook Mode

This is a core differentiation feature, not a secondary recipe viewer.

Design Cook Mode specifically for people actively cooking.

Requirements:

- One clear cooking step at a time.
- Large, readable text.
- Minimal distractions.
- Large touch targets.
- Clear progress indication.
- Previous and next step navigation.
- Screen wake lock where supported.
- Ingredients and quantities required for the current step.
- Equipment required for the current step.
- Preparation instructions where relevant.
- Step-specific timers.
- Multiple concurrent timers where needed.
- Pause and resume.
- Persisted cooking progress.
- Accessible controls.
- Offline resilience where practical.

Associate each step with the relevant original creator video timestamp when sufficient evidence is available.

Allow users to revisit the relevant part of the source video rather than searching through the entire video.

Use original source frames or embedded playback only where platform rules and permissions allow.

Clearly distinguish illustrative imagery from original source imagery.

Never fabricate a timestamp and present it as verified.

#### 5.7 Contextual AI cooking assistant

Build an assistant that understands the current recipe and cooking session.

It should be able to answer questions such as:

- What should this look like?
- Why is my sauce too thick?
- Can I use milk instead of cream?
- What does folding mean?
- How do I know when the onions are ready?
- I accidentally added too much water. What should I do?
- I do not have an oven. Is there an alternative?
- What ingredients do I need to prepare next?

The assistant should understand:

- Original recipe.
- Active recipe adaptation.
- Current cooking step.
- Previous cooking steps.
- Relevant ingredient quantities.
- Available equipment.
- Active timers.
- User preferences.
- Relevant previous conversation.

Retrieve only the context necessary to answer the question.

Keep responses concise, actionable and appropriate for someone actively cooking.

Do not allow ordinary assistant responses to silently modify recipes, cooking progress or timers.

For state-changing actions, use typed tools and explicit confirmation where appropriate.

Suggested tools include:

- `get_current_recipe`
- `get_current_step`
- `get_ingredient_details`
- `get_source_evidence`
- `get_cooking_session`
- `suggest_substitution`
- `propose_recipe_adaptation`
- `set_timer`
- `get_active_timers`
- `update_cooking_step`
- `save_recipe_note`

These are suggested boundaries, not mandatory names.

#### Cooking safety

Implement appropriate safeguards for:

- Food allergies.
- Cross-contamination.
- Raw meat and poultry.
- Unsafe cooking temperatures.
- Food spoilage.
- Storage and reheating.
- Unsafe equipment usage.
- Ingredient toxicity.

Do not infer food safety from appearance alone.

Do not claim that a photograph establishes internal temperature or doneness.

Distinguish user preferences from medical restrictions and allergies.

Never guarantee an ingredient substitution is allergen-free without sufficient evidence.

Use authoritative food safety references where necessary.

#### 5.8 Hands-free cooking

Introduce hands-free interactions where supported:

- Next step.
- Previous step.
- Repeat instruction.
- Start timer.
- How much of an ingredient?
- Read the current step.
- Pause or resume guidance.

Evaluate browser and device support before implementation.

Do not build unreliable background listening or always-on microphone functionality.

Request microphone permissions transparently.

Provide graceful fallbacks to touch controls.

#### 5.9 Cooking session completion

At the end of a session, allow users to optionally record:

- Whether they completed the recipe.
- Whether the outcome was successful.
- Taste or satisfaction rating.
- Difficulty experienced.
- Substitutions made.
- Personal notes.
- Optional photo.
- Whether they would cook it again.

Keep this interaction lightweight.

Use this information to improve future recipe recommendations and personalization.

### Phase 3: Recipe adaptation and personalization

#### 5.10 Serving size scaling

Implement a deterministic quantity scaling engine.

When a recipe changes from two servings to four servings:

- Update ingredient quantities.
- Update quantities referenced inside instructions.
- Update step-specific ingredient amounts.
- Update shopping list quantities.

Do not simply rewrite the ingredient list using an LLM.

Preserve the original quantity values and derive scaled quantities from them.

Handle nonlinear adjustments cautiously, including:

- Spices.
- Salt.
- Baking ingredients.
- Cooking times.
- Pan sizes.
- Equipment capacity.

Flag cases where linear scaling may not produce reliable results.

#### 5.11 Unit conversion

Support metric and US customary measurements.

Use deterministic conversions where valid.

Distinguish between:

- Mass.
- Volume.
- Count.
- Temperature.

Do not convert mass to volume without ingredient-specific density information or clearly stated assumptions.

Support readable fractions, reasonable rounding and common kitchen measurements.

#### 5.12 Ingredient substitutions

Allow users to indicate missing ingredients.

Generate context-aware alternatives based on:

- Ingredient function in the recipe.
- Cuisine.
- Cooking method.
- Dietary requirements.
- Allergies.
- Taste preferences.
- Available ingredients.
- Regional ingredient availability.

A substitution should explain:

- What to substitute.
- Suggested quantity.
- Required changes to the cooking process.
- Expected differences in taste or texture.
- Any important limitations.

Substitutions should update all affected recipe steps.

Always preserve the original recipe.

#### 5.13 Equipment adaptation

Allow adaptations based on available kitchen equipment.

Examples:

- No oven.
- No air fryer.
- No blender.
- No stand mixer.
- Only a stovetop.
- Pressure cooker available.

Do not assume every recipe can be successfully adapted.

Explain trade-offs and limitations when appropriate.

#### 5.14 Personal cooking profile

Build an optional, progressively developed cooking profile.

Potential attributes:

- Dietary preferences.
- Explicit food allergies.
- Disliked ingredients.
- Preferred cuisines.
- Preferred measurement system.
- Cooking skill.
- Available equipment.
- Household size.
- Preferred cooking duration.
- Previous successful substitutions.
- Cooking history.

Avoid a lengthy mandatory onboarding questionnaire.

Learn from explicit user choices and cooking interactions.

Make learned preferences visible, editable and removable.

Do not infer sensitive medical information.

### Phase 4: Intelligent cookbook discovery and retention

#### 5.15 Semantic recipe search

Users should be able to search naturally.

Examples:

- High-protein vegetarian dinner under 20 minutes.
- Something easy that does not require an oven.
- That garlic chicken recipe I saved last week.
- Breakfast recipes with oats.
- Desserts that do not contain eggs.
- Recipes I have cooked before and liked.

Implement hybrid retrieval using:

- Structured metadata filters.
- Keyword search.
- Semantic embeddings.
- Optional lightweight reranking.

Use deterministic filters for strict constraints.

Do not depend exclusively on vector similarity for allergies, dietary restrictions or explicit ingredient exclusions.

Evaluate whether the existing database and search infrastructure are sufficient before introducing a dedicated vector database.

Do not introduce a complex agentic search system when a straightforward retrieval pipeline is sufficient.

#### 5.16 Ingredient-aware recommendations

Allow users to enter ingredients they already have.

Find relevant recipes in their existing cookbook.

Rank by:

- Ingredient overlap.
- Number of missing ingredients.
- Ingredient importance.
- User preferences.
- Cooking history.
- Available time.
- Equipment constraints.

Do not require users to maintain an exhaustive pantry inventory initially.

Make the experience useful even with a small list of available ingredients.

#### 5.17 Shopping lists

Generate shopping lists from one or multiple selected recipes.

Support:

- Ingredient aggregation.
- Serving size changes.
- Duplicate merging.
- Unit normalization.
- Grouping by grocery category.
- Checkboxes.
- Excluding ingredients already available.
- Manual edits.
- Sharing and export.

Avoid incorrect aggregation when units cannot be safely converted.

#### 5.18 Lightweight meal planning

Allow users to assign recipes to days and meals.

Support multiple dishes per meal.

Connect meal planning to the shopping list.

Do not prioritize generic AI-generated meal plans over the user's existing recipe collection.

### Phase 5: Frictionless acquisition and advanced capabilities

#### 5.19 Recipe capture

Reduce the effort required to import recipes.

Evaluate and implement appropriate options:

- Mobile share-to-Reelish.
- PWA share target where supported.
- Clipboard paste.
- Browser extension.
- Batch URL import.
- YouTube playlist import using supported APIs.
- Multiple screenshot uploads.
- Import from supported recipe manager export formats.
- User-provided social media export data.

Investigate platform feasibility before implementation.

Do not pretend native sharing works on platforms where the current web application cannot support it.

If native mobile applications are needed, document the architectural implications and evaluate whether they are justified.

#### 5.20 Camera-assisted cooking

Treat this as an advanced capability after the core product is reliable.

Allow users to upload a photo of their current cooking state and ask for assistance.

Use the image together with the current recipe and cooking step.

Possible use cases:

- Sauce consistency.
- Dough texture.
- Chopping technique.
- Visible browning.
- Ingredient preparation.
- Presentation.

Clearly communicate uncertainty and safety limitations.

Do not automatically conclude that food is safe to eat based on visual appearance.

## 6. UX and design principles

Preserve and evolve Reelish's existing visual identity.

The application should feel like a thoughtfully designed consumer cooking product, not a generic AI dashboard.

Design principles:

- Mobile-first.
- Excellent typography.
- Strong visual hierarchy.
- Generous but purposeful spacing.
- Clear primary actions.
- Minimal cognitive load.
- App-like interactions.
- Fast perceived performance.
- Meaningful empty states.
- Accessible contrast.
- Consistent components.
- Responsive layouts.
- Progressive disclosure.
- Helpful error recovery.

Avoid:

- Excessive cards.
- Excessive gradients.
- Decorative AI badges.
- Unnecessary dashboard widgets.
- Dense technical metadata.
- Generic chatbot interfaces everywhere.
- Excessive modal dialogs.
- Unnecessary onboarding steps.
- Layout shifts.
- Excessive animation.
- Cluttered navigation.

The user should be able to import their first recipe without completing an elaborate signup or onboarding flow.

Evaluate whether authentication should occur when the user attempts to save their first recipe rather than before they experience the core value.

Ensure every screen has a clear primary purpose.

Suggested primary navigation:

- Home / Import
- Cookbook
- Meal Plan, once implemented
- Profile

Cook Mode should be a dedicated, distraction-free experience.

Review the actual application in a browser during implementation.

Test representative mobile, tablet and desktop viewport sizes.

Use Playwright or equivalent browser automation for end-to-end tests and visual verification.

Do not consider a UI feature complete merely because it compiles.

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

## 8. Security and privacy

Treat all imported content, transcripts, captions, webpages and user-uploaded files as untrusted data.

Protect against:

- Prompt injection through imported content.
- SSRF.
- Malicious redirects.
- Private network access.
- Unsafe file uploads.
- Excessive file sizes.
- Resource exhaustion.
- Cross-user data access.
- Insecure direct object references.
- Unauthorized tool execution.
- API abuse.
- Credential leakage.
- Uncontrolled processing costs.

Implement safe URL validation and network access restrictions.

Use least-privilege tool permissions.

Ensure every user-owned entity has appropriate authorization checks.

Apply rate limits and usage quotas.

Keep credentials in environment variables or appropriate secret storage.

Never commit secrets.

Respect platform terms, copyright, creator attribution and content access restrictions.

Avoid unnecessary storage of original third-party video content.

Provide appropriate data deletion and export controls.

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

## 10. AI evaluation framework

Build a repeatable evaluation system before extensively optimizing extraction prompts.

Create an initial labelled dataset, eventually targeting approximately 200 recipes.

Include:

- Complete caption recipes.
- Narration-only recipes.
- On-screen text recipes.
- Silent visual demonstrations.
- Missing ingredient quantities.
- Conflicting source information.
- Multiple recipes in one post.
- Multilingual content.
- Website recipes.
- Screenshot recipes.
- Unsupported or inaccessible sources.
- Difficult measurement formats.
- Adversarial prompt injection content.

Use legally accessible content and appropriate test fixtures.

The evaluation framework should support comparison across:

- Models.
- Prompt versions.
- Extraction strategies.
- Source providers.
- Validation approaches.

Measure:

- Ingredient precision.
- Ingredient recall.
- Quantity accuracy.
- Unit accuracy.
- Instruction completeness.
- Instruction correctness.
- Evidence attribution accuracy.
- Unsupported fact rate.
- Missing information detection.
- Successful import rate.
- Latency.
- Cost.

Use deterministic comparison wherever practical.

Use semantic evaluation when exact string comparison is inappropriate.

If using LLM-as-judge, validate its performance against human-labelled examples.

Do not treat an LLM judge as unquestionable ground truth.

Store evaluation results and make regressions visible.

Build a command-line evaluation runner.

Support reproducible evaluation runs and comparison reports.

Distinguish real measured results from synthetic examples and proposed targets.

### Initial engineering targets

Treat these as goals to validate, not existing performance claims:

- At least 95% successful extraction on supported, accessible sources.
- At least 98% ingredient recall on the labelled evaluation dataset.
- Zero unsupported facts presented as verified source facts.
- Median short-video import latency below 10 seconds where feasible.
- Average extraction cost below $0.02, subject to source complexity.

Report honest trade-offs when targets conflict.

## 11. Product analytics

The proposed North Star Metric is:

**Weekly successfully cooked recipes per active user.**

Recipe imports are an intermediate metric, not the ultimate outcome.

Instrument the following events:

- Import started.
- Source retrieved.
- Import completed.
- Import partially completed.
- Import failed.
- Recipe viewed.
- Recipe saved.
- Recipe edited.
- Missing information resolved.
- Recipe adapted.
- Cooking session started.
- Cooking step completed.
- Timer started.
- Cooking assistant used.
- Cooking session resumed.
- Cooking session completed.
- Successful cooking outcome reported.
- Recipe cooked again.
- Recipe exported.

Create an event taxonomy with stable names and typed properties.

Track the following funnels and metrics:

- Import-to-success conversion.
- Import-to-save conversion.
- Save-to-cooking conversion.
- Percentage of saved recipes cooked within seven days.
- Cooking session completion rate.
- Self-reported cooking success.
- Repeat cooking rate.
- Weekly and monthly retention.
- Feature adoption.
- Cost per activated user.

Do not infer a successful cooking outcome merely because the user reached the final step.

Use an explicit lightweight outcome confirmation.

Do not collect unnecessary personal data.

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

## 13. Testing strategy

Implement comprehensive tests at appropriate levels.

### Unit tests

Cover:

- Quantity scaling.
- Unit conversion.
- Ingredient normalization.
- Recipe validation.
- State machine transitions.
- Authorization.
- Usage limits.
- Cost calculations.
- Evidence reconciliation rules.

### Integration tests

Cover:

- Source adapters.
- Model gateway.
- Background workers.
- Database persistence.
- Import retries.
- Partial results.
- Recipe adaptations.
- Cooking session persistence.
- Search.
- Entitlements.

### End-to-end tests

Cover:

- Importing a supported recipe.
- Handling an incomplete recipe.
- Reviewing and correcting extracted information.
- Saving a recipe.
- Finding a saved recipe.
- Scaling a recipe.
- Substituting an ingredient.
- Starting Cook Mode.
- Moving between steps.
- Starting and managing timers.
- Resuming a cooking session.
- Completing a cooking session.
- Exporting a recipe.
- Recovering from failed imports.

Include error paths, mobile layouts, authentication boundaries and accessibility checks.

Use mocks and fixtures for routine automated testing.

Use controlled live-provider tests for genuine integration verification.

Avoid unnecessarily expensive test suites that call live LLM APIs for every run.

## 14. Implementation approach

Execute incrementally.

For each implementation milestone:

1. Understand the existing implementation.
2. Define the user problem and acceptance criteria.
3. Research applicable best practices.
4. Identify affected components and architectural implications.
5. Implement the smallest complete vertical slice.
6. Add or update database migrations.
7. Add automated tests.
8. Run linting, type checking and builds.
9. Verify functionality in the actual application.
10. Inspect responsive layouts.
11. Measure relevant performance and costs.
12. Fix discovered regressions.
13. Update documentation.

Prefer complete vertical product slices over building large amounts of infrastructure that have no usable frontend.

Do not leave features as disconnected mockups.

Do not create buttons or interfaces that appear functional but have no implementation.

Use feature flags for incomplete or experimental functionality.

Do not expose unfinished functionality to users.

Preserve backward compatibility where appropriate.

Do not delete existing working functionality without justification.

Use reversible migrations where feasible.

Do not perform destructive production operations or deploy to production without explicit approval.

## 15. Definition of done

A feature is complete only when:

- The intended user workflow works end-to-end.
- Frontend and backend are integrated.
- Data persists correctly.
- Loading, empty, success and error states are implemented.
- Authorization and privacy requirements are satisfied.
- Mobile and desktop layouts are verified.
- Relevant tests pass.
- Analytics events are implemented.
- AI costs and performance are observable.
- Documentation is updated.
- No critical regressions are introduced.
- The implementation meets the acceptance criteria.

Do not declare success based solely on generated code, successful compilation or screenshots.

## 16. Execution priorities

Prioritize implementation in this exact strategic order:

**P0 — Trust and core product**

- Improve the existing extraction pipeline.
- Evidence-backed structured recipes.
- Missing information handling.
- Deterministic validation.
- Extraction evaluation framework.
- Persistent cookbook.
- Recipe editing.
- Cost and latency observability.
- Reliable import lifecycle.

**P1 — Differentiation**

- Intelligent Cook Mode.
- Step-specific ingredient quantities.
- Source video timestamps.
- Timers.
- Serving size scaling.
- Unit conversion.
- Ingredient substitutions.
- Contextual AI cooking assistant.

**P2 — Acquisition and retention**

- Frictionless mobile capture.
- Additional supported import sources.
- Semantic cookbook search.
- Personal cooking preferences.
- Cooking history.
- Ingredient-aware recommendations.
- Shopping lists.
- Export and migration workflows.

**P3 — Expansion**

- Lightweight meal planning.
- Hands-free cooking.
- Camera-assisted troubleshooting.
- Advanced personalization.
- Household collaboration.
- Monetization integrations.

Treat P0 and P1 as the immediate product-building scope.

Design architectural extension points for P2 and P3, but do not overengineer speculative future features.

## 17. Final instructions

Start by inspecting the repository and documenting the current state.

Then perform focused competitive and technical research.

Produce a prioritized implementation plan with:

- Existing capabilities.
- Missing capabilities.
- Recommended architectural changes.
- Dependencies.
- Acceptance criteria.
- Key risks.
- Proposed validation approach.

After planning, proceed directly with P0 implementation without stopping merely to present recommendations.

Make reasonable, reversible engineering decisions autonomously.

When an implementation choice introduces meaningful recurring costs, security risks, destructive changes or major infrastructure commitments, document the trade-off and request approval when necessary.

Maintain a living implementation checklist and resume from it across sessions.

At the end of each milestone, report:

- What was implemented.
- Files and components changed.
- Tests executed and actual results.
- Screens and workflows verified.
- Measured performance.
- Measured AI costs.
- Known limitations.
- Remaining work.

Be critical of your own work.

Do not fabricate test results, benchmark results, competitor findings or implementation status.

The objective is not to maximize the number of features shipped.

The objective is to build the most trustworthy and useful path from discovering a cooking recipe to successfully cooking it.

Build Reelish accordingly.
