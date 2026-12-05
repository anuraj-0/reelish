# 18 — Recipe capture

> Split from `master-instruction.md`. Everything outside these quoted notes is copied word for word from the master. Quoted notes like this one were added by the split and are not part of the master.
>
> **Master sections:** §5.19 (Phase 5)
>
> **Priority (§16):** P2 — "Frictionless mobile capture."
>
> **Architecture (`architecture.md`, wins over S4):** §2, §14, §18 (Introduce a mobile client), §20
>
> **Build after (suggested, not from the master):** 17
>
> **Also follow:** the shared docs `S1`–`S6` (they apply to every part).

### Phase 5: Frictionless acquisition and advanced capabilities

#### 5.19 Recipe capture

Reduce the effort required to import recipes.

Evaluate and implement appropriate options:

- Mobile share-to-Reelish.
- PWA share target where supported.
- Clipboard paste.
- Browser extension.
- Batch URL import.
- YouTube playlist import using supported APIs.
- Multiple screenshot uploads.
- Import from supported recipe manager export formats.
- User-provided social media export data.

Investigate platform feasibility before implementation.

Do not pretend native sharing works on platforms where the current web application cannot support it.

If native mobile applications are needed, document the architectural implications and evaluate whether they are justified.
