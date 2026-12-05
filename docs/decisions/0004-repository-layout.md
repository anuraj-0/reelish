# 0004: Repository layout and dependency rules

- Date: 2026-12-05
- Status: proposed (accepted when the owner merges the F2 PR)
- Part: F2 (`architecture.md` §2–§4)

## Context

`architecture.md` §4 gives a conceptual structure (`src/modules/*`, `src/ai/*`, `src/infrastructure/*`, `src/shared/*`, `workers/`, `evals/`). It says to "adapt" it to the existing repository and "not restructure working code merely to match folder names". It also asks for no circular dependencies, domain modules free of provider SDKs and frontend frameworks, and automated enforcement "where practical".

Today (checked 2026-12-05):

- About 4,000 lines under `lib/`, already split by concern (`recipe`, `jobs`, `pipeline`, `llm`, `sources`, `db`).
- `app/`, `components/`, `hooks/` and `worker/` are at the root; there is no `src/`.
- `eslint` with `import/no-cycle` found 0 cycles across `lib`, `worker`, `app`, `components` and `hooks`.
- `lib/recipe` imports nothing outside itself.

## Options considered

| | **Move to `src/` now** | **Adapt the structure onto `lib/`, move code part by part** | **Change nothing** |
|---|---|---|---|
| Effort now | Every import path (205 `@/lib` imports across `lib`, `app`, `components`, `hooks`, `worker` and `tests`) plus `tsconfig`, Vitest, Playwright, ESLint and the release script | One lint config change and a document | None |
| Risk | High: a big-bang move across a working app, with no behaviour gained | Low: each move happens in a part that already changes and tests that code | Rules stay unwritten and unenforced |
| Meets §4 | Folder names match; "don't restructure merely to match folder names" is broken | ✅ the same boundaries, enforced by lint | ❌ no enforcement |

Enforcement tools considered:

- **ESLint `import/no-cycle` and `no-restricted-imports`.** Already installed through `eslint-config-next`; runs in `npm run lint`.
- **dependency-cruiser.** A new dev dependency with its own config. Stronger graph rules, but nothing we need yet.
- **eslint-plugin-boundaries.** A new plugin, built around element types. Useful once there are many modules.

## Decision

1. **Keep `lib/` as the source root** and map each §4 area onto it (`docs/architecture.md` §3). For example, `modules/recipes` is `lib/recipe` and `ai/models/gateway` becomes `lib/ai/gateway`. `worker/` and `tests/` keep their names; `evals/` is added at the root in part 04.
2. **Inner layers only when needed.** A module gets `domain/`, `application/`, `infrastructure/` or `contracts/` subfolders once it has more than one kind of code. No empty folders and no generic base classes.
3. **The import workflow stays in the imports module**, not `ai/workflows/`. Its job state is the source of truth (decision 0002) and most of its stages aren't AI. Only reasoning-heavy workflows (recipe adaptation, part 15) go under `lib/ai/workflows/`.
4. **Move a file only in the part that already changes it.** The table in `docs/architecture.md` §4 assigns each move to a part.
5. **Enforce with ESLint**, no new dependency. The rules:
   - `import/no-cycle` on `lib`, `worker` and `proxy.ts`.
   - `no-restricted-imports`: provider SDKs only in the gateway.
   - UI and routes never import the gateway.
   - Domain code imports no framework, UI, AI, database, jobs or provider adapter.

   Each rule was shown to fail on a deliberate violation, and today's code passes them all.

### Why the others were rejected

- **Move to `src/` now:** the cost and risk of a big-bang move for no behaviour change. The brief itself warns against it.
- **Change nothing:** the dependency rules in §4 and `AGENTS.md` would depend on reviewers remembering them.
- **dependency-cruiser / eslint-plugin-boundaries:** a new dependency for rules the existing plugin already expresses. Revisit if the `no-restricted-imports` blocks grow hard to read (more than about 10 modules).

## Consequences

- Folder names differ from the brief. `docs/architecture.md` §3 is the map between the two.
- Lint takes about 2–5 s longer locally (5 s → 7–10 s) because of `import/no-cycle`.
- Each part that adds a module also adds its domain folder to the lint rule.

**Revisit if:** the app gets a second deployable (for example a mobile client's API, brief §18), at which point a `src/` or workspace split may pay for itself; or lint time becomes a problem.
