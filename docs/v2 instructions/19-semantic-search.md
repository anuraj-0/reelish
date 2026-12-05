# 19 — Semantic recipe search

> Split from `master-instruction.md`. Everything outside these quoted notes is copied word for word from the master. Quoted notes like this one were added by the split and are not part of the master.
>
> **Master sections:** §5.15 (Phase 4)
>
> **Priority (§16):** P2 — "Semantic cookbook search."
>
> **Architecture (`architecture.md`, wins over S4):** §2, §5 (Recipe search), §12 (Semantic retrieval index), §18 (Replace the search implementation), §20
>
> **Build after (suggested, not from the master):** 10
>
> **Also follow:** the shared docs `S1`–`S6` (they apply to every part).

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

## Tests for this part (from §13)

### Integration tests

- Search.

### End-to-end tests

- Finding a saved recipe.

Include error paths, mobile layouts, authentication boundaries and accessibility checks.
