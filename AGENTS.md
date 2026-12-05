<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Reelish v2 work

v2 is built one part at a time from `docs/v2 instructions/` (start at `00-index.md`, track in `PROGRESS.md`).
For each part, read S1–S6, the part file, and the `architecture.md` sections named in its header.
`architecture.md` wins over S4 (master §7) where they conflict.
The owner approves every paid AI run (show the command and worst-case cost first) and every production deploy.

### Non-negotiable engineering rules (copied from `architecture.md` §20)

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

Folder layout, dependency rules and which part moves which code: `docs/architecture.md` §3–§4 (decision 0004). The rules are enforced by `npm run lint`.

The architecture should make simple things simple and complex capabilities possible.

Prioritize reliability, modularity, correctness, observability, latency, cost efficiency and long-term maintainability over architectural novelty.
