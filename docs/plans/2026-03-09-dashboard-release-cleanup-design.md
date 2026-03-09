# Dashboard Release Cleanup Design

## Goal

Turn the current dashboard worktree into a clean, production-oriented release sequence with small understandable commits, fresh verification evidence, and incremental pushes to GitHub.

## Constraints

- The current branch is `master`.
- The approved push target is `master`.
- Commits and pushes must happen in separate batches.
- Existing plan/design docs should be preserved, but kept out of the production code commits.
- Each pushed code batch must be independently shippable.

## Recommended release shape

Use four batches:

1. Provider clinical workspace extraction
2. Shared dashboard control-tower UI and preview states
3. Mock dashboard API boundary through tRPC
4. Planning/design docs

This keeps the code history readable while avoiding a single oversized commit.

## Release mechanics

- Create a temporary local backup branch containing the current full dashboard state.
- Return to `master` and rebuild the release from that snapshot in approved batches.
- Verify each code batch before committing.
- Push each verified commit to GitHub separately.

## Verification standard

For each batch:

- Run the most relevant targeted tests first.
- Before pushing the final code batch, run the broader web verification surface:
  - lint
  - typecheck
  - full web tests
  - build
  - web runtime preflight verify mode if environment allows

## Risks

- Because pushes go directly to `master`, a bad intermediate batch would affect the default branch immediately.
- Some current files span multiple waves, so the history cleanup requires reconstructing earlier states carefully instead of staging everything at once.
