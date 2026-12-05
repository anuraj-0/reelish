# 01 — Discovery and current state

> Split from `master-instruction.md`. Everything outside these quoted notes is copied word for word from the master. Quoted notes like this one were added by the split and are not part of the master.
>
> **Master sections:** §3
>
> **Priority (§16):** not listed in §16; §17 says to start here
>
> **Architecture (`architecture.md`, wins over S4):** §2, §20 (read only; the architecture foundation steps F1–F3 in `PROGRESS.md` come after parts 01 and 02)
>
> **Also follow:** the shared docs `S1`–`S6` (they apply to every part).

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
