# Reelish — Product Evolution & Engineering Implementation Brief

This folder splits `master-instruction.md` into parts that can each be built and tested on their own.
The master is unchanged. Every line of it appears word for word in at least one of the files below.
Quoted notes at the top of each file (`> ...`) were added by the split and are not part of the master.

## How to use

- Build one numbered part at a time, in order.
- The shared docs `S1`–`S6` apply to every part. Read them with each part.
- Each part ends with the test lines from master §13 and the analytics events from master §11 that belong to it.
- "Build after" is a suggested order. It is not from the master.

## Shared docs (apply to every part)

| File | Master sections |
|---|---|
| S1-role-vision-and-priorities.md | §1 Role, §2 Vision, §5 intro, §16 Priorities, §17 Final instructions |
| S2-implementation-approach-and-done.md | §14 Implementation approach, §15 Definition of done |
| S3-ux-and-design.md | §6 UX and design |
| S4-engineering-architecture.md | §7 Engineering architecture |
| S5-security-and-privacy.md | §8 Security and privacy |
| S6-testing-strategy.md | §13 Testing strategy |

## Parts

| # | Part | Master section | Priority (§16) | Build after |
|---|---|---|---|---|
| 01 | Discovery and current state | §3 | not listed; §17 starts here | — |
| 02 | Competitive and technical research | §4 | not listed; §17 second | 01 |
| 03 | Recipe data model | §5.2 | P0 | 01 |
| 04 | Evaluation framework | §10 | P0 | 03 |
| 05 | Evidence-backed extraction | §5.1 | P0 | 03, 04 |
| 06 | Handling incomplete recipes | §5.1 | P0 | 05 |
| 07 | Validation engine | §5.1 | P0 | 05 |
| 08 | Import lifecycle | §5.1 | P0 | 05 |
| 09 | Observability and cost | §9 | P0 | 08 |
| 10 | Recipe library (cookbook) | §5.3 | P0 | 03, 08 |
| 11 | Recipe detail | §5.4 | not listed on its own | 10 |
| 12 | Cook Mode | §5.6 | P1 | 03, 11 |
| 13 | Serving size scaling | §5.10 | P1 | 03, 11 |
| 14 | Unit conversion | §5.11 | P1 | 03, 11 |
| 15 | Ingredient substitutions | §5.12 | P1 | 13, 14 |
| 16 | Cooking assistant and safety | §5.7 | P1 | 12, 15 |
| 17 | Additional import sources | §5.1 | P2 | 05, 08 |
| 18 | Recipe capture | §5.19 | P2 | 17 |
| 19 | Semantic search | §5.15 | P2 | 10 |
| 20 | Personal cooking profile | §5.14 | P2 | 10 |
| 21 | Cooking session completion | §5.9 | not listed on its own | 12 |
| 22 | Ingredient-aware recommendations | §5.16 | P2 | 10, 20 |
| 23 | Shopping lists | §5.17 | P2 | 13, 14 |
| 24 | Recipe portability and export | §5.5 | P2 | 10 |
| 25 | Product analytics | §11 | not listed | 08 |
| 26 | Equipment adaptation | §5.13 | not listed on its own | 15 |
| 27 | Meal planning | §5.18 | P3 | 23 |
| 28 | Hands-free cooking | §5.8 | P3 | 12 |
| 29 | Camera-assisted cooking | §5.20 | P3 | 16 |
| 30 | Monetization readiness | §12 | P3 | 09 |

## Architecture (`architecture.md`)

- `architecture.md` wins over S4 (master §7) where they conflict. Decided 2026-12-05.
- Its §20 rules are copied into `AGENTS.md`, so every session follows them.
- Each part's header lists the sections of `architecture.md` that apply to it. §2 and §20 apply to every part.
- §1 (framework research), §3–§4 (AI terms, folder layout) and §19 (diagrams) are foundation steps F1–F3 in `PROGRESS.md`. They run after parts 01 and 02.
- §18 (extensibility checks) runs at each checkpoint in `PROGRESS.md`.
- Progress, approvals and the steps for each part are in `PROGRESS.md`.

## Places where the master disagrees with itself

- §5.1 puts new sources (TikTok, websites, screenshots, pasted text, uploads) in Phase 1, but §16 makes them P2. Here they are part 17.
- §5.5 puts export in Phase 1, but §16 makes it P2. Here it is part 24.
- §15 requires analytics events for every finished feature, but §16 never schedules analytics. Part 25 suggests a small event-logging base early.
- §16 P3 lists "Advanced personalization." and "Household collaboration.", but the master has no section describing either, so there is no part for them.
- §17 says to go straight into P0 without stopping. Your standing rule is that you approve each paid AI experiment first, and §17 itself says to ask for approval on recurring costs.
