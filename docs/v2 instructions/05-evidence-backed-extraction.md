# 05 — Evidence-backed extraction and provenance

> Split from `master-instruction.md`. Everything outside these quoted notes is copied word for word from the master. Quoted notes like this one were added by the split and are not part of the master.
>
> **Master sections:** §5.1 (intro, pipeline, Evidence and provenance)
>
> **Priority (§16):** P0 — "Improve the existing extraction pipeline." and "Evidence-backed structured recipes."
>
> **Architecture (`architecture.md`, wins over S4):** §2, §3, §5 (Recipe extraction), §7, §8, §11 (untrusted content), §15, §20
>
> **Build after (suggested, not from the master):** 03, 04
>
> **Split note:** Instagram Reels and YouTube are the sources the app already has. The other sources in the first list are "Additional supported import sources" (P2) and are built in part 17.
>
> **Also follow:** the shared docs `S1`–`S6` (they apply to every part).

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

## Tests for this part (from §13)

### Unit tests

- Evidence reconciliation rules.

### Integration tests

- Source adapters.
- Model gateway.

### End-to-end tests

- Importing a supported recipe.

Include error paths, mobile layouts, authentication boundaries and accessibility checks.
