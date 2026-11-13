# YNAB-9 spending accuracy acceptance

Verified 13 November 2026. Financial records, values, identifiers, provider URLs
and raw diagnostic output remain outside this repository. Jira owns the approved
requirements and delegated decisions; this is an outcome index.

## Delivered behavior

- Six read-only tools, including `ynab_get_spending_report` for an explicit month.
- Gross outflows, category credits and net spending use checked integer
  milliunits. Income and card-payment bookkeeping are separate. Split children
  count once; hidden categories remain included; categorized tracking transfers
  are disclosed separately. Credits are not assumed to be refunds.
- Every successful report reconciles each category and the month; mismatched,
  changed, missing or oversized source data produces an error, not a plausible
  partial total. Raw month activity is explicitly labelled as not spending.
- Transaction cursors support bounded drill-down without silently treating the
  first page as complete history. Existing authorization and resource limits stay.

## Delivery and verification

| Evidence | Observed outcome |
| --- | --- |
| PR #13 | Reviewed head `fba5860` rebase-delivered as `e8019f1`, `2676611`, `a5a50c1`; tree and patches equivalent. |
| Actual acceptance of PR #13 | Failed safely on all six reports. Actual category arrays included recognized income excluded from raw budget activity. This was a real semantic defect; synthetic tests alone had not established live correctness. |
| PR #14 | Approved r2 equations and invented nonzero-income regression. Reviewed head `32d6825` rebase-delivered as `d910edaf250b1e61006aa87868358af7dbc0d69f`, identical tree and patch. |
| Reviews and CI | Both final-head native code/security reviews completed without findings. Final 294 tests, auth/hosted smokes and container checks passed; delivered-main CI `43442854309` passed. Both remote/local feature branches removed. |
| Traceability | Jira Development shows both merged PRs and delivered commits. Delivered commits open their associated PR, which links back to Jira. No direct commit-title hyperlink is claimed. |
| Hosted release | Exact clean Git archive deployed to the existing service. Provider reports SUCCESS, previous deployment removed, health 200 and runtime revision verified. Other private runtime settings match the pre-release hashes; known credential scan of build/deployment/HTTP logs is clear. |
| Native Codex | Actual server tools returned six complete reports, six raw month/category records, two distinct cursor pages and unselected-plan denial. One session made no calls and is not acceptance evidence; the subsequent observed tool calls passed. |
| Installed ChatGPT plugin | Refreshed discovery shows six tools and corrected descriptions. Fresh chat returned a complete matched report, two distinct cursor pages with the same source version and `PLAN_NOT_ALLOWED`. Expanded tool outputs were inspected, not just the assistant's final assertions. The final prose also listed `INVALID_ARGUMENT`, which was not present in the inspected requested tool outputs and is not counted as service evidence. |
| Independent actual-data comparison | Six complete months independently reconstructed from 18 nonoverlapping transaction windows, 1,242 source records. Fresh report gross/credit/net totals, every category and raw source activity reconcile exactly; coverage matches, no adjustment bucket. Actual data contains no split or categorized tracking-transfer cases; those edge cases have invented regression coverage only. |
| Corrected visuals | Monthly chart, all six category views, combined category totals and the comparison bridge match fresh hosted reports. Full actual category labels retained. Static chart checks passed for one monthly and eight category/bridge configurations; browser rendering was not tested. |

YNAB-9 closure was independently read back: status Done/category `done`, Resolution
Done (ID present), populated resolution date. The full project consistency audit
returned no mismatches and no remaining page. The workflow set resolution during
the ordinary Done transition; an attempt to supply it explicitly was rejected
without changing status.

## Use and remaining limits

Use a fresh chat and mention **MCP Tools for YNAB** after refreshing its tools if
the current chat still has the old five-tool catalog. For spending, request
`ynab_get_spending_report` for each explicit month; use transaction pages for
drill-down. An error or missing month means unknown, never zero.

Reports remain bounded to 1,000 source transactions, existing byte/output limits
and one shared three-second deadline. There is no unbounded-history promise,
financial cache, write scope or model-invented repair. Tests establish the stated
semantics and observed records; they do not guarantee every future provider
condition. Natural-expiry healthy refresh and a second physical machine remain
untested. Existing free-credit-only hosting may stop when resources expire.
YNAB-6's older hosted acceptance gap remains incomplete/unverified. Research
remains private.
