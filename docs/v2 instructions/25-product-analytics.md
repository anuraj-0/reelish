# 25 — Product analytics

> Split from `master-instruction.md`. Everything outside these quoted notes is copied word for word from the master. Quoted notes like this one were added by the split and are not part of the master.
>
> **Master sections:** §11
>
> **Priority (§16):** not listed in §16; §15 requires analytics events for every finished feature
>
> **Architecture (`architecture.md`, wins over S4):** §2, §13, §15, §20
>
> **Build after (suggested, not from the master):** 08
>
> **Split note:** Each part repeats the events from here that belong to it. Because §15 needs events in every part, a small event-logging base is worth building early (around part 08), with the funnels and metrics later.
>
> **Also follow:** the shared docs `S1`–`S6` (they apply to every part).

## 11. Product analytics

The proposed North Star Metric is:

**Weekly successfully cooked recipes per active user.**

Recipe imports are an intermediate metric, not the ultimate outcome.

Instrument the following events:

- Import started.
- Source retrieved.
- Import completed.
- Import partially completed.
- Import failed.
- Recipe viewed.
- Recipe saved.
- Recipe edited.
- Missing information resolved.
- Recipe adapted.
- Cooking session started.
- Cooking step completed.
- Timer started.
- Cooking assistant used.
- Cooking session resumed.
- Cooking session completed.
- Successful cooking outcome reported.
- Recipe cooked again.
- Recipe exported.

Create an event taxonomy with stable names and typed properties.

Track the following funnels and metrics:

- Import-to-success conversion.
- Import-to-save conversion.
- Save-to-cooking conversion.
- Percentage of saved recipes cooked within seven days.
- Cooking session completion rate.
- Self-reported cooking success.
- Repeat cooking rate.
- Weekly and monthly retention.
- Feature adoption.
- Cost per activated user.

Do not infer a successful cooking outcome merely because the user reached the final step.

Use an explicit lightweight outcome confirmation.

Do not collect unnecessary personal data.
