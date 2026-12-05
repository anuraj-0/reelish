# Evaluation framework

**Status:** not started. Filled in by v2 part 04 (`docs/v2 instructions/04-evaluation-framework.md`, master §10; `architecture.md` §16).

What exists today:
- [M4-EVALUATION.md](M4-EVALUATION.md): a one-time, hand-scored run of 10 real links (historical results, not automated).
- `spike/truth/*.json`: ground truth from 3 creators' written recipes.
- `tests/fixtures/live/*.json`: recorded real model outputs, replayed by `tests/live-outputs.test.ts` at $0.

Rule: no fabricated evaluation or benchmark results (`architecture.md` §20).
