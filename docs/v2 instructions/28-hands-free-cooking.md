# 28 — Hands-free cooking

> Split from `master-instruction.md`. Everything outside these quoted notes is copied word for word from the master. Quoted notes like this one were added by the split and are not part of the master.
>
> **Master sections:** §5.8 (Phase 2)
>
> **Priority (§16):** P3 — "Hands-free cooking."
>
> **Architecture (`architecture.md`, wins over S4):** §2, §9 (cooking tools), §20
>
> **Build after (suggested, not from the master):** 12
>
> **Also follow:** the shared docs `S1`–`S6` (they apply to every part).

### Phase 2: Intelligent cooking experience

#### 5.8 Hands-free cooking

Introduce hands-free interactions where supported:

- Next step.
- Previous step.
- Repeat instruction.
- Start timer.
- How much of an ingredient?
- Read the current step.
- Pause or resume guidance.

Evaluate browser and device support before implementation.

Do not build unreliable background listening or always-on microphone functionality.

Request microphone permissions transparently.

Provide graceful fallbacks to touch controls.
