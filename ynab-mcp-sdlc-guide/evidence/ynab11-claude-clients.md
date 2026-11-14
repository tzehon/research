# YNAB-11 Claude client qualification

## Current state — 14 November 2026

Ready to release; actual client acceptance pending. PR #17 is reviewed and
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
Claude Code subscription login is verified. The prepared web connector form is
handed over for human private credential entry and consent. No actual Claude MCP
client acceptance is claimed yet.

## Required actual acceptance

| Surface | Account prerequisite | Actual MCP acceptance |
| --- | --- | --- |
| Claude web | Pro observed | Pending |
| Claude Desktop | Pro observed in native app | Pending |
| Claude Code | claude.ai Pro login independently verified | Pending |

Each requires discovery of seven tools, selected read/unselected denial, natural
spending analysis with checked actual figures and rendering limits. Verify all
three lose connector availability after disconnect and regain it after reconnect;
do not infer server revocation from UI disappearance. Preserve and verify existing
OpenAI shared access. Do not mark Done until all required evidence is complete.

References: [Claude connectors](https://support.claude.com/en/articles/11175166-get-started-with-custom-connectors-using-remote-mcp)
and [Code account connectors](https://code.claude.com/docs/en/mcp#use-mcp-servers-from-claudeai).

YNAB-12 owns the subsequent visible-chart delivery across OpenAI and Claude
surfaces. This connection slice must still record actual rendering limits rather
than claim raw SVG strings are visible charts.

## Reviewed delivery

PR #17 is rebase-delivered at `dff47a458aa96a66dba3c83ed25eb0b7841a50c2`,
with all three patches and final tree equal to reviewed
`2de53ab0f4f47715a400008c822f4f2a4a8cbb86`. Final native code/security reviews
and PR CI pass without findings posted. All 339 tests and mode/container gates
pass. A failing-before/passing-after HTTP regression corrects discovery's
unsupported OpenID advertisement and missing read scope. Native Jira lists the
merged PR and all delivered commits; commit-to-PR-to-Jira return paths verified.
Remote/local branches removed and clean main synchronized. Delivered-main CI passes; the exact clean 152-file release archive was byte-verified and deployed.
