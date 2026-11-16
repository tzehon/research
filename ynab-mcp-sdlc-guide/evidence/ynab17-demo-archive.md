# Archived autofix demonstration and repeatable command

Permanent [archive and command guide](https://github.com/tzehon/ynab-mcp/tree/main/docs/demos/autofix-2026-11-16), delivered through [PR #29](https://github.com/tzehon/ynab-mcp/pull/29).

The original source #27 and generated repair #28 were closed without merging, in repair-first order. Both remote branches remain at their exact original heads. Annotated tags `demo/autofix-2026-11-16-broken` and `demo/autofix-2026-11-16-repaired` were verified remotely at `827bdf0a31a2b4de4daf917dbd838da32da718d0` and `629510c54fbd88ef05b883a7e0772d64273c9309` respectively. Closure comments link the immutable archive, superseding earlier open/deletion instructions.

Archive includes actual source/repair patches, selected bot comments, complete fetched run/job summaries, selected timestamped failure/passing-validation log lines and an actual original outcome screenshot. Environment listings, raw model traces and private Jira metadata are omitted. Hashes verify from both working and committed bytes. Historical PR snapshots truthfully capture the original open state; the guide records later closure. The archive does not depend on Actions retention.

## Use it

```sh
npm run demo:autofix -- --approval-pr 29
npm run demo:autofix -- --approval-pr 29 --publish
```

The first command makes read-only checks. The second deliberately creates a fresh invented failure and starts CI/API use under existing settings. It uses owner authentication, this merged approved demo PR, current main and a unique branch/commit. It never mutates the checkout, merges, deploys or retries automatically. Metadata is reset to pending; the operator must confirm the approval still applies. Fresh demo pairs are disposable; preserve the original archived tags/branches.

## Verification

Reviewed head `a2517abaebddf1557129e2fde7728e8cec4ad69a` rebase-delivered as `b9a7c6e36b183983911b1af364951e13eec6714a`, equal trees and aggregate patches. Final-head native code/security reviews without findings; all 396 tests, seven command boundary tests, container/actionlint and latest pre-merge CI [43821286070](https://github.com/tzehon/ynab-mcp/actions/runs/43821286070) pass. Implementation branch removed locally/remotely. Approved snapshot independently downloaded/compared and unchanged live scope verified before publication/merge.

Actual delivered read-only preview succeeds without checkout changes. Main CI [43821688922](https://github.com/tzehon/ynab-mcp/actions/runs/43821688922) and native delivered links both ways pass. Actual `--publish` created [PR #30](https://github.com/tzehon/ynab-mcp/pull/30) at `bc24acd9a2cad88d631c413d3d1e74ef3e032099` on a fresh unique branch without checkout mutation; failure/automatic repair qualification is running. No runtime deployment, new key, payment or billing change.
