# YNAB-12 — reconciled chart presentation

## Current state

**Done — 15 November 2026.** The owner confirms all three new native Codex
Visualize views display correctly, completing the final acceptance check.
Independent Jira read-back verifies Done/category `done`, Resolution Done with
an ID and a populated completion date. The complete project consistency audit
has zero mismatches. The separate historical hosted qualification gap remains open.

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
| ChatGPT web charts | Fresh context after metadata refresh renders all three original SVGs; every monthly/category/comparison row and accessible label/amount matches actual reconciled facts; canonical answer exact; comparison scroll reaches bottom |
| Native Codex Visualize | Owner confirms all three newly delivered views display correctly on 15 November; prior exact actual-report data/schema/syntax checks pass |
| Codex desktop MCP view | Owner explicitly confirms all three render correctly; separate native-visual preference recorded below |
| Claude web / native Desktop charts | Owner applied included reset; native web view passes exact facts/digest/table/bar geometry checks. Desktop independently selects all three views; exact values/full labels/digest and scrolling/readability verified after owner unlock |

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

A stale existing ChatGPT conversation returned text only. The fresh plugin context
loaded the standard view successfully, without a server change or compatibility
workaround. The automatic comparison initially expected a full date in the monthly
label; inspection confirmed the intended YYYY-MM display, and the corrected
comparison preserved the explicit full period shown on the chart. This was a
verification-script expectation correction, not a financial adjustment.

## Native presentation amendment

The owner prefers native Codex/Claude visualization. The appended Jira amendment
allows native layouts from the exact complete report facts, preserving all
requested rows, signed milliunits, dates/currency, comparison direction/deltas,
credits/provisional notices and evidence provenance. It prohibits independent
spending/comparison calculations, raw-activity fallback, invented values and
public financial artifacts. The MCP App, SVGs and protected Code preview remain
fallbacks; terminal inline graphics are not claimed.

PR #19 changes only server/tool guidance and operator docs. All 362 tests and
required smoke/container checks pass on `32c8737`; native final-head code review
and explicit security receipt are clean. Initial title formatting failed metadata
validation; corrected title passes. Final metadata-edit CI and delivered-main CI pass. Reviewed head `32c8737`
rebase-delivered/deployed as `31a38ec`; patch/tree equivalence, native Jira
links and branch cleanup verified. Exact source rollout succeeds, predecessor
removed, all 22 runtime hashes preserved, bounded sensitive-value log probes
clean, health/discovery/read/denial pass. Fresh financial facts match the private
independent baseline. Existing plugin metadata refreshed; old conversations can
retain old descriptions, so use a fresh context.

Claude web's native view contains exact checked facts: safe literal parsing
without executing artifact code reconstructs the report digest; all rows in
three tables and all bar positions/widths/full labels match private reconciled
evidence. Desktop independently selects all three native views after owner unlock;
all accessible exact values/full labels/digest match, and scrolling/readability
are verified. A native Codex fragment copies three complete chart configs from the
same checked report; offline data/schema/syntax checks pass. On 15 November,
the owner independently confirms all three native views display correctly.
Financial captures and artifacts stay outside Git.

The native-presentation amendment is accepted. The final owner confirmation
covers the newly delivered native Codex Visualize fragment, separately from the
earlier MCP-view confirmation. Computer use did not inspect the Codex window;
rendering acceptance is owner-observed and paired with automated correspondence
to the actual reconciled report. On the owner's explicit instruction, YNAB-12
was transitioned to Done. A separate full issue read verified status Done, category
`done`, Resolution Done with an ID and a populated completion date on 15 November.
Complete pre- and post-transition consistency audits found zero mismatches.
No additional deployment, financial calculation or live-data read was required
to record this acceptance; earlier evidence and limitations remain preserved.
