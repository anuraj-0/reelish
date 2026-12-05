# 0005: Recipe representation, schema versions and migrations

- Date: 2026-12-05
- Status: proposed (accepted when the owner merges the part 03 PR)
- Part: 03 (`architecture.md` §2, §8, §12, §20; master §5.2)

## Context

Master §5.2 lists 21 conceptual entities and says they are "not a mandatory table-per-entity requirement". It asks us to choose relational and JSON representations "based on actual query patterns". It also asks for stable ingredient ids, typed and validated schemas, and explicit schema versions.

The recipe today (checked 2026-12-05):

- `lib/recipe/schema.ts`, `schemaVersion: 1`, validated by zod. It's stored as one JSON document in `recipes.data`.
- `recipes` rows are queried in only two ways: by `id` (`getStoredRecipe`, `recipeExists`) and by `video_key` + `pipeline_version` (`findRecipeIdForVideo`). Every reader loads and renders the whole recipe.
- The pipeline writes a recipe once and never updates it. User edits are an overlay in the browser (D10).
- Schema changes so far were ad-hoc `ALTER TABLE` checks in `migrate()`. There's no migration history and no way to roll back.
- Six real recipes sit in the local development database, all version 1. They average 8.3 KB of JSON; the largest is 12.4 KB. The production database was not inspected.

## Options considered

| | **One JSON document per recipe, typed by zod, plus relational tables for what is queried** | **Normalise the recipe into tables (ingredients, steps, step_ingredients, evidence)** |
|---|---|---|
| Reads today | One row, one parse | 4–5 joined queries, then rebuilt into the same object |
| Writes today | One insert, so a recipe is never half-saved | Many inserts in one transaction |
| Validation | One schema covers the whole document, including cross-references (step → ingredient, portion → step) | Foreign keys cover the references; the rules on top still need code |
| Versions (§8) | `schemaVersion` inside the document, upgraded on read | A migration for every shape change, applied to every row |
| Queries that are coming | Library lists by owner (10), filters (19), shopping lists (23): served by columns and tables next to the document | Easy SQL over ingredients |
| Cost | Ingredient-level SQL needs `json_each` or a derived table | Much more code now, for queries nobody makes yet |

Migration tooling considered: a numbered list in `lib/db` with a `schema_migrations` table (about 50 lines, no dependency), or a migration library (`umzug`, `drizzle-kit`, `knex`). A library adds a dependency and a config, and in some cases an ORM that we don't use. We have two migrations.

## Decision

1. **The recipe stays one validated JSON document.** The document is the authoritative domain record (brief §12). Data that gets queried goes in relational columns and tables next to it, added by the part that needs the query:
   - `recipes.schema_version` now;
   - an owner and saved-recipe tables in part 10;
   - cooking sessions in 12, outcomes in 21, collections in 10;
   - a derived search index in 19.
2. **Schema version 2** adds `steps[].portions: { ingredientId, quantity }[]`, so an ingredient can be divided between steps. The ingredient's own `quantity` stays the total. Everything else is unchanged.
3. **Stored recipes are upgraded on read, never rewritten.** `upgradeRecipe` validates version 1 or 2 and returns version 2. A version 1 recipe gets `portions: []`. The stored JSON is not touched, so the original is never mutated (§20).
4. **Unit kind and approximate amounts are derived, not stored.** `lib/recipe/units.ts` returns them from the quantity's own text, so they can't disagree with it. Part 14 (unit conversion) builds on it.
5. **Numbered migrations.**
   - They live in `lib/db` (`MIGRATIONS`), are recorded in `schema_migrations`, and are append-only.
   - Each has an `up` that checks before it alters (it's safe on databases from before the table existed) and a `down`.
   - Each is applied inside `BEGIN IMMEDIATE`, so the web process and the worker can start together.
   - Nothing calls `down` at runtime.
6. **No `lib/recipe` domain/infrastructure split yet.** This part adds a column and an upgrade function, not new recipe persistence. The split happens in part 10, which adds owner-scoped recipe storage (`architecture.md` §4 is updated).

How the 21 conceptual entities map onto this is in `docs/architecture.md` §5.7.

## Consequences

- Easier:
  - Adding a field is a schema version plus one pure upgrade function, tested against stored data.
  - Rollbacks are possible.
  - Per-step amounts follow the user's edits by plain arithmetic (`applyEdits`), never by a model.
- Harder:
  - SQL over ingredients needs `json_each` or a derived table. Part 19 or 23 adds one when a query needs it.
  - Every reader must go through `upgradeRecipe`. `getStoredRecipe` is the only reader of `recipes.data` today.
- Not done here:
  - The extractor doesn't produce portions yet; part 05 changes the prompt, with evals.
  - The Cook Mode display is tested with one synthetic recipe, which is served only in fixtures mode.
- Revisit if:
  - a query needs ingredient-level SQL on every request;
  - documents grow beyond about 100 KB;
  - we move to PostgreSQL (v1 D7), where `jsonb` keeps the same model.
