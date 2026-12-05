# 04 — AI evaluation framework

> Split from `master-instruction.md`. Everything outside these quoted notes is copied word for word from the master. Quoted notes like this one were added by the split and are not part of the master.
>
> **Master sections:** §10
>
> **Priority (§16):** P0 — "Extraction evaluation framework."
>
> **Architecture (`architecture.md`, wins over S4):** §2, §8, §16 (Levels 1–3), §20
>
> **Build after (suggested, not from the master):** 03
>
> **Split note:** §10 says to build this before extensively optimizing extraction prompts, so it comes before 05.
>
> **Also follow:** the shared docs `S1`–`S6` (they apply to every part).

## 10. AI evaluation framework

Build a repeatable evaluation system before extensively optimizing extraction prompts.

Create an initial labelled dataset, eventually targeting approximately 200 recipes.

Include:

- Complete caption recipes.
- Narration-only recipes.
- On-screen text recipes.
- Silent visual demonstrations.
- Missing ingredient quantities.
- Conflicting source information.
- Multiple recipes in one post.
- Multilingual content.
- Website recipes.
- Screenshot recipes.
- Unsupported or inaccessible sources.
- Difficult measurement formats.
- Adversarial prompt injection content.

Use legally accessible content and appropriate test fixtures.

The evaluation framework should support comparison across:

- Models.
- Prompt versions.
- Extraction strategies.
- Source providers.
- Validation approaches.

Measure:

- Ingredient precision.
- Ingredient recall.
- Quantity accuracy.
- Unit accuracy.
- Instruction completeness.
- Instruction correctness.
- Evidence attribution accuracy.
- Unsupported fact rate.
- Missing information detection.
- Successful import rate.
- Latency.
- Cost.

Use deterministic comparison wherever practical.

Use semantic evaluation when exact string comparison is inappropriate.

If using LLM-as-judge, validate its performance against human-labelled examples.

Do not treat an LLM judge as unquestionable ground truth.

Store evaluation results and make regressions visible.

Build a command-line evaluation runner.

Support reproducible evaluation runs and comparison reports.

Distinguish real measured results from synthetic examples and proposed targets.

### Initial engineering targets

Treat these as goals to validate, not existing performance claims:

- At least 95% successful extraction on supported, accessible sources.
- At least 98% ingredient recall on the labelled evaluation dataset.
- Zero unsupported facts presented as verified source facts.
- Median short-video import latency below 10 seconds where feasible.
- Average extraction cost below $0.02, subject to source complexity.

Report honest trade-offs when targets conflict.
