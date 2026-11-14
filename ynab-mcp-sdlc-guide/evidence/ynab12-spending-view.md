# YNAB-12 — reconciled chart presentation

## Current state

[PR #18](https://github.com/tzehon/ynab-mcp/pull/18) was reviewed at
`5bac1b81b3312679277e20e08fb805fd72cde5e9`, rebase-delivered through
`e3961b707ca776c8d5c865555e2a57e9bf2c4722`, and deployed successfully. Jira owns approved intent, Spec/AC and
Plan. The saved snapshot was independently downloaded and compared byte-for-byte
before implementation; live fields were rechecked before publication.

Seven tools and all financial aggregation/provider/auth limits remain unchanged.
The existing analysis tool advertises an authenticated static standard MCP App.
It verifies bounded schema, request/period identity, evidence digest and exact
shared presentation, then displays the original server SVG and canonical answer.
An accessible table exposes the same exact values and full labels. It performs
no replacement spending calculations. New requests, cancellation, errors and
teardown clear previous amounts; stale async completions cannot restore them.
The view has no external assets/network, persistence, telemetry or permissions.

The separate local Claude Code exporter binds selected-plan listing and successful
analysis tool IDs/results from official stream-json capture. It reads a bounded
private regular file and creates a new protected offline preview. No model,
provider or credential access occurs. Paths/captures stay private.

## Observed evidence

| Check | Outcome |
| --- | --- |
| Final local full check | 362 tests pass; typecheck/lint/build pass |
| Required mode/container checks | Fixture and integrated start/dev, hosted smoke, OrbStack container pass |
| Actual Code capture correspondence | Original six-month canonical answer and charts validate exactly; independently reconciled evidence remains private |
| Code preview visual observation | Owner explicitly confirmed all three charts display and scroll correctly |
| Synthetic browser bridge | Initialized; keyboard chart selection, non-parent rejection, altered SVG rejection and clear-on-input/error/cancel/teardown pass |
| Narrow layout | Full inert labels and exact values visible in expandable accessible table at 390px; original charts remain scrollable |
| Request edge case | Impossible comparison on a single-month capture failed a new regression before the fix and passes after |
| Native code review | Corrected head complete, no findings |
| Native security review / final CI | Final-head receipt explicitly reports no issues; final PR and delivered-main CI pass |
| Rebase delivery | Both patch IDs/final tree equal reviewed source; native Jira links verified; feature branches removed |
| Deployment | Exact delivered source succeeds; previous instance removed; 22 configuration/credential hashes unchanged; bounded sensitive-value log scan clean |
| Actual hosted report | Complete six-month result and all financial facts match private baseline; unselected test identifier denied |
| ChatGPT web / Codex desktop charts | Metadata refresh invoked; existing web conversation still shows text only. Fresh-context and Desktop checks pending |
| Claude web / native Desktop charts | Pending actual view or supported private-preview verification |

The Code visual check is owner-observed. Browser automation rejected the local
file URL; no alternate serving or tunnelling workaround was used. Synthetic
loopback UI tests contain invented data only and do not count as live-client
visual acceptance. Code's earlier subscription session limit is not bypassed;
its preview labels the existing capture time rather than claiming a new read.

See the application's `docs/spending-view.md` for metadata refresh, terminal
capture/export and connector-specific reauthentication. Keep research private.
Only mark the issue Done after the required actual client checks and independent
Jira status/category/resolution/date plus full project consistency audit pass.
The separately recorded historical hosted qualification gap remains open.
