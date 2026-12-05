# 12 — Intelligent Cook Mode

> Split from `master-instruction.md`. Everything outside these quoted notes is copied word for word from the master. Quoted notes like this one were added by the split and are not part of the master.
>
> **Master sections:** §5.6 (Phase 2)
>
> **Priority (§16):** P1 — "Intelligent Cook Mode.", "Step-specific ingredient quantities.", "Source video timestamps.", "Timers."
>
> **Architecture (`architecture.md`, wins over S4):** §2, §3 (Domain service: timers, cooking session), §6, §13, §20
>
> **Build after (suggested, not from the master):** 03, 11
>
> **Also follow:** the shared docs `S1`–`S6` (they apply to every part).

### Phase 2: Intelligent cooking experience

#### 5.6 Intelligent Cook Mode

This is a core differentiation feature, not a secondary recipe viewer.

Design Cook Mode specifically for people actively cooking.

Requirements:

- One clear cooking step at a time.
- Large, readable text.
- Minimal distractions.
- Large touch targets.
- Clear progress indication.
- Previous and next step navigation.
- Screen wake lock where supported.
- Ingredients and quantities required for the current step.
- Equipment required for the current step.
- Preparation instructions where relevant.
- Step-specific timers.
- Multiple concurrent timers where needed.
- Pause and resume.
- Persisted cooking progress.
- Accessible controls.
- Offline resilience where practical.

Associate each step with the relevant original creator video timestamp when sufficient evidence is available.

Allow users to revisit the relevant part of the source video rather than searching through the entire video.

Use original source frames or embedded playback only where platform rules and permissions allow.

Clearly distinguish illustrative imagery from original source imagery.

Never fabricate a timestamp and present it as verified.

## Tests for this part (from §13)

### Integration tests

- Cooking session persistence.

### End-to-end tests

- Starting Cook Mode.
- Moving between steps.
- Starting and managing timers.
- Resuming a cooking session.

Include error paths, mobile layouts, authentication boundaries and accessibility checks.

## Analytics events for this part (from §11)

- Cooking session started.
- Cooking step completed.
- Timer started.
- Cooking session resumed.
