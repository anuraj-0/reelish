# S2 — Implementation approach and definition of done

> Split from `master-instruction.md`. Everything outside these quoted notes is copied word for word from the master. Quoted notes like this one were added by the split and are not part of the master.
>
> **Master sections:** §14, §15
>
> **Priority (§16):** applies to all parts

## 14. Implementation approach

Execute incrementally.

For each implementation milestone:

1. Understand the existing implementation.
2. Define the user problem and acceptance criteria.
3. Research applicable best practices.
4. Identify affected components and architectural implications.
5. Implement the smallest complete vertical slice.
6. Add or update database migrations.
7. Add automated tests.
8. Run linting, type checking and builds.
9. Verify functionality in the actual application.
10. Inspect responsive layouts.
11. Measure relevant performance and costs.
12. Fix discovered regressions.
13. Update documentation.

Prefer complete vertical product slices over building large amounts of infrastructure that have no usable frontend.

Do not leave features as disconnected mockups.

Do not create buttons or interfaces that appear functional but have no implementation.

Use feature flags for incomplete or experimental functionality.

Do not expose unfinished functionality to users.

Preserve backward compatibility where appropriate.

Do not delete existing working functionality without justification.

Use reversible migrations where feasible.

Do not perform destructive production operations or deploy to production without explicit approval.

## 15. Definition of done

A feature is complete only when:

- The intended user workflow works end-to-end.
- Frontend and backend are integrated.
- Data persists correctly.
- Loading, empty, success and error states are implemented.
- Authorization and privacy requirements are satisfied.
- Mobile and desktop layouts are verified.
- Relevant tests pass.
- Analytics events are implemented.
- AI costs and performance are observable.
- Documentation is updated.
- No critical regressions are introduced.
- The implementation meets the acceptance criteria.

Do not declare success based solely on generated code, successful compilation or screenshots.
