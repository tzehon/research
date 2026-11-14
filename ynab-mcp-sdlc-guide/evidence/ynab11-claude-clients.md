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
Full verification and final-head native reviews remain required.

New Claude credentials are generated only into a protected private file; owner
1Password custody confirmation remains pending. No runtime injection or release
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
