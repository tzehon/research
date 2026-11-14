# YNAB-11 Claude client qualification

## Current state — 14 November 2026

Actual client acceptance complete. Jira is independently verified Done/category
done, Resolution Done with ID and populated resolution date; the complete project
consistency audit has no mismatches. Approved fields still match the snapshot. PR #17 is reviewed and
rebase-delivered at `dff47a458aa96a66dba3c83ed25eb0b7841a50c2`, equivalent to
reviewed `2de53ab0f4f47715a400008c822f4f2a4a8cbb86`. Both native reviews, final
PR/main CI, 339 tests and all required mode/container gates pass. Intent/spec/AC/Plan
are delegated-approved against a verified full-field Jira attachment.

The exact clean source archive is deployed successfully on the existing service;
prior instance removed. Health and corrected OAuth discovery pass. Only the new
Claude client pair and source revision changed; unrelated runtime hashes match.
Bounded logs contain no known credential/financial identifier matches. Existing
shared OpenAI listing/complete monthly analysis still work without reauthorization;
financial values and canonical answer match private baseline. An unselected test
identifier is denied. Fresh capture timestamps/digest are expected to differ.

Owner confirmed independent Claude credentials saved in 1Password. Private local
file and release records stay outside Git; no independent vault restore claimed.
Claude Code subscription login is verified. Owner completed private credential entry and consent. Actual web, native Desktop
and Code each used listing followed by complete six-month analysis and denied an
unselected synthetic identifier. Displayed monthly/category row values match the
actual report and independent transaction evidence. Code quotes the canonical
answer and discovers seven account-connector tools without local registration.
Web produced an SVG file preview; native Desktop and terminal responses disclosed
inline limits. Native catalog and reconnect checks are completed with the precise Code limit below.

## Actual acceptance

| Surface | Verified result | Presentation observed |
| --- | --- | --- |
| Claude web | Seven tools; selected six-month analysis; unselected denial; restored monthly read after reconnect | Tables and private SVG file preview; comparison rows checked |
| Claude Desktop | Independently verified seven tools, selected analysis, denial and restored monthly read | Tables; inline SVG limitation disclosed |
| Claude Code 2.1.232 | Subscription account connector; seven tools, selected analysis and denial; restored selected listing | Canonical answer and tables; terminal inline limitation disclosed |

All three natural prompts used analysis with explicit bounds and corrected the
unsupported spike premise. Displayed monthly/category row values and returned
comparison/chart facts match complete live analysis and private independent
transaction evidence. Decorative emoji differences do not change category identity.
Actual evidence stays outside Git/Jira. A correct SVG file is not universal chart
presentation acceptance; YNAB-12 owns reliable display across all five surfaces.

Scoped Claude disconnect showed unavailable web/Desktop tools and zero YNAB tools
in a fresh Code session. OpenAI selection and reads survived. Web/Desktop reconnect
restored actual monthly reads. Code's health command reported Connected while new
chat sessions still said needs-auth, including with discovery caching disabled.
The supported recovery was:

```sh
claude mcp login "claude.ai MCP Tools for YNAB"
```

Complete that command's same-client browser flow, then start a fresh Code session.
This restored seven tools and an actual selected-plan listing. The subsequent
additional monthly read was prevented by the Claude subscription session limit;
it is not claimed passed. Initial six-month analysis/denial had already passed.
No paid API fallback, limit reset, duplicate registration or new secret was used.
An attempted interactive workspace-trust diagnostic was rejected by automatic
review; trust was not granted, and connector-specific login avoided that access.

Client disconnect evidence does not establish server-side token revocation.
Refreshing native Desktop's catalog was needed to show the newly added connector.
Account sharing and connection-health badges alone are not acceptance evidence.

References: [Claude connectors](https://support.claude.com/en/articles/11175166-get-started-with-custom-connectors-using-remote-mcp)
and [Code account connectors](https://code.claude.com/docs/en/mcp#use-mcp-servers-from-claudeai).

## Reviewed delivery

PR #17 is rebase-delivered at `dff47a458aa96a66dba3c83ed25eb0b7841a50c2`,
with all three patches and final tree equal to reviewed
`2de53ab0f4f47715a400008c822f4f2a4a8cbb86`. Final native code/security reviews
and PR CI pass without findings posted. All 339 tests and mode/container gates
pass. A failing-before/passing-after HTTP regression corrects discovery's
unsupported OpenID advertisement and missing read scope. Native Jira lists the
merged PR and all delivered commits; commit-to-PR-to-Jira return paths verified.
Remote/local branches removed and clean main synchronized. Delivered-main CI passes; the exact clean 152-file release archive was byte-verified and deployed.
