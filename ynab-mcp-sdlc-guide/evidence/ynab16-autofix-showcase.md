# Followable autofix showcase

Start with the [walkthrough comment on source PR #27](https://github.com/tzehon/ynab-mcp/pull/27#issuecomment-6907481389). The owner subsequently requested a durable archive: both demonstration PRs are now closed without merging; remote branches and named tags remain for inspection. See [archive/repeatable command PR #29](https://github.com/tzehon/ynab-mcp/pull/29). Never merge this demonstration into main.

## Click through the actual flow

1. [Source PR #27 — SHOWCASE: broken addition triggers autofix](https://github.com/tzehon/ynab-mcp/pull/27) introduces an isolated, invented arithmetic bug at `827bdf0a31a2b4de4daf917dbd838da32da718d0`. Its description explains the expected behavior and four original assertions.
2. [Failing CI #147](https://github.com/tzehon/ynab-mcp/actions/runs/43804309948): 390 tests, 389 pass, exactly one intended failure (`-1 !== 5`); metadata passes.
3. The bot's [Autofix started comment](https://github.com/tzehon/ynab-mcp/pull/27#issuecomment-6907364453) links the source PR, exact offending commit, failing CI and **watch autofix**.
4. [Autofix · YNAB-16-showcase-addition · CI #147](https://github.com/tzehon/ynab-mcp/actions/runs/43804534734) passed all five jobs: admit → generate → validate → publish → report. Real Codex generation proposed a one-line source correction; independent validation passed all 390 tests and container checks before publication.
5. The bot's [Autofix outcome comment](https://github.com/tzehon/ynab-mcp/pull/27#issuecomment-6907440861) links [draft repair #28 — Autofix for #27: validated repair](https://github.com/tzehon/ynab-mcp/pull/28). Its body links back to the source and both runs.
6. Open #28's **Files changed**: only `return left - right` becomes `return left + right`. All four original assertions are unchanged. Repair head `629510c54fbd88ef05b883a7e0772d64273c9309` targets the source feature branch, not main.
7. [Normal repair-PR CI](https://github.com/tzehon/ynab-mcp/actions/runs/43805071586) passed both jobs after maintainer approval of the bot-created workflow run. Workflow approval is separate from approving or merging the repair.

The automatic comments, recognizable run/PR names and return links were verified in the browser, including source → run and source outcome → generated repair navigation. Both PR pages were left open in Chrome. The source remains red because the repair is deliberately unmerged.

## Permanent implementation and verification

[Implementation PR #26](https://github.com/tzehon/ynab-mcp/pull/26) adds linked start/outcome comments, source-specific run and draft names, and isolated truthful outcome reporting. Reporting verifies the associated bot draft before linking success; no-patch/failure outcomes are explicit and duplicate reports suppressed. Reporting has no model key, contents-write permission or candidate execution. Existing admission, single-attempt, source/test-only patch, independent validation and no-auto-merge/deployment controls remain.

- Final reviewed head `70bafd97fc15aab5888f97be3bbfdddd581cf859`: native [code](https://github.com/tzehon/ynab-mcp/pull/26#issuecomment-6907219789) and [security](https://github.com/tzehon/ynab-mcp/pull/26#issuecomment-6907234478) reviews completed without findings.
- 389 full tests, 13 targeted regressions, container checks and actionlint passed. Synthetic coverage includes truthful outcomes, duplicate suppression, fixed-origin links and rejection of mismatched publication evidence.
- Approved snapshot independently downloaded and compared; live scope unchanged before merge.
- [Latest pre-merge metadata CI](https://github.com/tzehon/ynab-mcp/actions/runs/43803628428) and [main CI](https://github.com/tzehon/ynab-mcp/actions/runs/43803976476) passed.
- Rebase-delivered commits `5e72dca`, `a4773e1`, `0447542ffc4e0dad31a42de67a8ab403d22e28fc`; reviewed/delivered trees and aggregate stable patch IDs match. Implementation branch deleted locally/remotely.
- Native bidirectional Jira navigation verified: Development lists all rebased commits and merged #26; delivered commit → associated #26 → Jira issue.
- Completed acceptance evidence was published on #26. Its [final evidence-edit CI](https://github.com/tzehon/ynab-mcp/actions/runs/43805387053) passed both metadata and the full verification rerun.
- Jira Done independently verified with category done, Resolution Done and populated completion date. Complete project consistency audit returned no issues and no remaining page.

## Retention and later cleanup

Retained remote branches:

- `YNAB-16-showcase-addition`
- `YNAB-16-autofix-827bdf0a31a2b4de4daf917dbd838da32da718d0`

Under the updated owner instruction, repair #28 and source #27 were closed without merging; both remote branches are retained. Tags `demo/autofix-2026-11-16-broken` and `demo/autofix-2026-11-16-repaired` preserve the original commits. Do not delete or move these reference artifacts. The local checkout is clean main.

All demo data is invented. No demo code entered main or was deployed. Runtime, credentials and billing are unchanged; existing API usage was authorized, no new project spending limit requested, and no payment, credit purchase or autorecharge setting changed. The separately recorded hosted qualification gap remains unchanged.
