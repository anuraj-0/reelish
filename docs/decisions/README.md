# Decision records

One file per decision, named `NNNN-short-title.md` (e.g. `0001-model-gateway.md`). Records start with foundation step F1.
v1 decisions D1–D10 are in [../PLAN.md](../PLAN.md) §6 and are not repeated here.

## Format

```
# NNNN: Title

- Date: YYYY-MM-DD
- Status: proposed | accepted | superseded by NNNN
- Part: v2 part or step (e.g. F1, 05)

## Context
The problem and the constraints.

## Options considered
Each option with its pros, cons and evidence (sources, measurements).

## Decision
What we chose and why. Why the others were rejected.

## Consequences
Cost, risk and what becomes easier or harder. What would make us revisit it.
```

## Index

| # | Title | Status | Part |
|---|---|---|---|
| [0001](0001-model-and-agent-layer.md) | Model and agent layer: Vercel AI SDK + OpenRouter provider behind our own gateway | accepted | F1 |
| [0002](0002-workflow-orchestration.md) | Workflow orchestration: keep and harden the SQLite jobs worker | accepted | F1 |
| [0003](0003-observability-and-evals.md) | Observability and evals: our own tables (OTel-compatible), Vitest eval runner | accepted | F1 |
| [0004](0004-repository-layout.md) | Repository layout: adapt the brief's structure onto `lib/`, move code part by part, enforce with ESLint | accepted | F2 |
| [0005](0005-recipe-representation.md) | Recipe representation: one validated JSON document, schema versions upgraded on read, numbered migrations | proposed | 03 |
