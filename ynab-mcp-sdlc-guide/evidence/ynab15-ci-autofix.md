# YNAB-15: qualified CI repair proposals

Verified 16 November 2026. Autofix is active; the running MCP service is unchanged.

## Delivery and actual proof

- [Implementation PR #22](https://github.com/tzehon/ynab-mcp/pull/22): reviewed `d034467`, rebase-delivered `fbaaadbb`.
- [Reproduction correction #24](https://github.com/tzehon/ynab-mcp/pull/24): reviewed `0e69afb`, rebase-delivered `78f4c0d`.
- Both exact-head native code/security reviews, required CI, tree/patch equivalence, native Jira navigation and cleanup passed. Delivered-main CI and final metadata-edit CI passed, including immutable-head recovery after branch deletion.
- The first actual model run safely produced no patch when protected subprocess operations prevented reliable reproduction. The reviewed correction permits existing targeted tests in-process without relaxing assertions, permissions or independent validation.
- [Actual successful run](https://github.com/tzehon/ynab-mcp/actions/runs/43801440667) reproduced the invented addition assertion, changed only subtraction to addition, rebuilt/retested, and retained all four assertions. Independent validation passed 386 tests and the container gate; a separate publisher created draft [repair #25](https://github.com/tzehon/ynab-mcp/pull/25) targeting [source proof #23](https://github.com/tzehon/ynab-mcp/pull/23). Acceptance metadata remained pending, with original approval references retained.
- [Duplicate-source run](https://github.com/tzehon/ynab-mcp/actions/runs/43800967695) skipped generation before another model call. Normal bot-created PR checks passed after the observed workflow-approval step. Both disposable PRs were closed without merge and their branches removed; no test fixture entered main.
- The two actual model attempts reported 69,632 tokens total. This is CLI-reported usage, not an exact billing amount. Owner chose no new project spending limit; existing billing, payment and recharge settings were not changed.
- Independent Jira status/resolution/completion-date read-back and the complete consistency audit passed. The separate historical hosted qualification gap remains recorded in PROGRESS.md.

## What happens on the next failure

An eligible current owner-authored same-repository issue PR targeting main gets at most one attempt per source commit when application checks fail and metadata passes. A protected model job proposes a bounded source/test patch. A separate runner must pass full tests and container checks before a draft repair PR is created against the original feature branch. It never approves, merges or deploys; review every patch and complete normal CI/native review before integration. Not every failure is repairable.

The key remains in 1Password and the GitHub Actions secret `OPENAI_API_KEY`; never paste the value into chat or source. Repository variables are `CODEX_AUTOFIX_ENABLED=true` and `CODEX_AUTOFIX_MODEL=gpt-6.1-sol`. The owner explicitly approved GitHub's combined Actions PR creation/review-approval setting; workflow defaults remain read-only and no step approves reviews.

To stop, set `CODEX_AUTOFIX_ENABLED=false` and cancel any active autofix runs. Changing the variable alone does not cancel a running attempt. The one-attempt and timeout controls are not monetary caps.

Follow the current [application operating instructions](https://github.com/tzehon/ynab-mcp/blob/main/docs/ci-autofix.md) for setup, eligibility, review and recovery. Bot-created PR CI can require **Approve workflows to run** before normal checks start.
