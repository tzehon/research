# YNAB-11 Claude client qualification

## Current state — 14 November 2026

In Progress. Intent/spec-r1/ac-r1/plan-r1 approved under standing delegation;
full Jira field snapshot independently downloaded and byte/hash compared.
Claude web/Desktop show the existing Pro account, and normal credential-store
verification confirms Claude Code subscription login. The unsaved web connector
form discovers OAuth and the own-client option. No connector is saved yet.

Local implementation adds an optional separate confidential Claude profile with
fixed official callback, strict Post authentication and isolation from the existing
native/OpenAI profiles. Meaningful synthetic configuration and HTTP regressions
cover malformed/partial/reused credentials, cross-client code/refresh rejection,
existing Basic/Post compatibility, rotation and unchanged seven-tool behavior.
339 full-suite tests, auth fixture/integrated start/dev smokes, hosted smoke and
container checks pass. PR #17 at `006f738` is published; final-head native
code/security reviews and CI are running.

New Claude credentials are generated only into a protected private file; owner
confirmed 1Password custody (not independently restored/compared). No runtime injection or release
has occurred. Research contains no credential or financial contents.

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
Remote/local branches removed and clean main synchronized. Delivered-main CI is
running; exact clean 152-file release archive is byte-verified but not deployed.
