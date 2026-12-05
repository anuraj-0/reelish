# 17 — Additional import sources

> Split from `master-instruction.md`. Everything outside these quoted notes is copied word for word from the master. Quoted notes like this one were added by the split and are not part of the master.
>
> **Master sections:** §5.1 (first list)
>
> **Priority (§16):** P2 — "Additional supported import sources."
>
> **Architecture (`architecture.md`, wins over S4):** §2, §5 (Recipe extraction), §18 (Add a new recipe source), §20
>
> **Build after (suggested, not from the master):** 05, 08
>
> **Split note:** §5.1 lists these in Phase 1, but §16 puts additional sources in P2. The lines on adapters and access restrictions are repeated from parts 05 and 08 because they apply to each new source.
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

Do not force all source types through the same processing path.

Implement source-specific adapters behind standardized interfaces.

Distinguish between unsupported, private, deleted, temporarily unavailable and malformed sources.

Never bypass platform access restrictions or private content protections.

## Tests for this part (from §13)

### Integration tests

- Source adapters.

### End-to-end tests

- Importing a supported recipe.

Include error paths, mobile layouts, authentication boundaries and accessibility checks.
