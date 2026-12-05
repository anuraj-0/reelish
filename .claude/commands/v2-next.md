---
description: Review and merge the open Reelish v2 PR, then start the next part in plan mode
argument-hint: "[part id, e.g. F2 or 03 — default: next ⬜ row in PROGRESS.md]"
---

Continue the Reelish v2 build. The owner asked for this, so you may merge the open v2 PR yourself after reviewing it.

## Environment

- Node and npm: run `export PATH="$HOME/.nvm/versions/node/v22.23.5/bin:$PATH"` before any npm command.
- GitHub CLI: `/opt/homebrew/bin/gh`.
- Leave the untracked `.vscode/` and `test.py` alone.

## 1. Review and merge the open PR

1. Run `gh pr list --state open`. If no PR is open on a `v2/*` branch, skip to step 2.
2. Read the PR (`gh pr view <n>`, `gh pr diff <n>`) and review it:
   - Does it match its part file and the PROGRESS row's required output?
   - Are its sources real and its numbers measured, with nothing fabricated?
   - Does it follow the `architecture.md` §20 rules in `AGENTS.md`?
   - Are there unrelated changes, secrets or personal details?
   - If it changes code, run `npm run check` and `npm run test:e2e` on its branch.
3. If you find real problems, fix them on the PR branch, push, and say what you changed. Stop and ask the owner if a problem needs their decision.
4. Squash-merge and delete the branch: `gh pr merge <n> --squash --delete-branch`. Then `git checkout main && git pull`.

## 2. Start the next part

1. Pick the part:
   - If one is given here, use it: $ARGUMENTS
   - Otherwise take the first ⬜ row in `docs/v2 instructions/PROGRESS.md`. Rows F2 and F3 come before part 03.
2. Read these first:
   - `docs/v2 instructions/00-index.md` and `PROGRESS.md`
   - S1–S6
   - the part's file
   - the `architecture.md` sections named in the part's header (or in the PROGRESS row for F2/F3)
   - any earlier outputs it builds on (`docs/current-state.md`, `docs/competitive-research.md`, `docs/decisions/*`)
3. Enter plan mode. The plan must state:
   - the acceptance criteria;
   - the files to change;
   - the `architecture.md` sections that apply;
   - the worst-case AI cost.
   Wait for the owner's approval.
4. After approval, follow "Steps for each part" in `PROGRESS.md`:
   1. Branch `v2/NN-name`.
   2. Research only what the part needs; add decision records.
   3. Build the smallest vertical slice.
   4. Run the tests, and the evals if the part touches AI.
   5. Check master §15 and architecture §20.
   6. Report in the master §17 format.
   7. Update `PROGRESS.md` (the row plus a decision-log line for the merge and the plan approval) and the docs.
   8. Commit and open a PR. Do not merge your own new PR: the owner reviews it.

## Standing rules

- The owner approves every paid AI run (show the command and worst-case cost first) and every production deploy.
- Never commit secrets. Keep the owner's personal details out of external requests.
- `architecture.md` wins over S4.
- Don't restructure working code just to match folder names.
- End with a short simple-words summary.
