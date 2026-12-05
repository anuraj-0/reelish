# S3 — UX and design principles

> Split from `master-instruction.md`. Everything outside these quoted notes is copied word for word from the master. Quoted notes like this one were added by the split and are not part of the master.
>
> **Master sections:** §6
>
> **Priority (§16):** applies to all parts

## 6. UX and design principles

Preserve and evolve Reelish's existing visual identity.

The application should feel like a thoughtfully designed consumer cooking product, not a generic AI dashboard.

Design principles:

- Mobile-first.
- Excellent typography.
- Strong visual hierarchy.
- Generous but purposeful spacing.
- Clear primary actions.
- Minimal cognitive load.
- App-like interactions.
- Fast perceived performance.
- Meaningful empty states.
- Accessible contrast.
- Consistent components.
- Responsive layouts.
- Progressive disclosure.
- Helpful error recovery.

Avoid:

- Excessive cards.
- Excessive gradients.
- Decorative AI badges.
- Unnecessary dashboard widgets.
- Dense technical metadata.
- Generic chatbot interfaces everywhere.
- Excessive modal dialogs.
- Unnecessary onboarding steps.
- Layout shifts.
- Excessive animation.
- Cluttered navigation.

The user should be able to import their first recipe without completing an elaborate signup or onboarding flow.

Evaluate whether authentication should occur when the user attempts to save their first recipe rather than before they experience the core value.

Ensure every screen has a clear primary purpose.

Suggested primary navigation:

- Home / Import
- Cookbook
- Meal Plan, once implemented
- Profile

Cook Mode should be a dedicated, distraction-free experience.

Review the actual application in a browser during implementation.

Test representative mobile, tablet and desktop viewport sizes.

Use Playwright or equivalent browser automation for end-to-end tests and visual verification.

Do not consider a UI feature complete merely because it compiles.
