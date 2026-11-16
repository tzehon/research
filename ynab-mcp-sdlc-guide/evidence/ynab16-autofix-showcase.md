# Followable autofix showcase

The owner requested a fresh demonstration whose original PR, failed CI, autofix run and generated repair are connected by names and comments.

## Implementation

[PR #26](https://github.com/tzehon/ynab-mcp/pull/26) adds:

- A source-PR **Autofix started** comment linking the exact offending commit, failed CI and **watch autofix** run.
- Run titles naming the source branch and failed CI run number.
- A generated draft title identifying the source PR, with body links back to the source and both runs.
- A separate trusted **Autofix outcome** comment linking the verified repair or accurately reporting no patch/failure. Duplicate reports are suppressed.

Reporting has no model key, repository write access or candidate-code execution. Existing admission, single-attempt, patch-boundary, independent validation and no-auto-merge/deployment controls remain.

Final reviewed head: `70bafd97fc15aab5888f97be3bbfdddd581cf859`. Native code and security reviews completed without findings. Local checks: 389 full tests, 13 targeted regressions, container validation and actionlint pass. Approved snapshot independently downloaded and compared; live scope unchanged. Latest pre-merge metadata-edit CI [43803628428](https://github.com/tzehon/ynab-mcp/actions/runs/43803628428) passes. Rebase-delivered `0447542ffc4e0dad31a42de67a8ab403d22e28fc`; reviewed/delivered trees and aggregate stable patch IDs match. Implementation branch removed locally/remotely. [Main CI 43803976476](https://github.com/tzehon/ynab-mcp/actions/runs/43803976476) passes. Native Jira Development shows merged PR #26 and the three delivered commits.

## Retained demonstration

[Start at SHOWCASE PR #27](https://github.com/tzehon/ynab-mcp/pull/27), source commit `827bdf0`. The example is an invented, isolated arithmetic failure with four required assertions. Actual automatic repair and validation are pending. Its original and generated draft PRs and remote branches will remain open for inspection, as explicitly requested. No demonstration code will enter main or be deployed.

When inspection is finished, close the repair PR, close the source PR, then delete their branches without merging. This retention is a deliberate exception to normal implementation-branch cleanup.

Runtime, credentials and billing remain unchanged. Existing API usage is authorized; no new project spending limit was requested and no payment or credit setting was changed.

## Live sequence checkpoint

- [Source PR #27](https://github.com/tzehon/ynab-mcp/pull/27) at `827bdf0a31a2b4de4daf917dbd838da32da718d0`.
- [Failed CI 43804309948](https://github.com/tzehon/ynab-mcp/actions/runs/43804309948): 390 tests, 389 pass, exactly one intended arithmetic failure (`-1 !== 5`); metadata passes.
- [Automatic start comment](https://github.com/tzehon/ynab-mcp/pull/27#issuecomment-6907364453) correctly links source, exact offending commit, failed CI and [autofix 43804534734](https://github.com/tzehon/ynab-mcp/actions/runs/43804534734). Its title identifies the branch and CI #147.
- Admission passed; generation is in progress. Independent validation, publication, outcome comment and normal repair-PR CI are pending.

Native bidirectional delivery navigation verified: Jira Development lists rebased commits and merged #26; the delivered commit links its associated #26, whose issue link returns to Jira.
